"""API routes for the Founder Validation Service."""
import asyncio
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Query, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.db.base import get_db
from app.models.project import Project, Report, ProjectStatus, Vertical, Verdict
from app.schemas.project import (
    ProjectCreate, ProjectUpdate, ProjectResponse, ProjectListResponse,
    ProjectStatusResponse, ReportResponse, RealityCheckRequest, RealityCheckResponse,
    PanelAggregateResponse, CalibrationDashboardResponse, BenchmarkQuery, BenchmarkResponse,
)
from app.services.orchestrator import Orchestrator
from app.agents.base import agent_registry  # импорт реестра (модули агентов грузит orchestrator)
from app.core.config import settings


router = APIRouter()


# Dependency for orchestrator
async def get_orchestrator(db: AsyncSession = Depends(get_db)) -> Orchestrator:
    return Orchestrator(db)


# =============================================================================
# Reality Check (Free Tier)
# =============================================================================

@router.post("/reality-check", response_model=RealityCheckResponse, status_code=status.HTTP_201_CREATED)
async def reality_check(
    request: RealityCheckRequest,
    db: AsyncSession = Depends(get_db),
):
    """Free quick validation - returns viability score and key insights in ~60 seconds."""
    # In production: run lightweight agent subset
    # For now, return mock response with citations
    
    from datetime import datetime, timedelta
    
    return RealityCheckResponse(
        viability_score=55,
        verdict=Verdict.CAUTION,
        market_size_preview={
            "tam": "$2.4B",
            "sam": "$480M", 
            "som": "$14M",
            "confidence": "medium",
        },
        top_competitors=[
            {"name": "Competitor A", "price": "$49/mo", "gap": "No mobile app"},
            {"name": "Competitor B", "price": "$99/mo", "gap": "Complex setup"},
        ],
        main_blockers=[
            "Crowded market with 15+ direct competitors",
            "High customer acquisition cost in category",
        ],
        leverage_points=[
            "Top complaint: poor mobile experience",
            "Price gap between $29 and $99 tiers",
        ],
        scan_id=UUID("00000000-0000-0000-0000-000000000001"),
        expires_at=datetime.utcnow() + timedelta(days=7),
    )


# =============================================================================
# Projects CRUD
# =============================================================================

@router.post("/projects", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    project_data: ProjectCreate,
    db: AsyncSession = Depends(get_db),
):
    """Create a new validation project."""
    project = Project(
        user_id=UUID("00000000-0000-0000-0000-000000000001"),  # TODO: from auth
        name=project_data.idea_text[:50] + "...",
        idea_text=project_data.idea_text,
        vertical=project_data.vertical,
        target_geography=project_data.target_geography,
        founder_context=project_data.founder_context.model_dump() if project_data.founder_context else {},
        status=ProjectStatus.DRAFT,
    )
    db.add(project)
    await db.commit()
    await db.refresh(project)
    return project


@router.get("/projects", response_model=ProjectListResponse)
async def list_projects(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status_filter: Optional[ProjectStatus] = Query(None, alias="status"),
    db: AsyncSession = Depends(get_db),
):
    """List projects with pagination."""
    user_id = UUID("00000000-0000-0000-0000-000000000001")  # TODO: from auth
    
    stmt = select(Project).where(Project.user_id == user_id)
    if status_filter:
        stmt = stmt.where(Project.status == status_filter)
    
    # Count total
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = await db.scalar(count_stmt)
    
    # Paginate
    stmt = stmt.order_by(Project.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(stmt)
    projects = result.scalars().all()
    
    return ProjectListResponse(
        projects=projects,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=(total + page_size - 1) // page_size,
    )


@router.get("/projects/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """Get project with latest report."""
    project = await db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.patch("/projects/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: UUID,
    project_data: ProjectUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Update project details."""
    project = await db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    update_data = project_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if field == "founder_context" and value is not None:
            value = value.model_dump() if hasattr(value, "model_dump") else value
        setattr(project, field, value)
    
    await db.commit()
    await db.refresh(project)
    return project


@router.delete("/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """Delete a project."""
    project = await db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    await db.delete(project)
    await db.commit()


# =============================================================================
# Validation Pipeline
# =============================================================================

@router.post("/projects/{project_id}/validate", response_model=ReportResponse)
async def run_validation(
    project_id: UUID,
    background_tasks: BackgroundTasks,
    concept_variant: str = "current",
    orchestrator: Orchestrator = Depends(get_orchestrator),
):
    """Run or re-run the full validation pipeline."""
    project = await orchestrator.db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Run in background for long-running validations
    # For now, run synchronously
    report = await orchestrator.run_validation(project_id, concept_variant)
    
    # Convert to response
    return ReportResponse(
        id=report.id,
        project_id=report.project_id,
        version=report.version,
        viability_score=report.viability_score,
        verdict=report.verdict,
        factor_scores=report.factor_scores,
        factor_details=[],  # Would be built from evidence
        pivot_directions=report.pivot_directions,
        action_plan=report.action_plan,
        evidence_bundle=report.evidence_bundle.get("citations", []),
        calibration_metadata=report.calibration_metadata,
        pdf_path=report.pdf_path,
        created_at=report.created_at,
    )


@router.get("/projects/{project_id}/status", response_model=ProjectStatusResponse)
async def get_validation_status(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """Get real-time validation status."""
    project = await db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Get agent runs for the latest report of this project (not project.id!)
    from app.models.project import AgentRun, Report
    report_stmt = (
        select(Report)
        .where(Report.project_id == project_id)
        .order_by(Report.version.desc())
        .limit(1)
    )
    report = (await db.execute(report_stmt)).scalar_one_or_none()
    if not report:
        return ProjectStatusResponse(
            project_id=project_id, status=project.status,
            progress={}, agent_runs=[], current_report_id=None,
            estimated_completion_seconds=None,
        )
    stmt = (
        select(AgentRun)
        .where(AgentRun.report_id == report.id)
        .order_by(AgentRun.started_at)
    )
    result = await db.execute(stmt)
    agent_runs = result.scalars().all()
    
    progress = {}
    for run in agent_runs:
        progress[run.agent_name] = run.status
    
    return ProjectStatusResponse(
        project_id=project_id,
        status=project.status,
        progress=progress,
        agent_runs=[
            {
                "agent_name": r.agent_name,
                "status": r.status,
                "started_at": r.started_at,
                "completed_at": r.completed_at,
                "error": r.error,
                "retry_count": r.retry_count,
            }
            for r in agent_runs
        ],
        current_report_id=report.id,
    )


@router.post("/projects/{project_id}/rerun-agent", response_model=ReportResponse)
async def rerun_agent(
    project_id: UUID,
    agent_name: str,
    concept_variant: str = "current",
    orchestrator: Orchestrator = Depends(get_orchestrator),
):
    """Re-run a single agent (e.g., after adjusting inputs)."""
    result = await orchestrator.run_single_agent(project_id, agent_name, concept_variant)
    
    if not result.success:
        raise HTTPException(status_code=500, detail=result.error or "Agent failed")
    
    # Return updated report
    project = await orchestrator.db.get(Project, project_id)
    latest = await orchestrator._get_latest_report(project_id)
    
    return ReportResponse(
        id=latest.id,
        project_id=latest.project_id,
        version=latest.version,
        viability_score=latest.viability_score,
        verdict=latest.verdict,
        factor_scores=latest.factor_scores,
        factor_details=[],
        pivot_directions=latest.pivot_directions,
        action_plan=latest.action_plan,
        evidence_bundle=latest.evidence_bundle.get("citations", []),
        calibration_metadata=latest.calibration_metadata,
        pdf_path=latest.pdf_path,
        created_at=latest.created_at,
    )


# =============================================================================
# Report Access
# =============================================================================

@router.get("/projects/{project_id}/report", response_model=ReportResponse)
async def get_report(
    project_id: UUID,
    version: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
):
    """Get full validation report."""
    from app.models.project import Report
    
    stmt = select(Report).where(Report.project_id == project_id)
    if version:
        stmt = stmt.where(Report.version == version)
    else:
        stmt = stmt.order_by(Report.version.desc())
    
    stmt = stmt.limit(1)
    result = await db.execute(stmt)
    report = result.scalar_one_or_none()
    
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    return ReportResponse(
        id=report.id,
        project_id=report.project_id,
        version=report.version,
        viability_score=report.viability_score,
        verdict=report.verdict,
        factor_scores=report.factor_scores,
        factor_details=[],
        pivot_directions=report.pivot_directions,
        action_plan=report.action_plan,
        evidence_bundle=report.evidence_bundle.get("citations", []),
        calibration_metadata=report.calibration_metadata,
        pdf_path=report.pdf_path,
        created_at=report.created_at,
    )


@router.get("/projects/{project_id}/panel", response_model=PanelAggregateResponse)
async def get_panel_results(
    project_id: UUID,
    variant: str = "current",
    db: AsyncSession = Depends(get_db),
):
    """Get synthetic panel results."""
    from app.models.project import PanelSession
    
    stmt = select(PanelSession).where(
        PanelSession.project_id == project_id,
        PanelSession.concept_variant == variant,
    ).order_by(PanelSession.created_at.desc()).limit(1)
    
    result = await db.execute(stmt)
    session = result.scalar_one_or_none()
    
    if not session:
        raise HTTPException(status_code=404, detail="Panel results not found")
    
    return PanelAggregateResponse(
        session_id=session.id,
        n_personas=session.n_personas,
        method=session.method,
        buy_rate_distribution=session.aggregate_results.get("buy_rate_distribution", {}),
        buy_rate_ci=session.aggregate_results.get("buy_rate_ci", {}),
        objection_themes=session.aggregate_results.get("objection_themes", []),
        workflow_gap_map=session.aggregate_results.get("workflow_gap_map", {}),
        variant_rankings=session.aggregate_results.get("variant_rankings", []),
        price_sensitivity=session.aggregate_results.get("price_sensitivity"),
        caveats=[
            "Simulated buyers are directional research, not conversion forecasts",
            "Relative rankings are more reliable than absolute buy rates",
            "Budget/income effects replicate best; demographic splits less so",
        ],
        created_at=session.created_at,
    )


# =============================================================================
# Calibration Dashboard (Public)
# =============================================================================

@router.get("/calibration", response_model=CalibrationDashboardResponse)
async def get_calibration_dashboard(
    db: AsyncSession = Depends(get_db),
):
    """Public calibration metrics - shows how well predictions match reality."""
    # In production: query calibration_events table
    return CalibrationDashboardResponse(
        backtests=[
            {
                "date": "2025-01",
                "idea_type": "SaaS B2B",
                "predicted_buy_rate": 0.34,
                "actual_buy_rate": 0.12,
                "sample_size": 47,
            },
            {
                "date": "2025-03",
                "idea_type": "Local Café",
                "predicted_buy_rate": 0.67,
                "actual_buy_rate": 0.41,
                "sample_size": 23,
            },
            {
                "date": "2025-06",
                "idea_type": "E-com DTC",
                "predicted_buy_rate": 0.28,
                "actual_buy_rate": 0.19,
                "sample_size": 89,
            },
        ],
        aggregate_metrics={
            "mae_buy_rate": 0.182,
            "directional_accuracy": 0.87,
            "objection_recall": 0.91,
            "price_range_coverage": 0.76,
        },
        human_ceiling={
            "human_mae": 0.124,
            "our_mae": 0.182,
            "gap": 0.058,
        },
        live_calibration={
            "opt_in_users": 0,
            "total_validated": 0,
            "last_updated": "2026-01-01",
        },
    )


# =============================================================================
# Benchmarks
# =============================================================================

@router.get("/benchmarks", response_model=BenchmarkResponse)
async def get_benchmark(
    vertical: Vertical = Query(...),
    stage: str = Query("seed"),
    geography: str = Query("US"),
    metric: str = Query(...),
    db: AsyncSession = Depends(get_db),
):
    """Get benchmark percentiles for a metric."""
    from app.models.project import Benchmark
    
    stmt = select(Benchmark).where(
        Benchmark.vertical == vertical,
        Benchmark.stage == stage,
        Benchmark.geography == geography,
        Benchmark.metric_name == metric,
    ).order_by(Benchmark.as_of_date.desc()).limit(1)
    
    result = await db.execute(stmt)
    benchmark = result.scalar_one_or_none()
    
    if not benchmark:
        raise HTTPException(status_code=404, detail="Benchmark not found")
    
    return BenchmarkResponse(
        vertical=benchmark.vertical,
        stage=benchmark.stage,
        geography=benchmark.geography,
        metric=benchmark.metric_name,
        p25=float(benchmark.p25),
        p50=float(benchmark.p50),
        p75=float(benchmark.p75),
        sample_size=benchmark.sample_size,
        source=benchmark.source,
        as_of_date=benchmark.as_of_date,
    )


# =============================================================================
# Health & Info
# =============================================================================

@router.get("/health")
async def health_check():
    return {"status": "healthy", "version": settings.APP_VERSION}

@router.get("/agents")
async def list_agents():
    """List available agents and their execution order."""
    return {
        "agents": [
            {
                "name": name,
                "description": agent_registry.get(name)().description,
                "version": agent_registry.get(name)().version,
            }
            for name in agent_registry.get_execution_order()
        ],
        "execution_order": agent_registry.get_execution_order(),
    }