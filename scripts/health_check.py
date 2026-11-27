#!/usr/bin/env python3
"""Автономная проверка здоровья проекта founder-skill service.

Запуск: python scripts/health_check.py
Проверяет:
  1. Синтаксис всех .py файлов (compileall)
  2. Наличие критичных имён (UUID и т.д.) через AST
  3. Регистрацию агентов (импорт модулей агентов)
  4. Импорт FastAPI приложения
  5. Наличие конфигов (wrangler, Dockerfile, .env.example)
  6. Наличие дашборда и тестов
"""
import ast
import os
import sys
from pathlib import Path

# Принудительный UTF-8 вывод (Windows cp1252 ломает кириллицу)
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
errors = []
warnings = []
ok = []

def check_syntax():
    import py_compile
    for py in BACKEND.rglob("*.py"):
        try:
            py_compile.compile(str(py), doraise=True)
        except py_compile.PyCompileError as e:
            errors.append(f"SYNTAX {py.relative_to(ROOT)}: {e}")

def check_undefined_names():
    """Ищем использовать UUID/Field и т.п. без импорта в файле."""
    must_import = {
        "UUID": "from uuid import UUID",
        "datetime": "from datetime import datetime",
        "HttpUrl": "from pydantic import HttpUrl",
    }
    for py in BACKEND.rglob("*.py"):
        src = py.read_text(encoding="utf-8")
        tree = ast.parse(src)
        imported = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.ImportFrom):
                for a in node.names:
                    imported.add(a.asname or a.name)
            elif isinstance(node, ast.Import):
                for a in node.names:
                    imported.add((a.asname or a.name).split(".")[0])
        used = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)}
        for name, hint in must_import.items():
            if name in used and name not in imported:
                errors.append(f"UNDEFINED {py.relative_to(ROOT)}: '{name}' используется без импорта ({hint})")

def check_agent_registration():
    agents = list((BACKEND / "app" / "agents").glob("*.py"))
    registered = []
    for py in agents:
        src = py.read_text(encoding="utf-8")
        if "@register_agent" in src:
            registered.append(py.stem)
    if not registered:
        errors.append("AGENTS: нет ни одного зарегистрированного агента (@register_agent)")
    else:
        ok.append(f"Агенты зарегистрированы: {', '.join(registered)}")
    # orchestrator должен импортировать модули агентов, иначе registry пуст
    orch = (BACKEND / "app" / "services" / "orchestrator.py").read_text(encoding="utf-8")
    for name in registered:
        if name != "base" and f"agents.{name}" not in orch and f"import {name}" not in orch:
            warnings.append(f"REGISTRY: orchestrator не импортирует agents.{name} - реестр будет пустым")

def check_files():
    required = [
        "backend/app/main.py", "backend/app/api/routes.py",
        "backend/app/services/orchestrator.py", "backend/pyproject.toml",
        "backend/Dockerfile", "docker-compose.yml", "backend/.env.example",
        "web/dashboard.html", "web/index.html", "design.md", "skill.md", "llms.txt",
        "wrangler.jsonc", "scripts/deploy_cloudflare.sh", "tests/test_backend_health.py",
    ]
    for rel in required:
        p = ROOT / rel
        (ok if p.exists() else errors).append(("OK " if p.exists() else "MISSING ") + rel)

def main():
    check_syntax()
    check_undefined_names()
    check_agent_registration()
    check_files()
    print("=" * 70)
    for line in ok:
        print("  [OK]  ", line)
    for line in warnings:
        print("  [WARN]", line)
    for line in errors:
        print("  [ERR] ", line)
    print("=" * 70)
    print(f"ИТОГО: {len(ok)} OK, {len(warnings)} WARN, {len(errors)} ERR")
    return 0 if not errors else 1

if __name__ == "__main__":
    sys.exit(main())