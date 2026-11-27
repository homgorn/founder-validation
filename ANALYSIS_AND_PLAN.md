# Founder-Skill Deep Analysis & Competitive Landscape

## Current State of founder-skill (Jakeschincariol/founder-skill)

- **11 Claude skills** that work in sequence: board → competitors → consumer → pricing → offer → cfo → marketing → brand → ops → launch → plan
- **MIT licensed, free, local-only** (no network calls by design)
- **Python tools** (standard library only): panel.py, van_westendorp.py, unit_economics.py, compile.py
- **4.7k GitHub stars** in ~6 weeks (viral growth, single commit Oct 7, 2026)
- **Key innovation**: 100-agent consumer panel simulation + computed verdict (not LLM-written)
- **Known bugs** (from Preuve AI review):
  1. Plan with no costs reads Profitable (contribution > 0 check passes vacuously)
  2. Offer re-test reuses earlier answers (panel state not reset)
  3. "12,50" European decimal reads as 1250 (locale parsing)
  4. Missing cost fields don't error - they default to 0

## Competitive Landscape (2026)

### Free Tier
- **ValidatorAI** - Free core, 300K+ users, freemium + advisory + affiliate referrals
- **FounderPal** - Free tools + lifetime deals $49-199, marketing-focused

### Paid One-Time Reports ($29-59)
- **Preuve AI** - $59/report, 60+ live sources, 10 agents, MCP access, Sentinel monitoring
- **DimeADozen** - $9-39/report, research-backed, retention benchmarks
- **Validifier** - Free tier + $29/mo Pro, 15-section decision document
- **IdeaProof** - €19.99 for ~3 validations (credits)

### Subscription
- **PainOnSocial** - $19/mo for Reddit pain mining
- **IdeaBrowser** - $499/yr for idea database

### White-Label/B2B
- **Preuve AI Consultants** - $99 workspace + $59/report, 30+/mo = Program tier
- **IdeaLedger** - Free skill + Scalable Intelligence (2000 EU startups benchmarks)

## State of Synthetic Consumer Research (2026)

### Key Papers & Benchmarks
- **Synonym (CVPR 2026)**: 5,000 personas, 91% distributional similarity (1-JS) to FoodAPS/BLS ground truth
- **Maier et al. (PyMC Labs × Colgate)**: SSR protocol - free text → anchor mapping recovers 90% human test-retest reliability
- **buyer-lens (ujjwalks)**: Implements SSR, workflow-coverage gap map, incumbent frame
- **market-swarm (rockywuest)**: Explicitly unvalidated, documents validation.md
- **Tiresias / Launch Simulation (Japan)**: r=0.78-0.92 correlation with real purchase data (beverage category)

### Consistent Failure Modes (Dev.to analysis, 4501 answers across 3 models)
1. **Variance compression**: Simulated answers less spread than real (154/164 outcomes)
2. **Segment gap exaggeration**: 2-4x wider gaps, wrong top segment ~50% of US cases
3. **Agreeable bias**: 64-70% predicted buy vs 43% real
4. **Persona detail backfires**: Plain prompt 64% headline accuracy vs 10-persona panel 44%
5. **Geographic bias**: US/UK track well, others poorly
6. **Verdict instability**: Same product, 3 panels → 94% no vs 23% vs 29% no (spread 0.3-0.5 SD)

### What Works
- **Direction & discovery**: Which option ahead, objections, confusing wording
- **Relative rankings**: Compare scores, not verdicts
- **Budget/income effects**: Replicate best
- **Objection themes**: Consistent and useful

## Market Opportunity

### What's Missing in Current Tools
1. **No calibration/benchmarking**: No tool shows "our panel predicted X, real outcome was Y"
2. **No vertical specialization**: All horizontal (SaaS, local, e-commerce same method)
3. **No real-data grounding for personas**: Personas from founder guesses, not census/behavioral data
4. **No continuous validation loop**: Preuve Sentinel is monthly re-scan, not live monitoring
5. **No integration with execution**: "Build with AI" is just MCP context, not actual building
6. **No team collaboration**: Single-player CLI workflow
7. **No investor/partner deliverables automation**: Manual PDF export
8. **Pricing intelligence**: Competitor pricing from live sources, not guesses
9. **Demand signals**: Real search volume, Reddit pain, hiring signals, not simulated

### Business Model Opportunities
1. **SaaS with free tier**: Free Reality Check → $49-79 Founder Report → $399-499 Investor Package
2. **White-label for accelerators/VCs/consultants**: $99-299/mo + per-seat
3. **Vertical-specific**: "Validate your SaaS idea", "Validate your local service", "Validate your e-commerce brand"
4. **Data subscriptions**: Benchmark database access (like Scalable Intelligence)
5. **API/MCP**: Let other agents consume validation results

## Technical Architecture for a Better Service

### Core Pipeline
1. **Intake**: Natural language → structured idea spec (like Preuve: 1 paragraph → 10 agents)
2. **Research Agents** (parallel):
   - Competitors (G2, Product Hunt, Crunchbase, Google Maps, review sites)
   - Market sizing (Census, ACS, Statista, industry reports via APIs)
   - Demand signals (Google Trends, Reddit, Quora, G2 intent, hiring data)
   - Pricing intelligence (competitor price pages, Stripe data, public filings)
   - Regulatory (Gov APIs, industry-specific)
   - Talent/hiring (LinkedIn, Indeed, Glassdoor)
3. **Persona Engine**: Census-grounded + behavioral (FoodAPS-style) + SSR protocol
4. **Panel Simulation**: Free-text reactions → SSR scoring → relative rankings
5. **Unit Economics**: Real supplier quotes + benchmark CAC/LTV + sensitivity
6. **Synthesis**: Cross-validated verdict + cited evidence + actionable pivots
7. **Deliverables**: Web dashboard + PDF + MCP + API + white-label

### Key Differentiators
1. **Citation-first**: Every claim linked to live source (like Preuve)
2. **Calibrated panels**: Publish backtest results, show human ceiling
3. **Vertical templates**: SaaS, marketplace, local service, e-commerce, hardware
4. **Continuous mode**: Webhook on competitor launch, price change, review spike
5. **Team workspace**: Comments, assignments, versioned decisions
6. **Export to execution**: Lovable, Cursor, GitHub Issues, Linear, Notion

## Recommended Next Steps

1. **Build MVP as a service** (not just skills) - Web app with the same methodology but:
   - Real data sources (not simulated)
   - Calibrated panel (SSR protocol)
   - Vertical templates
   - Team collaboration
   - Continuous monitoring

2. **Open-source the core engine** (like founder-skill) but sell:
   - Hosted version with data APIs
   - White-label
   - Benchmark database
   - Continuous monitoring

3. **Target segments in order**:
   - Solo founders (B2C, $59/report)
   - Agencies/consultants (B2B, white-label $99+$59/report)
   - Accelerators/VCs (B2B, Program tier $299-999/mo)
   - Corporate innovation (B2B, enterprise)

4. **Pricing strategy**:
   - Free: 2 Reality Checks/mo
   - Founder Report: $59 one-time (or $49 early bird)
   - 5-pack: $199, 10-pack: $349
   - Investor Package: $499
   - Consultant Workspace: $99 + $59/report
   - Program: $499/mo for 30 projects
   - Enterprise: Custom

5. **Technical stack**:
   - Backend: Python (FastAPI) + Celery for async agents
   - Frontend: Next.js + React
   - Agents: LangGraph or custom orchestrator
   - Data: PostgreSQL + Redis + vector DB for embeddings
   - Deploy: Cloudflare Workers + D1 + R2 (or Render/Railway)
   - Auth: Clerk or Auth0
   - Payments: Stripe

## Confidence: 8/10

This is a validated market with clear willingness to pay ($59-499). The technical approach is proven (Preuve AI does 10 agents + 60 sources in 10 min). The gap is in calibration, verticalization, and continuous validation - all solvable with current tech.

Sources: Web research 2026-11-24, Preuve AI pricing/docs, ValidatorAI FAQ, FounderPal pricing, Synonym CVPR 2026 paper, buyer-lens GitHub, market-swarm GitHub, Dev.to synthetic research analysis, Preuve AI founder-skill review (biased but technically accurate on bugs).