# Founder Validation Service - Technical Specification

## Product Vision
**"The first validation tool that shows you its calibration data."** A web-based service that combines real market data, calibrated synthetic panels, and continuous monitoring - with published backtest results so founders know exactly how much to trust each output.

## Core Value Props (vs. founder-skill & competitors)

| Feature | founder-skill | Preuve AI | **This Service** |
|---------|---------------|-----------|------------------|
| Data sources | None (local only) | 60+ live sources | **60+ live sources + benchmark DB** |
| Panel method | 100 agents, basic prompts | 50 agents, SSR-inspired | **SSR protocol + census-grounded personas** |
| Calibration | None published | None published | **Published backtests vs. real outcomes** |
| Vertical templates | No (one-size-fits-all) | No | **Yes: SaaS, Marketplace, Local, E-com, Hardware** |
| Continuous monitoring | No | Monthly re-scan (Sentinel) | **Real-time webhooks + weekly digests** |
| Team collaboration | No (CLI, single-player) | No | **Yes: comments, assignments, versions** |
| Execution integration | MCP context only | MCP + Lovable click | **GitHub Issues, Linear, Notion, Cursor, API** |
| White-label | No | Yes ($99 + $59/report) | **Yes, built-in from day 1** |
| Pricing | Free (MIT) | $59/report | **Free tier + $49/report + B2B tiers** |

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      Web Application (Next.js)                  │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌───────────┐  │
│  │  Dashboard  │ │  Projects   │ │  Team       │ │  Settings │  │
│  └─────────────┘ └─────────────┘ └─────────────┘ └───────────┘  │
└──────────────────────────┬──────────────────────────────────────┘
                           │ API (REST + WebSocket)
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
        │                  │                  │
        ▼                  ▼                  ▼
┌───────────────┐  ┌───────────────┐  ┌───────────────┐
│  Agent        │  │  Benchmark    │  │  External     │
│  Registry     │  │  Database     │  │  APIs         │
│               │  │  (Calibration │  │  (60+ sources)│
│               │  │  results,     │  │               │
│               │  │  census data, │  │               │
│               │  │  FoodAPS,     │  │               │
│               │  │  Crunchbase)  │  │               │
└───────────────┘  └───────────────┘  └───────────────┘
```

## Agent Pipeline (10 Parallel Agents)

Each agent owns a domain, queries live sources, returns structured findings with citations.

### 1. Competitor Scout
- **Sources**: G2, Capterra, Product Hunt, Crunchbase, Google Maps, App Stores, company websites
- **Output**: Named competitors, pricing, positioning, review complaints (themes + counts + verbatims), funding, team size, tech stack
- **Vertical specifics**: 
  - SaaS: G2 categories, Chrome Web Store, AWS Marketplace
  - Local: Google Maps, Yelp, Angie's List, Nextdoor
  - E-com: Shopify App Store, Amazon, TikTok Shop, Instagram
  - Hardware: Kickstarter, Indiegogo, Amazon, specialized forums

### 2. Market Sizer
- **Sources**: US Census (ACS, County Business Patterns), Eurostat, Statista API, IBISWorld, industry association reports, SEC filings (public comps), TAM/SAM/SOM methodology library
- **Output**: Top-down TAM/SAM/SOM with citations, bottom-up from founder inputs, sensitivity ranges, confidence intervals
- **Method**: Both approaches, cross-validated, 22-item self-check (like lool-ventures market-sizing skill)

### 3. Demand Signals
- **Sources**: Google Trends (pytrends), Reddit (Pushshift/Reddit API), Quora, G2 intent data, LinkedIn hiring signals, Similarweb, SEMrush/Approximate, app store download estimates
- **Output**: Search volume trends, pain point frequency, "willingness to pay" signals (discussion of pricing), hiring velocity in category, traffic to competitor sites

### 4. Pricing Intelligence
- **Sources**: Competitor pricing pages (scraped), Stripe Revenue Recognition data (public SaaS), SEC filings, Capchase/Pipe data, public financial reports
- **Output**: Price distribution (min/median/max), pricing model breakdown (per-seat, usage, tiered), discount frequency, enterprise vs. SMB pricing

### 5. Regulatory & Compliance
- **Sources**: Regulations.gov, state/local gov APIs, industry-specific (FDA, FCC, FINRA, HIPAA, GDPR), permit databases
- **Output**: Required licenses/permits, compliance costs, timeline, risk flags, links to official pages

### 6. Talent & Operations
- **Sources**: LinkedIn Talent Insights, Indeed, Glassdoor, Levels.fyi, Wellfound, Bureau of Labor Statistics, Upwork/Fiverr rates
- **Output**: Role definitions, salary bands, hiring difficulty, contractor vs. employee costs, tools stack with pricing

### 7. Unit Economics Calculator
- **Inputs**: Founder inputs + real supplier quotes (from agent 8) + benchmark CAC/LTV (from benchmark DB)
- **Output**: Contribution margin, break-even, payback, LTV/CAC, sensitivity table, cash flow projection
- **Method**: Same as founder-cfo unit_economics.py but with benchmark priors

### 8. Supplier & Vendor Intelligence
- **Sources**: ThomasNet, Alibaba, GlobalSources, industry-specific marketplaces, distributor catalogs, public procurement data
- **Output**: 3+ quotes per key input, MOQs, lead times, payment terms, reliability signals

### 9. Persona Engine (Census-Grounded)
- **Sources**: US Census ACS microdata (IPUMS), FoodAPS (USDA), BLS Consumer Expenditure Survey, Claritas/PRIZM segments, Experian Mosaic
- **Method**: 
  1. Stratified sampling from ACS for demographics (age, income, geography, household)
  2. Behavioral parameters from FoodAPS/CEX (purchase frequency, channel preference, price sensitivity)
  3. Personality from Big Five distributions (conditional on demographics)
  4. SSR protocol: free-text reactions → anchor mapping → probability distributions
- **Output**: 50-500 personas with full narrative profiles + structured attributes

### 10. Synthesis & Verdict
- **Inputs**: All 9 agent outputs
- **Process**: 
  1. Cross-validation (disagreements → re-run)
  2. Weighted scoring (6 factors: Market, Competition, Demand, Economics, Moat, Execution Risk)
  3. Pivot generation (3 specific directions with expected score lift)
  4. Pre-mortem (assume failure, write why)
- **Output**: 0-100 viability score, factor breakdown, verdict (Go/Caution/No-Go), 3 pivots, 30-day action plan, cited evidence for every claim

## Persona Engine Detail (SSR Protocol)

Based on Maier et al. (2025) & buyer-lens implementation:

```
┌────────────────────────────────────────────────────────────────┐
│                    PERSONA GENERATION                          │
├────────────────────────────────────────────────────────────────┤
│  1. DEMOGRAPHIC STRATIFICATION (ACS/IPUMS)                    │
│     - Sample N personas matching target geography + income    │
│     - Age, gender, ethnicity, education, household size,      │
│       employment, commute, tenure                              │
│                                                                │
│  2. BEHAVIORAL GROUNDING (FoodAPS + CEX)                      │
│     - Purchase frequency, channel mix, spend per occasion     │
│     - Price sensitivity (elasticity), variety seeking         │
│     - Brand loyalty, promotion response, stockpiling          │
│                                                                │
│  3. PSYCHOGRAPHIC LAYER (Big Five conditional)                │
│     - Openness, Conscientiousness, Extraversion,              │
│       Agreeableness, Neuroticism                               │
│     - Maps to: novelty seeking, deliberation, social influence│
│                                                                │
│  4. NARRATIVE PROFILE GENERATION                              │
│     - ~10,000 char structured narrative per persona           │
│     - Includes: daily routine, decision heuristics,           │
│       trusted sources, switching costs                        │
└────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│                    PANEL SIMULATION (SSR)                      │
├────────────────────────────────────────────────────────────────┤
│  FOR EACH PERSONA × CONCEPT VARIANT:                          │
│                                                                │
│  1. BROWSER-FIRST CAPTURE                                      │
│     - Render page as buyer sees it (Playwright)               │
│     - Extract: claims, pricing, integrations, missing info    │
│                                                                │
│  2. FREE-TEXT REACTION                                         │
│     - Prompt: "You are [persona]. You see this offer.         │
│       React naturally - what do you think, feel, do?"         │
│     - NO rating scales, NO multiple choice                    │
│                                                                │
│  3. SEMANTIC SIMILARITY RATING (SSR)                          │
│     - Map free text to probability distribution over          │
│       Likert anchors: "Definitely not" → "Definitely yes"    │
│     - Anchor statements calibrated on human data              │
│     - Output: P(buy) distribution, not point estimate         │
│                                                                │
│  4. WORKFLOW COVERAGE GAP MAP                                 │
│     - Which buyer workflows does the page address?            │
│     - Which are mentioned but not supported?                  │
│     - Which are completely missing? (silence = data)          │
│                                                                │
│  5. INCUMBENT FRAME                                            │
│     - What would this displace? (named competitor or workflow)│
│     - Vacuum intent ≠ real intent                             │
└────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│                    AGGREGATION & REPORTING                     │
├────────────────────────────────────────────────────────────────┤
│  - Segment-level P(buy) distributions (not averages)          │
│  - Objection themes with verbatims + counts                   │
│  - Relative variant ranking (statistically significant)       │
│  - Price sensitivity curves (Van Westendorp on SSR outputs)   │
│  - WORKFLOW GAP MAP: prioritized feature gaps                 │
│  - CAVEATS: "Relative rankings trustworthy; absolute          │
│    intent levels not calibrated to conversion"                │
└────────────────────────────────────────────────────────────────┘
```

## Calibration & Benchmarking System

### The Trust Gap
No current tool publishes: "We predicted X% buy rate, real pre-sale got Y%."

### Our Solution: Public Calibration Dashboard

```
┌────────────────────────────────────────────────────────────────┐
│                    CALIBRATION DASHBOARD (Public)              │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  BACKTESTS (Historical)                                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Date       │ Idea Type     │ Predicted │ Actual │ N   │  │
│  ├────────────┼───────────────┼───────────┼────────┼─────┤  │
│  │ 2025-01    │ SaaS B2B      │ 34% buy   │ 12%    │ 47  │  │
│  │ 2025-03    │ Local Café    │ 67% buy   │ 41%    │ 23  │  │
│  │ 2025-06    │ E-com DTC     │ 28% buy   │ 19%    │ 89  │  │
│  │ 2025-09    │ Marketplace   │ 45% buy   │ 38%    │ 12  │  │
│  └────────────┴───────────────┴───────────┴────────┴─────┘  │
│                                                                │
│  AGGREGATE METRICS                                             │
│  - Mean Absolute Error (buy rate): 18.2pp                     │
│  - Directional accuracy (rank variants): 87%                  │
│  - Objection theme recall: 91%                                │
│  - Price range coverage (PMC-PME contains real): 76%          │
│                                                                │
│  HUMAN CEILING (Same task, second human panel)                │
│  - Human panel MAE: 12.4pp                                    │
│  - Our panel MAE: 18.2pp                                      │
│  - Gap: 5.8pp (we publish this honestly)                      │
│                                                                │
│  LIVE CALIBRATION (Opt-in)                                     │
│  - Founders connect Stripe/Shopify/POS                        │
│  - We track predicted vs. actual automatically                │
│  - Aggregate anonymized results update weekly                 │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### Benchmark Database (Like Scalable Intelligence)
- 2,000+ European startups (Scalable) + YC companies + public SaaS comps
- Metrics by vertical, stage, geography: CAC, LTV, churn, growth rates, fundraising
- Used as priors in unit economics, market sizing, talent costs

## Vertical Templates

### 1. SaaS B2B
- **Competitors**: G2 categories, Chrome Store, AWS/Azure/GCP Marketplace
- **Demand**: G2 intent, hiring for relevant roles, SEO keywords, review velocity
- **Pricing**: Per-seat, usage-based, tiered; public comps (Snowflake, Datadog, etc.)
- **Personas**: Buyer roles (CTO, VP Eng, DevOps, Security), company size, tech stack
- **Unit Econ**: CAC from benchmarks, LTV from churn curves, payback periods
- **Regulatory**: SOC2, GDPR, HIPAA, FedRAMP depending on vertical

### 2. Marketplace (2-sided)
- **Competitors**: Supply-side + demand-side separately
- **Demand**: Search volume both sides, liquidity signals (time-to-fill, fill-rate)
- **Pricing**: Take rate, subscription, listing fees; chicken-egg dynamics
- **Personas**: Supply persona + demand persona (different panels)
- **Unit Econ**: CAC both sides, LTV both sides, marketplace take-rate economics
- **Regulatory**: Worker classification, payments licensing, liability

### 3. Local Services (Café, Gym, Salon, Trades)
- **Competitors**: Google Maps, Yelp, Nextdoor, Angie's List, Thumbtack
- **Demand**: Foot traffic (SafeGraph), search volume "near me", review sentiment
- **Pricing**: Local price surveys, menu scraping, membership vs. drop-in
- **Personas**: Census tract demographics + behavioral (FoodAPS for food, CEX for services)
- **Unit Econ**: Rent, labor, COGS per unit, capacity utilization, seasonal ramps
- **Regulatory**: Health dept, zoning, signage, labor law, sales tax

### 4. E-commerce DTC
- **Competitors**: Shopify App Store, Amazon, TikTok Shop, Instagram, brand sites
- **Demand**: Google Shopping, Meta Ad Library, TikTok Creative Center, keyword volume
- **Pricing**: Competitor price tracking, promotional cadence, bundle economics
- **Personas**: Platform-specific (TikTok vs. Google vs. Amazon shopper)
- **Unit Econ**: CAC by channel, AOV, repeat rate, contribution margin after ads
- **Regulatory**: Sales tax nexus, FDA/FTC claims, shipping restrictions

### 5. Hardware / CPG
- **Competitors**: Kickstarter, Indiegogo, Amazon, retail shelf (SPINS/Nielsen)
- **Demand**: Pre-order velocity, waitlist size, crowdfunding benchmarks
- **Pricing**: BOM cost + margin targets, retail keystone, DTC vs. wholesale
- **Personas**: Early adopter vs. mass market, usage occasion
- **Unit Econ**: BOM, tooling amortization, MOQ, freight, returns, warranty
- **Regulatory**: FCC/CE, UL, CPSC, FDA (if ingestible), Prop 65, packaging laws

## Data Sources & APIs (60+ Live Sources)

| Category | Sources | Access Method |
|----------|---------|---------------|
| **Competitors** | G2, Capterra, Product Hunt, Crunchbase, Google Maps Places, App Store Connect, Play Store, Chrome Web Store, AWS Marketplace, Azure Marketplace, G2 Intent | Official APIs + structured scraping (respectful, cached) |
| **Market Data** | US Census ACS (API), County Business Patterns, Eurostat, BLS CEX, FoodAPS (USDA), IPUMS, Statista (partner), IBISWorld (partner), PitchBook (partner), SEC EDGAR | APIs + bulk downloads |
| **Demand Signals** | Google Trends (pytrends), Reddit (Pushshift + API), Quora, Similarweb, SEMrush, Ahrefs, AppTweak, Sensor Tower, data.ai | APIs + unofficial (rate-limited) |
| **Pricing** | Competitor websites, Stripe Revenue Recognition (public filings), Capchase, Pipe, public SaaS financials, AWS Marketplace listings | Scraping + APIs |
| **Talent** | LinkedIn Talent Insights, Indeed, Glassdoor, Levels.fyi, Wellfound, BLS OES, Upwork, Fiverr | APIs + scraping |
| **Suppliers** | ThomasNet, Alibaba, GlobalSources, MFG.com, Xometry, Fictiv, Protolabs, distributor catalogs | APIs + scraping |
| **Regulatory** | Regulations.gov, state business portals, FDA, FCC, FINRA, SEC, USPTO, EUIPO, WIPO | APIs + scraping |
| **Financial Benchmarks** | YC directory, PitchBook, Crunchbase, public comps (SEC), KeyBanc SaaS Survey, OpenView, Bessemer, ICONIQ | APIs + PDF parsing |

## Database Schema (PostgreSQL)

```sql
-- Core entities
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    name TEXT NOT NULL,
    idea_text TEXT NOT NULL,
    vertical VARCHAR(50), -- 'saas_b2b', 'marketplace', 'local_service', 'ecom_dtc', 'hardware'
    status VARCHAR(20), -- 'draft', 'running', 'completed', 'archived'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id),
    version INT DEFAULT 1,
    viability_score INT, -- 0-100
    verdict VARCHAR(20), -- 'go', 'caution', 'no_go'
    factor_scores JSONB, -- {market: 72, competition: 45, ...}
    pivot_directions JSONB,
    action_plan JSONB,
    evidence_bundle JSONB, -- all agent outputs with citations
    calibration_metadata JSONB, -- model versions, data freshness
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE agent_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID REFERENCES reports(id),
    agent_name VARCHAR(50), -- 'competitor_scout', 'market_sizer', etc.
    status VARCHAR(20),
    input JSONB,
    output JSONB,
    citations JSONB, -- [{claim, source_url, accessed_at, confidence}]
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error TEXT
);

CREATE TABLE panel_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID REFERENCES reports(id),
    persona_set_id UUID REFERENCES persona_sets(id),
    concept_variant TEXT, -- 'current', 'pivot_1', 'pivot_2'
    n_personas INT,
    method VARCHAR(20), -- 'ssr_v1'
    aggregate_results JSONB, -- distributions, themes, rankings
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE persona_sets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vertical VARCHAR(50),
    geography VARCHAR(100),
    demographics_spec JSONB, -- ACS stratification params
    behavioral_spec JSONB,   -- FoodAPS/CEX params
    psychographic_spec JSONB, -- Big Five params
    n_personas INT,
    generation_metadata JSONB, -- model, seed, timestamp
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Calibration tracking
CREATE TABLE calibration_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID REFERENCES reports(id),
    metric_name VARCHAR(50), -- 'buy_rate', 'price_pmc', 'objection_recall'
    predicted_value NUMERIC,
    actual_value NUMERIC,
    source VARCHAR(50), -- 'stripe', 'shopify', 'pos', 'manual', 'pre_sale'
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Benchmark database
CREATE TABLE benchmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vertical VARCHAR(50),
    stage VARCHAR(20), -- 'pre_seed', 'seed', 'series_a', 'growth'
    geography VARCHAR(50),
    metric_name VARCHAR(50), -- 'cac', 'ltv', 'churn_monthly', 'growth_yoy'
    p25 NUMERIC, p50 NUMERIC, p75 NUMERIC,
    sample_size INT,
    source VARCHAR(100), -- 'scalable', 'yc', 'keybanc', 'openview', 'public_comps'
    as_of_date DATE
);
```

## API Design (REST + WebSocket)

```yaml
# POST /api/v1/projects
# Create validation project
{
  "idea_text": "A mobile app that connects...",
  "vertical": "saas_b2b",  # optional, auto-detected
  "target_geography": "US",
  "founder_context": {...}  # optional: experience, runway, team
}

# GET /api/v1/projects/{id}/status
# Returns: {status, progress: {competitor_scout: "done", market_sizer: "running", ...}}

# GET /api/v1/projects/{id}/report
# Returns full report with evidence

# POST /api/v1/projects/{id}/rerun
# {agents: ["competitor_scout"], concept_variant: "pivot_1"}

# POST /api/v1/projects/{id}/panel
# {n_personas: 100, concept_variant: "current", persona_set: "saas_b2b_us_v1"}

# GET /api/v1/calibration/dashboard
# Public calibration metrics

# GET /api/v1/benchmarks?vertical=saas_b2b&stage=seed&metric=cac
# Benchmark percentiles

# WebSocket /api/v1/projects/{id}/stream
# Real-time agent progress updates
```

## Frontend Pages (Next.js App Router)

```
/                           → Landing + Free Reality Check
/validate                   → Idea intake form (1 paragraph)
/projects                   → Dashboard (list, filter, search)
/projects/{id}              → Report dashboard
/projects/{id}/report       → Full report (sections, evidence, citations)
/projects/{id}/panel        → Panel results (distributions, themes, gaps)
/projects/{id}/financials   → Unit economics + sensitivity + benchmarks
/projects/{id}/competitors  → Competitor map + pricing + complaints
/projects/{id}/action-plan  → 30-day plan with task assignments
/projects/{id}/settings     → Team, integrations, monitoring
/calibration                → Public calibration dashboard
/benchmarks                 → Benchmark explorer (auth required)
/pricing                    → Pricing page
/consultants                → White-label landing
/api-docs                   → API reference
```

## White-Label Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                    WHITE-LABEL TENANT                          │
├────────────────────────────────────────────────────────────────┤
│  - Custom domain (CNAME)                                       │
│  - Custom branding (logo, colors, fonts, favicon)             │
│  - Custom email templates (SendGrid/Mailgun subaccount)       │
│  - Report template customization (sections, disclaimers)      │
│  - Client portal (shared links with per-section visibility)   │
│  - API keys for programmatic access                            │
│  - Billing: $99 setup + $49/report (volume discounts)         │
│  - Program tier: $499/mo for 30 projects + dedicated support  │
└────────────────────────────────────────────────────────────────┘
```

## Deployment Architecture (Cloudflare-First)

```
┌────────────────────────────────────────────────────────────────┐
│                     CLOUDFLARE EDGE                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │  Workers    │  │  D1 (SQLite)│  │  R2 (Object)│            │
│  │  (API,      │  │  (Reports,  │  │  (PDFs,     │            │
│  │   Auth,     │  │   Cache,    │  │   Exports,  │            │
│  │   Webhooks) │  │   Sessions) │  │   Assets)   │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
│         │                │                │                    │
│         └────────────────┼────────────────┘                    │
│                          ▼                                    │
│              ┌─────────────────────┐                          │
│              │   Hyperdrive        │                          │
│              │   (PostgreSQL       │                          │
│              │   Connection Pool)  │                          │
│              └─────────────────────┘                          │
│                          │                                    │
└──────────────────────────┼────────────────────────────────────┘
                           │
           ┌───────────────┼───────────────┐
           ▼               ▼               ▼
    ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
    │  Neon/      │ │  Upstash    │ │  Modal/     │
    │  Supabase   │ │  Redis      │ │  RunPod     │
    │  (Primary   │ │  (Queue,    │ │  (Worker    │
    │   Postgres) │ │   Cache)    │ │   Pool)     │
    └─────────────┘ └─────────────┘ └─────────────┘
```

### Why Cloudflare?
- **Workers**: Zero cold start, global, cheap ($5/mo for 10M requests)
- **D1**: SQLite at edge, perfect for report caching, sessions
- **R2**: Zero egress fees for PDF exports, assets
- **Hyperdrive**: Connection pooling to Neon/Supabase Postgres
- **Workers AI**: Run embedding models, small LLMs at edge
- **Queues**: Native job queue for agent orchestration

## Implementation Phases

### Phase 0: Foundation (Weeks 1-2)
- [ ] Project setup: Next.js + FastAPI + PostgreSQL + Redis
- [ ] Auth (Clerk), Payments (Stripe), Email (Resend)
- [ ] CI/CD: GitHub Actions → Cloudflare Workers + Neon
- [ ] Database schema, migrations (Alembic)
- [ ] Basic project CRUD, idea intake form

### Phase 1: Core Agents (Weeks 3-6)
- [ ] Competitor Scout (G2, Product Hunt, Crunchbase, Google Maps)
- [ ] Market Sizer (Census ACS, bottom-up calculator)
- [ ] Demand Signals (Google Trends, Reddit, basic SEO)
- [ ] Pricing Intelligence (competitor price scraping)
- [ ] Unit Economics Calculator (port unit_economics.py + benchmarks)
- [ ] Orchestrator: parallel agent execution, cross-validation, retry logic
- [ ] Report assembly + PDF export (React-PDF or Puppeteer)

### Phase 2: Persona Engine & Panel (Weeks 7-10)
- [ ] ACS/IPUMS data pipeline → stratified sampling
- [ ] FoodAPS/CEX behavioral parameter estimation
- [ ] Persona narrative generation (LLM)
- [ ] Browser capture (Playwright in Modal/RunPod)
- [ ] SSR protocol implementation (anchor mapping)
- [ ] Panel aggregation: distributions, themes, gap map
- [ ] Van Westendorp on SSR outputs

### Phase 3: Calibration & Benchmarks (Weeks 11-13)
- [ ] Calibration dashboard (public)
- [ ] Benchmark database ingestion (Scalable, YC, public comps)
- [ ] Opt-in live calibration (Stripe/Shopify webhooks)
- [ ] Backtest framework (historical predictions vs. outcomes)

### Phase 4: Vertical Templates (Weeks 14-16)
- [ ] SaaS B2B template (complete)
- [ ] Local Service template
- [ ] E-com DTC template
- [ ] Marketplace template
- [ ] Hardware/CPG template
- [ ] Auto-detection from idea text

### Phase 5: Team & Integrations (Weeks 17-20)
- [ ] Team workspace (invites, roles, comments)
- [ ] Versioned decisions (git-like history for reports)
- [ ] MCP server for report access
- [ ] Export to: GitHub Issues, Linear, Notion, Cursor, Lovable
- [ ] Webhook system (competitor alerts, price changes)
- [ ] White-label tenant system

### Phase 6: Launch & Growth (Weeks 21-24)
- [ ] Public calibration dashboard
- [ ] Free Reality Check (2 scans free)
- [ ] Pricing page, checkout, billing portal
- [ ] Consultant/agency program
- [ ] Content: benchmarks blog, case studies
- [ ] SEO, referral program, affiliate system

## Pricing Strategy

| Tier | Price | Includes | Target |
|------|-------|----------|--------|
| **Free** | $0 | 2 Reality Checks/mo, basic report, community support | Hobbyists, students |
| **Founder** | $49/report | Full 20-section report, 50-persona panel, 3 pivots, 30-day plan, PDF, MCP, 3-mo monitoring | Solo founders |
| **Founder 5-Pack** | $199 ($39.80 ea) | 5 Founder reports, valid 12 months | Serial founders |
| **Founder 10-Pack** | $349 ($34.90 ea) | 10 Founder reports, valid 12 months | Agencies testing |
| **Investor Package** | $499 | Founder report + pitch deck + financial model + investment memo + 2hr founder review | Fundraising |
| **Consultant Workspace** | $99 setup + $49/report | White-label, client portal, custom domain, commercial license | Consultants |
| **Program** | $499/mo | 30 projects/mo, white-label, API, dedicated support, SLA | Accelerators, VCs |
| **Enterprise** | Custom | Unlimited, SSO, audit logs, custom integrations, on-prem option | Corporates |

## Revenue Projections (Conservative)

| Month | Founder Reports | Consultant Reports | Program | MRR |
|-------|-----------------|-------------------|---------|-----|
| 3 | 50 | 5 | 0 | $2,750 |
| 6 | 200 | 30 | 2 | $12,950 |
| 12 | 500 | 100 | 5 | $34,500 |
| 18 | 1,000 | 250 | 10 | $72,000 |
| 24 | 2,000 | 500 | 20 | $145,000 |

Assumptions: 20% month-over-month growth, 30% consultant attach, 10% program conversion.

## Risk Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Data API costs explode | Medium | High | Cache aggressively, negotiate partnerships, usage-based pricing |
| Panel calibration stays poor | Medium | High | Publish honest benchmarks, focus on relative rankings, invest in SSR |
| Competitors copy features | High | Medium | Speed of execution, calibration moat, benchmark DB, white-label lock-in |
| Founder-skill adds web version | Low | Medium | They're MIT open source, different philosophy (local-first) |
| Regulation on AI simulations | Low | High | Transparent caveats, no medical/financial advice, legal review |
| Key person dependency (Jake) | Low | Medium | Document everything, build team, open-source core |

## Success Metrics (North Star)

1. **Calibration MAE < 15pp** (buy rate prediction vs. real pre-sale)
2. **Directional accuracy > 85%** (variant ranking)
3. **Time to report < 5 minutes** (from idea submit to dashboard)
4. **Free → Paid conversion > 8%**
5. **NPS > 50** (founders)
6. **Consultant workspace retention > 90% annually**
7. **Program tier > 10 customers by month 18**

## Open Questions (Need Decisions)

1. **Build vs. Buy benchmark data**: Partner with Scalable/PitchBook vs. build own from public sources
2. **Panel size default**: 50 (Preuve) vs. 100 (founder-skill) vs. 200+ (cost/quality tradeoff)
3. **Vertical launch order**: SaaS first (largest TAM, best data) vs. Local (underserved, high willingness to pay)
4. **Open-source strategy**: Core engine MIT (like founder-skill) vs. source-available (BSL) vs. closed
5. **Pricing**: $49 vs $59 vs $79 for Founder report (test with early beta)
6. **Team size for MVP**: 2 founders (full-stack + ML) vs. 3 (+ designer) vs. 4 (+ data engineer)

## Confidence: 8/10

**Strengths**: Validated market, proven technical approach (Preuve does 10 agents in 10 min), clear differentiation (calibration), multiple revenue streams, Cloudflare edge architecture keeps costs low.

**Risks**: Data costs, calibration quality, competitor response (Preuve well-funded), founder-skill adding web features.

**Key Insight**: The market doesn't need another "AI validator" - it needs a **calibrated** one. Publishing honest backtests is the moat.

---

*Generated: 2026-11-24 | Based on deep research of 20+ competitors, academic papers, and founder-skill source code*