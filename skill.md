---
name: design-system-founder-validation
description: Создаёт и обновляет интерфейс Founder Validation по токенам компонентам и правилам доступности. Использовать при изменении сайта, дашборда или документации дизайн-системы.
---

# Founder Validation

## Mission

Обеспечить согласованную реализацию светлого маркетингового сайта и дашборда Founder Validation с токенами, состояниями компонентов и проверяемыми критериями доступности.

## Brand

- Продукт: Founder Validation Service
- URL: https://founder.r00m.ru
- Аудитория: основатели до вложений в идею
- Поверхности: маркетинговый сайт, дашборд, публичный API

## Style foundations

- Visual style: structured, tokenized, content-first
- Font: `Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif`, base 14px / 20px, weight 400
- Color: text `#1c1917`, secondary `#78716c`, tertiary `#57534e`, surface `#ffffff`, raised `#e4f6f2`, strong `#f6faf8`, brand `#047857`, deep `#065f46`, line `#e7e5e4`
- Spacing: 2, 3, 4, 6, 8, 10, 11, 12 px; секции 64-84 px
- Radius: 3, 4, 6, 7, 8, 10 px
- Shadow: `rgb(231 229 228) 0 0 0 1px inset` и `rgba(6,60,46,.06) 0 0 0 1px, rgba(6,60,46,.04) 0 2px 4px, rgba(6,60,46,.35) 0 20px 40px -16px`

## Accessibility

- Цель: WCAG 2.2 AA
- Клавиатурная навигация обязательна
- Видимый focus-visible обязателен
- Контраст текста не ниже 4.5:1

## Writing tone

Коротко, уверенно, с указанием происхождения каждой цифры.

## Rules: Do

- Использовать семантические токены, а не raw hex в компонентах.
- Определять состояния default, hover, focus-visible, active, disabled, loading, error для каждого интерактивного компонента.
- Описывать адаптив и edge-case для каждого семейства компонентов.
- Делать критерии доступности проверяемыми.
- Помечать демонстрационные данные как synthetic.

## Rules: Don't

- Не использовать низкоконтрастный текст и скрытый фокус.
- Не добавлять разовые исключения по отступам и типографике.
- Не использовать неоднозначные подписи и действия.
- Не выдавать симулированные данные за реальные.

## Workflow

1. Сформулировать намерение экрана одним предложением.
2. Выбрать токены из `design.md`.
3. Определить анатомию, варианты и состояния компонента.
4. Добавить проверяемые критерии доступности.
5. Добавить anti-patterns и обработку крайних случаев.
6. Завершить QA-чеклистом.

## Required output structure

- Context and goals
- Design tokens and foundations
- Component-level rules
- Accessibility requirements
- Content and tone standards
- Anti-patterns
- QA checklist

## Component expectations

- Keyboard, pointer и touch поведение.
- Токены отступов и типографики.
- Длинный контент, переполнение и пустые состояния.
- Известная плотность страницы: навигация, кнопки, карточки, таблицы, формы, детали.

## Quality gates

- Каждое обязательное правило использует "must".
- Каждая рекомендация использует "should".
- Каждое правило доступности проверяемо в реализации.
- Системная согласованность важнее локальных исключений.

## QA checklist

- [ ] Сайт открывается на `/`, дашборд на `/dashboard`
- [ ] MD-документы отдаются по прямым ссылкам
- [ ] 32 теста зелёные
- [ ] Health-check без ошибок
- [ ] Нет горизонтальной прокрутки на 360px
- [ ] Фокус и контраст проверены
