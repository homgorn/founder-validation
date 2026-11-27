"""Project and Report models."""
import enum
import uuid
from datetime import datetime
from typing import Optional, List
from sqlalchemy import (
    String,
    Text,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    JSON,
    Integer,
    Boolean,
    Numeric,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from app.db.base import Base


class ProjectStatus(str, enum.Enum):
    DRAFT = "draft"
    RUNNING = "running"
    COMPLETED = "completed"
    ARCHIVED = "archived"
    FAILED = "failed"


class Vertical(str, enum.Enum):
    SAAS_B2B = "saas_b2b"
    MARKETPLACE = "marketplace"
    LOCAL_SERVICE = "local_service"
    ECOM_DTC = "ecom_dtc"
    HARDWARE = "hardware"
    AUTO = "auto"  # Auto-detect


class Verdict(str, enum.Enum):
    GO = "go"
    CAUTION = "caution"
    NO_GO = "no_go"


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    idea_text: Mapped[str] = mapped_column(Text, nullable=False)
    vertical: Mapped[Vertical] = mapped_column(
        Enum(Vertical), default=Vertical.AUTO, nullable=False
    )
    target_geography: Mapped[str] = mapped_column(String(100), default="US")
    founder_context: Mapped[dict] = mapped_column(JSON, default=dict)
    status: Mapped[ProjectStatus] = mapped_column(
        Enum(ProjectStatus), default=ProjectStatus.DRAFT, nullable=False, index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    # Relationships
    reports: Mapped[List["Report"]] = relationship(
        "Report", back_populates="project", cascade="all, delete-orphan", order_by="Report.version.desc()"
    )
    panel_sessions: Mapped[List["PanelSession"]] = relationship(
        "PanelSession", back_populates="project", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_projects_user_status", "user_id", "status"),
        Index("ix_projects_user_created", "user_id", "created_at"),
    )


class Report(Base):
    __tablename__ = "reports"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    project_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    viability_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)  # 0-100
    verdict: Mapped[Optional[Verdict]] = mapped_column(Enum(Verdict), nullable=True)
    factor_scores: Mapped[dict] = mapped_column(JSON, default=dict)
    pivot_directions: Mapped[list] = mapped_column(JSON, default=list)
    action_plan: Mapped[dict] = mapped_column(JSON, default=dict)
    evidence_bundle: Mapped[dict] = mapped_column(JSON, default=dict)
    calibration_metadata: Mapped[dict] = mapped_column(JSON, default=dict)
    pdf_path: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, nullable=False
    )

    # Relationships
    project: Mapped["Project"] = relationship("Project", back_populates="reports")
    agent_runs: Mapped[List["AgentRun"]] = relationship(
        "AgentRun", back_populates="report", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_reports_project_version", "project_id", "version", unique=True),
        Index("ix_reports_created", "created_at"),
    )


class AgentRun(Base):
    __tablename__ = "agent_runs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    report_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("reports.id", ondelete="CASCADE"), nullable=False, index=True
    )
    agent_name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(20), default="pending", nullable=False)  # pending, running, completed, failed
    input_data: Mapped[dict] = mapped_column(JSON, default=dict)
    output_data: Mapped[dict] = mapped_column(JSON, default=dict)
    citations: Mapped[list] = mapped_column(JSON, default=list)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    error: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    retry_count: Mapped[int] = mapped_column(Integer, default=0)

    # Relationships
    report: Mapped["Report"] = relationship("Report", back_populates="agent_runs")

    __table_args__ = (
        Index("ix_agent_runs_report_agent", "report_id", "agent_name"),
    )


class PanelSession(Base):
    __tablename__ = "panel_sessions"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    project_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    report_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("reports.id", ondelete="SET NULL"), nullable=True
    )
    persona_set_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("persona_sets.id", ondelete="SET NULL"), nullable=True
    )
    concept_variant: Mapped[str] = mapped_column(String(50), default="current")
    n_personas: Mapped[int] = mapped_column(Integer, default=50)
    method: Mapped[str] = mapped_column(String(20), default="ssr_v1")
    aggregate_results: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, nullable=False
    )

    # Relationships
    project: Mapped["Project"] = relationship("Project", back_populates="panel_sessions")

    __table_args__ = (
        Index("ix_panel_sessions_project_variant", "project_id", "concept_variant"),
    )


class PersonaSet(Base):
    __tablename__ = "persona_sets"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    vertical: Mapped[Vertical] = mapped_column(Enum(Vertical), nullable=False, index=True)
    geography: Mapped[str] = mapped_column(String(100), default="US")
    demographics_spec: Mapped[dict] = mapped_column(JSON, default=dict)
    behavioral_spec: Mapped[dict] = mapped_column(JSON, default=dict)
    psychographic_spec: Mapped[dict] = mapped_column(JSON, default=dict)
    n_personas: Mapped[int] = mapped_column(Integer, default=50)
    generation_metadata: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, nullable=False
    )

    __table_args__ = (
        Index("ix_persona_sets_vertical_geo", "vertical", "geography"),
    )


class CalibrationEvent(Base):
    __tablename__ = "calibration_events"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    report_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("reports.id", ondelete="CASCADE"), nullable=False, index=True
    )
    metric_name: Mapped[str] = mapped_column(String(50), nullable=False)
    predicted_value: Mapped[float] = mapped_column(Numeric(10, 4), nullable=False)
    actual_value: Mapped[float] = mapped_column(Numeric(10, 4), nullable=False)
    source: Mapped[str] = mapped_column(String(50), nullable=False)  # stripe, shopify, pos, manual, pre_sale
    recorded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, nullable=False
    )

    __table_args__ = (
        Index("ix_calibration_metric", "metric_name"),
        Index("ix_calibration_recorded", "recorded_at"),
    )


class Benchmark(Base):
    __tablename__ = "benchmarks"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    vertical: Mapped[Vertical] = mapped_column(Enum(Vertical), nullable=False, index=True)
    stage: Mapped[str] = mapped_column(String(20), nullable=False)  # pre_seed, seed, series_a, growth
    geography: Mapped[str] = mapped_column(String(50), default="US")
    metric_name: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    p25: Mapped[float] = mapped_column(Numeric(15, 4), nullable=False)
    p50: Mapped[float] = mapped_column(Numeric(15, 4), nullable=False)
    p75: Mapped[float] = mapped_column(Numeric(15, 4), nullable=False)
    sample_size: Mapped[int] = mapped_column(Integer, nullable=False)
    source: Mapped[str] = mapped_column(String(100), nullable=False)
    as_of_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, nullable=False
    )

    __table_args__ = (
        Index("ix_benchmarks_lookup", "vertical", "stage", "geography", "metric_name"),
    )