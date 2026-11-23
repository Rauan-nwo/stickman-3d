# L003 — локации (staging)

16 новых локаций — **GPT Image** (`plates/gpt/make_prompts.py`, стиль-блок L002 дословно, refs material → `gpt/raw` → `gpt/fit.py` → `plates/bg_*.png`), разметка снята по пикселям в `make_plates.py` (словарь GPT). Плейты-«правки» по-прежнему **нарисованы кодом** (`plates/paint.py` + `plates/make_plates.py`, PIL, ×2 суперсэмплинг):
плоские заливки, тёмный контур, тёплые лампы/холодные тени, виньетка, зерно. ИИ-генерации нет. Готовые плейты L001/L002 берутся по ссылке (не копируются).

Контактный лист: `locations_sheet.png`. Лист с разметкой (точки стойки с ростом фигуры, сиденья, маски, кадры, горизонт):
`python plates/sheet.py out.jpg --marks [имена]`.

## Как устроено
```
plates/make_plates.py   рисунок + разметка в одном месте (точки = геометрия рисунка); python make_plates.py [имена] ; потом --merge
plates/plates.json      разметка всех локаций: spots, seats{at,fs}, fg{poly,y}, quads, views, light, warm, масштаб (vy+ppm/by1 или fsK)
plates/gen_modules.py   генерирует staging/<имя>.js и index.js из plates.json (руками модули не править — правка в make_plates.py)
plates/check_staging.mjs сборка esbuild без браузера: каждая loc из animatic/timing.json есть в LOC, точки/кадры/масштаб в пределах
kit.js                  makeLoc / scene (как kitA L002): плейт -> back -> герои+маски+предметы по глубине -> over; onQuad
index.js                LOC['L01-boardroom'] -> модуль; EXTRA_PLATES (обратные/доп. плейты); SCENES3D
```
Герои: фильм регистрирует свою функцию `setPerson(person)` (сигнатура как `person()` L002) — модуль локаций от героев не зависит.
API модуля: `L.draw(ctx, v, t, T, { cast, items, back, over, blur, hide })`, `L.view(имя, cam)`, `L.stand(точка)` → `{at, fs}`,
`L.seat(имя)` → `{at, fs, pin:'seat'}`, `L.quad(имя)`, `L.fsAt(y)`. Помощники: `ship.wheel/grip`, `kitchen.tv`, `toronto.screen`,
`nvidia90s.board/calendar`, `boardroom.board`, `two_desks.coatHook`.

## Локация → модуль → планы
| id | модуль | статус | планы (timing.json) |
|---|---|---|---|
| L01 совет Nvidia | `boardroom.js` | новое | 10, 11, 22, 43, 50, 106, 110, 113, 162–165, 202, 203, 214–217, 221, 230–232, 244, 245 |
| L02 кабинет Дженсена | `ceo_office.js` (+ `ceo_office_rev.js`) | берём L001 | 1, 9, 23, 38, 40, 53, 55, 61, 99, 101, 105, 175, 240 |
| L03 два стола Колетт | `two_desks.js` | правка (L001 office_dry + стол CFO, таблички CEO/CFO, вешалка) | 17, 125–127, 129, 130 |
| L04 Конгресс | `congress.js` | новое (стол свидетеля «MR. HUANG») | 34, 35, 207, 208, 234, 235 |
| L05 редакция | `newsroom.js` | берём L001 | 26, 48 |
| L06 Megaspeed | `megaspeed.js` | берём L001 | 30, 32 |
| L07 Denny's | `dennys.js` (+ `dennys_top.js`) | берём L001 | 64, 65 |
| L08 Sega 1993 | `sega.js` | новое | 67, 68, 70–73 |
| L09 Nvidia 90-х | `nvidia90s.js` | новое (доска, календарь 1993) | 3–6, 76, 77, 79, 80, 82, 83, 90–92 |
| L10 Торонто 2012 | `toronto.js` | правка (event_hall + баннер, quad экрана) | 84, 86 |
| L11 биржа | `trading.js` | берём L002 | 12, 19, 56, 111, 139, 170, 177, 182 |
| L12 кухня зрителя | `kitchen.js` | новое (ТВ, холодильник — quads) | 115, 116, 119, 121–123, 172 |
| L13 суд | `court.js` | берём L002 | 46 |
| L14 HP 2010 | `hp.js` коридор + `hp_board.js` совет | новое | 133 (коридор), 135, 136 (совет, EXTRA `L14-hp:board`) |
| L15 Intel 2018 | `intel.js` | новое (совет над цехом, дверь с табличкой) | 141–146 |
| L16 бургерная | `burger.js` | правка (dishpit + вывеска, гриль) | 150 |
| L17 Мишлен | `michelin.js` + `michelin_rev.js` | новое | 151–153; 154 — обратная (EXTRA `L17-michelin:rev`) |
| L18 Google | `google.js` | правка (event_hall_reverse + баннер) | 156, 157, 159 |
| L19 корабль | `ship.js` | новое (штурвал `wheel()`) | 160 |
| L20 пресс-конференция | `press.js` | новое, финальный кадр | 167, 183, 246, 247 |
| L21 Apple 1985 | `apple85.js` | новое | 185, 189–192 |
| L22 Apple 2011/2026 | `apple11.js` | новое (дверь с табличкой) | 186, 194, 195, 222 |
| L23 подкаст | `podcast.js` | правка (tv_studio + ON AIR, микрофон) | 100, 199, 200 |
| L24 ринг | `ring.js` | берём L002 | 204–206 |
| L25 Овальный кабинет | `oval.js` | новое (без герба/печатей) | 20, 210, 211, 218, 219, 228, 229 |
| L26 Минюст | `doj.js` | правка (dealbook: кафедра, задник-надпись) | 58 |
| L27 TSMC 2013 | `tsmc.js` | новое | 236–239 |
| 3D-hq / 3D-dc / 3D-conveyor | `index.js SCENES3D` | берём сцены L001/L002 | 97 / 88 / 174, 241 |

## Что слабо / не сделано
- 16 новых плейтов заменены GPT-плейтами; лист разметки — `locations_marks_gpt.jpg`. Надписи (MR. HUANG, 1993, таблички дверей) — кодом в quads.
- Обратная точка L01 не рисовалась (есть кадры left/right/head/board). «Стенды» L18 — не рисовались. Капитолий снаружи (L04) — нет: можно L001 `bg_washington_*`.
- Точки рабочих плейтов-«правок» сняты по L001/L002 staging и листу разметки, не сеткой по пикселям; в браузерном рендере с героями не проверялись (героев L003 ещё нет).
