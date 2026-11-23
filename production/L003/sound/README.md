# L003 — звук (сборка кодом)

Перенос системы L002 (`production/L002/sound/README.md` — подробный конвейер и история) на L003 «Nvidia Without Jensen» (10:42, 247 планов).
Правила — `wiki/craft/sound-design-longform.md`. Библиотека записей (`lib/rec`, `lib/cand`), палитра `palette_rec.json`, синтез — копия L002
(новых скачиваний нет). Лицензии — `LICENSES.md` (`tools/licenses_l003.py`), VoiceGen — `LICENSES_voicegen.md`, музыка — `music/MUSIC.md`.

## Что изменилось против L002

- **Части рендера**: `ch0_2` (гл. 0–2), `ch3_4` (гл. 3–4), `ch5_8` (гл. 5–8) — `film/out/<часть>.mp4` + `.frames.json`.
- `cues.mjs`: места L003 (`bedOf`), шаблоны в финальном режиме (`FIN.on = true`, как `core.js` при `HK.final`): карточка по финальной формуле печати,
  график по участкам `seq.seg` / столбикам, новые шаблоны **T-wheel** и **T-arch** (`conf.js` WHEELS / ARCHES), вычёркивание строк документа;
  `conf.js` L003 читает и `timing.json` (подставляется текстом), `SKIP_PROPS` с константами-регэкспами (`ALL`).
- Постановка: `manual/ch00-02.mjs`, `manual/ch03-04.mjs`, `manual/ch05-08.mjs` (формулы `film/shots/chNN.js`); добавки — `manual/extra_*.mjs`
  (собирает `cues_extra.mjs`). Образцы L002 — `manual/_l002/`.
- Подложки громче: `AMB_BY_DENSITY['mid'] = +10 дБ` (в L002 фон −56.8 LUFS — «слишком тихо»; цель −45…−48). Новые подложки: newsroom,
  rain_office, diner, kitchen, corridor, pro_kitchen, storm, press, oval, factory.
- Музыка на титрах: на титрах L003 идёт голос, поэтому «hold» не поднимает музыку под словами (`render.py`).
- Мастер по листу, подогнанному к картинке: `tools/merge_snapped.py` → `out/cues_snapped.json` → `master_full.py --cues`.

## Команды (из `production/L003`)

```
node sound/cues.mjs --ch 0,1,2
C:/dev/tools/sound-venv/Scripts/python.exe sound/music_plan.py
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch0_2.mp4   # по одной части!
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch3_4.mp4
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/do_chapter.py film/out/ch5_8.mp4
node sound/tools/vis_audit.mjs                                   # -> sound/out/VIS_AUDIT.md
python -X utf8 -I sound/tools/assemble_full.py                   # -> film/out/full.mp4
python -X utf8 sound/tools/merge_snapped.py                      # -> sound/out/cues_snapped.json
PYTHONIOENCODING=utf-8 C:/dev/tools/sound-venv/Scripts/python.exe sound/master_full.py --video film/out/full.mp4 --cues sound/out/cues_snapped.json
cp sound/out/full_sound.mp4 film/out/full_sound.mp4
C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/full_check.py
# музыка v2 по настроениям (music/MOOD_MAP.md): новая музыка + готовые стемы голоса/эффектов/подложек -> sound/out/master_v2.wav
C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/music_v2.py
ffmpeg -i film/out/full_sound.mp4 -i sound/out/master_v2.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k sound/out/full_sound_v2.mp4
C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/full_check.py --video sound/out/full_sound_v2.mp4 --mix sound/out/master_v2.wav --out sound/out/full_v2/full_check.json
```

Машина не тянет две тяжёлые задачи сразу (OOM): части сводить по одной и не во время рендера картинки.

## Sources

- `production/L002/sound/README.md` — конвейер L002
- `wiki/craft/sound-design-longform.md` — правила звука лонгов
