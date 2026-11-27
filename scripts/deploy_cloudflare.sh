#!/usr/bin/env bash
# Deploy Founder Validation Service to Cloudflare Workers.
# Usage: bash scripts/deploy_cloudflare.sh [subdomain]
set -euo pipefail
SUB="${1:-founder.r00m.ru}"
cd "$(dirname "$0")/.."

echo "==> 1/4 Build Worker (embed dashboard)"
python scripts/build_worker.py

echo "==> 2/4 Health check"
python scripts/health_check.py

echo "==> 3/4 Tests"
python -m pytest tests -q

echo "==> 4/4 Deploy"
if command -v wrangler >/dev/null 2>&1 || command -v npx >/dev/null 2>&1; then
  echo "Using Wrangler. Make sure you are logged in: npx wrangler login"
  echo "KV namespace id must be set in wrangler.jsonc before deploy."
  npx --yes wrangler@latest deploy --config wrangler.jsonc
else
  echo "Wrangler not found. Deploy via Cloudflare API tools (MCP) instead:"
  echo "  - workers_legacy_scripts_content_update(script_name='founder-validation')"
  echo "  - dns_records_create(name='$SUB', type='A', content='192.0.2.1', proxied=true)"
  echo "  - workers_routes_create(zone_id='cc214b8b1914a2a35c4bce5873215579', pattern='$SUB/*', script='founder-validation')"
fi

echo "Done. Check: https://$SUB/health"
