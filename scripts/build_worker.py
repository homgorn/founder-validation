#!/usr/bin/env python3
"""Собирает worker/dist/worker.js: встраивает сайт, дашборд и MD-документы.

Запуск: python scripts/build_worker.py
"""
from pathlib import Path
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parents[1]
tpl = (ROOT / "worker" / "src" / "index.template.js").read_text(encoding="utf-8")


def esc(text: str) -> str:
    """Безопасное встраивание в JS template literal."""
    return text.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")


files = {
    "__LANDING_HTML__": ROOT / "web" / "index.html",
    "__DASHBOARD_HTML__": ROOT / "web" / "dashboard.html",
    "__SITE_CSS__": ROOT / "web" / "assets" / "site.css",
    "__DASH_CSS__": ROOT / "web" / "assets" / "dashboard.css",
    "__DOCS_HTML__": ROOT / "web" / "docs.html",
    "__DOCS_CSS__": ROOT / "web" / "assets" / "docs.css",
    "__DOC_OVERVIEW__": ROOT / "docs" / "overview.md",
    "__DOC_QUICKSTART__": ROOT / "docs" / "quickstart.md",
    "__DOC_DASHBOARD__": ROOT / "docs" / "dashboard.md",
    "__DOC_API__": ROOT / "docs" / "api.md",
    "__DOC_SECURITY__": ROOT / "docs" / "security.md",
    "__DOC_FAQ__": ROOT / "docs" / "faq.md",
    "__DOC_TROUBLESHOOTING__": ROOT / "docs" / "troubleshooting.md",
    "__DESIGN_MD__": ROOT / "design.md",
    "__SKILL_MD__": ROOT / "skill.md",
    "__WIKI_INDEX_MD__": ROOT / "wiki" / "INDEX.md",
    "__LLMS_TXT__": ROOT / "llms.txt",
}
for token, path in files.items():
    if not path.exists():
        raise SystemExit(f"missing {path}")
    tpl = tpl.replace(token, esc(path.read_text(encoding="utf-8")))

dest = ROOT / "worker" / "dist" / "worker.js"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_text(tpl, encoding="utf-8")
print(f"OK: {dest.relative_to(ROOT)} ({len(tpl):,} chars)")
