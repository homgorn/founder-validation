# API reference

Base URL: `https://founder.r00m.ru/api/v1`. Все ответы JSON. CORS разрешён только для `https://founder.r00m.ru`.

## Публичные чтения

| Метод | Путь | Что возвращает |
|-------|------|----------------|
| GET | `/health` | статус, версия, время |
| GET | `/agents` | список агентов и порядок выполнения |
| GET | `/projects` | redacted-список проектов |
| GET | `/projects/{id}` | redacted-проект |
| GET | `/projects/{id}/report` | отчёт с вердиктом и планом |
| GET | `/projects/{id}/panel` | агрегаты покупательской панели |
| GET | `/calibration` | бэктесты и метрики ошибки |
| GET | `/benchmarks` | процентили по вертикалям |

## Запись

| Метод | Путь | Ограничение |
|-------|------|-------------|
| POST | `/reality-check` | 30 запросов в час с IP, тело 50-5000 символов |
| POST | `/projects` | 10 запросов в час с IP, тело 20-5000 символов |
| POST | `/projects/{id}/validate` | 10 запросов в час с IP |
| POST | `/calibration` | только с заголовком `X-FV-Write-Key` |

## Пример: reality check

```bash
curl -X POST https://founder.r00m.ru/api/v1/reality-check \
  -H 'Content-Type: application/json' \
  -d '{"idea_text":"Подписка на матчу для домашних бариста в Торонто за $29 в месяц, доставка раз в неделю, аудитория офисные сотрудники 25-40 лет","vertical":"ecom_dtc"}'
```

## Пример: создание проекта

```bash
curl -X POST https://founder.r00m.ru/api/v1/projects \
  -H 'Content-Type: application/json' \
  -d '{"idea_text":"...","vertical":"saas_b2b","target_geography":"US"}'
```

Ответ содержит только `id`, `name: Project <id>`, whitelist-поля и дату. Текст идеи не возвращается.

## Коды ошибок

- `400` - некорректное тело или длина.
- `403` - нет write key.
- `404` - проект или отчёт не найден.
- `429` - превышен лимит.
- `500` - внутренняя ошибка, детали не раскрываются.

## Хранение

Записи проектов, отчётов и сканов удаляются автоматически через 7 дней. Аудит-лог операций хранится 30 дней и не содержит IP или текст идей.
