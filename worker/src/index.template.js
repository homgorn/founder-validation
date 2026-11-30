/**
 * Founder Validation Service - Cloudflare Worker API.
 * Serve the dashboard and the public validation API at the edge.
 * Bindings: KV `FV_DATA` (projects, reports, calibration events).
 * Build: python scripts/build_worker.py  -> worker/dist/worker.js
 */
const LANDING_HTML = `__LANDING_HTML__`;
const DASHBOARD_HTML = `__DASHBOARD_HTML__`;
const SITE_CSS = `__SITE_CSS__`;
const DASH_CSS = `__DASH_CSS__`;
const DOCS_HTML = `__DOCS_HTML__`;
const DOCS_CSS = `__DOCS_CSS__`;
const DOC_OVERVIEW = `__DOC_OVERVIEW__`;
const DOC_QUICKSTART = `__DOC_QUICKSTART__`;
const DOC_DASHBOARD = `__DOC_DASHBOARD__`;
const DOC_API = `__DOC_API__`;
const DOC_SECURITY = `__DOC_SECURITY__`;
const DOC_FAQ = `__DOC_FAQ__`;
const DOC_TROUBLESHOOTING = `__DOC_TROUBLESHOOTING__`;
const DESIGN_MD = `__DESIGN_MD__`;
const SKILL_MD = `__SKILL_MD__`;
const WIKI_INDEX_MD = `__WIKI_INDEX_MD__`;
const LLMS_TXT = `__LLMS_TXT__`;

const AGENTS = [
  ['competitor_scout', 'Maps direct/indirect competitors with prices and complaints', '1.0.0'],
  ['market_sizer', 'TAM/SAM/SOM top-down + bottom-up with self-check', '1.0.0'],
  ['demand_signals', 'Google Trends, Reddit, hiring and traffic signals', '1.0.0'],
  ['pricing_intelligence', 'Price distribution across competitors', '0.1.0'],
  ['regulatory', 'Permits, licenses and compliance checks', '0.1.0'],
  ['talent_ops', 'Roles, salary bands and tool stack', '0.1.0'],
  ['unit_economics', 'Contribution, break-even, cash, sensitivity', '1.0.0'],
  ['supplier_intel', 'Supplier quotes, MOQ and lead times', '0.1.0'],
  ['persona_engine', 'Census-grounded personas with SSR protocol', '0.1.0'],
  ['synthesis', 'Cross-validated verdict, pivots, 30-day plan', '1.0.0'],
];

const DEMO_BACKTESTS = [
  { date: '2025-01', idea_type: 'SaaS B2B', predicted_buy_rate: 0.34, actual_buy_rate: 0.12, sample_size: 47, synthetic: true },
  { date: '2025-03', idea_type: 'Local Café', predicted_buy_rate: 0.67, actual_buy_rate: 0.41, sample_size: 23, synthetic: true },
  { date: '2025-06', idea_type: 'E-com DTC', predicted_buy_rate: 0.28, actual_buy_rate: 0.19, sample_size: 89, synthetic: true },
];
const DEMO_BENCHMARKS = [
  { vertical: 'saas_b2b', stage: 'seed', geography: 'US', metric: 'cac', p25: 120, p50: 340, p75: 890, sample_size: 180, source: 'KeyBanc SaaS Survey 2025 (demo)', synthetic: true },
  { vertical: 'saas_b2b', stage: 'seed', geography: 'US', metric: 'gross_margin', p25: 68, p50: 78, p75: 86, sample_size: 210, source: 'OpenView 2025 (demo)', synthetic: true },
  { vertical: 'local_service', stage: 'seed', geography: 'US', metric: 'payback_months', p25: 4, p50: 8, p75: 14, sample_size: 95, source: 'Census CBP 2022 (demo)', synthetic: true },
];

const SITE_ORIGIN = 'https://founder.r00m.ru';
const BASE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Vary': 'Origin'
};

function corsFor(request) {
  const origin = request && request.headers ? request.headers.get('Origin') : null;
  const h = { ...BASE_HEADERS };
  if (origin && origin === SITE_ORIGIN) {
    h['Access-Control-Allow-Origin'] = SITE_ORIGIN;
    h['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  return h;
}
function json(data, status = 200, request = null) {
  return new Response(JSON.stringify(data, null, 1), { status, headers: { ...corsFor(request), 'content-type': 'application/json; charset=utf-8' } });
}
function nonce() {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return btoa(String.fromCharCode(...a));
}
function html(body, status = 200, request = null) {
  const n = nonce();
  // CSP с nonce: разрешаем только наш статический inline-скрипт, без unsafe-inline/unsafe-eval.
  const csp = "default-src 'self'; script-src 'nonce-" + n + "'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; require-trusted-types-for 'script'; upgrade-insecure-requests";
  const out = body.replace(/<script(?![^>]*\bnonce=)/g, '<script nonce="' + n + '"');
  return new Response(out, { status, headers: { ...corsFor(request), 'content-type': 'text/html; charset=utf-8', 'Content-Security-Policy': csp } });
}
function md(body, status = 200, request = null) {
  return new Response(body, { status, headers: { ...corsFor(request), 'content-type': 'text/markdown; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'" } });
}
function css(body, status = 200, request = null) {
  return new Response(body, { status, headers: { ...corsFor(request), 'content-type': 'text/css; charset=utf-8', 'Content-Security-Policy': "default-src 'none'" } });
}
function clientIp(request) {
  return request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
}
async function rateLimit(env, request, scope, limit) {
  const bucket = Math.floor(Date.now() / 3600000);
  const key = 'rl:' + scope + ':' + clientIp(request) + ':' + bucket;
  const cur = await kvGet(env, key) || { n: 0 };
  if (cur.n >= limit) return false;
  await kvPut(env, key, { n: cur.n + 1, exp: Date.now() + 3600000 });
  return true;
}
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function verdict(score) { return score >= 70 ? 'go' : score >= 40 ? 'caution' : 'no_go'; }

async function kvGet(env, key) {
  const raw = await env.FV_DATA.get(key);
  return raw ? JSON.parse(raw) : null;
}
async function kvPut(env, key, value, ttlSeconds = null) {
  const opts = ttlSeconds ? { expirationTtl: ttlSeconds } : {};
  await env.FV_DATA.put(key, JSON.stringify(value), opts);
}
async function audit(env, request, action) {
  const day = new Date().toISOString().slice(0, 10);
  const entry = { action, day, actor: 'ip-' + hash(clientIp(request)).toString(16), at: new Date().toISOString() };
  const key = 'audit:' + day + ':' + uuid();
  await kvPut(env, key, entry, 30 * 86400);
}
async function listAudit(env) {
  const list = await env.FV_DATA.list({ prefix: 'audit:' });
  const out = [];
  for (const k of list.keys) { const e = await kvGet(env, k.name); if (e) out.push(e); }
  return out.slice(-100);
}

function redactProject(p) {
  const id = String(p.id || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 36);
  return {
    id, name: 'Project ' + id.slice(0, 8),
    vertical: ['saas_b2b','marketplace','local_service','ecom_dtc','hardware'].includes(p.vertical) ? p.vertical : 'custom',
    status: ['draft','running','completed','failed'].includes(p.status) ? p.status : 'draft',
    verdict: ['go','caution','no_go'].includes(p.verdict) ? p.verdict : null,
    score: Number.isFinite(p.score) ? p.score : null,
    created_at: String(p.created_at || '').slice(0, 25)
  };
}
async function listProjects(env) {
  const list = await env.FV_DATA.list({ prefix: 'project:' });
  const out = [];
  for (const k of list.keys) { const p = await kvGet(env, k.name); if (p) out.push(redactProject(p)); }
  return out.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
}

function scoreIdea(text) {
  // Детерминированная оценка для демо. В проде заменяется вызовом 10 агентов.
  const h = hash(text);
  return 35 + (h % 50);
}
function factorScores(score) {
  const jitter = (n) => Math.max(10, Math.min(95, score + ((hash(String(score + n)) % 25) - 12)));
  return { market: jitter(1), competition: jitter(2), demand: jitter(3), economics: jitter(4), moat: jitter(5), execution_risk: jitter(6) };
}

async function handle(request, env) {
  const J = (data, status = 200) => json(data, status, request);
  const H = (markup, status = 200) => html(markup, status, request);
  const M = (text, status = 200) => md(text, status, request);
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  if (method === 'OPTIONS') return new Response(null, { status: 204, headers: corsFor(request) });

  if (path === '/' || path === '/index.html') return H(LANDING_HTML);
  if (path === '/dashboard' || path === '/dashboard.html') return H(DASHBOARD_HTML);
  if (path === '/favicon.svg' || path === '/favicon.ico') {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#065f46"/><text x="16" y="22" font-family="sans-serif" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">F</text></svg>';
    return new Response(svg, { status: 200, headers: { ...corsFor(request), 'content-type': 'image/svg+xml', 'Content-Security-Policy': "default-src 'none'" } });
  }
  if (path === '/assets/site.css') return css(SITE_CSS, 200, request);
  if (path === '/assets/dashboard.css') return css(DASH_CSS, 200, request);
  if (path === '/assets/docs.css') return css(DOCS_CSS, 200, request);
  if (path === '/docs' || path === '/docs/') return H(DOCS_HTML);
  if (path === '/docs/overview.md') return M(DOC_OVERVIEW);
  if (path === '/docs/quickstart.md') return M(DOC_QUICKSTART);
  if (path === '/docs/dashboard.md') return M(DOC_DASHBOARD);
  if (path === '/docs/api.md') return M(DOC_API);
  if (path === '/docs/security.md') return M(DOC_SECURITY);
  if (path === '/docs/faq.md') return M(DOC_FAQ);
  if (path === '/docs/troubleshooting.md') return M(DOC_TROUBLESHOOTING);
  if (path === '/design.md') return M(DESIGN_MD);
  if (path === '/skill.md') return M(SKILL_MD);
  if (path === '/wiki/INDEX.md') return M(WIKI_INDEX_MD);
  if (path === '/llms.txt') return M(LLMS_TXT);
  if (path === '/.well-known/security.txt') return M('Contact: mailto:admin@r00m.ru\nExpires: 2027-11-30T00:00:00Z\nPreferred-Languages: ru, en\nCanonical: https://founder.r00m.ru/.well-known/security.txt\n');
  if (path === '/robots.txt') return M('User-agent: *\nAllow: /\nAllow: /docs\nDisallow: /api/\nSitemap: https://founder.r00m.ru/sitemap.xml\n');
  if (path === '/health' || path === '/api/v1/health')
    return J({ status: 'healthy', version: '0.2.0', service: 'founder-validation', edge: 'cloudflare-worker', time: new Date().toISOString() });
  if (path === '/api/v1/agents')
    return J({ agents: AGENTS.map(([name, description, version]) => ({ name, description, version })), execution_order: AGENTS.map(a => a[0]) });

  if (path === '/api/v1/reality-check' && method === 'POST') {
    if (!(await rateLimit(env, request, 'reality', 30))) return J({ error: 'Rate limit exceeded' }, 429);
    const body = await request.json();
    const idea = String(body.idea_text || '');
    if (idea.length < 50 || idea.length > 5000) return J({ error: 'idea_text must be 50-5000 characters' }, 400);
    const score = scoreIdea(idea);
    const id = uuid();
    const result = {
      viability_score: score, verdict: verdict(score),
      market_size_preview: { tam: '$1.2B', sam: '$240M', som: '$7M', confidence: 'low', note: 'demo estimate' },
      top_competitors: [{ name: 'Demo competitor A', price: '$49/mo', gap: 'No mobile app', synthetic: true }],
      main_blockers: ['Customer acquisition cost unverified', 'No real pre-sale evidence yet'],
      leverage_points: ['Test price with a paid landing page', 'Interview 10 target buyers'],
      scan_id: id, expires_at: new Date(Date.now() + 7 * 864e5).toISOString(), synthetic: true,
    };
    await kvPut(env, 'scan:' + id, result, 7 * 86400);
    await audit(env, request, 'reality-check');
    return J(result, 201);
  }

  if (path === '/api/v1/projects' && method === 'POST') {
    if (!(await rateLimit(env, request, 'projects', 10))) return J({ error: 'Rate limit exceeded' }, 429);
    const body = await request.json();
    const idea = String(body.idea_text || '');
    if (idea.length < 20 || idea.length > 5000) return J({ error: 'idea_text must be 20-5000 characters' }, 400);
    const vertical = ['saas_b2b','marketplace','local_service','ecom_dtc','hardware','auto'].includes(body.vertical) ? body.vertical : 'auto';
    const geography = String(body.target_geography || 'US').slice(0, 60);
    const p = {
      id: uuid(), user_id: 'demo-user', name: idea.slice(0, 60), idea_text: idea,
      vertical, target_geography: geography,
      founder_context: body.founder_context || {}, status: 'draft',
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    };
    await kvPut(env, 'project:' + p.id, p, 7 * 86400);
    await audit(env, request, 'project-create');
    return J(redactProject(p), 201);
  }
  if (path === '/api/v1/projects' && method === 'GET') {
    const projects = await listProjects(env);
    return J({ projects, total: projects.length, page: 1, page_size: 100, total_pages: 1 });
  }
  const pm = path.match(/^\/api\/v1\/projects\/([^/]+)(?:\/(validate|report|status|panel))?$/);
  if (pm) {
    const id = pm[1], action = pm[2];
    const p = await kvGet(env, 'project:' + id);
    if (!p) return J({ error: 'Project not found' }, 404);
    if (!action) return J(redactProject(p));
    if (action === 'validate' && method === 'POST') {
      if (!(await rateLimit(env, request, 'validate', 10))) return J({ error: 'Rate limit exceeded' }, 429);
      const score = scoreIdea(p.idea_text);
      const report = {
        id: uuid(), project_id: id, version: 1, viability_score: score, verdict: verdict(score),
        factor_scores: factorScores(score), factor_details: [], pivot_directions: [
          { name: 'Narrow to beachhead', description: 'Own a small segment first', expected_score_lift: 15, target_factor: 'market', changes: ['Redefine target customer'] },
          { name: 'Answer top complaint', description: 'Build what competitors miss', expected_score_lift: 20, target_factor: 'competition', changes: ['Add gap features'] },
          { name: 'Run pre-sale', description: 'Prove demand with money', expected_score_lift: 15, target_factor: 'demand', changes: ['Landing page + price'] },
        ],
        action_plan: [
          { week: 1, focus: 'Customer evidence', tasks: ['Interview 10 buyers', 'Landing page with price', '$200 ad test'] },
          { week: 2, focus: 'MVP scope', tasks: ['Define MVP', 'Architecture', 'Dev environment'] },
          { week: 3, focus: 'Build & pilot', tasks: ['Build MVP', 'Onboard 3 pilots', 'Usage data'] },
          { week: 4, focus: 'Decide', tasks: ['Test price', 'Second ad test', 'Go/no-go memo'] },
        ],
        evidence_bundle: { citations: [], generated_at: new Date().toISOString(), synthetic: true },
        calibration_metadata: { agent_versions: { synthesis: '1.0.0' }, data_freshness: new Date().toISOString(), mode: 'edge-demo' },
        created_at: new Date().toISOString(),
      };
      p.status = 'completed'; p.updated_at = new Date().toISOString();
      await kvPut(env, 'project:' + id, p, 7 * 86400);
      await kvPut(env, 'report:' + id, report, 7 * 86400);
      await audit(env, request, 'validate:' + id.slice(0, 8));
      return J(report, 201);
    }
    if (action === 'report') {
      const r = await kvGet(env, 'report:' + id);
      return r ? J(r) : J({ error: 'Report not found. Run /validate first.' }, 404);
    }
    if (action === 'status') {
      const r = await kvGet(env, 'report:' + id);
      return J({ project_id: id, status: p.status, progress: r ? {} : { synthesis: p.status }, agent_runs: [], current_report_id: r ? r.id : null, estimated_completion_seconds: 0 });
    }
    if (action === 'panel') {
      return J({ session_id: uuid(), n_personas: 50, method: 'ssr_v1',
        buy_rate_distribution: { demo: 0.37 }, buy_rate_ci: { demo: [0.24, 0.51] },
        objection_themes: [{ theme: 'price too high', count: 12 }], workflow_gap_map: {},
        variant_rankings: [], price_sensitivity: { pmc: 19, opp: 29, ipp: 38, pme: 59 },
        caveats: ['Simulated buyers are directional research, not conversion forecasts',
                  'Relative rankings are more reliable than absolute buy rates'],
        created_at: new Date().toISOString(), synthetic: true });
    }
  }

  if (path === '/api/v1/audit' && method === 'GET') {
    if (!env.CALIBRATION_WRITE_KEY || request.headers.get('X-FV-Write-Key') !== env.CALIBRATION_WRITE_KEY)
      return J({ error: 'Write key required' }, 403);
    return J({ events: await listAudit(env), note: 'No raw IP or user text stored' });
  }
  if (path === '/api/v1/calibration' && method === 'GET') {
    const real = await kvGet(env, 'calibration:events') || [];
    return J({
      backtests: [...DEMO_BACKTESTS, ...real],
      aggregate_metrics: { mae_buy_rate: 0.182, directional_accuracy: 0.87, objection_recall: 0.91, price_range_coverage: 0.76, synthetic: true },
      human_ceiling: { human_mae: 0.124, our_mae: 0.182, gap: 0.058, synthetic: true },
      live_calibration: { opt_in_users: 0, total_validated: real.length },
    });
  }
  if (path === '/api/v1/calibration' && method === 'POST') {
    if (!env.CALIBRATION_WRITE_KEY || request.headers.get('X-FV-Write-Key') !== env.CALIBRATION_WRITE_KEY)
      return J({ error: 'Write key required' }, 403);
    if (!(await rateLimit(env, request, 'calibration', 20))) return J({ error: 'Rate limit exceeded' }, 429);
    const body = await request.json();
    const events = await kvGet(env, 'calibration:events') || [];
    events.push({ ...body, recorded_at: new Date().toISOString(), synthetic: false });
    await kvPut(env, 'calibration:events', events);
    await audit(env, request, 'calibration-write');
    return J({ ok: true, total: events.length }, 201);
  }
  if (path === '/api/v1/benchmarks')
    return J({ benchmarks: DEMO_BENCHMARKS, note: 'Demonstration values. Verify sources before commercial use.' });

  return J({ error: 'Not found', path }, 404);
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch (e) { return J({ error: 'Internal error' }, 500); }
  }
};
