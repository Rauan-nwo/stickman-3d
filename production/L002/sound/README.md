# L002 — звук (сборка кодом)

Перенос системы L001 (`production/L001/sound`, там подробный README и история) на ролик L002 «How Elon Musk Got Paid by the
Company He Called Evil». Правила — `wiki/craft/sound-design-longform.md` (§9б «звук везде, где есть действие», §9в, плотность
52–120 звуков в минуту). L001 не менялся: код скопирован и правится здесь.

## Что изменилось против L001 (замечание Рауана 2026-11-20)

«Со звуком поработай везде. Сделай полный SFX и убери шум. Проверь все кадры по звуку».

- **Синтетического шума в фоне нет.** Временная подложка фильма (`film/audio.mjs`, anoisesrc pink/brown — «дождь» и гул) в звук
  не идёт: видео фильма берётся только картинкой. В `render.py` убраны синтетические подложки (`SYN_BED`, `REC_FALLBACK`) и
  синтетический «пол» (`room_tone` −60 dBFS): подложка — только записи CC0, срез ниже 40 Гц и выше 7 кГц (у залов — 2.5–3 кГц,
  чтобы гул толпы не складывался в слова), уровни на 2–8 дБ тише L001 (−36…−48 дБ к голосу). Нет записи — слой молчит
  и пишется предупреждение (никакой подмены шумом).
- **Фон по месту и по картинке**: дождь — только в кабинете ведущего (виден за окном); зал биржи, торговый зал, Мемфис (турбины),
  дата-центр, Багамы (море), золотая лихорадка (река) и т.д. — таблица `BEDS` в `render.py`, места — `bedOf()` в `cues.mjs`.
- **Звук на каждое событие всех 348 планов** — сразу на весь фильм: общий словарь событий L001 + словарь L002 (колокол, конфетти,
  молоток судьи, гонг, пробка, сейф, турбины, принтер, ключи, кружка…), второй рывок `s.snaps`, удары камеры по словам `s.beats`,
  шаблоны L002 (пост X, телефон, весы, график, календарь, сплит — по `animatic/conf.js`), постановка героев пилота
  (`cues_manual.mjs`, формулы `film/shots/ch00.js`, `ch01.js`, `ch08.js`) и ручные добавки по всем главам (`cues_extra.mjs`).
- Исправлена ошибка, унаследованная от L001: `\w` в регэкспах словаря не ловил кириллицу («табличк\w*» не находил «табличка»),
  часть фоли молчала.
- Видео со звуком пишется в `sound/out/<имя>_sound.mp4` (папку фильма не трогаем).
- В сведение главы встроены проверки фона: `tools/noise_check.py` (шипение и шум), `tools/whisper_rest.py` (речь в фоне),
  `tools/verify_vocals.py` (крики/животные/сирены, earshot).

## Конвейер

```
animatic/timing.json + words.json + conf.js ─┐
film/shots/chNN.js (SKIP_PROPS, FLASH)       ├─ node sound/cues.mjs ─> cues.json (+ CUES.md)
sound/cues_manual.mjs (герои пилота)          │
sound/cues_extra.mjs (добавки по планам)     ┘
music_spec.json ─ music_plan.py ─> music_plan.json (+ MUSIC_PLAN.md)
film/out/<глава>.mp4 (+ .frames.json) ─ do_chapter.py ─> vis → snap_cues → render → check → noise_check → whisper_rest → verify_vocals
                                                     ─> sound/out/<глава>_sound.mp4, sound/out/<глава>/{voice,music,sfx,amb,mix}.wav,
                                                        CHECK.md, noise.json, whisper_rest.json, vocals_full.json; строка в CHAPTERS.md
```

| файл | что делает |
|---|---|
| `cues.mjs` | Монтажный лист L002 (все главы). Секунд в коде нет — всё из тайминга и слов. |
| `cues_manual.mjs` | Звук планов с героями (гл. 0, 1, 8) по формулам постановки; ключ — `'глава\|начало текста'`. |
| `cues_extra.mjs` | Добавки: то, что видно, но не ловится словарём (повторы штампов, нули с чека, двери на титре…). `'глава\|#title'` — титр главы. |
| `synth.py` + `synth_l002.py` | Процедурные звуки: переходы, удары, интерфейс, графика L002; запасные звуки мира (если записи нет). |
| `render.py` | Сведение: голос, эффекты (уровни `LEVEL`, «главные» `FEATURED`, плотность `MID_SKIP`, высота `VARY`), подложки `BEDS`, музыка с сайдчейном, мастер −14 LUFS / ≤ −1 dBTP. |
| `palette_rec.json` | Какие записи играют класс (записи L001 + новые L002 из `lib/palette_new.json`). |
| `music_spec.json`, `music/MUSIC.md` | Музыка по главам, лицензии CC BY, блок атрибуции для описания. |
| `LICENSES.md` | Каждый файл записи, который может прозвучать, — автор, страница, лицензия. |
| `tools/noise_check.py` | Подложка в паузах речи и по каждому плану: верх 6–16 кГц, плоскость спектра; сравнение с прежней подложкой. |
| `tools/whisper_rest.py` | Whisper по сумме без голоса (с VAD и без); галлюцинации Whisper («Thanks for watching») отделяются от речи. |
| `tools/sfx_gaps.py --cues` | План → событие → звуки; тихие места > 1 с (`out/SFX_GAPS.md`). |
| `tools/bed_scan.py` | Записи: шипение и разборчивая речь (Whisper). |

## Команды (из `production/L002`)

```
node sound/cues.mjs --ch 0,1                                  # лист (все главы) + таблица CUES.md по выбранным
C:/dev/tools/sound-venv/Scripts/python.exe sound/music_plan.py
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch0_1.mp4   # глава целиком: микс + все проверки
python -X utf8 sound/tools/sfx_gaps.py --cues > sound/out/SFX_GAPS.md
```

**Следующие главы (2–7)** — когда исполнитель положит `film/out/<имя>.mp4` и `<имя>.frames.json` (окно берётся из кадров F0/F1,
имя любое: `ch2_4`, `ch5_7`, `ch02`…):

```
cd /c/dev/projects/youtube-video/production/L002
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch2_4.mp4
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch5_7.mp4
```
Или по готовности картинки сам: `bash sound/tools/chapter_runner.sh ch2_4 ch5_7` (ждёт «ИТОГ» в `<имя>_flicker.txt`, сводит по одной).
Когда в главах 2–7 появятся герои — дописать их звук в `cues_manual.mjs` по образцу гл. 0–1 (время — те же формулы, что в
`film/shots/chNN.js`); добавки, которые постановка закроет сама, — убрать из `cues_extra.mjs`.

Весь фильм одним мастером (после склейки глав): `sound/master_full.py --video film/out/full.mp4` → `sound/out/full_sound.mp4`.

Питон для звука — `C:\dev\tools\sound-venv`; earshot — `C:\dev\tools\earshot\.venv` (вход 48 кГц!); Whisper — системный python.

## Полный ролик (2026-11-20)

```
python -X utf8 -I sound/tools/assemble_full.py            # главы ch0_1, ch2_4, ch5_7, ch8 -> film/out/full.mp4 (дыры между главами — повтор последнего кадра; кадров = timing.total·30)
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/master_full.py --video film/out/full.mp4   # -> sound/out/full_sound.mp4
cp sound/out/full_sound.mp4 film/out/full_sound.mp4
C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/full_check.py   # кадры, длина, LUFS/TP по mp4, сдвиг голоса к главам, тишина
```
Экспорт гл. 5–7 кончается на 21 кадр раньше гл. 8 (последнее слово + 0.6 с) — сборщик закрывает это повтором последнего кадра (лампа уже погасла).

## Звук под постановку раунда 1 (2026-11-20, после перерендера глав 21:00–21:22)

Постановка (`film/shots/chNN.js`, `film/act.js`) теперь сама решает, когда рука ставит штамп, бросает, пишет, идёт. Звук — по тем же формулам:
- `cues_manual.mjs` собирает части: `manual/ch00-03_08.mjs`, `manual/ch04-07.mjs` (по главам постановки), `manual/scenes3d.mjs` (3D Colossus:
  волны огней рядов, табло, таблички, шаги Дженсена — формулы `scenes/colossus/film.js`). Общий `K()` — `manual/common.mjs`.
- Новое в записи: `drop` — убрать звуки общих правил / шаблонов / `cues_extra` этого плана, которые постановка поставила заново
  (что убрано — `out/dropped_by_manual.json`); `h.STEPS(t0, t1, n, dur)` — касания ступней `act.walk`; `h.W` — точное слово (как `W_` постановки,
  префикс ловил чужое слово: «go» → «good»).
- `tools/act_scan.mjs` — снимает с кадров фильма все вызовы `act.js` (press/toss/pick/handshake/walk/turn/pen/penPath/writeHand/lampK) и смены
  состояния предметов -> `act_events.json` (для сверки формул; файлы фильма не меняет — act.js подменяется шпионом только в сборке `out/act_spy.html`).
- Новые классы: `step` (один шаг — нарезка `steps_0x` в `palette_rec.json`, поле `trim`), `hinge.creak` (скрип петель, span), `paper.crumple`.
