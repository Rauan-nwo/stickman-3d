# L005 — карта настроений музыки (подача Топлеса v3, как L004)

Правила — `raw/research/2026-11-24-toples-delivery-study.md`, «Музыка и звук (подробно)» и «Правила сведения»; волна эмоций — `production/L005/direction.md`. Подложка почти сплошная,
**24 кусков** (медиана 29 с), смена — **рез на начале фразы** (хвост ≤ 80 мс) или **через стоп-тишину**;
эмбиент-электроника (пэды, щипковые переборы, держащаяся низкая нота, мало ударных; барабаны — только список и ралли); шутки — в тишине или на
светлом щипковом куске или в стопе; комедийных мотивов и стингов на «But…» нет (акцент — смена трека или стоп); тяжёлый удар — только два пика (хук, серебряный четверг).
Уровень музыки — по правилу 2 Топлеса: медиана ≈ 16 дБ под голосом (у L004 было ~11). Передышка (5:39–6:21) и пауза 4.8 с (8:53–8:58) — без музыки.
Данные — `music_v2_spec.json` (собирает `build_spec.py`, эта страница — оттуда же), сборка — `../tools/music_v2.py` → `../out/master.wav`.
**Рауан на слух не проверял.**

| время | настроение | трек | что в кадре / зачем |
|---|---|---|---|
| 0:07.9–0:17.9 | интрига | Rising Tide | хук: «What if you tried to buy all the silver…», «Not a ring. Not a coin. All of it.» — без музыки; подложка входит на «Two brothers from Texas actually tried»; 27.03.1980, зал COMEX |
| 0:17.9–0:35.1 | обвал | Long Note Three | хук-пик: райзер в «The price of silver is falling by half» (тяжёлый удар на «half»), телефоны, брокеры; «Where are the Hunts? — Broke.» → стоп на «That's the problem.» |
| 0:35.1–0:50.2 | список-обещание | Limit 70 | список «In the next eleven minutes…» — самый плотный кусок (+4.5 дБ), свист на каждый пункт |
| 0:50.2–1:34.2 | warm | Dreamy Flashback | «But first — where does a family like that even come from?» → гл. 1 «Отец»: Восточный Техас 1930, пыль, нефть, легенда о покере; «What oil? — Exactly.» — в тишине; Fortune 1957, обед в бумажном пакете, 15 детей (тёплый перебор арфы) |
| 1:34.2–1:57.2 | детектив | Galactic Rap | «But his real inheritance wasn't oil» — идея: банки падают, бумага — обещание; сыновья Банкер и Херберт; «two reasons» → титр гл. 2 |
| 1:57.2–2:24.0 | тяжёлая мысль | Floating Cities | гл. 2, удар 1: Ливия 1961, BP, крупнейшее поле Африки, Каддафи, 11.06.1973 «Libya takes Bunker's share», радио; «Can they do that?» → стоп на «They just did.» |
| 2:24.0–2:53.0 | светлый щипковый (после шутки) | Clean Soul | удар 2 «Reason two came from home»: гостиная 1971, Никсон по ТВ; «Pass the potatoes.» — в тишине; «The Hunts didn't shrug» → «backed by… trust», «Something you could hold»; титр гл. 3 — вперёд |
| 2:53.0–3:30.7 | интересное | Intuit | гл. 3 «Why Silver»: золото нельзя до 1974, серебро везде (монеты, кольца, вилки, плёнка), рынок крошечный; контракт-обещание; «Give us the metal» — «Nobody takes delivery. — We do.» |
| 3:30.7–3:46.8 | светлый щипковый (после шутки) | Night Cave | грузовики, хранилища в Швейцарии, «три самолёта и ковбои» — «We did the math… The cowboys? We'll allow it.» (светлый щипковый кусок); титр гл. 4 — вперёд |
| 3:46.8–4:17.1 | детектив | Unwritten Return | гл. 4 «The Pile»: 1973, $2 → $7, Мексика сбрасывает запасы «Enough.», «The Hunts saw a discount», отец умер в 1974 |
| 4:17.1–4:51.8 | интрига | Babylon | азарт скупки: саудовские шейхи, IMIC, «How much silver do you want? — Yes.», Bache даёт $230 млн, счётчик унций, куб в три этажа, треть рынка; титр гл. 5 — вперёд |
| 4:51.8–5:21.3 | разгон | Beauty Flow | гл. 5 «The Fever» — эйфория: «And the price? Watch.» $6 → $11 → $34 → ≈ $50, ×8, $10 млрд на бумаге; «America went silver crazy», чайники, монеты в тигель; бабушка и внук |
| 5:21.3–5:39.4 | напряжение | Crypto | пик лихорадки и его цена: кражи в пригороде, плёнка дорожает, Ilford режет рабочие места; «And Bunker? Bunker kept buying.» → ПЕРЕДЫШКА (тишина) |
| 6:20.7–6:49.6 | напряжение | Secrets Of The Schoolyard | выход из передышки — «‖ But somebody else was doing the math, too.» (новый трек после тишины) → гл. 7: обещания против металла, «But the Hunts asked», CFTC: больше половины |
| 6:49.6–7:12.6 | детектив | Stay the Course | нарастание: «We have to buy back silver. — From who? — From them.»; комитет COMEX, Бриммер, встречи за закрытыми дверями; «the game had to change» |
| 7:12.6–7:45.1 | напряжение | Chase Pulse | гл. 8 «Changing the Rules» (титр — вперёд): маржа, лимит 10 млн унций, «Liquidation only», бокс: «New rule… — Since when? — Since you started winning.»; «saving the market — or the players?» |
| 7:45.1–8:16.6 | напряжение | Jerry Five | нарастание: директора биржи с другой стороны сделки, кредит зажат, цена сползает, гора на заёмных; гл. 9 — как работает залог, margin call, 25.03 «no more money» |
| 8:16.6–8:45.4 | напряжение | Rising Tide | к главному пику: 26.03 Tiffany «Unconscionable» («Is that… bad?»), 27.03 «Silver Thursday», Bache должен $122 млн, торги остановлены, Волкер → райзер с обрывом на «falls» |
| 8:45.4–8:53.6 | обвал | Long Note Three | ГЛАВНЫЙ ПИК: «Silver falls from twenty-one dollars to ten-eighty» (тяжёлый удар), «In one day», «Remember that trading floor… This is that day.» → ПАУЗА 4.8 с (тишина) |
| 8:58.4–9:38.4 | светлый щипковый (после шутки) | Covert Affair | ирония спасения: «And now — the strangest part», 13 банков, $1.1 млрд, «no silver» — «Not even a spoon?» в тишине; Волкер в пижаме; «ended up rescuing them. To rescue itself.»; титр гл. 12 — вперёд |
| 9:38.4–10:12.2 | тяжёлая мысль | Night Docks Sax | спад, гл. 12 «The Fall»: Конгресс («A billion dollars isn't what it used to be»), иски 1988, присяжные, $134 млн, «civil case», «Nobody went to prison» |
| 10:12.2–10:36.9 | тяжёлая мысль | Dreamer | банкротство, 580 скакунов под молоток, монеты, запрет торговать; «$5 млрд → около миллиарда» — «Which, to be fair, is still a billion.»; титр гл. 13 — вперёд |
| 10:36.9–11:06.8 | надежда | Destiny Day | подъём «а сегодня»: рекорд 45 лет, 09.10.2025 снова $50, январь 2026 ≈ $121 и обвал −30 %, «Sound familiar?», GameStop 2021, «Today? About forty.» |
| 11:06.8–11:37.0 | финал | I Knew a Guy | финал — один трек (тема канала): «And here's the twist» — $215+ в сегодняшних деньгах; гл. 14: вопрос, обещания и металл, «the rules changed»; к вопросу +3 дБ; «Or the guys who found the crack in the system?» — в тишине; «Tell me in the comments» — музыка возвращается, ложка под лампой, свет гаснет |

## Тишина (стопы, правило 5)

Музыка уходит в цифровой ноль на 30 мс-рампах; голос и эффекты звучат. Возвращается — со следующей фразой (ответом).

| время | длина, с | музыка внутри, dBFS | где |
|---|---|---|---|
| 0:00.0–0:07.9 | 7.90 | -120.0 | хук: «What if you tried to buy all the silver in the world? Not a ring. Not a coin. All of it. Sounds impossible, right?» — без музыки |
| 0:33.6–0:35.1 | 1.50 | -88.6 | панч «That's the problem.» — в тишине, дальше список |
| 1:14.3–1:16.3 | 2.02 | -101.6 | панч «What oil? — Exactly.» |
| 2:37.2–2:38.8 | 1.67 | -97.9 | панч «Pass the potatoes.» |
| 5:39.4–6:20.7 | 41.32 | -120.0 | ПЕРЕДЫШКА (moneyman 340.8–380.0): музыки нет, только мягкий тон комнаты; выход — «‖ But somebody else…» и новый трек |
| 8:53.6–8:58.4 | 4.80 | -120.0 | ПАУЗА 4.8 с после краха: тишина, пустой зал биржи (тон зала в подложке) |
| 9:19.8–9:21.7 | 1.88 | -101.1 | панч «Not even a spoon?» |
| 11:31.4–11:33.6 | 2.16 | -96.5 | финальный вопрос «Or the guys who found the crack in the system?» — музыка возвращается на «Tell me in the comments» |

## Оформленные входы и удары

- Райзер 2.2 с (шум, полоса 400 Гц → 9 кГц) до −5 LU к голосу, обрыв на слове: 0:18.9 — хук-пик «The price of silver is ‖ falling by half».
- Райзер 2.6 с (шум, полоса 400 Гц → 9 кГц) до −5 LU к голосу, обрыв на слове: 8:45.4 — главный пик «Silver ‖ falls from twenty-one dollars to ten-eighty».
- Тяжёлый удар (Danse Macabre Big Hit 1; в эффектах `hit.reveal` + спад `power.down`): 0:19.4 — хук-пик: «The price of silver is falling by half».
- Тяжёлый удар (Danse Macabre Big Hit 1; в эффектах `hit.reveal` + спад `power.down`): 8:45.4 — главный пик: «Silver falls from twenty-one dollars to ten-eighty».
- Список «In the next eleven minutes…»: самый плотный трек (+4.5 дБ к предыдущему).
- Титры глав (пауза голоса 1.0 с — шкала заморожена): «только музыка» — вперёд на +7 дБ. Аутро — 2.3 с до конца картинки (хвоста после картинки нет:
  финальный мукс повторяется на финальной картинке). Финал гл. 13–14 — один трек, к вопросу +3 дБ, вопрос — в тишине.

## Уровни

Кусок выровнен к −20 LUFS до прижима (поправки: список +4.5, обвал/разгон +1, тяжёлая мысль −2) и подрезан `gain_db`. Провал 2.5 кГц −3 дБ.
Прижим по голосу −7 дБ + страж: где в окне 1.5 с запас голос − музыка под речью < 12 дБ, музыка прижимается ещё (до 16 дБ). Цель музыки −30 LUFS.

Замер (`../out/full_v2/report.json`): мастер **-14.1 LUFS, -1.9 dBTP**; голос -14.1, музыка -29.6, эффекты -32.0,
подложки -47.0 LUFS; запас голос − музыка под речью (окна 1.5 с) — медиана 14.6, p10 12.3, p5 12.1 дБ,
**≥ 8 дБ в 98.0 % окон** (без окон с тремя ударами обвала — 98.2 %; остальные провалы — паузы титров, где музыка выходит вперёд); музыка в паузах ≥ 1 с громче, чем под речью, на
-87.0 дБ; эффекты к пикам голоса (50 мс): медиана -22.6, p95 -10.5 дБ, ≤ −12 дБ — 92.1 % событий.

## Sources

- `production/L005/out/lines_fish.json`, `production/L005/animatic/words.json` — фразы и слова
- `production/L005/script.md`, `production/L005/direction.md` — сценарий, волна эмоций, передышка и пауза
- `raw/research/2026-11-24-toples-delivery-study.md` — подача Топлеса (разд. 6–7, «Музыка и звук (подробно)»)
- `production/L004/sound/music/MOOD_MAP.md` — схема L004 v3
