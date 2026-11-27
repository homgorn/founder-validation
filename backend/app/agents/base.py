"""Base agent class and orchestration framework."""
import abc
import asyncio
import time
import uuid
from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Dict, List, Optional, Type
from enum import Enum
from uuid import UUID

from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.project import AgentRun, Report
from app.db.base import AsyncSessionLocal
from app.core.config import settings


class AgentStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


@dataclass
class Citation:
    claim: str
    source_url: str
    source_name: str
    accessed_at: datetime = field(default_factory=datetime.utcnow)
    confidence: float = 1.0
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class AgentResult:
    success: bool
    data: Dict[str, Any]
    citations: List[Citation] = field(default_factory=list)
    error: Optional[str] = None
    execution_time_ms: int = 0
    metadata: Dict[str, Any] = field(default_factory=dict)


class AgentInput(BaseModel):
    """Base input for all agents."""
    project_id: UUID
    report_id: UUID
    idea_text: str
    vertical: str
    geography: str
    founder_context: Dict[str, Any] = Field(default_factory=dict)
    previous_agent_outputs: Dict[str, Any] = Field(default_factory=dict)
    concept_variant: str = "current"


class BaseAgent(abc.ABC):
    """Abstract base class for all validation agents."""
    
    name: str = "base_agent"
    description: str = "Base validation agent"
    version: str = "1.0.0"
    timeout_seconds: int = 120
    max_retries: int = 2
    required_apis: List[str] = []
    
    def __init__(self, db_session: Optional[AsyncSession] = None):
        self.db = db_session
        self._owns_session = db_session is None
    
    async def __aenter__(self):
        if self._owns_session:
            self.db = AsyncSessionLocal()
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self._owns_session and self.db:
            await self.db.close()
    
    @abc.abstractmethod
    async def execute(self, input_data: AgentInput) -> AgentResult:
        """Execute the agent's core logic."""
        pass
    
    async def run_with_retry(self, input_data: AgentInput) -> AgentResult:
        """Run agent with retry logic and error handling."""
        last_error = None
        
        for attempt in range(self.max_retries + 1):
            start_time = time.time()
            agent_run_id = uuid.uuid4()
            
            # Create agent run record
            if self.db:
                agent_run = AgentRun(
                    id=agent_run_id,
                    report_id=input_data.report_id,
                    agent_name=self.name,
                    status=AgentStatus.RUNNING.value,
                    input_data=input_data.model_dump(mode="json"),
                    started_at=datetime.utcnow(),
                    retry_count=attempt,
                )
                self.db.add(agent_run)
                await self.db.commit()
            
            try:
                # Execute with timeout
                result = await asyncio.wait_for(
                    self.execute(input_data),
                    timeout=self.timeout_seconds
                )
                
                execution_time = int((time.time() - start_time) * 1000)
                result.execution_time_ms = execution_time
                
                # Update agent run record
                if self.db:
                    agent_run = await self.db.get(AgentRun, agent_run_id)
                    if agent_run:
                        agent_run.status = AgentStatus.COMPLETED.value if result.success else AgentStatus.FAILED.value
                        agent_run.output_data = result.data
                        agent_run.citations = [c.__dict__ for c in result.citations]
                        agent_run.completed_at = datetime.utcnow()
                        agent_run.error = result.error
                        await self.db.commit()
                
                return result
                
            except asyncio.TimeoutError:
                last_error = f"Agent timed out after {self.timeout_seconds}s"
            except Exception as e:
                last_error = str(e)
            
            # Update failed attempt
            if self.db:
                agent_run = await self.db.get(AgentRun, agent_run_id)
                if agent_run:
                    agent_run.status = AgentStatus.FAILED.value
                    agent_run.error = last_error
                    agent_run.completed_at = datetime.utcnow()
                    await self.db.commit()
            
            if attempt < self.max_retries:
                await asyncio.sleep(2 ** attempt)  # Exponential backoff
        
        # All retries failed
        return AgentResult(
            success=False,
            data={},
            error=last_error,
            execution_time_ms=int((time.time() - start_time) * 1000) if 'start_time' in locals() else 0,
        )


class AgentRegistry:
    """Registry for managing and discovering agents."""
    
    def __init__(self):
        self._agents: Dict[str, Type[BaseAgent]] = {}
        self._execution_order: List[str] = []
    
    def register(self, agent_class: Type[BaseAgent], order: Optional[int] = None) -> None:
        """Register an agent class."""
        agent_instance = agent_class()
        self._agents[agent_instance.name] = agent_class
        if order is not None:
            # Insert at specific position
            while len(self._execution_order) <= order:
                self._execution_order.append("")
            self._execution_order[order] = agent_instance.name
        elif agent_instance.name not in self._execution_order:
            self._execution_order.append(agent_instance.name)
    
    def get(self, name: str) -> Optional[Type[BaseAgent]]:
        return self._agents.get(name)
    
    def get_all(self) -> Dict[str, Type[BaseAgent]]:
        return self._agents.copy()
    
    def get_execution_order(self) -> List[str]:
        return [name for name in self._execution_order if name]
    
    def create_agent(self, name: str, db_session: Optional[AsyncSession] = None) -> Optional[BaseAgent]:
        agent_class = self.get(name)
        if agent_class:
            return agent_class(db_session)
        return None


# Global registry instance
agent_registry = AgentRegistry()


def register_agent(order: Optional[int] = None):
    """Decorator to register an agent class."""
    def decorator(cls: Type[BaseAgent]):
        agent_registry.register(cls, order)
        return cls
    return decorator