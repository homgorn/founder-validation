"""Orchestrator - Runs agent pipeline with cross-validation and retries."""
import asyncio
import time
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional, Set
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.agents.base import agent_registry, AgentInput, AgentResult

# КРИТИЧНО: импорт модулей агентов запускает декораторы @register_agent.
# Без этих строк реестр агентов пуст и пайплайн не выполняется.
from app.agents import competitor_scout  # noqa: F401
from app.agents import market_sizer  # noqa: F401
from app.agents import demand_signals  # noqa: F401
from app.agents import unit_economics  # noqa: F401

from app.models.project import Project, Report, AgentRun, ProjectStatus
from app.db.base import AsyncSessionLocal
from app.core.config import settings


class Orchestrator:
    """Manages the full agent pipeline execution."""
    
    def __init__(self, db_session: Optional[AsyncSession] = None):
        self.db = db_session
        self._owns_session = db_session is None
        self.execution_order = agent_registry.get_execution_order()
    
    async def __aenter__(self):
        if self._owns_session:
            self.db = AsyncSessionLocal()
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self._owns_session and self.db:
            await self.db.close()
    
    async def run_validation(self, project_id: UUID, concept_variant: str = "current") -> Report:
        """Run the complete validation pipeline for a project."""
        start_time = time.time()
        
        # Get project
        project = await self.db.get(Project, project_id)
        if not project:
            raise ValueError(f"Project {project_id} not found")
        
        # Update project status
        project.status = ProjectStatus.RUNNING
        await self.db.commit()
        
        # Create new report version
        latest_report = await self._get_latest_report(project_id)
        version = (latest_report.version + 1) if latest_report else 1
        
        report = Report(
            id=uuid.uuid4(),
            project_id=project_id,
            version=version,
        )
        self.db.add(report)
        await self.db.commit()
        await self.db.refresh(report)
        
        # Prepare agent input
        agent_input = AgentInput(
            project_id=project_id,
            report_id=report.id,
            idea_text=project.idea_text,
            vertical=project.vertical.value,
            geography=project.target_geography,
            founder_context=project.founder_context,
            concept_variant=concept_variant,
        )
        
        # Execute agents in order with dependency injection
        previous_outputs: Dict[str, Any] = {}
        all_citations: List[Dict] = []
        
        for agent_name in self.execution_order:
            agent_class = agent_registry.get(agent_name)
            if not agent_class:
                continue
            
            # Inject previous outputs
            agent_input.previous_agent_outputs = previous_outputs.copy()
            
            # Create agent with shared DB session
            agent = agent_class(self.db)
            
            try:
                result = await agent.run_with_retry(agent_input)
                
                if result.success:
                    previous_outputs[agent_name] = result.data
                    all_citations.extend([c.__dict__ for c in result.citations])
                else:
                    # Log failure but continue
                    previous_outputs[agent_name] = {"error": result.error, "failed": True}
                    
            except Exception as e:
                previous_outputs[agent_name] = {"error": str(e), "failed": True}
        
        # Synthesis agent runs last
        synthesis_result = await self._run_synthesis(project, report, previous_outputs, all_citations)
        
        # Update report with final results
        await self._finalize_report(report, synthesis_result)
        
        # Update project status
        project.status = ProjectStatus.COMPLETED
        project.updated_at = datetime.utcnow()
        await self.db.commit()
        
        return report
    
    async def _run_synthesis(
        self,
        project: Project,
        report: Report,
        agent_outputs: Dict[str, Any],
        all_citations: List[Dict],
    ) -> Dict[str, Any]:
        """Run synthesis to produce final verdict, score, and deliverables."""
        
        # Calculate viability score from factor scores
        factor_scores = self._calculate_factor_scores(agent_outputs)
        
        # Weighted overall score
        weights = {
            "market": 0.20,
            "competition": 0.15,
            "demand": 0.20,
            "economics": 0.20,
            "moat": 0.15,
            "execution_risk": 0.10,
        }
        
        viability_score = int(sum(
            factor_scores.get(k, 50) * w for k, w in weights.items()
        ))
        
        # Determine verdict
        if viability_score >= 70:
            verdict = "go"
        elif viability_score >= 40:
            verdict = "caution"
        else:
            verdict = "no_go"
        
        # Generate pivots
        pivots = self._generate_pivots(agent_outputs, factor_scores)
        
        # Generate 30-day action plan
        action_plan = self._generate_action_plan(agent_outputs, factor_scores)
        
        # Build evidence bundle
        evidence_bundle = self._build_evidence_bundle(agent_outputs, all_citations)
        
        return {
            "viability_score": viability_score,
            "verdict": verdict,
            "factor_scores": factor_scores,
            "pivots": pivots,
            "action_plan": action_plan,
            "evidence_bundle": evidence_bundle,
            "calibration_metadata": {
                "agent_versions": {name: agent_registry.get(name)().version for name in self.execution_order},
                "execution_time_ms": 0,  # Will be set by caller
                "data_freshness": datetime.utcnow().isoformat(),
            },
        }
    
    def _calculate_factor_scores(self, outputs: Dict[str, Any]) -> Dict[str, int]:
        """Calculate 0-100 scores for each factor."""
        scores = {}
        
        # Market (from market_sizer)
        market = outputs.get("market_sizer", {})
        if market and not market.get("failed"):
            consensus = market.get("consensus", {})
            if consensus:
                tam = consensus.get("tam", 0)
                # Score based on TAM size
                if tam > 1e9:
                    scores["market"] = 85
                elif tam > 1e8:
                    scores["market"] = 70
                elif tam > 1e7:
                    scores["market"] = 55
                else:
                    scores["market"] = 40
            else:
                scores["market"] = 45
        else:
            scores["market"] = 40
        
        # Competition (from competitor_scout)
        comp = outputs.get("competitor_scout", {})
        if comp and not comp.get("failed"):
            total = comp.get("total_found", 0)
            gap = comp.get("gap_analysis", {}).get("opportunity", "")
            if total < 5 and "gap" in gap.lower():
                scores["competition"] = 80
            elif total < 10:
                scores["competition"] = 65
            elif total < 20:
                scores["competition"] = 50
            else:
                scores["competition"] = 35
        else:
            scores["competition"] = 40
        
        # Demand (from demand_signals)
        demand = outputs.get("demand_signals", {})
        if demand and not demand.get("failed"):
            scores["demand"] = demand.get("demand_score", 50)
        else:
            scores["demand"] = 40
        
        # Economics (from unit_economics)
        econ = outputs.get("unit_economics", {})
        if econ and not econ.get("failed"):
            margin = econ.get("margin_at_plan", 0) * 100
            payback = econ.get("payback_month") or 24
            breakeven = econ.get("breakeven_per_day", float('inf'))
            capacity = econ.get("capacity_per_day") or float('inf')
            
            econ_score = 50
            if margin > 40:
                econ_score += 20
            elif margin > 20:
                econ_score += 10
            elif margin < 0:
                econ_score -= 30
            
            if payback <= 12:
                econ_score += 15
            elif payback <= 18:
                econ_score += 5
            
            if breakeven < capacity * 0.5:
                econ_score += 10
            
            scores["economics"] = max(0, min(100, econ_score))
        else:
            scores["economics"] = 35
        
        # Moat (from competitor + market)
        moat_score = 50
        if scores["competition"] > 70:
            moat_score += 15
        if scores["market"] > 70:
            moat_score += 10
        scores["moat"] = max(0, min(100, moat_score))
        
        # Execution Risk (from ops, founder context)
        exec_score = 50
        # Would factor in founder experience, team, regulatory complexity
        scores["execution_risk"] = exec_score
        
        return scores
    
    def _generate_pivots(self, outputs: Dict[str, Any], factor_scores: Dict[str, int]) -> List[Dict[str, Any]]:
        """Generate 3 pivot directions with expected score lift."""
        pivots = []
        
        # Find lowest scoring factors
        sorted_factors = sorted(factor_scores.items(), key=lambda x: x[1])
        
        for factor, score in sorted_factors[:3]:
            if factor == "market":
                pivots.append({
                    "name": "Narrow to beachhead segment",
                    "description": "Focus on a specific niche where you can dominate, then expand",
                    "expected_lift": 15,
                    "target_factor": "market",
                    "changes": ["Redefine target customer", "Adjust pricing for niche", "Specialized features"],
                })
            elif factor == "competition":
                pivots.append({
                    "name": "Differentiate on unsolved problem",
                    "description": "Build features that address top competitor complaints",
                    "expected_lift": 20,
                    "target_factor": "competition",
                    "changes": ["Add missing features from gap analysis", "Change pricing model", "New distribution channel"],
                })
            elif factor == "demand":
                pivots.append({
                    "name": "Validate with pre-sales",
                    "description": "Run paid ads to landing page to prove demand before building",
                    "expected_lift": 15,
                    "target_factor": "demand",
                    "changes": ["Build MVP landing page", "Run $500 ad test", "Collect 50+ emails"],
                })
            elif factor == "economics":
                pivots.append({
                    "name": "Improve unit economics",
                    "description": "Reduce variable costs or increase price/volume",
                    "expected_lift": 15,
                    "target_factor": "economics",
                    "changes": ["Negotiate supplier costs", "Test price increase", "Reduce CAC via organic channels"],
                })
            elif factor == "moat":
                pivots.append({
                    "name": "Build switching costs",
                    "description": "Add integrations, data gravity, or network effects",
                    "expected_lift": 10,
                    "target_factor": "moat",
                    "changes": ["Add key integrations", "Build data export/lock-in", "Create user community"],
                })
            elif factor == "execution_risk":
                pivots.append({
                    "name": "De-risk with pilot",
                    "description": "Run small paid pilot to prove execution capability",
                    "expected_lift": 10,
                    "target_factor": "execution_risk",
                    "changes": ["Define pilot scope", "Sign 3 pilot customers", "Document learnings"],
                })
        
        return pivots[:3]
    
    def _generate_action_plan(self, outputs: Dict[str, Any], factor_scores: Dict[str, int]) -> List[Dict[str, Any]]:
        """Generate 30-day action plan."""
        plan = []
        
        # Week 1: Evidence gathering
        plan.append({
            "week": 1,
            "focus": "Customer Evidence",
            "tasks": [
                {"task": "Interview 10 target customers", "owner": "Founder", "deliverable": "Interview notes + pain validation", "criteria": "8/10 confirm problem"},
                {"task": "Build landing page with price", "owner": "Founder/Dev", "deliverable": "Live page with analytics", "criteria": "Page loads, tracks events"},
                {"task": "Run $200 ad test", "owner": "Founder", "deliverable": "Click-through + signup data", "criteria": "CPL < $20"},
            ]
        })
        
        # Week 2: MVP Scope
        plan.append({
            "week": 2,
            "focus": "MVP Definition",
            "tasks": [
                {"task": "Define MVP feature set", "owner": "Founder", "deliverable": "Prioritized feature list", "criteria": "Fits 2-week build"},
                {"task": "Technical architecture", "owner": "CTO/Dev", "deliverable": "Architecture doc", "criteria": "Reviewed by peer"},
                {"task": "Set up dev environment", "owner": "Dev", "deliverable": "Repo + CI/CD + staging", "criteria": "Deploys successfully"},
            ]
        })
        
        # Week 3: Build & Pilot
        plan.append({
            "week": 3,
            "focus": "Build & Pilot",
            "tasks": [
                {"task": "Build core MVP", "owner": "Dev", "deliverable": "Working prototype", "criteria": "Demo-able to pilot users"},
                {"task": "Onboard 3 pilot users", "owner": "Founder", "deliverable": "Active pilot users", "criteria": "Using product daily"},
                {"task": "Collect usage data", "owner": "Founder", "deliverable": "Analytics dashboard", "criteria": "Retention > 40% day 7"},
            ]
        })
        
        # Week 4: Test & Iterate
        plan.append({
            "week": 4,
            "focus": "Validate & Decide",
            "tasks": [
                {"task": "Test price with pilots", "owner": "Founder", "deliverable": "Price sensitivity data", "criteria": "2+ pay full price"},
                {"task": "Run second ad test at price", "owner": "Founder", "deliverable": "CAC at price point", "criteria": "CAC < 3-month payback"},
                {"task": "Go/No-go decision", "owner": "Founder", "deliverable": "Decision memo", "criteria": "Clear criteria met/not met"},
            ]
        })
        
        return plan
    
    def _build_evidence_bundle(self, outputs: Dict[str, Any], citations: List[Dict]) -> Dict[str, Any]:
        """Build structured evidence bundle for report."""
        return {
            "agent_outputs": {k: v for k, v in outputs.items() if not v.get("failed")},
            "citations": citations,
            "generated_at": datetime.utcnow().isoformat(),
        }
    
    async def _finalize_report(self, report: Report, synthesis: Dict[str, Any]) -> None:
        """Update report with synthesis results."""
        report.viability_score = synthesis["viability_score"]
        report.verdict = synthesis["verdict"]
        report.factor_scores = synthesis["factor_scores"]
        report.pivot_directions = synthesis["pivots"]
        report.action_plan = synthesis["action_plan"]
        report.evidence_bundle = synthesis["evidence_bundle"]
        report.calibration_metadata = synthesis["calibration_metadata"]
        await self.db.commit()
    
    async def _get_latest_report(self, project_id: UUID) -> Optional[Report]:
        """Get the latest report for a project."""
        from sqlalchemy import select
        stmt = select(Report).where(Report.project_id == project_id).order_by(Report.version.desc()).limit(1)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()
    
    async def run_single_agent(self, project_id: UUID, agent_name: str, concept_variant: str = "current") -> AgentResult:
        """Run a single agent (for re-runs after pivots)."""
        project = await self.db.get(Project, project_id)
        if not project:
            raise ValueError(f"Project {project_id} not found")
        
        latest_report = await self._get_latest_report(project_id)
        if not latest_report:
            raise ValueError("No report exists yet")
        
        agent_input = AgentInput(
            project_id=project_id,
            report_id=latest_report.id,
            idea_text=project.idea_text,
            vertical=project.vertical.value,
            geography=project.target_geography,
            founder_context=project.founder_context,
            previous_agent_outputs={},  # Would load from previous runs
            concept_variant=concept_variant,
        )
        
        agent_class = agent_registry.get(agent_name)
        if not agent_class:
            raise ValueError(f"Unknown agent: {agent_name}")
        
        agent = agent_class(self.db)
        return await agent.run_with_retry(agent_input)