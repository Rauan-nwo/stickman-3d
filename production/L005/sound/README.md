# L005 — звук (сборка кодом)

Перенос конвейера L004 (`production/L004/sound/README.md`) на L005 «They Bought All the Silver» (братья Ханты, 11:37.0, 383 плана, 15 глав).
Правила — `wiki/craft/sound-design-longform.md`; подача по Топлесу v3 — `raw/research/2026-11-24-toples-delivery-study.md` («Музыка и звук
(подробно)», «Правила сведения»); волна эмоций — `production/L005/direction.md`.

## Что изменилось против L004

- **Библиотека записей не копируется**: палитры ссылаются на `production/L003/sound/lib/...` (CC0). Лицензии — `LICENSES.md` (`tools/licenses_l005.py`, 283 файла).
- `cues.mjs`: места L005 (`bedOf`: зал COMEX, офис Хантов, Bache, хранилище, Техас 1930, Ливия, гостиная 1971, плавильня, плёночная фабрика,
  ринг, Бока-Ратон, Конгресс, суд, аукцион, кабинет ведущего) и словарь фоли L005 (тикеты и бланки, трубки, телетайп, табло, линия цены,
  штампы, нефть, пыль, карты и фишки, маркер, листки календаря, радио, ТВ, слитки и стеллажи, тигель, самолёты, прожектор, касса, ящик с ложками,
  монета, жалюзи, гонг, свисток, молоток аукциона, бокалы, вспышка фотографа…). Ручной постановки по формулам (`manual/chNN.mjs`) нет:
  действия берутся из событий шотлиста (`ev`) и подгоняются к картинке `snap_cues.py`; пропуски — `manual/extra_vis.mjs`
  (собирает `tools/vis_to_extra.py` из `out/VIS_AUDIT.md`); сюжетные акценты — `manual/extra_story.mjs` (два пика, удары).
- Подложки (`render.py` BEDS): texas, desert, shack, living71, vault, airfield, street80, smelter, **breather** (передышка 5:40–6:21 — только мягкий
  тон комнаты), **hall_empty** (пауза 4.8 с — тон пустого зала). `cues_manual.mjs` BED_OVERRIDE: гл. 6 moneyman → breather, гл. 10 → hall_empty.
- `vis.py` читает кадры потоком (8 бит яркости): на 9000 кадрах целиком в float32 было 6 ГБ.
- **Музыка** (`music/build_spec.py` → `music_v2_spec.json`, `MOOD_MAP.md`, `MUSIC.md`): 24 куска, медиана 29 с, 22 трека Kevin MacLeod (CC BY 4.0,
  новых нет — реестр и файлы из L004); 8 стопов (хук 0–7.9 с, «That's the problem», «What oil? — Exactly», «Pass the potatoes», **передышка
  339.4–380.7**, **пауза 533.6–538.4**, «Not even a spoon?», финальный вопрос); райзеры в два пика («falling by half», «Silver falls»), тяжёлый удар —
  только на них; выход из передышки — новый трек на «But somebody else…»; финал — один трек, к вопросу +3 дБ. Уровень — правило 2 Топлеса
  (`target_music_lufs` −30, страж 12–16 дБ): медиана запаса голос − музыка ≈ 15 дБ (у L004 было 10.6). Хвоста после картинки нет (`tail_s` 0).

## Команды (из `production/L005`)

```
node sound/cues.mjs --ch 0                                          # лист -> sound/cues.json, CUES.md, out/unmatched_events.txt
C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/check_classes.py
python -X utf8 sound/music/build_spec.py
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/stage_ch0_4.mp4 --no-stt   # по одной!
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch5_9.mp4 --no-stt
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch10_14.mp4 --no-stt
node sound/tools/vis_audit.mjs ; python -X utf8 sound/tools/vis_to_extra.py   # -> manual/extra_vis.mjs, затем снова три do_chapter
python -X utf8 sound/tools/merge_snapped.py
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/master_full.py --cues sound/out/cues_snapped.json
C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/music_v2.py          # -> sound/out/master.wav (шкала голоса, 697.02 с)
ffmpeg -i film/out/L005_preview_v2.mp4 -i sound/out/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart film/out/L005_full_sound.mp4
C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/full_check.py --video film/out/L005_full_sound.mp4 --mix sound/out/master.wav --out sound/out/full_v2/full_check.json
python -X utf8 sound/tools/full_stt.py
```
Цепочка целиком — `sound/out/chain2.sh` / `chain3.sh`. Машина не тянет две тяжёлые задачи сразу: части — по одной, не во время рендера картинки.
Перерендер картинки на той же шкале: перемукс `master.wav` (одна команда ffmpeg); если сдвинулись действия — снова do_chapter нужной части → merge → master.

## Итог (2026-11-26)

См. `out/full_v2/report.json`, `full_check.json`, `stt.json`, `CHAPTERS.md`, `out/VIS_AUDIT.md`; цифры — в отчёте ниже (раздел заполняется по последнему прогону).

- **`out/master.wav`** (697.02 с, шкала голоса) и **`film/out/L005_full_sound.mp4`** (картинка `L005_preview_v2.mp4` copy, 20 911 кадров + AAC 320k).
  Части сведены на финальной картинке (ch5_9 — после перерендера 12:04).
- Лист: 1415 звуков; в ±1 кадр — ch0_4 212/213, ch5_9 172/175, ch10_14 117/120 сверяемых событий; vis_audit после добавок: событий без звука 0,
  движений без звука 3; шум подложек — чисто, earshot «голоса» в фоне — чисто (птицы в офисе Хантов убраны: подложка boardroom).
- Мастер −14.1 LUFS, −1.9 dBTP (mp4 −14.1 / −1.8); голос −14.1, музыка −29.6, эффекты −32.0, подложки −47.0 LUFS; запас голос − музыка под речью
  медиана 14.6, p5 12.1 дБ, ≥ 8 дБ — 98 % окон; эффекты к пикам голоса медиана −22.6 дБ, ≤ −12 дБ — 92 %; стопы: музыка ≤ −88.6 dBFS.
- Whisper medium.en: WER сухого голоса 5.6 %, мастера 7.0 % (+1.4 п.п.). Сдвиг частей к полному миксу 0 мс; старт видеопотока 21 мс — так же в
  исходной `L005_preview_v2.mp4` (edit list x264), к звуку не относится. Тишина < −60 dBFS ≥ 0.3 с — только в паузе 8:53–8:57 (задумано: тон зала тихий).

## Что осталось

1. Рауан на слух не проверял: треки по кускам (`music/MOOD_MAP.md`), уровень −16 LU (тише L004 — по правилу Топлеса), стопы, передышку, паузу.
2. Свистка рефери в библиотеке нет — стоит короткий свист `whoosh.small`; радио 1973 — гул `tv.hum` (класса `static` нет).
3. «Звук не на кадре» (`VIS_AUDIT.md`, 3-й раздел, ~100 звуков со сдвигом 4–15 кадров к ближайшему движению) — эвристика; ручной постановки по
   формулам `film/shots` (как в L004) нет, при правках на слух — разбирать по таблице.

## Sources

- `production/L004/sound/README.md` — конвейер L004
- `wiki/craft/sound-design-longform.md` — правила звука лонгов
- `raw/research/2026-11-24-toples-delivery-study.md` — подача по Топлесу
- `production/L005/direction.md`, `production/L005/script.md` — волна эмоций, главы
