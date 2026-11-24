# L004 — локации (staging)

23 локации: **10 новых** — GPT Image через скилл `gpt-image` (`plates/gpt/make_prompts.py`: стиль-блок L002/L003 дословно, refs material —
`gpt/refs/bg_restaurant_v2.png` + `bg_nvidia_ceo_office.png` → `gpt/raw` → `gpt/fit.py` → `plates/bg_*.png` 1920×1080);
**13 «берём»** — плейты L001/L002/L003 по ссылке (не копируются), разметка — из `L003/film/staging/plates/plates.json` (или L002 `openai15.js`).
Каждый новый плейт просмотрен в полный размер: людей и текста нет, надписи (INTEL INSIDE, 4004, IDM 2.0, $15–16B…) — кодом в quads.

Листы: `locations_sheet.jpg` (чистые), `locations_marks.jpg` (точки стойки с ростом фигуры, сиденья, маски, кадры, горизонт):
`python -X utf8 plates/sheet.py out.jpg --marks [имена]`. Проверка с героями в браузере — `entries/test` (README фильма), кадры `out/test/s-*.jpg`.

## Как устроено
```
plates/make_plates.py   разметка всех локаций (новые: g(...); берём: take(...)) -> plates/plates.json
plates/gen_modules.py   staging/<имя>.js и index.js из plates.json (руками модули не править)
plates/check_staging.mjs сборка без браузера: точки/кадры/масштаб в пределах (пока нет animatic/timing.json — все локации LOC)
plates/gpt/             промпты, пачки jobs_*.json (3 параллельно), raw-оригиналы, fit.py
kit.js                  makeLoc / scene — копия L003 (плейт -> back -> герои+маски+предметы по глубине -> over)
index.js                LOC['L03-intel-ceo'] -> модуль; SCENES3D (дата-центр L002, конвейер L001)
```
API модуля (как L003): `L.draw(ctx, v, t, T, { cast, items, back, over, blur, hide })`, `L.view(имя, cam)`, `L.stand(точка)` → `{at, fs}`,
`L.seat(имя)` → `{at, fs, pin:'seat'}`, `L.quad(имя)`, `L.fsAt(y)`; у локаций с плоскостями — `plane(ctx, v, имя, draw)` (надпись/экран по 4 углам),
у кухни — `tv()`. Сидящий у стола: `{ ...L.seat('desk'), view: 'front', pose: { legs: [] } }` (ноги под маской стола).

## Локации
| id | модуль | статус | плейт | что в ролике |
|---|---|---|---|---|
| L01-intel71 | `intel71.js` | новое | `plates/bg_intel71.png` | лаборатория 1971, 4004 (гл. 1); доска — quad board, табурет — seat stool |
| L02-pcstore | `pcstore.js` | новое | `plates/bg_pcstore.png` | магазин ПК 90-х, Wintel, Intel Inside (гл. 1); продавец за кассой (spotFs .27, маска counter), баннеры — quads |
| L03-intel-ceo | `intel_ceo.js` | новое | `plates/bg_intel_ceo.png` | кабинет CEO Intel: Отеллини 2006 (звонок Джобса), Свон 2017, Тан 2025 (гл. 0, 2, 3, 7, 9) |
| L04-apple-office | `apple11.js` | берём L003 | L003 `bg_apple11.png` | Джобс 2006 у телефона (гл. 0, 2) |
| L05-kitchen | `kitchen.js` | берём L003 | L003 `bg_kitchen.png` | зритель: телефоны в доме, $1000, «родитель въезжает» (гл. 0, 2, 7, 8, 9) |
| L06-intel-board | `intel.js` | берём L003 | L003 `bg_intel.png` | совет 2005 «Too expensive», клиент фабрики, Дженсен + Тан (гл. 3, 6, 7) |
| L07-siggraph | `event_hall.js` | берём L001 | L001 `bg_event_hall.png` (разметка L003 toronto) | SIGGRAPH 2008, Larrabee (гл. 3) |
| L08-openai17 | `openai17.js` | берём L002 | L002 `bg_openai_2015_office.png` | OpenAI 2017: 15 % за $1 млрд (гл. 3) |
| L09-intel-fab | `intel_fab.js` | новое | `plates/bg_intel_fab.png` | чистая комната Intel (гл. 1 «фабы», гл. 4 «старые инструменты», гл. 5) |
| L10-tsmc-fab | `tsmc_fab.js` | новое | `plates/bg_tsmc_fab.png` | TSMC и EUV-машина (гл. 4 «We bought the laser») |
| L11-tsmc-office | `tsmc.js` | берём L003 | L003 `bg_tsmc.png` | кабинет TSMC (если нужен Чанг) |
| L12-wwdc | `wwdc.js` | новое | `plates/bg_wwdc.png` | WWDC 22.06.2020, M1 (гл. 5); экран — quad screen, сцена spotFs .27 |
| L13-idm-studio | `idm_studio.js` | новое | `plates/bg_idm_studio.png` | IDM 2.0, 23.03.2021 (гл. 6); три экрана — quads |
| L14-fab-site | `fab_site.js` | новое | `plates/bg_fab_site.png` | стройка фабрик (Аризона / Огайо / Европа), CHIPS Act (гл. 6, 7) |
| L15-congress | `congress.js` | берём L003 | L003 `bg_congress.png` | Вашингтон любит план, CHIPS (гл. 6) |
| L16-corridor | `corridor.js` | берём L003 | L003 `bg_hp.png` | увольнения 2024 / 2026 (гл. 6, 9) |
| L17-trading | `trading.js` | берём L002 | L002 `bg_trading_floor.png` | Dow Jones, ралли, обвал −29 %, +16 % (гл. 0, 6, 8, 9) |
| L18-press | `press.js` | берём L003 | L003 `bg_press.png` | уход Гелсингера, «первый клиент» Тана, финал (гл. 6, 9, 10) |
| L19-oval | `oval.js` | берём L003 | L003 `bg_oval.png` | Трамп + Тан, сделка 9.9 % (гл. 7); сиденье desk опущено в кресло ([960, 590]) |
| L20-newsroom | `newsroom.js` | берём L001 | L001 `bg_newsroom.png` | WSJ: Apple и Intel (гл. 8) |
| L21-earnings | `earnings_call.js` | новое | `plates/bg_earnings_call.png` | звонок с инвесторами 29.10.2026 (гл. 9); 5 кресел b0–b4, спикерфон |
| L22-fab-israel | `fab_israel.js` | новое | `plates/bg_fab_israel.png` | авария на фабрике в Израиле, $300 млн (гл. 9) — без огня и дыма |
| L23-court | `court.js` | берём L002 | L002 `bg_courtroom.png` | иск акционеров (гл. 9) |
| 3D-dc / 3D-conveyor | `index.js SCENES3D` | берём | L002 colossus / L001 conveyor | ИИ-агенты и дата-центры (гл. 3, 8); конвейер чипов |

## Масштаб и что слабо
- Новые плейты: горизонт и масштаб сняты по мебели известной высоты (стол 0.75, верстак 0.9, шлагбаум 1.0, ворота 2.2 м) по сетке 100 px.
  В `intel_fab` и `tsmc_fab` камера ниже глаза (~1 м) — fsK крупнее (.0020); в `pcstore` перспектива GPT неровная — масштаб по двум замерам (fsK .00082).
- Табурет `intel71` (seat stool) — с ногами `pose: { legs: [] }` герой «сидит без ног»: для посадки лицом к камере нужна поза с видимыми ногами (постановка).
- Обратных точек у новых локаций нет (как в L003 — только базовые кадры).
