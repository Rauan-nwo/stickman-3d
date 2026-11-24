# L004 — звук (сборка кодом)

Перенос конвейера L003 (`production/L003/sound/README.md`; история — L002, L001) на L004 «How Intel Missed Everything» (10:53.5, 322 плана).
Правила — `wiki/craft/sound-design-longform.md`; подача по Топлесу — `raw/research/2026-11-24-toples-delivery-study.md` (разд. 6–7 и
«Музыка и звук (подробно)», 12 правил) с решениями координатора 2026-11-24 (что берём, что оставляем — ниже).

## Что изменилось против L003

- **Библиотека записей не копируется**: `palette_rec.json` / `palette_manual.json` ссылаются на `production/L003/sound/lib/...` (1.2 ГБ, CC0;
  L003 не меняем). Новый класс `cash.register` — только записи кассового аппарата (cash_01/02). Лицензии — `LICENSES.md` (`tools/licenses_l004.py`).
- `cues.mjs`: места L004 (`bedOf`), словарь фоли L004 (ряды ламп цеха, звонки, корона, плащ, кружки, табличка графика, банка с жуком, иней,
  чемодан, станок…), правило: к каждому удару штампа «NO, THANKS» — удар-панч `hit.punch` (гэг «бьёт по слову»); `out/unmatched_events.txt` —
  части событий шотлиста без звука (для проверки словаря). BUT-планы (`BUT-акцент` в колонке камеры) получают наезд-удар `whoosh.zoomin` + `hit.punch` (conf.js TRANS = 'zoom').
- Постановка героев (время по формулам `film/shots/chNN.js`): `manual/ch00-03.mjs`, `manual/ch04-06.mjs`, `manual/ch07-10.mjs` (загрузчик `cues_manual.mjs`).
  Сюжетные акценты в эффектах — `manual/extra_story.mjs` (обвалы: `hit.reveal` + спад `power.down`; ралли: райзер к первому «up», щелчки табло;
  касса; поворот «Until it wasn't.»). Добавки по картинке — `manual/extra_vis.mjs` (после `vis_audit`).
- Новые подложки (`render.py` BEDS): lab71, pcstore, fab, fab_alarm, site; биржа — exchange.
- **Музыка v1 по главам убрана**: `master_full.py` и `do_chapter.py` сводят без музыки (`--no-music`); вся музыка — `tools/music_v2.py` по
  `music/music_v2_spec.json` (собирает `music/build_spec.py`, он же пишет `music/MOOD_MAP.md` и `music/MUSIC.md`).
- **Подача Топлеса (v3)**: 22 куска (медиана 28 с) вместо 53, смена — рез 80 мс на начале фразы или через стоп-тишину (`stops`), эмбиент-электроника
  (Rising Tide, Intuit, Babylon, Floating Cities, Long Note Three…; барабаны — только список и ралли), без комедийных мотивов и BUT-стингов; тяжёлый
  удар — только три обвала; «остановка плёнки» (`tapestop`) и два райзера (`risers`) — оформленные входы в тишину; список — самый плотный трек (+4.5 дБ
  в спеке; страж запаса голоса оставляет ≈ +2) и свист на каждый пункт; титры глав и аутро — музыка вперёд (`forward`); финал — один трек,
  к вопросу +3.5 дБ (`ramps`); хвост 10 с после картинки (`tail_s`; последний кадр продлён). Прижим голосом −7 дБ (было −11, у Топлеса дакинга нет).
- **Эффекты по Топлесу** (`render.py` TOPLESS): уровень класса ≤ −10 дБ к медиане речи (≈ −15 к пикам), тише −28 — не ставим; убраны камерные удары
  `beat`, `snap.soft`, мем-звуки, свист склейки внутри сцены. Действия героев и штамп «NO, THANKS» (с ударом-панчем) — оставлены.
- Треки: `music/MUSIC.md` (21 трек в ролике, все CC BY 4.0; блок атрибуции для описания), реестр `music/music_ledger.json`.

## Команды (из `production/L004`)

```
node sound/cues.mjs --ch 0,1,2,3                                  # лист -> sound/cues.json, sound/CUES.md (таблица по --ch)
C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/check_classes.py     # все классы листа есть (запись или синтез)
python -X utf8 sound/music/build_spec.py                          # music_v2_spec.json + MOOD_MAP.md + MUSIC.md
# сверка с картинкой по частям (по одной! не во время рендера картинки):
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch0_3.mp4
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch4_6.mp4
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch7_10.mp4
node sound/tools/vis_audit.mjs                                    # -> sound/out/VIS_AUDIT.md -> правки в manual/extra_vis.mjs
python -X utf8 -I sound/tools/assemble_full.py                    # -> film/out/full.mp4
python -X utf8 sound/tools/merge_snapped.py                       # -> sound/out/cues_snapped.json
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/master_full.py --cues sound/out/cues_snapped.json   # стемы out/full/{voice,sfx,amb}.wav
C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/music_v2.py            # музыка + мастер -> sound/out/master.wav, out/full_v2/report.json
python -X utf8 sound/music/build_spec.py                          # MOOD_MAP.md с замерами
# картинка + 10 с последнего кадра под аутро (tail.mp4: последний кадр, x264 crf 16 slow, 300 кадров; склейка concat -c copy) -> full_video_tail.mp4
ffmpeg -i <full_video_tail.mp4> -i sound/out/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart film/out/full_sound.mp4
C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/full_check.py --video film/out/full_sound.mp4 --mix sound/out/master.wav --out sound/out/full_v2/full_check.json --tail 10
python -X utf8 sound/tools/full_stt.py                            # Whisper medium.en: WER сухого голоса и мастера -> out/full_v2/stt.json
```

Машина не тянет две тяжёлые задачи сразу (OOM): части сводить по одной и не во время рендера картинки.

## Итог (2026-11-24)

- **`out/master.wav`** (663.48 с = картинка 653.48 + аутро 10 с) и **`film/out/full_sound.mp4`** (19 904 кадра = 19 604 + 300 кадров последнего
  кадра под аутро; AAC 320k).
- Лист эффектов: 1882 звука (209 планов с ручной постановкой), подогнан к картинке: в ±1 кадр — ch0_3 161/162, ch4_6 117/118, ch7_10 124/124
  сверяемых событий (`CHAPTERS.md`); пропуски `vis_audit` — `manual/extra_vis.mjs`; шум подложек — чисто во всех частях.
- Замеры (`out/full_v2/report.json`, `full_check.json`, `stt.json`):
  - мастер −14.1 LUFS, −1.9 dBTP (mp4 после AAC: −14.1 LUFS, −1.7 dBTP); голос −14.2, музыка −25.3 (≈ 11 LU под голосом), эффекты −32.7, подложки −47.4 LUFS;
  - запас голос − музыка под речью (окна 1.5 с): медиана 10.6, p10 9.3, p5 9.2 дБ; ≥ 8 дБ — 97.4 % окон без трёх ударов обвала, 96.8 % со всеми
    (оставшиеся провалы — паузы титров 1.0 с, где музыка выходит вперёд, и удары обвала, сами по себе на 3 дБ тише речи);
  - музыка в паузах ≥ 1 с громче, чем под речью, на 5.2 дБ (было 6.6);
  - эффекты к пикам голоса (50 мс, 752 события): медиана −23.0 дБ, p95 −10.6, ≤ −12 дБ — 93.5 %;
  - стопы: музыка внутри ≤ −91.8 dBFS; Whisper medium.en: WER сухого голоса 5.2 %, мастера 5.0 % (музыка и эффекты слов не съедают);
  - цифровой тишины ≥ 0.3 с нет, сдвиг глав к полному миксу 0 мс, кадров 19 904 из 19 904.
- Тишина (стопы): 0:00.0–0:04.2 (хук и догадки, музыка входит на «No.»), 0:22.2–0:24.1 («…billion dollars — gone»), 3:30.9–3:32.9
  («Twenty billion dollars.»), 4:08.4–4:09.2 («Right?»), 8:47.2–8:48.2 («Silence.»), 9:04.3–9:06.1 («But a chart can go both ways», после
  остановки плёнки), 9:53.7–9:55.7 («Who is it? — He won't say.»), 10:48.0–10:50.1 (финальный вопрос, удар штампа в тишине).

## v4 (2026-11-24, правка Рауана: «музыка 0:38–1:42 выбивается»)

- Список 0:38.3–0:53.7: Ethernight Club → **Limit 70** (с 1:52.9 трека); гл. 1 0:53.7–1:41.6: Digital Lemonade → **Ossuary 7 - Resolve** (с 2:46.7).
  Выбор — по цифрам, `tools/music_match.py` → `music/MATCH_v4.md` (центроид, доли полос, атаки/с, доля ударных HPSS, темп, LUFS; цель — соседи
  Galactic Rap и Secrets of the Schoolyard + палитра ролика): расстояние до цели 0.80 → 0.36 (список) и 1.51 → 0.34 (гл. 1).
- Пересведена только музыка (стемы голоса, эффектов, подложек — прежние): мастер −14.1 LUFS, −1.9 dBTP (mp4 −1.7); на 0:30–1:50 запас голоса
  медиана 10.4 дБ, ниже 8 дБ — одно окно (пауза титра гл. 1, как в v1); стыки 0:38.3 / 0:53.7 / 1:41.6 без щелчков (скачок сэмпла на стыке
  меньше обычных атак трека). Видео: `film/out/full_sound_subs.mp4` = картинка `full_sound_subs_v1.mp4` (copy) + новый звук; сдвиг к v1 — 0 мс.
  Прежние версии: `film/out/full_sound_subs_v1.mp4`, `film/out/full_sound_v1.mp4`, `sound/out/master_v1.wav`.

## Что осталось

1. Рауан на слух не проверял: треки по кускам (`music/MOOD_MAP.md`), стопы, райзеры, остановку плёнки, громкость эффектов.
2. Медиана куска 28 с (у Топлеса ~35): если «музыка скачет» — слить m16+m17, m21+m22.
3. Аутро продлевает ролик на 10 с последним кадром (штамп в луче) — если картинку доснимут, перемиксовать без `tail_s`.

## Sources

- `production/L003/sound/README.md` — конвейер L003
- `wiki/craft/sound-design-longform.md` — правила звука лонгов
- `raw/research/2026-11-24-toples-delivery-study.md` — подача по Топлесу
