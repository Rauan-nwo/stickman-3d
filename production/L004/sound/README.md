# L004 — звук (сборка кодом)

Перенос конвейера L003 (`production/L003/sound/README.md`; история — L002, L001) на L004 «How Intel Missed Everything» (10:53.5, 322 плана).
Правила — `wiki/craft/sound-design-longform.md`; подача по Топлесу — `raw/research/2026-11-24-toples-delivery-study.md` (разд. 6–7 и
«Музыка и звук (подробно)» — правила оттуда ещё вносятся, см. «Что осталось»).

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
  `music/music_v2_spec.json` (собирает `music/build_spec.py`, он же пишет `music/MOOD_MAP.md` и `music/MUSIC.md`). Новое в music_v2:
  `src: auto` (ровный кусок трека, не повторяющий уже взятые), время по слову голоса `{w, near, edge}`, стинги пяти видов (гэг, шутка, BUT,
  обвал, удар), `mutes` (джингл «Bum, bum…», «Silence.»), страж стингов «не громче речи − 3 дБ», память — одна дорожка на фильм (≈ 250 МБ).
- Треки: 28 Kevin MacLeod (CC BY 4.0), из них 11 новых (скачаны 2026-11-24) — `music/MUSIC.md`, реестр `music/music_ledger.json`.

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
ffmpeg -i film/out/full.mp4 -i sound/out/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k sound/out/full_sound.mp4
```

Машина не тянет две тяжёлые задачи сразу (OOM): части сводить по одной и не во время рендера картинки.

## Состояние (2026-11-24)

Готово (без финального мастера — ждём правила «как у Топлеса»):
- Лист эффектов `cues.json` / `CUES.md`: 1875 звуков, 209 планов с ручной постановкой (manual/ch00-03, ch04-06, ch07-10), 130 классов —
  все есть (запись CC0 или синтез). Штамп «NO, THANKS»: 12 ударов в листе (#16 #19 #21 #24 #68 #89 #117 #305 #307 #309 #310 #320) + удар-панч;
  лежащие штампы (#17, #123/#124, #241, #299, #322) — без удара.
- Сверка с картинкой: `ch0_3` — 260/261 событий в ±1 кадр, `ch7_10` — 214/214 (`CHAPTERS.md`, `out/<часть>/CHECK.md`, `out/VIS_AUDIT.md`);
  пропуски vis_audit внесены в `manual/extra_vis.mjs`; шум подложек — чисто (птицы в office_day/loft_day/site срезаны сверху).
- Черновое сведение всего фильма (лист без ручной постановки и без подгонки к картинке; музыка — полная): `out/master_draft.wav`.
  Замеры (`out/full_v2/report.json`): мастер −14.0 LUFS / −1.3 dBTP; голос −14.2, музыка −25.5, эффекты −31.7, подложки −47.4 LUFS;
  запас голос − музыка под речью (окна 1.5 с): медиана 10.4 дБ, без окон со стингами ≥ 8 дБ в 98.9 % (p5 9.2), со стингами — 90.8 %;
  стинги — не громче речи − 3 дБ (страж срезал гэги на 3.4 дБ, обвалы на 4.2).

## Что осталось

1. **Правила музыки и звука «как у Топлеса»** (раздел «## Музыка и звук (подробно, 2026-11-24)» в `raw/research/2026-11-24-toples-delivery-study.md`):
   перенести в `music/build_spec.py` (длина блоков, уровни музыки к голосу, стинги, тишина, звуковые иллюстрации) и в лист эффектов.
2. Картинка `film/out/ch4_6.mp4` (рендерится): `do_chapter.py film/out/ch4_6.mp4 --no-stt --no-vocals`, `vis_audit` → `manual/extra_vis.mjs`.
3. Полный прогон по командам выше: `assemble_full` → `merge_snapped` → `master_full --cues out/cues_snapped.json` → `music_v2` →
   **`out/master.wav`**, `full_check.py` (с Whisper: WER сухого голоса и микса), `build_spec.py` (замеры в MOOD_MAP.md).
4. Решить по замеру: стинги дают 9 % окон речи с запасом < 8 дБ (в L003 — 3 %); если Рауан скажет «голос местами тонет» — поднять
   `sting_below_voice_db` до 5–6 или ставить гэги строго после панча.
5. Рауан на слух не проверял: треки по блокам (`music/MOOD_MAP.md`), мотивы стингов, громкость эффектов.

## Sources

- `production/L003/sound/README.md` — конвейер L003
- `wiki/craft/sound-design-longform.md` — правила звука лонгов
- `raw/research/2026-11-24-toples-delivery-study.md` — подача по Топлесу
