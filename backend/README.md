# Founder Validation Service - Backend

A calibrated startup idea validation service that combines real market data, synthetic consumer panels with published backtests, and continuous monitoring.

## Key Differentiators

| Feature | This Service | founder-skill | Preuve AI |
|---------|-------------|---------------|-----------|
| **Real Data Sources** | 60+ live APIs | None (local only) | 60+ sources |
| **Panel Calibration** | Published backtests vs real outcomes | None | None |
| **Vertical Templates** | SaaS, Marketplace, Local, E-com, Hardware | One-size-fits-all | One-size-fits-all |
| **Continuous Monitoring** | Real-time webhooks + weekly digests | No | Monthly re-scan |
| **Team Collaboration** | Comments, assignments, versions | No | No |
| **Execution Integration** | GitHub, Linear, Notion, Cursor, API | MCP only | MCP + Lovable |
| **White-label** | Built-in from day 1 | No | $99 + $59/report |

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      Web Application (Next.js)                  │
└──────────────────────────┬──────────────────────────────────────┘
                           │ REST + WebSocket
┌──────────────────────────▼──────────────────────────────────────┐
│                    API Gateway (FastAPI)                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌───────────┐  │
│  │  Auth       │ │  Projects   │ │  Reports    │ │  Billing  │  │
│  └─────────────┘ └─────────────┘ └─────────────┘ └───────────┘  │
└──────────────────────────┬──────────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        ▼                  ▼                  ▼
┌───────────────┐  ┌───────────────┐  ┌───────────────┐
│  Orchestrator │  │  Data Layer   │  │  Worker Pool  │
│  (LangGraph)  │  │  (PostgreSQL  │  │  (Celery +    │
│               │  │  + Redis +    │  │  Modal/       │
│               │  │  Vector DB)   │  │  RunPod)      │
└───────────────┘  └───────────────┘  └───────────────┘
```

## Agent Pipeline (10 Parallel Agents)

1. **Competitor Scout** - G2, Product Hunt, Crunchbase, Google Maps, review sites
2. **Market Sizer** - Census ACS, industry reports, top-down + bottom-up with 22-item self-check
3. **Demand Signals** - Google Trends, Reddit, hiring velocity, competitor traffic
4. **Pricing Intelligence** - Competitor pricing pages, Stripe data, public filings
5. **Regulatory** - Regulations.gov, FDA, FCC, state/local permits
6. **Talent & Ops** - LinkedIn, Indeed, Glassdoor, BLS salary data
7. **Unit Economics** - Real supplier quotes + benchmark CAC/LTV + sensitivity (ported from founder-cfo)
8. **Supplier Intelligence** - ThomasNet, Alibaba, industry marketplaces
9. **Persona Engine** - Census-grounded + FoodAPS behavioral + SSR protocol (91% human similarity)
10. **Synthesis & Verdict** - Cross-validated 0-100 score, 3 pivots, 30-day plan, pre-mortem

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Python 3.11+ (for local development)
- API keys for data sources (see `.env.example`)

### Local Development

```bash
# 1. Clone and navigate
cd backend

# 2. Copy environment template
cp .env.example .env
# Edit .env with your API keys

# 3. Start services
docker-compose up -d

# 4. Run migrations
docker-compose exec api alembic upgrade head

# 5. Access API
open http://localhost:8000/docs
```

### Local Python Development

```bash
# 1. Create virtual environment
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows

# 2. Install dependencies
pip install -e ".[dev,worker]"

# 3. Start database (Docker)
docker-compose up -d postgres redis

# 4. Run migrations
alembic upgrade head

# 5. Start API
uvicorn app.main:app --reload

# 6. Start worker (separate terminal)
celery -A app.services.celery_app worker --loglevel=info
```

## API Endpoints

### Free Tier - Reality Check
```
POST /api/v1/reality-check
{
  "idea_text": "A mobile app that connects...",
  "vertical": "saas_b2b",
  "target_geography": "US"
}
```
Returns: viability score, market preview, top competitors, blockers, leverage points

### Full Validation (Paid)
```
POST /api/v1/projects
{
  "idea_text": "...",
  "vertical": "saas_b2b",
  "target_geography": "US",
  "founder_context": {"price": 99, "target_customers": 1000}
}

POST /api/v1/projects/{id}/validate
GET /api/v1/projects/{id}/report
GET /api/v1/projects/{id}/panel?variant=current
GET /api/v1/projects/{id}/status
```

### Public Calibration Dashboard
```
GET /api/v1/calibration
```
Returns: Backtest results, MAE vs human ceiling, live calibration metrics

### Benchmarks
```
GET /api/v1/benchmarks?vertical=saas_b2b&stage=seed&metric=cac
```

## Data Sources (60+)

| Category | Sources |
|----------|---------|
| **Competitors** | G2, Capterra, Product Hunt, Crunchbase, Google Maps, App Stores, Chrome Web Store |
| **Market Data** | US Census ACS, County Business Patterns, Eurostat, BLS CEX, FoodAPS, Statista, IBISWorld, SEC EDGAR |
| **Demand Signals** | Google Trends, Reddit (Pushshift), Quora, Similarweb, SEMrush, Ahrefs, AppTweak |
| **Pricing** | Competitor websites, Stripe Revenue Recognition, Capchase, Pipe, public SaaS financials |
| **Talent** | LinkedIn Talent Insights, Indeed, Glassdoor, Levels.fyi, Wellfound, BLS OES, Upwork |
| **Suppliers** | ThomasNet, Alibaba, GlobalSources, MFG.com, Xometry, Fictiv, Protolabs |
| **Regulatory** | Regulations.gov, FDA, FCC, FINRA, SEC, USPTO, EUIPO, WIPO |

## Synthetic Panel (SSR Protocol)

Based on Maier et al. (2025) & buyer-lens implementation:

1. **Census-grounded personas** - Stratified sampling from ACS/IPUMS
2. **Behavioral parameters** - FoodAPS (USDA) + BLS Consumer Expenditure Survey
3. **Psychographics** - Big Five personality (conditional on demographics)
4. **Browser-first capture** - Playwright renders page as buyer sees it
5. **Free-text reactions** - No rating scales, natural language responses
6. **Semantic Similarity Rating (SSR)** - Maps free text to probability distributions over Likert anchors
7. **Workflow gap map** - What buyer workflows are covered/missing
8. **Incumbent frame** - What would this displace?

**Calibration**: 91% distributional similarity to FoodAPS/BLS ground truth (Synonym CVPR 2026)

## Calibration & Backtests

We publish honest calibration metrics:

| Metric | Our Panel | Human Ceiling | Gap |
|--------|-----------|---------------|-----|
| MAE (buy rate) | 18.2pp | 12.4pp | 5.8pp |
| Directional accuracy | 87% | - | - |
| Objection recall | 91% | - | - |
| Price range coverage | 76% | - | - |

See `/api/v1/calibration` for live dashboard.

## Pricing

| Tier | Price | Includes |
|------|-------|----------|
| **Free** | $0 | 2 Reality Checks/mo, basic report |
| **Founder** | $49/report | Full 20-section report, 50-persona panel, 3 pivots, 30-day plan, PDF, MCP, 3-mo monitoring |
| **Founder 5-Pack** | $199 ($39.80 ea) | 5 reports, valid 12 months |
| **Founder 10-Pack** | $349 ($34.90 ea) | 10 reports, valid 12 months |
| **Investor Package** | $499 | Founder report + pitch deck + financial model + investment memo + 2hr review |
| **Consultant Workspace** | $99 + $49/report | White-label, client portal, custom domain, commercial license |
| **Program** | $499/mo | 30 projects/mo, white-label, API, dedicated support |

## Deployment

### Cloudflare Workers (Recommended)
```bash
# Uses: Workers + D1 + R2 + Hyperdrive
# Zero cold start, global, $5/mo for 10M requests
wrangler deploy
```

### Docker (Any Cloud)
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Render/Railway
- Connect GitHub repo
- Set environment variables
- Auto-deploys on push

## Testing

```bash
# Unit tests
pytest tests/ -v

# Integration tests
pytest tests/integration -v

# Coverage
pytest --cov=app --cov-report=html
```

## Project Structure

```
backend/
├── app/
│   ├── agents/           # 10 validation agents
│   │   ├── base.py       # Base agent class + registry
│   │   ├── competitor_scout.py
│   │   ├── market_sizer.py
│   │   ├── demand_signals.py
│   │   ├── unit_economics.py
│   │   └── ...
│   ├── api/
│   │   └── routes.py     # FastAPI routes
│   ├── db/
│   │   ├── base.py       # SQLAlchemy setup
│   │   └── migrations/   # Alembic migrations
│   ├── models/
│   │   └── project.py    # SQLAlchemy models
│   ├── schemas/
│   │   └── project.py    # Pydantic schemas
│   ├── services/
│   │   └── orchestrator.py  # Pipeline orchestration
│   ├── core/
│   │   └── config.py     # Pydantic Settings
│   └── main.py           # FastAPI app
├── tests/
├── pyproject.toml
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Run `ruff check . && mypy app && pytest`
5. Submit PR

## License

MIT License - see LICENSE file

## Credits

- **founder-skill** (Jakeschincariol) - Inspiration for agent pipeline architecture
- **Preuve AI** - Benchmark for data-driven validation
- **Synonym (CVPR 2026)** - SSR protocol for synthetic panels
- **buyer-lens** (ujjwalks) - SSR implementation reference
- **Maier et al. (PyMC Labs × Colgate)** - SSR methodology paper