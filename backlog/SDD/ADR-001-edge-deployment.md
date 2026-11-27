# ADR-001: Edge Worker + KV вместо FastAPI + PostgreSQL на границе

## Status
Accepted - 2026-11-27

## Context
Изначальный план (`SERVICE_SPEC.md`) предполагал FastAPI + PostgreSQL + Celery + Playwright, «задеплоенные на Cloudflare». Это технически невозможно напрямую на Workers: нужен либо Cloudflare Containers, либо переписывание на Worker+D1/KV.

## Decision
Для v0.2 использовать Cloudflare Worker (ES module) + KV (`FV_DATA`) + встроенный однофайловый дашборд. Python/FastAPI остаётся как «тяжёлый» бэкенд для локальной разработки и будущих контейнеров.

## Consequences
- Плюсы: мгновенный деплой, нулевые cold starts, минимальная стоимость, реальный публичный URL.
- Минусы: агенты в Worker - детерминированные демо-заглушки; реальные API-интеграции пока только в Python.
- Риск: пользователь может принять демо за реальную валидацию - митигируется явными метками `synthetic: true`.

## Alternatives considered
- Cloudflare Containers с Docker-образом FastAPI - дороже, медленнее деплой, но даст реальные Python-агенты.
- Pages + Functions - менее гибкий API.
