# Threat Model: founder-skill service

Дата: 2026-11-30. Confidence: 7/10.

## Scope and system model

In scope: Cloudflare Worker `founder-validation` (HTML, MD, `/api/v1`), KV namespace `FV_DATA`, dashboard JS, Python FastAPI backend (local dev), GitHub repo. Out of scope: upstream founder-skill Claude skills, user's browser, Cloudflare account itself.

Deployment: Worker на `founder.r00m.ru`, публичный доступ без входа. KV хранит проекты, отчёты, счётчики rate limit и калибровку.

## Trust boundaries

1. Internet -> Worker: HTTPS, без аутентификации, CORS только для своего origin, CSP на HTML.
2. Worker -> KV: service binding, прямой доступ, без проверки прав на уровне записи.
3. Браузер -> `/api/v1`: fetch с того же origin, CSP `connect-src 'self'`.
4. GitHub Actions/локальный деплой -> Worker: токен Cloudflare API (временный, удаляется после деплоя).

## Assets

- Пользовательские идеи и промпты (конфиденциальность).
- KV ёмкость и бюджет (доступность/стоимость).
- Публичные данные калибровки (целостность).
- Worker script и секреты (целостность, корпоративный доступ).

## Attacker capabilities

Может отправлять произвольные HTTP-запросы с любого origin (но CORS ограничивает чтение браузером), может подставить Origin, может хранить большие тела запросов. Не может читать KV напрямую, подделывать CF-Connecting-IP, получать секреты Worker.

## Threats

| ID | Threat | Likelihood | Impact | Priority | Status |
|----|--------|-----------|--------|----------|--------|
| T1 | Чтение чужих идей через `/api/v1/projects` | High (реально случилось) | High | Critical | Fixed via redaction + KV cleanup |
| T2 | Stored XSS через имя проекта в дашборде | Medium | High | High | Fixed via DOM APIs + CSP |
| T3 | Отравление калибровки | Medium | Medium | High | Fixed via write key |
| T4 | KV exhaustion / cost DoS | Medium | Medium | Medium | Partially fixed via rate limits |
| T5 | Кража Cloudflare токена из репозитория/логов | Low | High | Medium | Temporary tokens, deleted after deploy |
| T6 | Подмена калибровочных чисел через MITM | Low | Medium | Low | HTTPS + Trust Citations в MD |

## Assumptions influencing ranking

Сервис публичный и демо-режим не требует входа; пользовательские идеи считаются конфиденциальными; KV - единственное хранилище. Если добавить auth, T1/T4 резко снижаются.

## Mitigations summary

- `redactProject()` и whitelist полей.
- Safe DOM APIs, nonce-based CSP, no inline handlers.
- Write key для калибровки, rate limits, input caps.
- Origin-allowlisted CORS, no error details.
- Временные Cloudflare API токены с TTL 1 час и удалением.

## Verification

- 34 automated tests pass.
- Health check: 0 errors.
- Live API returns `total: 0` after cleanup.
- CSP header present on HTML responses.
