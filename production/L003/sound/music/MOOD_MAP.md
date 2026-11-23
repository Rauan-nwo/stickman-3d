# L003 — карта настроений музыки (v2)

Музыка идёт по этапам повествования, а не по главам (просьба Рауана, 2026-11-23). Границы стоят на начала фраз (`animatic/timing.json`),
смена трека — равномощный кроссфейд 1.5 с с центром на границе; на «That's the trap» (419.23) — обрыв на удар (0.12 с).
Данные — `music_v2_spec.json`, сборка — `../tools/music_v2.py` → `../out/master_v2.wav`. **Рауан на слух не проверял.**

Настроения: intrigue — интрига; detective — расследование, нуар; neutral — ровное изложение; curious — интересные и «вау»-факты;
comedic — простые смешные диалоги; tension — напряжение, обвал; finale — финал.

| время | настроение | трек | что в кадре / зачем |
|---|---|---|---|
| 0:00–0:20.8 | intrigue | Covert Affair | хук: кто такой Дженсен, 33 года, 5 трлн — и он ушёл |
| 0:20.3 | стинг-мотив | Sneaky Snitch (1-й такт) | **«Can I keep the jacket? — No.»** — мотив гэгов, дальше повторяется |
| 0:20.8–0:27.4 | tension | Chase Pulse | акции −14 %, триллион за месяц |
| 0:27.4–0:53.1 | intrigue | Covert Affair | роман, подозрение разведки, Трамп хочет вернуть; сильная доля раздела C — на название ролика (51.2); стинг на «Me.» (34.8) |
| 0:53.1–1:26.7 | detective | Spy Glass | гл. 1: хроника — NYT, Megaspeed, письмо Конгресса |
| 1:26.7–1:51.9 | neutral | Crypto | письмо сотрудникам, проверка, иск, второй роман; стинг «How many more are there?» (110.6) |
| 1:51.9–2:06.8 | tension | Chase Pulse | третий роман, отставка, −600 млрд за часы |
| 2:06.8–2:14.6 | neutral | Stay the Course | шпионажа нет — компания без босса |
| 2:14.6–2:34.0 | neutral | Dreamer | гл. 2: 1993, Denny's, неправильный чип |
| 2:34.0–2:44.5 | comedic | Sneaky Snitch | «You flew here to fire yourself? — Yes» |
| 2:44.5–3:05.6 | curious | Thinking Music | 5 млн спасли Nvidia, 30 дней, ставка на CUDA |
| 3:05.6–3:25.6 | curious (вау) | Cipher | Торонто 2012, 8 из 10 ИИ-чипов |
| 3:25.6–3:37.9 | curious | Mesmerizing Galaxy | гл. 3: башня против велосипедного колеса |
| 3:37.9–3:42.3 | comedic | Sneaky Snitch | «Who needs a decision? — Me. Yes. Yes. No…» |
| 3:42.3–4:01.6 | neutral | Stay the Course | без one-on-one, зарплаты лично, Bloomberg |
| 4:01.6–4:26.2 | tension | Crypto | плана Б нет, 44 цента с доллара, «key man»; стинги «There isn't one» (242.6), «Guess» (254.5) |
| 4:26.2–4:53.6 | comedic | Sneaky Snitch | зритель: «I don't own Nvidia» — «Then you own Nvidia» |
| 4:53.6–5:13.0 | neutral | Bass Walker | гл. 4: Колетт — CFO и CEO; стинг «Then come back when there are» (311.1) |
| 5:13.0–5:50.2 | detective | Investigations | «We've seen this move before»: HP, Intel; стинги «Me. Temporarily.» ×2 (323.1, 342.3), «Sure» (345.4) |
| 5:50.2–6:10.5 | curious | Thinking Music | Intel поздно, 5 млрд в Intel; бургерная против кухни |
| 6:10.5–6:27.2 | tension | Chase Pulse | конкуренты, чип Google |
| 6:27.2–6:38.1 | comedic | Sneaky Snitch | «What's the return? — Nobody knows. — Then no.» (стинг 396.0) |
| 6:38.1–6:44.1 | tension | Covert Affair | «ответ, который убил бы CUDA» → титр гл. 5 |
| 6:44.1–6:59.2 | curious (вау) | Funkorama | 115.8 млрд, +103 %, миллиард в день; обрыв на «That's the trap» |
| 6:59.2–7:13.0 | neutral | Crypto | чипы продавали ещё при Дженсене |
| 7:13.0–7:38.4 | intrigue | Covert Affair | Уолл-стрит в трёх лагерях, «пустое кресло» |
| 7:38.4–8:04.1 | detective | Deadly Roulette | гл. 6: Apple и Джобс, 1985 |
| 8:04.1–8:17.7 | curious (вау) | Cipher | Тим Кук: из 300 млрд в триллионы |
| 8:17.7–8:33.2 | tension | Stay the Course | «Nvidia — это 1985»: преемника нет |
| 8:33.2–8:46.4 | comedic | Sneaky Adventure | список кандидатов, «Doesn't she run AMD?» |
| 8:46.4–9:03.7 | tension | Crypto | Вашингтон, 20 % → 15 % |
| 9:03.7–9:19.9 | detective | Acid Trumpet | гл. 7: председатель, хедхантеры |
| 9:19.9–9:33.4 | comedic | Sneaky Adventure | «A Legend replaces a Legend!» — «у него уже есть работа?» |
| 9:33.4–9:55.5 | detective | Acid Trumpet | Трамп: от Кука обратно к Дженсену |
| 9:55.5–10:16.8 | tension | Chase Pulse | стинг «Can he do that? — No» (596.3); Китай, Конгресс, слушания |
| 10:16.8–10:42.5 | finale | I Knew a Guy | тема канала, финальный аккорд на последний план |

## Мотив гэгов

Один и тот же первый такт **Sneaky Snitch** (2 с, пиццикато) звучит на 11 диалоговых гэгах — с «Can I keep the jacket? — No»
до «Can he do that? — No». Фон под мотивом прижат на −10 дБ на 0.8–1.2 с; голос прижимает мотив только на −3 дБ (фон — на −11 дБ).
Длинные смешные сцены идут на фоне того же Sneaky Snitch (или родственного Sneaky Adventure) — мотив узнаётся.

## Уровни

Каждый кусок выровнен к одному уровню (−20 LUFS до прижима, поправки настроения: neutral −1.5, curious/comedic +0.5, finale +1) и подрезан
по замеру запаса голоса (`gain_db` у 15 участков: Chase Pulse −3, Investigations −3, Sneaky Snitch −1…−2, Crypto/Bass Walker/Galaxy/Covert −2 и др.).
Провал 2.5 кГц −3 дБ. Прижим по голосу −11 дБ (атака 60 мс, удержание 150 мс, отпуск 450 мс) + страж запаса: где в окне 1.5 с запас
голос − музыка под речью < 9 дБ, фон прижимается ещё (до 12 дБ, только пока звучит голос). Мотив гэгов −12 дБ к фону (стоит под словами).

Замер (`../out/full_v2/report.json`): музыка −25.2 LUFS; запас голоса под речью (окна 1.5 с) — медиана 9.9, p10 9.1, p5 8.9 дБ, ≥ 8 дБ в 97 % окон
(остальные 3 % — стинги); в паузах ≥ 1 с музыка на ~10 дБ громче, чем под речью; мастер −14.0 LUFS, −1.3 dBTP.

## Sources

- `production/L003/animatic/timing.json`, `animatic/words.json` — фразы и слова
- `production/L003/script.md` — сценарий
