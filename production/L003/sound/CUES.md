# L003 — монтажный лист звука (cue sheet)

Сгенерирован `node production/L003/sound/cues.mjs` из `animatic/timing.json`, `animatic/words.json`, `animatic/conf.js`, постановки героев `cues_manual.mjs` и добавок `cues_extra.mjs`. Не править руками.

Всего звуков: **1440**; по типам: camera 374, foley 525, caption 39, transition 257, template 190, event 32, title 23. Подложек (сегментов): 153.

## По главам (весь лист, до фильтра плотности)

| гл. | название | время | звуков | в минуту |
|---|---|---|---|---|
| 0 | Hook | 0:00.00–0:53.13 | 133 | 150.2 |
| 1 | Twelve Days | 0:53.13–2:14.65 | 195 | 143.5 |
| 2 | The Bets Only He Would Sign | 2:14.65–3:25.56 | 185 | 156.5 |
| 3 | Built Around One Man | 3:25.56–4:53.60 | 182 | 124.0 |
| 4 | The Accountant Takes the Wheel | 4:53.60–6:40.39 | 256 | 143.8 |
| 5 | Tuesday Happened | 6:40.39–7:38.38 | 126 | 130.4 |
| 6 | Who Can Replace a Founder? | 7:38.38–9:03.65 | 166 | 116.8 |
| 7 | The Man Who Wants Him Back | 9:03.65–10:14.50 | 136 | 115.2 |
| 8 | Finale | 10:14.50–10:42.49 | 61 | 130.7 |

## Подложки, главы 0

| планы | время | подложка | дБ |
|---|---|---|---|
| 1–1 | 0:00.00–0:01.43 | night_office | 0 |
| 2–2 | 0:01.43–0:04.29 | night_office | -6 |
| 3–6 | 0:04.29–0:11.92 | office_day | 0 |
| 7–8 | 0:11.92–0:16.37 | office_day | -6 |
| 9–9 | 0:16.37–0:17.65 | night_office | 0 |
| 10–11 | 0:17.65–0:20.84 | boardroom | 0 |
| 12–12 | 0:20.84–0:22.55 | trading | 0 |
| 13–16 | 0:22.55–0:32.80 | trading | -6 |
| 17–17 | 0:32.80–0:36.47 | office_day | 0 |
| 18–18 | 0:36.47–0:37.93 | office_day | -6 |
| 19–19 | 0:37.93–0:40.72 | trading | 0 |
| 20–20 | 0:40.72–0:44.14 | oval | 0 |
| 21–21 | 0:44.14–0:45.29 | oval | -6 |
| 22–22 | 0:45.29–0:46.69 | boardroom | 0 |
| 23–23 | 0:46.69–0:51.21 | night_office | 0 |
| 24–25 | 0:51.21–0:55.68 | night_office | -10 |

## Звуки, главы 0

| id | план | кадр | время | звук | точка | что в кадре | правило |
|---|---|---|---|---|---|---|---|
| c0001 | 1 | 3 | 0:00.10 | air.move (-3) | span 0.80 с | движение камеры: отъезд → стоп → рывок на «Jensen» | camera |
| c0002 | 1 | 11 | 0:00.36 | cloth.rustle (-6) | onset | Дженсен разводит руки над городом (кожанка) | foley |
| c0003 | 1 | 17 | 0:00.56 | snap (-6) | apex | рывок на «Jensen» | camera |
| c0004 | 1 | 17 | 0:00.56 | ui.slide (-3) | onset | подпись «JENSEN HUANG — NVIDIA CO-FOUNDER» | caption |
| c0005 | 2 | 43 | 0:01.43 | hit.soft | onset | склейка #1→#2: в шаблон T-number | transition |
| c0006 | 2 | 45 | 0:01.51 | hit.card (-4) | onset | «33 YEARS» выскакивает крупно | foley |
| c0007 | 2 | 46 | 0:01.54 | hit.number | onset | «1993 → 2026» встаёт (at .03 + countDur .08) | foley |
| c0008 | 2 | 62 | 0:02.06 | beat (-3) | onset | удар камеры на «years» | camera |
| c0009 | 2 | 100 | 0:03.33 | tag.pop (-2) | onset | «ONE COMPANY» выскакивает | foley |
| c0010 | 2 | 102 | 0:03.39 | snap.soft (-6) | apex | рывок на «company» | camera |
| c0011 | 3 | 130 | 0:04.33 | whoosh.cut (-3) | apex | склейка #2→#3: из вставки обратно в сцену | transition |
| c0012 | 3 | 132 | 0:04.39 | page.tear (-2) | onset | рука срывает листок «33» | foley |
| c0013 | 3 | 135 | 0:04.49 | paper.flap (-10) | onset | сорванные листки кувыркаются вниз | foley |
| c0014 | 3 | 139 | 0:04.63 | page.tear (-3) | onset | рука срывает листок «32» | foley |
| c0015 | 3 | 146 | 0:04.87 | page.tear (-4) | onset | рука срывает листок «31» | foley |
| c0016 | 3 | 161 | 0:05.35 | snap (-6) | apex | рывок на «broke» | camera |
| c0017 | 3 | 161 | 0:05.35 | photo.pat (+2) | onset | ладонь прихлопывает лист «30 DAYS LEFT» | foley |
| c0018 | 4 | 185 | 0:06.16 | whoosh.cut (-8) | apex | склейка #3→#4: склейка внутри сцены | transition |
| c0019 | 4 | 197 | 0:06.55 | box.tap (-4) | onset | Дженсен стучит пальцем по коробке | foley |
| c0020 | 4 | 197 | 0:06.55 | spray.stencil (-8) | onset | на коробке проступает трафарет «CUDA» | foley |
| c0021 | 4 | 201 | 0:06.70 | cloth.rustle (-10) | onset | финдиректор отворачивается спиной | foley |
| c0022 | 4 | 206 | 0:06.88 | string.pull (-8) | span 0.60 с | паук спускается с потолка на нитке | foley |
| c0023 | 4 | 209 | 0:06.98 | snap (-6) | apex | рывок на «nobody» | camera |
| c0024 | 4 | 210 | 0:07.02 | step (-10) | onset | инженер уходит от коробки | foley |
| c0025 | 4 | 218 | 0:07.28 | step (-10) | onset | инженер уходит от коробки | foley |
| c0026 | 4 | 226 | 0:07.55 | step (-10) | onset | инженер уходит от коробки | foley |
| c0027 | 5 | 237 | 0:07.92 | whoosh.cut (-8) | apex | склейка #4→#5: склейка внутри сцены | transition |
| c0028 | 5 | 238 | 0:07.93 | flip.board (-4) | span 0.73 с | счётчик щёлкает годы 1 → 10 | foley |
| c0029 | 5 | 260 | 0:08.66 | timer.click (-2) | onset | встало «10 YEARS» | foley |
| c0030 | 5 | 276 | 0:09.20 | beat (-3) | onset | удар камеры на «years» | camera |
| c0031 | 5 | 292 | 0:09.74 | hit.bloom | onset | коробка CUDA вспыхивает зелёными лучами | foley |
| c0032 | 5 | 292 | 0:09.74 | chip.glow (-6) | onset | лучи гудят | foley |
| c0033 | 5 | 293 | 0:09.78 | snap (-6) | apex | рывок на «right» | camera |
| c0034 | 6 | 314 | 0:10.46 | whoosh.cut (-8) | apex | склейка #5→#6: склейка внутри сцены | transition |
| c0035 | 6 | 327 | 0:10.89 | switch.click (-6) | onset | видеокарта включается | foley |
| c0036 | 6 | 327 | 0:10.89 | motor.hum (-4) | span 1.03 с | вентилятор раскручивается (разгон spin = 9u² + 3u) | foley |
| c0037 | 6 | 328 | 0:10.94 | snap (-6) | apex | рывок на «gaming-chip» | camera |
| c0038 | 6 | 333 | 0:11.09 | chip.glow (-6) | onset | огоньки бегут по плате | foley |
| c0039 | 6 | 352 | 0:11.74 | beat (-3) | onset | удар камеры на «maker» | camera |
| c0040 | 7 | 358 | 0:11.92 | hit.soft | onset | склейка #6→#7: в шаблон T-number | transition |
| c0041 | 7 | 359 | 0:11.95 | type.run (-4) | span 1.79 с | «$5 TRILLION» впечатывается | template |
| c0042 | 7 | 400 | 0:13.34 | beat (-3) | onset | удар камеры на «five» | camera |
| c0043 | 7 | 412 | 0:13.74 | snap.soft (-6) | apex | рывок на «trillion» | camera |
| c0044 | 7 | 412 | 0:13.74 | hit.number | onset | цифра встала: $5 TRILLION | template |
| c0045 | 7 | 428 | 0:14.26 | beat (-3) | onset | удар камеры на «dollars» | camera |
| c0046 | 8 | 452 | 0:15.06 | whoosh.cut (-8) | apex | склейка #7→#8: склейка внутри сцены | transition |
| c0047 | 8 | 452 | 0:15.08 | paper.place | onset | листок «NOV 12, 2026» падает | template |
| c0048 | 8 | 457 | 0:15.23 | page.turn | onset | на гвоздь падает листок «NOV 12, 2026» | foley |
| c0049 | 9 | 489 | 0:16.31 | cloth.slide (-4) | onset | Дженсен стягивает кожанку с плеч | foley |
| c0050 | 9 | 492 | 0:16.40 | whoosh.cut (-3) | apex | склейка #8→#9: из вставки обратно в сцену | transition |
| c0051 | 9 | 499 | 0:16.62 | snap | apex | рывок на «walked» | camera |
| c0052 | 9 | 503 | 0:16.77 | cloth.rustle (-2) | onset | кожанка падает на спинку кресла CEO | foley |
| c0053 | 9 | 515 | 0:17.17 | step (-8) | onset | Дженсен в футболке уходит к двери | foley |
| c0054 | 9 | 521 | 0:17.35 | step (-8) | onset | Дженсен в футболке уходит к двери | foley |
| c0055 | 9 | 526 | 0:17.52 | step (-8) | onset | Дженсен в футболке уходит к двери | foley |
| c0056 | 10 | 530 | 0:17.68 | whoosh.cut | apex | склейка #9→#10: смена места | transition |
| c0057 | 10 | 536 | 0:17.85 | finger.tap (-6) | onset | председательница прижимает лист ладонью | foley |
| c0058 | 10 | 542 | 0:18.07 | paper.slide (-2) | span 0.60 с | лист «RESIGNATION» скользит по столу к Дженсену | foley |
| c0059 | 10 | 547 | 0:18.23 | snap | apex | рывок на «resignation» | camera |
| c0060 | 11 | 574 | 0:19.13 | whoosh.cut (-8) | apex | склейка #10→#11: склейка внутри сцены | transition |
| c0061 | 11 | 574 | 0:19.15 | cloth.rustle (-12) | onset | Дженсен прижимает кожанку к груди | foley |
| c0062 | 11 | 603 | 0:20.10 | cloth.rustle (-10) | onset | рука председательницы тянется к кожанке | foley |
| c0063 | 11 | 609 | 0:20.31 | whoosh.whip | apex | вип-пан JENSEN → BOARD | camera |
| c0064 | 11 | 614 | 0:20.46 | cloth.slide (-2) | span 0.30 с | кожанку выдёргивают из рук Дженсена | foley |
| c0065 | 12 | 626 | 0:20.87 | whoosh.cut | apex | склейка #11→#12: смена места | transition |
| c0066 | 12 | 633 | 0:21.11 | snap (-6) | apex | рывок на «morning» | camera |
| c0067 | 12 | 633 | 0:21.11 | hit.red | onset | табло NVDA разом краснеет «▼ 14.0%» | foley |
| c0068 | 12 | 633 | 0:21.11 | ticker.jump (-6) | onset | цифры табло перескакивают | foley |
| c0069 | 12 | 649 | 0:21.63 | beat (-3) | onset | удар камеры на «Nvidia's» | camera |
| c0070 | 12 | 666 | 0:22.20 | cloth.rustle (-4) | onset | трейдер хватается за голову | foley |
| c0071 | 13 | 677 | 0:22.55 | hit.soft | onset | склейка #12→#13: в шаблон T-number | transition |
| c0072 | 13 | 678 | 0:22.59 | type.run (-4) | span 0.32 с | «−14%» впечатывается | template |
| c0073 | 13 | 687 | 0:22.91 | hit.number | onset | цифра встала: −14% | template |
| c0074 | 13 | 695 | 0:23.16 | type.run (-8) | span 0.40 с | подпись «IN ONE MORNING» | template |
| c0075 | 13 | 699 | 0:23.31 | snap.soft | apex | рывок на «percent» | camera |
| c0076 | 14 | 728 | 0:24.28 | map.route (-5) | span 0.32 с | линия графика: участок 1 | template |
| c0077 | 14 | 729 | 0:24.30 | type.run (-2) | span 0.35 с | подпись «SINCE LATE OCTOBER» печатается | caption |
| c0078 | 14 | 729 | 0:24.32 | whoosh.cut (-8) | apex | склейка #13→#14: склейка внутри сцены | transition |
| c0079 | 14 | 738 | 0:24.60 | map.route (-2) | span 0.60 с | линия графика: участок 2 | template |
| c0080 | 14 | 738 | 0:24.60 | hit.number (-3) | onset | линия ломается на ударном слове | template |
| c0081 | 14 | 770 | 0:25.66 | snap (-6) | apex | рывок на «trillion» | camera |
| c0082 | 14 | 770 | 0:25.66 | tag.pop (-3) | onset | флажок «−$1 TRILLION» на графике | template |
| c0083 | 14 | 785 | 0:26.16 | beat (-3) | onset | удар камеры на «dollars» | camera |
| c0084 | 14 | 803 | 0:26.78 | beat (-3) | onset | удар камеры на «gone» | camera |
| c0085 | 15 | 821 | 0:27.37 | hit.card | onset | склейка #14→#15: чёрная карточка | transition |
| c0086 | 15 | 824 | 0:27.47 | marker.write | span 0.43 с | карточка пишется маркером: «The reason? An affair.» | template |
| c0087 | 15 | 845 | 0:28.15 | marker.line | span 0.35 с | подчёркивание «affair» | template |
| c0088 | 16 | 875 | 0:29.15 | paper.place (-6) | onset | документ на столе | template |
| c0089 | 16 | 875 | 0:29.17 | whoosh.cut (-8) | apex | склейка #15→#16: склейка внутри сцены | transition |
| c0090 | 16 | 899 | 0:29.95 | marker.hl (-2) | span 0.38 с | маркер по строке 1 | template |
| c0091 | 16 | 918 | 0:30.61 | beat (-3) | onset | удар камеры на «suspects» | camera |
| c0092 | 16 | 943 | 0:31.43 | snap.soft | apex | рывок на «working» | camera |
| c0093 | 16 | 960 | 0:32.01 | snap.soft (-1) | apex | второй рывок на «China» | camera |
| c0094 | 16 | 963 | 0:32.11 | stamp | onset | штамп «AS REPORTED BY THE NYT» | event |
| c0095 | 17 | 985 | 0:32.83 | whoosh.cut (-3) | apex | склейка #16→#17: из вставки обратно в сцену | transition |
| c0096 | 17 | 1012 | 0:33.74 | cloth.rustle (-8) | onset | помощник показывает на пустое кресло | foley |
| c0097 | 17 | 1043 | 0:34.76 | whoosh.whip | apex | вип-пан AIDE → COLETTE | camera |
| c0098 | 17 | 1053 | 0:35.09 | cloth.slide (-6) | span 0.30 с | Колетт поднимает кожанку к вешалке | foley |
| c0099 | 17 | 1057 | 0:35.24 | ui.slide (-3) | onset | подпись «COLETTE KRESS — NVIDIA CFO» | caption |
| c0100 | 17 | 1065 | 0:35.51 | clip.snap (-8) | onset | кожанка повисает на крючке | foley |
| c0101 | 18 | 1094 | 0:36.47 | hit.soft | onset | склейка #17→#18: в шаблон T-year | transition |
| c0102 | 18 | 1099 | 0:36.63 | page.tear | onset | старый листок календаря срывается (tearAt = max(.05, слово − .38)) | foley |
| c0103 | 18 | 1104 | 0:36.81 | paper.flap (-10) | onset | листок улетает, кувыркаясь | foley |
| c0104 | 19 | 1139 | 0:37.96 | whoosh.cut (-3) | apex | склейка #18→#19: из вставки обратно в сцену | transition |
| c0105 | 19 | 1167 | 0:38.89 | snap (-6) | apex | рывок на «best» | camera |
| c0106 | 19 | 1167 | 0:38.89 | ticker.jump | onset | табло зеленеет «Q3 REV $115.8B» | foley |
| c0107 | 19 | 1198 | 0:39.95 | snap.soft (-7) | apex | второй рывок на «history» | camera |
| c0108 | 19 | 1200 | 0:40.01 | stamp (+2) | onset | штамп «RECORD» ложится под суммой | foley |
| c0109 | 20 | 1222 | 0:40.75 | whoosh.cut | apex | склейка #19→#20: смена места | transition |
| c0110 | 20 | 1253 | 0:41.76 | snap (-6) | apex | рывок на «President» | camera |
| c0111 | 20 | 1253 | 0:41.76 | ui.slide (-3) | onset | подпись «DONALD TRUMP — US PRESIDENT» | caption |
| c0112 | 20 | 1278 | 0:42.59 | beat (-3) | onset | удар камеры на «United» | camera |
| c0113 | 20 | 1299 | 0:43.29 | beat (-3) | onset | удар камеры на «asked» | camera |
| c0114 | 20 | 1318 | 0:43.94 | snap.soft (-7) | apex | второй рывок на «board» | camera |
| c0115 | 20 | 1318 | 0:43.94 | ui.click | onset | большой палец жмёт «POST» | foley |
| c0116 | 20 | 1319 | 0:43.97 | msg.send (-2) | onset | пост отправлен — кнопка зеленеет «POSTED» | foley |
| c0117 | 21 | 1324 | 0:44.14 | hit.soft | onset | склейка #20→#21: в шаблон T-phone | transition |
| c0118 | 21 | 1341 | 0:44.71 | phone.buzz (-8) | onset | телефон вибрирует от уведомления | foley |
| c0119 | 21 | 1343 | 0:44.76 | snap (-6) | apex | рывок на «back» | camera |
| c0120 | 21 | 1343 | 0:44.76 | notify | onset | выпадает уведомление «"…REHIRES JENSEN HUANG." — NOV 23» | foley |
| c0121 | 22 | 1360 | 0:45.33 | whoosh.cut (-3) | apex | склейка #21→#22: из вставки обратно в сцену | transition |
| c0122 | 22 | 1376 | 0:45.87 | snap (-6) | apex | рывок на «no» | camera |
| c0123 | 22 | 1376 | 0:45.87 | gavel | onset | молоток бьёт по столу | foley |
| c0124 | 22 | 1381 | 0:46.02 | paper.place (-4) | onset | лист «NO» шлёпается на телефон | foley |
| c0125 | 23 | 1402 | 0:46.73 | whoosh.cut | apex | склейка #22→#23: смена места | transition |
| c0126 | 23 | 1404 | 0:46.79 | air.move (-3) | span 2.65 с | движение камеры: отъезд → стоп → рывок на «one» + удары ×2 | camera |
| c0127 | 23 | 1431 | 0:47.69 | beat (-3) | onset | удар камеры на «valuable» | camera |
| c0128 | 23 | 1468 | 0:48.95 | beat (-3) | onset | удар камеры на «Earth» | camera |
| c0129 | 23 | 1493 | 0:49.75 | snap (-6) | apex | рывок на «one» | camera |
| c0130 | 23 | 1493 | 0:49.75 | cloth.slide (-6) | span 1.20 с | кожанка медленно сползает со спинки кресла | foley |
| c0131 | 24 | 1536 | 0:51.21 | riser.title | end | склейка #23→#24: засвет в белое | transition |
| c0132 | 24 | 1537 | 0:51.24 | sting.title | onset | название ролика встаёт | title |
| c0133 | 24 | 1568 | 0:52.27 | shimmer.sweep (-6) | span 0.77 с | блик по названию | title |
