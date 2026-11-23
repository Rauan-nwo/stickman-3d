# L002 — монтажный лист звука (cue sheet)

Сгенерирован `node production/L002/sound/cues.mjs` из `animatic/timing.json`, `animatic/words.json`, `animatic/conf.js`, постановки героев `cues_manual.mjs` и добавок `cues_extra.mjs`. Не править руками.

Всего звуков: **1733**; по типам: foley 705, caption 27, camera 415, transition 355, template 188, event 23, title 20. Подложек (сегментов): 193.

## По главам (весь лист, до фильтра плотности)

| гл. | название | время | звуков | в минуту |
|---|---|---|---|---|
| 0 | The Bell | 0:00.00–0:43.98 | 82 | 111.9 |
| 1 | The Office | 0:43.98–1:05.05 | 51 | 145.3 |
| 2 | Two Exits | 1:05.05–4:24.32 | 359 | 108.1 |
| 3 | Evil | 4:24.32–6:27.48 | 211 | 102.8 |
| 4 | The Ghost Investor | 6:27.48–7:55.68 | 179 | 121.8 |
| 5 | The Machine in Memphis | 7:55.68–10:52.80 | 323 | 109.4 |
| 6 | The Deal | 10:52.80–13:18.51 | 240 | 98.8 |
| 7 | Who Really Wins | 13:18.51–15:44.54 | 248 | 101.9 |
| 8 | The Office | 15:44.54–15:57.84 | 40 | 180.5 |

## Подложки, главы 0

| планы | время | подложка | дБ |
|---|---|---|---|
| 1–3 | 0:00.00–0:05.96 | exchange | 0 |
| 4–4 | 0:05.96–0:08.92 | starbase | 0 |
| 5–6 | 0:08.92–0:12.32 | trading | 0 |
| 7–9 | 0:12.32–0:25.03 | trading | -6 |
| 10–12 | 0:25.03–0:33.09 | starbase | 0 |
| 13–13 | 0:33.09–0:37.69 | starbase | -6 |
| 14–14 | 0:37.69–0:39.78 | datacenter | 0 |
| 15–15 | 0:39.78–0:41.59 | datacenter | -6 |
| 16–16 | 0:41.59–0:43.98 | datacenter | -10 |

## Звуки, главы 0

| id | план | кадр | время | звук | точка | что в кадре | правило |
|---|---|---|---|---|---|---|---|
| c0001 | 1 | 0 | 0:00.00 | confetti.fall (-8) | span 2.18 с | конфетти падают | foley |
| c0002 | 1 | 3 | 0:00.10 | bell.strike (+6) | onset | молоток бьёт в колокол (под «Thursday» приглушён, звон раскрывается в паузах фразы) | foley |
| c0003 | 1 | 4 | 0:00.12 | type.run (-2) | span 0.35 с | подпись «NEW YORK · NOV 19, 2026» печатается | caption |
| c0004 | 1 | 13 | 0:00.42 | shutter (-3) | onset | вспышка фотографа 1 | foley |
| c0005 | 1 | 17 | 0:00.57 | crowd.cheer (-4) | span 1.61 с | зал биржи ликует после удара, Даниэла хлопает (волной в паузе после «Thursday») | foley |
| c0006 | 1 | 23 | 0:00.78 | shutter (-5) | onset | вспышка фотографа 4 | foley |
| c0007 | 1 | 32 | 0:01.06 | snap | apex | рывок на «record-breaking» | camera |
| c0008 | 1 | 35 | 0:01.15 | shutter (-5) | onset | вспышка фотографа 2 | foley |
| c0009 | 1 | 47 | 0:01.55 | shutter (-3) | onset | вспышка фотографа 5 | foley |
| c0010 | 1 | 57 | 0:01.90 | shutter (-3) | onset | вспышка фотографа 3 | foley |
| c0011 | 1 | 61 | 0:02.05 | shutter (-5) | onset | вспышка фотографа 6 | foley |
| c0012 | 2 | 66 | 0:02.21 | whoosh.cut (-8) | apex | склейка #1→#2: склейка внутри сцены | transition |
| c0013 | 2 | 86 | 0:02.86 | snap (-6) | apex | рывок на «bell» | camera |
| c0014 | 2 | 86 | 0:02.86 | bell.strike (+5) | onset | второй удар молотком в колокол (звон раскрывается после «New York») | foley |
| c0015 | 2 | 87 | 0:02.91 | whoosh.air (-4) | onset | волна звука сдувает конфетти к камере | foley |
| c0016 | 2 | 87 | 0:02.91 | confetti.fall (-4) | span 1.11 с | конфетти летят к камере | foley |
| c0017 | 2 | 110 | 0:03.66 | crowd.cheer (+4) | span 0.50 с | зал ликует в паузе после фразы | foley |
| c0018 | 3 | 121 | 0:04.02 | confetti.fall (-8) | span 1.94 с | дождь конфетти | foley |
| c0019 | 3 | 121 | 0:04.02 | applause (-12) | span 1.94 с | Дарио и Даниэла аплодируют | foley |
| c0020 | 3 | 122 | 0:04.05 | whoosh.cut (-8) | apex | склейка #2→#3: склейка внутри сцены | transition |
| c0021 | 3 | 122 | 0:04.07 | paper.flap (-6) | onset | листок кувыркается в конфетти | foley |
| c0022 | 3 | 134 | 0:04.48 | paper.handle (-4) | onset | Даниэла ловит листок двумя руками (tc = max(.3, tm − .12)) | foley |
| c0023 | 3 | 138 | 0:04.60 | page.turn | onset | счёт переворачивается: INVOICE $1,250,000,000 / MONTH | foley |
| c0024 | 3 | 154 | 0:05.12 | snap | apex | рывок на «headed» | camera |
| c0025 | 4 | 180 | 0:05.99 | whoosh.cut | apex | склейка #3→#4: смена места | transition |
| c0026 | 4 | 232 | 0:07.72 | snap (-6) | apex | рывок на «evil» | camera |
| c0027 | 4 | 232 | 0:07.72 | hit.red | onset | экран телефона вспыхивает красным «EVIL» | foley |
| c0028 | 4 | 232 | 0:07.72 | phone.buzz (-6) | onset | телефон вибрирует | foley |
| c0029 | 5 | 268 | 0:08.94 | cloth.rustle (-10) | onset | трейдер 1 показывает вверх (pt с .02) | foley |
| c0030 | 5 | 269 | 0:08.95 | whoosh.cut | apex | склейка #4→#5: смена места | transition |
| c0031 | 5 | 280 | 0:09.34 | snap (-6) | apex | рывок на «go» | camera |
| c0032 | 5 | 280 | 0:09.34 | ticker.jump | onset | лента прыгает: ANT $83.00 → $111.50 | foley |
| c0033 | 5 | 282 | 0:09.39 | cloth.rustle (-4) | onset | трейдер 2 вскидывает руки (hu с tg за .32) | foley |
| c0034 | 6 | 314 | 0:10.45 | whoosh.cut (-8) | apex | склейка #5→#6: склейка внутри сцены | transition |
| c0035 | 6 | 314 | 0:10.47 | chair.creak (-8) | onset | трейдер 2 оборачивается на стуле | foley |
| c0036 | 6 | 342 | 0:11.40 | whoosh.whip | apex | вип-пан TRADER 2 → TRADER | camera |
| c0037 | 6 | 342 | 0:11.41 | screens.on | onset | все мониторы зала разом становятся зелёными | foley |
| c0038 | 7 | 370 | 0:12.32 | hit.soft | onset | склейка #6→#7: в шаблон T-doc | transition |
| c0039 | 7 | 370 | 0:12.34 | paper.place (-6) | onset | документ на столе | template |
| c0040 | 7 | 415 | 0:13.84 | snap.soft (-6) | apex | рывок на «Claude» | camera |
| c0041 | 7 | 415 | 0:13.84 | type.run | span 0.50 с | пишется «MAKER OF CLAUDE» | event |
| c0042 | 8 | 438 | 0:14.61 | ticker.run | span 0.83 с | счётчик $0 → $81 BILLION | template |
| c0043 | 8 | 438 | 0:14.61 | whoosh.cut (-8) | apex | склейка #7→#8: склейка внутри сцены | transition |
| c0044 | 8 | 463 | 0:15.44 | hit.number | onset | цифра встала: $81 BILLION | template |
| c0045 | 8 | 509 | 0:16.96 | snap.soft | apex | рывок на «record» | camera |
| c0046 | 8 | 512 | 0:17.06 | stamp | onset | штамп «RECORD IPO» | event |
| c0047 | 9 | 563 | 0:18.77 | paper.place (-6) | onset | документ на столе | template |
| c0048 | 9 | 563 | 0:18.78 | whoosh.cut (-8) | apex | склейка #8→#9: склейка внутри сцены | transition |
| c0049 | 9 | 573 | 0:19.10 | marker.hl (-2) | span 1.40 с | маркер ведущего ведёт подсветку «up to $120.5 billion» | foley |
| c0050 | 9 | 630 | 0:20.99 | snap.soft (-6) | apex | рывок на «hundred» | camera |
| c0051 | 9 | 630 | 0:20.99 | whoosh.cut (-6) | apex | камера ныряет в цифру | foley |
| c0052 | 9 | 725 | 0:24.17 | snap.soft (-7) | apex | второй рывок на «Musk» | camera |
| c0053 | 9 | 725 | 0:24.17 | marker.hl (-6) | span 0.35 с | строка PAYEE: SPACEX подсвечивается | foley |
| c0054 | 10 | 752 | 0:25.06 | whoosh.cut (-3) | apex | склейка #9→#10: из вставки обратно в сцену | transition |
| c0055 | 10 | 754 | 0:25.13 | ui.slide (-3) | onset | подпись «Elon Musk — SpaceX, xAI» | caption |
| c0056 | 10 | 758 | 0:25.25 | ticker.jump | onset | тикер на телефоне прыгает «+34%» | foley |
| c0057 | 10 | 796 | 0:26.53 | whoosh.whip | apex | вип-пан MUSK → AIDE | camera |
| c0058 | 10 | 872 | 0:29.08 | hit.red (-3) | onset | на планшете пост с красным словом «evil» | foley |
| c0059 | 11 | 895 | 0:29.84 | whoosh.cut (-8) | apex | склейка #10→#11: склейка внутри сцены | transition |
| c0060 | 11 | 902 | 0:30.06 | snap (-6) | apex | рывок на «February» | camera |
| c0061 | 11 | 902 | 0:30.06 | cloth.rustle (-4) | onset | Маск пожимает плечом | foley |
| c0062 | 12 | 940 | 0:31.34 | whoosh.cut (-8) | apex | склейка #11→#12: склейка внутри сцены | transition |
| c0063 | 12 | 963 | 0:32.11 | whoosh.whip | apex | вип-пан AIDE → MUSK | camera |
| c0064 | 12 | 975 | 0:32.52 | notify | onset | уведомление «PAYMENT RECEIVED» | foley |
| c0065 | 12 | 975 | 0:32.52 | phone.buzz (-6) | onset | телефон вибрирует | foley |
| c0066 | 13 | 993 | 0:33.09 | hit.soft | onset | склейка #12→#13: в шаблон T-xpost | transition |
| c0067 | 13 | 997 | 0:33.24 | typing.post | span 3.19 с | пост печатается сам | template |
| c0068 | 13 | 1108 | 0:36.93 | snap.soft (-6) | apex | рывок на «evil» | camera |
| c0069 | 13 | 1108 | 0:36.93 | hit.red | onset | последняя строка «This is misanthropic and evil. Fix it.» загорается красным | foley |
| c0070 | 14 | 1132 | 0:37.72 | whoosh.air | apex | склейка #13→#14: в 3D | transition |
| c0071 | 14 | 1134 | 0:37.79 | air.move (-3) | span 0.80 с | движение камеры: проезд → стоп → рывок на «rent» | camera |
| c0072 | 14 | 1134 | 0:37.79 | rack.hum (-8) | span 1.95 с | гул стоек вдоль прохода | foley |
| c0073 | 14 | 1151 | 0:38.37 | snap (-6) | apex | рывок на «rent» | camera |
| c0074 | 14 | 1152 | 0:38.39 | tag.flip | onset | табличка на ближней стойке начинает поворот (BAY 4 → LEASED) | foley |
| c0075 | 14 | 1160 | 0:38.67 | box.tap (-12) | onset | табличка встала стороной LEASED | foley |
| c0076 | 15 | 1194 | 0:39.78 | hit.card | onset | склейка #14→#15: чёрная карточка | transition |
| c0077 | 15 | 1200 | 0:39.98 | marker.write | span 0.88 с | карточка пишется маркером: «From "evil" to "tenant" in nine months.» | template |
| c0078 | 15 | 1233 | 0:41.12 | marker.line | span 0.35 с | подчёркивание «months» | template |
| c0079 | 16 | 1248 | 0:41.59 | riser.title | end | склейка #15→#16: засвет в белое | transition |
| c0080 | 16 | 1248 | 0:41.62 | sting.title | onset | название ролика встаёт | title |
| c0081 | 16 | 1287 | 0:42.90 | shimmer.sweep (-6) | span 0.90 с | блик по названию | title |
| c0082 | 16 | 1287 | 0:42.90 | stamp (+2) | onset | красная печать «EVIL» ложится на название | foley |
