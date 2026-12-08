---
type: video
status: production
tags: [l005, shotlist, animatic, stickman-noir]
created: 2026-11-25
updated: 2026-11-25
sources: [2026-11-25-l005-hunt-research.md, 2026-11-24-toples-delivery-study.md, investigate-money-sAABDnmn29Y]
---

# L005 — раскадровка (шотлист) всего ролика

Собрано 2026-11-25 по `script.md` (текст дословно — через `narration.txt`, здесь только картинка), режиссуре `direction.md`, героям и локациям
`assets_needed.md`, финальному голосу Fish (`out/lines_fish.json`, 11:34.7, **шкала заморожена**: тишина не вставляется, титры глав стоят в паузах
≈ 1.0 с), правилам [[stickman-noir]] (разд. 4–7), [[staging-and-camera]] и подаче Топлеса (`raw/research/2026-11-24-toples-delivery-study.md`, разд. 6–7).
Основа — Investigate Money sAABDnmn29Y (`competitor/shot_for_shot.md`): номера его планов с той же информацией — колонка «к#»; рисунок и ракурс
свои; где у него этого нет (диалоги-гэги, весы залога, Бока-Ратон, суды, аукцион, 2025–26) — свой план, «к#» пусто. Его непроверенные факты
(Мексика, Ilford, $1 млн в минуту, 20+ встреч, самолёты) — с мягкой подачей, как в сценарии («AS THE STORY GOES», «BY SOME ACCOUNTS»).
Генератор — `animatic/make_shotlist.py` (+ `animatic/stage.json` — постановка героев на плейтах); старт и длительность — `animatic/make_timing.mjs`
+ `make_shotlist.py --sync`; динамика — `animatic/energy.py`.

**Динамика — наша подача** (решение Рауана 25.11): планы конкурента дают информацию и события (к#), а форма энергии — по нашей кривой эмоций
(`direction.md` п. 3) и правилам Топлеса; цель главы — доля от энергии его главы (таблица «Динамика аниматика»), в среднем по ролику ≥ 1.1×.
**Зоны вне порога** (скользящая энергия, планы > 6 с): передышка 5:40.8–6:20.0, пауза 8:53.6–8:58.4, финальный вопрос с «So — were they greedy…».

**Реальные люди — драматизация** (в описании ролика). Цитаты Ханта, Волкера, Tiffany читает рассказчик; Каддафи, Никсон, Бриммер, Волкер, глава
Bache в кадре **немые**. Вывод о манипуляции — только как решение присяжных (гражданский иск) и CFTC; «Nobody went to prison» — в кадре.

## Итоги

| | Значение | Цель | |
|---|---|---|---|
| Планов | **383** | ≥ 328 (его 387 на 15:02) | ✅ |
| Длина | **11:37.0** (697.0 с): голос Fish 694.6 с (шкала заморожена) + хвост | — | |
| Склеек в минуту (по шотлисту) | **32.9** | ≥ 28.2 (его 25.7) | ✅ |
| Средний план / медиана | **1.82 с** / 1.74 с | ≤ 2.12 с | ✅ |
| Планов > 6 с (вне зон) · > 6 с в зонах · > 5 с · < 0.8 с | 0 · 0 · 0 · 18 | > 6 с вне зон — 0 | ✅ |
| Первые 30 с | 20 планов (38 склеек/мин) | его хук — 14 планов, 26 склеек/мин | ✅ |
| Шаблоны | T-number 40, T-title 13, T-map 9, T-doc 7, T-split 7, T-object 6, T-scale 5, T-phone 4, T-year 3, T-card 3, T-chart 3 (всего 100) | | |
| Доля шаблонов (T-) | 100 из 383 = 26 %; вставок шаблона в сцену 68; тёмных шаблонов подряд — макс. 2 | ≤ 30 %, подряд ≤ 2 | ✅ |
| 3D | 8 (3D-spoon 7, 3D-derricks 1) | | |
| Локаций (плейтов) | 23 из 23 · планов на плейтах 275 | | |
| Камера | рывков в 255 планах (67 %), статично 13 (3 %); ударов по словам 7 | его: рывки в 31 % | |
| Событий на слове | 366 (31.5/мин) + удары 7 (32.1/мин вместе) | | |
| Ложка (сквозная) | 10 планов: #1, #3, #29, #194, #207, #274, #310, #370, #382, #383 | хук → тигель → ящик → «Not even a spoon?» → финал | |
| Счётчик унций / график серебра / весы | 4 (#127, #152, #154, #156) / 16 / 5 | сквозные | |
| Акценты (T-number) | LIQUIDATION ONLY #243, 10,000,000 OZ MAX #239, −50% #14, $1,000,000 #20, $122,000,000 #285, $1,100,000,000 #304, $121 #351, 195,000,000 #156, ≈ $50 #170, $2 #126, TOP 8 #48, JUNE 11, 1973 #75 | все на экране | ✅ |
| Метки →3D / →2.5D (планы станут 3D-сценой или 2,5D-движением; в аниматике композиция прежняя) | 38 / 37 | ~60–80 | |
| BUT-акцентов | 12 | каждая глава | |
| Планов кадр-в-кадр с конкурентом (к#) | 243 из 383 | | |
| Зоны вне порога | передышка 5:40.8–6:20.0, пауза 8:53.6–8:58.4, финальный вопрос 11:28.9–конец | | |

| Глава | Старт | Планов | с | пл/мин | средний, с | макс, с | карточек |
|---|---|---|---|---|---|---|---|
| 0. Hook | 0:00.0 | 33 | 53.1 | 37.3 | 1.61 | 2.9 | 0 |
| 1. The Father | 0:53.1 | 31 | 64.0 | 29.1 | 2.06 | 3.3 | 0 |
| 2. Two Blows | 1:57.1 | 30 | 54.6 | 33.0 | 1.82 | 3.0 | 0 |
| 3. Why Silver | 2:51.6 | 30 | 54.2 | 33.2 | 1.81 | 4.0 | 0 |
| 4. The Pile | 3:45.8 | 38 | 64.9 | 35.1 | 1.71 | 3.3 | 0 |
| 5. The Fever | 4:50.7 | 29 | 50.1 | 34.8 | 1.73 | 2.7 | 0 |
| 6. Breather | 5:40.8 | 17 | 41.9 | 24.3 | 2.47 | 3.9 | 0 |
| 7. Wall Street in the Corner | 6:22.7 | 26 | 49.6 | 31.5 | 1.91 | 3.1 | 0 |
| 8. Changing the Rules | 7:12.3 | 28 | 46.2 | 36.4 | 1.65 | 3.4 | 0 |
| 9. Silver Thursday | 7:58.5 | 34 | 54.9 | 37.2 | 1.61 | 3.1 | 0 |
| 10. Pause | 8:53.4 | 1 | 4.0 | 15.1 | 3.97 | 4.0 | 0 |
| 11. The Rescue | 8:57.4 | 22 | 39.7 | 33.2 | 1.81 | 3.3 | 0 |
| 12. The Fall | 9:37.1 | 26 | 58.5 | 26.6 | 2.25 | 3.4 | 3 |
| 13. Today | 10:35.6 | 23 | 38.1 | 36.3 | 1.65 | 3.0 | 0 |
| 14. Ending | 11:13.7 | 15 | 23.3 | 38.6 | 1.55 | 2.6 | 0 |

**Обозначения** — как в L004: крупность / шаблон / 3D; в колонке «событие» часть «на «слово» — действие» встаёт ровно на это слово; текст в
«КАПСЕ» — вещь в кадре (табличка, штамп, маркер), остаётся до конца плана; «подпись «…»» — подпись места/даты или имени в нижней трети;
«(лицо: key)» — выражение героя (ключи EMO). Камера: «наезд → стоп → рывок на «слово»», «проезд/панорама → стоп → рывок», «+ удары ×N» —
перекадровка на N ударных словах; «статично (стоп)» — карточки, титры, календарь; **«BUT-акцент»** — наезд-удар со смазом на входе в план
(стинг в звуке); **«→3D:сцена/проезд»**, **«→2.5D:плейт/движение»** — план станет 3D-сценой или 2,5D-движением (решение Рауана 26.11); «герои» — кто в кадре (постановка аниматика — `animatic/stage.json`), «титр» — что крупно на экране, «к#» — его планы.

## Локации

| id | Плейт (`film/staging/plates/plates.json`) | Главы | Что сюда сведено |
|---|---|---|---|
| L01-texas30 | `bg_texas30` + слои | 0, 1 | Восточный Техас 1930: вышки на закате, Х. Л. Хант у дороги («oil billionaires», «But first —») |
| L02-joiner-shack | `bg_joiner_shack` | 1 | сарай Джойнера: легенда о покере, расписка, диалог «Cash? / Exactly.» |
| L03-hl-office | `bg_hl_office` | 0, 1, 4 | Даллас 1960-е: пакет с обедом, «it's complicated», идея отца; пустой кабинет 1974 |
| L04-libya61 | `bg_libya61` + слои | 2 | Ливия 1961–1973: Сарир, Каддафи (немой), «NATIONALIZED», шлагбаум |
| L05-living71 | `bg_living71` | 2 | гостиная 1971: Никсон в ламповом ТВ, «Pass the potatoes» |
| L06-hunt-office | `bg_hunt_office` + ночь | 0–5, 7, 9, 11, 12, 14 | офис братьев: радио Ливии, «Can they do that?», «Give us the metal», телефоны, маржин-колл ночью, «Is that… bad?», коробки 1989 |
| L07-vault | `bg_vault` + слои | 0, 3, 4, 5, 6, 8, 14 | хранилище: проезд к воротам (Швейцария), гора слитков, трещина «borrowed», пустой стеллаж финала |
| L08-airfield | `bg_airfield` | 3 | легенда: самолёты, 40 млн унций, ковбои с ружьями |
| L09-hotel79 | `bg_hotel79` | 4 | саудовские партнёры, «How much silver? — Yes.» |
| L10-mexico | `bg_mex_office` | 4 | Мексика: «Enough.» |
| L11-town80 | `bg_town80` | 4, 5 | очередь к скупке, бабушка и внук; куб высотой с дом |
| L12-smelter | `bg_smelter` | 0, 3, 5 | тигель: ложки и монеты в переплавку |
| L13-film-factory | `bg_film_factory` | 3, 5 | плёнка = серебро; Ilford, рабочие с коробками |
| L14-moneyman | style-test `plate_office` | 6 | передышка: ящик с ложками, серебряный доллар, вопрос зрителю |
| L15-comex-floor | `bg_comex_floor` + слои, вечер | 0, 3, 4, 7, 8, 9, 10, 13, 14 | зал серебра: проезд хука (влево → вправо) и **тот же проезд обратно** в четверг (круг), диалоги брокера/клерка/трейдера, пустой зал паузы |
| L16-comex-board | `bg_comex_board` | 0, 6, 7, 8, 14 | комитет Бриммера, «NEW RULES», конфликт директоров |
| L17-ring | `bg_ring` | 0, 7, 8, 14 | ринг-метафора: «Since when? — Since you started winning.» |
| L18-bache | `bg_bache` | 4, 7, 9, 11 | Bache: кредит $230 млн, $122 млн, «Close the market!», цепная реакция |
| L19-tiffany | `bg_tiffany` | 9 | Пятая авеню, объявление Tiffany |
| L20-boca | `bg_boca` | 0, 11 | Бока-Ратон: 13 банков, «Not even a spoon?», Волкер в пижаме |
| L21-congress80 | L003 `bg_congress` | 11, 12, 14 | показания Волкера, Херберта, Банкера; финальный вопрос |
| L22-court88 | `bg_court88` | 12 | суд Minpeco 1988, «Nobody went to prison» |
| L23-auction | `bg_auction` | 12 | Кинленд 1988: 580 лошадей, «SOLD!» |

**Шаблоны (T-)**: как в L004 — T-card, T-title, T-year, T-number, T-doc, T-split, T-map, T-phone, T-scale, T-chart; новый **T-object** — предмет крупно на
тёмном столе под лампой (монеты, кольцо, вилки, четвертак 1964, серебряный доллар, калькулятор, древние монеты, телефон с акциями) — тот же стол, что у ложки хука.
**Сквозные**: ложка (хук → тигель гл. 0 → ящик ведущего гл. 6 → «Not even a spoon?» гл. 11 → ложка финала); **счётчик унций** (T-number «шаблон счётчик унций»:
0 → 20 млн → 123 млн → 195 млн); **график цены серебра** (T-chart «график серебра (…)»: хук, $2 → $7 → $4, $6 → $11 → $34 → $50, пик передышки, спуск,
обвал $21.62 → $10.80, 1980–2025, 2026); **весы** металл / обещания (гл. 7, 14) и залог (гл. 9).

**3D**: 3D-spoon — ложка → кольцо → монета → гора слитков под лампой (хук, финал; сцена `scenes/spoon` — этап 3D), 3D-derricks — пролёт над вышками
(`scenes/derricks`, готова). В аниматике 3D-spoon — 2D-заглушка на столе под лампой, 3D-derricks — проверочные кадры сцены с проездом.

## Раскадровка

### Гл. 0. Hook — 0:00.0, 33 планов, 53.1 с, 37.3 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0:00.0 | What if you tried to buy | 3D-spoon | 3D ложка под лампой | 0.9 | пустой стол, одна серебряная ложка в луче; на «buy» лампа вспыхивает | наезд → стоп → рывок на «buy» · →3D:spoon/hook | — |  |  |
| 2 | 0:00.9 | all the silver in the world? | T-map | шаблон глобус (серебро) | 2.0 | глобус крутится; на «world» по всем материкам вспыхивают серебряные точки «ALL THE SILVER» | наезд → стоп → рывок на «world» | — | ALL THE SILVER | к#10–11 |
| 3 | 0:02.9 | Not a ring. | 3D-spoon | 3D кольцо под лампой | 1.0 | вместо ложки — кольцо; на «ring» по нему бьёт красный крест «✗ RING» | наезд → стоп → рывок на «ring» · →3D:spoon/hook | — | ✗ RING |  |
| 4 | 0:03.9 | Not a coin. | 3D-spoon | 3D монета под лампой | 1.4 | серебряная монета; на «coin» крест «✗ COIN» | наезд → стоп → рывок на «coin» · →3D:spoon/hook | — | ✗ COIN |  |
| 5 | 0:05.3 | All of it. | 3D-spoon | 3D гора слитков | 0.7 | на «All» монета разрастается в гору слитков до потолка «ALL OF IT» | отъезд → стоп → рывок на «All» · →3D:spoon/hook | — | ALL OF IT |  |
| 6 | 0:06.1 | Sounds impossible, right? | T-scale | шаблон весы (один покупатель / всё серебро) | 1.8 | слева «ONE BUYER», справа «ALL THE SILVER»; на «impossible» правая чаша падает до упора | наезд → стоп → рывок на «impossible» | — | ONE BUYER · ALL THE SILVER |  |
| 7 | 0:07.9 | Two brothers from Texas actually tried. | L06-hunt-office | общий Банкер и Херберт в офисе | 2.4 | Банкер за столом, Херберт с калькулятором; на «brothers» подпись «BUNKER & HERBERT HUNT — BROTHERS FROM TEXAS»; на «tried» Банкер ухмыляется | наезд → стоп → рывок на «brothers» · →2.5D:hunt_office/push | BUNKER, HERBERT | BUNKER & HERBERT HUNT — BROTHERS FROM TEXAS | к#9 |
| 8 | 0:10.3 | And for a few weeks in 1980, | L06-hunt-office | общий офис Хантов: календарь на стене | 1.7 | листки «JAN 1980 → FEB 1980 → MAR 1980» срываются; на «1980» встаёт последний | наезд → стоп → рывок на «1980» | BUNKER, HERBERT | JAN 1980 → FEB 1980 → MAR 1980 |  |
| 9 | 0:12.0 | it looked like they were winning. | L15-comex-floor | вставка табло зала: график серебра (хук: взлёт) | 1.4 | линия цены серебра взлетает; на «winning» табличка «$50 · JAN 1980» | наезд → стоп → рывок на «winning» | — | $50 · JAN 1980 | к#17 |
| 10 | 0:13.4 | March twenty-seventh, 1980. | L15-comex-floor | общий зал COMEX, проезд | 2.3 | тикеты на полу, табло, толпа; на «March» подпись «MARCH 27, 1980» | проезд вправо → стоп → рывок на «1980» · →3D:comex/hook | BROKER, FLOOR | MARCH 27, 1980 | к#1–2 |
| 11 | 0:15.6 | New York. | L19-tiffany | общий Пятая авеню 1980 | 0.8 | улица Нью-Йорка, жёлтое такси; на «York» подпись «NEW YORK · 1980» | наезд → стоп → рывок на «York» | QUEUE | NEW YORK · 1980 | к#1 |
| 12 | 0:16.4 | The silver trading floor. | L15-comex-floor | общий зал COMEX, проезд сквозь толпу | 1.5 | на «floor» табло «SILVER» загорается янтарным | проезд вправо → стоп → рывок на «floor» · →3D:comex/hook | FLOOR, CLERK | SILVER | к#3–4 |
| 13 | 0:18.0 | The price of silver is falling by half. | L15-comex-floor | вставка табло цен | 2.4 | на «falling» табло «SILVER $21.62 ▼»; на «half» цифры перещёлкиваются «$10.80» | наезд → стоп → рывок на «falling» | — | SILVER $21.62 ▼ · $10.80 |  |
| 14 | 0:20.3 | In one day. | T-number | шаблон цифра | 1.0 | на «day» впечатывается «−50%»; подпись «IN ONE DAY · MARCH 27, 1980» | наезд → стоп → рывок на «day» | — | −50% · IN ONE DAY · MARCH 27, 1980 | к#326 |
| 15 | 0:21.3 | Phones are ringing. | L15-comex-floor | крупно брокер у телефонов | 1.0 | брокер с трубкой у стойки; на «ringing» трубки подпрыгивают | наезд → стоп → рывок на «ringing» | BROKER |  | к#5 |
| 16 | 0:22.3 | Brokers are running. | L15-comex-floor | общий брокеры бегут | 1.1 | на «running» бумаги взлетают над ямой | наезд → стоп → рывок на «running» · →3D:comex/hook | BROKER, FLOOR |  | к#3 |
| 17 | 0:23.4 | And the two richest buyers in the room… | L06-hunt-office | средний братья за столом ночью | 1.8 | ночь, на столе гора бумаг; на «richest» подпись «THE HUNT BROTHERS» | наезд → стоп → рывок на «richest» | BUNKER, HERBERT | THE HUNT BROTHERS | к#6 |
| 18 | 0:25.2 | just ran out of cash. | L06-hunt-office | вставка пустой бумажник на столе | 1.7 | на «cash» из бумажника выпадает моль; штамп «NO CASH» | наезд → стоп → рывок на «cash» | — | NO CASH |  |
| 19 | 0:26.9 | By some accounts, they were losing | L15-comex-floor | крупно брокер кричит | 1.2 | на «losing» табло мигает красным; подпись «BY SOME ACCOUNTS» | наезд → стоп → рывок на «losing» | BROKER, CLERK | BY SOME ACCOUNTS | к#7 |
| 20 | 0:28.1 | about a million dollars a minute. | T-number | шаблон цифра | 2.0 | цифра досчитывает к «$1,000,000» на «million»; подпись «PER MINUTE · BY SOME ACCOUNTS» | наезд → стоп → рывок на «million» | — | $1,000,000 · PER MINUTE · BY SOME ACCOUNTS | к#8 |
| 21 | 0:30.1 | BROKER: Where are the Hunts? | L15-comex-floor | средний брокер и клерк у стойки | 1.2 | брокер мечется (лицо: shock), клерк невозмутим | медленный наезд | BROKER, CLERK |  |  |
| 22 | 0:31.3 | CLERK: Broke. | L15-comex-floor | крупно клерк и брокер | 0.7 | на «Broke» клерк поправляет очки (лицо: stone) | наезд → стоп → рывок на «Broke» | CLERK, BROKER |  |  |
| 23 | 0:32.0 | BROKER: They own a mountain of silver! | L15-comex-floor | средний брокер машет на табло | 1.7 | на «mountain» брокер разводит руки (лицо: shock) | наезд → стоп → рывок на «mountain» | BROKER, CLERK |  |  |
| 24 | 0:33.7 | CLERK: That's the problem. | L15-comex-floor | крупно клерк, брокер в кадре | 0.8 | на «problem» клерк ставит печать (лицо: smug) | наезд → стоп → рывок на «problem» | CLERK, BROKER |  |  |
| 25 | 0:34.5 | In the next eleven minutes, you'll find out: | T-title | шаблон название ролика | 2.0 | засвет в белое → название «They Bought All the Silver»; на «minutes» таймер «11:00» | статично (стоп) | — | They Bought All the Silver · 11:00 |  |
| 26 | 0:36.6 | why a family of oil billionaires | L01-texas30 | общий вышки на закате | 1.7 | номер «1/5»; на «oil» из вышки бьёт нефть | наезд → стоп → рывок на «oil» · →3D:derricks/flyover | H. L. HUNT | 1/5 | к#21–22 |
| 27 | 0:38.3 | stopped trusting money, | L03-hl-office | средний Х. Л. Хант за столом | 1.6 | на «trusting» на купюру падает штамп «NO TRUST» | наезд → стоп → рывок на «trusting» | H. L. HUNT | NO TRUST | к#39 |
| 28 | 0:39.8 | how they piled up about two hundred million ounces … | L07-vault | общий хранилище, проезд | 2.9 | номер «2/5»; на «million» ярлык «≈ 200,000,000 OZ» | проезд → стоп → рывок на «million» · →3D:vault/aisle | HERBERT | 2/5 · ≈ 200,000,000 OZ | к#10–11, 169–171 |
| 29 | 0:42.7 | why grandmas across America melted their spoons, | L12-smelter | общий бабушка у тигля | 2.6 | номер «3/5»; на «spoons» ложка летит в тигель | наезд → стоп → рывок на «spoons» · →2.5D:smelter/push | GRANDMA, WORKERS | 3/5 | к#188, 192–196 |
| 30 | 0:45.3 | how the exchange changed the rules | L16-comex-board | общий совет COMEX за столом | 1.3 | номер «4/5»; на «rules» по столу бьёт штамп «NEW RULES» | наезд → стоп → рывок на «rules» · →2.5D:comex_board/push | BRIMMER (mute), CONGRESS, BANKER, TRADER | 4/5 · NEW RULES | к#278–279 |
| 31 | 0:46.6 | in the middle of the game, | L17-ring | общий ринг | 1.2 | на «game» рефери встаёт между боксёрами | наезд → стоп → рывок на «game» | BUNKER, REFEREE, TRADER |  | к#284–285 |
| 32 | 0:47.8 | and why the people they fought ended up saving them. | L20-boca | общий банкиры за столом | 2.4 | номер «5/5»; на «saving» банкир протягивает Банкеру чек «$1.1 BILLION» | наезд → стоп → рывок на «saving» · →2.5D:boca/push | BANKER, BUNKER, CONGRESS | 5/5 · $1.1 BILLION | к#336 |
| 33 | 0:50.2 | But first where does a family like that even come … | L01-texas30 | общий вышки, пыльная дорога | 2.9 | на «family» из пыли проступает фигура в шляпе | резкий наезд → стоп → рывок на «But» · BUT-акцент · →3D:derricks/flyover | H. L. HUNT |  | к#20–21 |

### Гл. 1. The Father — 0:53.1, 31 планов, 64.0 с, 29.1 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 34 | 0:53.1 | East Texas. | T-title | шаблон титр | 2.1 | засвет в белое → титр «1. THE FATHER»; под титром листок «EAST TEXAS · 1930» | статично (стоп) | — | 1. THE FATHER · EAST TEXAS · 1930 |  |
| 35 | 0:55.2 | 1930. Dust, heat, | 3D-derricks | 3D пролёт над вышками | 2.4 | пыль и закат; на «1930» подпись «EAST TEXAS · 1930»; на «Dust» по кадру несёт пыль | пролёт (плавно) · →3D:derricks/flyover | — | EAST TEXAS · 1930 | к#24–26 |
| 36 | 0:57.6 | and a hole in the ground that just started … | L01-texas30 | крупно вышка: фонтан нефти | 3.2 | на «spitting» из скважины бьёт фонтан нефти | дрейф (плавный наезд) · →3D:derricks/flyover | — |  | к#25–26 |
| 37 | 1:00.8 | A gambler named H. L. Hunt buys it. | L01-texas30 | средний Х. Л. Хант у дороги | 2.4 | на «Hunt» подпись «H. L. HUNT — GAMBLER, 1930»; на «buys» хлопает по карману с картами | наезд → стоп → рывок на «Hunt» · →3D:derricks/flyover | H. L. HUNT, JOINER | H. L. HUNT — GAMBLER, 1930 | к#23 |
| 38 | 1:03.2 | The legend says he won it in a poker game. | L02-joiner-shack | вставка карты на столе | 2.3 | на «poker» на карту аренд падают карты и фишки; табличка «LEGEND» | дрейф (плавный наезд) | — | LEGEND | к#27 |
| 39 | 1:05.4 | The truth is less fun: | L02-joiner-shack | общий Хант и Джойнер за столом | 1.5 | на «truth» Хант сгребает карты со стола (лицо: annoyed) | дрейф (плавный наезд) | H. L. HUNT, JOINER |  |  |
| 40 | 1:06.9 | a little cash up front | L02-joiner-shack | вставка пачка купюр на карте | 1.5 | на «cash» на карту ложится тонкая пачка «$» | наезд → стоп → рывок на «cash» | — | $ |  |
| 41 | 1:08.4 | and a promise to pay the rest out of the oil. | L02-joiner-shack | вставка расписка на столе | 2.4 | лист «I.O.U.»; на «promise» маркер подсвечивает «THE REST — PAID FROM THE OIL» | дрейф (плавный наезд) | H. L. HUNT, JOINER | I.O.U. · THE REST — PAID FROM THE OIL |  |
| 42 | 1:10.8 | JOINER: Cash? | L02-joiner-shack | средний Джойнер и Хант | 0.7 | Джойнер поднимает бровь (лицо: question) | дрейф (плавный наезд) | JOINER, H. L. HUNT |  |  |
| 43 | 1:11.5 | HUNT: Some. The rest from the oil. | L02-joiner-shack | крупно Хант, Джойнер в кадре | 2.9 | на «oil» Хант кивает на окно с вышкой (лицо: smug) | наезд → стоп → рывок на «oil» | HUNT, H. L. HUNT, JOINER |  |  |
| 44 | 1:14.4 | JOINER: What oil? | L02-joiner-shack | крупно Джойнер, Хант в кадре | 1.0 | Джойнер щурится (лицо: annoyed) | дрейф (плавный наезд) | JOINER, H. L. HUNT |  |  |
| 45 | 1:15.4 | HUNT: Exactly. | L02-joiner-shack | средний Хант стучит по карте | 0.9 | на «Exactly» Хант стучит пальцем по карте аренд (лицо: smug) | дрейф (плавный наезд) | HUNT, H. L. HUNT, JOINER |  |  |
| 46 | 1:16.3 | That hole sat on one of the biggest oil fields in … | T-map | шаблон карта Техас | 3.3 | на «biggest» пятно месторождения разрастается «EAST TEXAS OIL FIELD» | наезд → стоп → рывок на «biggest» | — | EAST TEXAS OIL FIELD | к#24 |
| 47 | 1:19.6 | By 1957, Fortune ranked him | L03-hl-office | средний Хант с журналом Fortune | 2.4 | обложка «FORTUNE · 1957»; на «ranked» маркер подсвечивает «AMERICA'S RICHEST» | дрейф (плавный наезд) | H. L. HUNT | FORTUNE · 1957 · AMERICA'S RICHEST | к#27–29 |
| 48 | 1:22.0 | among the eight richest people in the country. | T-number | шаблон цифра | 2.2 | на «eight» впечатывается «TOP 8»; подпись «FORTUNE 1957 · RICHEST AMERICANS» | дрейф (плавный наезд) | — | TOP 8 · FORTUNE 1957 · RICHEST AMERICANS | к#29 |
| 49 | 1:24.1 | And he lived like it was still 1930. | L03-hl-office | общий кабинет 60-х | 2.5 | Хант за простым столом; на «1930» подпись «DALLAS · 1960s» | наезд → стоп → рывок на «1930» | H. L. HUNT | DALLAS · 1960s | к#30 |
| 50 | 1:26.6 | He reportedly carried his lunch to work in a paper … | L03-hl-office | средний Хант с бумажным пакетом | 3.0 | на «bag» Хант поднимает пакет «LUNCH»; подпись «ESQUIRE · 1967» | дрейф (плавный наезд) | H. L. HUNT | LUNCH · ESQUIRE · 1967 |  |
| 51 | 1:29.6 | Fifteen children. | T-number | шаблон цифра | 1.1 | на «Fifteen» впечатывается «15 CHILDREN» | дрейф (плавный наезд) | — | 15 CHILDREN |  |
| 52 | 1:30.7 | Three wives. | T-number | шаблон цифра (второй пункт списка) | 1.4 | на «Three» впечатывается «3 WIVES» | наезд → стоп → рывок на «Three» | — | 3 WIVES |  |
| 53 | 1:32.2 | Let's just say it's complicated. | L03-hl-office | крупно Хант пожимает плечами | 2.0 | на «complicated» Хант разводит руками (лицо: worried) | дрейф (плавный наезд) | H. L. HUNT |  |  |
| 54 | 1:34.2 | But his real inheritance wasn't oil. | L03-hl-office | вставка папка на столе | 2.6 | на «inheritance» на стол ложится папка «LAST WILL»; на «oil» слово «OIL» перечёркнуто | дрейф (плавный наезд) | H. L. HUNT | LAST WILL · OIL | к#30 |
| 55 | 1:36.8 | It was an idea: banks can fail, | L03-hl-office | средний Хант у карты | 2.5 | на «banks» мелом на карте «BANKS CAN FAIL» | наезд → стоп → рывок на «banks» | H. L. HUNT | BANKS CAN FAIL | к#33–34 |
| 56 | 1:39.3 | governments can't be trusted, | T-number | шаблон цифра | 1.8 | на «trusted» впечатывается «GOVERNMENT ≠ TRUST» | дрейф (плавный наезд) | — | GOVERNMENT ≠ TRUST | к#35–38 |
| 57 | 1:41.1 | and paper money is just a promise. | L03-hl-office | средний Хант с купюрой | 2.0 | лист «FEDERAL RESERVE NOTE · ONE DOLLAR»; на «promise» маркер подсвечивает «JUST A PROMISE» | дрейф (плавный наезд) | H. L. HUNT | FEDERAL RESERVE NOTE · ONE DOLLAR · JUST A PROMISE | к#39 |
| 58 | 1:43.1 | Two of his sons took that idea very seriously. | L06-hunt-office | общий Банкер и Херберт | 2.7 | на «sons» подпись «THE HUNT BROTHERS · DALLAS» | наезд → стоп → рывок на «sons» · →2.5D:hunt_office/push | BUNKER, HERBERT | THE HUNT BROTHERS · DALLAS | к#45 |
| 59 | 1:45.8 | Bunker big, stubborn, | L06-hunt-office | средний Банкер за столом | 2.2 | на «Bunker» подпись «NELSON BUNKER HUNT — BIG, STUBBORN» | дрейф (плавный наезд) | BUNKER | NELSON BUNKER HUNT — BIG, STUBBORN | к#40–41 |
| 60 | 1:48.1 | crazy about racehorses. | L06-hunt-office | вставка картина с лошадью | 1.6 | на «racehorses» статуэтка лошади блестит, ярлык «♥ RACEHORSES» | дрейф (плавный наезд) | — | ♥ RACEHORSES |  |
| 61 | 1:49.6 | Herbert quiet, careful, | L06-hunt-office | средний Херберт с калькулятором | 2.6 | на «Herbert» подпись «WILLIAM HERBERT HUNT — QUIET, CAREFUL» | наезд → стоп → рывок на «Herbert» | HERBERT, BUNKER | WILLIAM HERBERT HUNT — QUIET, CAREFUL | к#42–43 |
| 62 | 1:52.2 | the one with the numbers. | L06-hunt-office | вставка калькулятор Херберта | 1.3 | на «numbers» на табло калькулятора бегут цифры «$$$,$$$» | дрейф (плавный наезд) | — | $$$,$$$ |  |
| 63 | 1:53.5 | And in the early seventies, | L06-hunt-office | общий братья в офисе: календарь на стене | 1.4 | листки «1970 → 1971 → 1973» срываются; на «seventies» встаёт последний | дрейф (плавный наезд) | BUNKER, HERBERT | 1970 → 1971 → 1973 |  |
| 64 | 1:54.9 | the world gave them two reasons to believe their … | L06-hunt-office | общий братья у окна | 2.2 | на «two» на стекле проступает «2 REASONS» | резкий наезд → стоп → рывок на «two» · BUT-акцент · →2.5D:hunt_office/push | BUNKER, HERBERT | 2 REASONS | к#47 |

### Гл. 2. Two Blows — 1:57.1, 30 планов, 54.6 с, 33.0 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 65 | 1:57.1 | Reason one: Libya. | T-title | шаблон титр | 3.0 | засвет в белое → титр «2. TWO BLOWS»; под титром листок «REASON 1: LIBYA» | статично (стоп) | — | 2. TWO BLOWS · REASON 1: LIBYA | к#49–51 |
| 66 | 2:00.0 | 1961. | T-map | шаблон глобус Техас → Ливия | 1.3 | на «1961» пунктир Техас → Ливия, булавка «LIBYA · 1961» | наезд → стоп → рывок на «1961» | — | LIBYA · 1961 | к#51 |
| 67 | 2:01.4 | Bunker and the oil company BP | L04-libya61 | общий пустыня, лагерь | 1.4 | на «Bunker» подпись «BUNKER HUNT — LIBYA, 1961»; на «BP» к лагерю подъезжает грузовик | панорама вправо → стоп → рывок на «BP» | BUNKER | BUNKER HUNT — LIBYA, 1961 | к#52 |
| 68 | 2:02.8 | strike oil in the Libyan desert. | L04-libya61 | вставка вышка | 2.0 | на «strike» из вышки бьёт фонтан нефти | наезд → стоп → рывок на «strike» | — |  | к#53–54 |
| 69 | 2:04.8 | Not a little oil. | L04-libya61 | крупно Банкер в шляпе | 1.6 | Банкер задирает голову (лицо: surprised) | медленный наезд | BUNKER |  |  |
| 70 | 2:06.3 | The biggest field in Africa at the time. | T-map | шаблон глобус Африка | 2.0 | на «Africa» булавка «SARIR — BIGGEST FIELD IN AFRICA» | наезд → стоп → рывок на «Africa» | — | SARIR — BIGGEST FIELD IN AFRICA | к#54–56 |
| 71 | 2:08.3 | By some estimates, | T-doc | шаблон купюры (серия) | 1.1 | лист «FEDERAL RESERVE NOTE»; на «estimates» штамп «BY SOME ESTIMATES» | наезд → стоп → рывок на «estimates» | — | FEDERAL RESERVE NOTE · BY SOME ESTIMATES | к#57–70 |
| 72 | 2:09.5 | it made him one of the richest men alive. | L04-libya61 | средний Банкер у вышки | 1.9 | на «richest» табличка «ONE OF THE RICHEST MEN ALIVE» (лицо: smug) | наезд → стоп → рывок на «richest» | BUNKER | ONE OF THE RICHEST MEN ALIVE | к#71–72 |
| 73 | 2:11.4 | Then a young colonel named Gaddafi | L04-libya61 | общий к лагерю едут грузовики | 1.4 | на «Gaddafi» подпись «MUAMMAR GADDAFI — 1969» | панорама влево → стоп → рывок на «Gaddafi» | GADDAFI (mute) | MUAMMAR GADDAFI — 1969 | к#73–75 |
| 74 | 2:12.8 | takes power. | L04-libya61 | крупно Каддафи | 1.3 | на «power» вспыхивает «1969» (лицо: stone) | наезд → стоп → рывок на «power» | GADDAFI (mute) | 1969 | к#75–76 |
| 75 | 2:14.2 | June eleventh, 1973. | T-number | шаблон цифра | 2.7 | на «June» впечатывается «JUNE 11, 1973»; подпись «LIBYA NATIONALIZES» | наезд → стоп → рывок на «June» | — | JUNE 11, 1973 · LIBYA NATIONALIZES | к#77–79 |
| 76 | 2:16.9 | Libya takes Bunker's share. | L04-libya61 | общий вышка, лагерь пустеет | 2.0 | на «takes» на вышку падает штамп «NATIONALIZED» | наезд → стоп → рывок на «takes» | GADDAFI (mute) | NATIONALIZED | к#79 |
| 77 | 2:18.8 | RADIO: As of today the field belongs to Libya. | L06-hunt-office | вставка радиоприёмник на столе | 2.6 | на «Libya» шкала радио загорается; табличка «RADIO · JUNE 11, 1973» | наезд → стоп → рывок на «Libya» | RADIO | RADIO · JUNE 11, 1973 | к#81 |
| 78 | 2:21.5 | BUNKER: Can they do that? | L06-hunt-office | средний Банкер и юрист | 1.3 | Банкер вскакивает (лицо: shock) | медленный наезд | BUNKER, LAWYER |  | к#82 |
| 79 | 2:22.8 | LAWYER: They just did. | L06-hunt-office | крупно юрист, Банкер в кадре | 1.3 | на «did» юрист закрывает портфель (лицо: stone) | наезд → стоп → рывок на «did» | LAWYER, BUNKER |  |  |
| 80 | 2:24.0 | Reason two came from home. | L05-living71 | общий гостиная 1971 | 1.9 | семья за ужином; на «home» ламповый телевизор включается | наезд → стоп → рывок на «home» · →2.5D:living71/push | WIFE, HUSBAND, NIXON (TV, mute) |  | к#83 |
| 81 | 2:25.9 | August 1971. | L05-living71 | общий гостиная: календарь на стене | 2.0 | на «August» на гвоздь падает листок «AUG 15, 1971» | наезд → стоп → рывок на «August» | WIFE, HUSBAND, NIXON (TV, mute) | AUG 15, 1971 | к#83 |
| 82 | 2:27.9 | President Nixon goes on TV: | L05-living71 | вставка ТВ — Никсон | 2.2 | на «Nixon» подпись «RICHARD NIXON — AUG 15, 1971» | медленный наезд | TV, NIXON (TV, mute) | RICHARD NIXON — AUG 15, 1971 | к#84 |
| 83 | 2:30.1 | from now on, dollars can't be swapped for gold. | T-split | шаблон сплит доллар / золото | 2.9 | окно «$1» на «dollars»; окно «GOLD ✗» на «gold» | наезд → стоп → рывок на «dollars» | — | $1 · GOLD ✗ | к#87–88 |
| 84 | 2:33.0 | Most families watching that night | L05-living71 | общий семья у ТВ | 1.4 | на «night» за окном зажигаются окна соседей | наезд → стоп → рывок на «night» · →2.5D:living71/push | WIFE, HUSBAND, NIXON (TV, mute) |  | к#85 |
| 85 | 2:34.5 | just shrugged. | L05-living71 | средний муж пожимает плечами | 1.2 | на «shrugged» муж пожимает плечами (лицо: calm) | наезд → стоп → рывок на «shrugged» | WIFE, HUSBAND |  |  |
| 86 | 2:35.7 | WIFE: Does that change anything? | L05-living71 | средний жена и муж | 1.7 | жена кивает на ТВ (лицо: question) | медленный наезд | WIFE, HUSBAND |  |  |
| 87 | 2:37.3 | HUSBAND: Pass the potatoes. | L05-living71 | крупно муж, жена в кадре | 1.5 | на «potatoes» жена пододвигает миску картошки (лицо: stone) | наезд → стоп → рывок на «potatoes» | HUSBAND, WIFE |  |  |
| 88 | 2:38.8 | The Hunts didn't shrug. | L06-hunt-office | общий братья ночью | 1.3 | на «shrug» Банкер встаёт из-за стола (лицо: annoyed) | наезд → стоп → рывок на «shrug» · →2.5D:hunt_office/push | BUNKER, HERBERT |  |  |
| 89 | 2:40.1 | In their eyes, the dollar was now backed by… | L06-hunt-office | средний Херберт с купюрой ночью | 2.6 | лист «ONE DOLLAR»; на «dollar» маркер подсвечивает «BACKED BY GOLD»; на «backed» строка вычёркивается «GOLD» | наезд → стоп → рывок на «dollar» | HERBERT | ONE DOLLAR · BACKED BY GOLD · GOLD | к#88 |
| 90 | 2:42.8 | trust. | T-number | шаблон цифра | 1.1 | на «trust» впечатывается «TRUST» | наезд → стоп → рывок на «trust» | — | TRUST | к#88 |
| 91 | 2:43.9 | One government had taken their oil. | L04-libya61 | общий вышка за шлагбаумом | 2.0 | на «oil» на шлагбаум падает штамп «TAKEN» | наезд → стоп → рывок на «oil» | GADDAFI (mute) | TAKEN | к#90–91 |
| 92 | 2:45.9 | The other could print money whenever it wanted. | L05-living71 | вставка ТВ: график денег в обращении | 2.1 | на «print» столбик «$ PRINTED» растёт рывками | наезд → стоп → рывок на «print» | — | $ PRINTED | к#92 |
| 93 | 2:48.0 | So they needed something nobody could take away. | L06-hunt-office | средний Банкер у окна | 2.5 | на «nobody» Банкер сжимает кулак (лицо: stone) | наезд → стоп → рывок на «nobody» | BUNKER, HERBERT |  | к#94–96 |
| 94 | 2:50.5 | Something you could hold. | L06-hunt-office | вставка слиток в руке | 1.1 | на «hold» на ладонь ложится серебряный слиток, блик | резкий наезд → стоп → рывок на «hold» · BUT-акцент | — |  | к#97–99 |

### Гл. 3. Why Silver — 2:51.6, 30 планов, 54.2 с, 33.2 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 95 | 2:51.6 | Gold was the obvious choice. | T-title | шаблон титр | 3.2 | засвет в белое → титр «3. WHY SILVER»; под титром листок «GOLD?» | статично (стоп) | — | 3. WHY SILVER · GOLD? | к#101 |
| 96 | 2:54.8 | Except Americans weren't allowed to own gold bars. | L06-hunt-office | средний Херберт читает закон | 2.5 | лист «PRIVATE GOLD — U.S. LAW»; на «allowed» штамп «NOT ALLOWED» | дрейф (плавный наезд) | HERBERT, BUNKER | PRIVATE GOLD — U.S. LAW · NOT ALLOWED | к#102–105 |
| 97 | 2:57.3 | Not until the end of 1974. | L06-hunt-office | общий офис: календарь на стене | 2.4 | на «1974» на гвоздь падает листок «DEC 31, 1974» | наезд → стоп → рывок на «1974» | BUNKER | DEC 31, 1974 |  |
| 98 | 2:59.7 | So the brothers looked at gold's little brother. | L06-hunt-office | общий братья у стола | 2.3 | на столе золотой и серебряный слиток; на «little» Херберт пододвигает серебряный (лицо: smug) | дрейф (плавный наезд) · →2.5D:hunt_office/push | BUNKER, HERBERT |  |  |
| 99 | 3:02.1 | Silver. | T-number | шаблон цифра | 0.9 | на «Silver» впечатывается «Ag · SILVER» | наезд → стоп → рывок на «Silver» | — | Ag · SILVER | к#106 |
| 100 | 3:03.0 | Silver was everywhere. | L12-smelter | вставка серебро на верстаке | 1.4 | на «everywhere» по верстаку бегут блики | дрейф (плавный наезд) | — |  | к#107 |
| 101 | 3:04.3 | Coins, | T-object | шаблон предмет: монеты | 0.7 | на «Coins» на стол сыплются монеты | наезд → стоп → рывок на «Coins» | — |  | к#108 |
| 102 | 3:05.0 | rings, | L19-tiffany | вставка витрина ювелира: кольца | 0.9 | на «rings» в витрине вспыхивает кольцо | дрейф (плавный наезд) | — |  | к#110 |
| 103 | 3:05.9 | grandma's forks. | T-object | шаблон предмет: вилки | 1.2 | на «forks» рядом ложатся серебряные вилки | наезд → стоп → рывок на «forks» | — |  | к#111 |
| 104 | 3:07.1 | Even photo film needed silver to work. | L13-film-factory | вставка рулон плёнки | 2.3 | на «film» ярлык «FILM = SILVER» | дрейф (плавный наезд) | — | FILM = SILVER | к#113 |
| 105 | 3:09.4 | But here's the key: the silver market was tiny … | T-scale | шаблон весы (рынок золота / рынок серебра) | 4.0 | слева «GOLD MARKET», справа «SILVER MARKET»; на «tiny» чаша серебра взлетает | наезд → стоп → рывок на «tiny» | — | GOLD MARKET · SILVER MARKET | к#114 |
| 106 | 3:13.4 | One rich enough buyer | L06-hunt-office | средний Банкер за столом | 1.1 | на «buyer» Банкер потирает руки (лицо: smug) | дрейф (плавный наезд) | BUNKER |  | к#115 |
| 107 | 3:14.4 | could push the price all by himself. | L15-comex-floor | вставка табло зала: график серебра (толчок) | 2.3 | на «push» линия цены прыгает вверх | наезд → стоп → рывок на «push» | — |  | к#116–117 |
| 108 | 3:16.8 | And the Hunts didn't buy silver like Wall Street … | L15-comex-floor | общий зал COMEX 70-х | 2.9 | на «Wall» над ямой вспыхивает табло «SILVER FUTURES» | панорама вправо (плавно) · →3D:comex/hall | FLOOR, BROKER | SILVER FUTURES | к#119–120 |
| 109 | 3:19.7 | on paper. | L15-comex-floor | крупно брокер с контрактом | 0.8 | лист «SILVER FUTURES CONTRACT»; на «paper» штамп «PAPER» | наезд → стоп → рывок на «paper» | BROKER | SILVER FUTURES CONTRACT · PAPER | к#121 |
| 110 | 3:20.4 | Most traders buy a contract a promise of silver … | L15-comex-floor | средний брокер с бланком | 3.2 | на «contract» брокер поднимает бланк «5,000 OZ · LATER»; на «later» бланк трепещет в руке | дрейф (плавный наезд) | BROKER, CLERK | 5,000 OZ · LATER | к#121 |
| 111 | 3:23.6 | and sell it before the date. | L18-bache | общий брокеры у столов: календарь на стене | 1.3 | листки «MAR → APR → DELIVERY DAY» срываются; на «date» встаёт последний | наезд → стоп → рывок на «date» | TRADER | MAR → APR → DELIVERY DAY |  |
| 112 | 3:24.9 | The Hunts waited for the date | L06-hunt-office | общий братья у календаря | 1.1 | на «date» на стене листок «DELIVERY DAY» (лицо: calm) | дрейф (плавный наезд) · →2.5D:hunt_office/push | BUNKER, HERBERT | DELIVERY DAY | к#122–123 |
| 113 | 3:26.1 | and said: "Give us the metal." | L06-hunt-office | крупно Банкер стучит по столу | 2.4 | на «metal» Банкер бьёт ладонью по столу (лицо: smug) | наезд → стоп → рывок на «metal» | BUNKER |  | к#123–124 |
| 114 | 3:28.5 | BROKER: Nobody takes delivery. | L15-comex-floor | средний брокер и Херберт | 1.5 | брокер смеётся (лицо: smile) | дрейф (плавный наезд) | BROKER, HERBERT |  |  |
| 115 | 3:29.9 | HERBERT: We do. | L15-comex-floor | крупно Херберт, брокер в кадре | 0.8 | на «do» Херберт поправляет очки (лицо: smug) | наезд → стоп → рывок на «do» | HERBERT, BROKER |  |  |
| 116 | 3:30.7 | Trucks full of bars. Vaults in Switzerland. | L07-vault | общий хранилище, проезд к воротам | 2.7 | на «Trucks» ярлык «TRUCKS → VAULTS»; на «Switzerland» на воротах табличка «SWITZERLAND» | проезд (плавно) · →3D:vault/aisle | HERBERT | TRUCKS → VAULTS · SWITZERLAND | к#124–126 |
| 117 | 3:33.4 | Biographers even tell a story: | T-map | шаблон глобус США → Швейцария | 2.0 | на «story» самолётик летит из Нью-Йорка в Швейцарию; табличка «AS BIOGRAPHERS TELL IT» | наезд → стоп → рывок на «story» | — | AS BIOGRAPHERS TELL IT | к#100, 127 |
| 118 | 3:35.4 | three cargo jets, | L08-airfield | общий самолёты ночью | 1.4 | на «three» ярлык «3 JETS» | дрейф (плавный наезд) | — | 3 JETS | к#127 |
| 119 | 3:36.8 | forty million ounces, | L08-airfield | вставка поддоны у самолёта | 1.3 | на «forty» ярлык «40,000,000 OZ» | наезд → стоп → рывок на «forty» | — | 40,000,000 OZ |  |
| 120 | 3:38.1 | and a dozen cowboys with rifles. | L08-airfield | общий ковбои с ружьями | 1.8 | на «cowboys» прожектор выхватывает ковбоев | дрейф (плавный наезд) | COWBOYS |  |  |
| 121 | 3:39.9 | We did the math. | L06-hunt-office | вставка калькулятор Херберта | 1.3 | на «math» на калькуляторе бегут цифры «1,244 T» | наезд → стоп → рывок на «math» | — | 1,244 T |  |
| 122 | 3:41.2 | That's about thirty flights, not three. | T-number | шаблон цифра | 2.6 | на «thirty» впечатывается «≈ 30 FLIGHTS»; подпись «NOT 3 · ≈ 1,244 TONS» | дрейф (плавный наезд) | — | ≈ 30 FLIGHTS · NOT 3 · ≈ 1,244 TONS |  |
| 123 | 3:43.8 | The cowboys? | L08-airfield | крупно ковбой | 1.2 | ковбой опускает ружьё (лицо: question) | медленный наезд | COWBOYS |  |  |
| 124 | 3:45.1 | We'll allow it. | L08-airfield | средний ковбои кивают | 0.8 | на «allow» ковбои кивают (лицо: smug) | резкий наезд → стоп → рывок на «allow» · BUT-акцент | COWBOYS |  |  |

### Гл. 4. The Pile — 3:45.8, 38 планов, 64.9 с, 35.1 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 125 | 3:45.8 | They started around 1973, | T-title | шаблон титр | 3.3 | засвет в белое → титр «4. THE PILE»; под титром листок «1973» | статично (стоп) | — | 4. THE PILE · 1973 | к#135–136 |
| 126 | 3:49.2 | when an ounce cost about two dollars. | T-number | шаблон цифра | 2.1 | на «two» впечатывается «$2»; подпись «PER OUNCE · 1973» | наезд → стоп → рывок на «two» | — | $2 · PER OUNCE · 1973 | к#137 |
| 127 | 3:51.3 | By the end of that year about twenty million ounces. | L07-vault | общий хранилище: счётчик унций над воротами | 2.9 | счётчик крутится; цифра досчитывает к «20,000,000» на «twenty»; подпись «OUNCES · END OF 1973» | наезд → стоп → рывок на «twenty» · →3D:vault/aisle | HERBERT | 20,000,000 · OUNCES · END OF 1973 | к#138 |
| 128 | 3:54.1 | As the story goes, the price soon more than doubled | L15-comex-floor | вставка табло зала: график серебра ($2 → $7) | 2.8 | на «doubled» линия удваивается; табличка «AS THE STORY GOES» | наезд → стоп → рывок на «doubled» | — | AS THE STORY GOES | к#141–142 |
| 129 | 3:56.9 | to about seven dollars. | T-number | шаблон цифра | 1.9 | на «seven» впечатывается «$7»; подпись «PER OUNCE» | наезд → стоп → рывок на «seven» | — | $7 · PER OUNCE | к#143 |
| 130 | 3:58.8 | And then Mexico, | T-map | шаблон карта Мексика | 1.3 | на «Mexico» булавка «MEXICO» | наезд → стоп → рывок на «Mexico» | — | MEXICO | к#145 |
| 131 | 4:00.1 | one of the world's biggest silver producers, | L10-mexico | общий кабинет чиновника | 2.3 | на «producers» на столе блестит стопка слитков «MEXICO» | наезд → стоп → рывок на «producers» | MEXICO OFFICIAL | MEXICO | к#146 |
| 132 | 4:02.4 | dumped its reserves on the market. | L15-comex-floor | общий зал, табло падает | 2.0 | на «dumped» табло «SILVER ▼» | наезд → стоп → рывок на «dumped» | FLOOR, BROKER | SILVER ▼ | к#147–148 |
| 133 | 4:04.4 | The price fell back to about four. | L15-comex-floor | вставка табло зала: график серебра ($7 → $4) | 1.9 | на «four» линия падает; табличка «$4» | наезд → стоп → рывок на «four» | — | $4 | к#149–150 |
| 134 | 4:06.3 | MEXICO OFFICIAL: Enough. | L10-mexico | крупно чиновник | 0.8 | на «Enough» захлопывает папку (лицо: annoyed) | наезд → стоп → рывок на «Enough» | MEXICO OFFICIAL |  | к#151 |
| 135 | 4:07.1 | A clear signal. | L06-hunt-office | средний Херберт читает телеграмму | 1.5 | на «signal» в руках телеграмма «ENOUGH» (лицо: worried) | наезд → стоп → рывок на «signal» | HERBERT, BUNKER | ENOUGH |  |
| 136 | 4:08.6 | Most people would have taken the profit | L15-comex-floor | общий брокеры уходят | 1.4 | на «profit» брокеры прячут бланки в карманы | наезд → стоп → рывок на «profit» | FLOOR, BROKER |  | к#152–156 |
| 137 | 4:10.0 | and walked away. | L15-comex-floor | средний брокер уходит | 1.3 | на «walked» брокер уходит из кадра | наезд → стоп → рывок на «walked» | BROKER |  | к#156–157 |
| 138 | 4:11.2 | The Hunts saw a discount. | L06-hunt-office | средний Банкер улыбается | 1.9 | на «discount» на стену шлёпается ценник «SALE −40%» (лицо: smug) | наезд → стоп → рывок на «discount» | BUNKER | SALE −40% | к#158 |
| 139 | 4:13.1 | And doubled down. | L07-vault | вставка стопка слитков удваивается | 1.1 | на «doubled» стопка слитков вырастает вдвое «×2» | наезд → стоп → рывок на «doubled» · →3D:vault/crane | — | ×2 | к#159 |
| 140 | 4:14.2 | Their father died in 1974. | L03-hl-office | общий пустой кабинет | 3.0 | на столе бумажный пакет; на «1974» подпись «H. L. HUNT · 1889–1974» | медленный наезд | — | H. L. HUNT · 1889–1974 |  |
| 141 | 4:17.1 | The brothers kept buying. | L06-hunt-office | общий братья на телефонах | 1.6 | на «buying» оба хватают трубки (лицо: smug) | наезд → стоп → рывок на «buying» · →2.5D:hunt_office/push | BUNKER, HERBERT |  |  |
| 142 | 4:18.7 | Then, in the summer of 1979, | L09-hotel79 | общий номер отеля: календарь на стене | 2.4 | на «summer» на гвоздь падает листок «SUMMER 1979» | наезд → стоп → рывок на «summer» | SHEIKH 2 (mute) | SUMMER 1979 | к#167 |
| 143 | 4:21.0 | they found partners: | L09-hotel79 | общий номер отеля 1979 | 1.5 | на «partners» ярлык «PARTNERS · 1979» | наезд → стоп → рывок на «partners» | SHEIKH, BUNKER, SHEIKH 2 (mute) | PARTNERS · 1979 | к#160–161 |
| 144 | 4:22.5 | two Saudi sheikhs, | L09-hotel79 | средний шейхи | 1.3 | на «Saudi» подпись «SAUDI PARTNERS · 1979» | наезд → стоп → рывок на «Saudi» | SHEIKH, SHEIKH 2 (mute) | SAUDI PARTNERS · 1979 | к#161–162 |
| 145 | 4:23.8 | and a new company, | L09-hotel79 | вставка документ на столике | 0.9 | лист «INTERNATIONAL METAL INVESTMENT CO.»; на «company» маркер подсвечивает «IMIC · 1979» | наезд → стоп → рывок на «company» | — | INTERNATIONAL METAL INVESTMENT CO. · IMIC · 1979 | к#160 |
| 146 | 4:24.7 | reportedly registered in Bermuda. | T-map | шаблон карта Бермуды | 1.8 | на «Bermuda» булавка «BERMUDA · REPORTEDLY» | наезд → стоп → рывок на «Bermuda» | — | BERMUDA · REPORTEDLY |  |
| 147 | 4:26.5 | SHEIKH: How much silver do you want? | L09-hotel79 | средний шейх и Банкер | 1.4 | шейх разливает кофе (лицо: calm) | медленный наезд | SHEIKH, BUNKER |  |  |
| 148 | 4:28.0 | BUNKER: Yes. | L09-hotel79 | крупно Банкер, шейх в кадре | 0.7 | на «Yes» Банкер кивает (лицо: smug) | наезд → стоп → рывок на «Yes» | BUNKER, SHEIKH |  |  |
| 149 | 4:28.7 | Their main broker, Bache, | L18-bache | общий офис Bache | 1.8 | на «Bache» подпись «BACHE · THE HUNTS' BROKER» | наезд → стоп → рывок на «Bache» · →2.5D:bache/push | BACHE BOSS (mute), TRADER | BACHE · THE HUNTS' BROKER | к#312 |
| 150 | 4:30.5 | lent them more than | L18-bache | вставка чек на столе Bache | 0.7 | на «lent» на стол ложится чек «LOAN → HUNT» | наезд → стоп → рывок на «lent» | BACHE BOSS (mute) | LOAN → HUNT |  |
| 151 | 4:31.2 | two hundred thirty million dollars. | T-number | шаблон цифра | 2.1 | цифра досчитывает к «$230,000,000» на «million»; подпись «MORE THAN · TIME, 1980» | наезд → стоп → рывок на «million» | — | $230,000,000 · MORE THAN · TIME, 1980 |  |
| 152 | 4:33.3 | Now watch the counter. | L07-vault | вставка счётчик унций над воротами от 20,000,000 | 1.3 | счётчик «20,000,000» крутится; на «counter» он вздрагивает «OUNCES» | наезд → стоп → рывок на «counter» · →3D:vault/crane | — | 20,000,000 · OUNCES |  |
| 153 | 4:34.6 | July 1979: | L07-vault | вставка стеллаж: календарь | 1.7 | на «July» на гвоздь падает листок «JULY 1979» | наезд → стоп → рывок на «July» · →3D:vault/crane | — | JULY 1979 |  |
| 154 | 4:36.3 | about one hundred twenty-three million ounces. | L07-vault | общий хранилище: счётчик унций от 20,000,000 | 2.4 | цифра досчитывает к «123,000,000» на «million»; подпись «OUNCES · SEC 1982» | наезд → стоп → рывок на «million» · →3D:vault/aisle | HERBERT | 123,000,000 · OUNCES · SEC 1982 | к#169 |
| 155 | 4:38.7 | New Year's Day, 1980: | L07-vault | вставка стеллаж справа: календарь | 2.1 | на «Day» на гвоздь падает листок «JAN 1, 1980» | наезд → стоп → рывок на «Day» · →3D:vault/crane | — | JAN 1, 1980 |  |
| 156 | 4:40.8 | about one hundred ninety-five million. | T-number | шаблон счётчик унций от 123,000,000 | 1.9 | цифра досчитывает к «195,000,000» на «million»; подпись «OUNCES · SEC 1982» | наезд → стоп → рывок на «million» | — | 195,000,000 · OUNCES · SEC 1982 | к#169–170 |
| 157 | 4:42.7 | That's six thousand tons. | L07-vault | общий гора слитков | 1.9 | на «six» ярлык «6,000 TONS» | проезд → стоп → рывок на «six» · →3D:vault/aisle | HERBERT | 6,000 TONS | к#170–173 |
| 158 | 4:44.6 | A cube of solid silver | T-split | шаблон сплит куб / дом | 1.2 | окно «SILVER CUBE ≈ 8.3 M» на «cube»; окно «3-STORY HOUSE» на «solid» | наезд → стоп → рывок на «cube» | — | SILVER CUBE ≈ 8.3 M · 3-STORY HOUSE |  |
| 159 | 4:45.8 | as tall as a three-story building. | L11-town80 | общий улица: дом в три этажа | 1.9 | на «three» на дом опускается серебряный куб, ярлык «≈ 8.3 M» | наезд → стоп → рывок на «three» · →2.5D:town80/push | — | ≈ 8.3 M |  |
| 160 | 4:47.8 | By some estimates, | T-doc | шаблон иск Minpeco | 0.6 | лист «MINPECO v. HUNT»; на «estimates» штамп «BY SOME ESTIMATES» | наезд → стоп → рывок на «estimates» | — | MINPECO v. HUNT · BY SOME ESTIMATES |  |
| 161 | 4:48.4 | up to a third | T-number | шаблон цифра | 1.2 | на «third» впечатывается «1/3»; подпись «OF THE SILVER ON THE MARKET» | наезд → стоп → рывок на «third» | — | 1/3 · OF THE SILVER ON THE MARKET | к#170 |
| 162 | 4:49.6 | of the silver on the market. | L15-comex-floor | вставка табло: треть рынка | 1.1 | на «market» табло «HUNTS: 1/3» вспыхивает | резкий наезд → стоп → рывок на «market» · BUT-акцент | — | HUNTS: 1/3 | к#170–171 |

### Гл. 5. The Fever — 4:50.7, 29 планов, 50.1 с, 34.8 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 163 | 4:50.7 | And the price? | T-title | шаблон титр | 2.1 | засвет в белое → титр «5. THE FEVER»; под титром листок «1979» | статично (стоп) | — | 5. THE FEVER · 1979 | к#175 |
| 164 | 4:52.9 | Watch. | L15-comex-floor | вставка табло зала: график серебра (старт $6) | 0.7 | на «Watch» линия вздрагивает у «$6» | наезд → стоп → рывок на «Watch» | — | $6 | к#181 |
| 165 | 4:53.5 | January 1979: | L18-bache | общий Bache: календарь на стене | 1.8 | на «January» на гвоздь падает листок «JAN 1979» | наезд → стоп → рывок на «January» | TRADER | JAN 1979 | к#180 |
| 166 | 4:55.3 | six dollars. | L18-bache | крупно табло на стене Bache: график серебра ($6) | 1.1 | на «six» табличка «$6» | наезд → стоп → рывок на «six» | — | $6 | к#180 |
| 167 | 4:56.4 | September: eleven. | T-number | шаблон цифра | 1.4 | на «eleven» впечатывается «$11»; подпись «SEPT 1979 · PER OUNCE» | наезд → стоп → рывок на «eleven» | — | $11 · SEPT 1979 · PER OUNCE | к#180 |
| 168 | 4:57.8 | New Year's Eve: thirty-four. | L15-comex-floor | вставка табло зала: график серебра ($34) | 1.7 | на «thirty» линия взлетает, табличка «$34 · DEC 31, 1979» | наезд → стоп → рывок на «thirty» | — | $34 · DEC 31, 1979 | к#181 |
| 169 | 4:59.5 | January eighteenth, 1980: | T-year | шаблон календарь | 2.7 | на «January» листок «JAN 18, 1980» | дрейф (плавный наезд) | — | JAN 18, 1980 | к#181 |
| 170 | 5:02.2 | almost fifty. | T-number | шаблон цифра | 0.8 | на «fifty» впечатывается «≈ $50»; подпись «PER OUNCE · JAN 18, 1980» | наезд → стоп → рывок на «fifty» | — | ≈ $50 · PER OUNCE · JAN 18, 1980 | к#182 |
| 171 | 5:03.0 | Eight times more in one year. | L15-comex-floor | общий зал у табло: график серебра ($6 → $50, ×8) | 1.9 | на «Eight» табличка «×8 IN ONE YEAR» | наезд → стоп → рывок на «Eight» | FLOOR | ×8 IN ONE YEAR | к#183 |
| 172 | 5:04.9 | On paper, the Hunts' pile was worth | L07-vault | общий гора слитков, Банкер | 1.6 | на «paper» Банкер похлопывает стопку (лицо: delight) | проезд → стоп → рывок на «paper» · →3D:vault/aisle | BUNKER |  |  |
| 173 | 5:06.5 | almost ten billion dollars. | T-number | шаблон цифра | 1.9 | цифра досчитывает к «$10 BILLION» на «billion»; подпись «ON PAPER · ALMOST» | наезд → стоп → рывок на «billion» | — | $10 BILLION · ON PAPER · ALMOST |  |
| 174 | 5:08.4 | And America went silver crazy. | L11-town80 | общий очередь к скупке | 1.9 | на «crazy» вывеска загорается | наезд → стоп → рывок на «crazy» · →2.5D:town80/push | QUEUE |  | к#185–187 |
| 175 | 5:10.4 | Families lined up with grandma's teapots. | L11-town80 | средний бабушка с чайником в очереди | 2.1 | на «teapots» бабушка прижимает чайник (лицо: annoyed) | наезд → стоп → рывок на «teapots» | GRANDMA, GRANDSON, QUEUE |  | к#188–191 |
| 176 | 5:12.4 | People melted old coins: | L12-smelter | вставка тигель | 1.7 | на «melted» в тигле плавятся монеты | наезд → стоп → рывок на «melted» | — |  | к#192–195 |
| 177 | 5:14.1 | a silver quarter from the sixties | T-object | шаблон предмет: четвертак 1964 | 1.4 | на «quarter» ярлык «25¢ · 1964» | наезд → стоп → рывок на «quarter» | — | 25¢ · 1964 |  |
| 178 | 5:15.6 | now held almost nine dollars of metal. | T-number | шаблон цифра | 2.1 | на «nine» впечатывается «≈ $9»; подпись «OF SILVER IN ONE 25¢ COIN» | наезд → стоп → рывок на «nine» | — | ≈ $9 · OF SILVER IN ONE 25¢ COIN | к#191 |
| 179 | 5:17.7 | GRANDMA: That's my wedding silver! | L11-town80 | средний бабушка и внук | 1.9 | бабушка тянет чайник к себе (лицо: annoyed) | медленный наезд | GRANDMA, GRANDSON |  |  |
| 180 | 5:19.6 | GRANDSON: That's my new car, Grandma. | L11-town80 | крупно внук, бабушка в кадре | 1.7 | на «car» внук крутит на пальце ключи (лицо: smug) | наезд → стоп → рывок на «car» | GRANDSON, GRANDMA |  |  |
| 181 | 5:21.3 | In one New York suburb, | L11-town80 | общий улица пригорода | 1.4 | на «suburb» подпись «WESTCHESTER, N.Y.» | наезд → стоп → рывок на «suburb» · →2.5D:town80/push | QUEUE | WESTCHESTER, N.Y. |  |
| 182 | 5:22.6 | home break-ins for silver shot up. | L11-town80 | средний внук с газетой: столбики (кражи) | 2.0 | на «shot» столбик «BREAK-INS ▲» вырастает | наезд → стоп → рывок на «shot» | GRANDSON, GRANDMA | BREAK-INS ▲ |  |
| 183 | 5:24.6 | Photo film got pricier, | L13-film-factory | общий цех плёнки | 1.6 | на «pricier» на станке ценник «PRICE ▲» | проезд → стоп → рывок на «pricier» | WORKERS | PRICE ▲ | к#200–203 |
| 184 | 5:26.2 | and film makers took heavy losses. | L13-film-factory | общий цех: столбики (убытки) на стене | 1.9 | на «losses» столбик «LOSSES» уходит вниз красным | наезд → стоп → рывок на «losses» | WORKERS | LOSSES | к#205–206 |
| 185 | 5:28.1 | In England, the film maker Ilford | T-map | шаблон глобус Англия | 2.0 | на «Ilford» булавка «ILFORD · ENGLAND» | наезд → стоп → рывок на «Ilford» | — | ILFORD · ENGLAND | к#200–201 |
| 186 | 5:30.1 | reportedly had to cut jobs. | L13-film-factory | общий рабочие с коробками | 2.0 | на «jobs» рабочие несут коробки к выходу (лицо: sad) | наезд → стоп → рывок на «jobs» | WORKERS |  | к#207 |
| 187 | 5:32.1 | Workers losing their jobs | L13-film-factory | средний рабочая с коробкой | 1.3 | на «losing» часы на стене бьют конец смены (лицо: sad) | наезд → стоп → рывок на «losing» | WORKERS |  | к#208 |
| 188 | 5:33.3 | because two Texans were buying metal | L06-hunt-office | общий братья на телефонах | 2.0 | на «buying» оба кивают в трубки (лицо: happy) | наезд → стоп → рывок на «buying» · →2.5D:hunt_office/push | BUNKER, HERBERT |  | к#209–210 |
| 189 | 5:35.4 | on the other side of the ocean. | T-map | шаблон глобус Англия ↔ Техас | 1.6 | на «ocean» пунктир через океан Техас → Англия | наезд → стоп → рывок на «ocean» | — |  |  |
| 190 | 5:37.0 | And Bunker? | L06-hunt-office | крупно Банкер | 1.2 | Банкер поднимает глаза от бумаг (лицо: calm) | медленный наезд | BUNKER |  |  |
| 191 | 5:38.2 | Bunker kept buying. | L07-vault | общий Банкер в хранилище | 2.6 | на «buying» на стеллаж с грохотом встаёт ещё ряд слитков (лицо: smug) | резкий наезд → стоп → рывок на «buying» · BUT-акцент · →3D:vault/aisle | BUNKER |  |  |

### Гл. 6. Breather — 5:40.8, 17 планов, 41.9 с, 24.3 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 192 | 5:40.8 | MONEYMAN: Okay. Let's take a breath. | L14-moneyman | общий ведущий в кабинете | 3.4 | тёплая лампа, тишина; на «breath» ведущий выдыхает (лицо: calm) | медленный наезд | MONEYMAN |  |  |
| 193 | 5:44.1 | MONEYMAN: Go to your kitchen. | L14-moneyman | средний ведущий у ящика | 1.5 | на «kitchen» ведущий кивает в сторону (лицо: smile) | медленный наезд | MONEYMAN |  |  |
| 194 | 5:45.6 | MONEYMAN: Open the drawer with the "good" spoons. | L14-moneyman | вставка ящик со столовым серебром | 3.3 | на «drawer» ящик выдвигается; на «spoons» ложки блестят | медленный наезд · →3D:spoon/drawer | MONEYMAN |  |  |
| 195 | 5:48.9 | MONEYMAN: You know the one. | L14-moneyman | крупно ведущий подмигивает | 1.7 | на «one» ведущий подмигивает (лицо: smug) | медленный наезд | MONEYMAN |  |  |
| 196 | 5:50.6 | MONEYMAN: Got an old silver dollar in there? | L14-moneyman | средний ведущий с серебряным долларом | 2.7 | на «dollar» монета встаёт на ребро и крутится | дрейф (плавный наезд) | MONEYMAN |  |  |
| 197 | 5:53.3 | MONEYMAN: In January 1980, the metal in it | L14-moneyman | средний ведущий с монетой | 3.3 | на «January» ведущий подбрасывает монету (лицо: smile) | медленный наезд | MONEYMAN |  |  |
| 198 | 5:56.6 | was worth about thirty-eight dollars. | T-number | шаблон цифра | 3.7 | цифра досчитывает к «$38» на «thirty»; подпись «SILVER IN ONE OLD DOLLAR · JAN 1980» | дрейф (плавный наезд) | — | $38 · SILVER IN ONE OLD DOLLAR · JAN 1980 |  |
| 199 | 6:00.3 | MONEYMAN: And that peak almost fifty an ounce? | L14-moneyman | общий кабинет ведущего: график серебра (пик $50) на стене | 3.5 | на «peak» табличка «$50 · 1980» | дрейф (плавный наезд) | MONEYMAN | $50 · 1980 |  |
| 200 | 6:03.7 | MONEYMAN: In today's money, that's over two hundred. | T-number | шаблон цифра | 3.9 | на «two» впечатывается «$215+»; подпись «IN TODAY'S MONEY · CPI ×4.34» | дрейф (плавный наезд) | MONEYMAN | $215+ · IN TODAY'S MONEY · CPI ×4.34 |  |
| 201 | 6:07.7 | MONEYMAN: So here's my question. | L14-moneyman | средний ведущий | 2.2 | на «question» ведущий наклоняется к нам (лицо: question) | медленный наезд | MONEYMAN |  |  |
| 202 | 6:09.9 | MONEYMAN: You're Bunker Hunt. | L07-vault | общий Банкер на горе слитков | 1.5 | на «Bunker» Банкер поднимает руки (лицо: delight) | медленный наезд · →3D:vault/aisle | MONEYMAN, BUNKER |  |  |
| 203 | 6:11.4 | MONEYMAN: You're up billions. | T-number | шаблон цифра | 2.0 | на «billions» впечатывается «+ $ BILLIONS» | дрейф (плавный наезд) | MONEYMAN | + $ BILLIONS |  |
| 204 | 6:13.4 | MONEYMAN: Do you sell? | L14-moneyman | крупно ведущий | 1.8 | на «sell» ведущий замирает (лицо: question) | медленный наезд | MONEYMAN |  |  |
| 205 | 6:15.2 | MONEYMAN: Tell me in the comments. | L14-moneyman | средний ведущий | 1.8 | на «comments» ярлык «COMMENTS ↓» (лицо: smile) | медленный наезд | MONEYMAN | COMMENTS ↓ |  |
| 206 | 6:17.0 | MONEYMAN: Honestly. | L14-moneyman | крупно ведущий | 1.6 | на «Honestly» ведущий поднимает бровь (лицо: smug) | медленный наезд | MONEYMAN |  |  |
| 207 | 6:18.6 | MONEYMAN: Because the Hunts didn't. | L14-moneyman | общий ведущий кладёт ложку в ящик | 2.1 | на «didn't» ложка ложится в ящик, ящик задвигается (лицо: calm) | медленный наезд · →3D:spoon/drawer | MONEYMAN |  |  |
| 208 | 6:20.7 | But somebody else was doing the math, too. | L16-comex-board | общий тёмный зал правления | 2.0 | дым над столом; на «math» Бриммер поднимает калькулятор | резкий наезд → стоп → рывок на «But» · BUT-акцент · →2.5D:comex_board/push | BRIMMER (mute), BANKER, TRADER |  | к#221–222 |

### Гл. 7. Wall Street in the Corner — 6:22.7, 26 планов, 49.6 с, 31.5 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 209 | 6:22.7 | Here's what people outside didn't see. | T-title | шаблон титр | 3.1 | засвет в белое → титр «7. WALL STREET IN THE CORNER»; под титром листок «1979» | статично (стоп) | — | 7. WALL STREET IN THE CORNER · 1979 | к#222 |
| 210 | 6:25.8 | For years, banks and traders | L18-bache | общий брокеры продают по телефону | 1.4 | на «banks» все телефоны звонят разом | дрейф (плавный наезд) · →2.5D:bache/push | BACHE BOSS (mute), TRADER |  | к#223–225 |
| 211 | 6:27.2 | had sold silver they didn't have | L15-comex-floor | крупно трейдер с контрактом | 2.0 | лист «PROMISE TO DELIVER · 5,000 OZ»; на «have» штамп «NO METAL» | наезд → стоп → рывок на «have» | TRADER | PROMISE TO DELIVER · 5,000 OZ · NO METAL | к#225–226 |
| 212 | 6:29.2 | promises to deliver later. | L15-comex-floor | вставка бланки на полу | 1.7 | на «promises» на пол сыплются бланки «IOU · IOU · IOU» | дрейф (плавный наезд) | — | IOU · IOU · IOU | к#226 |
| 213 | 6:30.9 | On one side of the scale real metal. | L16-comex-board | общий стол правления: весы металл / обещания | 2.6 | слева «REAL METAL» на «metal»; справа пустая чаша | дрейф (плавный наезд) | BANKER, TRADER | REAL METAL | к#233 |
| 214 | 6:33.5 | On the other promises. | T-scale | шаблон весы металл / обещания (обещания) | 1.8 | справа «PROMISES» на «promises»; чаша опускается | наезд → стоп → рывок на «promises» | — | PROMISES |  |
| 215 | 6:35.3 | A lot more promises. | L16-comex-board | крупно весы на столе: металл / обещания (перевес) | 1.7 | на «lot» на правую чашу валится гора бланков «PROMISES ×10» | дрейф (плавный наезд) | BANKER | PROMISES ×10 | к#235 |
| 216 | 6:37.0 | Normally, that's fine. | L15-comex-floor | общий спокойный зал | 2.0 | на «fine» клерк зевает (лицо: calm) | дрейф (плавный наезд) | CLERK, FLOOR |  | к#229 |
| 217 | 6:39.0 | Nobody asks for the metal. | L07-vault | общий пустой проход хранилища | 1.5 | на «metal» лампа над проходом гудит | проезд → стоп → рывок на «metal» · →3D:vault/aisle | — |  | к#226 |
| 218 | 6:40.6 | But the Hunts asked. | L06-hunt-office | крупно Банкер с трубкой | 1.9 | на «asked» Банкер снимает трубку (лицо: smug) | дрейф (плавный наезд) | BUNKER |  | к#227 |
| 219 | 6:42.4 | According to the regulators, | T-doc | шаблон отчёт CFTC | 1.5 | лист «CFTC REPORT»; на «regulators» штамп «ACCORDING TO THE CFTC» | дрейф (плавный наезд) | — | CFTC REPORT · ACCORDING TO THE CFTC |  |
| 220 | 6:43.9 | by the end of 1979 the Hunts and their allies | L16-comex-board | общий зал правления: календарь на стене | 2.7 | на «1979» на гвоздь падает листок «DEC 1979» | наезд → стоп → рывок на «1979» | BRIMMER (mute), BANKER | DEC 1979 |  |
| 221 | 6:46.6 | held over half the silver in the exchange's … | L07-vault | общий хранилище: столбики (склады COMEX) на стене | 3.0 | на «half» столбик «HUNTS + ALLIES > 50%» перерастает остальные | наезд → стоп → рывок на «half» · →3D:vault/aisle | — | HUNTS + ALLIES > 50% | к#228–232 |
| 222 | 6:49.6 | TRADER: We have to buy back silver. | L15-comex-floor | средний трейдер и помощник | 1.6 | трейдер с сигаретой у стойки (лицо: worried) | дрейф (плавный наезд) | TRADER, AIDE |  | к#237 |
| 223 | 6:51.2 | AIDE: From who? | L15-comex-floor | крупно помощник, трейдер в кадре | 1.4 | помощник с блокнотом (лицо: question) | медленный наезд | AIDE, TRADER |  |  |
| 224 | 6:52.5 | TRADER: From them. | L15-comex-floor | крупно трейдер | 0.8 | на «them» трейдер кивает на газету с братьями (лицо: worried) | наезд → стоп → рывок на «them» | TRADER, AIDE |  |  |
| 225 | 6:53.3 | So in October 1979, | L16-comex-board | вставка календарь в зале правления | 2.1 | на «October» на гвоздь падает листок «OCT 4, 1979» | дрейф (плавный наезд) | — | OCT 4, 1979 | к#236 |
| 226 | 6:55.4 | the New York exchange, COMEX, | L16-comex-board | общий зал правления COMEX | 2.2 | на «COMEX» над дверью табличка «COMEX · BOARD ROOM» | панорама вправо → стоп → рывок на «COMEX» · →2.5D:comex_board/push | BRIMMER (mute), CONGRESS, BANKER, TRADER | COMEX · BOARD ROOM | к#236–238 |
| 227 | 6:57.7 | set up a special silver committee. | L16-comex-board | средний члены за столом | 1.9 | на «committee» на стол ложится папка «SILVER COMMITTEE» | наезд → стоп → рывок на «committee» | BRIMMER (mute), BANKER, TRADER, CONGRESS | SILVER COMMITTEE | к#245 |
| 228 | 6:59.6 | Its chairman Andrew Brimmer, | L16-comex-board | средний Бриммер во главе стола | 1.8 | на «Brimmer» подпись «ANDREW BRIMMER — CHAIRMAN, SILVER COMMITTEE» | дрейф (плавный наезд) | BRIMMER (mute) | ANDREW BRIMMER — CHAIRMAN, SILVER COMMITTEE | к#246 |
| 229 | 7:01.4 | a former governor of the Federal Reserve. | T-doc | шаблон карточка ФРС | 2.3 | лист «FEDERAL RESERVE BOARD»; на «governor» штамп «FORMER GOVERNOR» | наезд → стоп → рывок на «governor» | — | FEDERAL RESERVE BOARD · FORMER GOVERNOR | к#246 |
| 230 | 7:03.7 | Meeting after meeting. | L16-comex-board | общий заседание в дыму | 1.8 | на «Meeting» часы над столом прыгают вперёд | наезд → стоп → рывок на «Meeting» · →2.5D:comex_board/push | BRIMMER (mute), BANKER, TRADER, CONGRESS |  | к#248–250 |
| 231 | 7:05.5 | Behind closed doors. | L16-comex-board | вставка лампа над столом | 1.5 | на «closed» жалюзи захлопываются, свет гаснет до лампы | дрейф (плавный наезд) | — |  | к#248 |
| 232 | 7:07.0 | By some counts, more than twenty. | T-number | шаблон цифра | 2.1 | на «twenty» впечатывается «20+ MEETINGS»; подпись «BY SOME COUNTS» | наезд → стоп → рывок на «twenty» | — | 20+ MEETINGS · BY SOME COUNTS | к#250 |
| 233 | 7:09.1 | And they came to one conclusion: | L16-comex-board | крупно Бриммер | 2.1 | на «conclusion» Бриммер снимает очки (лицо: stone) | наезд → стоп → рывок на «conclusion» | BRIMMER (mute) |  | к#251 |
| 234 | 7:11.2 | the game had to change. | L17-ring | общий ринг под прожектором | 1.1 | на «change» прожектор вспыхивает над пустым рингом | резкий наезд → стоп → рывок на «change» · BUT-акцент | — |  | к#271 |

### Гл. 8. Changing the Rules — 7:12.3, 28 планов, 46.2 с, 36.4 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 235 | 7:12.3 | First, they made betting on credit | T-title | шаблон титр | 2.8 | засвет в белое → титр «8. CHANGING THE RULES»; под титром листок «OCT 25, 1979» | статично (стоп) | — | 8. CHANGING THE RULES · OCT 25, 1979 | к#272 |
| 236 | 7:15.1 | more expensive. | T-number | шаблон цифра | 1.1 | на «expensive» впечатывается «MARGIN ▲»; подпись «BETTING ON CREDIT · OCT 25, 1979» | наезд → стоп → рывок на «expensive» | — | MARGIN ▲ · BETTING ON CREDIT · OCT 25, 1979 | к#276–277 |
| 237 | 7:16.2 | January seventh, 1980: | L16-comex-board | общий зал правления: календарь | 2.6 | на «January» на гвоздь падает листок «JAN 7, 1980» | дрейф (плавный наезд) | BRIMMER (mute), TRADER | JAN 7, 1980 | к#272–273 |
| 238 | 7:18.8 | no one may hold more than ten million ounces | L16-comex-board | вставка правило на столе | 2.0 | лист «COMEX · POSITION LIMIT»; на «ten» маркер подсвечивает «NO MORE THAN 10,000,000 OZ» | наезд → стоп → рывок на «ten» | BRIMMER (mute), BANKER | COMEX · POSITION LIMIT · NO MORE THAN 10,000,000 OZ | к#278 |
| 239 | 7:20.7 | in contracts. | T-number | шаблон цифра | 1.1 | на «contracts» впечатывается «10,000,000 OZ MAX» | наезд → стоп → рывок на «contracts» | — | 10,000,000 OZ MAX | к#278 |
| 240 | 7:21.9 | The Hunts held many times that. | L15-comex-floor | вставка табло зала: столбики (лимит / Ханты) | 2.0 | на «many» столбик «HUNTS» перерастает черту «LIMIT» в разы | дрейф (плавный наезд) | — | HUNTS · LIMIT |  |
| 241 | 7:23.9 | January twenty-first: | T-year | шаблон календарь | 1.4 | на «January» листок «JAN 21, 1980» | дрейф (плавный наезд) | — | JAN 21, 1980 |  |
| 242 | 7:25.3 | the big one. | L16-comex-board | общий совет встаёт | 1.0 | на «big» Бриммер встаёт (лицо: stone) | наезд → стоп → рывок на «big» · →2.5D:comex_board/push | BRIMMER (mute), BANKER, TRADER, CONGRESS |  |  |
| 243 | 7:26.4 | "Liquidation only." | T-number | шаблон цифра | 1.4 | на «Liquidation» штамп «LIQUIDATION ONLY» | дрейф (плавный наезд) | — | LIQUIDATION ONLY | к#279 |
| 244 | 7:27.8 | You can sell. | T-split | шаблон сплит SELL / BUY (sell) | 1.2 | окно «SELL ✓» на «sell»; окно «BUY» пустое | наезд → стоп → рывок на «sell» | — | SELL ✓ · BUY | к#280–281 |
| 245 | 7:29.0 | You can't buy. | L15-comex-floor | крупно брокер с бланком BUY | 1.3 | на «buy» на бланк падает штамп «BUY ✗» (лицо: shock) | наезд → стоп → рывок на «buy» | BROKER, CLERK | BUY ✗ | к#281 |
| 246 | 7:30.3 | Imagine a boxing match. | L17-ring | общий ринг | 1.5 | на «boxing» гонг, прожектор | дрейф (плавный наезд) | BUNKER, TRADER |  | к#282–283 |
| 247 | 7:31.8 | One guy is winning. | L17-ring | средний Банкер теснит соперника | 1.6 | на «winning» соперник отступает к канатам (лицо: smug) | наезд → стоп → рывок на «winning» | BUNKER, TRADER |  | к#284 |
| 248 | 7:33.4 | And the referee says: | L17-ring | средний рефери между ними | 1.1 | на «referee» рефери вклинивается между ними | наезд → стоп → рывок на «referee» | BUNKER, REFEREE, TRADER |  | к#285 |
| 249 | 7:34.5 | "New rule. | L17-ring | крупно рефери с табличкой | 1.0 | на «rule» рефери поднимает табличку «NEW RULE» | дрейф (плавный наезд) | REFEREE, TRADER | NEW RULE | к#285 |
| 250 | 7:35.5 | No more punching. | L17-ring | вставка перчатки Банкера | 1.2 | на «punching» на перчатку падает штамп «NO PUNCHING» | наезд → стоп → рывок на «punching» | BUNKER | NO PUNCHING |  |
| 251 | 7:36.7 | Only blocking." | L17-ring | средний Банкер закрывается | 1.1 | на «blocking» табличка «ONLY BLOCKING» (лицо: worried) | наезд → стоп → рывок на «blocking» | BUNKER, REFEREE, TRADER | ONLY BLOCKING |  |
| 252 | 7:37.7 | BUNKER: Since when? | L17-ring | средний Банкер и рефери | 1.2 | Банкер разводит перчатками (лицо: annoyed) | дрейф (плавный наезд) | BUNKER, REFEREE |  |  |
| 253 | 7:38.9 | REFEREE: Since you started winning. | L17-ring | крупно рефери, Банкер в кадре | 1.4 | на «winning» рефери свистит (лицо: smug) | наезд → стоп → рывок на «winning» | REFEREE, BUNKER |  | к#285–286 |
| 254 | 7:40.4 | Was that saving the market or saving the players? | T-split | шаблон сплит рынок / игроки | 3.4 | окно «SAVING THE MARKET?» на «market»; окно «SAVING THE PLAYERS?» на «players» | наезд → стоп → рывок на «market» | — | SAVING THE MARKET? · SAVING THE PLAYERS? | к#287–289 |
| 255 | 7:43.7 | People still argue. | L15-comex-floor | общий брокеры спорят | 1.3 | на «argue» двое брокеров тычут друг в друга (лицо: annoyed) | дрейф (плавный наезд) | FLOOR, BROKER |  | к#289 |
| 256 | 7:45.1 | Critics pointed out | L16-comex-board | средний директор читает Fortune | 0.7 | лист «FORTUNE · JULY 28, 1980»; на «Critics» маркер подсвечивает «WHO GUARDS WHOM AT THE COMMODITY EXCHANGE» | наезд → стоп → рывок на «Critics» | BANKER, TRADER | FORTUNE · JULY 28, 1980 · WHO GUARDS WHOM AT THE COMMODITY EXCHANGE | к#290 |
| 257 | 7:45.8 | that some exchange directors came from firms | L16-comex-board | средний директора за столом | 2.0 | на «firms» у одного под локтем папка «SHORT SILVER» | наезд → стоп → рывок на «firms» | BANKER, TRADER, CONGRESS | SHORT SILVER | к#290 |
| 258 | 7:47.8 | on the other side of the Hunts' bets. | T-split | шаблон сплит биржа / шорт | 2.0 | окно «EXCHANGE DIRECTORS» на «side»; окно «SHORT SILVER» на «bets» | дрейф (плавный наезд) | — | EXCHANGE DIRECTORS · SHORT SILVER | к#290–296 |
| 259 | 7:49.7 | And in March, Washington tightened credit for … | T-doc | шаблон указ о кредите | 3.0 | лист «FEDERAL RESERVE · MARCH 14, 1980»; на «tightened» штамп «CREDIT CONTROLS» | наезд → стоп → рывок на «tightened» | — | FEDERAL RESERVE · MARCH 14, 1980 · CREDIT CONTROLS | к#298 |
| 260 | 7:52.7 | The price started sliding. | L18-bache | крупно табло на стене Bache: график серебра (спуск с $50) | 1.8 | на «sliding» линия сползает от «$50» вниз | наезд → стоп → рывок на «sliding» | — | $50 | к#305 |
| 261 | 7:54.5 | And the Hunts' mountain had a weak spot: | L07-vault | общий гора слитков | 2.4 | на «weak» по стеллажу ползёт трещина | проезд (плавно) · →3D:vault/aisle | HERBERT |  | к#301 |
| 262 | 7:56.9 | it was built on borrowed money. | L07-vault | вставка подножие стеллажа | 1.6 | на «borrowed» под слитками — пачка расписок «BORROWED» | резкий наезд → стоп → рывок на «borrowed» · BUT-акцент · →3D:vault/crane | — | BORROWED | к#317 |

### Гл. 9. Silver Thursday — 7:58.5, 34 планов, 54.9 с, 37.2 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 263 | 7:58.5 | Here's how borrowing on silver works. | T-title | шаблон титр | 3.1 | засвет в белое → титр «9. SILVER THURSDAY»; под титром листок «MARCH 1980» | статично (стоп) | — | 9. SILVER THURSDAY · MARCH 1980 |  |
| 264 | 8:01.6 | You hand the bank silver as a pledge. | L18-bache | средний глава Bache: весы залог (слиток) на столе | 2.0 | слева «SILVER · PLEDGE» на «pledge» | наезд → стоп → рывок на «pledge» + удары ×1 | BACHE BOSS (mute) | SILVER · PLEDGE | к#313 |
| 265 | 8:03.7 | The bank hands you cash. | T-scale | шаблон весы залог (деньги) | 1.5 | справа «CASH» на «cash»; чаши уравниваются | наезд → стоп → рывок на «cash» + удары ×1 | — | CASH |  |
| 266 | 8:05.2 | If silver falls, | L15-comex-floor | вставка табло зала: график серебра (падение) | 1.1 | на «falls» линия падает | наезд → стоп → рывок на «falls» | — |  |  |
| 267 | 8:06.3 | the bank calls: | L18-bache | средний глава Bache с трубкой | 1.2 | на «calls» глава Bache набирает номер (лицо: annoyed) | наезд → стоп → рывок на «calls» | BACHE BOSS (mute) |  | к#312 |
| 268 | 8:07.6 | "Your pledge is worth less. | L18-bache | крупно весы залог (худеет) на столе Bache | 1.5 | на «less» слиток на чаше сжимается; табличка «WORTH LESS» | наезд → стоп → рывок на «less» + удары ×1 | BACHE BOSS (mute) | WORTH LESS |  |
| 269 | 8:09.1 | Send money." | L06-hunt-office | вставка звонящий телефон ночью | 0.6 | на «money» трубка подпрыгивает; табличка «SEND MONEY» | наезд → стоп → рывок на «money» | — | SEND MONEY |  |
| 270 | 8:09.7 | That call has a name: | L06-hunt-office | средний Херберт с трубкой ночью | 1.4 | на «name» Херберт бледнеет (лицо: worried) | наезд → стоп → рывок на «name» + удары ×1 | HERBERT |  |  |
| 271 | 8:11.1 | a margin call. | T-number | шаблон цифра | 1.2 | на «margin» впечатывается «MARGIN CALL» | наезд → стоп → рывок на «margin» | — | MARGIN CALL |  |
| 272 | 8:12.3 | March twenty-fifth. | L06-hunt-office | общий офис ночью: календарь | 1.5 | на «March» на гвоздь падает листок «MARCH 25, 1980» | наезд → стоп → рывок на «March» | HERBERT | MARCH 25, 1980 |  |
| 273 | 8:13.7 | Herbert tells the lenders: | L06-hunt-office | общий Херберт за столом ночью | 1.5 | на «lenders» Херберт кладёт трубку (лицо: sad) | наезд → стоп → рывок на «lenders» · →2.5D:hunt_office/push | HERBERT, BUNKER |  |  |
| 274 | 8:15.3 | there's no more money. | L06-hunt-office | вставка пустой ящик стола | 1.3 | на «money» ящик выдвигается пустой; штамп «$0» | наезд → стоп → рывок на «money» | — | $0 | к#314–315 |
| 275 | 8:16.6 | March twenty-sixth. | L06-hunt-office | общий офис утром: календарь | 1.7 | на «March» листок «MARCH 26, 1980» | наезд → стоп → рывок на «March» | BUNKER | MARCH 26, 1980 |  |
| 276 | 8:18.3 | Tiffany runs a full-page ad | L19-tiffany | общий витрина на Пятой авеню | 1.5 | на «Tiffany» подпись «FIFTH AVENUE · NEW YORK, 1980» | панорама вправо → стоп → рывок на «Tiffany» + удары ×1 | QUEUE | FIFTH AVENUE · NEW YORK, 1980 | к#211–213 |
| 277 | 8:19.8 | in the New York Times. | L06-hunt-office | средний Банкер раскрывает NYT | 1.3 | полоса «THE NEW YORK TIMES · MARCH 26, 1980»; на «Times» маркер подсвечивает «FULL-PAGE AD · TIFFANY & CO.» | наезд → стоп → рывок на «Times» + удары ×1 | BUNKER, HERBERT | THE NEW YORK TIMES · MARCH 26, 1980 · FULL-PAGE AD · TIFFANY & CO. | к#214 |
| 278 | 8:21.1 | One word in big letters: | L06-hunt-office | крупно газета NYT в руках Банкера (объявление) | 2.0 | полоса объявления; на «big» маркер подсвечивает «TIFFANY & CO.» | наезд → стоп → рывок на «big» + удары ×1 | BUNKER | TIFFANY & CO. | к#214 |
| 279 | 8:23.1 | "Unconscionable." | T-number | шаблон цифра | 1.1 | на «Unconscionable» впечатывается «UNCONSCIONABLE»; подпись «TIFFANY & CO. · NYT, 1980» | наезд → стоп → рывок на «Unconscionable» | — | UNCONSCIONABLE · TIFFANY & CO. · NYT, 1980 | к#214 |
| 280 | 8:24.2 | BUNKER: Is that… bad? | L06-hunt-office | средний Банкер с газетой и Херберт | 1.9 | Банкер держит газету вверх ногами (лицо: question) | медленный наезд | BUNKER, HERBERT |  |  |
| 281 | 8:26.1 | HERBERT: It's not a compliment. | L06-hunt-office | крупно Херберт, Банкер в кадре | 1.2 | на «compliment» Херберт снимает очки (лицо: stone) | наезд → стоп → рывок на «compliment» + удары ×1 | HERBERT, BUNKER |  |  |
| 282 | 8:27.4 | March twenty-seventh. | L18-bache | общий Bache: календарь на стене | 1.8 | на «March» листок «MARCH 27, 1980» | наезд → стоп → рывок на «March» | TRADER | MARCH 27, 1980 | к#303 |
| 283 | 8:29.2 | Silver Thursday. | T-number | шаблон цифра | 1.6 | на «Thursday» впечатывается «SILVER THURSDAY» | наезд → стоп → рывок на «Thursday» | — | SILVER THURSDAY | к#304 |
| 284 | 8:30.8 | The Hunts owe Bache | L18-bache | общий офис Bache, телетайп | 0.9 | на «owe» телетайп выбрасывает ленту «HUNT · MARGIN» | проезд → стоп → рывок на «owe» · →2.5D:bache/push | BACHE BOSS (mute), TRADER | HUNT · MARGIN | к#312 |
| 285 | 8:31.7 | about one hundred twenty-two million dollars | T-number | шаблон цифра | 2.3 | цифра досчитывает к «$122,000,000» на «million»; подпись «OWED TO BACHE · SEC» | наезд → стоп → рывок на «million» + удары ×1 | — | $122,000,000 · OWED TO BACHE · SEC | к#313 |
| 286 | 8:34.0 | they can't cover. | L18-bache | вставка телетайп | 1.6 | на «cover» на ленту падает штамп «CAN'T COVER» | наезд → стоп → рывок на «cover» | — | CAN'T COVER |  |
| 287 | 8:35.5 | Now Bache itself is in danger. | L18-bache | средний глава Bache | 2.0 | на «danger» лампы мигают (лицо: shock) | наезд → стоп → рывок на «danger» + удары ×1 | BACHE BOSS (mute) |  | к#329 |
| 288 | 8:37.5 | Trading in its own stock is halted. | L18-bache | вставка телетайп: лента | 2.0 | лента «BACHE GROUP INC.»; на «halted» штамп «TRADING HALTED» | наезд → стоп → рывок на «halted» + удары ×1 | — | BACHE GROUP INC. · TRADING HALTED | к#330 |
| 289 | 8:39.5 | In Paul Volcker's telling, | T-doc | шаблон мемуары Волкера | 1.5 | лист «PAUL VOLCKER · MEMOIRS»; на «telling» маркер подсвечивает «IN VOLCKER'S TELLING» | наезд → стоп → рывок на «telling» | — | PAUL VOLCKER · MEMOIRS · IN VOLCKER'S TELLING |  |
| 290 | 8:41.0 | Bache's boss called the head of the Federal … | T-split | шаблон сплит глава Bache / Волкер (телефон) | 2.9 | окно «BACHE» на «boss»; окно «FEDERAL RESERVE» на «Reserve» | наезд → стоп → рывок на «boss» + удары ×1 | BACHE BOSS (mute), VOLCKER (mute) | BACHE · FEDERAL RESERVE | к#331 |
| 291 | 8:43.9 | "Close the market!" | L18-bache | крупно глава Bache кричит в трубку | 1.2 | на «Close» табличка «CLOSE THE MARKET!» (лицо: shock) | наезд → стоп → рывок на «Close» | BACHE BOSS (mute) | CLOSE THE MARKET! |  |
| 292 | 8:45.1 | Silver falls from twenty-one dollars | L15-comex-floor | вставка табло зала: график серебра ($21.62 → $10.80) | 1.6 | на «falls» линия обрывается вниз; табличка «$21.62» | наезд → стоп → рывок на «falls» + удары ×1 | — | $21.62 | к#326–327 |
| 293 | 8:46.8 | to ten-eighty. | T-number | шаблон цифра от $21.62 | 1.9 | цифра падает к «$10.80» на «ten-eighty»; подпись «PER OUNCE · ONE DAY» | наезд → стоп → рывок на «ten-eighty» | — | $10.80 · PER OUNCE · ONE DAY | к#326 |
| 294 | 8:48.7 | In one day. | L15-comex-floor | вставка табло зала | 1.1 | на «day» табло «−50% · ONE DAY» мигает красным | наезд → стоп → рывок на «day» | — | −50% · ONE DAY | к#310 |
| 295 | 8:49.7 | Remember that trading floor from the beginning? | L15-comex-floor | общий зал COMEX — проезд с другой стороны | 2.7 | тот же зал, камера идёт обратно; на «beginning» вспышка-отсылка к хуку | проезд влево → стоп → рывок на «beginning» + удары ×1 · →3D:comex/crash_mirror | CLERK, FLOOR, BROKER |  | к#306–309 |
| 296 | 8:52.4 | This is that day. | L15-comex-floor | общий зал, паника | 1.0 | на «day» подпись «MARCH 27, 1980» | наезд → стоп → рывок на «day» · →3D:comex/crash | BROKER, FLOOR, CLERK | MARCH 27, 1980 | к#306–309 |

### Гл. 10. Pause — 8:53.4, 1 планов, 4.0 с, 15.1 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 297 | 8:53.4 | — (без голоса) | L15-comex-floor | общий пустой зал вечером | 4.0 | тикеты на полу, одна лампа; тишина | медленный отъезд · →3D:comex/empty_evening | — |  |  |

### Гл. 11. The Rescue — 8:57.4, 22 планов, 39.7 с, 33.2 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 298 | 8:57.4 | And now the strangest part. | T-title | шаблон титр | 3.3 | засвет в белое → титр «11. THE RESCUE»; под титром листок «MARCH 30, 1980» | статично (стоп) | — | 11. THE RESCUE · MARCH 30, 1980 | к#333 |
| 299 | 9:00.7 | If the Hunts went down, | L06-hunt-office | общий братья за столом | 1.4 | на «down» Банкер оседает в кресле (лицо: sad) | дрейф (плавный наезд) · →2.5D:hunt_office/push | BUNKER, HERBERT |  | к#340 |
| 300 | 9:02.0 | they could drag their brokers and banks down with … | L18-bache | общий офис Bache, лампы гаснут рядами | 2.6 | на «drag» лампы гаснут ряд за рядом; на «banks» табличка «CHAIN REACTION» | дрейф (плавный наезд) · →2.5D:bache/push | BACHE BOSS (mute), TRADER | CHAIN REACTION | к#334, 340 |
| 301 | 9:04.7 | So that weekend, at a bankers' convention in … | L20-boca | общий бальный зал во Флориде | 3.1 | на «Florida» подпись «BOCA RATON, FLORIDA · MARCH 30, 1980» | панорама вправо → стоп → рывок на «Florida» · →2.5D:boca/push | BANKER, CONGRESS, JURY | BOCA RATON, FLORIDA · MARCH 30, 1980 |  |
| 302 | 9:07.7 | thirteen banks made a deal. | T-number | шаблон цифра | 1.6 | на «thirteen» впечатывается «13 BANKS» | дрейф (плавный наезд) | — | 13 BANKS | к#334 |
| 303 | 9:09.4 | They lent the family's oil company | L20-boca | средний банкир и Банкер | 1.5 | на «oil» на стол ложится папка «PLACID OIL» | дрейф (плавный наезд) | BANKER, BUNKER | PLACID OIL | к#336 |
| 304 | 9:10.8 | one point one billion dollars. | T-number | шаблон цифра | 2.4 | цифра досчитывает к «$1,100,000,000» на «billion»; подпись «LOAN · 13 BANKS» | наезд → стоп → рывок на «billion» | — | $1,100,000,000 · LOAN · 13 BANKS | к#336 |
| 305 | 9:13.2 | On one condition: | L20-boca | крупно банкир | 1.2 | на «condition» банкир поднимает палец (лицо: smug) | дрейф (плавный наезд) | BANKER, BUNKER |  |  |
| 306 | 9:14.4 | no more silver speculation. | L20-boca | вставка договор займа на столе | 1.9 | лист «LOAN AGREEMENT»; на «speculation» маркер подсвечивает «NO SILVER SPECULATION» | дрейф (плавный наезд) | BANKER, BUNKER | LOAN AGREEMENT · NO SILVER SPECULATION | к#336 |
| 307 | 9:16.3 | BANKER: Sign here. | L20-boca | средний банкир и Банкер | 0.9 | банкир пододвигает договор (лицо: smile) | медленный наезд | BANKER, BUNKER |  |  |
| 308 | 9:17.2 | And here. | L20-boca | вставка договор и ручка | 1.0 | на «here» рука ставит вторую галочку «SIGN HERE ✓✓» | дрейф (плавный наезд) | — | SIGN HERE ✓✓ | к#337 |
| 309 | 9:18.2 | And promise no silver. | L20-boca | крупно банкир, Банкер в кадре | 1.7 | на «silver» банкир грозит пальцем (лицо: smug) | дрейф (плавный наезд) | BANKER, BUNKER |  |  |
| 310 | 9:19.9 | BUNKER: Not even a spoon? | L20-boca | крупно Банкер с ложкой, банкир в кадре | 1.7 | на «spoon» Банкер достаёт из кармана серебряную ложку (лицо: question) | наезд → стоп → рывок на «spoon» | BUNKER, BANKER |  |  |
| 311 | 9:21.7 | The head of the Fed, Paul Volcker, | L20-boca | общий Волкер у стола | 2.1 | на «Volcker» подпись «PAUL VOLCKER — FED CHAIRMAN» | дрейф (плавный наезд) · →2.5D:boca/push | VOLCKER (mute), BANKER, BUNKER | PAUL VOLCKER — FED CHAIRMAN | к#335 |
| 312 | 9:23.7 | was there while the deal was talked over. | L20-boca | средний Волкер смотрит на стол | 1.8 | на «deal» банкиры склоняются над договором | дрейф (плавный наезд) | VOLCKER (mute), BANKER, BUNKER |  |  |
| 313 | 9:25.6 | He later testified | L21-congress80 | общий Волкер — свидетель | 0.9 | на «testified» вспышка фотографа | наезд → стоп → рывок на «testified» · →2.5D:congress/push | VOLCKER (mute), CONGRESS |  |  |
| 314 | 9:26.5 | that he didn't start it or guide it. | L21-congress80 | вставка стенограмма на столе свидетеля | 2.0 | лист «TESTIMONY · APRIL 30, 1980»; на «start» маркер подсвечивает «DIDN'T START IT · DIDN'T GUIDE IT» | дрейф (плавный наезд) | VOLCKER (mute) | TESTIMONY · APRIL 30, 1980 · DIDN'T START IT · DIDN'T GUIDE IT |  |
| 315 | 9:28.5 | The story goes he showed up | L20-boca | общий Волкер в дверях | 1.4 | на «showed» Волкер входит в зал (лицо: stone) | дрейф (плавный наезд) · →2.5D:boca/push | VOLCKER (mute), BANKER, BUNKER |  | к#335 |
| 316 | 9:29.8 | with a shirt pulled over his pajamas. | L20-boca | крупно пижама под рубашкой | 2.5 | на «pajamas» из-под рубашки торчат полосатые штанины; табличка «AS THE STORY GOES» (лицо: stone) | наезд → стоп → рывок на «pajamas» | VOLCKER (mute) | AS THE STORY GOES |  |
| 317 | 9:32.3 | So the system the Hunts didn't trust… | L20-boca | общий банкиры за столом | 1.7 | на «trust» все банкиры оборачиваются к Банкеру | дрейф (плавный наезд) · →2.5D:boca/push | BANKER, BUNKER, CONGRESS, JURY |  | к#337–339 |
| 318 | 9:34.0 | ended up rescuing them. | L06-hunt-office | общий братья выдыхают | 2.3 | на «rescuing» оба опускаются в кресла (лицо: calm) | дрейф (плавный наезд) · →2.5D:hunt_office/push | BUNKER, HERBERT |  |  |
| 319 | 9:36.3 | To rescue itself. | L20-boca | общий банкиры поднимают бокалы | 0.8 | на «itself» звон бокалов | резкий наезд → стоп → рывок на «itself» · BUT-акцент · →2.5D:boca/push | BANKER, CONGRESS, JURY |  | к#340 |

### Гл. 12. The Fall — 9:37.1, 26 планов, 58.5 с, 26.6 пл/мин, карточек 3

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 320 | 9:37.1 | In Congress, Herbert said: | T-title | шаблон титр | 3.3 | засвет в белое → титр «12. THE FALL»; под титром листок «1980–1990» | статично (стоп) | — | 12. THE FALL · 1980–1990 |  |
| 321 | 9:40.4 | "At no time did I attempt | L21-congress80 | общий Херберт — свидетель | 1.3 | на «attempt» подпись «HERBERT HUNT — TESTIMONY, 1980» | дрейф (плавный наезд) · →2.5D:congress/push | HERBERT, CONGRESS | HERBERT HUNT — TESTIMONY, 1980 | к#6, 209 |
| 322 | 9:41.7 | to corner, squeeze or manipulate the silver market." | T-card | шаблон карточка | 3.3 | карточка «"At no time did I attempt to corner, squeeze or manipulate the silver market." — HERBERT HUNT» | дрейф (плавный наезд) | — | "At no time did I attempt to corner, squeeze or manipulate the silver market." — HERBERT HUNT |  |
| 323 | 9:45.0 | Asked how much he was worth, Bunker said: | L21-congress80 | общий Банкер — свидетель | 2.5 | на «worth» конгрессмен наклоняется к микрофону | наезд → стоп → рывок на «worth» · →2.5D:congress/push | BUNKER, CONGRESS |  | к#15 |
| 324 | 9:47.5 | "People who know how much they're worth aren't … | T-card | шаблон карточка | 3.3 | карточка «"People who know how much they're worth aren't usually worth that much." — BUNKER HUNT» | дрейф (плавный наезд) | — | "People who know how much they're worth aren't usually worth that much." — BUNKER HUNT |  |
| 325 | 9:50.8 | And he reportedly added: | L21-congress80 | крупно Банкер у микрофона | 1.5 | на «added» Банкер наклоняется к микрофону (лицо: smug) | наезд → стоп → рывок на «added» | BUNKER |  |  |
| 326 | 9:52.2 | "A billion dollars isn't what it used to be." | T-card | шаблон карточка | 2.3 | карточка «"A billion dollars isn't what it used to be." — BUNKER HUNT · REPORTEDLY» | дрейф (плавный наезд) | — | "A billion dollars isn't what it used to be." — BUNKER HUNT · REPORTEDLY |  |
| 327 | 9:54.5 | Then came the lawsuits. | L22-court88 | общий зал суда 1988 | 1.7 | на «lawsuits» судья раскрывает папку | дрейф (плавный наезд) | JUDGE, JURY, LAWYER |  | к#343 |
| 328 | 9:56.2 | 1988. | L22-court88 | общий зал суда: календарь | 1.1 | на «1988» на гвоздь падает листок «AUG 1988» | наезд → стоп → рывок на «1988» | JUDGE | AUG 1988 | к#342 |
| 329 | 9:57.3 | A Peruvian state metals company sued. | L22-court88 | средний юрист с иском | 2.4 | лист «MINPECO S.A. v. HUNT»; на «sued» штамп «LAWSUIT» | наезд → стоп → рывок на «sued» | LAWYER, JURY | MINPECO S.A. v. HUNT · LAWSUIT |  |
| 330 | 9:59.8 | A New York jury found the brothers liable | L22-court88 | средний присяжные | 1.9 | на «liable» присяжные кивают (лицо: stone) | дрейф (плавный наезд) | JURY |  |  |
| 331 | 10:01.7 | for conspiring to manipulate the silver market. | L22-court88 | вставка вердикт у судьи | 2.9 | лист «JURY VERDICT · AUG 20, 1988»; на «manipulate» штамп «LIABLE» | наезд → стоп → рывок на «manipulate» | JUDGE | JURY VERDICT · AUG 20, 1988 · LIABLE | к#343 |
| 332 | 10:04.6 | The bill about one hundred thirty-four million … | T-number | шаблон цифра | 3.4 | цифра досчитывает к «$134,000,000» на «million»; подпись «MINPECO VERDICT · 1988» | наезд → стоп → рывок на «million» | — | $134,000,000 · MINPECO VERDICT · 1988 |  |
| 333 | 10:08.1 | To be clear: this was a civil case. | T-doc | шаблон справка суда | 2.7 | лист «CIVIL CASE»; на «civil» штамп «CIVIL — NOT CRIMINAL» | дрейф (плавный наезд) | — | CIVIL CASE · CIVIL — NOT CRIMINAL |  |
| 334 | 10:10.8 | Nobody went to prison. | L22-court88 | вставка пустая скамья подсудимых | 1.4 | на «prison» табличка «NO PRISON» | наезд → стоп → рывок на «prison» | — | NO PRISON |  |
| 335 | 10:12.2 | A month later, Bunker and Herbert filed for … | L06-hunt-office | средний Банкер с заявлением о банкротстве | 3.4 | лист «U.S. BANKRUPTCY COURT · SEPT 1988»; на «bankruptcy» штамп «BANKRUPTCY» | наезд → стоп → рывок на «bankruptcy» | BUNKER | U.S. BANKRUPTCY COURT · SEPT 1988 · BANKRUPTCY | к#345 |
| 336 | 10:15.6 | Five hundred eighty racehorses | L23-auction | общий аукцион лошадей | 1.6 | на «racehorses» на табло «580 HORSES»; Банкер на трибуне (лицо: sad) | панорама вправо (плавно) | AUCTIONEER, BUNKER | 580 HORSES | к#347 |
| 337 | 10:17.2 | went under the hammer | L23-auction | крупно аукционист с молотком | 1.2 | на «hammer» молоток бьёт, табличка «SOLD!» | наезд → стоп → рывок на «hammer» | AUCTIONEER | SOLD! | к#347 |
| 338 | 10:18.4 | for almost forty-seven million dollars. | T-number | шаблон цифра | 2.5 | цифра досчитывает к «$46,900,000» на «million»; подпись «KEENELAND · 1988» | наезд → стоп → рывок на «million» | — | $46,900,000 · KEENELAND · 1988 |  |
| 339 | 10:20.9 | Then the ancient coins. | T-object | шаблон предмет: древние монеты | 1.6 | на «coins» монеты сыплются на сукно; табличка «SOTHEBY'S · 1990» | дрейф (плавный наезд) | — | SOTHEBY'S · 1990 | к#348–349 |
| 340 | 10:22.5 | And in 1989, regulators fined them | L06-hunt-office | средний братья читают решение CFTC | 2.9 | лист «CFTC · DEC 1989»; на «fined» штамп «FINED» | наезд → стоп → рывок на «fined» | BUNKER, HERBERT | CFTC · DEC 1989 · FINED | к#343–344 |
| 341 | 10:25.4 | and banned them from trading commodities. | L06-hunt-office | общий братья выносят коробки | 2.4 | на «banned» на дверь клеят табличку «BANNED FOR LIFE» (лицо: sad) | наезд → стоп → рывок на «banned» · →2.5D:hunt_office/push | BUNKER, HERBERT | BANNED FOR LIFE | к#344 |
| 342 | 10:27.8 | From more than five billion dollars… | T-chart | шаблон столбики (состояние $5B → $1B) | 1.4 | столбик «$5 BILLION+» стоит с первого кадра; на «billion» он оседает | дрейф (плавный наезд) | — | $5 BILLION+ | к#350 |
| 343 | 10:29.2 | to about a billion, or less. | T-number | шаблон цифра | 3.4 | цифра падает к «$1 BILLION» на «billion»; подпись «OR LESS · TIME, 1988» | наезд → стоп → рывок на «billion» | — | $1 BILLION · OR LESS · TIME, 1988 | к#350 |
| 344 | 10:32.6 | Which, to be fair, | L06-hunt-office | крупно Банкер пожимает плечами | 2.3 | на «fair» Банкер пожимает плечами (лицо: worried) | наезд → стоп → рывок на «fair» | BUNKER |  |  |
| 345 | 10:34.9 | is still a billion. | L06-hunt-office | средний Банкер улыбается | 0.8 | на «billion» табличка «STILL $1,000,000,000» (лицо: smug) | резкий наезд → стоп → рывок на «still» · BUT-акцент | BUNKER, HERBERT | STILL $1,000,000,000 | к#351 |

### Гл. 13. Today — 10:35.6, 23 планов, 38.1 с, 36.3 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 346 | 10:35.6 | For forty-five years, | T-title | шаблон титр | 2.7 | засвет в белое → титр «13. TODAY»; под титром листок «2025» | статично (стоп) | — | 13. TODAY · 2025 | к#354 |
| 347 | 10:38.3 | the Hunts' record held. | L14-moneyman | общий кабинет: экран на стене — график серебра 1980–2025 (плато) | 1.4 | на «record» табличка «$50 · 1980 RECORD» | наезд → стоп → рывок на «record» | — | $50 · 1980 RECORD | к#361 |
| 348 | 10:39.8 | Then, on October ninth, 2025, | T-year | шаблон календарь | 3.0 | на «October» на гвоздь падает листок «OCT 9, 2025» | дрейф (плавный наезд) | — | OCT 9, 2025 | к#360 |
| 349 | 10:42.7 | silver finally broke fifty dollars again. | T-phone | шаблон телефон график серебра (2025) | 2.3 | на «fifty» линия пробивает черту «$50 AGAIN» | наезд → стоп → рывок на «fifty» | — | $50 AGAIN | к#361 |
| 350 | 10:45.1 | In January 2026, | L14-moneyman | вставка календарь на доске | 1.7 | на «January» листок «JAN 29, 2026» | наезд → стоп → рывок на «January» | — | JAN 29, 2026 | к#361 |
| 351 | 10:46.8 | it hit about one hundred twenty-one. | T-number | шаблон цифра | 1.8 | цифра досчитывает к «$121» на «twenty»; подпись «PER OUNCE · RECORD, JAN 2026» | наезд → стоп → рывок на «twenty» | — | $121 · PER OUNCE · RECORD, JAN 2026 | к#361 |
| 352 | 10:48.6 | The very next day, | T-phone | шаблон телефон уведомление | 1.3 | на «day» уведомление «SILVER ▼» | наезд → стоп → рывок на «day» | — | SILVER ▼ | к#361 |
| 353 | 10:49.9 | it crashed by about thirty percent, | L14-moneyman | средний экран на стене: график серебра 2026 (обвал) | 1.9 | на «crashed» линия обрывается; табличка «≈ −30%» | наезд → стоп → рывок на «crashed» | — | ≈ −30% | к#361 |
| 354 | 10:51.8 | as traders were forced to sell. | T-phone | шаблон телефон MARGIN CALL | 2.1 | на «forced» уведомление «MARGIN CALL · SELL» | наезд → стоп → рывок на «forced» | — | MARGIN CALL · SELL | к#361 |
| 355 | 10:53.9 | Sound familiar? | L15-comex-floor | вставка табло 1980 | 1.0 | на «familiar» табло «MARCH 27, 1980» мигает красным | наезд → стоп → рывок на «familiar» | — | MARCH 27, 1980 | к#362–364 |
| 356 | 10:54.8 | And it's not only silver. | T-object | шаблон предмет: телефон с акциями | 1.6 | на «only» на экране вместо серебра — «GME» | наезд → стоп → рывок на «only» | — | GME | к#364 |
| 357 | 10:56.4 | In 2021, | L14-moneyman | общий кабинет: календарь на доске | 1.2 | на «2021» листок «JAN 28, 2021» | наезд → стоп → рывок на «2021» | — | JAN 28, 2021 | к#365 |
| 358 | 10:57.6 | during the GameStop craze, | L14-moneyman | средний экран на стене: график GME (взлёт) | 1.8 | на «GameStop» линия взлетает; табличка «GME ▲» | наезд → стоп → рывок на «GameStop» | — | GME ▲ | к#365–367 |
| 359 | 10:59.4 | some trading apps suddenly blocked buying. | T-phone | шаблон телефон кнопка BUY | 2.5 | на «blocked» кнопка «BUY» гаснет, штамп «BLOCKED» | наезд → стоп → рывок на «blocked» | — | BUY · BLOCKED | к#368–369 |
| 360 | 11:02.0 | Selling? | T-split | шаблон сплит BUY / SELL (2021) | 0.7 | окно «BUY ✗» с первого кадра; окно «SELL ✓» на «Selling» | наезд → стоп → рывок на «Selling» | — | BUY ✗ · SELL ✓ | к#369 |
| 361 | 11:02.7 | Go right ahead. | L14-moneyman | вставка телефон на столе: кнопка SELL | 0.9 | на «ahead» кнопка «SELL» горит зелёным | наезд → стоп → рывок на «ahead» | — | SELL | к#370 |
| 362 | 11:03.6 | Today? | L14-moneyman | общий кабинет: календарь на доске | 1.0 | на «Today» листок «NOV 2026» | наезд → стоп → рывок на «Today» | — | NOV 2026 |  |
| 363 | 11:04.6 | About forty. | T-number | шаблон цифра | 0.9 | на «forty» впечатывается «≈ $40»; подпись «PER OUNCE · NOV 2026» | наезд → стоп → рывок на «forty» | — | ≈ $40 · PER OUNCE · NOV 2026 |  |
| 364 | 11:05.6 | And here's the twist. | L14-moneyman | средний экран на стене: график серебра 1980 ↔ 2026 | 1.2 | на «twist» обе вершины подсвечиваются «1980 · 2026» | наезд → стоп → рывок на «twist» | — | 1980 · 2026 | к#371 |
| 365 | 11:06.8 | In today's money, the Hunts' peak | T-chart | шаблон столбики (1980 в сегодняшних деньгах) | 1.5 | на «money» столбик «1980 PEAK» вырастает к «$215+» | наезд → стоп → рывок на «money» | — | 1980 PEAK · $215+ |  |
| 366 | 11:08.2 | was over two hundred dollars an ounce. | T-number | шаблон цифра | 2.1 | на «two» впечатывается «$215+»; подпись «1980 PEAK IN TODAY'S MONEY» | наезд → стоп → рывок на «two» | — | $215+ · 1980 PEAK IN TODAY'S MONEY |  |
| 367 | 11:10.4 | So even that 2026 record… | L14-moneyman | вставка весы на столе ($121 / $215) | 2.0 | слева «2026 · $121», справа «1980 · $215+»; на «record» правая чаша падает | наезд → стоп → рывок на «record» | — | 2026 · $121 · 1980 · $215+ |  |
| 368 | 11:12.4 | wasn't even close. | T-chart | шаблон столбики ($121 / $215) | 1.3 | на «close» столбик «$215+» перерастает «$121» вдвое | резкий наезд → стоп → рывок на «close» · BUT-акцент | — | $215+ · $121 | к#372–382 |

### Гл. 14. Ending — 11:13.7, 15 планов, 23.3 с, 38.6 пл/мин, карточек 0

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |
|---|---|---|---|---|---|---|---|---|---|---|
| 369 | 11:13.7 | So what did the Hunts | T-title | шаблон титр | 2.0 | засвет в белое → титр «14. ENDING»; под титром листок «?» | статично (стоп) | — | 14. ENDING · ? | к#383 |
| 370 | 11:15.6 | really do? | 3D-spoon | 3D ложка под лампой (круг хука) | 1.0 | на «really» лампа вспыхивает над ложкой | наезд → стоп → рывок на «really» · →3D:spoon/finale | — |  |  |
| 371 | 11:16.7 | They asked a simple question: | L06-hunt-office | общий братья у стола | 1.9 | на «question» над столом знак «?» | наезд → стоп → рывок на «question» · →2.5D:hunt_office/push | BUNKER, HERBERT | ? | к#383–384 |
| 372 | 11:18.6 | if everyone is selling promises | L15-comex-floor | общий брокеры с бланками | 1.3 | на «promises» бланки летят над ямой «IOU» | наезд → стоп → рывок на «promises» | FLOOR, BROKER | IOU | к#373–377 |
| 373 | 11:19.8 | of silver… | T-scale | шаблон весы обещания / металл (финал) | 1.0 | на «silver» чаша обещаний проваливается «PROMISES»; слева «METAL» | наезд → стоп → рывок на «silver» | — | PROMISES · METAL | к#378 |
| 374 | 11:20.9 | is there enough real silver | L07-vault | общий хранилище пустеет | 1.2 | на «enough» стеллажи гаснут ряд за рядом | проезд → стоп → рывок на «enough» · →3D:vault/aisle | — |  | к#379–380 |
| 375 | 11:22.1 | behind them? | T-object | шаблон предмет: пустой стеллаж | 1.0 | на «behind» на пустой полке остаётся только пыль «?» | наезд → стоп → рывок на «behind» | — | ? | к#381 |
| 376 | 11:23.1 | The answer was no. | T-number | шаблон цифра | 1.3 | на «no» впечатывается «NO.» | наезд → стоп → рывок на «no» | — | NO. | к#382 |
| 377 | 11:24.4 | And when they got too close to proving it, | L17-ring | средний Банкер теснит соперника | 2.2 | на «close» соперник у канатов (лицо: smug) | наезд → стоп → рывок на «close» | BUNKER, TRADER |  | к#376–377 |
| 378 | 11:26.6 | the rules changed | L16-comex-board | вставка штамп по столу | 0.7 | на «changed» по столу бьёт штамп «NEW RULES» | наезд → стоп → рывок на «changed» | BRIMMER (mute), BANKER, TRADER | NEW RULES | к#379–381 |
| 379 | 11:27.3 | in the middle of the game. | L17-ring | крупно рефери свистит | 1.6 | на «game» рефери свистит (лицо: smug) | наезд → стоп → рывок на «game» | BUNKER, REFEREE, TRADER |  | к#382 |
| 380 | 11:28.9 | So were they greedy manipulators? | L21-congress80 | средний Банкер — свидетель | 2.6 | тишина; на «greedy» Банкер поднимает глаза (лицо: stone) | медленный наезд | BUNKER |  | к#383 |
| 381 | 11:31.4 | Or the guys who found the crack in the system? | L21-congress80 | средний Херберт — свидетель | 2.2 | на «crack» Херберт поднимает глаза (лицо: calm) | медленный наезд | HERBERT |  | к#384 |
| 382 | 11:33.6 | Tell me in the comments. | 3D-spoon | 3D ложка под лампой — отъезд | 1.4 | на «comments» ярлык «COMMENTS ↓» | медленный отъезд · →3D:spoon/finale | — | COMMENTS ↓ | к#385–386 |
| 383 | 11:35.0 | — (без голоса) | 3D-spoon | 3D ложка в луче, свет гаснет | 2.0 | одна ложка под лампой; свет гаснет | медленный наезд · →3D:spoon/finale | — |  | к#387 |

## BUT-акценты (для звука)

Акцент — на входе в план (наезд-удар со смазом, стинг в звуке); второй рывок внутри плана — на слове.

| # | вход (стинг) | глава | рывок внутри на слове | текст |
|---|---|---|---|---|
| 33 | 0:50.2 | 0 | family | But first where does a family like that even come from |
| 64 | 1:54.9 | 1 | two | the world gave them two reasons to believe their father |
| 94 | 2:50.5 | 2 | hold | Something you could hold |
| 124 | 3:45.1 | 3 | allow | We'll allow it |
| 162 | 4:49.6 | 4 | market | of the silver on the market |
| 191 | 5:38.2 | 5 | buying | Bunker kept buying |
| 208 | 6:20.7 | 6 | doing | But somebody else was doing the math too |
| 234 | 7:11.2 | 7 | change | the game had to change |
| 262 | 7:56.9 | 8 | borrowed | it was built on borrowed money |
| 319 | 9:36.3 | 11 | itself | To rescue itself |
| 345 | 10:34.9 | 12 | still | is still a billion |
| 368 | 11:12.4 | 13 | close | wasn't even close |

## Динамика аниматика

Замер `animatic/energy.py` по `animatic/out/animatic_nodebug.mp4` тем же детектором, что у конкурента (`competitor/dynamics.md`; энергия в его единицах:
1.0 = его среднее по ролику; нормы 25.65 склейки/мин, 28.24 события/мин, 8.92 %/с). У нас склейки — стыки планов из timing.json, события и камера — детектор.
Цели глав — **наша подача** (решение Рауана 25.11): доля от энергии его сопоставленной главы по нашей кривой эмоций; «как у него» — доля 1.1 (его форма).
В аниматике герои неподвижны (композиция на план): анимацию в кадре даст постановка; энергия здесь — монтаж, события на словах и камера.

| | L005 аниматик | конкурент | цель | |
|---|---|---|---|---|
| Энергия, весь ролик / вне зон | **1.18 / 1.23** | 1.0 | ≥ 1.1 | ✅ |
| Склеек/мин (у нас — стыки планов) | **32.8** | 25.6 | ≥ 28.2 | ✅ |
| Событий/мин (детектор) | **38.8** | 28.2 | ≥ 31.1 | ✅ |
| Хук 0:00–0:30: энергия / склейки / события | **1.64 / 38.0 / 64.0** | 1.04 / 26.0 / 32.0 | выше его | ✅ |
| Скользящая 30 с вне зон: минимум | 9:53.0: **0.81** | p10 0.683 | ≥ 0.683 в каждой секунде | ✅ |
| Рывков/мин · появлений/мин | 28.58 · 9.81 | 10.91 · 16.56 | ≥ 12.0 · ≥ 18.2 | ❌ |
| Планов с рывком · доля времени с движением камеры | 0.676 · 0.914 | 0.309 · 0.799 | ≥ 0.34 · ≥ 0.88 | ✅ |
| Планов, где камера стоит ≥ 1 с | 0.029 | 0.178 | ≤ 0.16 | ✅ |

| Гл. | наш трек | подача | его гл. | его энергия | цель (доля) | L005 | доля | | склейки/мин | события/мин | камера %/с | мин. скольз. |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0. Hook (0:00–1:05) | 0:00.0–0:54.1 | наша: хук выше его | 1 | 0.94 | ≥ 1.17 (×1.25) | **1.44** | ×1.53 | ✅ | 36.7 | 53.3 | 8.9 | 0.94 |
| 1. The Father (1:05–2:00) | 0:54.1–1:58.2 | наша: тепло (3D-пролёт, гэги) | 2 | 0.75 | ≥ 0.75 (×1.0) | **0.98** | ×1.3 | ✅ | 29.1 | 23.4 | 8.6 | 0.91 |
| 2. Two Blows (2:00–2:55) | 1:58.2–2:53.0 | как у него | 3 | 1.21 | ≥ 1.33 (×1.1) | **1.29** | ×1.07 | ❌ | 33.3 | 47.8 | 7.9 | 1.07 |
| 3. Why Silver (2:55–3:45) | 2:53.0–3:46.9 | наша: объяснение (проезд, гэг) | 4 | 0.98 | ≥ 0.98 (×1.0) | **1.04** | ×1.06 | ✅ | 33.3 | 26.7 | 7.9 | 0.93 |
| 4a. The Pile (3:45–4:35) | 3:46.9–4:18.7 | как у него | 5 | 1.1 | ≥ 1.21 (×1.1) | **1.19** | ×1.08 | ❌ | 30.0 | 43.1 | 7.7 | 1.03 |
| 4b. The Pile (3:45–4:35) | 4:18.7–4:51.8 | как у него | 6a | 1.68 | ≥ 1.85 (×1.1) | **1.56** | ×0.93 | ❌ | 40.0 | 60.0 | 8.8 | 1.34 |
| 5a. The Fever (4:35–5:30) | 4:51.8–5:24.6 | наша: пик лихорадки | 6b | 1.17 | ≥ 1.4 (×1.2) | **1.32** | ×1.13 | ❌ | 34.5 | 50.9 | 7.3 | 1.17 |
| 5b. The Fever (4:35–5:30) | 5:24.6–5:40.8 | наша: пик лихорадки | 7 | 0.97 | ≥ 1.16 (×1.2) | **1.59** | ×1.64 | ✅ | 33.8 | 60.0 | 11.8 | 1.23 |
| 6a. ПЕРЕДЫШКА — moneyman (5:30–6:00) | 5:40.8–6:20.0 | **зона вне порога** | — | — | — | 0.65 | — | — | — | — | — | — |
| 6b. ПЕРЕДЫШКА — moneyman (5:30–6:00) | 6:20.0–6:23.9 | наша: вход «But…» | 8 | 0.91 | ≥ 0.96 (×1.05) | **1.23** | ×1.35 | ✅ | 40.0 | 40.0 | 6.2 | 1.17 |
| 7. Wall Street in the Corner (6:00–6:55) | 6:23.9–7:13.6 | наша: нарастание | 8 | 0.91 | ≥ 0.96 (×1.05) | **0.97** | ×1.06 | ✅ | 31.2 | 27.6 | 6.3 | 0.89 |
| 8. Changing the Rules (6:55–7:45) | 7:13.6–7:59.7 | наша: нарастание | 9 | 0.95 | ≥ 1.09 (×1.15) | **1.15** | ×1.21 | ✅ | 36.5 | 32.6 | 7.7 | 1.06 |
| 9. Silver Thursday (7:45–8:45) | 7:59.7–8:53.6 | наша: главный пик | 10 | 1.04 | ≥ 1.35 (×1.3) | **1.54** | ×1.48 | ✅ | 36.7 | 57.8 | 10.3 | 1.17 |
| 10. ПАУЗА (8:45–8:50) | 8:53.6–8:58.4 | **зона вне порога** | — | — | — | 0.51 | — | — | — | — | — | — |
| 11. The Rescue (8:50–9:35) | 8:58.4–9:38.4 | наша: ирония | 11a | 0.76 | ≥ 0.76 (×1.0) | **1.12** | ×1.47 | ✅ | 33.0 | 33.0 | 8.0 | 0.86 |
| 12. The Fall (9:35–10:20) | 9:38.4–10:36.9 | наша: спад (долина) | 11b | 0.6 | ≥ 0.57 (×0.95) | **0.98** | ×1.63 | ✅ | 26.9 | 33.1 | 6.4 | 0.81 |
| 13. Today (10:20–10:55) | 10:36.9–11:15.0 | наша: его финальный монтаж | 12a | 0.83 | ≥ 1.04 (×1.25) | **1.33** | ×1.6 | ✅ | 36.3 | 47.4 | 7.9 | 1.08 |
| 14. Ending (10:55–11:20) | 11:15.0–11:28.9 | как у него (до вопроса) | 12b | 1.45 | ≥ 1.59 (×1.1) | **1.67** | ×1.15 | ✅ | 42.9 | 60.0 | 10.9 | 1.4 |
| 14q. финальный вопрос (зона) | 11:28.9–11:38.0 | **зона вне порога** | — | — | — | 0.70 | — | — | — | — | — | — |

## Проверка

- Слово события не нашлось в своём плане (встаёт в свободный слот): 0
- Планов > 6 с: нет
- Планов < 0.8 с: #5 0.73, #22 0.73, #42 0.73, #101 0.68, #109 0.77, #115 0.79, #124 0.78, #148 0.71, #150 0.72, #160 0.64, #164 0.66, #170 0.77, #224 0.79, #256 0.72, #269 0.63, #345 0.78, #360 0.72, #378 0.70
- Кадр по разметке (голова у верхней кромки, герой разрезан кромкой, мелкий): 0
- Два одинаковых плана подряд (локация + крупность): нет
- Реплики диалогов на плейтах: 29; без собеседника в кадре: нет (RADIO — приёмник, MEXICO OFFICIAL — одиночная реплика-сигнал)
- Контактные листы `animatic/out/sheet_ch0..14.jpg` (по два кадра на план: начало и слово события) просмотрены глазами, 2026-11-25. Исправлено по ним:
  пустые T-number на слове в начале плана (#51 «15 CHILDREN», #75 «JUNE 11, 1973», #90 «TRUST», #99 «Ag · SILVER», #243 «LIQUIDATION ONLY», #279 «UNCONSCIONABLE», #302 «13 BANKS» —
  цифра вставала через 0.35 с, теперь на слове); диалоги без собеседника в кадре (#43, #79, #148 — Банкер сидел вне кадра, #175 и #179 — бабушки не было, #281) — кадры
  перестроены, оба в кадре; герой вне кадра (#15 брокер у телефонов, #74 Каддафи, #123 ковбой, #208 и #378 Бриммер, #325/#380/#381 — голова срезана), весы (#215, #265, #373 —
  не та чаша/подпись), подписи карт за кромкой (#70, #130, #146), таблички графиков у верхней кромки (запас сверху), пакет 1974 и ложка «Not even a spoon?» — предметы
  в масштабе стола; счётчик унций #152 стоит на 20 000 000 (не считал от нуля); тёмная фигура помощника со спины (#226, #301) убрана.
- Эпоха: офис Хантов, зал COMEX, Bache, Tiffany — 1979–80; суд и аукцион — 1988; Техас 1930, Ливия 1961–73, гостиная 1971 (Никсон в ламповом ТВ); 2021–26 — только
  шаблоны (телефон, графики), без современных интерьеров. Людей на столах нет (сидящие — по сиденьям разметки, стоящие — по точкам пола).
- Остаётся для постановки: герои в аниматике неподвижны (композиция на план, рот — на своих словах); 3D-spoon — 2D-заглушка (сцена — этап 3D); дождь бумаг в зале,
  фонтан нефти, ящик со столовым серебром — 2D-заглушки аниматика.

## Sources

- `production/L005/script.md`, `production/L005/narration.txt`, `production/L005/out/lines_fish.json`, `production/L005/direction.md`, `production/L005/assets_needed.md`
- `production/L005/competitor/shot_for_shot.md`, `structure.md`, `dynamics.md`, `dynamics/targets.json`
- `raw/research/2026-11-25-l005-hunt-research.md`, `raw/research/2026-11-24-toples-delivery-study.md`
