# Founder Validation - дизайн-система сайта

## Context and goals

Дизайн-система описывает светлый маркетинговый сайт и дашборд сервиса Founder Validation на founder.r00m.ru. Цель: единый токен-ориентированный интерфейс, который можно реализовать без внешних библиотек, с доступностью WCAG 2.2 AA и честными формулировками про симулированные данные.

## Brand

- Продукт: Founder Validation Service
- Домен: https://founder.r00m.ru
- Аудитория: основатели, которые проверяют идею до вложений
- Поверхности: маркетинговый сайт `/`, дашборд `/dashboard`, публичное API `/api/v1`

## Design tokens

Токены определены в `:root` в `web/index.html` и `web/dashboard.html`. Компоненты обязаны использовать токены, а не raw hex.

### Typography
- `font.family=Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif`
- `font.size.xs=10px`, `sm=11px`, `md=12px`, `lg=13px`, `xl=14px`, `2xl=15px`, `3xl=16px`, `4xl=17px`
- `font.weight.base=400`, `font.lineHeight.base=20px`
- Заголовок h1: `clamp(32px,5vw,54px)`, weight 600, letter-spacing -.02em

### Color
- `color.text.primary=#1c1917`
- `color.text.secondary=#78716c`
- `color.text.tertiary=#57534e`
- `color.surface.base=#ffffff`
- `color.surface.raised=#e4f6f2`
- `color.surface.strong=#f6faf8`
- `color.brand=#047857`
- `color.brand.deep=#065f46`
- `color.brand.soft=#d1fae5`
- `color.line=#e7e5e4`
- `color.success=#047857`, `color.warning=#b45309`, `color.danger=#dc2626`

### Spacing, radius, shadow
- `space.1=2px` ... `space.8=12px`, секции `64px-84px`
- `radius.xs=3px`, `sm=4px`, `md=6px`, `lg=7px`, `xl=8px`, `2xl=10px`
- `shadow.1=rgb(231 229 228) 0 0 0 1px inset`
- `shadow.2=rgba(6,60,46,.06) 0 0 0 1px, rgba(6,60,46,.04) 0 2px 4px, rgba(6,60,46,.35) 0 20px 40px -16px`

## Page structure

Сайт состоит из следующих блоков в порядке сверху вниз:

1. Header: sticky, логотип, пять ссылок, кнопка дашборда и CTA.
2. Hero: eyebrow, h1, подзаголовок, две CTA-кнопки и mockup дашборда.
3. Logo strip: пять вертикалей текстом, без выдуманных логотипов.
4. Metric block: крупное число `10` и объяснение десяти агентов.
5. Features 01: два мини-affinity-card с факторами и проектами.
6. Band 02:зелёный градиент, метод "Найди разрыв. Закрой разрыв. Следи за результатом." и таблица шагов.
7. Block 03: карточки покупательской панели и чувствительности.
8. Band 04: мобильный макет и возражения покупателей.
9. Band 05: публичная калибровка с тремя метриками.
10. Block 06: бэктесты с колонкой predicted / actual и меткой synthetic.
11. Block 07: четыре числа продукта без выдуманных показателей.
12. Dark block 08: три карточки с принципами вместо выдуманных отзывов.
13. Pricing 09: три карты `0`, `49`, `499` с пометкой, что цены - гипотеза.
14. FAQ 10: пять `<details>` с ответами.
15. Final CTA: зелёный band и кнопка в дашборд.
16. Footer: четыре колонки Ссылки заменены на реальные внутренние ссылки.

Дашборд содержит шесть экранов: обзор, проекты, пайплайн, калибровка, бенчмарки, здоровье.

## Component rules

### Button
- Anatomy: label, optional icon, border.
- Variants: `primary`, `default`, `ghost`, `sm`, `lg`.
- States: default, hover (`background: var(--card2)`), focus-visible (2px outline, offset 2), active (`translateY(1px)`), disabled (`opacity:.5`, `cursor:not-allowed`), loading (label заменяется на "Загрузка..."), error ( red border).
- Keyboard: Enter и Space активируют; порядок Tab соответствует визуальному порядку.
- Touch: минимальная область 44x44 px.

### Card
- Anatomy: container, kicker, heading, body, optional footer action.
- Variants: `default`, `soft`, `feature` (для выбранного тарифа).
- States: default, hover (только для кликабельных), focus-visible, active, disabled, loading, error.
- Responsive: `g2`, `g3`, `g4` collapses to one column below 900px / 560px.
- Long content: text wrap, overflow hidden для mockup, не обрезать осмысленный текст.

### Badge / Tag
- Variants: `go`, `caution`, `no_go`, `run`.
- States: default, hover (если интерактивный), focus-visible, active, disabled, loading, error.
- Constraint: цвет не должен быть единственным индикатором статуса; всегда есть текст.

### Input / Select / Textarea
- States: default, hover, focus-visible, active, disabled, loading, error (`border-color: var(--red)`).
- Каждое поле имеет `<label>`.
- Empty state: placeholder без подмены label.

### Details (FAQ)
- Keyboard: Enter/Space открывает; индикатор `+`/`-` не единственный признак состояния.
- Long content: `max-width:760px`, перенос строк.

### Mockup
- Не интерактивный; aria-label описывает содержимое.
- На мобильных скрывается боковая часть, остаётся основная.

## Accessibility acceptance criteria

1. Все интерактивные элементы достижимы с клавиатуры. Pass: Tab проходит все ссылки/кнопки без ловушек.
2. Focus-visible виден на всех элементах. Pass: outline 2px контрастного цвета.
3. Контраст текста не ниже 4.5:1. Pass: автоматическая проверка на `#78716c` по `#ffffff`.
4. Заголовки идут по порядку h1 -> h2 -> h3 без пропусков.
5. Изображения-макеты имеют aria-label.
6. Статус передаётся текстом, а не только цветом.
7. `<details>` работает с клавиатуры и имеет видимый индикатор.
8. Мобильная ширина 360px не вызывает горизонтальной прокрутки.

## Content and tone

- Коротко, уверенно, без преувеличений.
- Любая цифра имеет происхождение. Демо помечается как `synthetic`.
- Не использовать выдуманные отзывы, логотипы и кейсы.
- Answer-First: первый абзац под h1 содержит фактологический ответ в 150-300 символов.

Пример ответа: "Founder Validation проверяет идею десятью агентами и публикует калибровку с человеческим потолком."

## Anti-patterns

- Не использовать тёмную тему в маркетинговом сайте: токены светлые.
- Не добавлять внешние CDN-шрифты и JS-библиотеки.
- Не писать raw hex в разметке компонентов.
- Не скрывать фокус.
- Не выдавать симулированную панель за реальных покупателей.
- Не удалять метки `synthetic` из демо-данных.

## QA checklist

- [ ] `python scripts/build_worker.py` выполняется без ошибок
- [ ] `python -m pytest tests -q` зелёный
- [ ] `python scripts/health_check.py` даёт 0 ERR
- [ ] `/` отдаёт лендинг, `/dashboard` - дашборд
- [ ] `/design.md`, `/skill.md`, `/wiki/INDEX.md`, `/llms.txt` отдаются как markdown
- [ ] Все ссылки в футере работают
- [ ] Проверка на 360px без горизонтальной прокрутки
- [ ] Контраст и фокус проверены вручную
