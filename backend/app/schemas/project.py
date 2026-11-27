"""Pydantic schemas for Project API."""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, HttpUrl
from uuid import UUID
from app.models.project import ProjectStatus, Vertical, Verdict


class FounderContext(BaseModel):
    experience_years: Optional[int] = None
    domain_expertise: List[str] = Field(default_factory=list)
    team_size: Optional[int] = None
    runway_months: Optional[int] = None
    budget_usd: Optional[float] = None
    previous_exits: bool = False
    fundraising_stage: Optional[str] = None  # bootstrap, pre_seed, seed, series_a


class ProjectCreate(BaseModel):
    idea_text: str = Field(..., min_length=50, max_length=5000, description="Describe your business idea in one paragraph")
    vertical: Vertical = Vertical.AUTO
    target_geography: str = Field(default="US", max_length=100)
    founder_context: Optional[FounderContext] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    idea_text: Optional[str] = Field(None, min_length=50, max_length=5000)
    vertical: Optional[Vertical] = None
    target_geography: Optional[str] = Field(None, max_length=100)
    founder_context: Optional[FounderContext] = None
    status: Optional[ProjectStatus] = None


class ProjectResponse(BaseModel):
    id: UUID
    user_id: UUID
    name: str
    idea_text: str
    vertical: Vertical
    target_geography: str
    founder_context: Dict[str, Any]
    status: ProjectStatus
    created_at: datetime
    updated_at: datetime
    latest_report: Optional["ReportSummary"] = None

    class Config:
        from_attributes = True


class ReportSummary(BaseModel):
    id: UUID
    version: int
    viability_score: Optional[int] = None
    verdict: Optional[Verdict] = None
    factor_scores: Dict[str, int]
    created_at: datetime

    class Config:
        from_attributes = True


class ProjectListResponse(BaseModel):
    projects: List[ProjectResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class AgentRunStatus(BaseModel):
    agent_name: str
    status: str  # pending, running, completed, failed
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    error: Optional[str] = None
    retry_count: int = 0


class ProjectStatusResponse(BaseModel):
    project_id: UUID
    status: ProjectStatus
    progress: Dict[str, str]  # agent_name -> status
    agent_runs: List[AgentRunStatus]
    current_report_id: Optional[UUID] = None
    estimated_completion_seconds: Optional[int] = None


class FactorScoreDetail(BaseModel):
    name: str
    score: int  # 0-100
    weight: float
    evidence_summary: str
    key_citations: List[str]


class PivotDirection(BaseModel):
    name: str
    description: str
    expected_score_lift: int
    required_changes: List[str]
    risk_level: str  # low, medium, high


class ActionPlanItem(BaseModel):
    week: int
    task: str
    owner: str
    deliverable: str
    success_criteria: str
    dependencies: List[str] = Field(default_factory=list)


class EvidenceItem(BaseModel):
    claim: str
    source_url: HttpUrl
    source_name: str
    accessed_at: datetime
    confidence: float  # 0-1
    agent_name: str


class ReportResponse(BaseModel):
    id: UUID
    project_id: UUID
    version: int
    viability_score: Optional[int] = None
    verdict: Optional[Verdict] = None
    factor_scores: Dict[str, int]
    factor_details: List[FactorScoreDetail] = Field(default_factory=list)
    pivot_directions: List[PivotDirection] = Field(default_factory=list)
    action_plan: List[ActionPlanItem] = Field(default_factory=list)
    evidence_bundle: List[EvidenceItem] = Field(default_factory=list)
    calibration_metadata: Dict[str, Any] = Field(default_factory=dict)
    pdf_path: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PanelAggregateResponse(BaseModel):
    session_id: UUID
    n_personas: int
    method: str
    buy_rate_distribution: Dict[str, float]  # segment -> mean P(buy)
    buy_rate_ci: Dict[str, List[float]]  # segment -> [lower, upper]
    objection_themes: List[Dict[str, Any]]
    workflow_gap_map: Dict[str, List[str]]  # workflow -> [covered, mentioned_only, missing]
    variant_rankings: List[Dict[str, Any]]
    price_sensitivity: Optional[Dict[str, float]] = None
    caveats: List[str] = Field(default_factory=list)
    created_at: datetime


class RealityCheckRequest(BaseModel):
    idea_text: str = Field(..., min_length=50, max_length=5000)
    vertical: Vertical = Vertical.AUTO
    target_geography: str = Field(default="US", max_length=100)


class RealityCheckResponse(BaseModel):
    viability_score: int
    verdict: Verdict
    market_size_preview: Dict[str, Any]
    top_competitors: List[Dict[str, Any]]
    main_blockers: List[str]
    leverage_points: List[str]
    scan_id: UUID
    expires_at: datetime


class CalibrationMetric(BaseModel):
    metric_name: str
    mae: float
    directional_accuracy: float
    sample_size: int
    human_ceiling_mae: Optional[float] = None
    last_updated: datetime


class CalibrationDashboardResponse(BaseModel):
    backtests: List[Dict[str, Any]]
    aggregate_metrics: Dict[str, float]
    human_ceiling: Dict[str, float]
    live_calibration: Optional[Dict[str, Any]] = None


class BenchmarkQuery(BaseModel):
    vertical: Vertical
    stage: str
    geography: str = "US"
    metric: str


class BenchmarkResponse(BaseModel):
    vertical: Vertical
    stage: str
    geography: str
    metric: str
    p25: float
    p50: float
    p75: float
    sample_size: int
    source: str
    as_of_date: datetime


class WhiteLabelTenantCreate(BaseModel):
    name: str
    domain: str  # CNAME target
    branding: Dict[str, Any]  # logo_url, colors, fonts, favicon
    email_template_overrides: Optional[Dict[str, str]] = None
    report_template_overrides: Optional[Dict[str, Any]] = None


class WhiteLabelTenantResponse(BaseModel):
    id: UUID
    name: str
    domain: str
    branding: Dict[str, Any]
    api_key: str
    created_at: datetime