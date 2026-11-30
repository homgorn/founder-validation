# План безопасности Founder Validation Service

Версия 1.0, 2026-11-30. Confidence: 8/10.

> Цель: превратить демо-сервис в систему, где пользовательские данные не утекают, запись защищена, анарушение обнаружим. План исполняется фазами, каждая фаза имеет проверяемый критерий готовности.

## Принципы

1. Минимум данных: не хранить текст идей дольше, чем нужно.
2. Отказ по умолчанию: всё, что не разрешено явно, запрещено (write key, CORS, CSP).
3. Никаких сырых пользовательских строк в публичных ответах API.
4. Каждое изменение проверяется тестом и live-запросом.

## Фаза 0 - выполнено (2026-11-27/30)

| ID | Риск | Решение | Статус |
|----|------|---------|--------|
| S01 | Утечка промптов через `/api/v1/projects` | `redactProject()`, удаление KV-записей | done, measured |
| S02 | Stored XSS в дашборде | DOM API вместо innerHTML, убраны inline onclick | done, tested |
| S03 | Отсутствие CSP | nonce-based CSP, frame-ancestors none | done, measured |
| S04 | Отравление калибровки | `X-FV-Write-Key`, 403 без ключа | done, measured |
| S05 | CORS `*` | origin allowlist | done, measured |
| S06 | Утечка текста ошибок | generic 500 | done |
| S07 | GET перехватывал POST калибровки | method guard | done, measured |

## Фаза 1 - текущая (выполняется в этой итерации)

| ID | Риск | Решение | Критерий готовности |
|----|------|---------|---------------------|
| S08 | `style-src 'unsafe-inline'` ослабляет CSP | вынести CSS внешними файлами `/assets/*.css`, убрать токен | **done** - CSP без unsafe-inline, консоль 0 ошибок |
| S09 | DOM XSS через новые sink'и | включить `require-trusted-types-for 'script'` | **done** - тесты зелёные, дашборд работает |
| S10 | Бесконечное хранение идей | TTL 7 дней на project/report/scan в KV | **done** - expirationTtl установлен |
| S11 | Нет следа записей | аудит-лог action+ip-hash+timestamp без текста | **done** - `/api/v1/audit` -> 403 без ключа |
| S12 | Нет стандартных файлов доверия | `/.well-known/security.txt`, `/robots.txt` | **done** - оба отдают 200 |

## Фаза 2 - следующая (после подтверждения продакшн-режима)

| ID | Риск | Решение |
|----|------|---------|
| S13 | Анонимная запись проектов | Cloudflare Turnstile на POST /projects или обязательный `FV_WRITE_KEY` |
| S14 | Мягкий rate limit на KV | перенести в Durable Object / Cloudflare Rate Limiting API |
| S15 | Нет аудита доступа к отчётам | подписные URL с коротким TTL вместо публичного UUID |
| S16 | Нет ротации секретов | процедура ротации `CALIBRATION_WRITE_KEY` раз в 90 дней |
| S17 | Зависимости не сканируются | `npm audit` / `pip-audit` в CI |

## Фаза 3 - зрелость

- Аутентификация пользователей (Clerk/Auth0) и разделение данных по tenant.
- Политика удаления данных по запросу пользователя (GDPR/152-ФЗ).
- Pentest и внешний bug bounty.

## Инструменты и источники

- Скилл `security-best-practices-openai` (JS frontend spec), `security-threat-model-openai`.
- OWASP DOM XSS Prevention Cheat Sheet, MDN CSP/Trusted Types (даты доступа 2026-11-30).
- Результаты зафиксированы в `security_best_practices_report.md` и `founder-skill-threat-model.md`.
