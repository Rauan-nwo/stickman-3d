# L004 — финальный рендер («Стикман Нуар», «How Intel Missed Everything»)

Каркас — копия `production/L003/film` (2026-11-24, до озвучки и раскадровки: герои и локации готовятся заранее). Отличия от L003:
- герои — `chars_L4.js` (новые L004 + `export *` всех героев L001–L003 из `chars_L3.js`; `CAST` по группам «новые / правка / берём»);
  лист — `node production/L001/film/slots.mjs -- node production/L004/film/tools/charsheet.mjs` -> `out/charsheet.png`, `out/charsheet_p<N>.png`,
  `out/charsheet_faces.png` (новые герои × 10 выражений). Скрипт сам проверяет ключи выражений (каждый — в `EMO`, рот и глаза рисуются; баг L003:
  неизвестный ключ молча давал улыбку) и падает с ошибкой, если ключа нет;
- `chars_L2.js` — копия L003 с исправлением: Маск со спины не закрывал `save()` (лист героев обрывался после Маска, в кадре протекал клип);
- `film_core.js`: `BASE_HEROES`, `LOWER_WHO`, `TITLE_WHO` — герои L004; `SPLIT_ART` пуст (номера планов — после раскадровки);
- постановка 4b (2026-11-24): ведущий — гл. 0–3 и общие файлы, B — гл. 4–6, C — гл. 7–10; журнал общих правок и просьб — `SHARED_CHANGES.md`;
  общие помощники всех глав (штамп NO, THANKS, график INTC, стикер, `drift`, `armsOver`) — `shots/lib.js`; отчёты — `STAGE_ch0-3.md`, `STAGE_3d.md` и отчёты B/C;
  все 3D-планы — нативные сцены `production/L004/scenes/{racks,belt}` (`clips3d/scenes3d.js`); `clips3d/chNN.js` пусты;
  сборка главы: `node production/L004/film/tools/build_test.mjs production/L004/film/entries/ch0_3` (ch4_6, ch7_10), всего фильма — `… build_test.mjs production/L004/film`;
- `staging/` — 23 локации (10 новых GPT-плейтов + 13 «берём» по ссылке на L001/L002/L003), см. `staging/README.md`;
- `lint_cast.mjs` — главные L004 (Отеллини, Гелсингер, Тан, Свон); `photographer` из `chars.js` в L004 не берём (похож на Тана) — `photographer4`.

## Проверочная сборка (без аниматика)
```
node production/L004/film/tools/build_test.mjs production/L004/film/entries/test          # 12 сцен по 1 с: новые локации + герои в точках разметки
node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L004/film/entries/test/out/film.html production/L004/film/out/test/s --stills 15,45,75,105,135,165,195,225,255,285,315,345
node production/L004/film/staging/plates/check_staging.mjs                                 # модули локаций: точки, кадры, масштаб
```
`build_test.mjs` и `charsheet.mjs` берут пустые `tools/animatic_stub/{words,timing}.json`, пока `animatic/` нет.

Ниже — README L003 (команды те же, пути L004).

# L003 — финальный рендер («Стикман Нуар», Nvidia без Дженсена)

Каркас — копия `production/L002/film` (этап 4a, 2026-11-23). Отличия от L002:
- герои — `chars_L3.js` (все роли assets_needed.md; `CAST` по группам «берём / правка / новые»), лист — `node production/L004/film/tools/charsheet.mjs` -> `out/charsheet.png`;
  `chars_L2.js`, `chars_A.js`, `chars_B.js`, `chars.js` — библиотека L002 (каркас, одежда, массовка); в `chars.js` AIDE — мужчина L001 (голос News reporter);
- `film_core.js`: окна сплитов/фото — `BASE_HEROES` L003; подпись нижней трети — `LOWER_WHO` (имена заглавными); фото на доске без `who` — лицо по подписи
  `TITLE_WHO` (ALICE HUANG и «?» — тёмный силуэт);
- 3D-сцены берутся из L001/L002: в `clips3d/*` запись `{ dir: 'L001/scenes/hq_corridor', … }` (final.mjs);
- `staging/` — зона агента локаций; пока там нет `common.js`, собирать `tools/build_test.mjs` (берёт копию L002), потом — обычным `engine/tools/build.mjs`;
- тестовый план — `shots/ch00.js` #1 (плейт L001 напрямую, заменить на постановку 4b); `check.mjs --ch -1` — только ключи и линты.

Ниже — README L002 (команды те же, пути L003).

# L002 — финальный рендер («Стикман Нуар»)

Финал собирается из того же монтажа, что аниматик L002 (`animatic/core.js`), но вместо табличек-заглушек в кадре настоящие герои.
Архитектура — копия `production/L001/film` (там подробный README и QA.md с историей дефектов). Пилот — главы 0, 1, 8:
`out/ch0_1.mp4`, `out/ch8.mp4` (+ `out/<имя>_voice.wav`, `out/<имя>_tempbed.wav` для звукового прохода), приёмка — `QA.md`.

## Как устроено
```
animatic/core.js      ядро монтажа (НЕ ПРАВИТЬ): тайминг, плейты, шаблоны, камера наезд/стоп/рывок, удары по словам, вип-пан, события по словам,
                      переходы; хуки HK: final, plate, over, noAmbient, flash, skipProp
animatic/timing.json  шкала планов; animatic/words.json — слова голоса Fish на шкале фильма (кто и когда говорит)
film/film_core.js     filmDef(таблицы): хуки ядра -> постановка плана по ключу; solo=k|w; c3d (нативные 3D-кадры)
film/film.js          все главы (итоговая сборка); film/entries/<имя>/film.js — сборка только своих глав
film/keys.js          ключ плана 'глава|начало текста' -> номер плана текущего timing.json
film/shots/chNN.js    постановка главы: SHOTS, OVER, SKIP_PROPS, FLASH; shots/merge.js — объединение; shots/common.js — помощники
film/staging/*.js     локации: плейт, точки стойки (пиксели плейта 1920×1080), масштаб fs, свет noirShade, маски переднего плана, базовые кадры
film/chars_L2.js      герои L002 (утверждены): musk, dario, daniela, altman, sbf, sbfPrison, grokDraw + person() — герой в координатах плейта
film/chars.js         массовка на каркасе presetsLong: trader, trader2, aide, photographer
film/props.js         реквизит L002 (+ латунный ключ, снимок, штамп из L001)
film/words.js         рот: липфлап только на словах своего героя (sp); NOW.T — время фильма, talkK — рот персонажа-предмета (Grok)
film/act.js           ОБЩИЕ ДЕЙСТВИЯ: хват, письмо, штамп, бросок, рукопожатие, ходьба, посадка, вставки, экраны по 4 углам, лампа (раздел ниже)
film/probe.mjs        кадры + телеметрия для QA движений (qa.py strips / motion); lint_cast.mjs — массовка не похожа на главных
film/clips3d/chNN.js  3D-планы с нативной сценой production/L003/scenes/<scene> (зона 3D-агента); пусто = прокси аниматика
film/final.mjs        финал: нативные 3D, кадры PNG из браузера -> одно кодирование x264 crf 16; голос; дорожки для звука; ворота мерцания
film/audio.mjs        голос + временная подложка + удары под название
film/check.mjs        каждый ключ = ровно один план; у каждого плана с героями (L*) есть постановка; 3D — нативная сцена; lint_shots.mjs
film/qa.py            листы приёмки: каждый 3-й кадр (sheets), непрозрачность (opacity), кто говорит (mouths)
film/flicker.py, speech_check.py, verify3d.py, maptable.mjs, make_plates.py (производные плейты в film/assets/)
```
Слоты браузеров — ОБЩИЕ с L001 и всеми агентами: `production/L001/film/slots.mjs` (не больше 2 рендеров на машину). `final.mjs` берёт их сам.

## Команды
```
node production/L004/film/check.mjs --ch 0,1,8
node engine/tools/build.mjs production/L004/film/entries/ch0_1
node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L004/film/entries/ch0_1/out/film.html <папка>/s --stills 38,310,1928
node production/L004/film/final.mjs --ch 0,1 --entry ch0_1 --name ch0_1            # видео + ch0_1_voice.wav, ch0_1_tempbed.wav; ворота мерцания
python production/L004/film/qa.py sheets production/L004/film/out/ch0_1.mp4 0,1    # out/qa/ch<N>_p<k>.jpg (каждый 3-й кадр), out/qa_ch<N>.jpg
python production/L004/film/speech_check.py --ch 0,1 --whisper production/L004/film/out/ch0_1_voice.wav
python production/L004/film/qa.py mouths 0,1
# непрозрачность: герои одни на чёрном и белом
node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L004/film/entries/ch0_1/out/film.html <dir_k>/k --stills <кадры> --set solo=k --png
node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L004/film/entries/ch0_1/out/film.html <dir_w>/w --stills <кадры> --set solo=w --png
python production/L004/film/qa.py opacity <dir_k> <dir_w>
```

## Работа по главам: контракт исполнителей (с 2026-11-20)
Главы делят: **ведущий** — гл. 0, 1, 8 и все общие файлы; **исполнитель A** — гл. 2–4; **исполнитель B** — гл. 5–7.

| файлы | владелец | остальные |
|---|---|---|
| `shots/chNN.js`, `clips3d/chNN.js` своей главы | исполнитель главы | не трогают |
| `entries/ch2_4/film.js` (A), `entries/ch5_7/film.js` (B) — уже заведены | исполнитель | — |
| `film_core.js`, `film.js`, `keys.js`, `words.js`, `shots/common.js`, `shots/merge.js`, `shots/index.js`, `staging/common.js`, `props.js`, `chars.js`, `chars_L2.js`, `final.mjs`, `audio.mjs`, `check.mjs`, `lint_shots.mjs`, `qa.py`, `flicker.py`, `speech_check.py`, `verify3d.py`, `make_plates.py` | ведущий | только читают; нужна правка — пишут ведущему, что и зачем |
| `staging/<локация>.js` | владелец локации (ниже) | только импортируют; новые точки и кадры — объявляют у себя в главе как `{cx, cy, k}` / `[x, y]` |
| `chars_A.js`, `props_A.js`, `staging/<новая локация A>.js`, `assets/A_*` | A | — |
| `chars_B.js`, `props_B.js`, `staging/<новая локация B>.js`, `assets/B_*` | B | — |
| `animatic/*`, `engine/*`, `shotlist.md`, `script*.md`, `scenes/*` (3D-агент) | не наши | не править; ошибку в шотлисте — в отчёт ведущему |

Владельцы локаций (по главе, где их больше всего):
| владелец | локации | статус |
|---|---|---|
| ведущий | L01 биржа `staging/nasdaq.js`, L02 трейдеры `trading.js`, L03 кабинет ведущего `host.js`, L04 Starbase `starbase.js` | ГОТОВО (строка `// ГОТОВО` в начале файла) |
| A (гл. 2–4) | L05 MIT, L06 OpenAI-2015, L07 OpenAI-2020, L08 Anthropic-2021, L09 Anthropic, L10 xAI, L11 ТВ-студия, L12 суд, L13 Багамы, **L14 тюрьма** (`staging/prison.js` — черновик ведущего: плейт, кадр, тень #25; дописать точки и маски), L22 спортзал | — |
| B (гл. 5–7) | **L15 Colossus снаружи** (`staging/colossus_ext.js` — черновик ведущего: плейт, кадр, пар), L16 Colossus внутри, L17 SpaceX, L18 переговорная, L19 DealBook, L20 CNBC, L21 Альтман, L23 стадион, L24 золотая лихорадка | — |

Общие: L09 и L10 нужны и B (гл. 5–7), L16 и L21 — и A. Порядок: владелец делает такую локацию первой и ставит строку `// ГОТОВО`; второй
исполнитель до этого ставит планы на своих локациях. Число планов по локациям и главам — из `animatic/timing.json` (`loc`, `ch`).

### Как завести локацию
1. Плейт — `assets/bg_*.png` (1920×1080). Координаты снимать сеткой по плейту (кроп с линиями через 25–50 px), не на глаз.
2. `staging/<имя>.js` по образцу `starbase.js` / `nasdaq.js`: `CFG` = точки ступней/сидений (пиксели плейта), `fs` (пикселей плейта на единицу фигуры:
   рост фигуры ≈ 860·fs; масштаб ∝ расстоянию ступней от линии горизонта), `light` = направление на источник света на плейте для `noirShade`,
   полигоны переднего плана (`polyMask` + `masked`: стол, перила — рисуются ПОСЛЕ героя), `views` = базовые кадры `{cx, cy, k}`.
3. Рисовальщик локации: плейт -> герои через `person()` (chars_L2.js: стойка, руки по дуге к точке плейта, предмет в кисти heldL/heldR, рот по `sp`) -> маски.
4. В начале файла строка `// ГОТОВО: …`, когда кадры проверены.

### Как поставить план и собрать главу
1. Ключ — `'N|начало текста плана'` из колонки «текст» (с именем говорящего: `'0|TRADER: Look at it go.'`).
2. Рисовальщик `x => {...}`: база кадра `camView(VIEW, cam, drift, zk)` (движение — из грамматики ядра), время событий — `W_(x, 'слово', запас)`,
   `EV(x, часть, запас)` (колонка «событие»), `s.snap`, `s.whip.t` + `whipU`. Секунды руками не вписывать.
3. Вещь уже нарисована в кадре — регулярка в `SKIP_PROPS` (табличка ядра не дублирует). Вспышки рисует постановка — `FLASH[ключ] = false`.
4. `check.mjs --ch …` -> `build entries/<имя>` -> кадры `--stills` (через slots.mjs) -> `final.mjs --ch … --entry <имя> --name <имя>` ->
   `qa.py sheets`, свой просмотр в полный размер, `speech_check.py`, `qa.py opacity`, `flicker.py` (final.mjs запускает сам).
5. Отчёт — свой `QA_chN-M.md`: видео, листы, итоги проверок, «найдено -> исправлено», что слабо.

## Хват, действия, ходьба, посадка, вставки, экраны (`film/act.js`, с ревью раунда 1)
Общий модуль ведущего: `import * as A from '../act.js';` в главе. Ревью раунда 1 (`REVIEW_1*.md`): предмет жил отдельно от руки и действовал сам,
руки скакали, герои скользили и сидели спиной к своим мониторам, во вставках — «труба-рукав с шаром», надписи не по экрану. Всё ниже — одно
для всех глав; примеры поставлены ведущим: **#34** (пишет), **#37** (рукопожатие), **#70** (микрофон) в `shots/ch02.js`.

**Что изменилось в `person()` (chars_L2.js) само по себе, для всех глав:**
- кисть не дальше длины руки от плеча: предмет `heldL/heldR` рисуется в НАРИСОВАННОЙ кисти (раньше — в недостижимой цели: микрофон «летал», R4);
  если цель дальше руки — кисть останавливается, QA пишет «не дотягивается» (поставьте героя ближе или подведите шагами);
- `heldL/heldR(ctx, P, s, info)` получают 4-й аргумент `info = { a — угол предплечья, e — локоть, side, reach }` (старые функции его не читают);
- `sp` по рисунку героя, если не задан (`SP_OF`: musk -> MUSK, daniela -> DANIELA …; `sp: ''` — немой): у Даниэлы рот не открывался, потому что
  в постановке не было `sp`; у эмоции `talk` без своих слов рот закрыт (у слушающего был открыт);
- новые опции: `swing` (кисти маха из `A.walk`), `hideArm: 'L'|'R'`, `before(ctx, out)` / `after(ctx, out)` (спинка кресла позади/перед героем);
  результат: `hl, hr, el, er` (кисти, локти), `aL, aR` (углы предплечий), `sh` (плечи), `seatS`, `reachL/R`.
- Grok (`grokDraw`) сам двигает ртом на словах GROK (время фильма — `words.NOW`, ставит film_core); `wink`/`squint` — веко за стеклом, оправа остаётся.

| задача | вызов | что возвращает / как подключить |
|---|---|---|
| предмет в кисти | `heldR: A.held(A.PROP.mic(), { a: 0 })` или `{ abs: угол экрана }` | рисует предмет в координатах кисти: начало — центр кисти, +x — по предплечью, единица — ед. фигуры; кисть поверх |
| готовые предметы (реальный масштаб) | `A.PROP.marker(col) / pen / mic / phone(screen) / stamp / folder / sheet(draw) / mug / keys` | для `A.held(…)` |
| кисть к точке по времени | `R: A.hand(t, [[t0, null], [t1, P], [t2, P2], [t3, null]])` | `{ k, to }`; `null` — покой; между точками — плавно |
| пишет на плоскости | `pen = A.pen({ text, x, y, size, col, t0, dur })`; `wr = A.writeHand(t, pen, surf, fs, { grip })` | `pen.draw(ctx, t)` — чернила (в `back` локации); `L|R: { k: wr.k, to: wr.to }`, `heldL|R: wr.hold` — маркер, кончик ровно в точке письма |
| линия / ноль / обвод / подпись | `A.penPath({ pts, t0, dur, col, w })`, `A.ellipsePts(cx, cy, rx, ry)` | как `pen` |
| штамп / подпись / стикер | `pr = A.press(t, { t0, at, from, to, fs })` | `{ k, to, mark, press }`: рука приносит, прижимает, уносит; `mark` — оттиск с момента касания |
| бросает / кладёт | `q = A.toss(t, { t0, from, to, h, dur, spin, flat })` | `{ P, a, sy, state }`: до `t0` — в кисти, потом дуга, удар, лежит |
| берёт / уносит | `pk = A.pick(t, { t0, at, then: [[t, P]…] })` | `{ inHand, k, to }`: до `t0` предмет лежит в `at`, после — `held` |
| рукопожатие | `hs = A.handshake(t, { P, t0, t1, t2, pumps: 3, amp })`; после героев `A.clasp(ctx, r[0].hr, r[0].s)` | одна точка для обеих кистей (левый герой — `R`, правый — `L`) |
| ходьба | `wk = A.walk(t, { C, path: [[x, y]…], t0, t1, fs, view: 'side' })` | в герой: `at: wk.at, fs: wk.fs, facing: wk.facing, view: wk.view, pose: wk.pose, swing: wk.swing`; пятится — само (`backward`) |
| разворот | `A.turn(t, t0, { view, facing }, { view, facing }, 5 / 30)` | `{ view, facing, turn }` — через 3/4 и анфас за 4–6 кадров |
| посадка | `A.seated({ C, seat, fs, faceTo: монитор, chair: false })` | опции героя: лицом к цели (`back` — спиной к нам, ноги скрыты, спинка перед ним), `sitR/sitL`, спинка |
| рука во вставке | `A.insertArm(ctx, { C, sh, hand, k, held, grip })`, `A.overShoulder(ctx, t, T, { C, side, hand, held })` | та же трубка-рука, что на общем плане, кисть с пальцами (`fist / point / open / pinch`); вместо `sleeveIn`/`ots` |
| экран / лист по 4 углам | `A.quad(ctx, v, Q, w, h, draw, { glow })`; `pl = A.plane(Q, w, h)`, `pl.item(ctx, v, { x, y, w, h, a }, draw)` | перспектива (гомография), за рамку не выходит; лист/конверт/счёт ЛЕЖИТ на столе |
| лампа | `A.lampK(t, t0, { off, dur, flicker })`, `A.lamp(ctx, v, { P, on, pool })`; в главе `export const LAMP = { ключ: true }` | гаснет/загорается сама лампа, кадр темнеет плавно; ядро на этом плане не темнит |
| принтер | `A.printSheet(ctx, [x, y, w], k, h, page, 'up')` | лист выходит из лотка первой строкой вперёд |
| подпись места | `A.caption(ctx, text, u, sub)` | на тёмной подложке (вместо `kitA.caption`) |
| лицо на фото | `A.portrait(x, w, h, (c, at, fs) => person(c, A.V1, 0, 0, { C, at, fs, view: 'front', sp: '' }))` | бюст героя в окне снимка |
| QA | `A.track(ctx, id, P, state)` | предмет для проверки «появился/исчез за кадр» (`state: 'gone'` — ушёл законно) |

Пример — пишет (#34, `shots/ch02.js`):
```js
const Q = O15.CFG.board, surf = q => [Q[0][0] + q[0], Q[0][1] + q[1]];                       // плоскость доски -> плейт
const pen = A.pen({ text: 'OpenAI — nonprofit', x: 433 * .06, y: 260 * .2, size: 260 * .12, col: '#1c2a6a', t0: to - 1.15, dur: 1.2 });
const wk = A.walk(t, { C: C.MUSK, path: [[1185, 700], [1505, 700]], t0: pen.t0 - .1, t1: pen.t1 + .02, fs: O15.fsAt, view: 'side', facing: -1 });
const wr = A.writeHand(t, pen, surf, O15.fsAt(wk.at[1]), { grip: [18, 40] });
O15.loft(ctx, v, t, T, { back: c => O15.board(c, v, q => pen.draw(q, t)), cast: [muskO({ at: wk.at, view: 'side', facing: -1, pose: wk.pose, L: { k: wr.k, to: wr.to }, heldL: wr.hold })] });
```
Строка длиннее руки — герой идёт вдоль доски (пятится лицом к ней), иначе кисть не дотянется (QA: «не дотягивается»).

Пример — рукопожатие (#37): `const hs = A.handshake(t, { P: [1150, 478], t0: 0, t1: .32, t2: tb + .75 });` -> Маск `R: hs`, Альтман `L: hs`,
после героев `if (hs.clasp) A.clasp(ctx, r[0].hr, r[0].s)`. Точка сцепления — в пределах обеих рук (≈ на высоте пояса между героями).

Пример — микрофон (#70): ближняя к собеседнику кисть, `L: A.hand(t, [[0, уРта], [tp - .2, уРта], [tp + .22, кМаску]])`,
`heldL: A.held(A.PROP.mic('NEWS'), { abs: lerp(-1.75, -3.0, ext) })`.

### Шаблоны ядра в финале (`animatic/core.js`, `conf.js`; аниматик без `HK.final` — как был)
- **сплиты**: окна рисуют настоящих героев по `conf.js SPLITS pane.hero = { who, act, at, facing }` (`act`: talk, nod, phone, exit, keys, check,
  look, headset, headsetOff); свои герои глав — `export const HEROES = { customer, clerkFtx }` в `shots/chNN.js`. Таблички-фигурки в финале
  не рисуются; окно с `who` без `hero` у непоставленного плана — ошибка `check.mjs`.
- **доска**: фото с лицом героя (`photo(..., { who: 'musk' | 'dario' | 'amodeis' | 'grok' | 'office' })`), новое фото/табличка падает и
  прикалывается (а не возникает); фото без лица — ошибка `check.mjs`.
- **цифра**: счёт с первого кадра, без пустого экрана и без перечёркнутого «$0»; вторая стадия встаёт под первой.
- **пост X**: неподсвеченная часть строки не гаснет; #268 — подсветка на «wrong». **График**: новым цветом только участок после перелома + подпись.
- **документ**: шапка по типу (`head: 'court' | 'filing' | 'letter' | 'receipt' | 'contract' | 'report' | 'certificate'`), лист 0.8 (шапка в кадре
  при наезде), `[[…]]` — тонкими строками-словами, а не чёрными плашками; кегль 40–60.
- **подписи**: место/дата — на тёмной подложке; нижняя треть — под своим героем (по рисунку в кадре); карточки допечатаны ≥ 1.3 с до склейки.
- **свет**: засвет перед титром — чистый белый 3 кадра; «лампа гаснет» без постановки лампы — плавно (0.45 с) и флаг `lamp`; толчок камеры — только
  на событиях со своим словом. `final.mjs`: спад в чёрное — только в конце фильма (было: 2 чёрных кадра на стыке глав).
- **заглушки ядра** в финале — флаг в телеметрии (`figure`, `split`, `prop` — вещь-плашка поверх кадра, `lamp`, `plate`, `3d`, `tag3d`,
  `board-photo`, `lower-third`): `qa.py motion` их перечисляет.

### QA движений (обязательно после правки плана с действием)
```
node production/L001/film/slots.mjs --status
node production/L004/film/probe.mjs <film.html> <папка> --shots 34,37,70            # кадры + телеметрия (все кадры планов; --around — ±5 у событий)
python production/L004/film/qa.py strips <папка> "#34,#37,#70"                      # ленты: на событие 10 кадров подряд одним листом
python production/L004/film/qa.py motion <папка>                                    # кисть-предмет, не дотягивается, появился/исчез за кадр,
                                                                                     # скачок предмета, поворот за кадр, проход сквозь, заглушки, выбитые кадры
python production/L004/film/qa.py glitch out/<глава>.mp4                            # выбитые кадры по всему видео главы
node production/L004/film/check.mjs --ch …                                           # + сплиты/доски без героев (ошибка), массовка похожа на главных (~)
```

## Правила картинки (обязательно) — `wiki/craft/stickman-noir.md` §3–7, `production/L001/film/README.md` «Правила картинки» и «Правило хвата»
Стоящий — ступни на полу, контактная тень; сидящий — по центру стула; за столом/проёмом ноги закрыты маской; кисть-точка поверх края предмета,
предмет уходит от кисти, масштаб реальный (act.held / act.PROP); рука от плеча героя в кадре (во вставке — рукав героя от края кадра); рот — только на своих словах;
никакой модуляции яркости всего кадра (вспышки — отдельные события 2–3 кадра); правило 3 — реальные люди не совершают недоказанного
(Бэнкман-Фрид в тюрьме — только тень); тени головы — noirShade, у Даниэлы и Бэнкман-Фрида задан shadeCutY.
