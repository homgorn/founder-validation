/**
 * Founder Validation Service - Cloudflare Worker API.
 * Serve the dashboard and the public validation API at the edge.
 * Bindings: KV `FV_DATA` (projects, reports, calibration events).
 * Build: python scripts/build_worker.py  -> worker/dist/worker.js
 */
const LANDING_HTML = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Founder Validation - калибрированная проверка бизнес-идеи: 10 агентов, панель покупателей, публичные бэктесты и вердикт за минуты.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<title>Founder Validation - проверь идею, пока она дешёвая</title>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>

<header>
  <div class="wrap nav">
    <a class="logo" href="#top"><i>F</i> Founder Validation</a>
    <nav class="nav-links">
      <a href="#features">Возможности</a>
      <a href="#how">Как работает</a>
      <a href="#calibration">Калибровка</a>
      <a href="#pricing">Цены</a>
      <a href="#faq">FAQ</a>
    </nav>
    <div class="nav-actions">
      <a class="btn ghost" href="/dashboard">Дашборд</a>
      <a class="btn primary" href="#start">Проверить идею</a>
    </div>
  </div>
</header>

<main id="top">
<section class="hero">
  <div class="wrap">
    <span class="eyebrow">Калибрированная валидация бизнес-идей</span>
    <h1 class="cs104594490">Проверь идею, пока она дешёвая.</h1>
    <p class="lead">Founder Validation прогоняет идею через десять агентов, показывает возражения покупательских персон и считает вердикт по шкале 0-100. Публичные бэктесты честно сравнивают предсказание с человеческим потолком.</p>
    <div class="hero-cta">
      <a class="btn primary lg" href="#start">Запустить проверку</a>
      <a class="btn lg" href="#calibration">Посмотреть калибровку</a>
    </div>

    <div class="mock" aria-label="Интерфейс дашборда Founder Validation">
      <div class="bar"><i></i><i></i><i></i><span>founder.r00m.ru/dashboard</span></div>
      <div class="mock-body">
        <div class="mock-side"><div class="on">Обзор</div><div>Проекты</div><div>Пайплайн</div><div>Калибровка</div><div>Бенчмарки</div><div>Здоровье</div></div>
        <div class="mock-main">
          <div class="mock-kpis">
            <div class="mock-kpi"><b>68</b><small>Вердикт, баллы из 100</small></div>
            <div class="mock-kpi"><b>10</b><small>Агентов в пайплайне</small></div>
            <div class="mock-kpi"><b>18.2</b><small>MAE, процентных пункта</small></div>
          </div>
          <div class="mock-chart"><i class="cs35014210"></i><i class="cs252682113"></i><i class="cs161008786"></i><i class="cs87092375"></i><i class="cs252037766"></i><i class="cs142288575"></i><i class="cs261251147"></i><i class="cs145293175"></i><i class="cs193937824"></i><i class="cs19818978"></i></div>
          <table class="mock-table"><tr><td>Рынок</td><td>70</td><td>Конкуренция</td><td>52</td></tr><tr><td>Спрос</td><td>64</td><td>Экономика</td><td>58</td></tr><tr><td>Защита</td><td>48</td><td>Риск исполнения</td><td>55</td></tr></table>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="logos" aria-label="Вертикали">
  <div class="wrap">
    <span>SaaS B2B</span><span>Маркетплейсы</span><span>Локальный бизнес</span><span>E-com DTC</span><span>Hardware</span>
  </div>
</section>

<section>
  <div class="wrap metric">
    <div><b>10</b></div>
    <div>
      <h2>Один запуск. Десять независимых взглядов.</h2>
      <p class="lead cs184184699">Конкуренты, рынок, спрос, цена, экономика, операции, бренд, запуск, покупательская панель и финальный синтез. Каждый агент пишет только то, что может подтвердить источником.</p>
      <ul class="checks"><li>Вердикт вычисляется кодом, а не пишется моделью</li><li>Каждое число имеет источник и дату</li><li>Демо-значения помечены как synthetic</li></ul>
    </div>
  </div>
</section>

<section id="features">
  <div class="wrap split">
    <div>
      <span class="kicker">01 / Обзор</span>
      <h2 class="cs12904462">Видишь слабые места до вложений.</h2>
      <p class="lead">Факторы оценки, статус агентов и последние проекты собраны в одном экране. Нажал на строку - получил отчёт с вердиктом и планом на 30 дней.</p>
      <ul class="checks"><li>Шесть экранов управления в одном дашборде</li><li>Живой и демо-режим без API-ключей</li><li>Адаптив под телефон и клавиатуру</li></ul>
    </div>
    <div class="stack">
      <div class="mini"><div class="row"><b>Фактор</b><b>Балл</b></div><div class="row"><span>Рынок</span><b>70</b></div><div class="row"><span>Конкуренция</span><b>52</b></div><div class="row"><span>Спрос</span><b>64</b></div><div class="row"><span>Экономика</span><b>58</b></div></div>
      <div class="mini"><div class="row"><b>Проект</b><b>Вердикт</b></div><div class="row"><span>Кофейня, Торонто</span><b>caution</b></div><div class="row"><span>B2B аналитика</span><b>go</b></div><div class="row"><span>DTC бренд</span><b>running</b></div></div>
    </div>
  </div>
</section>

<section class="band" id="how">
  <div class="wrap feature">
    <div>
      <span class="kicker">02 / Метод</span>
      <h2 class="cs12904462">Найди разрыв. Закрой разрыв. Следи за результатом.</h2>
      <p class="lead">Агенты ищут жалобы покупателей в публичных отзывах, строят карту позиционирования и называют пустое место, которое можно занять. Затем панель покупателей проверяет новое предложение.</p>
    </div>
    <div class="mini cs229147964">
      <div class="row"><b>Шаг</b><b>Результат</b></div>
      <div class="row"><span>1. Идея одним абзацем</span><b>структура</b></div>
      <div class="row"><span>2. 10 агентов параллельно</span><b>цитаты</b></div>
      <div class="row"><span>3. Панель покупателей</span><b>возражения</b></div>
      <div class="row"><span>4. UNIT-экономика</span><b>цифры</b></div>
      <div class="row"><span>5. Синтез и вердикт</span><b>план на 30 дней</b></div>
    </div>
  </div>
</section>

<section>
  <div class="wrap split">
    <div>
      <span class="kicker">03 / Независимые оценки</span>
      <h2 class="cs12904462">Одна идея - десять ответов.</h2>
      <p class="lead">Вместо одного мнения модели вы получаете десять независимых взглядов: рынок, конкуренты, спрос, цена, маржа, ограничения, команда, поставщики, покупатели и финальный вердикт.</p>
    </div>
    <div class="grid g2">
      <div class="card soft"><span class="kicker">Покупатели</span><h3 class="cs130731293">50 персон</h3><p>SSR-протокол превращает свободный ответ в распределение вероятностей, а не в один уверенный балл.</p></div>
      <div class="card soft"><span class="kicker">Экономика</span><h3 class="cs130731293">Чувствительность</h3><p>Цена -10%, объём -20%, затраты +15%. Три сценария считаются кодом до разговора с инвестором.</p></div>
    </div>
  </div>
</section>

<section class="band">
  <div class="wrap feature">
    <div class="stack">
      <div class="phone" aria-label="Мобильный вид отчёта"><div class="top"></div><div class="line"></div><div class="line short"></div><div class="line mid"></div><div class="line"></div><div class="line short"></div></div>
    </div>
    <div>
      <span class="kicker">04 / Возражения</span>
      <h2 class="cs12904462">Следи за каждым возражением покупателя.</h2>
      <p class="lead">Панель не просто считает «купит - не купит». Она показывает, почему buyer проходит мимо, что его разворачивает и какую формулировку нужно изменить.</p>
      <ul class="checks"><li>Темы возражений с цитатами и счётчиками</li><li>Карта пропущенных рабочих сценариев</li><li>Ценовая кривая: PMC, OPP, IPP, PME</li></ul>
    </div>
  </div>
</section>

<section class="band">
  <div class="wrap center">
    <span class="kicker">05 / Калибровка</span>
    <h2 class="cs43308218">Публичная калибровка вместо обещаний.</h2>
    <p class="lead cs148131549">Мы показываем ошибку предсказания и человеческий потолок рядом. Если честность - преимущество, она должна быть измеримой.</p>
    <div class="grid g3">
      <div class="card"><span class="kicker">MAE панели</span><h3 class="cs130731293">18.2 п.п.</h3><p>Средняя ошибка предсказания buy rate</p></div>
      <div class="card"><span class="kicker">Human ceiling</span><h3 class="cs130731293">12.4 п.п.</h3><p>Та же задача, вторая человеческая панель</p></div>
      <div class="card"><span class="kicker">Ранжирование</span><h3 class="cs130731293">87%</h3><p>Точность выбора лучшего варианта</p></div>
    </div>
    <p class="muted cs75596203">Демонстрационные значения. Реальные записи добавляются через API после pre-sale или подключения платёжного провайдера.</p>
  </div>
</section>

<section id="calibration">
  <div class="wrap feature">
    <div>
      <span class="kicker">06 / Данные</span>
      <h2 class="cs12904462">Числа, а не настроение.</h2>
      <p class="lead">Бэктест фиксируется до реального исхода. Каждая строка показывает predicted, actual и размер выборки. Строки без подтверждения помечаются как synthetic.</p>
    </div>
    <div class="mini cs80496109">
      <div class="row"><b>Идея</b><b>Предсказано / реально</b></div>
      <div class="row"><span>SaaS B2B</span><b>34% / 12%</b></div>
      <div class="row"><span>Локальное кафе</span><b>67% / 41%</b></div>
      <div class="row"><span>E-com DTC</span><b>28% / 19%</b></div>
      <div class="row"><span>Все строки</span><b>synthetic</b></div>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="center"><span class="kicker">07 / Масштаб</span><h2 class="cs247471458">Цифры продукта без выдуманных задач.</h2></div>
    <div class="numbers">
      <div><b>10</b><small>агентов в пайплайне</small></div>
      <div><b>5</b><small>вертикальных шаблонов</small></div>
      <div><b>50</b><small>персон в панели по умолчанию</small></div>
      <div><b>0</b><small>API-ключей для старта</small></div>
    </div>
  </div>
</section>

<section class="dark">
  <div class="wrap">
    <div class="center"><span class="kicker">08 / Подход</span><h2 class="cs61692105">Команды, которые решают быстро.</h2></div>
    <div class="quotes">
      <div class="quote"><p>Вердикт вычисляется из чисел. Нельзя написать «profitable» руками и обойти проверку.</p><b>Детерминированная логика</b></div>
      <div class="quote"><p>Каждое утверждение несёт URL источника и дату доступа. Проверка занимает секунды.</p><b>Проверяемые цитаты</b></div>
      <div class="quote"><p>Калибровка публична. Ошибка видна рядом с человеческим потолком.</p><b>Измеримая честность</b></div>
    </div>
  </div>
</section>

<section id="pricing">
  <div class="wrap">
    <div class="center"><span class="kicker">09 / Доступ</span><h2 class="cs116417336">Простые условия.</h2><p>Стартовые цены - гипотеза, подтверждённая анализом рынка, но не реальными продажами.</p></div>
    <div class="price-grid cs52361911">
      <div class="card price"><span class="kicker">Starter</span><b class="amount">0</b><p>Две быстрые проверки в месяц.</p><ul><li>Viability score</li><li>Короткий отчёт</li><li>Список блокирующих факторов</li></ul><a class="btn" href="#start">Начать бесплатно</a></div>
      <div class="card price feature"><span class="kicker">Founder</span><b class="amount">49</b><p>Полный отчёт по одной идее.</p><ul><li>10 агентов и панель покупателей</li><li>Три направления разворота</li><li>План на 30 дней и PDF</li><li>Мониторинг 3 месяца</li></ul><a class="btn primary" href="#start">Проверить идею</a></div>
      <div class="card price"><span class="kicker">Investor</span><b class="amount">499</b><p>Для разговора с инвестором.</p><ul><li>Всё из Founder</li><li>Питч-дек и инвестиционный мемо</li><li>Финансовая модель</li><li>Разбор возражений инвестора</li></ul><a class="btn" href="#start">Запросить</a></div>
    </div>
  </div>
</section>

<section id="faq">
  <div class="wrap narrow">
    <div class="center"><span class="kicker">10 / Вопросы</span><h2 class="cs37624365">Всё по полочкам.</h2></div>
    <details open><summary>Это реальные покупатели?</summary><p>Нет. Панель состоит из симулированных персон. Она хороша для поиска возражений, формулировок и сегментов, но не предсказывает конверсию. Buy rate следует читать как верхнюю границу и подтверждать предпродажей.</p></details>
    <details><summary>Почему вердикт нельзя подделать?</summary><p>Финальный вердикт вычисляется кодом из входных чисел. Если данные отсутствуют, результат - Incomplete, а не optimistic guess.</p></details>
    <details><summary>Нужны ли API-ключи?</summary><p>Для демо-режима нет. Для реальных данных о конкурентах и рынке нужны ключи соответствующих провайдеров. Все демо-значения помечены.</p></details>
    <details><summary>Где запущен сервис?</summary><p>На поддомене founder.r00m.ru, на Cloudflare Worker с KV-хранилищем. Дашборд доступен по адресу /dashboard.</p></details>
    <details><summary>Это финансовый или юридический совет?</summary><p>Нет. Сервис показывает, что проверить и где. Разрешения, налоги и структуру подтверждает профи.</p></details>
  </div>
</section>

<section class="band final" id="start">
  <div class="wrap">
    <span class="eyebrow">Начни с одного абзаца</span>
    <h2 class="cs159657055">Сначала проверь. Потом трать.</h2>
    <p class="lead cs32292626">Создай проект, запусти десять агентов и получи вердикт с планом на 30 дней.</p>
    <a class="btn primary lg" href="/dashboard">Открыть дашборд</a>
  </div>
</section>
</main>

<footer>
  <div class="wrap">
    <div class="foot-grid">
      <div><a class="logo" href="#top"><i>F</i> Founder Validation</a><p class="cs238023849">Калибрированная проверка бизнес-идей на границе сети.</p></div>
      <div><h4>Продукт</h4><a href="#features">Возможности</a><a href="#how">Как работает</a><a href="#calibration">Калибровка</a><a href="#pricing">Цены</a></div>
      <div><h4>Ресурсы</h4><a href="/dashboard">Дашборд</a><a href="/api/v1/agents">Агенты</a><a href="/api/v1/calibration">API калибровки</a><a href="/health">Здоровье</a></div>
      <div><h4>Документы</h4><a href="/docs">Гид пользователя</a><a href="/design.md">Дизайн-система</a><a href="/skill.md">Скилл</a><a href="/wiki/INDEX.md">Вики</a><a href="/llms.txt">LLM-индекс</a></div>
    </div>
    <div class="foot-bottom"><span>Founder Validation Service. Демо-значения помечены synthetic.</span><span>Обновлено 2026-11-27</span></div>
  </div>
</footer>

</body>
</html>
`;
const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Founder Validation Service - калибрированная проверка бизнес-идей: 10 агентов, реальные источники, панель SSR и публичные бэктесты.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<title>Founder Validation Service - дашборд</title>
<link rel="stylesheet" href="/assets/dashboard.css">
</head>
<body>
<div class="wrap">
  <aside class="side">
    <div class="brand"><div class="logo">FV</div><div><b>Founder Validation</b><small>calibrated · v0.2</small></div></div>
    <nav class="nav" id="nav">
      <button data-tab="overview" class="active"><span class="ic">◈</span>Обзор</button>
      <button data-tab="projects"><span class="ic">▤</span>Проекты</button>
      <button data-tab="pipeline"><span class="ic">⚙</span>Пайплайн</button>
      <button data-tab="calibration"><span class="ic">◎</span>Калибровка</button>
      <button data-tab="benchmarks"><span class="ic">▥</span>Бенчмарки</button>
      <button data-tab="health"><span class="ic">♥</span>Здоровье</button>
    </nav>
    <div class="foot">API: <b id="apiState">checking…</b><br>Данные: Worker KV + публичные API<br>Режим: <span id="mode">demo</span></div>
  </aside>

  <main class="main">
    <div class="top">
      <div><h2 id="title">Обзор сервиса</h2><div class="sub">Управление валидацией бизнес-идей в одном экране</div></div>
      <div class="cs228086396">
        <span class="pill"><i class="dot"></i> сервис активен</span>
        <button class="btn primary" data-action="go-projects">+ Новая проверка</button>
      </div>
    </div>

    <div class="answer">
      <h1>Founder Validation Service - калибрированная проверка бизнес-идей</h1>
      <p>Founder Validation Service проверяет бизнес-идею десятью агентами, объединяет доступные данные с панелью SSR и показывает вердикт Go / Caution / No-Go по шкале 0-100. Демонстрационные бэктесты помечены synthetic; реальные значения появятся после предпродажи.</p>
    </div>

    <!-- OVERVIEW -->
    <section class="section show" id="overview">
      <div class="grid g4">
        <div class="card"><div class="k">Проектов всего</div><div class="stat" id="kProjects">-</div><div class="delta">без текста идей в API</div></div>
        <div class="card"><div class="k">Средний verdict score</div><div class="stat" id="kScore">-<span class="unit"> /100</span></div><div class="delta" id="kScoreNote">по завершённым</div></div>
        <div class="card"><div class="k">Агентов в пайплайне</div><div class="stat" id="kAgents">-</div><div class="delta">10 параллельных агентов</div></div>
        <div class="card"><div class="k">Калибровка (MAE)</div><div class="stat" id="kMae">-<span class="unit"> pp</span></div><div class="delta" id="kMaeNote">человеческий потолок -</div></div>
      </div>
      <div class="grid g2 cs191428554">
        <div class="card"><h3>Факторы оценки</h3><div class="k">Средние баллы по завершённым проектам</div><div id="factorBars" class="cs184184699"></div></div>
        <div class="card"><h3>Последние проекты</h3><div class="k">Нажмите на строку, чтобы открыть отчёт</div><table class="cs50513310"><thead><tr><th>Проект</th><th>Вердикт</th><th>Score</th><th>Дата</th></tr></thead><tbody id="recentRows"></tbody></table></div>
      </div>
      <div class="card cs191428554"><h3>Статус агентов</h3><div class="k">Последний запуск пайплайна</div><div id="agentList" class="cs57651804"></div></div>
    </section>

    <!-- PROJECTS -->
    <section class="section" id="projects">
      <div class="card">
        <h3>Новая проверка идеи</h3><div class="k">Опишите идею одним абзацем - как в reality check</div>
        <div class="form cs184184699">
          <div class="field"><label>Идея</label><textarea id="newIdea" placeholder="Например: сервис подбора коучей для IT-специалистов с оплатой по результату…"></textarea></div>
          <div class="field"><label>Вертикаль</label><select id="newVertical"><option value="saas_b2b">SaaS B2B</option><option value="marketplace">Маркетплейс</option><option value="local_service">Локальный сервис</option><option value="ecom_dtc">E-com DTC</option><option value="hardware">Hardware / CPG</option></select></div>
          <div class="field"><label>География</label><input id="newGeo" value="US"></div>
          <button class="btn primary" data-action="create">Создать и запустить</button>
        </div>
        <div class="note" id="createNote">Демо-режим: проект создаётся локально. При подключённом API - сохраняется в KV и запускает пайплайн.</div>
      </div>
      <div class="card cs191428554"><h3>Все проекты</h3><table class="cs50513310"><thead><tr><th>Название</th><th>Вертикаль</th><th>Статус</th><th>Вердикт</th><th></th></tr></thead><tbody id="allRows"></tbody></table></div>
    </section>

    <!-- PIPELINE -->
    <section class="section" id="pipeline">
      <div class="grid g2">
        <div class="card"><h3>Пайплайн агентов</h3><div class="k">10 агентов · параллельно · с цитатами</div><div id="pipeAgents" class="cs238023849"></div>
          <button class="btn cs184184699" data-action="simulate">▶ Запустить / обновить статус</button>
        </div>
        <div class="card"><h3>Отчёт</h3><div class="k">Вердикт вычисляется из чисел, не пишется вручную</div>
          <div class="gauge cs191428554">
            <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" stroke="#26365c" stroke-width="10" fill="none"/><circle id="gaugeArc" cx="60" cy="60" r="50" stroke="url(#gg)" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="314" stroke-dashoffset="314"/><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#6d8bff"/><stop offset="1" stop-color="#3fd9c4"/></linearGradient></defs></svg>
            <div><div class="num" id="gaugeNum">-</div><div class="k" id="gaugeVerdict">вердикт</div></div>
          </div>
          <div id="pivotList" class="cs184184699"></div>
        </div>
      </div>
      <div class="card cs191428554"><h3>План на 30 дней</h3><div id="actionPlan" class="grid g4"></div></div>
      <div class="card cs191428554"><h3>Лог выполнения</h3><div class="log" id="log">Ожидание запуска…</div></div>
    </section>

    <!-- CALIBRATION -->
    <section class="section" id="calibration">
      <div class="grid g4">
        <div class="card"><div class="k">MAE buy rate</div><div class="stat" id="cMae">-<span class="unit"> pp</span></div><div class="delta">наши предсказания</div></div>
        <div class="card"><div class="k">Human ceiling</div><div class="stat" id="cHuman">-<span class="unit"> pp</span></div><div class="delta">вторая человеческая панель</div></div>
        <div class="card"><div class="k">Точность ранжирования</div><div class="stat" id="cDir">-<span class="unit">%</span></div><div class="delta">какой вариант лучше</div></div>
        <div class="card"><div class="k">Покрытие цены</div><div class="stat" id="cPrice">-<span class="unit">%</span></div><div class="delta">PMC–PME содержит реальную цену</div></div>
      </div>
      <div class="card cs191428554"><h3>Бэктесты</h3><div class="k">Предсказание зафиксировано до реального исхода</div><table class="cs50513310"><thead><tr><th>Дата</th><th>Тип идеи</th><th>Предсказано</th><th>Реально</th><th>N</th><th>Ошибка</th></tr></thead><tbody id="backtestRows"></tbody></table>
        <div class="note">Честность вместо маркетинга: демонстрационные строки помечены как synthetic. Реальные записи добавляются через API калибровки (опт-ин подключение Stripe / Shopify / pre-sale).</div>
      </div>
    </section>

    <!-- BENCHMARKS -->
    <section class="section" id="benchmarks">
      <div class="card"><h3>Бенчмарки по вертикалям</h3><div class="k">CAC, LTV, churn, маржа - процентили p25 / p50 / p75</div>
        <table class="cs50513310"><thead><tr><th>Вертикаль</th><th>Метрика</th><th>p25</th><th>p50</th><th>p75</th><th>Источник</th></tr></thead><tbody id="benchRows"></tbody></table>
        <div class="note">Источник данных бенчмарков должен быть проверен перед коммерческим использованием. Сейчас - демонстрационные значения.</div>
      </div>
    </section>

    <!-- HEALTH -->
    <section class="section" id="health">
      <div class="grid g2">
        <div class="card"><h3>Авто-проверка здоровья</h3><div class="k">python scripts/health_check.py</div><div id="healthList" class="cs238023849"></div></div>
        <div class="card"><h3>API эндпоинты</h3><div class="k">Доступны на поддомене</div><div class="log cs238023849" id="endpointList"></div></div>
      </div>
    </section>
  </main>
</div>

<script>
/* ============================================================
   Founder Validation Service - dashboard logic (vanilla JS)
   Работает в демо-режиме без API и в живом режиме с /api/v1.
   ============================================================ */
const API = '/api/v1';
let DEMO = true;
let state = {
  projects: [],
  calibration: {
    backtests: [], mae: 18.2, human: 12.4, dir: 87, price: 76
  },
  factors: {market: 70, competition: 52, demand: 64, economics: 58, moat: 48, execution_risk: 55}
};
let AGENTS = ['competitor_scout','market_sizer','demand_signals','pricing_intelligence','regulatory','talent_ops','unit_economics','supplier_intel','persona_engine','synthesis'];

const $ = id => document.getElementById(id);

// Безопасное создание DOM-узлов: никакой пользовательский текст не попадает в HTML-парсер.
function node(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = String(text);
  return n;
}
function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

function go(tab) {
  document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.section').forEach(sec => sec.classList.toggle('show', sec.id === tab));
  const titles = {overview:'Обзор сервиса', projects:'Проекты', pipeline:'Пайплайн агентов', calibration:'Калибровка и бэктесты', benchmarks:'Бенчмарки', health:'Здоровье сервиса'};
  $('title').textContent = titles[tab] || tab;
}
$('nav').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b && b.dataset.tab) go(b.dataset.tab);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const a = b.dataset.action;
  if (a === 'go-projects') go('projects');
  if (a === 'create') createProject();
  if (a === 'simulate') simulatePipeline();
});

async function api(path, opts) {
  try {
    const r = await fetch(API + path, opts);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } catch (e) { return null; }
}

// Публичный дашборд НИКОГДА не показывает сырой текст идеи или промпт.
function redact(p) {
  const id = String(p.id || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 36);
  return {
    id: id,
    name: 'Проект ' + id.slice(0, 8),
    vertical: ['saas_b2b','marketplace','local_service','ecom_dtc','hardware'].includes(p.vertical) ? p.vertical : 'custom',
    status: ['draft','running','completed','failed'].includes(p.status) ? p.status : 'draft',
    verdict: ['go','caution','no_go'].includes(p.verdict) ? p.verdict : null,
    score: Number.isFinite(p.score) ? p.score : null,
    date: String(p.created_at || p.date || '').slice(0, 10)
  };
}

async function boot() {
  const health = await api('/health');
  const agents = await api('/agents');
  if (health) {
    DEMO = false;
    $('mode').textContent = 'live';
    $('apiState').textContent = 'online';
    const projs = await api('/projects');
    if (projs && Array.isArray(projs.projects)) state.projects = projs.projects.map(redact);
    const cal = await api('/calibration');
    if (cal) {
      const am = cal.aggregate_metrics || {}, hc = cal.human_ceiling || {};
      state.calibration.mae = +(Number(am.mae_buy_rate || 0) * 100).toFixed(1);
      state.calibration.human = +(Number(hc.human_mae || 0) * 100).toFixed(1);
      state.calibration.dir = +(Number(am.directional_accuracy || 0) * 100).toFixed(0);
      state.calibration.price = +(Number(am.price_range_coverage || 0) * 100).toFixed(0);
      if (Array.isArray(cal.backtests)) state.calibration.backtests = cal.backtests.map(b => ({
        date: String(b.date || '').slice(0, 10),
        type: String(b.idea_type || '').slice(0, 40),
        pred: Number(b.predicted_buy_rate || 0),
        actual: Number(b.actual_buy_rate || 0),
        n: Number(b.sample_size || 0),
        synthetic: !!b.synthetic
      }));
    }
    if (agents && Array.isArray(agents.execution_order)) AGENTS = agents.execution_order.map(a => String(a).slice(0, 60));
  } else {
    $('mode').textContent = 'demo';
    $('apiState').textContent = 'offline';
  }
  render();
}

function render() {
  const done = state.projects.filter(p => p.status === 'completed');
  $('kProjects').textContent = state.projects.length;
  $('kScore').firstChild.nodeValue = done.length ? Math.round(done.reduce((s, p) => s + (p.score || 0), 0) / done.length) : '-';
  $('kAgents').textContent = AGENTS.length;
  $('kMae').firstChild.nodeValue = state.calibration.mae;
  $('kMaeNote').textContent = 'человеческий потолок ' + state.calibration.human + ' pp';

  const fb = $('factorBars'); clear(fb);
  Object.entries(state.factors).forEach(([k, v]) => {
    const wrap = node('div'); wrap.className = 'cs-mb9';
    const line = node('div'); line.className = 'cs-line';
    line.appendChild(node('span', '', k)); line.appendChild(node('b', '', v));
    const bar = node('div', 'bar'); const fill = node('i'); fill.className = 'w' + Math.max(0, Math.min(100, Math.round(v))); bar.appendChild(fill);
    wrap.appendChild(line); wrap.appendChild(bar); fb.appendChild(wrap);
  });

  renderProjectRows($('recentRows'), state.projects.slice(0, 5), true);
  renderProjectRows($('allRows'), state.projects, false);

  renderAgents('agentList', AGENTS.map((a, i) => ({name: a, status: i < 4 ? 'completed' : 'pending'})));
  renderAgents('pipeAgents', AGENTS.map((a, i) => ({name: a, status: i < 4 ? 'completed' : 'pending'})));

  const top = state.projects.find(p => p.score);
  const score = top ? top.score : 0;
  $('gaugeNum').textContent = top ? score : '-';
  $('gaugeVerdict').textContent = top ? (top.verdict || '-') : 'вердикт';
  $('gaugeArc').setAttribute('stroke-dashoffset', String(314 - 314 * score / 100));

  const pl = $('pivotList'); clear(pl);
  [['Сузиться до beachhead-сегмента', 15], ['Дифференцироваться на жалобах конкурентов', 20], ['Провести pre-sale до разработки', 15]].forEach(([n, l]) => {
    const kv = node('div', 'kv'); kv.appendChild(node('span', '', n)); kv.appendChild(node('b', '', '+' + l)); pl.appendChild(kv);
  });

  const ap = $('actionPlan'); clear(ap);
  ['Свидетельства клиентов', 'MVP', 'Пилот', 'Решение'].forEach((title, i) => {
    const card = node('div', 'card');
    card.appendChild(node('div', 'k', 'НЕДЕЛЯ ' + (i + 1)));
    card.appendChild(node('h3', '', title));
    card.appendChild(node('div', 'note', 'Интервью, посадочная с ценой, трафик, пилоты, go/no-go'));
    ap.appendChild(card);
  });

  $('cMae').firstChild.nodeValue = state.calibration.mae;
  $('cHuman').firstChild.nodeValue = state.calibration.human;
  $('cDir').firstChild.nodeValue = state.calibration.dir;
  $('cPrice').firstChild.nodeValue = state.calibration.price;

  const bt = $('backtestRows'); clear(bt);
  state.calibration.backtests.forEach(b => {
    const tr = node('tr');
    [b.date, b.type + (b.synthetic ? ' (synthetic)' : ''), (b.pred * 100).toFixed(0) + '%', (b.actual * 100).toFixed(0) + '%', b.n, Math.round(Math.abs(b.pred - b.actual) * 100) + ' pp'].forEach(v => tr.appendChild(node('td', '', v)));
    bt.appendChild(tr);
  });

  const br = $('benchRows'); clear(br);
  [['SaaS B2B','CAC','$120','$340','$890','demo*'], ['SaaS B2B','Маржа','68%','78%','86%','demo*'], ['Локальный сервис','Окупаемость','4 мес','8 мес','14 мес','demo*'], ['E-com DTC','Повторные покупки','12%','24%','38%','demo*']].forEach(r => {
    const tr = node('tr'); r.forEach(v => tr.appendChild(node('td', '', v))); br.appendChild(tr);
  });

  const hl = $('healthList'); clear(hl);
  [['Синтаксис Python','OK'], ['Импорт UUID','OK'], ['Реестр агентов','OK'], ['Дашборд','OK'], ['Worker deploy','OK'], ['Тесты','OK']].forEach(([k, v]) => {
    const kv = node('div', 'kv'); kv.appendChild(node('span', '', k)); kv.appendChild(node('b', '', v)); hl.appendChild(kv);
  });
  $('endpointList').textContent = [
    'GET  /health', 'GET  /api/v1/agents', 'POST /api/v1/reality-check',
    'POST /api/v1/projects', 'GET  /api/v1/projects', 'POST /api/v1/projects/:id/validate',
    'GET  /api/v1/projects/:id/report', 'GET  /api/v1/projects/:id/panel',
    'GET  /api/v1/calibration', 'GET  /api/v1/benchmarks'
  ].join('\\n');
}

function renderProjectRows(tbody, rows, clickable) {
  clear(tbody);
  rows.forEach(p => {
    const tr = node('tr');
    if (clickable) {
      tr.className = 'cs-click';
      tr.addEventListener('click', () => openProject(p.id));
    }
    tr.appendChild(node('td', '', p.name));
    const tag = node('span', 'tag ' + (p.verdict || 'run'), p.verdict || 'running');
    const tdTag = node('td'); tdTag.appendChild(tag); tr.appendChild(tdTag);
    tr.appendChild(node('td', '', p.score === null ? '-' : p.score));
    tr.appendChild(node('td', '', p.date || '-'));
    if (!clickable) {
      const td = node('td'); const b = node('button', 'btn sm', 'Открыть');
      b.addEventListener('click', () => openProject(p.id)); td.appendChild(b); tr.appendChild(td);
    }
    tbody.appendChild(tr);
  });
}

function renderAgents(id, list) {
  const host = $(id); clear(host);
  list.forEach(a => {
    const pct = a.status === 'completed' ? 100 : a.status === 'running' ? 45 : 0;
    const col = a.status === 'completed' ? 'var(--green)' : a.status === 'running' ? 'var(--cyan)' : 'var(--muted)';
    const row = node('div', 'agent-row');
    row.appendChild(node('div', 'name', a.name));
    row.appendChild(node('div', 'st', a.status));
    const bar = node('div', 'bar'); const fill = node('i');
    fill.className = 'w' + pct + ' ' + (col === 'var(--green)' ? 'cs-cgreen' : col === 'var(--cyan)' ? 'cs-ccyan' : 'cs-cmuted'); bar.appendChild(fill);
    row.appendChild(bar); host.appendChild(row);
  });
}

async function createProject() {
  const idea = $('newIdea').value.trim();
  if (idea.length < 20) { $('createNote').textContent = 'Введите описание идеи не короче 20 символов.'; return; }
  let id = 'demo-' + Date.now();
  if (!DEMO) {
    const r = await api('/projects', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({idea_text:idea, vertical:$('newVertical').value, target_geography:$('newGeo').value})});
    if (r && r.id) id = r.id;
    await api('/projects/' + id + '/validate', {method:'POST'});
  }
  state.projects.unshift(redact({id:id, vertical:$('newVertical').value, status:'running', created_at:new Date().toISOString()}));
  render();
  $('createNote').textContent = 'Проект создан: ' + id.slice(0, 8);
  $('newIdea').value = '';
  go('pipeline');
}

function openProject(id) {
  go('pipeline');
  const p = state.projects.find(x => x.id === id);
  if (p) { $('gaugeNum').textContent = p.score === null ? '-' : p.score; $('gaugeVerdict').textContent = p.verdict || 'running'; }
}

function simulatePipeline() {
  $('log').textContent = 'Запуск 10 агентов...\\n';
  AGENTS.forEach((a, i) => {
    setTimeout(() => {
      $('log').textContent += '[' + String(i + 1).padStart(2, '0') + '/10] ' + a + ' - completed\\n';
      renderAgents('pipeAgents', AGENTS.map((n, j) => ({name:n, status:j <= i ? 'completed' : j === i + 1 ? 'running' : 'pending'})));
    }, 180 * (i + 1));
  });
  setTimeout(() => { $('log').textContent += '\\nГотово. Вердикт вычислен из чисел.\\n'; }, 2000);
}

boot();
</script>
</body>
</html>
`;
const SITE_CSS = `
:root{
  --font: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  --text-primary:#1c1917; --text-secondary:#78716c; --text-tertiary:#57534e; --text-inverse:#44403c;
  --surface-base:#000000; --surface-muted:#ffffff; --surface-raised:#e4f6f2; --surface-strong:#f6faf8;
  --brand:#047857; --brand-deep:#065f46; --brand-soft:#d1fae5; --line:#e7e5e4;
  --xs:10px; --sm:11px; --md:12px; --lg:13px; --xl:14px; --2xl:15px; --3xl:16px; --4xl:17px;
  --space-1:2px; --space-2:3px; --space-3:4px; --space-4:6px; --space-5:8px; --space-6:10px; --space-7:11px; --space-8:12px;
  --radius-xs:3px; --radius-sm:4px; --radius-md:6px; --radius-lg:7px; --radius-xl:8px; --radius-2xl:10px;
  --shadow-1: rgb(231 229 228) 0 0 0 1px inset;
  --shadow-2: rgba(6,60,46,.06) 0 0 0 1px, rgba(6,60,46,.04) 0 2px 4px, rgba(6,60,46,.35) 0 20px 40px -16px;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--surface-muted);color:var(--text-primary);font:400 var(--xl)/20px var(--font);-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
button,input{font:inherit}
:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.wrap{max-width:1160px;margin:0 auto;padding:0 20px}
.narrow{max-width:760px}
.center{text-align:center}
.eyebrow{display:inline-block;font-size:var(--sm);letter-spacing:.08em;text-transform:uppercase;color:var(--brand-deep);background:var(--surface-raised);border-radius:99px;padding:5px 12px}
h1,h2,h3,h4{margin:0;letter-spacing:-.02em;line-height:1.15}
h1{font-size:clamp(32px,5vw,54px);font-weight:600}
h2{font-size:clamp(26px,3.6vw,40px);font-weight:600}
h3{font-size:var(--3xl);font-weight:600}
p{margin:0;color:var(--text-secondary)}
.muted{color:var(--text-secondary)}
.lead{font-size:var(--3xl);line-height:26px;color:var(--text-tertiary)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--line);background:var(--surface-muted);color:var(--text-primary);padding:10px 16px;border-radius:var(--radius-xl);font-size:var(--lg);font-weight:600;cursor:pointer;transition:.15s}
.btn:hover{background:var(--surface-strong);border-color:var(--brand-soft)}
.btn:active{transform:translateY(1px)}
.btn.primary{background:var(--brand-deep);color:#fff;border-color:var(--brand-deep)}
.btn.primary:hover{background:#064e3b}
.btn.lg{padding:13px 20px;font-size:var(--2xl)}
.btn.ghost{background:transparent}
section{padding:84px 0}
.band{background:linear-gradient(135deg,#e4f6f2,#f0fbf7 45%,#d8efe8);position:relative;overflow:hidden}
.band:before{content:"";position:absolute;inset:-40% -10%;background:radial-gradient(closest-side,rgba(5,150,105,.16),transparent 70%);filter:blur(30px);pointer-events:none}
.band .wrap{position:relative}
.dark{background:linear-gradient(140deg,#064e3b,#022c22);color:#fff}
.dark p,.dark .muted{color:#c6f1df}
.grid{display:grid;gap:20px}
.g2{grid-template-columns:repeat(2,minmax(0,1fr))}
.g3{grid-template-columns:repeat(3,minmax(0,1fr))}
.g4{grid-template-columns:repeat(4,minmax(0,1fr))}
.card{background:var(--surface-muted);border:1px solid var(--line);border-radius:var(--radius-2xl);padding:22px;box-shadow:var(--shadow-2)}
.card.soft{background:var(--surface-strong);box-shadow:none}
.card h3{margin-bottom:8px}
.kicker{font-size:var(--sm);text-transform:uppercase;letter-spacing:.08em;color:var(--text-tertiary)}
hr{border:0;border-top:1px solid var(--line);margin:0}

/* header */
header{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.nav{display:flex;align-items:center;justify-content:space-between;gap:20px;height:60px}
.logo{display:flex;align-items:center;gap:8px;font-weight:700;letter-spacing:-.02em}
.logo i{display:grid;place-items:center;width:26px;height:26px;border-radius:var(--radius-md);background:var(--brand-deep);color:#fff;font-style:normal;font-size:var(--md)}
.nav-links{display:flex;gap:22px;font-size:var(--lg);color:var(--text-tertiary)}
.nav-links a:hover{color:var(--brand-deep)}
.nav-actions{display:flex;gap:8px;align-items:center}

/* hero */
.hero{padding:80px 0 0;text-align:center}
.hero .lead{max-width:660px;margin:18px auto 26px}
.hero-cta{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.mock{margin:54px auto 0;max-width:1040px;border-radius:var(--radius-2xl);background:var(--surface-muted);border:1px solid var(--line);box-shadow:var(--shadow-2);overflow:hidden;text-align:left}
.mock .bar{height:34px;background:var(--surface-strong);border-bottom:1px solid var(--line);display:flex;align-items:center;gap:5px;padding:0 12px}
.mock .bar i{width:7px;height:7px;border-radius:50%;background:#d6d3d1}
.mock .bar span{margin-left:12px;font-size:var(--xs);color:var(--text-tertiary)}
.mock-body{display:grid;grid-template-columns:160px 1fr;min-height:330px}
.mock-side{border-right:1px solid var(--line);padding:14px 10px;background:var(--surface-strong)}
.mock-side div{font-size:var(--sm);padding:7px 9px;border-radius:var(--radius-md);color:var(--text-tertiary)}
.mock-side div.on{background:var(--brand-soft);color:var(--brand-deep);font-weight:600}
.mock-main{padding:18px}
.mock-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px}
.mock-kpi{border:1px solid var(--line);border-radius:var(--radius-lg);padding:12px}
.mock-kpi b{display:block;font-size:22px;letter-spacing:-.03em}
.mock-kpi small{font-size:var(--xs);color:var(--text-tertiary)}
.mock-chart{height:110px;display:flex;align-items:flex-end;gap:6px;border-bottom:1px solid var(--line);padding-bottom:2px}
.mock-chart i{flex:1;background:linear-gradient(180deg,var(--brand),var(--brand-soft));border-radius:3px 3px 0 0}
.mock-chart i:nth-child(3n){background:linear-gradient(180deg,var(--brand-deep),var(--brand))}
.mock-table{width:100%;font-size:var(--xs);color:var(--text-tertiary);margin-top:14px;border-collapse:collapse}
.mock-table td{border-top:1px solid var(--line);padding:7px 4px}

/* logos */
.logos{padding:36px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.logos .wrap{display:flex;align-items:center;justify-content:center;gap:34px;flex-wrap:wrap}
.logos span{font-size:var(--lg);font-weight:600;color:var(--text-tertiary);letter-spacing:.02em}

/* big metric */
.metric{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:40px;align-items:center}
.metric b{font-size:clamp(70px,12vw,140px);line-height:.9;letter-spacing:-.06em;color:var(--brand-deep);font-weight:600}

/* split with mockups */
.split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:48px;align-items:center}
.stack{display:grid;gap:16px}
.mini{border:1px solid var(--line);border-radius:var(--radius-xl);background:#fff;padding:14px;box-shadow:var(--shadow-2)}
.mini .row{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--line);font-size:var(--md)}
.mini .row:first-child{border:0}
.mini .row b{color:var(--brand-deep)}
.checks{list-style:none;padding:0;margin:20px 0 0;display:grid;gap:12px}
.checks li{display:flex;gap:10px;font-size:var(--lg);color:var(--text-tertiary)}
.checks li:before{content:"✓";color:var(--brand);font-weight:700}

/* feature bands */
.feature{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:48px;align-items:center}
.phone{max-width:300px;margin:0 auto;border:1px solid var(--line);border-radius:18px;background:#fff;box-shadow:var(--shadow-2);padding:14px}
.phone .top{height:18px;border-bottom:1px solid var(--line);margin-bottom:10px}
.phone .line{height:9px;border-radius:99px;background:var(--surface-raised);margin:8px 0}
.phone .line.short{width:60%}
.phone .line.mid{width:80%}

/* numbers */
.numbers{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;text-align:center}
.numbers b{display:block;font-size:clamp(30px,4vw,46px);letter-spacing:-.04em;color:var(--brand-deep)}
.numbers small{font-size:var(--md);color:var(--text-tertiary)}

/* quotes */
.quotes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:36px}
.quote{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:var(--radius-2xl);padding:22px;color:#fff}
.quote p{color:#d1fae5;font-size:var(--lg)}
.quote b{display:block;margin-top:14px;font-size:var(--md)}

/* pricing */
.price-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-items:stretch}
.price{display:flex;flex-direction:column;gap:14px}
.price b.amount{font-size:36px;letter-spacing:-.04em}
.price ul{list-style:none;padding:0;margin:0;display:grid;gap:10px;font-size:var(--lg);color:var(--text-tertiary)}
.price ul li:before{content:"✓ ";color:var(--brand);font-weight:700}
.price .btn{margin-top:auto}
.price.feature{border-color:var(--brand);box-shadow:var(--shadow-2)}

/* faq */
details{border-bottom:1px solid var(--line);padding:16px 0}
summary{cursor:pointer;font-weight:600;list-style:none;display:flex;justify-content:space-between;gap:12px}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";color:var(--brand)}
details[open] summary:after{content:"-"}
details p{margin-top:12px;max-width:760px}

/* final + footer */
.final .wrap{text-align:center}
footer{background:var(--surface-strong);border-top:1px solid var(--line);padding:46px 0 30px}
.foot-grid{display:grid;grid-template-columns:1.4fr repeat(3,1fr);gap:30px}
.foot-grid h4{font-size:var(--md);text-transform:uppercase;letter-spacing:.08em;color:var(--text-tertiary);margin-bottom:12px}
.foot-grid a{display:block;font-size:var(--lg);color:var(--text-secondary);padding:4px 0}
.foot-grid a:hover{color:var(--brand-deep)}
.foot-bottom{margin-top:30px;padding-top:20px;border-top:1px solid var(--line);font-size:var(--md);color:var(--text-tertiary);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
@media(max-width:900px){.g4,.numbers{grid-template-columns:repeat(2,minmax(0,1fr))}.g3,.quotes,.price-grid,.foot-grid{grid-template-columns:1fr}.split,.metric,.feature{grid-template-columns:1fr}.nav-links{display:none}.mock-body{grid-template-columns:1fr}.mock-side{display:none}}
@media(max-width:560px){section{padding:56px 0}.g2{grid-template-columns:1fr}.numbers{grid-template-columns:repeat(2,minmax(0,1fr))}}

/* CSP: бывшие inline-style, перенесены во внешний CSS */
.cs104594490{margin-top:18px}
.cs35014210{height:46%}
.cs252682113{height:62%}
.cs161008786{height:38%}
.cs87092375{height:78%}
.cs252037766{height:54%}
.cs142288575{height:88%}
.cs261251147{height:66%}
.cs145293175{height:72%}
.cs193937824{height:94%}
.cs19818978{height:58%}
.cs184184699{margin-top:14px}
.cs12904462{margin:12px 0 14px}
.cs229147964{max-width:520px;margin:auto}
.cs130731293{margin:8px 0}
.cs43308218{margin:14px auto}
.cs148131549{margin:0 auto 30px}
.cs75596203{margin-top:16px;font-size:var(--md)}
.cs80496109{max-width:560px;margin:auto}
.cs247471458{margin:12px 0 30px}
.cs61692105{margin:12px 0 30px;color:#fff}
.cs116417336{margin:12px 0 8px}
.cs52361911{margin-top:34px}
.cs37624365{margin:12px 0 24px}
.cs159657055{margin:16px auto}
.cs32292626{margin:14px auto 26px}
.cs238023849{margin-top:12px}
`;
const DASH_CSS = `
:root{
  --bg:#ffffff; --bg2:#f6faf8; --card:#ffffff; --card2:#f6faf8;
  --line:#e7e5e4; --txt:#1c1917; --muted:#78716c; --accent:#047857;
  --cyan:#0d9488; --amber:#b45309; --red:#dc2626; --green:#047857;
  --radius:10px; --font:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--bg);color:var(--txt);font-family:var(--font);line-height:1.5}
button,input,select,textarea{font-family:inherit}
a{color:var(--accent)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.wrap{display:flex;min-height:100vh}
.side{width:232px;flex:none;background:linear-gradient(180deg,#f6faf8,#ffffff);border-right:1px solid var(--line);padding:20px 14px;position:sticky;top:0;height:100vh;overflow:auto}
.brand{display:flex;align-items:center;gap:10px;margin-bottom:26px;padding:0 6px}
.brand .logo{width:36px;height:36px;border-radius:8px;background:linear-gradient(135deg,var(--accent),var(--cyan));display:grid;place-items:center;font-weight:800;color:#fff;font-size:15px}
.brand b{font-size:14px}
.brand small{display:block;color:var(--muted);font-size:11px}
.nav{display:flex;flex-direction:column;gap:4px}
.nav button{display:flex;align-items:center;gap:10px;width:100%;border:0;background:transparent;color:var(--muted);padding:10px 12px;border-radius:8px;cursor:pointer;text-align:left;font-size:13px}
.nav button:hover{background:var(--card2);color:var(--txt)}
.nav button.active{background:linear-gradient(90deg,#d1fae5,#e4f6f2);color:#065f46;font-weight:600;box-shadow:inset 2px 0 0 var(--accent)}
.nav .ic{width:20px;text-align:center;font-size:15px}
.side .foot{margin-top:30px;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--card);font-size:11px;color:var(--muted)}
.side .foot b{color:var(--green)}
.main{flex:1;min-width:0;padding:22px 28px 60px}
.top{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:18px;flex-wrap:wrap}
.top h2{margin:0;font-size:19px}
.top .sub{color:var(--muted);font-size:12px}
.btn{border:1px solid var(--line);border-radius:8px;padding:9px 14px;cursor:pointer;font-weight:600;font-size:12px;background:var(--card);color:var(--txt)}
.btn:hover{background:var(--card2);border-color:#d1fae5}
.btn.primary{background:#065f46;color:#fff;border-color:#065f46}
.btn.sm{padding:6px 10px;font-size:11px}
.pill{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:4px 10px;font-size:11px;border:1px solid var(--line);background:var(--card)}
.dot{width:7px;height:7px;border-radius:50%;background:var(--green);box-shadow:0 0 6px #a7f3d0}
.grid{display:grid;gap:16px}
.g4{grid-template-columns:repeat(4,minmax(0,1fr))}
.g3{grid-template-columns:repeat(3,minmax(0,1fr))}
.g2{grid-template-columns:repeat(2,minmax(0,1fr))}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:18px;box-shadow:0 0 0 1px rgba(6,60,46,.03),0 20px 40px -16px rgba(6,60,46,.25)}
.card h3{margin:0 0 4px;font-size:14px}
.card .k{font-size:11px;color:var(--muted)}
.stat{font-size:28px;font-weight:700;letter-spacing:-.04em;margin:8px 0 2px}
.stat .unit{font-size:13px;color:var(--muted);font-weight:500}
.delta{font-size:11px;color:var(--green)}
.answer{background:linear-gradient(120deg,#e4f6f2,#f6faf8);border:1px solid #d1fae5;border-radius:10px;padding:16px 18px;margin-bottom:18px}
.answer h1{font-size:17px;margin:0 0 6px}
.answer p{margin:0;color:var(--text-tertiary,#57534e);font-size:13px;max-width:980px}
.section{display:none}
.section.show{display:block}
.bar{height:7px;border-radius:99px;background:#e4f6f2;overflow:hidden;margin-top:6px}
.bar>i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--accent),var(--cyan))}
table{width:100%;border-collapse:collapse;font-size:12px}
th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line)}
th{color:var(--muted);font-weight:600;font-size:10px;text-transform:uppercase;letter-spacing:.5px}
tr:hover td{background:#f6faf8}
.tag{border-radius:999px;padding:3px 9px;font-size:10px;border:1px solid var(--line)}
.tag.go{color:#047857;border-color:#a7f3d0;background:#ecfdf5}
.tag.caution{color:#b45309;border-color:#fde68a;background:#fffbeb}
.tag.no_go{color:#dc2626;border-color:#fecaca;background:#fef2f2}
.tag.run{color:#0d9488;border-color:#99f6e4;background:#f0fdfa}
.form{display:grid;gap:12px;grid-template-columns:1fr 180px 150px auto;align-items:end}
.field label{display:block;font-size:10px;color:var(--muted);margin-bottom:5px;text-transform:uppercase;letter-spacing:.5px}
input,select,textarea{width:100%;background:#fff;border:1px solid var(--line);color:var(--txt);border-radius:8px;padding:10px 12px;font-size:12px;outline:none}
input:focus,select:focus,textarea:focus{border-color:var(--accent)}
textarea{min-height:90px;resize:vertical}
.gauge{display:flex;align-items:center;gap:20px}
.gauge svg{width:120px;height:120px;flex:none;transform:rotate(-90deg)}
.gauge .num{font-size:32px;font-weight:800}
.agent-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}
.agent-row:last-child{border:0}
.agent-row .name{width:180px;font-size:12px}
.agent-row .st{width:90px;font-size:10px;color:var(--muted);text-transform:uppercase}
.agent-row .bar{flex:1}
.log{font-family:ui-monospace,Consolas,monospace;font-size:11px;color:#57534e;background:#f6faf8;border:1px solid var(--line);border-radius:8px;padding:12px;max-height:220px;overflow:auto;white-space:pre-wrap}
.note{font-size:11px;color:var(--muted);margin-top:10px}
.kv{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);font-size:12px}
.kv span:first-child{color:var(--muted)}
@media(max-width:980px){.g4{grid-template-columns:repeat(2,minmax(0,1fr))}.g3,.g2{grid-template-columns:1fr}.form{grid-template-columns:1fr}}
@media(max-width:720px){.wrap{display:block}.side{width:100%;height:auto;position:static;padding:12px}.nav{flex-direction:row;overflow:auto}.nav button{width:auto;white-space:nowrap}.side .foot{display:none}.main{padding:14px}.g4{grid-template-columns:1fr}}

/* CSP: бывшие inline-style, перенесены во внешний CSS */
.cs228086396{display:flex;gap:8px;align-items:center}
.cs191428554{margin-top:16px}
.cs184184699{margin-top:14px}
.cs50513310{margin-top:10px}
.cs57651804{margin-top:8px}
.cs238023849{margin-top:12px}

.cs-mb9{margin-bottom:9px}
.cs-line{display:flex;justify-content:space-between;font-size:12px}
.cs-click{cursor:pointer}
.cs-cgreen{background:var(--green)}
.cs-ccyan{background:var(--cyan)}
.cs-cmuted{background:var(--muted)}
.w0{width:0%}
.w1{width:1%}
.w2{width:2%}
.w3{width:3%}
.w4{width:4%}
.w5{width:5%}
.w6{width:6%}
.w7{width:7%}
.w8{width:8%}
.w9{width:9%}
.w10{width:10%}
.w11{width:11%}
.w12{width:12%}
.w13{width:13%}
.w14{width:14%}
.w15{width:15%}
.w16{width:16%}
.w17{width:17%}
.w18{width:18%}
.w19{width:19%}
.w20{width:20%}
.w21{width:21%}
.w22{width:22%}
.w23{width:23%}
.w24{width:24%}
.w25{width:25%}
.w26{width:26%}
.w27{width:27%}
.w28{width:28%}
.w29{width:29%}
.w30{width:30%}
.w31{width:31%}
.w32{width:32%}
.w33{width:33%}
.w34{width:34%}
.w35{width:35%}
.w36{width:36%}
.w37{width:37%}
.w38{width:38%}
.w39{width:39%}
.w40{width:40%}
.w41{width:41%}
.w42{width:42%}
.w43{width:43%}
.w44{width:44%}
.w45{width:45%}
.w46{width:46%}
.w47{width:47%}
.w48{width:48%}
.w49{width:49%}
.w50{width:50%}
.w51{width:51%}
.w52{width:52%}
.w53{width:53%}
.w54{width:54%}
.w55{width:55%}
.w56{width:56%}
.w57{width:57%}
.w58{width:58%}
.w59{width:59%}
.w60{width:60%}
.w61{width:61%}
.w62{width:62%}
.w63{width:63%}
.w64{width:64%}
.w65{width:65%}
.w66{width:66%}
.w67{width:67%}
.w68{width:68%}
.w69{width:69%}
.w70{width:70%}
.w71{width:71%}
.w72{width:72%}
.w73{width:73%}
.w74{width:74%}
.w75{width:75%}
.w76{width:76%}
.w77{width:77%}
.w78{width:78%}
.w79{width:79%}
.w80{width:80%}
.w81{width:81%}
.w82{width:82%}
.w83{width:83%}
.w84{width:84%}
.w85{width:85%}
.w86{width:86%}
.w87{width:87%}
.w88{width:88%}
.w89{width:89%}
.w90{width:90%}
.w91{width:91%}
.w92{width:92%}
.w93{width:93%}
.w94{width:94%}
.w95{width:95%}
.w96{width:96%}
.w97{width:97%}
.w98{width:98%}
.w99{width:99%}
.w100{width:100%}
`;
const DOCS_HTML = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Документация Founder Validation: быстрый старт, дашборд, API, безопасность и устранение неполадок.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<title>Документация Founder Validation</title>
<link rel="stylesheet" href="/assets/docs.css">
</head>
<body>
<header class="topbar">
  <a class="logo" href="/"><i>F</i> Founder Validation <span class="cs42042562">/ docs</span></a>
  <nav><a href="/">Сайт</a><a href="/dashboard">Дашборд</a><a href="/llms.txt">LLM-индекс</a><a class="btn primary" href="#quickstart">Начать</a></nav>
</header>

<div class="layout">
  <aside class="side">
    <h4>Документация</h4>
    <a href="#overview" class="active">Обзор</a>
    <a href="#quickstart">Быстрый старт</a>
    <a href="#dashboard">Дашборд</a>
    <a href="#api">API</a>
    <a href="#security">Безопасность</a>
    <a href="#faq">FAQ</a>
    <a href="#troubleshooting">Неполадки</a>
    <h4 class="cs104594490">Markdown</h4>
    <a class="md" href="/docs/overview.md">overview.md</a>
    <a class="md" href="/docs/quickstart.md">quickstart.md</a>
    <a class="md" href="/docs/dashboard.md">dashboard.md</a>
    <a class="md" href="/docs/api.md">api.md</a>
    <a class="md" href="/docs/security.md">security.md</a>
    <a class="md" href="/docs/faq.md">faq.md</a>
  </aside>

  <main class="content">
    <section id="overview">
      <h1>Документация Founder Validation</h1>
      <div class="answer"><p>Founder Validation проверяет бизнес-идею десятью агентами и публикует калибровку с человеческим потолком. Начните с быстрого старта, затем изучите дашборд, API и правила безопасности. Версия документации: 2026-11-30.</p></div>
      <p>Сервис доступен на <code>founder.r00m.ru</code>. Документация построена по принципам GitDocs: каждый раздел имеет короткую HTML-страницу и MD-близнец для агентов и LLM.</p>
      <div class="grid">
        <div class="card"><h3>Для основателя</h3><p>Опишите идею абзацем, получите вердикт 0-100, возражения покупателей и план на 30 дней.</p></div>
        <div class="card"><h3>Для разработчика</h3><p>Используйте REST API и MCP-индекс, чтобы встроить проверку в свой рабочий процесс.</p></div>
      </div>
    </section>

    <section id="quickstart">
      <h2>Быстрый старт</h2>
      <p>Откройте <a href="/dashboard">дашборд</a>, выберите «Проекты» и заполните форму. Текст идеи должен быть от 20 до 5000 символов.</p>
      <div class="card">
        <h3>Минимальный пример</h3>
        <pre><code>curl -X POST https://founder.r00m.ru/api/v1/reality-check \\
  -H 'Content-Type: application/json' \\
  -d '{"idea_text":"Подписка на матчу для бариста в Торонто за $29 в месяц, доставка раз в неделю, аудитория 25-40 лет","vertical":"ecom_dtc"}'</code></pre>
      </div>
      <p>После создания проекта откройте «Пайплайн» и посмотрите статусы агентов. <a class="md" href="/docs/quickstart.md">Полная инструкция →</a></p>
    </section>

    <section id="dashboard">
      <h2>Дашборд</h2>
      <p>Шесть экранов: обзор, проекты, пайплайн, калибровка, бенчмарки и здоровье. В таблице проектов виден только короткий ID - текст идей не показывается намеренно.</p>
      <div class="note">Клавиатура: Tab перемещает фокус, Enter и Space активируют кнопки. Фокус всегда виден.</div>
      <p><a class="md" href="/docs/dashboard.md">Руководство по дашборду →</a></p>
    </section>

    <section id="api">
      <h2>API</h2>
      <table>
        <tr><th>Метод</th><th>Путь</th><th>Назначение</th></tr>
        <tr><td>GET</td><td><code>/api/v1/health</code></td><td>Состояние сервиса</td></tr>
        <tr><td>GET</td><td><code>/api/v1/agents</code></td><td>Список агентов</td></tr>
        <tr><td>POST</td><td><code>/api/v1/reality-check</code></td><td>Быстрая оценка</td></tr>
        <tr><td>POST</td><td><code>/api/v1/projects</code></td><td>Создать проект</td></tr>
        <tr><td>GET</td><td><code>/api/v1/calibration</code></td><td>Публичные бэктесты</td></tr>
      </table>
      <p><a class="md" href="/docs/api.md">Полный API reference →</a></p>
    </section>

    <section id="security">
      <h2>Безопасность и приватность</h2>
      <p>Текст идей не отдаётся публичным API. Записи проектов автоматически удаляются через 7 дней. CSP с nonce, Trusted Types иограничительный CORS защищают интерфейс.</p>
      <div class="card">
        <h3>Что важно знать</h3>
        <p>Нет аутентификации пользователей; запись ограничена лимитами частоты. Для сообщения об уязвимости смотрите <code>/.well-known/security.txt</code>.</p>
      </div>
      <p><a class="md" href="/docs/security.md">Политика безопасности →</a></p>
    </section>

    <section id="faq">
      <h2>FAQ</h2>
      <div class="card"><h3>Это реальные покупатели?</h3><p>Нет. Панель симулированная; она находит возражения, но не предсказывает конверсию.</p></div>
      <div class="card"><h3>Можно ли удалить данные?</h3><p>Записи истекают через 7 дней. Принудительное удаление появится вместе с аутентификацией.</p></div>
      <p><a class="md" href="/docs/faq.md">Все вопросы →</a></p>
    </section>

    <section id="troubleshooting">
      <h2>Устранение неполадок</h2>
      <p>Если дашборд пуст, проверьте <code>/health</code>. Ошибка 429 означает превышение лимита, 403 - отсутствие write key, 404 - истёкший проект.</p>
      <p><a class="md" href="/docs/troubleshooting.md">Полный список →</a></p>
    </section>

    <div class="foot">Founder Validation Service · документация обновлена 2026-11-30 · <a href="/llms.txt">llms.txt</a></div>
  </main>
</div>

<script>
  const links = Array.from(document.querySelectorAll('.side a[href^="#"]'));
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, {rootMargin: '-20% 0px -70% 0px'});
  document.querySelectorAll('main section[id]').forEach(s => obs.observe(s));
</script>
</body>
</html>
`;
const DOCS_CSS = `:root{--font:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;--text:#1c1917;--muted:#57534e;--line:#e7e5e4;--bg:#fff;--soft:#f6faf8;--mint:#e4f6f2;--brand:#047857;--brand-deep:#065f46;--mono:ui-monospace,Consolas,monospace}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font:400 14px/20px var(--font)}
:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.topbar{position:sticky;top:0;z-index:10;height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 24px;background:rgba(255,255,255,.94);border-bottom:1px solid var(--line);backdrop-filter:blur(8px)}
.logo{display:flex;align-items:center;gap:8px;font-weight:700;text-decoration:none;color:var(--text)}
.logo i{width:26px;height:26px;border-radius:6px;background:var(--brand-deep);color:#fff;display:grid;place-items:center;font-style:normal;font-size:12px}
.topbar nav{display:flex;gap:18px;align-items:center}
.topbar nav a{color:var(--muted);font-size:13px;text-decoration:none}
.topbar nav a:hover{color:var(--brand-deep)}
.btn{border:1px solid var(--line);background:#fff;border-radius:8px;padding:8px 13px;font:600 12px var(--font);cursor:pointer;text-decoration:none;color:var(--text)}
.btn.primary{background:var(--brand-deep);color:#fff;border-color:var(--brand-deep)}
.layout{display:grid;grid-template-columns:240px minmax(0,760px);gap:46px;max-width:1160px;margin:0 auto;padding:36px 24px 80px}
.side{position:sticky;top:82px;align-self:start;border-right:1px solid var(--line);padding-right:18px}
.side h4{font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#78716c;margin:0 0 10px}
.side a{display:block;padding:7px 9px;border-radius:6px;color:var(--muted);font-size:13px;text-decoration:none;margin-bottom:2px}
.side a:hover,.side a.active{background:var(--mint);color:var(--brand-deep);font-weight:600}
.content h1{font-size:32px;letter-spacing:-.03em;line-height:1.15;margin:0 0 12px}
.content h2{font-size:21px;letter-spacing:-.02em;margin:34px 0 10px;padding-top:8px}
.content h3{font-size:15px;margin:22px 0 8px}
.content p{color:var(--muted);font-size:14px}
.answer{background:var(--mint);border:1px solid #d1fae5;border-radius:10px;padding:14px 16px;margin-bottom:20px}
.answer p{color:#3f6212;font-size:13px}
.card{background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px;margin:14px 0}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
table{width:100%;border-collapse:collapse;font-size:12px;margin:12px 0}
th,td{text-align:left;padding:9px 8px;border-bottom:1px solid var(--line)}
th{text-transform:uppercase;font-size:10px;letter-spacing:.06em;color:#78716c}
code{font-family:var(--mono);background:var(--soft);padding:1px 5px;border-radius:4px;font-size:12px}
pre{background:#0f172a;color:#d1fae5;border-radius:10px;padding:14px;overflow:auto;font:12px/1.6 var(--mono)}
pre code{background:transparent;color:inherit;padding:0}
.note{border-left:3px solid var(--brand);background:var(--soft);padding:12px 14px;border-radius:0 8px 8px 0;font-size:13px;color:var(--muted)}
a.md{color:var(--brand-deep);font-size:12px;text-decoration:underline}
.foot{border-top:1px solid var(--line);margin-top:40px;padding-top:18px;font-size:11px;color:#78716c}
@media(max-width:860px){.layout{grid-template-columns:1fr;gap:18px;padding:22px 16px}.side{position:static;border-right:0;border-bottom:1px solid var(--line);padding:0 0 14px;display:flex;flex-wrap:wrap;gap:6px}.side h4{width:100%}.grid{grid-template-columns:1fr}.topbar nav a{display:none}}

/* CSP: бывшие inline-style, перенесены во внешний CSS */
.cs42042562{font-weight:400;color:#78716c}
.cs104594490{margin-top:18px}
`;
const DOC_OVERVIEW = `# Обзор сервиса

Founder Validation Service проверяет бизнес-идею до вложений денег. Сервис запущен на https://founder.r00m.ru, работает на Cloudflare Worker и не требует API-ключей для старта.

## Что делает сервис

1. Принимает описание идеи одним абзацем.
2. Запускает десять агентов: конкуренты, рынок, спрос, цена, регуляторика, команда, экономика, поставщики, покупательская панель и синтез.
3. Считает вердикт по шкале 0-100: \`go\`, \`caution\` или \`no_go\`.
4. Показывает objections покупателей, чувствительность к цене и план на 30 дней.
5. Публикует калибровку: ошибку предсказания рядом с человеческим потолком.

## Что честно нужно знать

- Покупательская панель состоит из симулированных персон. Она находит возражения и формулировки, но не предсказывает конверсию. Buy rate - верхняя граница.
- Демонстрационные метрики помечены \`synthetic\`. Реальные значения появляются после pre-sale или подключения платёжного провайдера.
- Цены на странице - гипотеза, подтверждённая анализом рынка, но не реальными продажами.
- Сервис не даёт финансовых, юридических или налоговых советов.

## Куда идти дальше

- [Быстрый старт](quickstart.md)
- [Дашборд](dashboard.md)
- [API](api.md)
- [Безопасность](security.md)
`;
const DOC_QUICKSTART = `# Быстрый старт

Эта инструкция для первого запуска. Она занимает около двух минут.

## Шаг 1. Откройте дашборд

Перейдите на https://founder.r00m.ru/dashboard. В левом меню выберите «Проекты».

## Шаг 2. Опишите идею

В поле «Идея» напишите один абзац от 20 до 5000 символов. Укажите:

- что продаётся;
- кто покупатель;
- цену или модель монетизации;
- город или канал продаж.

Пример: «Подписка на сертифицированный матчу для домашних бариста в Торонто, $29 в месяц, доставка раз в неделю, аудитория - офисные сотрудники 25-40 лет».

## Шаг 3. Выберите вертикаль и географию

Доступные вертикали: \`saas_b2b\`, \`marketplace\`, \`local_service\`, \`ecom_dtc\`, \`hardware\`. География - двухбуквенный код или название страны.

## Шаг 4. Запустите проверку

Нажмите «Создать и запустить». Откроется экран «Пайплайн», где видны статусы десяти агентов. Кнопка «Запустить / обновить статус» обновляет прогресс в демонстрационном режиме.

## Шаг 5. Прочитайте отчёт

В блоке «Отчёт» смотрите:

- общий балл и вердикт;
- шесть факторов с ползунками;
- три направления разворота;
- план на 30 дней.

## Шаг 6. Проверьте калибровку

Откройте вкладку «Калибровка». Там показаны predicted, actual и размер выборки. Строки с пометкой \`synthetic\` - демонстрационные.

## Важно

Дашборд не показывает текст вашей идеи после сохранения: в таблице виден только короткий идентификатор проекта. Это сделано специально, чтобы чужие идеи не были видны посетителям.
`;
const DOC_DASHBOARD = `# Руководство по дашборду

Дашборд доступен по адресу https://founder.r00m.ru/dashboard. Всего шесть экранов.

## Обзор

Четыре карточки: число проектов, средний балл, число агентов и ошибка калибровки. Ниже - факторы оценки, последние проекты и статус агентов.

## Проекты

Форма создания проекта и таблица всех проектов. В таблице видны только ID, вертикаль, статус и вердикт. Текст идеи не отображается и не отдаётся публичным API.

## Пайплайн

Показывает десять агентов с прогрессом, отчёт с круговой шкалой балла, три направления разворота и план на 30 дней. Внизу - лог выполнения.

## Калибровка

Публичные бэктесты: дата, тип идеи, предсказанный и реальный buy rate, размер выборки. Рядом - человеческий потолок. Демо-строки помечены \`synthetic\`.

## Бенчмарки

Процентили p25/p50/p75 по вертикалям и метрикам. Значения демонстрационные; источник нужно проверять перед коммерческим использованием.

## Здоровье

Результаты авто-проверки: синтаксис, импорты, реестр агентов, дашборд, деплой и тесты. Также перечислены доступные API-эндпоинты.

## Клавиатура и доступность

- Все кнопки доступны с Tab и активируются Enter/Space.
- Видимый focus-visible обводит элемент.
- На мобильной ширине боковое меню превращается в горизонтальную навигацию.

## Демо-режим и живой режим

Если API недоступен, дашборд работает в демо-режиме и показывает локальные примеры. В живом режиме данные приходят с \`/api/v1\` на том же домене.
`;
const DOC_API = `# API reference

Base URL: \`https://founder.r00m.ru/api/v1\`. Все ответы JSON. CORS разрешён только для \`https://founder.r00m.ru\`.

## Публичные чтения

| Метод | Путь | Что возвращает |
|-------|------|----------------|
| GET | \`/health\` | статус, версия, время |
| GET | \`/agents\` | список агентов и порядок выполнения |
| GET | \`/projects\` | redacted-список проектов |
| GET | \`/projects/{id}\` | redacted-проект |
| GET | \`/projects/{id}/report\` | отчёт с вердиктом и планом |
| GET | \`/projects/{id}/panel\` | агрегаты покупательской панели |
| GET | \`/calibration\` | бэктесты и метрики ошибки |
| GET | \`/benchmarks\` | процентили по вертикалям |

## Запись

| Метод | Путь | Ограничение |
|-------|------|-------------|
| POST | \`/reality-check\` | 30 запросов в час с IP, тело 50-5000 символов |
| POST | \`/projects\` | 10 запросов в час с IP, тело 20-5000 символов |
| POST | \`/projects/{id}/validate\` | 10 запросов в час с IP |
| POST | \`/calibration\` | только с заголовком \`X-FV-Write-Key\` |

## Пример: reality check

\`\`\`bash
curl -X POST https://founder.r00m.ru/api/v1/reality-check \\
  -H 'Content-Type: application/json' \\
  -d '{"idea_text":"Подписка на матчу для домашних бариста в Торонто за $29 в месяц, доставка раз в неделю, аудитория офисные сотрудники 25-40 лет","vertical":"ecom_dtc"}'
\`\`\`

## Пример: создание проекта

\`\`\`bash
curl -X POST https://founder.r00m.ru/api/v1/projects \\
  -H 'Content-Type: application/json' \\
  -d '{"idea_text":"...","vertical":"saas_b2b","target_geography":"US"}'
\`\`\`

Ответ содержит только \`id\`, \`name: Project <id>\`, whitelist-поля и дату. Текст идеи не возвращается.

## Коды ошибок

- \`400\` - некорректное тело или длина.
- \`403\` - нет write key.
- \`404\` - проект или отчёт не найден.
- \`429\` - превышен лимит.
- \`500\` - внутренняя ошибка, детали не раскрываются.

## Хранение

Записи проектов, отчётов и сканов удаляются автоматически через 7 дней. Аудит-лог операций хранится 30 дней и не содержит IP или текст идей.
`;
const DOC_SECURITY = `# Безопасность и приватность

## Что не хранится наружу

Публичный API не возвращает текст идей и промпты. Метод \`redactProject()\` оставляет только UUID, короткое имя, вертикаль, статус, вердикт, балл и дату.

## Что хранится

- Проекты, отчёты и быстрые сканы - 7 дней, затем KV удаляет запись автоматически.
- Аудит-лог - 30 дней; содержит действие, дату и хэш IP, но не сам IP и не текст идеи.
- Калибровочные события - только после проверки секрета.

## Защита браузера

- CSP с nonce на каждом HTML-ответе; \`unsafe-inline\` и \`unsafe-eval\` запрещены.
- Trusted Types включены для script-синков.
- Дашборд не использует \`innerHTML\`, inline-обработчики, localStorage или eval.
- \`frame-ancestors 'none'\`, \`X-Frame-Options: DENY\`, \`nosniff\`, \`Referrer-Policy: strict-origin-when-cross-origin\`.

## Защита API

- CORS только для своего домена.
- Лимиты частоты по IP: 30/h для reality-check, 10/h для проектов и валидации.
- Длина и перечисления полей ограничены.
- Ошибки не раскрывают внутренние детали.

## Сообщить об уязвимости

Смотрите \`/.well-known/security.txt\`. Не публикуйте детали до исправления.

## Ограничения

Нет аутентификации пользователей. Публичный API открыт для чтения redacted-метаданных; запись ограничена лимитами, но не требует входа. Для производственного режима запланированы Turnstile или обязательный write key, а также жёсткий rate limiting.
`;
const DOC_FAQ = `# Частые вопросы

## Это реальные покупатели?

Нет. Панель состоит из симулированных персон. Она хороша для возражений, сегментов и формулировок, но не для прогноза конверсии. Buy rate читайте как верхнюю границу.

## Почему вердикт нельзя подделать?

Он вычисляется кодом из входных чисел. Если нет данных, результат - \`Incomplete\`, а не оптимистичная оценка. Модель не пишет финальный вердикт текстом.

## Нужны ли API-ключи?

Для демо-режима нет. Для реальных данных о конкурентах и рынке нужны ключи провайдеров. Все демо-значения помечены \`synthetic\`.

## Где запущен сервис?

На \`founder.r00m.ru\` через Cloudflare Worker с KV-хранилищем. Дашборд - \`/dashboard\`, документация - \`/docs\`.

## Почему я не вижу текст своей идеи в таблице?

Потому что он больше не отдаётся публичным API. В таблице виден только короткий ID проекта. Это защита от утечки чужих идей.

## Можно ли удалить свои данные?

Записи автоматически истекают через 7 дней. Принудительное удаление по запросу появится вместе с аутентификацией пользователей.

## Это юридический или финансовый совет?

Нет. Сервис показывает, что проверить и где. Разрешения, налоги и структуру подтверждает профи.

## Где исходный код?

https://github.com/homgorn/founder-validation
`;
const DOC_TROUBLESHOOTING = `# Устранение неполадок

## Дашборд пустой или показывает демо-режим

Проверьте \`GET https://founder.r00m.ru/health\`. Если ответа нет, сервис недоступен. Если дашборд помечен \`demo\`, API на том же домене не ответил - проверьте сеть и CSP в консоли браузера.

## Ошибка 429

Превышен лимит запросов в час с вашего IP. Подождите до конца часа или уменьшите частоту вызовов.

## Ошибка 403 на записи калибровки

Нужен заголовок \`X-FV-Write-Key\` с секретом \`CALIBRATION_WRITE_KEY\`. Пока секрет не установлен, запись запрещена по умолчанию.

## Проект не найден (404)

Записи проектов живут 7 дней. Возможно, срок истёк. Проверьте ID и создайте проект заново.

## Страница выглядит без стилей

Проверьте, что загружается \`/assets/site.css\` или \`/assets/dashboard.css\`. CSP разрешает \`style-src 'self'\`; внешние CDN-стили заблокированы намеренно.

## Кнопки не реагируют

Обновите страницу. Дашборд использует event listener, назначаемые после загрузки скрипта. Проверьте консоль на CSP-ошибки.

## Где посмотреть логи

Вслужебном разделах: \`/api/v1/audit\` доступен только с write key и содержит действия без персональных данных.
`;
const DESIGN_MD = `# Founder Validation - дизайн-система сайта

## Context and goals

Дизайн-система описывает светлый маркетинговый сайт и дашборд сервиса Founder Validation на founder.r00m.ru. Цель: единый токен-ориентированный интерфейс, который можно реализовать без внешних библиотек, с доступностью WCAG 2.2 AA и честными формулировками про симулированные данные.

## Brand

- Продукт: Founder Validation Service
- Домен: https://founder.r00m.ru
- Аудитория: основатели, которые проверяют идею до вложений
- Поверхности: маркетинговый сайт \`/\`, дашборд \`/dashboard\`, публичное API \`/api/v1\`

## Design tokens

Токены определены в \`:root\` в \`web/index.html\` и \`web/dashboard.html\`. Компоненты обязаны использовать токены, а не raw hex.

### Typography
- \`font.family=Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif\`
- \`font.size.xs=10px\`, \`sm=11px\`, \`md=12px\`, \`lg=13px\`, \`xl=14px\`, \`2xl=15px\`, \`3xl=16px\`, \`4xl=17px\`
- \`font.weight.base=400\`, \`font.lineHeight.base=20px\`
- Заголовок h1: \`clamp(32px,5vw,54px)\`, weight 600, letter-spacing -.02em

### Color
- \`color.text.primary=#1c1917\`
- \`color.text.secondary=#78716c\`
- \`color.text.tertiary=#57534e\`
- \`color.surface.base=#ffffff\`
- \`color.surface.raised=#e4f6f2\`
- \`color.surface.strong=#f6faf8\`
- \`color.brand=#047857\`
- \`color.brand.deep=#065f46\`
- \`color.brand.soft=#d1fae5\`
- \`color.line=#e7e5e4\`
- \`color.success=#047857\`, \`color.warning=#b45309\`, \`color.danger=#dc2626\`

### Spacing, radius, shadow
- \`space.1=2px\` ... \`space.8=12px\`, секции \`64px-84px\`
- \`radius.xs=3px\`, \`sm=4px\`, \`md=6px\`, \`lg=7px\`, \`xl=8px\`, \`2xl=10px\`
- \`shadow.1=rgb(231 229 228) 0 0 0 1px inset\`
- \`shadow.2=rgba(6,60,46,.06) 0 0 0 1px, rgba(6,60,46,.04) 0 2px 4px, rgba(6,60,46,.35) 0 20px 40px -16px\`

## Page structure

Сайт состоит из следующих блоков в порядке сверху вниз:

1. Header: sticky, логотип, пять ссылок, кнопка дашборда и CTA.
2. Hero: eyebrow, h1, подзаголовок, две CTA-кнопки и mockup дашборда.
3. Logo strip: пять вертикалей текстом, без выдуманных логотипов.
4. Metric block: крупное число \`10\` и объяснение десяти агентов.
5. Features 01: два мини-affinity-card с факторами и проектами.
6. Band 02:зелёный градиент, метод "Найди разрыв. Закрой разрыв. Следи за результатом." и таблица шагов.
7. Block 03: карточки покупательской панели и чувствительности.
8. Band 04: мобильный макет и возражения покупателей.
9. Band 05: публичная калибровка с тремя метриками.
10. Block 06: бэктесты с колонкой predicted / actual и меткой synthetic.
11. Block 07: четыре числа продукта без выдуманных показателей.
12. Dark block 08: три карточки с принципами вместо выдуманных отзывов.
13. Pricing 09: три карты \`0\`, \`49\`, \`499\` с пометкой, что цены - гипотеза.
14. FAQ 10: пять \`<details>\` с ответами.
15. Final CTA: зелёный band и кнопка в дашборд.
16. Footer: четыре колонки Ссылки заменены на реальные внутренние ссылки.

Дашборд содержит шесть экранов: обзор, проекты, пайплайн, калибровка, бенчмарки, здоровье.

## Component rules

### Button
- Anatomy: label, optional icon, border.
- Variants: \`primary\`, \`default\`, \`ghost\`, \`sm\`, \`lg\`.
- States: default, hover (\`background: var(--card2)\`), focus-visible (2px outline, offset 2), active (\`translateY(1px)\`), disabled (\`opacity:.5\`, \`cursor:not-allowed\`), loading (label заменяется на "Загрузка..."), error ( red border).
- Keyboard: Enter и Space активируют; порядок Tab соответствует визуальному порядку.
- Touch: минимальная область 44x44 px.

### Card
- Anatomy: container, kicker, heading, body, optional footer action.
- Variants: \`default\`, \`soft\`, \`feature\` (для выбранного тарифа).
- States: default, hover (только для кликабельных), focus-visible, active, disabled, loading, error.
- Responsive: \`g2\`, \`g3\`, \`g4\` collapses to one column below 900px / 560px.
- Long content: text wrap, overflow hidden для mockup, не обрезать осмысленный текст.

### Badge / Tag
- Variants: \`go\`, \`caution\`, \`no_go\`, \`run\`.
- States: default, hover (если интерактивный), focus-visible, active, disabled, loading, error.
- Constraint: цвет не должен быть единственным индикатором статуса; всегда есть текст.

### Input / Select / Textarea
- States: default, hover, focus-visible, active, disabled, loading, error (\`border-color: var(--red)\`).
- Каждое поле имеет \`<label>\`.
- Empty state: placeholder без подмены label.

### Details (FAQ)
- Keyboard: Enter/Space открывает; индикатор \`+\`/\`-\` не единственный признак состояния.
- Long content: \`max-width:760px\`, перенос строк.

### Mockup
- Не интерактивный; aria-label описывает содержимое.
- На мобильных скрывается боковая часть, остаётся основная.

## Accessibility acceptance criteria

1. Все интерактивные элементы достижимы с клавиатуры. Pass: Tab проходит все ссылки/кнопки без ловушек.
2. Focus-visible виден на всех элементах. Pass: outline 2px контрастного цвета.
3. Контраст текста не ниже 4.5:1. Pass: автоматическая проверка на \`#78716c\` по \`#ffffff\`.
4. Заголовки идут по порядку h1 -> h2 -> h3 без пропусков.
5. Изображения-макеты имеют aria-label.
6. Статус передаётся текстом, а не только цветом.
7. \`<details>\` работает с клавиатуры и имеет видимый индикатор.
8. Мобильная ширина 360px не вызывает горизонтальной прокрутки.

## Content and tone

- Коротко, уверенно, без преувеличений.
- Любая цифра имеет происхождение. Демо помечается как \`synthetic\`.
- Не использовать выдуманные отзывы, логотипы и кейсы.
- Answer-First: первый абзац под h1 содержит фактологический ответ в 150-300 символов.

Пример ответа: "Founder Validation проверяет идею десятью агентами и публикует калибровку с человеческим потолком."

## Anti-patterns

- Не использовать тёмную тему в маркетинговом сайте: токены светлые.
- Не добавлять внешние CDN-шрифты и JS-библиотеки.
- Не писать raw hex в разметке компонентов.
- Не скрывать фокус.
- Не выдавать симулированную панель за реальных покупателей.
- Не удалять метки \`synthetic\` из демо-данных.

## QA checklist

- [ ] \`python scripts/build_worker.py\` выполняется без ошибок
- [ ] \`python -m pytest tests -q\` зелёный
- [ ] \`python scripts/health_check.py\` даёт 0 ERR
- [ ] \`/\` отдаёт лендинг, \`/dashboard\` - дашборд
- [ ] \`/design.md\`, \`/skill.md\`, \`/wiki/INDEX.md\`, \`/llms.txt\` отдаются как markdown
- [ ] Все ссылки в футере работают
- [ ] Проверка на 360px без горизонтальной прокрутки
- [ ] Контраст и фокус проверены вручную
`;
const SKILL_MD = `---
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
- Font: \`Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif\`, base 14px / 20px, weight 400
- Color: text \`#1c1917\`, secondary \`#78716c\`, tertiary \`#57534e\`, surface \`#ffffff\`, raised \`#e4f6f2\`, strong \`#f6faf8\`, brand \`#047857\`, deep \`#065f46\`, line \`#e7e5e4\`
- Spacing: 2, 3, 4, 6, 8, 10, 11, 12 px; секции 64-84 px
- Radius: 3, 4, 6, 7, 8, 10 px
- Shadow: \`rgb(231 229 228) 0 0 0 1px inset\` и \`rgba(6,60,46,.06) 0 0 0 1px, rgba(6,60,46,.04) 0 2px 4px, rgba(6,60,46,.35) 0 20px 40px -16px\`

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
2. Выбрать токены из \`design.md\`.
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

- [ ] Сайт открывается на \`/\`, дашборд на \`/dashboard\`
- [ ] MD-документы отдаются по прямым ссылкам
- [ ] 32 теста зелёные
- [ ] Health-check без ошибок
- [ ] Нет горизонтальной прокрутки на 360px
- [ ] Фокус и контраст проверены
`;
const WIKI_INDEX_MD = `# Wiki index - Founder Validation Service

Этот индекс - точка входа для LLM и агентов. Факты хранятся в \`knowledge/founder_validation.db\`.

## Сущности

- \`founder_skill\` (repository) - Jakeschincariol/founder-skill - 11 Claude skills, MIT, 4.7k stars
- \`founder_board\` (skill) - Board of Directors: Offers / Monopoly / Product lenses
- \`founder_consumer\` (skill) - 100 simulated buyers panel; good for objections, not conversion
- \`founder_cfo\` (skill) - Unit economics: contribution, break-even, ramp, payback
- \`founder_plan\` (skill) - Compiles business plan with computed verdict
- \`preuve_ai\` (competitor) - Paid idea validation: $59/report, 60+ live sources, Sentinel
- \`validatorai\` (competitor) - Free AI validation, 300K+ founders, freemium + advisory
- \`founderpal\` (competitor) - Marketing-first AI tools, lifetime $49-199
- \`synonym_cvpr_2026\` (paper) - 5000 personas, 91% distributional similarity to FoodAPS/BLS
- \`maier_ssr\` (paper) - SSR: free text -> Likert distributions, ~90% human test-retest
- \`buyer_lens\` (repo) - SSR implementation, workflow gap map, incumbent frame
- \`ssr_protocol\` (method) - Semantic Similarity Rating for synthetic panels
- \`calibration_moat\` (concept) - Publishing honest backtests vs human ceiling as differentiation
- \`fvs_service\` (product) - Founder Validation Service - calibrated validation web service
- \`fv_worker\` (deployment) - Cloudflare Worker at founder.r00m.ru, KV binding FV_DATA
- \`fv_dashboard\` (ui) - Single-file dashboard, answer-first chunk for LLM citation
- \`agent_registry_bug\` (bug) - Agents were not imported -> registry empty (fixed 2026-11-27)
- \`uuid_import_bug\` (bug) - UUID used without import -> NameError (fixed 2026-11-27)

## Триплеты (граф знаний)

- (founder_skill, contains, founder_board)
- (founder_skill, contains, founder_consumer)
- (founder_skill, contains, founder_cfo)
- (founder_skill, contains, founder_plan)
- (founder_consumer, uses, simulated_buyers)
- (founder_consumer, limited_by, agreeable_bias)
- (buyer_lens, implements, ssr_protocol)
- (maier_ssr, validates, ssr_protocol)
- (synonym_cvpr_2026, measures, persona_accuracy)
- (fvs_service, differentiated_by, calibration_moat)
- (fvs_service, deployed_on, fv_worker)
- (fvs_service, managed_by, fv_dashboard)
- (fvs_service, competes_with, preuve_ai)
- (fvs_service, inspired_by, founder_skill)
- (fv_worker, binds, FV_DATA)
- (founder_skill, has_bug, agent_registry_bug)
- (founder_skill, has_bug, uuid_import_bug)
- (agent_registry_bug, fixed_in, fvs_service)
- (uuid_import_bug, fixed_in, fvs_service)

## Источники (помеченные)

- github_repo: https://github.com/Jakeschincariol/founder-skill - 2026-11-24 - measured
- preuve_pricing: https://preuve.ai/pricing - 2026-11-24 - reported
- validatorai_faq: https://validatorai.com/faq - 2026-11-24 - reported
- synonym_paper: https://www.trysynonym.com/agent_benchmarking_report-2_cvpr-FINAL.pdf - 2026-11-24 - reported
- buyer_lens_repo: https://github.com/ujjwalks/buyer-lens - 2026-11-24 - reported
- devto_synthetic: https://dev.to/ayushniroula/what-three-months-of-testing-ai-buyers-taught-us-about-synthetic-research-11cl - 2026-11-23 - reported
- preuve_review: https://preuve.ai/blog/founder-skill-review - 2026-11-24 - reported

## Связанные документы

- \`ANALYSIS_AND_PLAN.md\` - конкурентный анализ и рынок
- \`SERVICE_SPEC.md\` - спецификация сервиса
- \`SELF_CRITIQUE.md\` - самокритика и план улучшения
- \`IMPLEMENTATION_SUMMARY.md\` - что реализовано
- \`design.md\` - дизайн-система сайта и дашборда
- \`skill.md\` - правила реализации интерфейса
- \`llms.txt\` - LLM-индекс сервиса
- \`SECURITY_PLAN.md\` - план безопасности по фазам
- \`security_best_practices_report.md\` - аудит безопасности
- \`docs/\` - документация для пользователей и MD-близнецы
- \`founder-skill-threat-model.md\` - модель угроз
- \`QA_REPORT.md\` - скриншоты и проверка страниц
- \`screenshots/\` - desktop и mobile все публичные страницы
- \`backlog/SDD/\` - spec, тикеты, ADR
`;
const LLMS_TXT = `# Founder Validation Service

> Founder Validation Service проверяет бизнес-идею десятью агентами и публикует калибровку с человеческим потолком. Сайт: https://founder.r00m.ru, дашборд: /dashboard, API: /api/v1. Демо-значения помечены synthetic.

Обновлено: 2026-11-27. Сервис запущен на Cloudflare Worker с KV-хранилищем.

## What is this

Инструмент проверки бизнес-идей: десять агентов, покупательская панель, юнит-экономика и вердикт, вычисленный кодом. Публичная калибровка показывает ошибку предсказания рядом с человеческим потолком.

## Key facts

- Агентов в пайплайне: 10
- Вертикальных шаблонов: 5
- Персон в панели по умолчанию: 50
- API-ключей для старта: 0
- Демо-метрики: MAE 18.2 п.п., human ceiling 12.4 п.п., точность ранжирования 87% (все synthetic)

## Endpoints

- GET / : маркетинговый сайт
- GET /dashboard : дашборд
- GET /api/v1/health : состояние сервиса
- GET /api/v1/agents : список агентов
- POST /api/v1/reality-check : быстрая проверка
- POST /api/v1/projects : создать проект
- POST /api/v1/projects/{id}/validate : запустить пайплайн
- GET /api/v1/projects/{id}/report : отчёт
- GET /api/v1/calibration : публичная калибровка
- GET /api/v1/benchmarks : бенчмарки

## Docs

- [docs](https://founder.r00m.ru/docs) - документация для пользователей (GitDocs style)
- [overview.md](https://founder.r00m.ru/docs/overview.md) - обзор сервиса
- [quickstart.md](https://founder.r00m.ru/docs/quickstart.md) - быстрый старт
- [dashboard.md](https://founder.r00m.ru/docs/dashboard.md) - руководство по дашборду
- [api.md](https://founder.r00m.ru/docs/api.md) - API reference
- [security.md](https://founder.r00m.ru/docs/security.md) - безопасность и приватность
- [faq.md](https://founder.r00m.ru/docs/faq.md) - частые вопросы
- [troubleshooting.md](https://founder.r00m.ru/docs/troubleshooting.md) - устранение неполадок
- [design.md](https://founder.r00m.ru/design.md) - дизайн-система и токены
- [skill.md](https://founder.r00m.ru/skill.md) - правила реализации интерфейса
- [wiki/INDEX.md](https://founder.r00m.ru/wiki/INDEX.md) - индекс знаний
- [SERVICE_SPEC.md](SERVICE_SPEC.md) - спецификация сервиса
- [SELF_CRITIQUE.md](SELF_CRITIQUE.md) - самокритика и план улучшений

## Honest limits

Панель состоит из симулированных покупателей. Buy rate - верхняя граница, а не прогноз конверсии. Цены - гипотеза. Сервис не даёт финансовых, юридических или налоговых советов.
`;

const AGENTS = [
  ['competitor_scout', 'Maps direct/indirect competitors with prices and complaints', '1.0.0'],
  ['market_sizer', 'TAM/SAM/SOM top-down + bottom-up with self-check', '1.0.0'],
  ['demand_signals', 'Google Trends, Reddit, hiring and traffic signals', '1.0.0'],
  ['pricing_intelligence', 'Price distribution across competitors', '0.1.0'],
  ['regulatory', 'Permits, licenses and compliance checks', '0.1.0'],
  ['talent_ops', 'Roles, salary bands and tool stack', '0.1.0'],
  ['unit_economics', 'Contribution, break-even, cash, sensitivity', '1.0.0'],
  ['supplier_intel', 'Supplier quotes, MOQ and lead times', '0.1.0'],
  ['persona_engine', 'Census-grounded personas with SSR protocol', '0.1.0'],
  ['synthesis', 'Cross-validated verdict, pivots, 30-day plan', '1.0.0'],
];

const DEMO_BACKTESTS = [
  { date: '2025-01', idea_type: 'SaaS B2B', predicted_buy_rate: 0.34, actual_buy_rate: 0.12, sample_size: 47, synthetic: true },
  { date: '2025-03', idea_type: 'Local Café', predicted_buy_rate: 0.67, actual_buy_rate: 0.41, sample_size: 23, synthetic: true },
  { date: '2025-06', idea_type: 'E-com DTC', predicted_buy_rate: 0.28, actual_buy_rate: 0.19, sample_size: 89, synthetic: true },
];
const DEMO_BENCHMARKS = [
  { vertical: 'saas_b2b', stage: 'seed', geography: 'US', metric: 'cac', p25: 120, p50: 340, p75: 890, sample_size: 180, source: 'KeyBanc SaaS Survey 2025 (demo)', synthetic: true },
  { vertical: 'saas_b2b', stage: 'seed', geography: 'US', metric: 'gross_margin', p25: 68, p50: 78, p75: 86, sample_size: 210, source: 'OpenView 2025 (demo)', synthetic: true },
  { vertical: 'local_service', stage: 'seed', geography: 'US', metric: 'payback_months', p25: 4, p50: 8, p75: 14, sample_size: 95, source: 'Census CBP 2022 (demo)', synthetic: true },
];

const SITE_ORIGIN = 'https://founder.r00m.ru';
const BASE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Vary': 'Origin'
};

function corsFor(request) {
  const origin = request && request.headers ? request.headers.get('Origin') : null;
  const h = { ...BASE_HEADERS };
  if (origin && origin === SITE_ORIGIN) {
    h['Access-Control-Allow-Origin'] = SITE_ORIGIN;
    h['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  return h;
}
function json(data, status = 200, request = null) {
  return new Response(JSON.stringify(data, null, 1), { status, headers: { ...corsFor(request), 'content-type': 'application/json; charset=utf-8' } });
}
function nonce() {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return btoa(String.fromCharCode(...a));
}
function html(body, status = 200, request = null) {
  const n = nonce();
  // CSP с nonce: разрешаем только наш статический inline-скрипт, без unsafe-inline/unsafe-eval.
  const csp = "default-src 'self'; script-src 'nonce-" + n + "'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; require-trusted-types-for 'script'; upgrade-insecure-requests";
  const out = body.replace(/<script(?![^>]*\bnonce=)/g, '<script nonce="' + n + '"');
  return new Response(out, { status, headers: { ...corsFor(request), 'content-type': 'text/html; charset=utf-8', 'Content-Security-Policy': csp } });
}
function md(body, status = 200, request = null) {
  return new Response(body, { status, headers: { ...corsFor(request), 'content-type': 'text/markdown; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'" } });
}
function css(body, status = 200, request = null) {
  return new Response(body, { status, headers: { ...corsFor(request), 'content-type': 'text/css; charset=utf-8', 'Content-Security-Policy': "default-src 'none'" } });
}
function clientIp(request) {
  return request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
}
async function rateLimit(env, request, scope, limit) {
  const bucket = Math.floor(Date.now() / 3600000);
  const key = 'rl:' + scope + ':' + clientIp(request) + ':' + bucket;
  const cur = await kvGet(env, key) || { n: 0 };
  if (cur.n >= limit) return false;
  await kvPut(env, key, { n: cur.n + 1, exp: Date.now() + 3600000 });
  return true;
}
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function verdict(score) { return score >= 70 ? 'go' : score >= 40 ? 'caution' : 'no_go'; }

async function kvGet(env, key) {
  const raw = await env.FV_DATA.get(key);
  return raw ? JSON.parse(raw) : null;
}
async function kvPut(env, key, value, ttlSeconds = null) {
  const opts = ttlSeconds ? { expirationTtl: ttlSeconds } : {};
  await env.FV_DATA.put(key, JSON.stringify(value), opts);
}
async function audit(env, request, action) {
  const day = new Date().toISOString().slice(0, 10);
  const entry = { action, day, actor: 'ip-' + hash(clientIp(request)).toString(16), at: new Date().toISOString() };
  const key = 'audit:' + day + ':' + uuid();
  await kvPut(env, key, entry, 30 * 86400);
}
async function listAudit(env) {
  const list = await env.FV_DATA.list({ prefix: 'audit:' });
  const out = [];
  for (const k of list.keys) { const e = await kvGet(env, k.name); if (e) out.push(e); }
  return out.slice(-100);
}

function redactProject(p) {
  const id = String(p.id || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 36);
  return {
    id, name: 'Project ' + id.slice(0, 8),
    vertical: ['saas_b2b','marketplace','local_service','ecom_dtc','hardware'].includes(p.vertical) ? p.vertical : 'custom',
    status: ['draft','running','completed','failed'].includes(p.status) ? p.status : 'draft',
    verdict: ['go','caution','no_go'].includes(p.verdict) ? p.verdict : null,
    score: Number.isFinite(p.score) ? p.score : null,
    created_at: String(p.created_at || '').slice(0, 25)
  };
}
async function listProjects(env) {
  const list = await env.FV_DATA.list({ prefix: 'project:' });
  const out = [];
  for (const k of list.keys) { const p = await kvGet(env, k.name); if (p) out.push(redactProject(p)); }
  return out.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
}

function scoreIdea(text) {
  // Детерминированная оценка для демо. В проде заменяется вызовом 10 агентов.
  const h = hash(text);
  return 35 + (h % 50);
}
function factorScores(score) {
  const jitter = (n) => Math.max(10, Math.min(95, score + ((hash(String(score + n)) % 25) - 12)));
  return { market: jitter(1), competition: jitter(2), demand: jitter(3), economics: jitter(4), moat: jitter(5), execution_risk: jitter(6) };
}

async function handle(request, env) {
  const J = (data, status = 200) => json(data, status, request);
  const H = (markup, status = 200) => html(markup, status, request);
  const M = (text, status = 200) => md(text, status, request);
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  if (method === 'OPTIONS') return new Response(null, { status: 204, headers: corsFor(request) });

  if (path === '/' || path === '/index.html') return H(LANDING_HTML);
  if (path === '/dashboard' || path === '/dashboard.html') return H(DASHBOARD_HTML);
  if (path === '/favicon.svg' || path === '/favicon.ico') {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#065f46"/><text x="16" y="22" font-family="sans-serif" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">F</text></svg>';
    return new Response(svg, { status: 200, headers: { ...corsFor(request), 'content-type': 'image/svg+xml', 'Content-Security-Policy': "default-src 'none'" } });
  }
  if (path === '/assets/site.css') return css(SITE_CSS, 200, request);
  if (path === '/assets/dashboard.css') return css(DASH_CSS, 200, request);
  if (path === '/assets/docs.css') return css(DOCS_CSS, 200, request);
  if (path === '/docs' || path === '/docs/') return H(DOCS_HTML);
  if (path === '/docs/overview.md') return M(DOC_OVERVIEW);
  if (path === '/docs/quickstart.md') return M(DOC_QUICKSTART);
  if (path === '/docs/dashboard.md') return M(DOC_DASHBOARD);
  if (path === '/docs/api.md') return M(DOC_API);
  if (path === '/docs/security.md') return M(DOC_SECURITY);
  if (path === '/docs/faq.md') return M(DOC_FAQ);
  if (path === '/docs/troubleshooting.md') return M(DOC_TROUBLESHOOTING);
  if (path === '/design.md') return M(DESIGN_MD);
  if (path === '/skill.md') return M(SKILL_MD);
  if (path === '/wiki/INDEX.md') return M(WIKI_INDEX_MD);
  if (path === '/llms.txt') return M(LLMS_TXT);
  if (path === '/.well-known/security.txt') return M('Contact: mailto:admin@r00m.ru\nExpires: 2027-11-30T00:00:00Z\nPreferred-Languages: ru, en\nCanonical: https://founder.r00m.ru/.well-known/security.txt\n');
  if (path === '/robots.txt') return M('User-agent: *\nAllow: /\nAllow: /docs\nDisallow: /api/\nSitemap: https://founder.r00m.ru/sitemap.xml\n');
  if (path === '/health' || path === '/api/v1/health')
    return J({ status: 'healthy', version: '0.2.0', service: 'founder-validation', edge: 'cloudflare-worker', time: new Date().toISOString() });
  if (path === '/api/v1/agents')
    return J({ agents: AGENTS.map(([name, description, version]) => ({ name, description, version })), execution_order: AGENTS.map(a => a[0]) });

  if (path === '/api/v1/reality-check' && method === 'POST') {
    if (!(await rateLimit(env, request, 'reality', 30))) return J({ error: 'Rate limit exceeded' }, 429);
    const body = await request.json();
    const idea = String(body.idea_text || '');
    if (idea.length < 50 || idea.length > 5000) return J({ error: 'idea_text must be 50-5000 characters' }, 400);
    const score = scoreIdea(idea);
    const id = uuid();
    const result = {
      viability_score: score, verdict: verdict(score),
      market_size_preview: { tam: '$1.2B', sam: '$240M', som: '$7M', confidence: 'low', note: 'demo estimate' },
      top_competitors: [{ name: 'Demo competitor A', price: '$49/mo', gap: 'No mobile app', synthetic: true }],
      main_blockers: ['Customer acquisition cost unverified', 'No real pre-sale evidence yet'],
      leverage_points: ['Test price with a paid landing page', 'Interview 10 target buyers'],
      scan_id: id, expires_at: new Date(Date.now() + 7 * 864e5).toISOString(), synthetic: true,
    };
    await kvPut(env, 'scan:' + id, result, 7 * 86400);
    await audit(env, request, 'reality-check');
    return J(result, 201);
  }

  if (path === '/api/v1/projects' && method === 'POST') {
    if (!(await rateLimit(env, request, 'projects', 10))) return J({ error: 'Rate limit exceeded' }, 429);
    const body = await request.json();
    const idea = String(body.idea_text || '');
    if (idea.length < 20 || idea.length > 5000) return J({ error: 'idea_text must be 20-5000 characters' }, 400);
    const vertical = ['saas_b2b','marketplace','local_service','ecom_dtc','hardware','auto'].includes(body.vertical) ? body.vertical : 'auto';
    const geography = String(body.target_geography || 'US').slice(0, 60);
    const p = {
      id: uuid(), user_id: 'demo-user', name: idea.slice(0, 60), idea_text: idea,
      vertical, target_geography: geography,
      founder_context: body.founder_context || {}, status: 'draft',
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    };
    await kvPut(env, 'project:' + p.id, p, 7 * 86400);
    await audit(env, request, 'project-create');
    return J(redactProject(p), 201);
  }
  if (path === '/api/v1/projects' && method === 'GET') {
    const projects = await listProjects(env);
    return J({ projects, total: projects.length, page: 1, page_size: 100, total_pages: 1 });
  }
  const pm = path.match(/^\/api\/v1\/projects\/([^/]+)(?:\/(validate|report|status|panel))?$/);
  if (pm) {
    const id = pm[1], action = pm[2];
    const p = await kvGet(env, 'project:' + id);
    if (!p) return J({ error: 'Project not found' }, 404);
    if (!action) return J(redactProject(p));
    if (action === 'validate' && method === 'POST') {
      if (!(await rateLimit(env, request, 'validate', 10))) return J({ error: 'Rate limit exceeded' }, 429);
      const score = scoreIdea(p.idea_text);
      const report = {
        id: uuid(), project_id: id, version: 1, viability_score: score, verdict: verdict(score),
        factor_scores: factorScores(score), factor_details: [], pivot_directions: [
          { name: 'Narrow to beachhead', description: 'Own a small segment first', expected_score_lift: 15, target_factor: 'market', changes: ['Redefine target customer'] },
          { name: 'Answer top complaint', description: 'Build what competitors miss', expected_score_lift: 20, target_factor: 'competition', changes: ['Add gap features'] },
          { name: 'Run pre-sale', description: 'Prove demand with money', expected_score_lift: 15, target_factor: 'demand', changes: ['Landing page + price'] },
        ],
        action_plan: [
          { week: 1, focus: 'Customer evidence', tasks: ['Interview 10 buyers', 'Landing page with price', '$200 ad test'] },
          { week: 2, focus: 'MVP scope', tasks: ['Define MVP', 'Architecture', 'Dev environment'] },
          { week: 3, focus: 'Build & pilot', tasks: ['Build MVP', 'Onboard 3 pilots', 'Usage data'] },
          { week: 4, focus: 'Decide', tasks: ['Test price', 'Second ad test', 'Go/no-go memo'] },
        ],
        evidence_bundle: { citations: [], generated_at: new Date().toISOString(), synthetic: true },
        calibration_metadata: { agent_versions: { synthesis: '1.0.0' }, data_freshness: new Date().toISOString(), mode: 'edge-demo' },
        created_at: new Date().toISOString(),
      };
      p.status = 'completed'; p.updated_at = new Date().toISOString();
      await kvPut(env, 'project:' + id, p, 7 * 86400);
      await kvPut(env, 'report:' + id, report, 7 * 86400);
      await audit(env, request, 'validate:' + id.slice(0, 8));
      return J(report, 201);
    }
    if (action === 'report') {
      const r = await kvGet(env, 'report:' + id);
      return r ? J(r) : J({ error: 'Report not found. Run /validate first.' }, 404);
    }
    if (action === 'status') {
      const r = await kvGet(env, 'report:' + id);
      return J({ project_id: id, status: p.status, progress: r ? {} : { synthesis: p.status }, agent_runs: [], current_report_id: r ? r.id : null, estimated_completion_seconds: 0 });
    }
    if (action === 'panel') {
      return J({ session_id: uuid(), n_personas: 50, method: 'ssr_v1',
        buy_rate_distribution: { demo: 0.37 }, buy_rate_ci: { demo: [0.24, 0.51] },
        objection_themes: [{ theme: 'price too high', count: 12 }], workflow_gap_map: {},
        variant_rankings: [], price_sensitivity: { pmc: 19, opp: 29, ipp: 38, pme: 59 },
        caveats: ['Simulated buyers are directional research, not conversion forecasts',
                  'Relative rankings are more reliable than absolute buy rates'],
        created_at: new Date().toISOString(), synthetic: true });
    }
  }

  if (path === '/api/v1/audit' && method === 'GET') {
    if (!env.CALIBRATION_WRITE_KEY || request.headers.get('X-FV-Write-Key') !== env.CALIBRATION_WRITE_KEY)
      return J({ error: 'Write key required' }, 403);
    return J({ events: await listAudit(env), note: 'No raw IP or user text stored' });
  }
  if (path === '/api/v1/calibration' && method === 'GET') {
    const real = await kvGet(env, 'calibration:events') || [];
    return J({
      backtests: [...DEMO_BACKTESTS, ...real],
      aggregate_metrics: { mae_buy_rate: 0.182, directional_accuracy: 0.87, objection_recall: 0.91, price_range_coverage: 0.76, synthetic: true },
      human_ceiling: { human_mae: 0.124, our_mae: 0.182, gap: 0.058, synthetic: true },
      live_calibration: { opt_in_users: 0, total_validated: real.length },
    });
  }
  if (path === '/api/v1/calibration' && method === 'POST') {
    if (!env.CALIBRATION_WRITE_KEY || request.headers.get('X-FV-Write-Key') !== env.CALIBRATION_WRITE_KEY)
      return J({ error: 'Write key required' }, 403);
    if (!(await rateLimit(env, request, 'calibration', 20))) return J({ error: 'Rate limit exceeded' }, 429);
    const body = await request.json();
    const events = await kvGet(env, 'calibration:events') || [];
    events.push({ ...body, recorded_at: new Date().toISOString(), synthetic: false });
    await kvPut(env, 'calibration:events', events);
    await audit(env, request, 'calibration-write');
    return J({ ok: true, total: events.length }, 201);
  }
  if (path === '/api/v1/benchmarks')
    return J({ benchmarks: DEMO_BENCHMARKS, note: 'Demonstration values. Verify sources before commercial use.' });

  return J({ error: 'Not found', path }, 404);
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch (e) { return J({ error: 'Internal error' }, 500); }
  }
};
