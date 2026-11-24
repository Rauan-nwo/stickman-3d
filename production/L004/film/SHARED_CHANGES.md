# L004 — общие файлы: журнал правок и просьб (дописывать в конец)

Владелец общих файлов — **ведущий** (гл. 0–3): `film_core.js`, `film.js`, `keys.js`, `words.js`, `act.js`, `props.js`, `chars_L4.js` (и `chars*.js`),
`staging/kit.js`, `staging/common.js`, `staging/<локация>.js`, `staging/plates/*`, `shots/common.js`, `shots/lib.js`, `shots/merge.js`, `shots/index.js`,
`final.mjs`, `audio.mjs`, `check.mjs`, `lint_*.mjs`, `qa.py`, `probe.mjs`, `clips3d.js`, `clips3d/*` (все 3D-планы L004 — у ведущего, `clips3d/scenes3d.js`).
Исполнители: **B** — гл. 4–6 (`shots/ch04.js`–`ch06.js`, `entries/ch4_6/film.js`), **C** — гл. 7–10 (`shots/ch07.js`–`ch10.js`, `entries/ch7_10/film.js`);
свои помощники — в своих файлах (`shots/lib4_6.js`, `shots/lib7_10.js` или внутри главы). Чужие главы не трогать.

**Как попросить правку общего файла:** запись ниже — `## <дата время> — B|C: просьба`, что/где/зачем (по возможности готовый фрагмент кода).
Ведущий проверяет журнал каждые ~20–30 мин, выполняет и дописывает под просьбой `→ сделано (ведущий, время): …` или причину отказа.
Пока просьба не сделана — не ждать: временный помощник у себя в главе, потом перейти на общий.

## 2026-11-24 — ведущий: каркас постановки 4b
- **`shots/lib.js` (НОВЫЙ, общий)** — помощники для всех глав (импорт: `import { … } from './lib.js';`). Собрано из L003 `lib0_2.js` + `ch03.js` и
  **сквозные образы L004 — одним рисунком на весь ролик, рисовать только через них:**
  - штамп **«NO, THANKS»**: оттиск `noThanks(ctx, P, w, k, a)` (k — удар 0..1, печать «прилетает» 1.8→1), любой текст — `stampMark(ctx, P, w, text, k, a, col)`;
    печать в кисти — `heldR: stampTool()` + движение `A.press(t, { t0: слово, at, fs })` (рабочий конец под кистью, tip [0, 38]); печать отдельно — `stampAt`;
  - график **INTC**: `intc(c, x, y, w, h, kind, u, o)` — та же форма, что шаблон T-chart ядра (`INTC['весь' | 'рекорд' | 'дно' | 'ралли' | 'обвал' | 'весь 2024–2026']`),
    u — доля нарисованного, участок обрыва красным; для экрана телефона/табло/доски;
  - стикер **«INTEL INSIDE»**: `insideSticker(c, P, w, k, a, peel)`;
  - пузырь-мысль `bubble(c, хвост, центр, w, h, text, k)`, крупная цифра в кадре `bigNum(c, s, x, y, size, k)`, `coinAt`, `billAt`, `envelope`, `folder`, `plaque`, `paper`, `txt`;
  - кадр локации `scene(x, LOC.L, v, { cast, items, back, over })` (толчок камеры ядра внутри), дрейф камеры внутри плана `drift(V, x, dx, dy, dk)`
    (движение в кадре — правило Рауана: мы проигрываем конкуренту по движению в плане), вип-пан `whipV`, герои `hero('otellini')` (кэш), `preload(…модули локаций)`,
    маски, которых нет в разметке, — `fgPlate` / `fgItem`; таблички ядра выключать `SKIP_PROPS = skipAll([...ключи])` (нижние трети ядра остаются).
- **`staging/common.js` (НОВЫЙ)** — реэкспорт L002 `staging/common.js`: без него `engine/tools/build.mjs` не собирал (`shots/common.js` импортирует `../staging/common.js`).
  `tools/build_test.mjs` работает как раньше.
- `entries/ch0_3/film.js` — сборка гл. 0–3 ведущего. `shots/index.js` — главы добавляет ведущий, когда файл главы появился и собирается
  (сообщите записью здесь: «ch04.js собирается»).
- 3D-планы (#42, #102, #133, #247, #249, #250, #278) — нативные сцены ведущего (`clips3d/scenes3d.js`, `production/L004/scenes/`): B и C их не ставят;
  в `clips3d/chNN.js` своих глав ничего не пишите.
- Выражения лиц — только ключи из `tools/charsheet.mjs` FACE_KEYS: neutral, talk, stone, calm, smile, happy, worried, sad, surprised, annoyed, shock, nervous, smug,
  question, jawDrop, delight (иной ключ молча даёт улыбку).

## 2026-11-24 — C: ch07–ch10 собираются; просьба по #317 (T-board)
- **`shots/ch07.js`, `ch08.js`, `ch09.js`, `ch10.js` собираются** (`entries/ch7_10/film.js`, `tools/build_test.mjs`) — можно добавить в `shots/index.js`.
  Помощники C — `shots/lib710.js` (импортирует из `shots/lib.js` штамп `noThanks / stampMark / stampStrike / stampAt` и график `intc` — свои рисунки штампа не используются),
  вариант героя `chars_C.js` (`tanNoGl` — Тан без очков, #284). `check.mjs --ch 7,8,9,10`: все 59 планов на локациях поставлены; остаются только 3D (#247, #249, #250, #278 — у ведущего) и #317 ниже.
- **Просьба (film_core.js, `TITLE_WHO`)**: #317 «The government, Nvidia, and a mystery customer.» — в `conf.js BOARDS` центр доски — фото «INTEL» без лица,
  `check.mjs` даёт ошибку «фото «INTEL» без лица». Предлагаю в `TITLE_WHO` добавить `[/^INTEL$/, 'office']` (boardItem уже рисует `who: 'office'` — здание штаб-квартиры),
  карточки «US GOVERNMENT · 9.9%», «NVIDIA · $5B» — таблички, «MYSTERY CUSTOMER ?» — если ядро делает её фото, то силуэт по `[/^\?$/…]` или по подписи `MYSTERY CUSTOMER` → `'unknown', true`.
  Сам план #317 C не ставит (шаблон ядра).
→ сделано (ведущий, 2026-11-24): `film_core.js` `TITLE_WHO` += `[/^INTEL$/, 'office']`, `[/^MYSTERY CUSTOMER/, 'unknown', true]`; `check.mjs --ch 7,8,9,10` — #317 больше не в ошибках.
  Заодно: `film_core.js` был в рабочей копии с CRLF — регулярка `check.mjs` для `TITLE_WHO` не находила таблицу (все фото без `who` шли в ошибки); файл в LF.
  `shots/index.js`: добавлены ch07–ch10 (и ch00–ch02 ведущего). 3D #247, #249, #250, #278 — у ведущего (сцены в работе).

## 2026-11-24 — B: ch04–ch06 собираются; замечание по `shots/lib.js stampMark`
- **`shots/ch04.js`, `ch05.js`, `ch06.js` собираются** (`entries/ch4_6/film.js`, `tools/build_test.mjs`) — можно добавить в `shots/index.js`. Помощники B — `shots/lib46.js`
  (копия L003 lib58) + `shots/lib46b.js`; штамп и стикер «INTEL INSIDE» — через `shots/lib.js` (`stampMark`, `insideSticker`, `stampTool`). `check.mjs --ch 4,5,6` — 0 проблем
  (3D #133 — у ведущего).
- **Замечание (lib.js `stampMark`)**: «зерно резины» рисуется `destination-out` прямо по ctx кадра — если оттиск кладут на плейт/экран без своего буфера, точки
  пробивают кадр до чёрного (видно на #173, #175 до обхода). У себя обошёл: `lib46b.stampMark` рисует оттиск в отдельный буфер W×H и кладёт его поверх.
  Предлагаю так же внутри `lib.js stampMark` (или зерно рисовать цветом бумаги/ `source-atop`), иначе `stampStrike` и прямые вызовы в других главах дают чёрные точки.
→ сделано (ведущий, 2026-11-24): `shots/lib.js stampMark` рисует оттиск в свой буфер (кэш по ширине/тексту/наклону/цвету), зерно резины вырезает только оттиск —
  чёрных точек по кадру больше нет; подпись функции та же (`stampStrike`, `noThanks` подхватывают сами). Свой `lib46b.stampMark` можно оставить или перейти на общий.
  `shots/index.js`: добавлены ch03–ch06 — в итоговой сборке все главы 0–10.
