# L004 — озвучка Fish Audio (EN): живой рассказчик

Английская дорожка ролика «How Intel Missed Everything» на конвейере L003 (`production/L003/voice_fish/`), скопированном и
дополненном. Модель `s2.1-pro-free`. Главное новое — рассказчик не монотонный: смена эмоций по меткам `{тон}` сценария,
темп по участкам, новый голос рассказчика (выбран по замерам, см. «Рассказчик»). RU не делался.

## Что где

| файл | что это |
|---|---|
| `../make_narration.py` | `script.md` → `../narration.txt` (261 строка: фраза рассказчика или реплика `[ИМЯ] текст`); `--cues` — строки с тоном `{тон}` и паузами `‖` из сценария |
| `narration_directed.txt` | те же 261 строка с метками S2 и префиксом `{tempo=… gap=…}` |
| `check_directed.py` | сверка: текст без меток = `narration.txt`, ≤ 3 меток на строку, только известные метки |
| `cast.json` | голос на каждого из 16 говорящих: id, имя в библиотеке Fish, speed, `f0_hz` (проба), `f0_track_hz` (дорожка), заметка |
| `cast_candidates.json`, `cast_probe.py` | кандидаты и пробы ролей (`out/cast_probe/*.mp3`, `out/cast_probe/probe.json`) |
| `narrator_probe.py` | проба рассказчика на хуке: 5 голосов × 12 строк × 2 дубля (`out/narrator_probe/`) |
| `liveliness.py` | замеры «живости»: разброс f0 и темпа (`track` — по готовой дорожке, `takes` — по дублям, `pace` — темп по участкам) |
| `retake.py`, `retake_f0.py`, `recheck_small.py` | передубль строки по whisper; передубль тяжёлых строк, прочитанных в высоком регистре; перепроверка выбросов `small.en` |
| `role_f0.py` | медиана f0 каждой роли по дорожке → `f0_track_hz` в `cast.json` |
| `fishlib.py`, `fish_voice.py`, `fish_mix.py`, `check_dropouts.py` | конвейер L003 |
| `out/voice_fish_en.mp3` | дорожка целиком |
| `out/lines_fish.json` | строки и слова с таймингами (`line, speaker, voice, text, start, end, words[{w,s,e}]`) |
| `out/fish_verify_en.json`, `out/fish_levels_en.json`, `out/fish_takes_en.json`, `out/dropouts_en.txt`, `out/fish_cache/`, `out/fish_trim/`, `out/*.log` | проверка, уровни, дубли, кеш, логи (в git не идут: `production/**/out/`) |

## Что изменено против L003

- Пути `L003` → `L004`; приватный файл голосов — `raw/_secrets/l004_cast_private.json` (не нужен, его нет).
- `make_narration.py`: главы `## 0.`…`## 10.` (до `---` после главы 10 или до конца файла); вырезаются метки `[ФЧ…]`,
  `[атриб…]`, `[🔎…]`, `[расчёт…]`, `[≈…]`; строки `{тон: …}` и знак `‖` в текст не идут; ремарка `*AIDE (напевает):*` → AIDE.
  Фраза режется и по `.‖`/`?‖`. Режим `--cues` печатает каждую строку с её тоном и паузой — по нему писалась режиссура.
- `fish_voice.py`:
  - **пер-строчный темп и пауза**: строка `narration_directed.txt` может начинаться с `{tempo=1.10 gap=0.5}` (снимается до
    запроса). `tempo` умножает speed роли и уходит в `prosody.speed` запроса Fish; `gap` — пауза перед строкой при сборке
    (перед главой — большая из `gap` и 1,0 с). Почему `prosody.speed`, а не ускорение после: проверено на одной фразе
    (speed 0.8 / 0.9 / 1.0 / 1.1 / 1.2 по 2 дубля): длина меняется обратно скорости (среднее 4,87 / 4,41 / 3,87 / 3,54 /
    3,10 с), медиана высоты голоса не сдвигается (90–102 Гц, как между дублями одной скорости), whisper — 1,0 у 9 из 10
    дублей (0,98 у одного на 1.2). Берём 0.84…1.14 — внутри проверенного диапазона, без постобработки звука;
  - в список «метка прочитана вслух» добавлены новые метки (`amused`, `shocked`, `delighted`, `proud`, `embarrassed`,
    `indifferent`, `resigned`) и слова префикса (`tempo`, `gap`).
- Паузы — как в L003: рассказчик→рассказчик 0,2 с, вокруг реплик 0,15 с, перед главой 1,0 с (строки 21, 40, 64, 98, 119,
  141, 175, 198, 220, 242).

## Как пересобрать

```
python production/L004/make_narration.py
python production/L004/voice_fish/check_directed.py
python production/L004/voice_fish/fish_voice.py all en --retime
python production/L004/voice_fish/retake_f0.py 175 3
python production/L004/voice_fish/fish_voice.py assemble en --retime
python production/L004/voice_fish/check_dropouts.py production/L004/out/voice_fish_en.mp3 production/L004/out/lines_fish.json
python production/L004/voice_fish/role_f0.py
python production/L004/voice_fish/liveliness.py track production/L004/out/voice_fish_en.mp3 production/L004/out/lines_fish.json
python production/L004/voice_fish/liveliness.py pace
```

**Шкала не заморожена картинкой**: последняя сборка — `--retime`. Как только по `lines_fish.json` начнут ставить
аниматик — только без `--retime`.

## Режиссура (по разбору Топлеса, `raw/research/2026-11-24-toples-delivery-study.md`, правила 10–12)

- Эмоция идёт за меткой `{тон}` сценария и меняется почти на каждой фразе: самый длинный отрезок рассказчика с одной
  эмоцией — 15,1 с (строка 19, список «In the next ten minutes…»), дальше 11,0 с (строка 110) и ≤ 9,4 с — требование
  «не реже 40–60 с» выдержано с запасом. Не больше 3 меток на строку (`check_directed.py`).
- Вопросы к зрителю и «загадки» — `[curious]` («Bitcoin?», «Would Intel make it?», «Its replacement?», «Who is it?»,
  финальный вопрос); азарт и перечисления — `[excited]`.
- Шутки и ирония — `[sarcastic]`/`[amused]` («My sleep schedule?», «…like a teenager eats pizza», «…basically Intel's
  hobby», «…moves into your spare room», «…my heart rate during a horror movie»); реплики-гэги героев — `[bored]`,
  `[embarrassed]`, `[resigned]`, `[indifferent]`, `[proud]`.
- Удары и цифры обвала — `[serious]`/`[shocked]` («One hundred and forty billion dollars — gone», «The stock falls
  twenty-six percent», «minus twenty-nine percent», «The worst day since 1974»); тише — `[soft tone]`/`[mysterious]`, грусть — `[sad]`.
- Паузы: `‖` между фразами — `gap=0.5` (перед ответом на свой вопрос: «And the volume? ‖ "A hundred times…"», «Its
  replacement? ‖ Nvidia.», «Who is it? ‖ He won't say.»; перед шуткой — `gap=0.4…0.5`); `‖` внутри фразы — `[break]`
  (на дорожке 0,4–0,68 с: «…thirty years, ‖ you stop…» 0,58; «…one question: ‖ will this…» 0,64). **После шутки — без
  паузы**: следующая строка `gap=0.1`. В конце главы «But…»-строка — `gap=0.3…0.35` перед ней.
- Метки — из документации S2 (docs.fish.audio, Emotions: `curious`, `sarcastic`, `excited`, `surprised`, `delighted`,
  `proud`, `embarrassed`, `indifferent`, `resigned`, `hopeful`, `bored`, `confused`, `worried`, `sad`, `soft tone`,
  `emphasis`, `break`) и свободные, проверенные в L001–L003 (`serious`, `mysterious`, `confident`, `skeptical`, `calm`,
  `warm`). `[amused]` и `[shocked]` в документации нет (S2 понимает свободные метки) — проверены пробой хука и всей
  дорожкой: ни разу не прочитаны вслух.
- Отступление от текста: строка 143 — «486» написано «four-eighty-six» (как говорят про чип); `check_directed.py ALLOW`.

### Темп по участкам

| участок | `tempo` | слов/мин (с паузой перед строкой) | цель по разбору |
|---|---|---|---|
| перечисления (список «In the next ten minutes…» 1.14, «loved it» 1.10, ракета гл. 8 1.08–1.12, «November…» 1.12) | ≥ 1.08 | **183** (247 слов) | 165–175 |
| обычный текст | 0.92–1.06 | **165** (1 254 слова) | ~150 |
| тяжёлое (август 2024 0.84–0.88, обвал 0.86–0.88, «Until it wasn't» 0.86) | ≤ 0.90 | **137** (146 слов) | 120–130 |
| вся дорожка | | **163** | ~150 |

Соотношение «быстро/медленно» 1,34 — как в цели (170/125 = 1,36), но всё на ~10 слов/мин быстрее: 1 766 слов при 150
слов/мин — это 11:46, вне цели 10:30–11:15. Темп выбран под длину; текст не менялся.

## Рассказчик: проба хука (`narrator_probe.py`)

Строки 1–12 с новой режиссурой, speed 1.0 × tempo строки, по 2 дубля, whisper base.en. Кандидаты — мужские английские
рассказчики публичной библиотеки без имён реальных людей и персонажей (название, описание, теги, автор просмотрены;
отсеяны клоны ютуберов и «watermark»-голоса).

| голос | id | f0, Гц | f0 между фразами, пт | f0 внутри фразы, пт | размах p10–p90, пт | разброс темпа (CV) | сл/мин | whisper (ср./мин) | утечки |
|---|---|---|---|---|---|---|---|---|---|
| Calm Storyteller (L001–L003) | `e686ae649ee44f219a108aacba206c1a` | 92 | 1,80 | 2,94 | 7,7 | 20 % | 170 | 0,993 / 0,957 | 0 |
| **Engaging Storyteller** | `cae6bd9461f74fdb8aa965ad74faa391` | 143 | **4,28** | **3,74** | **10,0** | 20 % | 180 | 0,994 / 0,957 | 0 |
| Warm Storyteller | `32fd6b57454445879c38e8377acd7aa0` | 98 | 3,20 | 1,49 | 4,0 | 37 % | 144 | 0,971 / 0,812 | 0 |
| Clear Explainer | `d0a4a9d7a23f418a8ba7f709d875c228` | 130 | 5,84 | 3,32 | 8,7 | 19 % | 170 | 0,994 / 0,957 | 0 |
| His story | `59850eaee6304aa5afbec847a4828eaa` | 109 | 2,37 | 2,54 | 6,6 | 17 % | 203 | 0,994 / 0,957 | 0 |

Без строк 1–3 (загадка с догадками, где оба «высоких» голоса уходят на 190–260 Гц): Calm 1,18 / 3,05 / 8,2;
Engaging **1,97 / 3,74 / 10,0**; Clear Explainer 2,71 / 3,43 / 9,4. Минимум 0,957 у всех — «$140 billion» цифрами (не брак).
Высокие строки проверены вторым методом f0 (глобальный минимум CMND без порога) — совпадает с YIN: это не октавная ошибка.

**Выбран Engaging Storyteller**: самая подвижная мелодика внутри фразы (+27 % к Calm Storyteller с той же режиссурой,
размах 10 пт против 7,7) при той же чистоте (0,994, утечек 0). Clear Explainer скачет сильнее между фразами (5,8 пт),
но два дубля одной строки расходятся до 7 пт («This is Intel.» 167 / 110 Гц) — нестабилен. Warm Storyteller монотонный
внутри фразы (1,5 пт) и путает слова (0,81). His story ровнее Calm и тараторит (203 сл/мин). Calm Storyteller с новой
режиссурой стал живее своего хука в L003 (1,80 / 2,94 / 7,7 пт и CV 20 % против 1,41 / 2,74 / 6,5 пт и 10,9 %), но
Engaging живее его по всем мерам высоты — поэтому Calm Storyteller не оставлен.

Побочный эффект: Engaging Storyteller поднимает тяжёлые `[serious]`/`[mysterious]` фразы в «вопросительный» регистр. Шесть
таких строк выше 175 Гц передублены (`retake_f0.py`, до 3 дублей, берётся самый низкий чистый): 43 208→167, 50 194→137,
113 176→144, 128 208→133, 165 194→160, 197 198→119 Гц. Вопросы `[curious]` на 200–250 Гц оставлены — это задуманный подъём.

## Живость: L004 против L003 (вся дорожка, строки рассказчика, `liveliness.py track`)

| | L003 (Calm Storyteller, 170 строк) | **L004 (Engaging Storyteller, 228 строк)** |
|---|---|---|
| f0, медиана | 90 Гц | 137 Гц |
| f0 между фразами (СКО медиан строк) | 1,21 пт | **3,21 пт** |
| f0 внутри фразы (медиана СКО) | 2,76 пт | **3,46 пт** |
| размах внутри фразы (p90−p10) | 7,2 пт | **9,0 пт** |
| разброс темпа по строкам (CV слогов/с) | 15,6 % | **20,2 %** |
| слов/мин по строкам: p10 / медиана / p90 | 134 / 178 / 219 | 122 / 188 / 245 |
| темп всей дорожки с паузами | 164 сл/мин | 163 сл/мин |

Хук (первые 12 строк рассказчика): L003 1,41 / 2,74 / 6,5 пт, CV 10,9 % → L004 4,46 / 3,33 / 8,9 пт, CV 19,3 %.

f0 — YIN (16 кГц, окно 40 мс, шаг 10 мс, 60–400 Гц, порог 0,15), кадры дальше ±9 пт от медианы строки отброшены;
темп — слоги (по гласным, числа словами) на длину строки без краевой тишины.

## Голоса

Роли подобраны по рисунку (`film/chars_L4.js`: пол и возраст героя), не двойники реальных людей. Новые — из пула
L001–L003 (`cast_candidates.json`, 34 пробы по 3–4 кандидата). По рисунку все три инженера — мужчины (а не м/ж), CUSTOMER —
женщина 45 лет, INTEL — отдельный герой (продавец Intel Foundry, 30), поэтому у него свой голос, а не голос INTEL EXEC.

| роль | рисунок | голос Fish | id | f0 дорожки, Гц |
|---|---|---|---|---|
| NARRATOR | — | Engaging Storyteller | `cae6bd9461f74fdb8aa965ad74faa391` | 139 |
| JOBS | м, 2006 | Jordan (как L003) | `79d0bd3e4e5444b18f7b6d89b5927bf1` | 92 |
| JENSEN | м | Alok (как L001–L003) | `b7204d4e40ef4a548c7c8547b7f73492` | 109 |
| AIDE | м | News reporter (как L003) | `05aff7ff557d45d2ace9a639452451ea` | 128 |
| BOARD | ж | Laura (как L003) | `e3cd384158934cc9a01029cd7d278634` | 208 |
| OTELLINI | м, 55+ | Tom Pearl | `f4923bed889f48c79ebb455e6c45e9f5` | 140 |
| INTEL EXEC | м, 40, маркетолог | Energetic Male | `802e3bc2b27e49c2995d23ef70e6ac89` | 156 |
| SWAN | м, 55+ | ton | `b97618c195814c9fb7558ea34093cd28` | 100 |
| TSMC ENGINEER | м, 30 | adam adam | `9259a7392c454a1eb6436141abb5a558` | 178 |
| INTEL ENGINEER | м, 35 | CALM- NORMAL | `0b74ead073f2474a904f69033535b98e` | 126 |
| APPLE ENGINEER | м, 30 | steavo | `2a2d3ad1c9904c7e908a31c3ba9c47e4` | 94 |
| GELSINGER | м, 60 | Hi there — this is a quick sample | `24379298f58f4d3a9da1685030f50f68` | 163 |
| CUSTOMER | ж, 45 | Woman (professional deep) | `e5653035f4bd402da1762114d0587e29` | 248 |
| INTEL | м, 30, продавец | SK1 | `7295a63f84f64fa29730719b83239ebd` | 108 |
| TAN | м, 65 | Psychological | `c8c398f58ea74012969c3d9e51dd086c` | 84 |
| INVESTOR | м, 30 | Alex American Young male | `078eaa5208ca42a1909d2e6fac9c93f7` | 234 |

Пары, которые говорят друг с другом (f0 дорожки): OTELLINI 140 ↔ JOBS 92 (48 Гц), ↔ BOARD 208 (ж); INTEL EXEC 156 ↔ AIDE
128 (28); SWAN 100 ↔ AIDE 128 (28); TSMC 178 ↔ INTEL ENG 126 (52); APPLE 94 ↔ INTEL ENG 126 (32); CUSTOMER 248 (ж) ↔ INTEL
108; JENSEN 109 ↔ TAN 84 (25); TAN 84 ↔ INVESTOR 234; INVESTOR 234 ↔ AIDE 128. После первой сборки сменены две роли, где
пара схлопнулась на дорожке: INTEL EXEC Larrry (Advertising) 136 Гц ↔ AIDE 128 → Energetic Male; APPLE ENGINEER Alex 124 ↔
INTEL ENGINEER 126 → steavo. Цитаты Трампа и Маска читает рассказчик (`[surprised]`, как цитату).

## Проверка — сборка 2026-11-24

| | EN |
|---|---|
| длина дорожки | **10:51,2** (651,2 с), `assemble --retime` — в цели 10:30–11:15 |
| строк / слов | 261 / 1 766; темп с паузами 163 сл/мин |
| синтез | 261 + 7 (`fix`) + 1 (строка 70) + 4 (смена двух голосов) + 16 (`retake_f0`) запросов `s2.1-pro-free`, ошибок 0 |
| метка прочитана вслух | ни разу (whisper base.en по всем строкам) |
| сходство с текстом | медиана 1,0; ниже 0,95 — 8 строк, все — написание whisper: «Otolini» (45), «Nvidia» → «in video» (66; small.en — верно), «Laraby» (73), «10 Intels» (83), «$2 billion», «$1,000», «$20 billion» (188, 214, 231, 255 — «$» в сравнении даёт лишнее «dollars») |
| перегенерировано | 66, 216, 220, 248 (`fix`: whisper не узнал слово; у 220 первый дубль — галлюцинация whisper «8 8 18…»); 70 OTELLINI — оба whisper слышали «for accompanying the next chips», новый дубль «for a company that makes chips», 1,0 |
| флаги темпа (не брак) | 4 «No.», 108 «Why?», 122 «Built by… TSMC.», 138 «Apple — gone.», 207 «June.» — короткие строки, sim 1,0 |
| громкость (ebur128) | −20,2 LUFS, пик −1,1 дБFS, LRA 2,4; лимитер до 1,5 дБ |
| `check_dropouts.py` | «тише остальных» 0, «обрыв» 0; пауз внутри реплик ≥ 0,25 с — 84 (по `[break]`, запятым, двоеточиям; самые длинные: 18 OTELLINI «Exactly. ‖ No, thanks.» 0,68; 245 «…one question: ‖ will…» 0,64; 39 «…thirty years, ‖ you…» 0,58; 133 APPLE «That's the last one. ‖ We're out.» 0,56) |
| `edges` | оборванных дублей нет (`abrupt_end_lines: []`) |

**Переслушать**: 2, 3, 44, 246, 250 (вопросы `[curious]` на 230–250 Гц — задуманный подъём, но это на 8–10 пт выше
медианы голоса); 66 и 248 «Nvidia» (base.en слышит «in video», small.en — верно); 45 и 73 «Otellini», «Larrabee»
(произношение имён); 176 «Lip-Bu Tan» (whisper: «Lip Bhutan»); 34 AIDE «Bum, bum, bum, BUM.» (напевает ли);
70 OTELLINI (передубль).

## Решить Рауану

1. Темп 163 сл/мин против ~150 по разбору Топлеса: при 1 766 словах 150 сл/мин дают 11:46. Либо принять, либо сократить
   текст на ~130 слов.
2. Рассказчик сменён на Engaging Storyteller (тенор ~140 Гц против баса ~90 у Calm Storyteller в L001–L003) — голос канала
   звучит иначе. Откат — `cast.json` NARRATOR → Calm Storyteller, speed 0.94…0.96, пересинтез строк рассказчика.

## Sources

- `production/L004/script.md`, `production/L004/narration.txt`, `production/L004/film/chars_L4.js` (рисунки героев)
- `raw/research/2026-11-24-toples-delivery-study.md` (голос, правила 10–12)
- конвейер — `production/L003/voice_fish/`, правила режиссуры — `production/L001/voice_fish/README.md`
- голоса — публичная библиотека Fish Audio; метки — docs.fish.audio (Emotions)
