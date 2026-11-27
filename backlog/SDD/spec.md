# SDD Spec - Founder Validation Service v0.2

## Problem
Founder-skill is a brilliant idea (11 skills, 4.7k stars) but it is local-only, has no visual interface, no real data sources, and no calibration. Competitors (Preuve AI) charge $59 for the same job but do not publish backtests.

## Outcome
A hosted service at a Cloudflare subdomain that:
1. Shows a dashboard for visual management of validation runs.
2. Uses real data sources where possible; marks demo data honestly.
3. Publishes calibration backtests with a human ceiling.
4. Is deployable in one command and health-checkable in one command.

## Functional Requirements
- FR-1: Dashboard must contain an Answer-First chunk in the first 150-300 characters under `<h1>`.
- FR-2: Dashboard must work in demo mode without API and in live mode with `/api/v1`.
- FR-3: API must expose: reality-check, projects CRUD, validate, report, panel, calibration, benchmarks, agents, health.
- FR-4: All demo/synthetic data must be labelled `synthetic: true`.
- FR-5: Worker must persist projects and calibration events in KV.
- FR-6: Health check must return exit 0 with 0 ERR.
- FR-7: Python backend must import cleanly and register all agents.

## Non-Functional Requirements
- NFR-1: Edge deployment, no cold starts (Cloudflare Workers).
- NFR-2: Single-file dashboard, no external CDN dependencies.
- NFR-3: Mobile responsive.
- NFR-4: All source claims in wiki marked measured/reported/derived.

## Acceptance Criteria
- `python scripts/health_check.py` → 0 ERR
- `python -m pytest tests -q` → green
- `https://founder.r00m.ru/health` → 200 JSON
- Dashboard shows calibration table with `synthetic` badges for demo rows

## Out of scope for v0.2
- Real 60+ API integrations (agents remain stubs in Python backend)
- Auth, payments, white-label tenants
- SSR panel implementation
