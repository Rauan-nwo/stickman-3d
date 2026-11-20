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
film/words.js         рот: липфлап только на словах своего героя (sp)
film/clips3d/chNN.js  3D-планы с нативной сценой production/L002/scenes/<scene> (зона 3D-агента); пусто = прокси аниматика
film/final.mjs        финал: нативные 3D, кадры PNG из браузера -> одно кодирование x264 crf 16; голос; дорожки для звука; ворота мерцания
film/audio.mjs        голос + временная подложка + удары под название
film/check.mjs        каждый ключ = ровно один план; у каждого плана с героями (L*) есть постановка; 3D — нативная сцена; lint_shots.mjs
film/qa.py            листы приёмки: каждый 3-й кадр (sheets), непрозрачность (opacity), кто говорит (mouths)
film/flicker.py, speech_check.py, verify3d.py, maptable.mjs, make_plates.py (производные плейты в film/assets/)
```
Слоты браузеров — ОБЩИЕ с L001 и всеми агентами: `production/L001/film/slots.mjs` (не больше 2 рендеров на машину). `final.mjs` берёт их сам.

## Команды
```
node production/L002/film/check.mjs --ch 0,1,8
node engine/tools/build.mjs production/L002/film/entries/ch0_1
node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L002/film/entries/ch0_1/out/film.html <папка>/s --stills 38,310,1928
node production/L002/film/final.mjs --ch 0,1 --entry ch0_1 --name ch0_1            # видео + ch0_1_voice.wav, ch0_1_tempbed.wav; ворота мерцания
python production/L002/film/qa.py sheets production/L002/film/out/ch0_1.mp4 0,1    # out/qa/ch<N>_p<k>.jpg (каждый 3-й кадр), out/qa_ch<N>.jpg
python production/L002/film/speech_check.py --ch 0,1 --whisper production/L002/film/out/ch0_1_voice.wav
python production/L002/film/qa.py mouths 0,1
# непрозрачность: герои одни на чёрном и белом
node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L002/film/entries/ch0_1/out/film.html <dir_k>/k --stills <кадры> --set solo=k --png
node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L002/film/entries/ch0_1/out/film.html <dir_w>/w --stills <кадры> --set solo=w --png
python production/L002/film/qa.py opacity <dir_k> <dir_w>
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

## Правила картинки (обязательно) — `wiki/craft/stickman-noir.md` §3–7, `production/L001/film/README.md` «Правила картинки» и «Правило хвата»
Стоящий — ступни на полу, контактная тень; сидящий — по центру стула; за столом/проёмом ноги закрыты маской; кисть-точка поверх края предмета,
предмет уходит от кисти, масштаб реальный; рука от плеча героя в кадре (во вставке — рукав героя от края кадра); рот — только на своих словах;
никакой модуляции яркости всего кадра (вспышки — отдельные события 2–3 кадра); правило 3 — реальные люди не совершают недоказанного
(Бэнкман-Фрид в тюрьме — только тень); тени головы — noirShade, у Даниэлы и Бэнкман-Фрида задан shadeCutY.
