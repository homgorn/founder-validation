#!/usr/bin/env python3
"""Создаёт локальную БД знаний и граф триплетов для проекта.

Запуск: python scripts/build_knowledge.py
Результат: knowledge/founder_validation.db + wiki/INDEX.md
"""
import sqlite3
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parents[1]
KB = ROOT / "knowledge"
WIKI = ROOT / "wiki"
KB.mkdir(exist_ok=True)
WIKI.mkdir(exist_ok=True)
DB = KB / "founder_validation.db"

ENTITIES = [
    ("founder_skill", "repository", "Jakeschincariol/founder-skill - 11 Claude skills, MIT, 4.7k stars"),
    ("founder_board", "skill", "Board of Directors: Offers / Monopoly / Product lenses"),
    ("founder_consumer", "skill", "100 simulated buyers panel; good for objections, not conversion"),
    ("founder_cfo", "skill", "Unit economics: contribution, break-even, ramp, payback"),
    ("founder_plan", "skill", "Compiles business plan with computed verdict"),
    ("preuve_ai", "competitor", "Paid idea validation: $59/report, 60+ live sources, Sentinel"),
    ("validatorai", "competitor", "Free AI validation, 300K+ founders, freemium + advisory"),
    ("founderpal", "competitor", "Marketing-first AI tools, lifetime $49-199"),
    ("synonym_cvpr_2026", "paper", "5000 personas, 91% distributional similarity to FoodAPS/BLS"),
    ("maier_ssr", "paper", "SSR: free text -> Likert distributions, ~90% human test-retest"),
    ("buyer_lens", "repo", "SSR implementation, workflow gap map, incumbent frame"),
    ("ssr_protocol", "method", "Semantic Similarity Rating for synthetic panels"),
    ("calibration_moat", "concept", "Publishing honest backtests vs human ceiling as differentiation"),
    ("fvs_service", "product", "Founder Validation Service - calibrated validation web service"),
    ("fv_worker", "deployment", "Cloudflare Worker at founder.r00m.ru, KV binding FV_DATA"),
    ("fv_dashboard", "ui", "Single-file dashboard, answer-first chunk for LLM citation"),
    ("agent_registry_bug", "bug", "Agents were not imported -> registry empty (fixed 2026-11-27)"),
    ("uuid_import_bug", "bug", "UUID used without import -> NameError (fixed 2026-11-27)"),
]

TRIPLES = [
    ("founder_skill", "contains", "founder_board"),
    ("founder_skill", "contains", "founder_consumer"),
    ("founder_skill", "contains", "founder_cfo"),
    ("founder_skill", "contains", "founder_plan"),
    ("founder_consumer", "uses", "simulated_buyers"),
    ("founder_consumer", "limited_by", "agreeable_bias"),
    ("buyer_lens", "implements", "ssr_protocol"),
    ("maier_ssr", "validates", "ssr_protocol"),
    ("synonym_cvpr_2026", "measures", "persona_accuracy"),
    ("fvs_service", "differentiated_by", "calibration_moat"),
    ("fvs_service", "deployed_on", "fv_worker"),
    ("fvs_service", "managed_by", "fv_dashboard"),
    ("fvs_service", "competes_with", "preuve_ai"),
    ("fvs_service", "inspired_by", "founder_skill"),
    ("fv_worker", "binds", "FV_DATA"),
    ("founder_skill", "has_bug", "agent_registry_bug"),
    ("founder_skill", "has_bug", "uuid_import_bug"),
    ("agent_registry_bug", "fixed_in", "fvs_service"),
    ("uuid_import_bug", "fixed_in", "fvs_service"),
]

SOURCES = [
    ("github_repo", "https://github.com/Jakeschincariol/founder-skill", "2026-11-24", "measured"),
    ("preuve_pricing", "https://preuve.ai/pricing", "2026-11-24", "reported"),
    ("validatorai_faq", "https://validatorai.com/faq", "2026-11-24", "reported"),
    ("synonym_paper", "https://www.trysynonym.com/agent_benchmarking_report-2_cvpr-FINAL.pdf", "2026-11-24", "reported"),
    ("buyer_lens_repo", "https://github.com/ujjwalks/buyer-lens", "2026-11-24", "reported"),
    ("devto_synthetic", "https://dev.to/ayushniroula/what-three-months-of-testing-ai-buyers-taught-us-about-synthetic-research-11cl", "2026-11-23", "reported"),
    ("preuve_review", "https://preuve.ai/blog/founder-skill-review", "2026-11-24", "reported"),
]


def main():
    con = sqlite3.connect(DB)
    cur = con.cursor()
    cur.executescript("""
        DROP TABLE IF EXISTS entities;
        DROP TABLE IF EXISTS triples;
        DROP TABLE IF EXISTS sources;
        CREATE TABLE entities (id TEXT PRIMARY KEY, type TEXT, description TEXT);
        CREATE TABLE triples (subject TEXT, predicate TEXT, object TEXT);
        CREATE TABLE sources (id TEXT PRIMARY KEY, url TEXT, date TEXT, kind TEXT);
        CREATE INDEX IF NOT EXISTS idx_triples_s ON triples(subject);
        CREATE INDEX IF NOT EXISTS idx_triples_o ON triples(object);
    """)
    cur.executemany("INSERT INTO entities VALUES (?,?,?)", ENTITIES)
    cur.executemany("INSERT INTO triples VALUES (?,?,?)", TRIPLES)
    cur.executemany("INSERT INTO sources VALUES (?,?,?,?)", SOURCES)
    con.commit()

    lines = [
        "# Wiki index - Founder Validation Service",
        "",
        "Этот индекс - точка входа для LLM и агентов. Факты хранятся в `knowledge/founder_validation.db`.",
        "",
        "## Сущности",
        "",
    ]
    lines += [f"- `{e[0]}` ({e[1]}) - {e[2]}" for e in ENTITIES]
    lines += ["", "## Триплеты (граф знаний)", ""]
    lines += [f"- ({s}, {p}, {o})" for s, p, o in TRIPLES]
    lines += ["", "## Источники (помеченные)", ""]
    lines += [f"- {sid}: {url} - {date} - {kind}" for sid, url, date, kind in SOURCES]
    lines += ["", "## Связанные документы", ""]
    lines += [
        "- `ANALYSIS_AND_PLAN.md` - конкурентный анализ и рынок",
        "- `SERVICE_SPEC.md` - спецификация сервиса",
        "- `SELF_CRITIQUE.md` - самокритика и план улучшения",
        "- `IMPLEMENTATION_SUMMARY.md` - что реализовано",
        "- `design.md` - дизайн-система сайта и дашборда",
        "- `skill.md` - правила реализации интерфейса",
        "- `llms.txt` - LLM-индекс сервиса",
        "- `SECURITY_PLAN.md` - план безопасности по фазам",
        "- `security_best_practices_report.md` - аудит безопасности",
        "- `docs/` - документация для пользователей и MD-близнецы",
        "- `founder-skill-threat-model.md` - модель угроз",
        "- `QA_REPORT.md` - скриншоты и проверка страниц",
        "- `screenshots/` - desktop и mobile все публичные страницы",
        "- `backlog/SDD/` - spec, тикеты, ADR",
    ]
    (WIKI / "INDEX.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    con.close()
    print(f"OK: {DB.relative_to(ROOT)} - {len(ENTITIES)} entities, {len(TRIPLES)} triples")
    print(f"OK: {(WIKI / 'INDEX.md').relative_to(ROOT)}")


if __name__ == "__main__":
    main()
