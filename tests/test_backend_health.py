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
