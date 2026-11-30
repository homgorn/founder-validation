# QA отчёт:проверили все страницы

Дата: 2026-11-30. Confidence: 9/10 (measured: screenshots + console).

> Проверены три публичные страницы на desktop 1440x900 и mobile 390x844. Скриншоты сохранены в `screenshots/`. Консоль браузера: 0 ошибок, 0неудачных запросов.

## Страницы

| Страница | Desktop | Mobile | Результат |
|----------|---------|--------|-----------|
| `/` лендинг | `screenshots/home-desktop.png` | `screenshots/home-mobile.png` | OK |
| `/dashboard` дашборд | `screenshots/dashboard-desktop.png` | `screenshots/dashboard-mobile.png` | OK |
| `/docs` документация | `screenshots/docs-desktop.png` | `screenshots/docs-mobile.png` | OK |

## Найденное и исправленное

1. CSP `style-src 'self'` блокировал 150 inline-style правил. Все 35 inline-стилей лендинга, 6 дашборда и 2 документации перенесены во внешние CSS-файлы. Динамические стили JS заменены на классы `.w0`-`.w100` и цветовые классы.
2. 404 в консоли - отсутствовал favicon. Добавлен `/favicon.svg` и `<link rel=icon>` на всех страницах.
3. В дашборде текст Answer-First утверждал «реальные продажи» и «реальные рыночные данные». Исправлено на честную формулировку с пометкой `synthetic` и предпродажей.
4. Заголовок таблицы «Идея» заменён на «Проект»; устаревший delta «+2 за неделю» заменён на «без текста идей в API».

## Проверки

- `pytest`: 35 passed.
- `health_check.py`: 16 OK, 0 ERR.
- Live API: `GET /projects` -> `total:0`; `POST /calibration` без ключа -> 403; `/api/v1/audit` без ключа -> 403.
- CSP: `unsafe-inline` отсутствует, `require-trusted-types-for 'script'` присутствует.
- Все страницы отдают 200, CSS - 200 с `text/css`, MD-близнецы - 200 с `text/markdown`.

## Визуальные заметки

- Лендинг: светлая палитра, зелёные band-секции, hero-макет, pricing, FAQ, footer. На mobile навигация сворачивается, горизонтальной прокрутки нет.
- Дашборд: шесть экранов, прогресс-бары, gauge. На mobile боковое меню становится горизонтальной полосой.
- Документация: GitDocs-подобная раскладка с сайдбаром и MD-ссылками. На mobile сайдбар превращается в wrap-меню.

Скриншоты можно открыть напрямую из репозитория.
