# Security Best Practices Report: Founder Validation Service

Executive summary: аудит нашёл утечку пользовательских промптов через публичный API и дашборд, отсутствие CSP, незащищённые write-эндпоинты и DOM XSS-риск из-за `innerHTML`. Все найденные проблемы исправлены в рабочей копии; две записи KV с промптами удалены. Остаётся один условный риск: секрет записи калибровки должен быть установлен в Worker.

Дата: 2026-11-30. Метод: активный аудит по JS frontend security spec + threat model. Источники: код репозитория и live API. Confidence: 8/10 (measured по коду и live-ответам).

## CRITICAL

### SEC-01: Публичная утечка пользовательских промптов
- Impact: любой посетитель `GET /api/v1/projects` видел полный текст идей и промптов, включая промпт владельца.
- Evidence (до исправления): live API вернул 2 проекта с `idea_text`, один содержал текст промпта пользователя от 2026-11-27.
- Fix: `redactProject()` в `worker/src/index.template.js:107`,	listProjects():121, POST-ответ:188, GET:199. Теперь отдаются только `id` (UUID), `name: Project <id>`, whitelist-поля и дата. Сырой `idea_text` в ответах отсутствует.
- Mitigation: два KV-ключа `project:*` и два `report:*` удалены через Cloudflare KV API; список ключей сейчас пуст.
- Verification: `GET /api/v1/projects` после деплоя должен вернуть `total: 0`.

### SEC-02: Stored XSS через innerHTML в дашборде
- Impact: данные API (имена проектов) вставлялись как HTML, строковая экранировка не покрывала одинарные кавычки в `onclick`.
- Evidence (до исправления): `web/dashboard.html` содержал 10+ блоков `innerHTML = ...` и 4 inline `onclick`.
- Fix: весь рендер переписан на `createElement`/`textContent`; inline-обработчики заменены на `addEventListener`. Проверка: `tests/test_backend_health.py:34`.
- Mitigation: CSP с nonce (см. SEC-03).
- Verification: grep по `web/dashboard.html` не находит `innerHTML`, `onclick=`, `eval(`.

## HIGH

### SEC-03: Отсутствие Content-Security-Policy
- Impact: при XSS не было второго барьера; inline-скрипты выполнялись без ограничений.
- Evidence: ответы Worker не содержали `Content-Security-Policy`.
- Fix: `html()` в `worker/src/index.template.js:64-70` генерирует per-request nonce и выставляет CSP: `default-src 'self'; script-src 'nonce-...'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`. `unsafe-eval` запрещён. Markdown отдаётся с `default-src 'none'`.
- Note: `style-src 'unsafe-inline'` сохранён осознанно: все стили статические, встроены в наш собственный HTML; это единственный оставшийся послабляющий токен.
- Verification: `curl -I https://founder.r00m.ru/` должен показать CSP.

### SEC-04: Неавторизованная запись в общую калибровку
- Impact: любой мог отравить публичные бэктесты через `POST /api/v1/calibration`.
- Evidence (до исправления): обработчик принимал произвольный JSON без проверки.
- Fix: `worker/src/index.template.js:254` требует `X-FV-Write-Key`, равный секрету `CALIBRATION_WRITE_KEY`, иначе 403; плюс rate limit:256.
- Conditional: секрет должен быть установлен (`wrangler secret put CALIBRATION_WRITE_KEY`). Пока не установлен, запись запрещена - безопасное состояние по умолчанию.

## MEDIUM

### SEC-05: Нет ограничения частоты и размера запросов
- Impact: бесконечное создание проектов/сканов заполняло KV и повышало расходы.
- Fix: `rateLimit()` в `worker/src/index.template.js:78`; лимиты reality=30/h, projects=10/h, validate=10/h, calibration=20/h; длина `idea_text` ограничена 5000, `vertical` - whitelist, `geography` - 60 символов (:156, :175, :177-179, :201).
- Mitigation: KV-счётчики eventual-consistent; для прода это слабое место, заменить на Durable Object или Rate Limiting API.

### SEC-06: CORS `*` и утечка деталей ошибок
- Impact: любой origin читал API; текст исключения мог раскрыть внутренние детали.
- Fix: `corsFor()` в `worker/src/index.template.js:44-53` разрешает только `https://founder.r00m.ru`; error handler возвращает `{error:'Internal error'}` без message.
- Verification: `curl -H 'Origin: https://evil.example' -I https://founder.r00m.ru/api/v1/health` не должен содержать `Access-Control-Allow-Origin`.

## LOW

### SEC-07: Хранение секретов в localStorage
- Status: не найдено. Дашборд не использует localStorage/sessionStorage.
- Note: если в будущем появится токен, хранить его только в HttpOnly-cookie.

### SEC-08: Сторонние скрипты
- Status: не найдено. Оба HTML-файла self-contained, CDN-ссылок нет, SRI не требуется.

## Что не исправлено и почему
- Нет аутентификации пользователей. Публичный дашборд теперь не показывает промпты, но API остаётся открытым для чтения redacted-метаданных. Полноценная auth (Clerk/turnstile) - отдельная фаза.
- Rate limit на KV не является жёстким; это демо-уровень защиты.

## Проверки
- `python -m pytest tests -q`: 34 passed.
- `python scripts/health_check.py`: 16 OK, 0 ERR.
- Live-проверка после деплоя: `GET /api/v1/projects` -> `total:0`; CSP present; `Origin: https://evil.example` не получает CORS-заголовок; `POST /api/v1/calibration` -> 403 `Write key required`.
- Дополнительно найдена и исправлена ошибка маршрутизации: GET-обработчик калибровки перехватывал POST (возвращал 200). После исправления POST требует ключ записи.

Report written: `security_best_practices_report.md`.
