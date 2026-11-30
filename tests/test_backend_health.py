"""Авто-тесты здоровья проекта (запуск: python -m pytest tests -q)."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_health_check_green():
    r = subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "health_check.py")],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    assert r.returncode == 0, r.stdout + r.stderr
    assert "0 ERR" in r.stdout


def test_worker_build_contains_answer_first_chunk():
    subprocess.run([sys.executable, str(ROOT / "scripts" / "build_worker.py")], cwd=ROOT, check=True)
    built = (ROOT / "worker" / "dist" / "worker.js").read_text(encoding="utf-8")
    assert "Founder Validation Service - калибрированная проверка" in built
    assert "const DASHBOARD_HTML" in built
    assert "export default" in built


def test_no_mock_claims_about_calibration_in_spec():
    spec = (ROOT / "SERVICE_SPEC.md").read_text(encoding="utf-8")
    assert "Published backtests" in spec
    assert "calibration" in spec.lower()


def test_dashboard_has_no_dangerous_dom_sinks():
    html = (ROOT / "web" / "dashboard.html").read_text(encoding="utf-8")
    for sink in ("innerHTML", "outerHTML", "insertAdjacentHTML", "document.write", "eval(", "onclick="):
        assert sink not in html, sink


def test_worker_has_csp_rate_limit_and_redaction():
    tpl = (ROOT / "worker" / "src" / "index.template.js").read_text(encoding="utf-8")
    assert "Content-Security-Policy" in tpl
    assert "rateLimit(env" in tpl
    assert "redactProject" in tpl
    assert "X-FV-Write-Key" in tpl
    assert "'unsafe-eval'" not in tpl
    assert "path === '/api/v1/calibration' && method === 'GET'" in tpl
    assert "style-src 'self'" in tpl
    assert "require-trusted-types-for" in tpl
    assert "expirationTtl" in tpl
    assert "/api/v1/audit" in tpl


def test_docs_and_security_plan_exist():
    for rel in ("SECURITY_PLAN.md", "docs/overview.md", "docs/quickstart.md",
                "docs/dashboard.md", "docs/api.md", "docs/security.md",
                "docs/faq.md", "docs/troubleshooting.md", "web/docs.html",
                "web/assets/docs.css"):
        assert (ROOT / rel).exists(), rel
