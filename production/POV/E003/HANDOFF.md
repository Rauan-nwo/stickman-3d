# E003 «2,300 Feet Down» — как собран ролик

Готовый ролик: `out/E003_full_v10.mp4` (8:01, 1920×1080, 30 к/с; в git не лежит).
Всё ниже запускается из `production/POV/E003`, если не сказано иначе.

## 0. Что нужно на машине
- Node + Playwright/Chromium из `engine/node_modules` (рендер, проверки).
- Python 3 (`python`) — тайминги, озвучка.
- Звуковой venv: `C:/dev/tools/earshot/.venv/Scripts/python.exe` (numpy, scipy, soundfile, mido, pedalboard).
- FluidSynth + GeneralUser GS (пути в `audio/music.py`).
- ffmpeg.
- Ключи в `raw/_secrets/` (не в git): `voicegen-api-key.txt`, `voicegen-api-key.old.txt` (пакет astral, флаг `VG_OLDKEY=1`).
- Тяжёлые исходники, которых нет в git: `python -X utf8 assets/fetch.py` скачает фототекстуры (Poly Haven) и записи (Freesound) по `audio/assets/manifest.json`.

## 1. История → тайминг
1. `script.md` — сценарий (EN-реплики по сценам), `shotlist_ru.html/pdf` — шот-лист с режиссурой.
2. `voice/lines.py` — каждая реплика с эмоцией по шкале (Cartesia: `<emotion>`, `<volume>`, `<speed>`, `<break>`, `[laughter]`; эмоция меняется внутри фразы).
   Голоса (ElevenLabs-каталог через VoiceGen, модель `sonic-preview`): Хэнк — Mountain Man, Дев — Mr. Pete, Кэл — Jett.
   `VG_OLDKEY=1 python -X utf8 voice/lines.py` → `voice/lNNN.mp3` + `voice/lines.json` (слова с таймкодами, faster-whisper).
3. `python timeline.py` → `timeline.json`: события `ev` (секунды) и реплики. Длина ролика задаётся здесь (сейчас ровно 8:01).

## 2. Картинка
- `set_mine.js` — шахта: выработки, крепь, кабель, камни, трос с конусами, клеть, камера 7, станция; фототекстуры `pbr(id, repeat, {gain…})`.
- `film.js` — постановка: камера (`k(t, pos, look)`, `along()`), герои (`HK/DV/KID.track/emote/arms`), свет по времени (`setAt`), руки (`ARMS`: `kit/arms.js`), письмо (`kit/writer.js`), HUD, выборы.
- Набор POV: `../kit/` — `pov.js` (рендер, цвет `grade`, `exposure`), `actor.js` (2D-герои), `arms.js` (руки по действиям в мире, `tool` — инструмент в щепоти), `hand3d.js` (3D-кисть, позы), `writer.js` (буквы под кончиком), `patch.mjs` (рендер кусками).
- `node build.mjs` → `out/film.html`. Сборка падает, если комментарий закрыл код на той же строке.

## 3. Проверки (до любого рендера; все должны быть чистыми)
```
node qa_full.mjs out/film.html      # камера: рывки, вертикальный взгляд, близость к героям, «из ниоткуда»
node tools/contacts.mjs             # руки достают до целей (трос, вентиль, карандаш, мел…)
node tools/idle.mjs                 # пустые простои > 2.5 с (оставлены: ответ стуками 5:35, вставка записки 6:46)
node tools/err.mjs                  # ошибки страницы
```
Потом — каждое действие рук полным кадром, 5–10 к/с: `node ../../../engine/tools/render.mjs out/film.html out/x/s --stills 12.3s,…`.

## 4. Звук
```
C:/dev/tools/earshot/.venv/Scripts/python.exe -I -X utf8 audio/music.py   # живая музыка (FluidSynth): тема Хэнка, давящий гул, литавры выборов
C:/dev/tools/earshot/.venv/Scripts/python.exe -I -X utf8 audio/mix.py     # настоящие записи CC0 + голоса по шкале + музыка → audio/part1_raw.wav
```
Громкость: замер ebur128 → одна общая поправка к −14 LUFS → `alimiter=limit=0.89` → `out/mix_v8.wav`.
Скачки громкости: `node ~/.claude/skills/soundtrack/scripts/sync-check.mjs <mp4> --cues-file out/cues.json` (допустим только удар второго завала).
Источники и лицензии: `audio/assets/manifest.json`, `audio/CREDITS.md` (в описание ролика).

## 5. Рендер кусками
```
node ../kit/patch.mjs out/film.html out/chunks --all  --sound out/mix_v8.wav --out out/E003_full.mp4   # всё (≈25 мин)
node ../kit/patch.mjs out/film.html out/chunks --only 6:05-6:08,6:43-6:55 --sound … --out …          # только куски правки
node ../kit/patch.mjs out/film.html out/chunks --from 4:20 …                                           # длина изменилась после 4:20
```

## 6. Правила, которые сложились на этом ролике
- Руки делают дело: держат, берут, пишут, крутят — проверка касаний кодом; тело тянется к цели (≤45 см), дальше — переставить сцену.
- Письмо — буквы появляются под кончиком; важный текст — вставкой сверху (как в «Стикман Нуар»).
- Говорящий лицом к собеседнику; без оскала; повороты мягкие.
- Звук — только настоящие записи + живая музыка; голос всегда поверх (музыка уступает −7 дБ); тишина — тон пещеры, не ноль.
- Без пустых простоев; каждая пауза — с действием или смыслом.

См. память: pov-check-actions, pov-arms-real, pov-sound-and-rig-e003.
