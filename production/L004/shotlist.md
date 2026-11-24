---
type: video
status: production
tags: [l004, shotlist, animatic, stickman-noir]
created: 2026-11-24
updated: 2026-11-24
sources: [2026-11-24-l004-intel-research.md, 2026-11-24-toples-delivery-study.md, logically-answered-DODTTHzUp1U]
---

# L004 — раскадровка (шотлист) всего ролика

Собрано 2026-11-24 по `script.md` (текст дословно — через `narration.txt`, здесь только картинка), финальному голосу Fish
(`out/lines_fish.json`, 10:51, **шкала заморожена**: тишина не вставляется, титры глав стоят в паузах 1.0 с), правилам
[[stickman-noir]] (разд. 4–7), [[staging-and-camera]], грамматике камеры L001–L003 и **новым правилам динамики** Рауана по разбору
Топлеса (`raw/research/2026-11-24-toples-delivery-study.md`, разд. 6–7). Основа — ролик Logically Answered DODTTHzUp1U
(`competitor/shot_for_shot.md`): номера его планов с той же информацией — колонка «к#»; рисунок и ракурс свои; где у нас глав у него
нет (Nvidia 2005, OpenAI, Тан, господоля, 2026) — свой рисунок, «к#» пусто.
Генератор — `animatic/make_shotlist.py`; старт и длительность — `animatic/make_timing.mjs` + `make_shotlist.py --sync`.

**Реальные люди — драматизация** (в описании ролика). Цитаты Трампа и Маска читает рассказчик: Трамп и Маск в кадре **немые**
(Трамп — за столом с телефоном и пост Truth Social; Маск — аватар на экране звонка Tesla). Атрибуция в кадре: NYT (Nvidia 2005),
Reuters (OpenAI), WSJ (Apple 2026), «per a former Intel engineer» (bug reporter), иск — «allegations · not proven».

## Итоги

| | Значение | Цель | |
|---|---|---|---|
| Планов | **322** | ≥ 262 | ✅ |
| Длина | **10:53.5** (653.5 с): голос Fish 651.1 с (шкала заморожена) + хвост | — | |
| Склеек в минуту (по шотлисту) | **29.5** | ≥ 24 (L003 — 23.0) | ✅ |
| Средний план / медиана | **2.03 с** / 1.92 с | ≤ 2.6 с | ✅ |
| Планов > 6 с · > 5 с · < 0.8 с | 0 · 0 · 7 | > 6 с — 0 | ✅ |
| Первые 30 с | 15 планов (28 склеек/мин) | выше хука конкурента | |
| Шаблоны | T-number 31, T-chart 20, T-year 13, T-split 13, T-doc 13, T-title 10, T-card 8, T-map 5, T-scale 4, T-phone 2, T-xpost 2, T-board 1 | | |
| 3D | 7 | | |
| Локаций (плейтов) | 21 | | |
| Камера | рывков в 258 планах (80 %), статично 31 (10 %); ударов по словам 146 | | |
| Событий на слове | 312 (28.6/мин) + удары 146 (42.1/мин вместе) | | |
| Штамп «NO, THANKS» / график INTC | 16 планов / 11 планов | сквозные | |
| BUT-акцентов | 11 | каждая глава | |
| Планов кадр-в-кадр с конкурентом (к#) | 123 из 322 | | |

| Глава | Старт | Планов | с | пл/мин | средний, с | макс, с | карточек |
|---|---|---|---|---|---|---|---|
| 0. Hook | 0:00.0 | 30 | 55.6 | 32.4 | 1.85 | 3.4 | 0 |
| 1. The King | 0:55.6 | 26 | 50.2 | 31.1 | 1.93 | 3.4 | 0 |
| 2. Miss #1: The iPhone | 1:45.8 | 27 | 54.1 | 29.9 | 2.00 | 3.5 | 1 |
| 3. Miss #2: Nvidia | 2:39.9 | 42 | 89.3 | 28.2 | 2.13 | 4.0 | 0 |
| 4. Miss #3: The Factory That Couldn't | 4:09.3 | 26 | 57.6 | 27.1 | 2.21 | 3.6 | 1 |
| 5. Miss #4: Apple Walks Out | 5:06.8 | 26 | 49.7 | 31.4 | 1.91 | 3.3 | 1 |
| 6. The Savior | 5:56.6 | 41 | 80.9 | 30.4 | 1.97 | 3.5 | 1 |
| 7. New Boss, New Owners | 7:17.4 | 27 | 60.5 | 26.8 | 2.24 | 3.6 | 1 |
| 8. The Rocket | 8:17.9 | 26 | 48.2 | 32.4 | 1.85 | 3.0 | 1 |
| 9. The Crash | 9:06.1 | 27 | 58.6 | 27.6 | 2.17 | 3.7 | 0 |
| 10. Ending | 10:04.7 | 24 | 48.8 | 29.5 | 2.03 | 4.2 | 2 |

**Обозначения** — как в L001–L003: крупность / шаблон / 3D; в колонке «событие» часть «на «слово» — действие» встаёт ровно на
это слово; текст в «КАПСЕ» — вещь в кадре (табличка, штамп, мел), остаётся до конца плана; «подпись «…»» — подпись места/даты
или имени в нижней трети; «(лицо: key)» — выражение героя, только ключи EMO (`film/tools/charsheet.mjs`). Камера: «наезд → стоп →
рывок на «слово»», «панорама/проезд/отъезд → стоп → рывок», «+ удары ×N» — перекадровка на N ударных словах; «статично (стоп)» —
карточки, титры, календарь; **«BUT-акцент»** — резкий наезд-рывок на входе в план (переход «zoom» со смазом) на «But…»/мостике
в конце главы, метка для звука (стинг). Колонки «герои» (кто в кадре; T- — немые аватары), «титр» (что крупно на экране),
«к#» (его планы с той же информацией).

## Локации

| id | Плейт (готов, `film/staging/plates/plates.json`) | Главы | Что сюда сведено |
|---|---|---|---|
| L01-intel71 | новый `bg_intel71` | 1, 6 | лаборатория 1971: 4004, «мозг» на ногте, доска DESIGN; чип 486 |
| L02-pcstore | новый `bg_pcstore` | 0, 1, 2, 3, 9 | магазин ПК: Wintel, Intel Inside, AMD «the other one», джингл, телефоны-клоны; 2026 — полупустой, ценник $$$ |
| L03-intel-ceo | новый `bg_intel_ceo` | 0, 1, 2, 3, 5, 6, 7, 10 | кабинет CEO Intel: Отеллини 2006 (штамп NO, THANKS), Свон 2017, Гелсингер 2021, Тан 2025; корона, рамки отказов, счёт «THE BILL» |
| L04-apple-office | L003 `bg_apple11` | 0, 2, 4, 5, 10 | Джобс у телефона 2006, прототип, Кук с биноклем, инженер Apple с банкой-жуком |
| L05-kitchen | L003 `bg_kitchen` | 0, 2, 3, 5, 7, 8, 9, 10 | зритель: график в телефоне, −$400 до ужина, пицца/батарейка, Bitcoin за $1, копилка $1000 → $4000 → < $400, дядя Сэм в свободной комнате |
| L06-intel-board | L003 `bg_intel` | 0, 3, 6, 7, 10 | совет 2005 «Too expensive», папка NVIDIA; клиентка и продавец Foundry; доска «WILL THIS MAKE US MONEY RIGHT NOW?» |
| L07-siggraph | L001 `bg_event_hall` | 3, 5 | SIGGRAPH 2008, Larrabee; пустой зал 2010 |
| L08-openai17 | L002 `bg_openai_2015_office` | 0, 3 | OpenAI 2017 (15 % за $1 млрд), ChatGPT 2022 |
| L09-intel-fab | новый `bg_intel_fab` | 0, 1, 3, 4, 5, 6, 10 | чистая комната Intel: fabs, старые инструменты, «more coffee», SUPERPOWER → WEAKNESS, FOR HIRE, HOPE |
| L10-tsmc-fab | новый `bg_tsmc_fab` | 4, 5, 10 | TSMC и EUV: «We bought the laser», рисовое зерно, M1 в коробке APPLE |
| L12-wwdc | новый `bg_wwdc` | 0, 5 | WWDC 22.06.2020, M1, стикер INTEL INSIDE слетает |
| L13-idm-studio | новый `bg_idm_studio` | 6 | IDM 2.0, 23.03.2021, «for everyone» |
| L14-fab-site | новый `bg_fab_site` | 6, 7 | стройка в Аризоне, $20 млрд, «NO CUSTOMERS — NO FAB» |
| L15-congress | L003 `bg_congress` | 6 | CHIPS Act |
| L16-corridor | L003 `bg_hp` | 6, 9 | увольнения 2024 и 2026 |
| L17-trading | L002 `bg_trading_floor` | 0, 3, 4, 6, 8 | табло INTC/NVDA, Dow, инвестор «The chart!» |
| L18-press | L003 `bg_press` | 6, 8, 9 | уход Гелсингера, «no comment», первый клиент Тана |
| L19-oval | L003 `bg_oval` | 0, 7, 8 | Трамп (немой) и Тан, сделка 9.9 %, дядя Сэм с тортом и калькулятором |
| L20-newsroom | L001 `bg_newsroom` | 5, 8 | «Everyone saw it», WSJ |
| L21-earnings | новый `bg_earnings_call` | 8, 9 | звонок 29.10.2026: «Good news and bad news» |
| L22-fab-israel | новый `bg_fab_israel` | 9 | авария в Израиле, $300 млн (маячки, без огня) |

**Шаблоны (T-)**: как в L003 — T-card, T-title, T-year (отрывной календарь), T-number, T-doc, T-board, T-split, T-map, T-xpost
(Truth Social), T-phone, T-scale, T-chart. **Сквозной график INTC** (T-chart «график INTC (…)», `conf.js` INTC): хук, рекорд,
−26 %, дно 2025, ралли «up, up, up», пик, обвал −29 %, +16 %, вся линия 2024–2026 и кардиограмма; столбики — T-chart «столбики».
**Сквозной штамп «NO, THANKS»** — на каждом отказе Intel: хук (×3), список обещаний (iPhone, OpenAI), iPhone, Nvidia (совет), OpenAI (Свон),
флэшбэк 2005 в гл. 7, финал (iPhone / Nvidia / EUV и «biggest no, thanks»), последний кадр.

**3D**: 3D-dc — ряды стоек (`production/L002/scenes/colossus`), 3D-conveyor — конвейер (`production/L001/scenes/conveyor`). В аниматике — заглушки.

## Раскадровка

### Гл. 0. Hook — 0:00.0, 30 планов, 55.6 с, 32.4 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0:00.0 | Look at this chart. | T-chart | шаблон график INTC (хук) | 1.4 | график акции Intel рисуется: долго ползёт по дну, взлетает почти вчетверо и обрывается; на «chart» линия доходит до обрыва | отъезд → стоп → рывок на «chart» + удары ×2 | — |  | к#7, 19 |
| 2 | 0:01.4 | Bitcoin? | L05-kitchen | средний зритель с телефоном | 1.2 | зритель щурится на тот же график в телефоне (лицо: question); на «Bitcoin» над головой пузырь-догадка «₿ BITCOIN?» | наезд → стоп → рывок на «Bitcoin» | VIEWER | ₿ BITCOIN? |  |
| 3 | 0:02.6 | My sleep schedule? | L05-kitchen | крупно зритель сонный | 1.7 | мешки под глазами, зевает (лицо: worried); на «sleep» второй пузырь «MY SLEEP SCHEDULE?» | наезд → стоп → рывок на «sleep» | VIEWER | MY SLEEP SCHEDULE? |  |
| 4 | 0:04.2 | No. This is Intel. | T-chart | шаблон график INTC (весь) | 1.8 | график целиком с первого кадра; на «Intel» над ним впечатывается «INTEL · INTC» | наезд → стоп → рывок на «Intel» + удары ×2 | — | INTEL · INTC | к#7, 19 |
| 5 | 0:06.1 | The company that's probably inside the computer … | L05-kitchen | вставка ноутбук зрителя | 3.2 | на «inside» в углу ноутбука вспыхивает стикер «INTEL INSIDE»; на «watching» в экране отражается зритель | наезд → стоп → рывок на «inside» и «watching» + удары ×2 | — | INTEL INSIDE | к#32–34 |
| 6 | 0:09.2 | In June, Intel hit an all-time record. | T-chart | шаблон график INTC (рекорд) | 2.9 | линия взлетает к пику; на «record» табличка «$140.94 — RECORD»; подпись «JUNE 22, 2026» | наезд → стоп → рывок на «record» + удары ×2 | — | $140.94 — RECORD · JUNE 22, 2026 | к#7, 19 |
| 7 | 0:12.2 | The stock had almost quadrupled in six months. | T-number | шаблон цифра | 2.5 | цифра досчитывает к «×4» на «quadrupled»; подпись «IN SIX MONTHS» | наезд → стоп → рывок на «quadrupled» + удары ×2 | — | ×4 · IN SIX MONTHS |  |
| 8 | 0:14.7 | Then, on October thirtieth, | T-year | шаблон календарь | 2.0 | на «October» на гвоздь падает листок «OCT 30, 2026» | статично (стоп) | — | OCT 30, 2026 |  |
| 9 | 0:16.6 | it had its worst day since 1974. | T-number | шаблон цифра | 2.8 | на «worst» впечатывается «WORST DAY SINCE 1974»; подпись «INTEL · OCT 30, 2026» | наезд → стоп → рывок на «worst» + удары ×2 | — | WORST DAY SINCE 1974 · INTEL · OCT 30, 2026 | к#16–20 |
| 10 | 0:19.5 | One afternoon. | L17-trading | общий трейдеры у табло | 1.3 | на «afternoon» табло разом краснеет «INTC ▼»; трейдеры замирают (лицо: shock) | наезд → стоп → рывок на «afternoon» | TRADERS | INTC ▼ | к#16–20 |
| 11 | 0:20.8 | One hundred and forty billion dollars gone. | T-number | шаблон цифра | 3.4 | цифра досчитывает к «$140 BILLION» на «billion»; на «gone» штамп «GONE» | наезд → стоп → рывок на «billion» и «gone» + удары ×2 | — | $140 BILLION · GONE | к#16–20 |
| 12 | 0:24.1 | That's like every person in America | T-map | шаблон карта США | 1.6 | карта США заполняется человечками; на «America» подпись «≈ 340 MILLION PEOPLE» | наезд → стоп → рывок на «America» + удары ×2 | — | ≈ 340 MILLION PEOPLE |  |
| 13 | 0:25.7 | losing four hundred dollars before dinner. | L05-kitchen | средний зритель за ужином | 2.5 | зритель с вилкой над тарелкой; на «four» из кармана вылетают купюры «−$400»; на «dinner» часы на стене «6 PM» (лицо: shock) | наезд → стоп → рывок на «four» и «dinner» + удары ×2 | VIEWER | −$400 · 6 PM |  |
| 14 | 0:28.2 | And here's the crazy part. | L03-intel-ceo | общий кабинет CEO Intel 2006 | 1.7 | ночь, лампа над столом; на «crazy» лампа щёлкает и разгорается | наезд → стоп → рывок на «crazy» + удары ×2 | — |  |  |
| 15 | 0:29.9 | Intel saw almost every disaster coming. | L03-intel-ceo | средний Отеллини за столом | 2.5 | на «disaster» на стол один за другим падают три конверта «iPHONE · NVIDIA · OPENAI»; подпись «PAUL OTELLINI — INTEL CEO 2005–2013» | наезд → стоп → рывок на «disaster» + удары ×2 | OTELLINI | iPHONE · NVIDIA · OPENAI · PAUL OTELLINI — INTEL CEO 2005–2013 | к#24–27 |
| 16 | 0:32.4 | And said "no, thanks." | L03-intel-ceo | сверхкрупно штамп над конвертами | 1.6 | рука Отеллини заносит штамп; на «thanks» штамп бьёт по верхнему конверту «NO, THANKS» | наезд → стоп → рывок на «thanks» + удары ×2 | OTELLINI | NO, THANKS | к#24–27 |
| 17 | 0:34.0 | OTELLINI: No, thanks. | L03-intel-ceo | крупно Отеллини | 0.9 | Отеллини отодвигает конверт двумя пальцами (лицо: smug) | медленный наезд | OTELLINI |  |  |
| 18 | 0:34.9 | JOBS: It's a phone. | L04-apple-office | крупно Джобс с телефоном | 0.9 | Джобс у телефона, в руке прототип под тканью (лицо: question); подпись «STEVE JOBS — APPLE CEO» | медленный наезд + удары ×2 | JOBS | STEVE JOBS — APPLE CEO |  |
| 19 | 0:35.8 | OTELLINI: Exactly. No, thanks. | L03-intel-ceo | средний Отеллини с трубкой | 2.0 | на «Exactly» кладёт трубку (лицо: smug); на «thanks» второй удар штампа «NO, THANKS» | наезд → стоп → рывок на «Exactly» и «thanks» + удары ×2 | OTELLINI | NO, THANKS |  |
| 20 | 0:37.8 | In the next ten minutes, you'll find out: | T-title | шаблон название ролика | 1.9 | засвет в белое → название «How Intel Missed Everything»; на «minutes» под названием бежит таймер «10:00» | статично (стоп) | — | How Intel Missed Everything · 10:00 |  |
| 21 | 0:39.6 | why Intel turned down the iPhone, | L04-apple-office | вставка коробка iPhone 2007 | 2.1 | номер «1/6» в углу; на «iPhone» по коробке бьёт штамп «NO, THANKS» | наезд → стоп → рывок на «iPhone» + удары ×2 | — | 1/6 · NO, THANKS | к#24–27 |
| 22 | 0:41.7 | how it could have bought Nvidia | L06-intel-board | вставка папка на столе совета | 0.8 | номер «2/6»; на «Nvidia» на стол ложится зелёная папка «NVIDIA» | наезд → стоп → рывок на «Nvidia» + удары ×2 | BOARD | 2/6 · NVIDIA | к#28–30 |
| 23 | 0:42.6 | for the price of a mid-size bank, | T-scale | шаблон весы | 1.9 | слева «NVIDIA · 2005», справа «MID-SIZE BANK»; на «bank» чаши уравниваются | наезд → стоп → рывок на «bank» + удары ×2 | — | NVIDIA · 2005 · MID-SIZE BANK |  |
| 24 | 0:44.4 | why it said no to OpenAI, | L08-openai17 | общий лофт OpenAI | 1.6 | номер «3/6»; на доске мелом «OPENAI»; на «no» штамп «NO, THANKS» | наезд → стоп → рывок на «no» + удары ×2 | — | 3/6 · OPENAI · NO, THANKS |  |
| 25 | 0:46.1 | why the fanciest factories on Earth | L09-intel-fab | общий чистая комната | 1.4 | номер «4/6»; на «fanciest» ряды машин зажигаются жёлтым | наезд → стоп → рывок на «fanciest» + удары ×2 | — | 4/6 | к#50–51, 56–59 |
| 26 | 0:47.5 | fell three years behind schedule, | T-year | шаблон календарь | 1.7 | листки «2016 → 2017 → 2018 → 2019» срываются; на «three» встаёт последний | статично (стоп) | — | 2016 → 2017 → 2018 → 2019 | к#107, 113 |
| 27 | 0:49.2 | how Apple quietly walked out, | L12-wwdc | общий сцена WWDC | 1.7 | номер «5/6»; на «walked» Кук уходит за кулисы с ноутбуком; с экрана слетает стикер «INTEL INSIDE» | наезд → стоп → рывок на «walked» + удары ×2 | — | 5/6 · INTEL INSIDE | к#157–158, 169–170 |
| 28 | 0:50.9 | and why the US government now | L19-oval | общий Овальный кабинет | 1.3 | номер «6/6»; на «government» в дверь входит дядя Сэм с ключом | наезд → стоп → рывок на «government» + удары ×2 | UNCLE SAM | 6/6 |  |
| 29 | 0:52.1 | owns a tenth of Intel. | T-number | шаблон цифра | 1.6 | на «tenth» впечатывается «1/10»; подпись «OF INTEL · US GOVERNMENT» | наезд → стоп → рывок на «tenth» + удары ×2 | — | 1/10 · OF INTEL · US GOVERNMENT |  |
| 30 | 0:53.7 | But first how do you get that big? | L02-pcstore | общий магазин ПК 90-х | 1.9 | стена коробок ПК, на каждой стикер «INTEL INSIDE»; на «big» камера отскакивает назад — коробок тысячи | резкий наезд → стоп → рывок на «But» · BUT-акцент + удары ×2 | — | INTEL INSIDE | к#32–34 |

### Гл. 1. The King — 0:55.6, 26 планов, 50.2 с, 31.1 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 31 | 0:55.6 | 1971. | T-title | шаблон титр | 2.8 | засвет в белое → титр «1. THE KING»; под титром листок «1971» | статично (стоп) | — | 1. THE KING · 1971 |  |
| 32 | 0:58.4 | A small company in California | L01-intel71 | общий лаборатория 1971 | 1.3 | трое инженеров у верстака, тёплая лампа; подпись «SANTA CLARA, CALIFORNIA · 1971» | панорама вправо → стоп → рывок на «California» + удары ×1 | — | SANTA CLARA, CALIFORNIA · 1971 | к#23 |
| 33 | 0:59.8 | makes the world's first commercial microprocessor. | L01-intel71 | вставка пинцет с чипом | 2.9 | пинцет поднимает крошечный чип; на «first» табличка «INTEL 4004 — WORLD'S FIRST MICROPROCESSOR» | наезд → стоп → рывок на «first» + удары ×1 | — | INTEL 4004 — WORLD'S FIRST MICROPROCESSOR | к#23 |
| 34 | 1:02.7 | A whole computer brain | L01-intel71 | крупно чип на ладони инженера | 1.1 | на «brain» над чипом вспыхивает схема-мозг «CPU = THE BRAIN» | наезд → стоп → рывок на «brain» | INTEL ENGINEER | CPU = THE BRAIN |  |
| 35 | 1:03.9 | on a chip the size of a fingernail. | L01-intel71 | сверхкрупно палец с чипом на ногте | 2.6 | чип лежит на ногте инженера; на «fingernail» обводка «≈ FINGERNAIL» | наезд → стоп → рывок на «fingernail» + удары ×1 | — | ≈ FINGERNAIL |  |
| 36 | 1:06.5 | Then comes the PC. | L02-pcstore | общий магазин ПК | 1.3 | на «PC» продавец ставит на витрину бежевый ПК; подпись «THE PC ERA» | панорама влево → стоп → рывок на «PC» | SELLER | THE PC ERA | к#32–34 |
| 37 | 1:07.8 | Microsoft writes the software, Intel makes the … | T-split | шаблон сплит MICROSOFT / INTEL | 3.0 | окно «MICROSOFT — SOFTWARE» на «Microsoft»; окно «INTEL — THE BRAIN» на «Intel» | наезд → стоп → рывок на «Microsoft» и «Intel» + удары ×1 | — | MICROSOFT — SOFTWARE · INTEL — THE BRAIN | к#32–34 |
| 38 | 1:10.8 | People call it "Wintel." | L02-pcstore | вставка баннер над кассой | 1.3 | на баннере половинки «WIN» и «TEL»; на «Wintel» они съезжаются в «WINTEL» | наезд → стоп → рывок на «Wintel» | — | WIN · TEL · WINTEL | к#32–34 |
| 39 | 1:12.1 | INTEL EXEC: Intel Inside. | L02-pcstore | средний директор Intel у стенда | 1.5 | на «Inside» хлопает стикер «INTEL INSIDE» на корпус ПК (лицо: smug); подпись «INTEL MARKETING · 1991» | наезд → стоп → рывок на «Inside» | INTEL EXEC | INTEL INSIDE · INTEL MARKETING · 1991 |  |
| 40 | 1:13.6 | AIDE: Inside what? | L02-pcstore | крупно помощник | 1.0 | помощник с блокнотом (лицо: question) | медленный наезд | AIDE |  |  |
| 41 | 1:14.6 | INTEL EXEC: Everything. | L02-pcstore | вставка стикеры на всём | 0.8 | на «Everything» стикеры «INTEL INSIDE» летят на кассу, тостер и лоб помощника (лицо: delight) | наезд → стоп → рывок на «Everything» | INTEL EXEC | INTEL INSIDE |  |
| 42 | 1:15.4 | For thirty years, that was basically true. | 3D-conveyor | 3D конвейер ПК | 2.5 | по ленте едут ПК со стикерами; на «thirty» над лентой табло «30 YEARS» | проезд → стоп → рывок на «thirty» | — | 30 YEARS |  |
| 43 | 1:17.9 | Intel was so dominant that | T-chart | шаблон столбики доли рынка | 1.4 | на «dominant» столбик «INTEL» вырастает выше всех | наезд → стоп → рывок на «dominant» + удары ×1 | — | INTEL | к#31, 53–54 |
| 44 | 1:19.4 | its main rival, AMD, | L02-pcstore | вставка полка с коробками | 1.9 | огромная коробка «INTEL»; на «AMD» рядом встаёт крошечная «AMD» | наезд → стоп → рывок на «AMD» | — | INTEL | к#31, 53–54 |
| 45 | 1:21.2 | was often called "the other one." | L02-pcstore | средний продавец у полки | 2.2 | на «other» продавец клеит на маленькую коробку ценник «THE OTHER ONE» (лицо: smug) | наезд → стоп → рывок на «other» + удары ×1 | SELLER | THE OTHER ONE | к#31, 53–54 |
| 46 | 1:23.5 | Its sticker was on hundreds of millions of laptops. | T-number | шаблон цифра | 2.8 | на «hundreds» впечатывается «HUNDREDS OF MILLIONS»; подпись «LAPTOPS · INTEL INSIDE» | наезд → стоп → рывок на «hundreds» + удары ×2 | — | HUNDREDS OF MILLIONS · LAPTOPS · INTEL INSIDE |  |
| 47 | 1:26.3 | Its jingle four notes | L02-pcstore | крупно телевизор в магазине | 1.8 | реклама на ТВ; на «four» по экрану бегут «4 NOTES» | наезд → стоп → рывок на «four» | — | 4 NOTES |  |
| 48 | 1:28.0 | was more famous than most pop songs. | T-scale | шаблон весы | 2.0 | слева «INTEL JINGLE», справа «POP SONGS»; на «famous» чаша с джинглом перевешивает | наезд → стоп → рывок на «famous» + удары ×1 | — | INTEL JINGLE · POP SONGS |  |
| 49 | 1:30.1 | AIDE: Bum, bum, bum, BUM. | L02-pcstore | средний помощник дирижирует | 1.9 | на каждое «bum» над головой нота; на «BUM» витрина вспыхивает (лицо: delight) | наезд → стоп → рывок на «bum» и «BUM» + удары ×1 | AIDE |  |  |
| 50 | 1:32.0 | Intel didn't just design chips. | L01-intel71 | средний инженер у доски | 1.9 | на «design» мелом пишет на доске «DESIGN» и рисует схему чипа | наезд → стоп → рывок на «design» + удары ×1 | INTEL ENGINEER | DESIGN |  |
| 51 | 1:33.9 | It built them in its own factories, | L09-intel-fab | общий чистая комната | 1.8 | жёлтый свет, люди в белых костюмах; на «factories» включаются ряды ламп | проезд → стоп → рывок на «factories» + удары ×1 | — |  | к#50–51, 56–59 |
| 52 | 1:35.7 | called fabs. | L09-intel-fab | вставка ворота цеха | 1.1 | на «fabs» на воротах загорается табличка «FAB» | наезд → стоп → рывок на «fabs» | — | FAB | к#50–51, 56–59 |
| 53 | 1:36.8 | And building a fab costs about as much as an … | T-scale | шаблон весы | 3.4 | слева «1 FAB», справа «AIRCRAFT CARRIER»; на «carrier» чаши уравниваются | наезд → стоп → рывок на «carrier» + удары ×2 | — | 1 FAB · AIRCRAFT CARRIER |  |
| 54 | 1:40.2 | Nobody could catch them. | T-chart | шаблон столбики | 1.4 | на «Nobody» столбик «INTEL» уходит вверх, остальные отстают | наезд → стоп → рывок на «Nobody» | — | INTEL |  |
| 55 | 1:41.6 | But when you're the king for thirty years, | L03-intel-ceo | общий директор Intel в кресле | 2.8 | директор Intel в кресле, на голове корона; на «king» корона блестит (лицо: smug) | резкий наезд → стоп → рывок на «But» · BUT-акцент + удары ×1 | INTEL EXEC |  | к#35 |
| 56 | 1:44.4 | you stop looking at the door. | L03-intel-ceo | вставка дверь кабинета | 1.4 | на «door» дверь приоткрывается, в щели три тени «TSMC · NVIDIA · APPLE» | наезд → стоп → рывок на «door» + удары ×1 | — | TSMC · NVIDIA · APPLE | к#35 |

### Гл. 2. Miss #1: The iPhone — 1:45.8, 27 планов, 54.1 с, 29.9 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 57 | 1:45.8 | 2006. | T-title | шаблон титр | 2.5 | засвет в белое → титр «2. MISS #1: THE IPHONE»; под титром листок «2006» | статично (стоп) | — | 2. MISS #1: THE IPHONE · 2006 |  |
| 58 | 1:48.3 | Steve Jobs calls Intel's CEO, | L04-apple-office | средний Джобс у телефона | 2.4 | на «calls» Джобс набирает номер; подпись «STEVE JOBS — APPLE CEO» | наезд → стоп → рывок на «calls» + удары ×1 | JOBS | STEVE JOBS — APPLE CEO | к#24–27 |
| 59 | 1:50.7 | Paul Otellini. | L03-intel-ceo | средний Отеллини берёт трубку | 1.1 | на «Otellini» звонок; подпись «PAUL OTELLINI — INTEL CEO» | наезд → стоп → рывок на «Otellini» | OTELLINI | PAUL OTELLINI — INTEL CEO | к#24–27 |
| 60 | 1:51.8 | Apple is building a secret phone. | L04-apple-office | вставка прототип под тканью | 2.1 | на «secret» на папку рядом бьёт штамп «TOP SECRET» | наезд → стоп → рывок на «secret» + удары ×1 | — | TOP SECRET |  |
| 61 | 1:53.9 | It needs a chip. | L04-apple-office | сверхкрупно плата прототипа | 1.0 | на «chip» пустое гнездо на плате подсвечивается «CHIP ?» | наезд → стоп → рывок на «chip» | — | CHIP ? |  |
| 62 | 1:55.0 | Would Intel make it? | L03-intel-ceo | крупно Отеллини с трубкой | 1.2 | Отеллини поднимает бровь (лицо: question) | медленный наезд | OTELLINI |  |  |
| 63 | 1:56.2 | Otellini does the math. | L03-intel-ceo | вставка калькулятор | 1.4 | на «math» на калькуляторе бегут цифры «$ − $$ = ?» | наезд → стоп → рывок на «math» | — | $ − $$ = ? | к#24–27 |
| 64 | 1:57.6 | Apple's price is below what Intel thinks the chip … | T-split | шаблон сплит цена / себестоимость | 3.5 | окно «APPLE PAYS: $» на «price»; окно «INTEL COST: $$» на «cost» | наезд → стоп → рывок на «price» и «cost» + удары ×2 | — | APPLE PAYS: $ · INTEL COST: $$ | к#24–27 |
| 65 | 2:01.0 | And the volume looks small. | T-chart | шаблон столбики | 1.4 | на «small» единственный столбик «VOLUME?» едва поднимается | наезд → стоп → рывок на «small» + удары ×1 | — | VOLUME? |  |
| 66 | 2:02.4 | OTELLINI: How many phones could you possibly sell? | L03-intel-ceo | средний Отеллини в трубку | 2.0 | Отеллини откидывается в кресле (лицо: smug) | медленный наезд + удары ×1 | OTELLINI |  |  |
| 67 | 2:04.5 | JOBS: Trust me. | L04-apple-office | крупно Джобс | 0.7 | Джобс поправляет очки (лицо: calm) | медленный наезд | JOBS |  |  |
| 68 | 2:05.1 | Intel passes. | L03-intel-ceo | сверхкрупно штамп на листе | 1.3 | лист «APPLE — PHONE CHIP» на столе; на «passes» штамп «NO, THANKS» | наезд → стоп → рывок на «passes» | — | APPLE — PHONE CHIP · NO, THANKS | к#24–27 |
| 69 | 2:06.4 | Apple went on to sell more than a billion iPhones. | T-number | шаблон цифра | 3.0 | цифра досчитывает к «1 BILLION» на «billion»; подпись «MORE THAN · iPHONES SOLD» | наезд → стоп → рывок на «billion» + удары ×2 | — | 1 BILLION · MORE THAN · iPHONES SOLD |  |
| 70 | 2:09.5 | Years later, Otellini admitted it himself: | T-doc | шаблон журнальная статья | 3.0 | вырезка «THE ATLANTIC · 2013»; на «admitted» маркер подчёркивает «INTERVIEW: PAUL OTELLINI» | наезд → стоп → рывок на «admitted» + удары ×1 | — | THE ATLANTIC · 2013 · INTERVIEW: PAUL OTELLINI |  |
| 71 | 2:12.5 | "My gut told me to say yes." | T-card | шаблон карточка | 1.7 | карточка «"My gut told me to say yes." — PAUL OTELLINI» | статично (стоп) | — | "My gut told me to say yes." — PAUL OTELLINI |  |
| 72 | 2:14.2 | And the volume? | T-chart | шаблон столбики | 1.3 | на «volume» маленький столбик «2006 GUESS» | наезд → стоп → рывок на «volume» | — | 2006 GUESS |  |
| 73 | 2:15.5 | "A hundred times what anyone thought." | T-number | шаблон цифра | 2.1 | цифра досчитывает к «×100» на «hundred»; подпись «WHAT ANYONE THOUGHT — OTELLINI» | наезд → стоп → рывок на «hundred» + удары ×1 | — | ×100 · WHAT ANYONE THOUGHT — OTELLINI |  |
| 74 | 2:17.6 | To be fair, Intel's chips back then | L03-intel-ceo | вставка чип на ладони Отеллини | 1.8 | на «chips» на чипе проступает «INTEL CHIP · 2006» | наезд → стоп → рывок на «chips» + удары ×1 | OTELLINI | INTEL CHIP · 2006 |  |
| 75 | 2:19.5 | ate battery like a teenager eats pizza. | L05-kitchen | вставка телефон и коробка пиццы | 2.6 | на «battery» значок батареи падает «100% → 3%»; на «pizza» пицца исчезает по кусочку | наезд → стоп → рывок на «battery» и «pizza» + удары ×1 | — | 100% → 3% |  |
| 76 | 2:22.1 | Maybe it would never have worked anyway. | L03-intel-ceo | средний Отеллини разводит руками | 1.9 | на «never» Отеллини пожимает плечами (лицо: calm) | наезд → стоп → рывок на «never» + удары ×1 | OTELLINI |  |  |
| 77 | 2:24.0 | But Intel didn't just lose one phone. | L04-apple-office | вставка один телефон на столе | 2.3 | на «one» телефон падает на бок | резкий наезд → стоп → рывок на «But» · BUT-акцент + удары ×1 | — |  | к#24–27 |
| 78 | 2:26.3 | It lost the whole phone era. | T-year | шаблон календарь | 2.3 | листки «2007 → 2010 → 2015 → 2020» срываются; на «era» встаёт последний | статично (стоп) | — | 2007 → 2010 → 2015 → 2020 | к#24–27 |
| 79 | 2:28.6 | Every phone after the iPhone copied it. | L02-pcstore | вставка витрина телефонов | 2.1 | на «copied» в витрине выстраивается ряд одинаковых чёрных прямоугольников «COPY · COPY · COPY» | наезд → стоп → рывок на «copied» + удары ×1 | — | COPY · COPY · COPY |  |
| 80 | 2:30.7 | And almost none of them had Intel inside. | L02-pcstore | сверхкрупно задняя крышка телефона | 2.3 | на «none» стикер «INTEL INSIDE» отклеивается и падает | наезд → стоп → рывок на «none» + удары ×1 | — | INTEL INSIDE |  |
| 81 | 2:33.0 | Think about how many phones are in your house … | L05-kitchen | общий кухня зрителя | 2.8 | на «phones» по дому один за другим загораются экраны «1 · 2 · 3 · 4» | наезд → стоп → рывок на «phones» + удары ×2 | — | 1 · 2 · 3 · 4 |  |
| 82 | 2:35.9 | Intel gets nothing from any of them. | T-number | шаблон цифра | 2.4 | на «nothing» встаёт «$0»; подпись «FOR INTEL» | наезд → стоп → рывок на «nothing» + удары ×1 | — | $0 · FOR INTEL |  |
| 83 | 2:38.3 | And the next miss was even bigger. | L03-intel-ceo | общий кабинет Отеллини | 1.7 | на «bigger» за окном разгорается огромный зелёный свет | резкий наезд → стоп → рывок на «bigger» · BUT-акцент + удары ×1 | OTELLINI |  |  |

### Гл. 3. Miss #2: Nvidia — 2:39.9, 42 планов, 89.3 с, 28.2 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 84 | 2:39.9 | 2005. | T-title | шаблон титр | 2.5 | засвет в белое → титр «3. MISS #2: NVIDIA»; под титром листок «2005» | статично (стоп) | — | 3. MISS #2: NVIDIA · 2005 |  |
| 85 | 2:42.4 | According to the New York Times, | T-doc | шаблон газетная полоса | 1.8 | полоса «THE NEW YORK TIMES»; на «Times» штамп «AS REPORTED BY THE NYT · OCT 2024» | наезд → стоп → рывок на «Times» + удары ×1 | — | THE NEW YORK TIMES · AS REPORTED BY THE NYT · OCT 2024 |  |
| 86 | 2:44.2 | Otellini wanted to buy a graphics company. | L06-intel-board | средний Отеллини у доски | 2.4 | на «graphics» маркером пишет на доске «GPU?» | наезд → стоп → рывок на «graphics» + удары ×1 | OTELLINI | GPU? | к#28–30 |
| 87 | 2:46.6 | Its name Nvidia. | L06-intel-board | вставка зелёная папка | 1.9 | на «Nvidia» на стол ложится папка «NVIDIA» | наезд → стоп → рывок на «Nvidia» | — | NVIDIA | к#28–30 |
| 88 | 2:48.5 | The price as much as twenty billion dollars. | T-number | шаблон цифра | 2.8 | цифра досчитывает к «$20 BILLION» на «billion»; подпись «UP TO · NYT» | наезд → стоп → рывок на «billion» + удары ×1 | — | $20 BILLION · UP TO · NYT |  |
| 89 | 2:51.3 | The board said no. | L06-intel-board | общий совет за столом | 1.3 | на «no» штамп «NO, THANKS» на зелёную папку; совет отворачивается | наезд → стоп → рывок на «no» | BOARD | NO, THANKS | к#28–30 |
| 90 | 2:52.6 | BOARD: Too expensive. | L06-intel-board | крупно член совета | 1.1 | член совета снимает очки (лицо: stone) | медленный наезд | BOARD |  |  |
| 91 | 2:53.8 | OTELLINI: For a company that makes chips for video … | L06-intel-board | средний Отеллини с джойстиком | 2.6 | на «games» Отеллини поднимает игровой джойстик (лицо: question) | наезд → стоп → рывок на «games» + удары ×2 | OTELLINI |  | к#28–30 |
| 92 | 2:56.3 | BOARD: Exactly. | L06-intel-board | крупно член совета | 0.7 | кивает (лицо: smug) | медленный наезд | BOARD |  |  |
| 93 | 2:57.0 | Instead, Intel decided to build its own graphics … | L09-intel-fab | средний инженер Intel с чипом | 3.4 | на «own» инженер поднимает чип «INTEL GPU» | наезд → стоп → рывок на «own» + удары ×2 | INTEL ENGINEER | INTEL GPU |  |
| 94 | 3:00.4 | Code name: Larrabee. | T-doc | шаблон папка проекта | 1.8 | папка «INTEL — CONFIDENTIAL»; на «Larrabee» штамп «CODE NAME: LARRABEE» | наезд → стоп → рывок на «Larrabee» | — | INTEL — CONFIDENTIAL · CODE NAME: LARRABEE |  |
| 95 | 3:02.2 | It was shown off in 2008. | L07-siggraph | общий зал SIGGRAPH | 1.9 | на экране сцены «LARRABEE»; вспышки фотографов; подпись «SIGGRAPH · AUG 2008» | панорама вправо → стоп → рывок на «2008» + удары ×1 | PHOTOGRAPHER | LARRABEE · SIGGRAPH · AUG 2008 |  |
| 96 | 3:04.1 | The first graphics card was cancelled in 2009. | T-doc | шаблон пресс-релиз | 3.1 | лист «INTEL NEWS · DEC 2009»; на «cancelled» штамп «CANCELLED» | наезд → стоп → рывок на «cancelled» + удары ×1 | — | INTEL NEWS · DEC 2009 · CANCELLED |  |
| 97 | 3:07.2 | And by 2010, the dream was dead. | L07-siggraph | общий пустой зал | 2.5 | на «dead» экран гаснет; на сцене табличка «LARRABEE 2008–2010» | наезд → стоп → рывок на «dead» + удары ×1 | — | LARRABEE 2008–2010 |  |
| 98 | 3:09.7 | And here's the twist. | L02-pcstore | вставка видеокарта на полке | 1.2 | на «twist» коробка видеокарты разворачивается к нам — «GPU · NVIDIA» | наезд → стоп → рывок на «twist» | — | GPU · NVIDIA | к#28–30 |
| 99 | 3:10.9 | Those "video game" chips turned out to be perfect … | L05-kitchen | средний зритель с джойстиком | 3.7 | зритель играет, видеокарта в ПК светится зелёным (лицо: delight); на «else» экран игры гаснет | наезд → стоп → рывок на «else» + удары ×2 | VIEWER |  | к#28–30 |
| 100 | 3:14.6 | artificial intelligence. | T-number | шаблон цифра | 1.3 | на «artificial» впечатывается «AI»; подпись «ARTIFICIAL INTELLIGENCE» | наезд → стоп → рывок на «artificial» | — | AI · ARTIFICIAL INTELLIGENCE | к#28–30 |
| 101 | 3:15.9 | Training an AI means doing millions of simple math … | T-split | шаблон сплит три окна | 3.7 | окно «2 + 2» на «Training»; окно «7 × 8» на «math»; окно «MILLIONS AT ONCE» на «once» | наезд → стоп → рывок на «Training» и «math» + удары ×2 | — | 2 + 2 · 7 × 8 · MILLIONS AT ONCE |  |
| 102 | 3:19.6 | A graphics chip does exactly that. | 3D-dc | 3D стойка с видеокартами | 2.3 | на «exactly» видеокарты загораются зелёным; ярлык «GPU = MILLIONS AT ONCE» | проезд → стоп → рывок на «exactly» | — | GPU = MILLIONS AT ONCE |  |
| 103 | 3:21.9 | So when ChatGPT arrived, | T-phone | шаблон телефон чат ChatGPT | 1.9 | окно чата «CHATGPT»; на «ChatGPT» пузырь «HI! HOW CAN I HELP?» | наезд → стоп → рывок на «ChatGPT» | — | CHATGPT · HI! HOW CAN I HELP? |  |
| 104 | 3:23.8 | the whole world ran to buy Nvidia. | L17-trading | общий трейдеры бегут | 1.9 | на «Nvidia» табло зеленеет «NVDA ▲»; толпа бежит к нему | наезд → стоп → рывок на «Nvidia» + удары ×1 | TRADERS | NVDA ▲ | к#28–30 |
| 105 | 3:25.7 | Not Intel. | L17-trading | вставка табло INTC | 1.3 | на «Intel» табло «INTC» серое, перед ним пусто | наезд → стоп → рывок на «Intel» | — | INTC |  |
| 106 | 3:27.0 | Today, Nvidia is worth more than ten Intels. | T-scale | шаблон весы | 4.0 | слева «NVIDIA», справа «10 × INTEL»; на «ten» чаша NVIDIA перевешивает | наезд → стоп → рывок на «ten» + удары ×1 | — | NVIDIA · 10 × INTEL |  |
| 107 | 3:31.0 | Twenty billion dollars. | T-number | шаблон цифра | 1.9 | на «Twenty» встаёт «$20 BILLION»; подпись «THE 2005 PRICE» | наезд → стоп → рывок на «Twenty» | — | $20 BILLION · THE 2005 PRICE |  |
| 108 | 3:32.9 | That's less than Nvidia now makes in a single month. | T-chart | шаблон столбики | 3.4 | на «Nvidia» столбик «NVIDIA: ONE MONTH» вырастает выше столбика 2005; на «month» он вспыхивает | наезд → стоп → рывок на «Nvidia» и «month» + удары ×2 | — | NVIDIA: ONE MONTH |  |
| 109 | 3:36.3 | It's like being offered Bitcoin at one dollar | L05-kitchen | средний зритель за столом | 1.5 | на «Bitcoin» перед зрителем монета «₿ $1» | наезд → стоп → рывок на «Bitcoin» + удары ×1 | VIEWER | ₿ $1 |  |
| 110 | 3:37.8 | and saying "I'll wait for a discount." | L05-kitchen | крупно зритель отмахивается | 2.7 | на «discount» зритель отодвигает монету, табличка «WAIT FOR DISCOUNT» (лицо: smug) | наезд → стоп → рывок на «discount» + удары ×1 | VIEWER | WAIT FOR DISCOUNT |  |
| 111 | 3:40.5 | And Intel got a second chance at AI. | L03-intel-ceo | общий кабинет CEO Intel | 2.7 | на «second» под дверь просовывают конверт «AI · 2ND CHANCE» | наезд → стоп → рывок на «second» + удары ×1 | — | AI · 2ND CHANCE |  |
| 112 | 3:43.2 | 2017. | T-year | шаблон календарь | 1.3 | на «2017» на гвоздь падает листок «2017» | статично (стоп) | — |  |  |
| 113 | 3:44.6 | A tiny lab called OpenAI | L08-openai17 | общий лофт OpenAI | 1.6 | горстка людей у доски; на «OpenAI» на доске мелом «OPENAI»; подпись «SAN FRANCISCO · 2017» | наезд → стоп → рывок на «OpenAI» + удары ×1 | — | OPENAI · SAN FRANCISCO · 2017 |  |
| 114 | 3:46.2 | offers Intel fifteen percent of itself | L08-openai17 | вставка доска OpenAI | 2.6 | на «fifteen» мелом на доске отрезается кусок круга «15%»; на «itself» подпись «OPENAI → INTEL?» | наезд → стоп → рывок на «fifteen» и «itself» + удары ×1 | — | 15% · OPENAI → INTEL? |  |
| 115 | 3:48.7 | for one billion dollars. | T-number | шаблон цифра | 2.3 | на «for» впечатывается «15% FOR $1 BILLION»; подпись «AS REPORTED BY REUTERS» | наезд → стоп → рывок на «for» | — | 15% FOR $1 BILLION · AS REPORTED BY REUTERS |  |
| 116 | 3:51.1 | Intel's CEO at the time, Bob Swan, | L03-intel-ceo | средний Свон за столом | 2.5 | на «Swan» Свон поднимает голову от бумаг; подпись «BOB SWAN — INTEL CEO» | наезд → стоп → рывок на «Swan» + удары ×1 | SWAN | BOB SWAN — INTEL CEO | к#144–145 |
| 117 | 3:53.6 | says no. | L03-intel-ceo | сверхкрупно штамп на папке | 0.9 | папка «OPENAI — 15%»; на «no» штамп «NO, THANKS» | наезд → стоп → рывок на «no» | — | OPENAI — 15% · NO, THANKS |  |
| 118 | 3:54.5 | SWAN: What do they make? | L03-intel-ceo | крупно Свон | 1.3 | Свон листает папку (лицо: question) | медленный наезд + удары ×1 | SWAN |  |  |
| 119 | 3:55.8 | AIDE: Nothing yet. Just research. | L03-intel-ceo | средний помощник с папкой | 2.1 | помощник разводит руками (лицо: nervous) | медленный наезд + удары ×1 | AIDE |  |  |
| 120 | 3:57.9 | SWAN: Hard pass. | L03-intel-ceo | крупно Свон | 1.1 | на «pass» Свон роняет папку в корзину (лицо: smug) | наезд → стоп → рывок на «pass» | SWAN |  |  |
| 121 | 3:59.0 | Five years later, | T-year | шаблон календарь | 1.4 | листки «2018 → 2019 → 2020 → 2021 → 2022» срываются; на «later» встаёт последний | статично (стоп) | — | 2018 → 2019 → 2020 → 2021 → 2022 |  |
| 122 | 4:00.4 | OpenAI releases ChatGPT. | L08-openai17 | общий лофт OpenAI | 2.5 | на «ChatGPT» доска вспыхивает «ChatGPT · NOV 30, 2022»; люди хлопают | наезд → стоп → рывок на «ChatGPT» | — | ChatGPT · NOV 30, 2022 |  |
| 123 | 4:02.8 | At this point, saying no to the future | L03-intel-ceo | общий стена кабинета | 1.7 | на стене в рамках листы со штампами «NO, THANKS»; на «future» рамок становится три | наезд → стоп → рывок на «future» + удары ×1 | — | NO, THANKS |  |
| 124 | 4:04.5 | was basically Intel's hobby. | L03-intel-ceo | вставка рамка на стене | 1.9 | на «hobby» в новую рамку вешают табличку «HOBBY: SAYING NO» | наезд → стоп → рывок на «hobby» | — | HOBBY: SAYING NO |  |
| 125 | 4:06.4 | But at least Intel still had its factories. Right? | L09-intel-fab | общий огромный цех | 2.9 | на «factories» свет включается рядами; на «Right» одна лампа мигает | резкий наезд → стоп → рывок на «But» · BUT-акцент + удары ×2 | — |  | к#50–51, 56–59 |

### Гл. 4. Miss #3: The Factory That Couldn't — 4:09.3, 26 планов, 57.6 с, 27.1 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 126 | 4:09.3 | Chips are made of tiny switches. | T-title | шаблон титр | 3.1 | засвет в белое → титр «4. MISS #3: THE FACTORY THAT COULDN'T»; под титром щёлкает рубильник «ON / OFF» | статично (стоп) | — | 4. MISS #3: THE FACTORY THAT COULDN'T · ON / OFF | к#102–106 |
| 127 | 4:12.3 | Smaller switches mean faster, cooler chips. | T-split | шаблон сплит три окна | 3.0 | окно «SMALLER» на «Smaller»; окно «FASTER» на «faster»; окно «COOLER» на «cooler» | наезд → стоп → рывок на «Smaller» и «faster» + удары ×1 | — | SMALLER · FASTER · COOLER | к#102–106 |
| 128 | 4:15.3 | Intel's next step was called "ten nanometers." | T-number | шаблон цифра | 3.0 | на «step» впечатывается «10 NM»; подпись «INTEL'S NEXT STEP» | наезд → стоп → рывок на «step» + удары ×1 | — | 10 NM · INTEL'S NEXT STEP | к#107, 113 |
| 129 | 4:18.3 | That's about ten thousand times thinner than a … | T-split | шаблон сплит волос / транзистор | 2.9 | окно «10 NM» на «ten»; окно «HUMAN HAIR = 10,000× THICKER» на «hair» | наезд → стоп → рывок на «ten» и «hair» + удары ×2 | — | 10 NM · HUMAN HAIR = 10,000× THICKER |  |
| 130 | 4:21.2 | Intel's own schedule said 2016. | T-doc | шаблон план-график Intel | 2.5 | лист «INTEL ROADMAP»; на «2016» маркер подсвечивает «10 NM — 2016» | наезд → стоп → рывок на «2016» + удары ×1 | — | INTEL ROADMAP · 10 NM — 2016 | к#107, 113 |
| 131 | 4:23.7 | Then 2017. | T-year | шаблон календарь | 1.4 | листки «2016 → 2017» срываются; на «2017» встаёт последний | статично (стоп) | — | 2016 → 2017 | к#107, 113 |
| 132 | 4:25.2 | Then 2019. | L09-intel-fab | средний инженер Intel с табличкой | 1.4 | на «2019» инженер переворачивает табличку на станке «2019» (лицо: nervous) | наезд → стоп → рывок на «2019» | INTEL ENGINEER |  | к#107, 113 |
| 133 | 4:26.6 | It finally shipped in volume at the end of 2019. | 3D-conveyor | 3D конвейер чипов | 2.9 | по ленте едут чипы «10 NM»; подпись «ICE LAKE · LATE 2019» | проезд → стоп → рывок на «finally» | — | 10 NM · ICE LAKE · LATE 2019 | к#107, 113 |
| 134 | 4:29.5 | Three years late. | T-number | шаблон цифра | 1.2 | на «Three» впечатывается «10 nm: 2016 → 2019»; подпись «3 YEARS LATE» | наезд → стоп → рывок на «Three» | — | 10 nm: 2016 → 2019 · 3 YEARS LATE | к#107, 113 |
| 135 | 4:30.7 | In chips, three years is a lifetime. | L09-intel-fab | крупно инженер Intel ждёт у станка | 2.5 | на «lifetime» станок зарастает паутиной, часы «3 YEARS» (лицо: sad) | наезд → стоп → рывок на «lifetime» + удары ×1 | INTEL ENGINEER | 3 YEARS |  |
| 136 | 4:33.2 | Why? | T-card | шаблон карточка | 0.9 | карточка «Why?» | статично (стоп) | — | Why? |  |
| 137 | 4:34.2 | Intel tried to make switches smaller with old tools. | L09-intel-fab | вставка старые инструменты | 3.1 | на «old» лупа и напильник, ярлык «OLD TOOLS» | наезд → стоп → рывок на «old» + удары ×2 | — | OLD TOOLS | к#112, 118 |
| 138 | 4:37.2 | Meanwhile, a company in Taiwan, TSMC, | T-map | шаблон карта Тайвань | 3.1 | на «Taiwan» булавка «TAIWAN»; на «TSMC» над ней ярлык «TSMC» | наезд → стоп → рывок на «Taiwan» и «TSMC» + удары ×1 | — | TAIWAN | к#62–64 |
| 139 | 4:40.3 | bought new, insanely expensive machines | L10-tsmc-fab | общий цех TSMC с машиной | 2.3 | на «expensive» на машине ценник «INSANELY EXPENSIVE» | проезд → стоп → рывок на «expensive» + удары ×1 | — | INSANELY EXPENSIVE | к#112, 118 |
| 140 | 4:42.6 | EUV, that print with light so precise, | L10-tsmc-fab | вставка луч в машине | 2.5 | на «light» внутри вспыхивает луч; ярлык «EUV — EXTREME ULTRAVIOLET» | наезд → стоп → рывок на «light» + удары ×1 | — | EUV — EXTREME ULTRAVIOLET | к#112, 118 |
| 141 | 4:45.1 | it's like writing your name on a grain of rice | L10-tsmc-fab | сверхкрупно рисовое зерно на пинцете | 2.0 | на «name» на зерне сама собой пишется «YOUR NAME»; на «rice» подпись «1 GRAIN OF RICE» | наезд → стоп → рывок на «name» и «rice» + удары ×2 | — | YOUR NAME · 1 GRAIN OF RICE |  |
| 142 | 4:47.1 | from orbit. | T-map | шаблон карта Земля с орбиты | 1.2 | Земля целиком; на «orbit» над ней пролетает спутник, луч к Тайваню; подпись «FROM ORBIT» | наезд → стоп → рывок на «orbit» | — | FROM ORBIT |  |
| 143 | 4:48.3 | TSMC ENGINEER: We bought the laser. | L10-tsmc-fab | средний инженер TSMC у машины | 1.3 | гладит машину (лицо: smug); подпись «TSMC · TAIWAN» | медленный наезд + удары ×1 | TSMC ENGINEER | TSMC · TAIWAN | к#112, 118 |
| 144 | 4:49.6 | INTEL ENGINEER: We bought… more coffee. | L09-intel-fab | крупно инженер Intel с кружкой | 2.3 | на «coffee» ставит кружку «MORE COFFEE» к пяти пустым (лицо: nervous) | наезд → стоп → рывок на «coffee» + удары ×1 | INTEL ENGINEER | MORE COFFEE | к#112, 118 |
| 145 | 4:52.0 | TSMC jumped ahead. | T-chart | шаблон график TSMC | 1.6 | на «ahead» линия «TSMC» уходит вверх | наезд → стоп → рывок на «ahead» | — | TSMC | к#121–126 |
| 146 | 4:53.5 | Then in 2020, | T-year | шаблон календарь | 1.4 | на «2020» на гвоздь падает листок «2020» | статично (стоп) | — |  | к#117 |
| 147 | 4:54.9 | Intel admitted that the next step would be late too. | T-doc | шаблон план-график Intel | 2.8 | лист «INTEL ROADMAP · JULY 2020»; на «late» штамп «DELAYED» | наезд → стоп → рывок на «late» + удары ×2 | — | INTEL ROADMAP · JULY 2020 · DELAYED | к#117 |
| 148 | 4:57.7 | Investors panicked. | L17-trading | средний трейдеры | 1.4 | на «panicked» трейдеры хватаются за головы; табло «INTC ▼» (лицо: shock) | наезд → стоп → рывок на «panicked» | TRADERS | INTC ▼ |  |
| 149 | 4:59.1 | For fifty years, Intel's factories were its … | L09-intel-fab | общий цех сияет | 3.6 | на «superpower» над воротами загорается вывеска «SUPERPOWER» | отъезд → стоп → рывок на «superpower» + удары ×1 | — | SUPERPOWER |  |
| 150 | 5:02.7 | Now they were its weakness. | L09-intel-fab | крупно тот же цех ночью | 1.8 | на «weakness» лампы гаснут рядами; вывеска переворачивается «WEAKNESS» | наезд → стоп → рывок на «weakness» + удары ×1 | — | WEAKNESS |  |
| 151 | 5:04.5 | And its most famous customer was watching. | L04-apple-office | средний Кук у окна с биноклем | 2.3 | на «watching» Кук опускает бинокль (лицо: stone) | резкий наезд → стоп → рывок на «watching» · BUT-акцент + удары ×1 | COOK |  | к#157–158, 169–170 |

### Гл. 5. Miss #4: Apple Walks Out — 5:06.8, 26 планов, 49.7 с, 31.4 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 152 | 5:06.8 | Apple had been putting | T-title | шаблон титр | 1.9 | засвет в белое → титр «5. MISS #4: APPLE WALKS OUT»; под титром листок «2006» | статично (стоп) | — | 5. MISS #4: APPLE WALKS OUT · 2006 |  |
| 153 | 5:08.7 | Intel chips in every Mac since 2006. | L04-apple-office | вставка MacBook на столе | 3.2 | на «Mac» на крышке стикер «INTEL INSIDE»; подпись «2006–2020» | наезд → стоп → рывок на «Mac» + удары ×1 | — | INTEL INSIDE · 2006–2020 | к#157–158, 169–170 |
| 154 | 5:11.9 | Then, in June 2020, | T-year | шаблон календарь | 2.2 | на «June» на гвоздь падает листок «JUNE 22, 2020» | статично (стоп) | — | JUNE 22, 2020 | к#157–158, 169–170 |
| 155 | 5:14.1 | Apple took the stage and said: we're leaving. | L12-wwdc | общий сцена WWDC | 2.7 | Кук выходит под прожектор; на «leaving» на экране «APPLE SILICON»; подпись «WWDC · JUNE 22, 2020» | панорама вправо → стоп → рывок на «leaving» + удары ×1 | COOK | APPLE SILICON · WWDC · JUNE 22, 2020 | к#157–158, 169–170 |
| 156 | 5:16.9 | In November came the M1 Apple's own chip. | L12-wwdc | вставка экран с чипом | 3.1 | на «M1» на экране встаёт чип «M1»; подпись «NOV 10, 2020» | наезд → стоп → рывок на «M1» + удары ×1 | — | NOV 10, 2020 | к#170–172, 177 |
| 157 | 5:20.0 | Built by… TSMC. | L10-tsmc-fab | средний инженер TSMC с коробкой | 2.5 | на «TSMC» кладёт чип «M1» в коробку «APPLE» (лицо: smug) | наезд → стоп → рывок на «TSMC» | TSMC ENGINEER | M1 · APPLE | к#170–172, 177 |
| 158 | 5:22.5 | Faster. | T-chart | шаблон столбики | 0.9 | на «Faster» столбик «M1» обгоняет | наезд → стоп → рывок на «Faster» | — | M1 | к#170–172, 177 |
| 159 | 5:23.4 | Cooler. | T-number | шаблон цифра | 0.7 | на «Cooler» впечатывается «COOLER»; подпись «M1 · 2020» | наезд → стоп → рывок на «Cooler» | — | COOLER · M1 · 2020 | к#170–172, 177 |
| 160 | 5:24.1 | Way longer battery. | L05-kitchen | вставка ноутбук на столе | 1.4 | на «battery» значок батареи «100%» не убывает, часы бегут «10 H» | наезд → стоп → рывок на «battery» | — | 100% · 10 H | к#170–172, 177 |
| 161 | 5:25.4 | In money, Apple was only a few percent of Intel's … | T-number | шаблон цифра | 3.3 | на «money» впечатывается «2–4%»; подпись «APPLE'S SHARE OF INTEL SALES · ESTIMATES» | наезд → стоп → рывок на «money» + удары ×2 | — | 2–4% · APPLE'S SHARE OF INTEL SALES · ESTIMATES |  |
| 162 | 5:28.7 | But in reputation? | L12-wwdc | общий зал WWDC | 2.0 | на «reputation» зал встаёт, вспышки | резкий наезд → стоп → рывок на «But» · BUT-акцент | — |  |  |
| 163 | 5:30.7 | Everyone saw it. | L20-newsroom | общий редакция | 1.1 | на «saw» все мониторы разом показывают «M1» | наезд → стоп → рывок на «saw» | — | M1 |  |
| 164 | 5:31.8 | The coolest computer company on Earth said: | L12-wwdc | средний Кук на сцене | 2.1 | на «coolest» прожектор вспыхивает; Кук держит MacBook (лицо: calm) | наезд → стоп → рывок на «coolest» + удары ×1 | COOK |  | к#170–172, 177 |
| 165 | 5:33.9 | we can do better without you. | L12-wwdc | вставка экран сцены | 2.1 | на «without» на экране стикер «INTEL INSIDE» отклеивается и падает | наезд → стоп → рывок на «without» + удары ×1 | — | INTEL INSIDE | к#170–172, 177 |
| 166 | 5:36.0 | One former Intel engineer later claimed | T-doc | шаблон интервью | 2.1 | лист «INTERVIEW · FORMER INTEL ENGINEER»; на «claimed» маркер подсвечивает «CLAIM» | наезд → стоп → рывок на «claimed» + удары ×1 | — | INTERVIEW · FORMER INTEL ENGINEER · CLAIM | к#173 |
| 167 | 5:38.2 | Apple had been Intel's number one bug reporter. | T-number | шаблон цифра | 3.0 | на «Apple» впечатывается «#1 BUG REPORTER»; подпись «APPLE · PER A FORMER INTEL ENGINEER» | наезд → стоп → рывок на «Apple» + удары ×1 | — | #1 BUG REPORTER · APPLE · PER A FORMER INTEL ENGINEER | к#173 |
| 168 | 5:41.2 | APPLE ENGINEER: Found another bug. | L04-apple-office | средний инженер Apple с банкой | 1.4 | в банке жук; на «bug» наклеивает ярлык «BUG #…» (лицо: annoyed) | наезд → стоп → рывок на «bug» + удары ×1 | APPLE ENGINEER | BUG #… | к#173 |
| 169 | 5:42.6 | INTEL ENGINEER: Thanks! | L09-intel-fab | крупно инженер Intel | 0.8 | принимает банку (лицо: smile) | медленный наезд | INTEL ENGINEER |  |  |
| 170 | 5:43.4 | APPLE ENGINEER: That's the last one. We're out. | L04-apple-office | средний инженер Apple уходит | 2.4 | на «out» захлопывает ноутбук и уходит (лицо: smug) | наезд → стоп → рывок на «out» + удары ×1 | APPLE ENGINEER |  |  |
| 171 | 5:45.9 | So let's count. | T-card | шаблон карточка | 1.0 | карточка «So let's count.» | статично (стоп) | — | So let's count. |  |
| 172 | 5:46.9 | The phone missed. | L04-apple-office | вставка iPhone на столе | 1.5 | на «missed» штамп «MISSED» | наезд → стоп → рывок на «missed» | — | MISSED |  |
| 173 | 5:48.4 | Graphics and AI missed. | L07-siggraph | вставка сцена с экраном | 2.0 | экран «LARRABEE»; на «missed» штамп «MISSED» | наезд → стоп → рывок на «missed» | — | LARRABEE · MISSED |  |
| 174 | 5:50.4 | Factories behind. | L09-intel-fab | общий цех | 1.6 | на «behind» штамп «BEHIND» | наезд → стоп → рывок на «behind» | — | BEHIND |  |
| 175 | 5:52.0 | Apple gone. | L12-wwdc | общий пустая сцена | 1.7 | на «gone» штамп «GONE» | наезд → стоп → рывок на «gone» | — | GONE |  |
| 176 | 5:53.8 | Intel needed a hero. | L03-intel-ceo | общий пустое кресло CEO | 1.5 | кресло в луче; на «hero» на кресло падает красный плащ | наезд → стоп → рывок на «hero» | — |  |  |
| 177 | 5:55.3 | And it called back an old one. | L03-intel-ceo | вставка звонящий телефон | 1.3 | на «old» на экране телефона «CALLING: PAT» | резкий наезд → стоп → рывок на «old» · BUT-акцент + удары ×1 | — |  | к#36–38 |

### Гл. 6. The Savior — 5:56.6, 41 планов, 80.9 с, 30.4 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 178 | 5:56.6 | February 2021. | T-title | шаблон титр | 2.7 | засвет в белое → титр «6. THE SAVIOR»; под титром листок «FEB 2021» | статично (стоп) | — | 6. THE SAVIOR · FEB 2021 | к#36–38 |
| 179 | 5:59.2 | Pat Gelsinger becomes CEO. | L03-intel-ceo | средний Гелсингер входит | 2.0 | на «CEO» вешает пиджак на кресло (лицо: happy); подпись «PAT GELSINGER — INTEL CEO» | наезд → стоп → рывок на «CEO» | GELSINGER | PAT GELSINGER — INTEL CEO | к#36–38 |
| 180 | 6:01.2 | He joined Intel at eighteen | T-number | шаблон цифра | 1.2 | цифра досчитывает к «18» на «eighteen»; подпись «JOINED INTEL AT» | наезд → стоп → рывок на «eighteen» + удары ×1 | — | 18 · JOINED INTEL AT | к#42–43 |
| 181 | 6:02.4 | and led the design of the legendary 486 chip. | L01-intel71 | вставка чип 486 на столе | 3.5 | на «486» на чипе проступает «INTEL 486» | наезд → стоп → рывок на «486» + удары ×2 | — | INTEL 486 | к#42–43 |
| 182 | 6:05.8 | Engineers loved him. | L09-intel-fab | общий инженеры аплодируют | 1.3 | на «loved» инженеры поднимают кружки (лицо: delight) | наезд → стоп → рывок на «loved» | INTEL ENGINEER |  | к#43–45 |
| 183 | 6:07.1 | A month later, he goes on camera | L13-idm-studio | общий студия вебкаста | 1.4 | камеры и свет; на «camera» загорается лампа «ON AIR»; подпись «MARCH 23, 2021» | панорама влево → стоп → рывок на «camera» + удары ×1 | — | ON AIR · MARCH 23, 2021 | к#2, 10–11, 48, 82 |
| 184 | 6:08.5 | with a giant plan. | L13-idm-studio | вставка экран студии | 1.4 | на «plan» на экране встаёт «IDM 2.0» | наезд → стоп → рывок на «plan» | — | IDM 2.0 | к#2, 10–11, 48, 82 |
| 185 | 6:09.9 | GELSINGER: We will build chips for everyone. | L13-idm-studio | средний Гелсингер к камере | 2.5 | на «everyone» на экранах «FOR EVERYONE» (лицо: happy) | наезд → стоп → рывок на «everyone» + удары ×1 | GELSINGER | FOR EVERYONE | к#2, 10–11, 48, 82 |
| 186 | 6:12.4 | Even for our rivals. | L13-idm-studio | крупно Гелсингер | 1.7 | на «rivals» на боковых экранах «RIVALS TOO» (лицо: smile) | наезд → стоп → рывок на «rivals» | GELSINGER | RIVALS TOO | к#2, 10–11, 48, 82 |
| 187 | 6:14.1 | Intel would become a factory for hire, | L09-intel-fab | общий ворота фабрики | 2.1 | на «hire» над воротами вывеска «FOUNDRY — FOR HIRE» | наезд → стоп → рывок на «hire» + удары ×1 | — | FOUNDRY — FOR HIRE | к#50–51, 56–59 |
| 188 | 6:16.2 | like TSMC. | T-split | шаблон сплит TSMC / INTEL | 1.3 | окно «INTEL FOUNDRY» на «like»; окно «= TSMC» на «TSMC» | наезд → стоп → рывок на «like» и «TSMC» | — | INTEL FOUNDRY · = TSMC | к#62–64 |
| 189 | 6:17.6 | Twenty billion for new fabs in Arizona. | L14-fab-site | общий стройка фабрики | 2.3 | на «Twenty» над стройкой ярлык «$20 BILLION»; подпись «ARIZONA» | проезд → стоп → рывок на «Twenty» + удары ×1 | — | $20 BILLION · ARIZONA | к#91–92, 128–131 |
| 190 | 6:19.9 | Then Ohio. | T-map | шаблон карта США | 0.9 | булавка «ARIZONA» стоит; на «Ohio» встаёт «OHIO» | наезд → стоп → рывок на «Ohio» | — | ARIZONA · OHIO | к#187–198 |
| 191 | 6:20.8 | Then Europe. | T-number | шаблон цифра | 0.9 | на «Then» впечатывается «EUROPE»; подпись «GERMANY · POLAND» | наезд → стоп → рывок на «Then» | — | EUROPE · GERMANY · POLAND | к#187–198 |
| 192 | 6:21.7 | In total, Intel said it planned to invest | L14-fab-site | вставка кран с табличкой | 1.8 | на «planned» кран поднимает табличку «PLAN» | наезд → стоп → рывок на «planned» + удары ×1 | — | PLAN | к#93, 198 |
| 193 | 6:23.5 | more than a hundred billion dollars in America. | T-number | шаблон цифра | 2.7 | цифра досчитывает к «$100 BILLION» на «billion»; подпись «MORE THAN · IN AMERICA» | наезд → стоп → рывок на «billion» + удары ×1 | — | $100 BILLION · MORE THAN · IN AMERICA | к#93, 198 |
| 194 | 6:26.2 | Washington loved it. | L15-congress | общий зал Конгресса | 1.2 | на «loved» конгрессмены аплодируют | наезд → стоп → рывок на «loved» | CONGRESS |  | к#87, 90 |
| 195 | 6:27.4 | Almost eight billion dollars in CHIPS Act grants. | T-number | шаблон цифра | 2.5 | цифра досчитывает к «$7.86 BILLION» на «billion»; подпись «CHIPS ACT GRANTS» | наезд → стоп → рывок на «billion» + удары ×1 | — | $7.86 BILLION · CHIPS ACT GRANTS | к#87, 90 |
| 196 | 6:29.9 | Investors loved it. | L17-trading | средний трейдеры у табло | 1.1 | на «loved» табло зеленеет «INTC ▲» (лицо: happy) | наезд → стоп → рывок на «loved» | TRADERS | INTC ▲ | к#99 |
| 197 | 6:31.0 | For a moment, it looked like the king was back on … | L03-intel-ceo | общий Гелсингер в кресле | 2.9 | Гелсингер садится в кресло; на «throne» на голову опускается корона (лицо: happy) | наезд → стоп → рывок на «throne» + удары ×2 | GELSINGER |  |  |
| 198 | 6:33.9 | But a factory for hire needs one thing. | L09-intel-fab | общий пустой цех | 2.7 | на «hire» вывеска «FOR HIRE» качается в пустом цеху | резкий наезд → стоп → рывок на «But» · BUT-акцент + удары ×1 | — | FOR HIRE | к#137–139 |
| 199 | 6:36.6 | Customers. | T-card | шаблон карточка | 0.8 | карточка «Customers.» | статично (стоп) | — | Customers. | к#137–139 |
| 200 | 6:37.4 | And customers were nervous. | L06-intel-board | средний клиентка с папкой | 1.5 | прижимает папку к груди (лицо: nervous) | медленный наезд | CUSTOMER |  | к#149–156 |
| 201 | 6:38.9 | Would you hand your secret designs to the company … | L06-intel-board | вставка папка над столом | 3.3 | на «hand» на стол ложится папка «SECRET DESIGN»; на «competes» с другой стороны стола тянется рука с бейджем «INTEL» | наезд → стоп → рывок на «hand» и «competes» + удары ×2 | — | SECRET DESIGN · INTEL | к#156–157 |
| 202 | 6:42.2 | CUSTOMER: So you'll make my chip… | L06-intel-board | крупно клиентка | 1.3 | клиентка кладёт папку на стол (лицо: question) | медленный наезд + удары ×1 | CUSTOMER |  | к#156–157 |
| 203 | 6:43.5 | INTEL: Yes! | L06-intel-board | средний продавец Intel | 0.7 | тянется к папке (лицо: delight) | медленный наезд | INTEL |  |  |
| 204 | 6:44.2 | CUSTOMER: …and also sell a chip against it? | L06-intel-board | крупно клиентка | 1.9 | прищуривается и забирает папку (лицо: annoyed) | медленный наезд + удары ×1 | CUSTOMER |  | к#156–157 |
| 205 | 6:46.1 | INTEL: …Yes. | L06-intel-board | средний продавец Intel | 1.0 | улыбка застывает (лицо: nervous) | медленный наезд | INTEL |  |  |
| 206 | 6:47.0 | August 2024. | T-year | шаблон календарь | 2.2 | на «August» на гвоздь падает листок «AUG 2024» | статично (стоп) | — | AUG 2024 | к#200–201 |
| 207 | 6:49.2 | Intel cuts about fifteen percent of its workers. | T-number | шаблон цифра | 2.9 | цифра падает к «−15%» на «fifteen»; подпись «OF ITS WORKERS» | наезд → стоп → рывок на «fifteen» + удары ×1 | — | −15% · OF ITS WORKERS | к#200–201 |
| 208 | 6:52.2 | Fifteen thousand people. | L16-corridor | общий сотрудники в коридоре | 1.8 | сотрудники с коробками идут к выходу; на «thousand» ярлык «15,000» | проезд → стоп → рывок на «thousand» | STAFF | 15,000 | к#200–201 |
| 209 | 6:53.9 | The stock falls twenty-six percent in a day. | T-chart | шаблон график INTC (−26%) | 3.0 | на «falls» линия обрывается; табличка «−26% IN A DAY» | наезд → стоп → рывок на «falls» + удары ×1 | — | −26% IN A DAY | к#204 |
| 210 | 6:56.9 | Its worst day in fifty years. | L17-trading | общий табло | 2.1 | на «worst» табло красное «INTC ▼»; на «fifty» ярлык «WORST DAY IN 50 YEARS» | наезд → стоп → рывок на «worst» и «fifty» + удары ×1 | — | INTC ▼ · WORST DAY IN 50 YEARS | к#204 |
| 211 | 6:59.0 | In November, Intel is kicked out of the Dow Jones, | T-doc | шаблон список Dow Jones | 3.4 | список «DOW JONES INDUSTRIAL AVERAGE»; на «kicked» вычёркивается «INTEL» | наезд → стоп → рывок на «kicked» + удары ×2 | — | DOW JONES INDUSTRIAL AVERAGE · INTEL |  |
| 212 | 7:02.4 | where it had been since 1999. | T-year | шаблон календарь | 2.4 | листки «1999 → 2009 → 2019 → 2024» срываются; на «1999» встаёт первый | статично (стоп) | — | 1999 → 2009 → 2019 → 2024 |  |
| 213 | 7:04.8 | Its replacement? | L17-trading | вставка табло Dow | 1.4 | на «replacement» табло мигает «DOW: ?» | наезд → стоп → рывок на «replacement» | — | DOW: ? |  |
| 214 | 7:06.2 | Nvidia. | T-doc | шаблон список Dow Jones | 0.9 | список «DOW JONES INDUSTRIAL AVERAGE»; на «Nvidia» штамп «NVIDIA» | наезд → стоп → рывок на «Nvidia» | — | DOW JONES INDUSTRIAL AVERAGE · NVIDIA |  |
| 215 | 7:07.1 | That year, Intel lost almost nineteen billion … | T-number | шаблон цифра | 3.5 | цифра падает к «−$18.8 BILLION» на «nineteen»; подпись «2024 LOSS» | наезд → стоп → рывок на «nineteen» + удары ×1 | — | −$18.8 BILLION · 2024 LOSS |  |
| 216 | 7:10.6 | mostly on write-downs. | T-doc | шаблон отчёт | 1.9 | лист «INTEL ANNUAL REPORT 2024»; на «write-downs» маркер подсвечивает «WRITE-DOWNS» | наезд → стоп → рывок на «write-downs» | — | INTEL ANNUAL REPORT 2024 · WRITE-DOWNS |  |
| 217 | 7:12.5 | In December, Gelsinger is out. | L18-press | общий пресс-центр | 2.3 | пустая трибуна; на «out» с неё снимают табличку «PAT GELSINGER»; подпись «DEC 1, 2024» | наезд → стоп → рывок на «out» + удары ×1 | — | PAT GELSINGER · DEC 1, 2024 | к#206–208 |
| 218 | 7:14.9 | The savior lasted less time than most phone … | T-split | шаблон сплит спаситель / договор | 2.6 | окно «SAVIOR» на «savior»; окно «PHONE CONTRACT» на «contracts» | наезд → стоп → рывок на «savior» и «contracts» + удары ×2 | — | SAVIOR · PHONE CONTRACT | к#206–208 |

### Гл. 7. New Boss, New Owners — 7:17.4, 27 планов, 60.5 с, 26.8 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 219 | 7:17.4 | March 2025. | T-title | шаблон титр | 2.9 | засвет в белое → титр «7. NEW BOSS, NEW OWNERS»; под титром листок «MAR 2025» | статично (стоп) | — | 7. NEW BOSS, NEW OWNERS · MAR 2025 |  |
| 220 | 7:20.3 | The new CEO is Lip-Bu Tan, | L03-intel-ceo | средний Тан за столом | 2.4 | на «Tan» поднимает глаза (лицо: calm); подпись «LIP-BU TAN — INTEL CEO» | наезд → стоп → рывок на «Tan» + удары ×1 | TAN | LIP-BU TAN — INTEL CEO |  |
| 221 | 7:22.8 | a veteran chip investor. | L03-intel-ceo | вставка стол Тана | 1.5 | на «investor» на столе папки «PORTFOLIO» и россыпь чипов | наезд → стоп → рывок на «investor» | TAN | PORTFOLIO |  |
| 222 | 7:24.3 | His message is cold. | L03-intel-ceo | крупно Тан | 1.7 | на «cold» по стеклу окна ползёт иней (лицо: stone) | наезд → стоп → рывок на «cold» | TAN |  |  |
| 223 | 7:26.0 | "I do not subscribe to the belief that if you … | T-card | шаблон карточка | 3.4 | карточка «"I do not subscribe to the belief that if you build it, they will come." — LIP-BU TAN» | статично (стоп) | — | "I do not subscribe to the belief that if you build it, they will come." — LIP-BU TAN |  |
| 224 | 7:29.5 | No customers no new factory. | L14-fab-site | общий ворота стройки | 2.4 | на «factory» ворота закрываются, табличка «NO CUSTOMERS — NO FAB» | наезд → стоп → рывок на «factory» + удары ×1 | — | NO CUSTOMERS — NO FAB | к#137–139 |
| 225 | 7:31.9 | Projects in Germany and Poland frozen. | T-split | шаблон сплит Германия / Польша | 2.5 | окно «GERMANY» на «Germany»; окно «POLAND» на «Poland»; на «frozen» по обоим окнам штамп «FROZEN» | наезд → стоп → рывок на «Germany» и «Poland» + удары ×1 | — | GERMANY · POLAND · FROZEN |  |
| 226 | 7:34.4 | Then, in August, President Trump | L19-oval | общий Трамп за столом с телефоном | 2.0 | Трамп печатает в телефоне; подпись «DONALD TRUMP — US PRESIDENT»; подпись «AUG 7, 2025» | медленный наезд + удары ×1 | TRUMP | DONALD TRUMP — US PRESIDENT · AUG 7, 2025 |  |
| 227 | 7:36.4 | calls Tan "highly CONFLICTED" | T-xpost | шаблон пост Truth Social (CONFLICTED) | 1.6 | пост; на «CONFLICTED» подсвечивается «highly CONFLICTED» | наезд → стоп → рывок на «CONFLICTED» | TRUMP (post, mute) | highly CONFLICTED |  |
| 228 | 7:38.0 | and demands that he resign, | L03-intel-ceo | крупно Тан с телефоном | 1.5 | на «resign» Тан читает пост (лицо: worried) | наезд → стоп → рывок на «resign» + удары ×1 | TAN |  |  |
| 229 | 7:39.6 | over his ties to China. | T-map | шаблон карта Китай | 1.9 | на «China» булавка «CHINA»; подпись «TRUMP: TIES TO CHINA» | наезд → стоп → рывок на «China» + удары ×1 | — | CHINA · TRUMP: TIES TO CHINA |  |
| 230 | 7:41.4 | A week later, they meet at the White House. | L19-oval | общий Трамп и Тан | 2.3 | на «meet» Тан входит, Трамп встаёт; вспышка фотографа | наезд → стоп → рывок на «meet» + удары ×2 | TRUMP, TAN, PHOTOGRAPHER |  |  |
| 231 | 7:43.7 | And they walk out with a deal nobody expected. | L19-oval | средний Трамп и Тан | 2.6 | на «deal» рукопожатие, между ними папка «DEAL»; на «nobody» вспышки | наезд → стоп → рывок на «deal» и «nobody» + удары ×2 | TRUMP, TAN | DEAL |  |
| 232 | 7:46.3 | The US government buys almost ten percent of Intel. | T-number | шаблон цифра | 3.3 | цифра досчитывает к «9.9%» на «ten»; подпись «OF INTEL · US GOVERNMENT» | наезд → стоп → рывок на «ten» + удары ×2 | — | 9.9% · OF INTEL · US GOVERNMENT |  |
| 233 | 7:49.6 | Paid for with money that was already promised to … | T-doc | шаблон документ гранта | 3.4 | лист «CHIPS ACT GRANTS»; на «grants» штамп «→ SHARES» | наезд → стоп → рывок на «grants» + удары ×2 | — | CHIPS ACT GRANTS · → SHARES | к#87, 90 |
| 234 | 7:53.1 | So instead of a gift, Washington took a piece of … | L19-oval | вставка торт на столе | 3.4 | на «gift» с торта «INTEL» слетает подарочный бант; на «piece» дядя Сэм отрезает кусок | наезд → стоп → рывок на «gift» и «piece» + удары ×2 | UNCLE SAM | INTEL |  |
| 235 | 7:56.4 | Like a parent who lends you money | L05-kitchen | средний дядя Сэм и зритель | 1.7 | на «lends» дядя Сэм протягивает зрителю купюру (лицо: smile) | наезд → стоп → рывок на «lends» + удары ×1 | UNCLE SAM, VIEWER |  |  |
| 236 | 7:58.2 | and then moves into your spare room. | L05-kitchen | общий кухня | 1.6 | на «moves» дядя Сэм вкатывает чемодан; на «room» вешает на дверь табличку «UNCLE SAM'S ROOM» | наезд → стоп → рывок на «moves» и «room» + удары ×1 | UNCLE SAM | UNCLE SAM'S ROOM |  |
| 237 | 7:59.8 | SoftBank puts in two billion. | T-number | шаблон цифра | 1.8 | цифра досчитывает к «$2 BILLION» на «billion»; подпись «SOFTBANK» | наезд → стоп → рывок на «billion» + удары ×1 | — | $2 BILLION · SOFTBANK |  |
| 238 | 8:01.6 | And in September another investor. | L03-intel-ceo | общий кабинет Тана | 2.4 | на «September» стук в дверь; подпись «SEPT 18, 2025»; на «investor» дверь открывается, зелёный свет | наезд → стоп → рывок на «September» и «investor» + удары ×1 | TAN | SEPT 18, 2025 |  |
| 239 | 8:04.0 | Nvidia. | L03-intel-ceo | средний Дженсен в дверях | 1.0 | на «Nvidia» силуэт в кожанке шагает в кабинет; подпись «JENSEN HUANG — NVIDIA CEO» | наезд → стоп → рывок на «Nvidia» | JENSEN | JENSEN HUANG — NVIDIA CEO |  |
| 240 | 8:05.0 | Five billion dollars. | T-number | шаблон цифра | 1.8 | на «billion» встаёт «$5 BILLION»; подпись «NVIDIA → INTEL» | наезд → стоп → рывок на «billion» | — | $5 BILLION · NVIDIA → INTEL |  |
| 241 | 8:06.8 | Remember? Twenty years ago, Intel could have … | L06-intel-board | вставка флэшбэк 2005 папка | 3.6 | сепия; на «Remember» папка «NVIDIA — $20B» со штампом «NO, THANKS»; на «bought» штамп вспыхивает | наезд → стоп → рывок на «Remember» и «bought» + удары ×2 | — | NVIDIA — $20B · NO, THANKS | к#28–30 |
| 242 | 8:10.4 | Now Nvidia was buying a piece of Intel. | L03-intel-ceo | вставка стол Тана чек | 2.2 | на «buying» на стол ложится чек «$5 BILLION» | наезд → стоп → рывок на «buying» + удары ×1 | TAN | $5 BILLION |  |
| 243 | 8:12.6 | JENSEN: Hi. I'm here to help. | L03-intel-ceo | средний Дженсен | 1.7 | машет рукой (лицо: smile) | медленный наезд + удары ×1 | JENSEN |  |  |
| 244 | 8:14.3 | TAN: …I hate this. | L03-intel-ceo | крупно Тан | 1.1 | смотрит на чек (лицо: annoyed) | медленный наезд | TAN |  |  |
| 245 | 8:15.4 | But then, something strange happened. | T-chart | шаблон график INTC (дно) | 2.5 | линия ползёт по дну; на «strange» дёргается вверх | резкий наезд → стоп → рывок на «But» · BUT-акцент + удары ×1 | — |  | к#7, 19 |

### Гл. 8. The Rocket — 8:17.9, 26 планов, 48.2 с, 32.4 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 246 | 8:17.9 | 2026. | T-title | шаблон титр | 2.3 | засвет в белое → титр «8. THE ROCKET»; под титром листок «2026» | статично (стоп) | — | 8. THE ROCKET · 2026 |  |
| 247 | 8:20.3 | AI gets a new trick "agents." | 3D-dc | 3D ряды стоек | 2.1 | на «agents» над стойками ярлык «AI AGENTS» | проезд → стоп → рывок на «agents» | — | AI AGENTS |  |
| 248 | 8:22.4 | Programs that don't just chat, they do tasks. | T-split | шаблон сплит чат / задачи | 3.0 | окно «CHAT» на «Programs»; окно «DO TASKS» на «tasks» | наезд → стоп → рывок на «Programs» и «tasks» + удары ×1 | — | CHAT · DO TASKS |  |
| 249 | 8:25.3 | And agents need lots of ordinary processors. | 3D-dc | 3D стойка крупно | 2.6 | на «processors» в стойке загораются ряды «CPU» | наезд → стоп → рывок на «processors» | — | CPU |  |
| 250 | 8:27.9 | The kind Intel makes. | 3D-conveyor | 3D конвейер чипов | 1.5 | на «Intel» по ленте едут чипы «INTEL CPU» | проезд → стоп → рывок на «Intel» | — | INTEL CPU |  |
| 251 | 8:29.5 | Tan says demand for data-center CPUs | L21-earnings | средний Тан у экрана | 1.9 | на «demand» на экране столбик «DEMAND» | наезд → стоп → рывок на «demand» + удары ×1 | TAN | DEMAND |  |
| 252 | 8:31.4 | is bigger than supply. | T-chart | шаблон столбики | 2.0 | на «bigger» столбик «DEMAND > SUPPLY» перерастает соседний | наезд → стоп → рывок на «bigger» | — | DEMAND > SUPPLY |  |
| 253 | 8:33.3 | April. | T-year | шаблон календарь | 0.7 | на «April» на гвоздь падает листок «APR 22, 2026» | статично (стоп) | — | APR 22, 2026 |  |
| 254 | 8:34.0 | Elon Musk says Tesla | T-phone | шаблон телефон звонок Tesla | 1.2 | экран звонка «TESLA EARNINGS CALL»; на «Musk» аватар-силуэт «ELON MUSK» (немой) | наезд → стоп → рывок на «Musk» | MUSK (avatar, mute) | TESLA EARNINGS CALL · ELON MUSK |  |
| 255 | 8:35.3 | will make chips on Intel's newest process. | T-number | шаблон цифра | 2.5 | на «make» впечатывается «INTEL 14A»; подпись «TESLA CHIPS · PER ELON MUSK» | наезд → стоп → рывок на «make» + удары ×1 | — | INTEL 14A · TESLA CHIPS · PER ELON MUSK |  |
| 256 | 8:37.8 | Intel itself says nothing. | L18-press | общий пустая трибуна | 1.7 | микрофоны, никого; на «nothing» табличка «NO COMMENT» | наезд → стоп → рывок на «nothing» | — | NO COMMENT |  |
| 257 | 8:39.4 | June. | T-year | шаблон календарь | 0.8 | на «June» на гвоздь падает листок «JUNE 18, 2026» | статично (стоп) | — | JUNE 18, 2026 |  |
| 258 | 8:40.2 | The Wall Street Journal reports | L20-newsroom | общий редакция | 1.0 | на «Journal» станок печатает полосу; подпись «THE WALL STREET JOURNAL» | наезд → стоп → рывок на «Journal» + удары ×1 | — | THE WALL STREET JOURNAL |  |
| 259 | 8:41.2 | Apple has agreed to have Intel make some of its … | T-doc | шаблон газетная полоса | 2.9 | полоса «THE WALL STREET JOURNAL»; на «agreed» маркер подсвечивает «APPLE → INTEL: SOME CHIPS»; на «chips» штамп «AS REPORTED BY THE WSJ» | наезд → стоп → рывок на «agreed» и «chips» + удары ×2 | — | THE WALL STREET JOURNAL · APPLE → INTEL: SOME CHIPS · AS REPORTED BY THE WSJ |  |
| 260 | 8:44.2 | Trump confirms it online. | T-xpost | шаблон пост Truth Social (Apple) | 1.4 | пост; на «online» подсвечивается «Apple agreed to work with Intel» | наезд → стоп → рывок на «online» | TRUMP (post, mute) | Apple agreed to work with Intel |  |
| 261 | 8:45.6 | Apple and Intel? | T-split | шаблон сплит APPLE / INTEL | 1.7 | окно «APPLE» на «Apple»; окно «INTEL» на «Intel» | наезд → стоп → рывок на «Apple» и «Intel» | — | APPLE · INTEL |  |
| 262 | 8:47.3 | Silence. | T-card | шаблон карточка | 0.9 | карточка «Silence.» | статично (стоп) | — | Silence. |  |
| 263 | 8:48.2 | The stock goes up, and up, and up. | T-chart | шаблон график INTC (ралли) | 2.5 | на каждое «up» линия делает рывок вверх | наезд → стоп → рывок на «up» + удары ×1 | — |  | к#99 |
| 264 | 8:50.7 | Almost four times higher in six months. | T-number | шаблон цифра | 2.4 | цифра досчитывает к «×4» на «four»; подпись «IN SIX MONTHS» | наезд → стоп → рывок на «four» + удары ×1 | — | ×4 · IN SIX MONTHS |  |
| 265 | 8:53.1 | If you had put a thousand dollars into Intel in … | L05-kitchen | средний зритель с копилкой | 2.3 | на «thousand» зритель опускает в копилку «INTC» купюры «$1,000»; подпись «JAN 2026» | наезд → стоп → рывок на «thousand» + удары ×2 | VIEWER | INTC · $1,000 · JAN 2026 |  |
| 266 | 8:55.4 | by June you'd have almost four thousand. | L05-kitchen | вставка копилка | 2.4 | на «four» копилка раздувается, ярлык «≈ $4,000» | наезд → стоп → рывок на «four» + удары ×1 | — | ≈ $4,000 |  |
| 267 | 8:57.8 | The government's stake was suddenly worth several … | L19-oval | средний дядя Сэм с калькулятором | 2.9 | на «several» на калькуляторе растёт «STAKE ▲» (лицо: delight) | наезд → стоп → рывок на «several» + удары ×2 | UNCLE SAM | STAKE ▲ |  |
| 268 | 9:00.7 | INVESTOR: Intel is back! | L17-trading | средний инвестор с телефоном | 1.5 | на «back» подбрасывает телефон (лицо: delight) | наезд → стоп → рывок на «back» | INVESTOR |  |  |
| 269 | 9:02.2 | AIDE: What changed? | L17-trading | крупно помощник | 1.0 | помощник чешет затылок (лицо: question) | медленный наезд | AIDE |  |  |
| 270 | 9:03.2 | INVESTOR: The chart! | L17-trading | вставка табло | 1.1 | инвестор тычет в табло «INTC ▲▲▲» (лицо: happy) | медленный наезд | INVESTOR | INTC ▲▲▲ |  |
| 271 | 9:04.3 | But a chart can go both ways. | T-chart | шаблон график INTC (пик) | 1.8 | линия на пике; на «both» замирает и клонится вниз | резкий наезд → стоп → рывок на «But» · BUT-акцент + удары ×1 | — |  | к#7, 19 |

### Гл. 9. The Crash — 9:06.1, 27 планов, 58.6 с, 27.6 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 272 | 9:06.1 | October twenty-ninth. | T-title | шаблон титр | 2.7 | засвет в белое → титр «9. THE CRASH»; под титром листок «OCT 29, 2026» | статично (стоп) | — | 9. THE CRASH · OCT 29, 2026 |  |
| 273 | 9:08.8 | Intel's quarter is actually good. | L21-earnings | общий звонок с инвесторами | 1.8 | Тан у спикерфона; на «good» на экране «Q3 2026 ✓» | наезд → стоп → рывок на «good» + удары ×1 | INVESTOR, TAN | Q3 2026 ✓ |  |
| 274 | 9:10.6 | Data-center sales up about eighty percent. | T-number | шаблон цифра | 3.0 | цифра досчитывает к «+80%» на «sales»; подпись «DATA-CENTER SALES» | наезд → стоп → рывок на «sales» + удары ×1 | — | +80% · DATA-CENTER SALES |  |
| 275 | 9:13.6 | And then Intel tells investors what comes next. | L21-earnings | средний Тан у экрана | 2.6 | на «next» Тан переключает слайд «NEXT QUARTER» (лицо: worried) | наезд → стоп → рывок на «next» + удары ×1 | TAN | NEXT QUARTER |  |
| 276 | 9:16.2 | The next quarter will be weaker than everyone hoped. | T-chart | шаблон столбики | 2.4 | на «weaker» столбик «$15–16B» не дотягивает до черты «~$17B HOPED» | наезд → стоп → рывок на «weaker» + удары ×2 | — | $15–16B · ~$17B HOPED |  |
| 277 | 9:18.6 | PC sales are shrinking | L02-pcstore | общий полупустой магазин | 1.6 | на «shrinking» ценник «PC SALES ▼» | панорама вправо → стоп → рывок на «shrinking» | — | PC SALES ▼ | к#34, 94–95 |
| 278 | 9:20.2 | AI data centers are eating the memory, | 3D-dc | 3D стойки AI | 2.1 | на «eating» стойки «AI» втягивают плашки «MEMORY» | наезд → стоп → рывок на «eating» | — | AI · MEMORY |  |
| 279 | 9:22.3 | so PCs get pricier. | L02-pcstore | вставка ценник на ПК | 1.5 | на «pricier» ценник перечёркивается, новый «$$$» | наезд → стоп → рывок на «pricier» | — | $$$ |  |
| 280 | 9:23.8 | And an accident at a factory in Israel | L22-fab-israel | общий фабрика ночью | 1.9 | маячки у ворот; на «Israel» подпись «ISRAEL · INTEL FAB» | медленный наезд | — | ISRAEL · INTEL FAB |  |
| 281 | 9:25.7 | will cost about three hundred million. | T-number | шаблон цифра | 2.3 | цифра досчитывает к «$300 MILLION» на «million»; подпись «ACCIDENT COST» | наезд → стоп → рывок на «million» + удары ×1 | — | $300 MILLION · ACCIDENT COST |  |
| 282 | 9:28.0 | TAN: Good news and bad news. | L21-earnings | средний Тан | 2.2 | Тан у спикерфона (лицо: nervous) | медленный наезд + удары ×1 | TAN |  |  |
| 283 | 9:30.2 | INVESTOR: Good news first. | L21-earnings | крупно инвестор на экране | 1.3 | инвестор в окне видеосвязи (лицо: smile) | медленный наезд | INVESTOR |  |  |
| 284 | 9:31.5 | TAN: That was the good news. | L21-earnings | средний Тан | 1.4 | Тан снимает очки (лицо: sad) | медленный наезд + удары ×1 | TAN |  |  |
| 285 | 9:32.8 | The next day, minus twenty-nine percent. | T-chart | шаблон график INTC (обвал) | 3.2 | на «minus» линия обрывается в пропасть; табличка «−29% · OCT 30» | наезд → стоп → рывок на «minus» + удары ×1 | — | −29% · OCT 30 | к#16–20 |
| 286 | 9:36.1 | That thousand dollars from June? | L05-kitchen | средний зритель с копилкой | 2.3 | копилка «≈ $4,000» (лицо: worried) | медленный наезд + удары ×1 | VIEWER | ≈ $4,000 |  |
| 287 | 9:38.4 | By late November, it's worth less than four hundred. | L05-kitchen | вставка копилка сдувается | 3.5 | на «four» купюры улетают, ярлык «< $400» | наезд → стоп → рывок на «four» + удары ×2 | — | < $400 |  |
| 288 | 9:41.9 | The worst day since 1974. | T-number | шаблон цифра | 3.2 | на «worst» впечатывается «WORST DAY SINCE 1974»; подпись «OCT 30, 2026 · −29%» | наезд → стоп → рывок на «worst» + удары ×1 | — | WORST DAY SINCE 1974 · OCT 30, 2026 · −29% | к#16–20 |
| 289 | 9:45.1 | November. | T-year | шаблон календарь | 0.9 | на «November» на гвоздь падает листок «NOV 2026» | статично (стоп) | — | NOV 2026 |  |
| 290 | 9:46.0 | Shareholders sue Tan and the finance chief. | T-doc | шаблон иск | 2.3 | иск «U.S. DISTRICT COURT»; на «sue» подсвечивается «SHAREHOLDERS v. INTEL»; на «chief» штамп «ALLEGATIONS · NOT PROVEN» | наезд → стоп → рывок на «sue» и «chief» + удары ×1 | — | U.S. DISTRICT COURT · SHAREHOLDERS v. INTEL · ALLEGATIONS · NOT PROVEN |  |
| 291 | 9:48.3 | New layoffs. | L16-corridor | средний сотрудник с коробкой | 1.0 | на «layoffs» в коробку падает бейдж «INTEL» | наезд → стоп → рывок на «layoffs» | STAFF | INTEL | к#200–201 |
| 292 | 9:49.3 | Then Tan announces the first customer | L18-press | средний Тан на трибуне | 1.8 | вспышки; на «first» поднимает палец; подпись «NOV 18, 2026» | наезд → стоп → рывок на «first» + удары ×1 | TAN | NOV 18, 2026 |  |
| 293 | 9:51.2 | for Intel's most advanced factory process. | L18-press | вставка экран за трибуной | 2.6 | на «process» на экране «FIRST CUSTOMER: ?» | наезд → стоп → рывок на «process» + удары ×1 | — | FIRST CUSTOMER: ? |  |
| 294 | 9:53.8 | Who is it? | L18-press | крупно фотограф | 1.1 | опускает камеру (лицо: question) | медленный наезд | PHOTOGRAPHER |  |  |
| 295 | 9:54.9 | He won't say. | L18-press | средний Тан | 0.9 | палец к губам (лицо: smug) | медленный наезд | TAN |  |  |
| 296 | 9:55.7 | The stock jumps sixteen percent in a day. | L17-trading | общий трейдеры у табло | 2.8 | на «jumps» табло зеленеет «INTC +16%», трейдер подпрыгивает (лицо: surprised); подпись «NOV 23, 2026» | наезд → стоп → рывок на «jumps» + удары ×1 | TRADERS | INTC +16% · NOV 23, 2026 |  |
| 297 | 9:58.6 | At this point, Intel's chart looks less like a … | T-chart | шаблон график INTC (весь 2024–2026) | 2.4 | на «chart» вся линия: обвал, ралли, обвал | наезд → стоп → рывок на «chart» + удары ×2 | — |  | к#7, 19 |
| 298 | 10:01.0 | and more like my heart rate during a horror movie. | T-chart | шаблон кардиограмма | 3.7 | на «heart» линия становится кардиограммой; на «horror» пик, табличка «HEART RATE: HORROR MOVIE» | наезд → стоп → рывок на «heart» и «horror» + удары ×2 | — | HEART RATE: HORROR MOVIE |  |

### Гл. 10. Ending — 10:04.7, 24 планов, 48.8 с, 29.5 пл/мин, карточек 2

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 299 | 10:04.7 | So how did Intel miss everything? | L03-intel-ceo | общий пустой кабинет | 2.9 | в луче стопка листов со штампами «NO, THANKS»; на «everything» лампа над ней разгорается | медленный наезд | — | NO, THANKS | к#212–213 |
| 300 | 10:07.6 | Not because it was stupid. | T-card | шаблон карточка | 1.7 | карточка «Not because it was stupid.» | статично (стоп) | — | Not because it was stupid. | к#212–213 |
| 301 | 10:09.2 | Intel had the money, the engineers, and every … | T-split | шаблон сплит три окна | 3.8 | окно «MONEY» на «money»; окно «ENGINEERS» на «engineers»; окно «EVERY CHANCE» на «chance» | наезд → стоп → рывок на «money» и «engineers» + удары ×2 | — | MONEY · ENGINEERS · EVERY CHANCE | к#212–213 |
| 302 | 10:13.0 | It just kept asking one question: | L06-intel-board | общий совет | 2.4 | на «question» все головы поворачиваются к доске | наезд → стоп → рывок на «question» + удары ×1 | BOARD |  |  |
| 303 | 10:15.4 | will this make us money right now? | L06-intel-board | вставка доска | 2.2 | маркером пишется «WILL THIS MAKE US MONEY RIGHT NOW?» | медленный наезд + удары ×1 | — | WILL THIS MAKE US MONEY RIGHT NOW? |  |
| 304 | 10:17.6 | The iPhone? | L04-apple-office | вставка iPhone в луче | 1.1 | на «iPhone» в луче света iPhone «iPHONE» | наезд → стоп → рывок на «iPhone» | — | iPHONE |  |
| 305 | 10:18.7 | Not enough. | L04-apple-office | сверхкрупно штамп | 0.9 | на «enough» штамп «NO, THANKS»; ярлык «NOT ENOUGH» | наезд → стоп → рывок на «enough» | — | NO, THANKS · NOT ENOUGH |  |
| 306 | 10:19.6 | Nvidia? | L06-intel-board | вставка зелёная папка | 1.0 | на «Nvidia» папка «NVIDIA» в луче | наезд → стоп → рывок на «Nvidia» | — | NVIDIA |  |
| 307 | 10:20.6 | Too expensive. | L06-intel-board | сверхкрупно штамп | 1.0 | на «expensive» штамп «NO, THANKS»; ярлык «TOO EXPENSIVE» | наезд → стоп → рывок на «expensive» | — | NO, THANKS · TOO EXPENSIVE |  |
| 308 | 10:21.7 | New machines? | L10-tsmc-fab | вставка EUV-машина | 1.3 | на «machines» машина «EUV» в луче | наезд → стоп → рывок на «machines» и «EUV» | — |  |  |
| 309 | 10:23.0 | Too risky. | L10-tsmc-fab | сверхкрупно штамп | 1.1 | на «risky» штамп «NO, THANKS»; ярлык «TOO RISKY» | наезд → стоп → рывок на «risky» | — | NO, THANKS · TOO RISKY |  |
| 310 | 10:24.1 | And every "no" was cheap. | L03-intel-ceo | вставка штамп на столе | 2.9 | на «every» на стол опускается штамп «NO, THANKS»; на «cheap» к нему привязывают ценник «$0» | наезд → стоп → рывок на «every» и «cheap» + удары ×1 | — | NO, THANKS · $0 |  |
| 311 | 10:27.0 | Until it wasn't. | T-card | шаблон карточка | 1.3 | карточка «Until it wasn't.» | статично (стоп) | — | Until it wasn't. |  |
| 312 | 10:28.3 | Saying no to the iPhone cost nothing in 2006. | T-split | шаблон сплит iPhone / цена | 3.4 | окно «iPHONE · 2006» на «Saying»; окно «COST: $0» на «nothing» | наезд → стоп → рывок на «Saying» и «nothing» + удары ×2 | — | iPHONE · 2006 · COST: $0 |  |
| 313 | 10:31.7 | Saying no to Nvidia saved twenty billion in 2005. | T-split | шаблон сплит Nvidia / цена | 4.2 | окно «NVIDIA · 2005» на «Saying»; окно «SAVED: $20B» на «twenty» | наезд → стоп → рывок на «Saying» и «twenty» + удары ×2 | — | NVIDIA · 2005 · SAVED: $20B |  |
| 314 | 10:35.9 | Twenty years later, the bill arrived. | L03-intel-ceo | средний Тан за столом | 2.4 | на «bill» на стол падает счёт «THE BILL» (лицо: shock) | наезд → стоп → рывок на «bill» + удары ×1 | TAN | THE BILL |  |
| 315 | 10:38.3 | All at once. | L03-intel-ceo | вставка счёт до пола | 1.3 | на «once» рулон разворачивается: «iPHONE · NVIDIA · AI · FABS · APPLE» | наезд → стоп → рывок на «once» | — | iPHONE · NVIDIA · AI · FABS · APPLE |  |
| 316 | 10:39.6 | Today, Intel runs on hope. | L09-intel-fab | общий цех | 2.0 | горит половина ламп; на «hope» над воротами табличка «HOPE» | наезд → стоп → рывок на «hope» + удары ×1 | — | HOPE |  |
| 317 | 10:41.6 | The government, Nvidia, and a mystery customer. | T-board | шаблон доска | 3.6 | в центре фото «INTEL»; на «government» карточка «US GOVERNMENT · 9.9%»; на «Nvidia» карточка «NVIDIA · $5B»; на «mystery» карточка «MYSTERY CUSTOMER ?» | наезд → стоп → рывок на «government» и «Nvidia» + удары ×1 | — | INTEL · US GOVERNMENT · 9.9% · NVIDIA · $5B · MYSTERY CUSTOMER ? |  |
| 318 | 10:45.2 | So what do you think | L05-kitchen | средний зритель смотрит в камеру | 1.2 | зритель поворачивается к нам (лицо: question) | медленный наезд + удары ×1 | VIEWER |  |  |
| 319 | 10:46.4 | is this the comeback, or | T-chart | шаблон график INTC (камбэк) | 1.3 | на «comeback» линия идёт вверх; табличка «COMEBACK?» | наезд → стоп → рывок на «comeback» + удары ×1 | — | COMEBACK? |  |
| 320 | 10:47.7 | just the biggest "no, thanks" in tech history? | L03-intel-ceo | сверхкрупно гигантский штамп | 2.4 | на «biggest» штамп «NO, THANKS» на весь кадр | наезд → стоп → рывок на «biggest» + удары ×1 | — | NO, THANKS |  |
| 321 | 10:50.1 | Tell me in the comments. | L05-kitchen | общий зритель с телефоном | 1.4 | на «comments» зритель печатает, ярлык «COMMENTS ↓» | наезд → стоп → рывок на «comments» + удары ×1 | VIEWER | COMMENTS ↓ |  |
| 322 | 10:51.5 | — (без голоса, музыка) | L03-intel-ceo | сверхкрупно штамп в луче | 2.0 | штамп «NO, THANKS» в луче; свет гаснет | медленный наезд | — | NO, THANKS | к#212–213 |

## BUT-акценты (для звука)

Акцент — на входе в план (наезд-удар со смазом, стинг в звуке); второй рывок внутри плана — на слове.

| # | вход (стинг) | глава | рывок внутри на слове | текст |
|---|---|---|---|---|
| 30 | 0:53.7 | 0 | that | But first how do you get that big |
| 55 | 1:41.6 | 1 | thirty | But when you're the king for thirty years |
| 77 | 2:24.0 | 2 | lose | But Intel didn't just lose one phone |
| 83 | 2:38.3 | 2 | bigger | And the next miss was even bigger |
| 125 | 4:06.4 | 3 | factories | But at least Intel still had its factories Right |
| 151 | 5:04.5 | 4 | watching | And its most famous customer was watching |
| 162 | 5:28.7 | 5 | But | But in reputation |
| 177 | 5:55.3 | 5 | old | And it called back an old one |
| 198 | 6:33.9 | 6 | thing | But a factory for hire needs one thing |
| 245 | 8:15.4 | 7 | something | But then something strange happened |
| 271 | 9:04.3 | 8 | both | But a chart can go both ways |

## Динамика аниматика

Замер `animatic/energy.py` по `animatic/out/animatic_nodebug.mp4` тем же детектором, что у конкурента (`competitor/dynamics.md`;
энергия в его единицах: 1.0 = его среднее по истории). У нас склейки — стыки планов из timing.json (как в L003), события и камера — детектор;
у него склейки — детектор + ручная сверка наплывов. Его ролик — сток и наплывы, рывков почти нет (2.5/мин), поэтому разрыв в разы;
честное сравнение — по анимации в кадре: в аниматике герои — таблички, её даст постановка (цель — медиана ≥ его 0.62).

| | L004 аниматик | конкурент | цель | |
|---|---|---|---|---|
| Энергия, весь ролик | **3.08** | 1.0 | ≥ 1.1 | ✅ |
| Склеек/мин (у нас — стыки планов) | **29.4** | 14.8 | ≥ 24 | ✅ |
| Событий/мин (детектор) | **63.7** | 15.0 | ≥ 16.5 | ✅ |
| Хук 0:00–0:30: энергия / склейки / события | **2.94 / 28.0 / 60.0** | 1.12 / 12.0 / 10.0 | выше его | ✅ |
| Самое медленное окно 30 с | 7:08.0: **2.19** | 0.25 | ≥ его × 1.1 | ✅ |
| Рывков/мин · появлений/мин | 44.81 · 17.26 | 2.48 · 10.66 | ≥ ×1.1 | ✅ |
| Планов с рывком · доля времени с движением камеры | 0.854 · 0.877 | 0.126 · 0.759 | | |
| Планов с анимацией в кадре · медиана доли кадров с движением | 0.876 · 0.484 | 0.735 · 0.617 | аниматик: герои — таблички | |

| Гл. | старт | с | L004 | его глава | его энергия | цель ×1.1 | | склейки/мин | события/мин | камера %/с |
|---|---|---|---|---|---|---|---|---|---|---|
| 0. Hook | 0:00.0 | 56 | **3.42** | 1 | 1.12 | 1.23 | ✅ | 31.6 | 69.8 | 17.4 |
| 1. The King | 0:55.6 | 50 | **3.11** | 2 | 1.17 | 1.29 | ✅ | 31.2 | 57.6 | 17.0 |
| 2. Miss #1: The iPhone | 1:45.8 | 54 | **3.40** | 2 | 1.17 | 1.29 | ✅ | 30.0 | 75.6 | 15.8 |
| 3. Miss #2: Nvidia | 2:39.9 | 89 | **3.11** | 2 | 1.17 | 1.29 | ✅ | 28.0 | 64.7 | 15.6 |
| 4. Miss #3: The Factory That Couldn't | 4:09.3 | 58 | **2.73** | 5 | 0.98 | 1.08 | ✅ | 27.4 | 55.8 | 13.2 |
| 5. Miss #4: Apple Walks Out | 5:06.8 | 50 | **2.87** | 6 | 0.92 | 1.01 | ✅ | 31.2 | 55.2 | 14.2 |
| 6. The Savior | 5:56.6 | 81 | **3.26** | 4 | 1.12 | 1.23 | ✅ | 30.4 | 71.1 | 15.1 |
| 7. New Boss, New Owners | 7:17.4 | 60 | **3.05** | нет (его среднее) | 1.0 | 1.1 | ✅ | 27.0 | 62.0 | 16.0 |
| 8. The Rocket | 8:17.9 | 48 | **3.28** | нет (его среднее) | 1.0 | 1.1 | ✅ | 31.8 | 63.7 | 17.3 |
| 9. The Crash | 9:06.1 | 59 | **3.14** | 7 | 0.87 | 0.96 | ✅ | 27.9 | 69.3 | 14.6 |
| 10. Ending | 10:04.7 | 49 | **2.39** | 8 | 0.31 | 0.34 | ✅ | 28.8 | 49.2 | 9.8 |

## Проверка

- Слово события не нашлось в своём плане (встаёт в свободный слот): 0
- Планов > 6 с: нет
- Планов < 0.8 с: #67 0.68, #92 0.68, #159 0.66, #169 0.78, #203 0.70, #253 0.69, #257 0.79
- Два одинаковых плана подряд (локация + крупность): нет

## Sources

- `production/L004/script.md`, `production/L004/narration.txt`, `production/L004/out/lines_fish.json`
- `production/L004/competitor/shot_for_shot.md`, `structure.md`, `dynamics.md`
- `raw/research/2026-11-24-l004-intel-research.md`, `raw/research/2026-11-24-toples-delivery-study.md`
