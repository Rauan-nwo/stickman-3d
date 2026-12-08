# L005 — озвучка Fish Audio (EN): братья Ханты и серебро

Английская дорожка ролика про братьев Хантов и серебро 1979–80 на конвейере L004 (`production/L004/voice_fish/`),
скопированном без изменений в логике синтеза, проверки и сведения. Модель `s2.1-pro-free`. Рассказчик — Engaging
Storyteller (как в L004), ведущий moneyman — Leviticus Cornwall (как HOST в L001/L002), читает передышку главы 6.
Текст сценария (`script.md`, утверждён 25.11, вариант «а» — полная длина) не менялся. RU не делался.

## Что где

| файл | что это |
|---|---|
| `../make_narration.py` | `script.md` → `../narration.txt` (255 строк: фраза рассказчика или реплика `[ИМЯ] текст`); `--check` — сверка; `--cues` — строки с тоном `{тон}` и паузами `‖` сценария |
| `narration_directed.txt` | те же 255 строк с метками S2 и префиксом `{tempo=… gap=…}` |
| `check_directed.py` | сверка: текст без меток = `narration.txt`, ≤ 3 меток на строку, только известные метки |
| `cast.json` | голос на каждого из 20 говорящих: id, имя в библиотеке Fish, speed, `f0_hz` (проба), `f0_track_hz` (дорожка), заметка |
| `cast_candidates.json`, `cast_probe.py` | кандидаты и пробы ролей: 57 проб, 17 ролей (`out/cast_probe/*.mp3`, `out/cast_probe/probe.json`, лог `out/cast_probe.log`) |
| `liveliness.py` | замеры «живости»: разброс f0 и темпа (`track`, `takes`, `pace`) |
| `retake.py`, `retake_f0.py`, `recheck_small.py` | передубль строки по whisper; передубль тяжёлых строк, прочитанных в высоком регистре; перепроверка `small.en` |
| `role_f0.py` | медиана f0 каждой роли по дорожке → `f0_track_hz` в `cast.json` |
| `fishlib.py`, `fish_voice.py`, `fish_mix.py`, `check_dropouts.py` | конвейер L004 |
| `out/voice_fish_en.mp3` | дорожка целиком |
| `out/lines_fish.json` | строки и слова с таймингами (`line, speaker, voice, text, start, end, words[{w,s,e}]`) |
| `out/fish_verify_en.json`, `out/fish_levels_en.json`, `out/fish_takes_en.json`, `out/dropouts_en.txt` (cp1251), `out/fish_cache/`, `out/fish_trim/`, `out/*.log` | проверка, уровни, дубли, кеш, логи (в git не идут: `production/**/out/`) |

`narrator_probe.py` из L004 не копировался — рассказчик уже выбран.

## Что изменено против L004

- Пути `L004` → `L005`; приватный файл голосов — `raw/_secrets/l005_cast_private.json` (не нужен, его нет).
- `make_narration.py`:
  - главы `## 0.`…`## 14.` (`LAST = 14`; заголовки с кириллицей — «## 6. ПЕРЕДЫШКА — moneyman», «## 10. ПАУЗА»);
  - вырезаются все метки сценария в квадратных скобках: `[ФЧ…]`, `[атриб…]`, `[🔎…]`, `[расчёт…]`, `[≈…]` (как в L004) и новые
    `[спорно…]`, `[версия конкурента…]`, `[ЛОК …]`, `[КАДР …]`, `[АКЦЕНТ …]`. Вырезка идёт по всему тексту главы, а не по
    строке: `[ЛОК …]` главы 6 и главы 10 занимают по две строки. Строка, где были только метки (`[КАДР T счётчик]`), пустая;
  - глава с «— moneyman» в заголовке: её абзацы читает `MONEYMAN` (строки `[MONEYMAN] фраза`) до метки тона со словом
    «смена» (`{тон: смена, «But…» — новый трек}`), дальше — снова рассказчик. Так строки 133–147 — ведущий, 148 «But
    somebody else was doing the math, too.» — рассказчик;
  - глава 10 «ПАУЗА» текста не содержит и строк не даёт;
  - инициалы не режут фразу: «A gambler named H. L. Hunt buys it.» — одна строка;
  - реплика героя `*NAME:*` с именем из нескольких слов (`*MEXICO OFFICIAL:*`) — как и было, регулярка это допускает.
- `fish_voice.py`, `fish_mix.py`, `fishlib.py`, `retake_f0.py`, `liveliness.py`, `role_f0.py` — без изменений логики.
- `check_directed.py`: `ALLOW = {'Bache': 'Baytch'}` — единственное отступление от текста, только в `narration_directed.txt`
  (строки 107, 199, 200, 202; в `script.md` и `narration.txt` остаётся «Bache»), см. «Решения».
- Ведущий — сцена одним запросом (`scene_tag` в `cast.json`, механизм L001/L002): все 15 строк передышки синтезируются
  одним дублем и режутся по словам whisper посередине пауз. Почему не построчно: в L001 построчный ведущий скакал по высоте
  176–340 Гц от реплики к реплике. Темп сцены — speed первой строки (`1.0 × tempo 0.9`), паузы между строками — `gap` каждой
  строки при сборке.

## Как пересобрать

```
python production/L005/make_narration.py
python production/L005/make_narration.py --check
python production/L005/voice_fish/check_directed.py
python production/L005/voice_fish/fish_voice.py all en --retime
python production/L005/voice_fish/retake_f0.py 175 3
python production/L005/voice_fish/fish_voice.py fix en
python production/L005/voice_fish/fish_voice.py assemble en --retime
python production/L005/voice_fish/check_dropouts.py production/L005/out/voice_fish_en.mp3 production/L005/out/lines_fish.json
python production/L005/voice_fish/role_f0.py
python production/L005/voice_fish/liveliness.py track production/L005/out/voice_fish_en.mp3 production/L005/out/lines_fish.json
python production/L005/voice_fish/liveliness.py track production/L005/out/voice_fish_en.mp3 production/L005/out/lines_fish.json MONEYMAN
python production/L005/voice_fish/liveliness.py pace
```

Все дубли в кеше (`out/fish_cache/`) — повтор этих команд ничего не перегенерирует.

**Шкала не заморожена картинкой**: последняя сборка — `--retime`. Как только по `lines_fish.json` начнут ставить
аниматик — только без `--retime`.

## Тишина главы 10 (для аниматика)

Глава 10 «ПАУЗА» не даёт строк. Тишина сделана префиксом первой строки главы 11: строка 207 «And now — the strangest part.»
имеет `{… gap=4.8}`, а сборка ставит перед первой строкой главы большую из `gap` и 1,0 с. В готовой дорожке: строка 206
«This is that day.» кончается на **533,575 с**, строка 207 начинается на **538,375 с** — ровно **4,8 с** тишины
(8:53,6–8:58,4). Аниматику: зона главы 10 = `lines_fish.json` от `end` строки 206 до `start` строки 207; в ней голоса нет.
Сменить длину — поменять `gap=` у строки 207 и собрать `assemble en` (с `--retime`, пока шкала не заморожена).

## Режиссура (правила L004 + особые зоны L005)

- Эмоция идёт за `{тон}` сценария и меняется почти на каждой фразе. Самый длинный отрезок рассказчика с одной эмоцией —
  14,8 с (строка 21, список «In the next eleven minutes…», `[excited]`), дальше 9,6 с (232–233, `[serious]`) и 7,7 с (104).
  ≤ 3 меток на строку (`check_directed.py`).
- Вопросы и «загадки» — `[curious]`; азарт и перечисления — `[excited]`/`[delighted]`; шутки — `[sarcastic]`/`[amused]`
  («Let's just say — it's complicated», «We'll allow it», «Which, to be fair, is still a billion», «…pajamas»), **после
  шутки без паузы**: следующая строка `gap=0.1` (33, 40, 58, 64, 85, 107, 127, 161, 179, 214, 222). Реплики-гэги героев —
  `[indifferent]`, `[bored]`, `[confused]`, `[skeptical]`, `[sad]`, `[resigned]`.
- Удары и обвал — `[serious]`/`[shocked]`, медленнее (tempo 0.86–0.92): «Libya takes Bunker's share», «March
  twenty-seventh. ‖ Silver Thursday.», «Silver falls from twenty-one dollars to ten-eighty. ‖ In one day.», «This is that
  day.». Перечисления быстрее (1.08–1.14): список хука, «Phones are ringing», цены главы 5, счётчик унций, «You hand the bank…».
- `‖` между фразами — `gap=0.45…0.5`; `‖` внутри фразы — `[break]`. «But…»-строки в конце главы — `gap=0.3`.
- **Глава 6, передышка (строки 133–147, MONEYMAN)**: один дубль сцены, `scene_tag [warm]`, temperature 0.5 / top_p 0.55,
  speed 0.9; в строках только `[break]`, `[emphasis]`, `[amused]` («You know the one»), `[curious]` (два вопроса) и
  `[soft tone]` на «Because the Hunts didn't.» (`{тон: тише}`). Перед сценой пауза 1,4 с, между строками 0,35–0,9 с.
  Первый дубль на speed 1.08 × 0.9 = 0.97 шёл 176 сл/мин без пауз и резался неверно («dollars» уехало в строку 139) —
  передублен на speed 0.9: 150 сл/мин без пауз, **118 сл/мин с паузами**, зона 5:40,8–6:20,0 (39,2 с от начала 133 до
  конца 147), все 15 строк whisper 0,966–1,0. Строка 148 «But somebody else was doing the math, too.» — рассказчик,
  `[mysterious]`, пауза 0,7 с перед ней — переход обратно к напряжению.
- **Цитаты реальных людей читает рассказчик, без подражания**: Херберт и Банкер в Конгрессе (219–221: `[calm]`,
  `[amused]`, `[sarcastic]`, перед цитатой `[break]`), «Close the market!» (202), «Unconscionable» Tiffany (194). Реплики
  BUNKER/HERBERT — только выдуманные гэги сценария.
- Метки — из L004 (`KNOWN` в `check_directed.py`); новых нет. Ни одна не прочитана вслух (whisper base.en, все строки).
- Отступление от текста: «Bache» в режиссуре написано «Baytch» (произношение BAYTCH), `check_directed.py ALLOW`.

### Темп по участкам (`liveliness.py pace`, слова на звук строки + пауза перед ней до 1 с, только рассказчик)

| участок | `tempo` | слов | слов/мин |
|---|---|---|---|
| перечисления | ≥ 1.08 | 118 | 164 |
| обычный текст | 0.92–1.06 | 1 520 | 172 |
| тяжёлое | ≤ 0.90 | 73 | 130 |
| передышка MONEYMAN (133–147) | 0.9 (speed сцены) | 77 | 118 (с паузами) / 150 (без) |
| вся дорожка | | 1 894 | 164 |

Полоса «перечисления» вышла не быстрее обычного текста (164 против 172): в неё попали короткие строки с большими паузами
перед ними и длинный список хука с паузами на запятых (0,26–0,42 с, `check_dropouts.py`). Без пауз строки этой полосы
быстрее — см. p90 249 сл/мин ниже. Если нужно заметнее разогнать перечисления — поднять их `tempo` до 1.14 и/или убрать
`gap` перед ними.

## Живость (вся дорожка, строки рассказчика, `liveliness.py track`)

| | L004 (Engaging Storyteller, 228 строк) | **L005 (211 строк)** |
|---|---|---|
| f0, медиана | 137 Гц | 140,4 Гц |
| f0 между фразами | 3,21 пт | 3,08 пт |
| f0 внутри фразы | 3,46 пт | 3,62 пт |
| размах внутри фразы (p90−p10) | 9,0 пт | 9,5 пт |
| разброс темпа (CV слогов/с) | 20,2 % | 19,6 % |
| слов/мин по строкам: p10 / медиана / p90 | 122 / 188 / 245 | 122 / 191 / 249 |
| темп всей дорожки с паузами | 163 | 164 |

Хук (первые 12 строк рассказчика): 3,56 / 3,18 / 7,78 пт, CV 18,6 %. MONEYMAN (15 строк): f0 187 Гц, 3,14 / 2,95 / 7,68 пт,
CV 16,3 %.

## Голоса

Роли — по описанию рисунка (пол, возраст, характер; героев будут рисовать под эти голоса), не двойники реальных людей:
голоса Хантов, Волкера и других реальных людей не клоны и не «похожие». Новые роли — из пула L001–L004 (`cast_candidates.json`,
по 3 кандидата на роль, ещё 7 проб на замену трёх ролей). У каждой роли свой голос. f0 дорожки — `role_f0.py` по готовым дублям.

| роль | рисунок | голос Fish | id | speed | f0 дорожки, Гц |
|---|---|---|---|---|---|
| NARRATOR | — | Engaging Storyteller (как L004) | `cae6bd9461f74fdb8aa965ad74faa391` | 1.0 × tempo | 142 |
| MONEYMAN | ведущий | Leviticus Cornwall (как L001/L002) | `5a6774c58559475dac02eb2c91b26437` | 0.9 (сцена) | 184 |
| AIDE | м | News reporter (как L003/L004) | `05aff7ff557d45d2ace9a639452451ea` | 1.0 | 114 |
| HUNT | м, 41, техасский игрок, хитрый | Valentino | `d6cc48df129d45b18d5fe1afb76c1a92` | 1.0 | 88 |
| JOINER | м, ~70, старый бурильщик | old man (calm friendly) | `f4011527d52045bebe004aa874695276` | 1.0 | 138 |
| BROKER | м, 35, суматошный | Energetic Male | `802e3bc2b27e49c2995d23ef70e6ac89` | 1.0 | 176 |
| CLERK | м, 25, невозмутимый | steavo | `2a2d3ad1c9904c7e908a31c3ba9c47e4` | 1.0 | 107 |
| RADIO | м, 35, диктор, официально | Nex Watch TV | `eebc395fe36b45a8b313fca358c34a92` | 1.0 | 171 |
| BUNKER | м, 47–54, крупный, упрямый, медленный, низкий | Marcus the worm | `8bed0e9b444046e2bf72da4b251d9a1d` | 1.0 | 89 |
| HERBERT | м, 44–51, тихий, точный | Christopher | `5242b14421644f79967a481e5debed0b` | 1.0 | 148 |
| LAWYER | м, 50, сухой | w2w | `4746f1b456494387993af9041d0516c4` | 1.0 | 119 |
| WIFE | ж, 40, домохозяйка 1971 | Woman (conversational warm) | `57d4a7fa3d944ca5b2407f916ce5f4d5` | 1.0 | 235 |
| HUSBAND | м, 45, скучающий | Voice DL | `1936333080804be19655c6749b2ae7b2` | 1.0 | 61 |
| SHEIKH | м, 50, спокойный, вежливый | History Voice | `fbac16744ffa49a9a51c29b1bf19242a` | 1.0 | 139 |
| MEXICO OFFICIAL | м, 55, отрывисто | Psychological | `c8c398f58ea74012969c3d9e51dd086c` | 1.0 | 84 |
| GRANDMA | ж, 75, возмущённая | Hello. My name is Mrs. Doris. How are you? | `22abe36238b34095bae8985ab6133bd0` | 1.0 | 296 |
| GRANDSON | м, 20, дерзкий | Alex American Young male | `078eaa5208ca42a1909d2e6fac9c93f7` | 1.0 | 204 |
| TRADER | м, 40, нервный | adam adam | `9259a7392c454a1eb6436141abb5a558` | 1.0 | 168 |
| REFEREE | м, 45, ворчливый | Tom Pearl | `f4923bed889f48c79ebb455e6c45e9f5` | 1.0 | 129 |
| BANKER | м, 60, гладкий | James FE | `3863442a6d7b46d0adc17c62829d9150` | 1.0 | 119 |

Пропущенных ролей в сценарии нет: говорящие — ровно эти 20 (BROKER — и в хуке, и в гл. 3; BUNKER — в гл. 2, 4, 8, 9, 11).

Пары, которые говорят друг с другом (f0 дорожки): BROKER 176 ↔ CLERK 107 (69); JOINER 138 ↔ HUNT 88 (50); RADIO 171 ↔
BUNKER 89 (82); BUNKER 89 ↔ LAWYER 119 (30); WIFE 235 (ж) ↔ HUSBAND 61; BROKER 176 ↔ HERBERT 148 (28); SHEIKH 139 ↔ BUNKER
89 (50); GRANDMA 296 (ж) ↔ GRANDSON 204; TRADER 168 ↔ AIDE 114 (54); BUNKER 89 ↔ REFEREE 129 (40); BUNKER 89 ↔ HERBERT 148
(59); BANKER 119 ↔ BUNKER 89 (30). RADIO 171 ↔ LAWYER 119 (52) — в одной сценке. После первой сборки сменены две роли и одна
метка, где пара схлопнулась на дорожке: RADIO Adam 113 Гц (+24 к BUNKER, вплотную к LAWYER 119) → Nex Watch TV; BANKER
Documentary 90 (вплотную к BUNKER 89) → James FE; AIDE «From who?» `[confused]` 150 Гц (−18 к TRADER) → `[skeptical]`, 114.

Пробы врут на 10–40 Гц против дорожки (BANKER Documentary: проба 119, дорожка 90) — поэтому пары сверялись по готовым дублям.

## Проверка — сборка 2026-11-25 (после правки «Bache»)

| | EN |
|---|---|
| длина дорожки | **11:34,7** (694,7 с), `assemble --retime` — в цели 11:20–11:55 (до правки «Bache» — 11:34,6) |
| строк / слов | 255 / 1 894 (рассказчик 211, MONEYMAN 15, герои 29); темп с паузами 164 сл/мин |
| синтез | 212 + 28 строк + 2 дубля сцены ведущего (speed 0.97 → 0.9) + 3 (смена RADIO, BANKER, метки AIDE) + 4 (`fix`) + 19 (`retake_f0`) + 4 («Baytch») + 3 (строка 200) + 1 (строка 149) запросов `s2.1-pro-free`, ошибок 0; пробы голосов — 57 запросов |
| метка прочитана вслух | ни разу (whisper base.en по всем строкам) |
| сходство с текстом | медиана 1,0; ниже 0,95 — 6 строк, все — написание whisper: числа цифрами (170 «21st», 190 «25th», 203 «$21 to 1080», 233 «$5 billion… $1 billion»), 27 «wanted in» (small.en — «won it in», 1,0), 254 «Were the guys» (small.en — «Or the guys», 1,0) |
| перегенерировано (`fix`) | 38 «Three wives.» (первый дубль whisper слышал «3 W»), 98 «A clear signal.» (галлюцинация whisper «The 2 2 3 3 4…»), 3 и 206 (флаг медленного темпа короткой строки) — новые дубли 1,0 |
| «Bache» → «Baytch» (107, 199, 200, 202) | base.en / small.en: 107 0,97 «Beech» / 0,977 «BH»; 199 0,97 «Obeach» / 0,977 «owe BH»; 202 0,971 «Beych's» / 0,977 «Beech's»; 200 — первый дубль «beige» (0,875: конец на «ж», не «ч»), 3 передубля, взят №10: 0,958 «beach» / small.en «Bache». Сходство меряется против «Bache», поэтому < 1,0 |
| `retake_f0` (тяжёлые строки > 175 Гц) | 129 198→174, 149 193→156 (см. ниже), 156 195→147, 173 182→142, 201 186→151, 228 186→148 Гц; 64 «The Hunts didn't shrug.» — 3 новых дубля 194–227 Гц, оставлен прежний 179 |
| громкость (ebur128) | −20,2 LUFS, пик −1,3 дБFS, LRA 2,5; лимитер не сработал |
| строка 149 | `retake_f0` взял самый низкий дубль 112 Гц (−4 пт от рассказчика); ещё один передубль — 195 Гц; оставлен дубль №20 — **156 Гц**, ближе всех к медиане рассказчика 142, whisper 1,0 |
| остальные строки | дубли не менялись (сверка `fish_takes_en.json` до/после: сменены только 107, 149, 199, 200, 202) |
| `check_dropouts.py` | «тише остальных» 0, «обрыв» 0; пауз внутри реплик ≥ 0,25 с — 113 (по `[break]`, запятым, двоеточиям; самые длинные: 133 MONEYMAN «Okay. ‖ Let's…» 0,64; 60 «…on TV: ‖ from now on» 0,60; 166 «…conclusion: ‖ the game» 0,58; 78 «…the key: ‖ the silver» 0,58; 184 «…weak spot: ‖ it was» 0,56; 194 «…big letters: ‖ "Unconscionable"» 0,54) |
| `edges` | оборванных дублей нет (`abrupt_end_lines: []`) |

## Переслушать

- **«Bache»** (107, 199, 200, 202) — теперь «Baytch»: whisper слышит «Beech»/«BH»/«Beych»/«beach» — согласная на конце «ч»
  есть во всех; гласная «ay», а не «ee»? (по whisper не различить).
- 149 «Here's what people outside didn't see.» — теперь 156 Гц (дубль №20); 64 «The Hunts didn't shrug.» — оставлен 179 Гц (все передубли выше).
- 26 «H. L. Hunt» (whisper «HL Hunt» — как читаются инициалы).
- 133–147 передышка целиком: темп, тепло, разрезы сцены (особенно 138/139 «…thirty-eight dollars. / And that peak…»),
  142 «You're Bunker Hunt» (whisper base.en и small.en — «Your bunker hunt»).
- GRANDMA 125 (296 Гц — крик; звучит ли как бабушка 75 лет), BROKER 17/19/83 (Energetic Male, до 267 Гц).
- 156 «But the Hunts asked.» (whisper «Huns»), 100 «The Hunts saw a discount.» (base.en «huntsaw at»).
- 207 после 4,8 с тишины — вход главы 11.

## Решить Рауану

Решено 2026-11-25:
- **«Bache» = BAYTCH** (рифма с буквой H; так произносил основатель Jules Bache) — в режиссуре «Baytch», 4 строки передублены.
- **Ведущий — Leviticus Cornwall** (выбор Рауана в L001; клон персонажа RDR2, риск принят) — остаётся. Впервые звучит
  посреди фильма (40 с), на дорожке 184 Гц — выше рассказчика (142).

Открыто:

1. Темп 164 сл/мин (как L004, 163) — длина 11:34,7 в цели; перечисления по замеру не быстрее обычного текста (см. «Темп
   по участкам»): принять или разогнать.
2. Каст героев — под эти голоса будут рисовать героев (пол/возраст в таблице). Подтвердить до рисования.

## Sources

- `production/L005/script.md`, `production/L005/direction.md`, `production/L005/narration.txt`
- конвейер — `production/L004/voice_fish/` (правила режиссуры — его README), ведущий — `production/L001/voice_fish/README.md`
- `raw/research/2026-11-24-toples-delivery-study.md` (подача, правила 10–12)
- голоса — публичная библиотека Fish Audio; пулы кандидатов — `production/L00{1..4}/voice_fish/cast*.json`
