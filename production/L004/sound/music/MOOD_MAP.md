# L004 — карта настроений музыки

Музыка идёт по этапам повествования (как L003 v2) и **меняется по блокам** (подача по Топлесу, `raw/research/2026-11-24-toples-delivery-study.md`
разд. 6–7): граница — начало фразы (`out/lines_fish.json`), смена трека — равномощный кроссфейд 1.5 с с центром на границе; на «But…»-поворотах
и обвалах — резка на удар (0.12 с) под стинг. Данные — `music_v2_spec.json` (собирает `build_spec.py`, эта страница — оттуда же), сборка —
`../tools/music_v2.py` → `../out/master.wav`. **Рауан на слух не проверял.**

Настроения: интрига, детектив (расследование, нуар), фон (ровное изложение), интересное («вау»-факты), юмор (гэги и простые смешные места),
напряжение, обвал (после удара — спад: низкий гул Stay the Course), разгон (ралли акции), надежда (Гелсингер), вывод и финал.

| время | настроение | трек | что в кадре / зачем |
|---|---|---|---|
| 0:00.0–0:17.1 | интрига | Rising Tide | хук: «Look at this chart» — Bitcoin? мой режим сна? нет — это Intel; рекорд в июне, ×4 за полгода |
| 0:17.1–0:28.2 | обвал | Stay the Course | обвал 30 октября: худший день с 1974 (удар на «worst»), −140 млрд за полдня, −$400 до ужина |
| 0:28.2–0:38.3 | юмор | Hackbeat | «And here's the crazy part»: Intel видела беды и говорила «no, thanks» — Отеллини со штампом, «It's a phone» |
| 0:38.3–0:55.6 | интрига | Phantom from Space | список-обещание на 10 минут: iPhone, Nvidia, OpenAI, фабрики, Apple, госдоля (6 штампов); BUT «But first…» |
| 0:55.6–1:17.9 | интересное | Digital Lemonade | гл. 1: 1971, первый микропроцессор, ПК, Wintel; «Intel Inside — Inside what? — Everything» |
| 1:17.9–1:32.0 | юмор | Pixel Peeker Polka - slower | AMD «the other one», стикер на ноутбуках, джингл; под «Bum, bum, bum, BUM» музыка уходит |
| 1:32.0–1:41.6 | интересное | Cipher | вау: свои фабрики, фабрика = авианосец, «Nobody could catch them» |
| 1:41.6–1:45.8 | напряжение | Stay the Course | BUT «But when you're the king for thirty years…» — перестаёшь смотреть на дверь → титр гл. 2 |
| 1:45.8–2:06.4 | детектив | Spy Glass | гл. 2: 2006, Джобс звонит Отеллини, секретный телефон, расчёт; «Trust me»; «Intel passes» (штамп) |
| 2:06.4–2:17.6 | интересное | Funkorama | вау: больше миллиарда iPhone, «My gut told me to say yes», ×100 |
| 2:17.6–2:24.0 | юмор | Hackbeat | батарея — как подросток ест пиццу; «может, и не вышло бы» |
| 2:24.0–2:39.9 | напряжение | Crypto | BUT «But Intel didn't just lose one phone» — вся эра телефонов, «Intel gets nothing»; BUT «even bigger» → титр гл. 3 |
| 2:39.9–2:57.0 | детектив | Investigations | гл. 3: 2005, по NYT Отеллини хотел купить Nvidia за 20 млрд; совет — нет (штамп); «Too expensive… Exactly» |
| 2:57.0–3:09.7 | фон | Bass Walker | Larrabee: показали в 2008, отменили в 2009, к 2010 мечта мертва |
| 3:09.7–3:27.0 | интрига | Rising Tide | «And here's the twist»: игровые чипы — для ИИ; миллионы задач разом; ChatGPT — все бегут к Nvidia; «Not Intel.» |
| 3:27.0–3:40.5 | интересное | Cipher | вау: Nvidia дороже десяти Intel, 20 млрд — меньше её месяца; Bitcoin за $1 — «I'll wait for a discount» |
| 3:40.5–3:59.0 | интрига | Covert Affair | второй шанс: OpenAI 2017, 15 % за миллиард, Свон — нет (штамп); «What do they make? … Hard pass» |
| 3:59.0–4:06.4 | юмор | Sneaky Snitch | через 5 лет ChatGPT; «говорить нет будущему — хобби Intel» |
| 4:06.4–4:09.3 | напряжение | Stay the Course | BUT «But at least Intel still had its factories. Right?» → титр гл. 4 |
| 4:09.3–4:21.2 | интересное | Thinking Music | гл. 4: чипы из крошечных переключателей; 10 нм — в 10 000 раз тоньше волоса |
| 4:21.2–4:33.2 | юмор | Sneaky Adventure | график едет: 2016 → 2017 → 2019; три года опоздания — «в чипах это целая жизнь» |
| 4:33.2–4:52.0 | интересное | Mesmerizing Galaxy | вау: старые инструменты против EUV TSMC — имя на рисовом зерне с орбиты; «We bought the laser — …more coffee» |
| 4:52.0–5:06.8 | напряжение | Chase Pulse | TSMC ушла вперёд, снова опоздание, паника инвесторов, сила → слабость; BUT «customer was watching» → титр гл. 5 |
| 5:06.8–5:25.4 | детектив | Deadly Roulette | гл. 5: Apple с 2006 на Intel; WWDC 2020 «we're leaving»; M1 «Built by… TSMC»; Faster. Cooler. Battery. |
| 5:25.4–5:31.8 | фон | Crypto | в деньгах — несколько процентов; BUT «But in reputation?» — «Everyone saw it» |
| 5:31.8–5:41.2 | детектив | Acid Trumpet | «we can do better without you»; бывший инженер: Apple — главный баг-репортёр Intel |
| 5:41.2–5:45.9 | юмор | Hackbeat | «Found another bug. — Thanks! — That's the last one. We're out.» |
| 5:45.9–5:56.6 | напряжение | Investigations | «So let's count»: телефон — missed, графика — missed, фабрики — behind, Apple — gone; нужен герой; BUT «called back an old one» → титр гл. 6 |
| 5:56.6–6:33.9 | надежда | Inspired | гл. 6: Гелсингер, 486-й, «chips for everyone», фабрика по найму, 20 млрд Аризона, Огайо, Европа, 100 млрд; «король снова на троне» |
| 6:33.9–6:47.1 | юмор | Sneaky Snitch | BUT «But a factory for hire needs one thing» — «Customers.»; клиентка: «…and also sell a chip against it? — …Yes.» |
| 6:47.1–6:54.3 | напряжение | Chase Pulse | август 2024: −15 % сотрудников, 15 000 человек |
| 6:54.3–6:59.0 | обвал | Stay the Course | обвал: акции −26 % за день (удар на «falls»), худший день за 50 лет |
| 6:59.0–7:07.1 | интрига | Covert Affair | из Dow Jones после 1999; «Its replacement? — Nvidia.» |
| 7:07.1–7:17.4 | напряжение | Crypto | −19 млрд за год, Гелсингер ушёл — «спаситель продержался меньше телефонного контракта» → титр гл. 7 |
| 7:17.4–7:34.4 | детектив | Acid Trumpet | гл. 7: Лип-Бу Тан, холодное письмо; нет клиентов — нет фабрики; Германия и Польша заморожены |
| 7:34.4–7:43.7 | напряжение | Chase Pulse | Трамп: «highly CONFLICTED», требует отставки; через неделю — встреча в Белом доме |
| 7:43.7–7:56.4 | интрига | Rising Tide | сделка, которой никто не ждал: государство покупает ~10 % Intel на деньги грантов |
| 7:56.4–7:59.8 | юмор | Sneaky Adventure | «как родитель, который дал денег — и въехал в свободную комнату» |
| 7:59.8–8:12.6 | интрига | Phantom from Space | SoftBank 2 млрд; ещё инвестор — Nvidia, 5 млрд; «Remember?» — теперь Nvidia покупает кусок Intel |
| 8:12.6–8:15.4 | юмор | Hackbeat | «Hi. I'm here to help. — …I hate this.» |
| 8:15.4–8:33.4 | интересное | Digital Lemonade | BUT «But then, something strange happened» → гл. 8: агенты 2026, обычные процессоры — те, что делает Intel; спрос > предложения |
| 8:33.4–8:48.2 | интрига | Spy Glass | апрель: Маск — Tesla на техпроцессе Intel; июнь: WSJ — Apple; Трамп подтверждает; «Apple and Intel? — Silence.» (музыка замолкает) |
| 8:48.2–9:04.3 | разгон | Cut and Run | РАЛЛИ: «up, and up, and up» — сильная доля раздела D на первое «up»; ×4 за полгода, $1000 → $4000; «Intel is back! — The chart!» |
| 9:04.3–9:06.1 | напряжение | Stay the Course | BUT «But a chart can go both ways.» — ралли обрывается на «But» → титр гл. 9 |
| 9:06.1–9:16.2 | фон | Bass Walker | гл. 9: 29 октября, квартал хороший, ЦОД +80 % |
| 9:16.2–9:28.0 | напряжение | Chase Pulse | прогноз слабее надежд, ПК дорожают из-за памяти, авария в Израиле −300 млн |
| 9:28.0–9:33.9 | юмор | Sneaky Snitch | «Good news and bad news. — Good news first. — That was the good news.» |
| 9:33.9–9:45.1 | обвал | Stay the Course | обвал: «minus twenty-nine percent» (удар на «minus»), $1000 → меньше $400, худший день с 1974 |
| 9:45.1–9:58.6 | интрига | Covert Affair | ноябрь: иск, увольнения; первый клиент — «Who is it? He won't say»; +16 % за день |
| 9:58.6–10:04.7 | юмор | Sneaky Adventure | «график — как мой пульс на фильме ужасов» → титр гл. 10 |
| 10:04.7–10:27.0 | вывод | Dreamer | гл. 10: как Intel упустила всё — один вопрос «принесёт ли деньги прямо сейчас?»; iPhone? Nvidia? машины? (3 штампа); «every no was cheap» |
| 10:27.0–10:39.6 | напряжение | Crypto | «Until it wasn't.» — нет iPhone стоило 0, нет Nvidia сэкономило 20 млрд; через 20 лет пришёл счёт — «All at once.» |
| 10:39.6–10:53.5 | финал | I Knew a Guy | финал: «Intel runs on hope», камбэк или самое большое «no, thanks»?; тема канала, финальный аккорд (доля 154.92) — на последний план #322 |

## Стинги и удары

Пять видов (`motifs`): **гэг** — первый такт Sneaky Snitch (пиццикато, мотив гэгов канала с L003) на конце панчлайна диалога; **шутка** — начало
Loping Sting на конце шутки рассказчика; **BUT** — удар Mystery Sting на слове «But…/And…/Until» поворота (картинка в этот момент — наезд-удар,
в эффектах `whoosh.zoomin` + `hit.punch`); **обвал** — оркестровый удар Danse Macabre Big Hit 1 (+ в эффектах `hit.reveal` и спад `power.down`);
**удар** — Big Hit 2. Под стингом фон прижат на 10–14 дБ. В L003 мотив гэгов стоял на −12 дБ к уровню фона и прижимался голосом на −3 дБ —
его было плохо слышно; в L004 −6/−4/0 дБ и прижим −2 дБ, а страж держит самое громкое окно 400 мс стинга **не громче речи минус 3 дБ**.

| время | вид | что | стинг к голосу, дБ |
|---|---|---|---|
| 0:04.5 | шутка рассказчика | «Bitcoin? My sleep schedule? — No.» | -4.699999809265137 |
| 0:17.1 | обвал | «its worst day since 1974» — обвал 30.10 | -3.0 |
| 0:53.7 | BUT-поворот | BUT #30 «But first — how do you get that big?» | -4.300000190734863 |
| 1:15.0 | гэг (диалог) | «Inside what? — Everything.» | -3.0 |
| 1:41.6 | BUT-поворот | BUT #55 «But when you're the king for thirty years» | -4.300000190734863 |
| 2:04.9 | гэг (диалог) | «How many phones could you possibly sell? — Trust me.» | -3.0 |
| 2:21.7 | шутка рассказчика | «ate battery like a teenager eats pizza» | -4.699999809265137 |
| 2:24.0 | BUT-поворот | BUT #77 «But Intel didn't just lose one phone» | -4.300000190734863 |
| 2:38.3 | BUT-поворот | BUT #83 «And the next miss was even bigger» | -4.300000190734863 |
| 2:56.6 | гэг (диалог) | «For a company that makes chips for video games? — Exactly.» | -3.0 |
| 3:40.1 | шутка рассказчика | «Bitcoin at one dollar — I'll wait for a discount» | -4.699999809265137 |
| 3:58.5 | гэг (диалог) | «Nothing yet. Just research. — Hard pass.» | -3.0 |
| 4:05.9 | шутка рассказчика | «saying no to the future was basically Intel's hobby» | -4.699999809265137 |
| 4:06.4 | BUT-поворот | BUT #125 «But at least Intel still had its factories. Right?» | -4.300000190734863 |
| 4:51.5 | гэг (диалог) | «We bought the laser. — We bought… more coffee.» | -3.0 |
| 5:04.5 | BUT-поворот | BUT #151 «And its most famous customer was watching» | -4.300000190734863 |
| 5:28.7 | BUT-поворот | BUT #162 «But in reputation?» | -4.300000190734863 |
| 5:45.6 | гэг (диалог) | «That's the last one. We're out.» | -3.0 |
| 5:55.3 | BUT-поворот | BUT #177 «And it called back an old one» | -4.300000190734863 |
| 6:33.9 | BUT-поворот | BUT #198 «But a factory for hire needs one thing» | -4.300000190734863 |
| 6:46.3 | гэг (диалог) | «…and also sell a chip against it? — …Yes.» | -3.0 |
| 6:54.3 | обвал | «The stock falls twenty-six percent in a day» | -3.0 |
| 7:06.4 | шутка рассказчика | «Its replacement? — Nvidia.» | -4.699999809265137 |
| 7:17.4 | шутка рассказчика | «lasted less time than most phone contracts» | -4.099999904632568 |
| 7:59.5 | шутка рассказчика | «and then moves into your spare room» | -4.699999809265137 |
| 8:15.0 | гэг (диалог) | «Hi. I'm here to help. — …I hate this.» | -3.0 |
| 8:15.4 | BUT-поворот | BUT #245 «But then, something strange happened» | -4.300000190734863 |
| 9:03.6 | гэг (диалог) | «What changed? — The chart!» | -3.0 |
| 9:04.3 | BUT-поворот | BUT #271 «But a chart can go both ways» | -4.300000190734863 |
| 9:32.4 | гэг (диалог) | «Good news first. — That was the good news.» | -3.0 |
| 9:33.9 | обвал | «The next day, minus twenty-nine percent» | -3.0 |
| 9:42.0 | удар | «The worst day since 1974» (повтор хука) | -3.0 |
| 10:03.5 | шутка рассказчика | «my heart rate during a horror movie» | -3.5999999046325684 |
| 10:27.0 | BUT-поворот | поворот финала «Until it wasn't.» | -4.300000190734863 |
| 10:38.7 | удар | «the bill arrived. All at once.» | -3.0 |

## Музыка уходит

- 1:30.0–1:31.9: -14 дБ — помощник поёт джингл «Bum, bum, bum, BUM» — музыка уступает
- 8:47.2–8:48.1: -40 дБ — «Apple and Intel? — Silence.» — музыка замолкает на слове

## Уровни

Каждый кусок выровнен к одному уровню (−20 LUFS до прижима; поправки настроения: фон −1.5, интересное/юмор +0.5, обвал/разгон/финал +1,
вывод −0.5) и подрезан `gain_db` по опыту L003 (Chase Pulse и Investigations −3, Covert Affair −2, Sneaky Snitch −1.5, мелодичные новые
треки −1…−1.5). Провал 2.5 кГц −3 дБ. Прижим по голосу −11 дБ (атака 60 мс, удержание 150 мс, отпуск 450 мс) + страж запаса: где в окне
1.5 с запас голос − фон под речью < 9 дБ, фон прижимается ещё (до 12 дБ, только пока звучит голос). Цель музыки −25 LUFS (L003: −25.2).

Замер (`../out/full_v2/report.json`): музыка -25.5 LUFS, голос -14.2, эффекты -31.7,
подложки -47.4 LUFS; запас голоса под речью (окна 1.5 с, вся музыка со стингами) — медиана 10.4, p10 8.5,
p5 6.0 дБ, ≥ 8 дБ в 90.8 % окон; без окон со стингами — ≥ 8 дБ в 98.9 % (p5 9.2 дБ);
музыка в паузах ≥ 1 с громче, чем под речью, на 6.6 дБ; мастер -14.0 LUFS, -1.3 dBTP.
Срезано стражем стингов (время с — на сколько дБ): 17.1 — 4.2, 75.0 — 3.4, 124.9 — 3.4, 176.6 — 3.4, 238.5 — 3.4, 291.5 — 3.4, 345.6 — 3.4, 406.3 — 3.4, 414.3 — 4.2, 495.0 — 3.4, 543.6 — 3.4, 572.4 — 3.4, 573.9 — 4.2, 582.0 — 1.4, 638.7 — 1.4.

## Sources

- `production/L004/out/lines_fish.json`, `production/L004/animatic/words.json` — фразы и слова
- `production/L004/script.md`, `production/L004/shotlist.md` (таблица «BUT-акценты») — сценарий и повороты
- `raw/research/2026-11-24-toples-delivery-study.md` — подача по Топлесу (разд. 6–7)
- `production/L003/sound/music/MOOD_MAP.md` — схема L003 v2
