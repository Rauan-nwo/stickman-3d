# L005 — монтажный лист звука (cue sheet)

Сгенерирован `node production/L005/sound/cues.mjs` из `animatic/timing.json`, `animatic/words.json`, `animatic/conf.js`, постановки героев `cues_manual.mjs` и добавок `cues_extra.mjs`. Не править руками.

Всего звуков: **1415**; по типам: camera 275, foley 333, transition 413, event 174, template 155, caption 27, title 38. Подложек (сегментов): 239.

## По главам (весь лист, до фильтра плотности)

| гл. | название | время | звуков | в минуту |
|---|---|---|---|---|
| 0 | Hook | 0:00.00–0:53.06 | 134 | 151.5 |
| 1 | The Father | 0:53.06–1:57.06 | 111 | 104.1 |
| 2 | Two Blows | 1:57.06–2:51.65 | 107 | 117.6 |
| 3 | Why Silver | 2:51.65–3:45.84 | 100 | 110.7 |
| 4 | The Pile | 3:45.84–4:50.72 | 148 | 136.9 |
| 5 | The Fever | 4:50.72–5:40.79 | 116 | 139.0 |
| 6 | Breather | 5:40.79–6:22.73 | 53 | 75.8 |
| 7 | Wall Street in the Corner | 6:22.73–7:12.29 | 90 | 109.0 |
| 8 | Changing the Rules | 7:12.29–7:58.50 | 97 | 126.0 |
| 9 | Silver Thursday | 7:58.50–8:53.40 | 139 | 151.9 |
| 10 | Pause | 8:53.40–8:57.38 | 4 | 60.4 |
| 11 | The Rescue | 8:57.38–9:37.10 | 66 | 99.7 |
| 12 | The Fall | 9:37.10–10:35.64 | 99 | 101.5 |
| 13 | Today | 10:35.64–11:13.70 | 97 | 152.9 |
| 14 | Ending | 11:13.70–11:37.02 | 54 | 138.9 |

## Подложки, главы 0

| планы | время | подложка | дБ |
|---|---|---|---|
| 1–1 | 0:00.00–0:00.94 | studio | 0 |
| 2–2 | 0:00.94–0:02.90 | studio | -6 |
| 3–5 | 0:02.90–0:06.07 | studio | 0 |
| 6–6 | 0:06.07–0:07.90 | studio | -6 |
| 7–8 | 0:07.90–0:11.97 | boardroom | 0 |
| 9–10 | 0:11.97–0:15.61 | exchange | 0 |
| 11–11 | 0:15.61–0:16.44 | street80 | 0 |
| 12–13 | 0:16.44–0:20.34 | exchange | 0 |
| 14–14 | 0:20.34–0:21.31 | exchange | -6 |
| 15–16 | 0:21.31–0:23.40 | exchange | 0 |
| 17–18 | 0:23.40–0:26.89 | boardroom | 0 |
| 19–19 | 0:26.89–0:28.07 | exchange | 0 |
| 20–20 | 0:28.07–0:30.07 | exchange | -6 |
| 21–24 | 0:30.07–0:34.52 | exchange | 0 |
| 25–25 | 0:34.52–0:36.56 | exchange | -10 |
| 26–26 | 0:36.56–0:38.27 | texas | 0 |
| 27–27 | 0:38.27–0:39.83 | oval | 0 |
| 28–28 | 0:39.83–0:42.69 | vault | 0 |
| 29–29 | 0:42.69–0:45.27 | smelter | 0 |
| 30–30 | 0:45.27–0:46.60 | boardroom | 0 |
| 31–31 | 0:46.60–0:47.78 | gym | 0 |
| 32–32 | 0:47.78–0:50.18 | diner | 0 |
| 33–33 | 0:50.18–0:53.06 | texas | 0 |

## Звуки, главы 0

| id | план | кадр | время | звук | точка | что в кадре | правило |
|---|---|---|---|---|---|---|---|
| c0001 | 1 | 22 | 0:00.74 | snap (-6) | apex | рывок на «buy» | camera |
| c0002 | 1 | 22 | 0:00.74 | lamp.on | onset | лампа вспыхивает | foley |
| c0003 | 2 | 28 | 0:00.94 | hit.soft | onset | склейка #1→#2: в шаблон T-map | transition |
| c0004 | 2 | 67 | 0:02.24 | snap.soft | apex | рывок на «world» | camera |
| c0005 | 3 | 87 | 0:02.90 | whoosh.zoomin | end | склейка #2→#3: наезд-удар | transition |
| c0006 | 3 | 87 | 0:02.90 | hit.punch | onset | склейка #2→#3: удар на склейке | transition |
| c0007 | 3 | 96 | 0:03.21 | snap (-6) | apex | рывок на «ring» | camera |
| c0008 | 3 | 96 | 0:03.21 | tag.pop | onset | бирка/плашка «✗ RING» | event |
| c0009 | 3 | 96 | 0:03.21 | marker.cross | onset | по нему бьёт красный крест «✗ RING» | foley |
| c0010 | 4 | 118 | 0:03.92 | whoosh.zoomin | end | склейка #3→#4: наезд-удар | transition |
| c0011 | 4 | 118 | 0:03.92 | hit.punch | onset | склейка #3→#4: удар на склейке | transition |
| c0012 | 4 | 128 | 0:04.28 | snap (-6) | apex | рывок на «coin» | camera |
| c0013 | 4 | 128 | 0:04.28 | tag.pop | onset | бирка/плашка «✗ COIN» | event |
| c0014 | 4 | 128 | 0:04.28 | marker.cross | onset | крест «✗ COIN» | foley |
| c0015 | 4 | 151 | 0:05.02 | coins.pour | onset | серебряная монета | foley ≈слот |
| c0016 | 5 | 160 | 0:05.33 | whoosh.zoomin | end | склейка #4→#5: наезд-удар | transition |
| c0017 | 5 | 160 | 0:05.33 | hit.punch | onset | склейка #4→#5: удар на склейке | transition |
| c0018 | 5 | 160 | 0:05.33 | tag.pop | onset | бирка/плашка «ALL OF IT» | event |
| c0019 | 5 | 160 | 0:05.33 | stack.drop (-2) | onset | монета разрастается в гору слитков до потолка «ALL OF IT» | foley |
| c0020 | 5 | 162 | 0:05.38 | coins.pour | onset | монета разрастается в гору слитков до потолка «ALL OF IT» | foley |
| c0021 | 5 | 163 | 0:05.43 | air.move (-3) | span 0.80 с | движение камеры: отъезд → стоп → рывок на «All» · →3D:spoon/hook | camera |
| c0022 | 5 | 168 | 0:05.58 | snap | apex | рывок на «All» | camera |
| c0023 | 6 | 182 | 0:06.07 | hit.soft | onset | склейка #5→#6: в шаблон T-scale | transition |
| c0024 | 6 | 183 | 0:06.09 | scale.drop | onset | на чашу падает «ALL THE SILVER» | template |
| c0025 | 6 | 187 | 0:06.24 | scale.creak (-4) | onset | весы качаются | template |
| c0026 | 6 | 188 | 0:06.27 | scale.drop | onset | правая чаша падает до упора | foley |
| c0027 | 6 | 216 | 0:07.19 | snap | apex | рывок на «right» | camera |
| c0028 | 7 | 238 | 0:07.94 | whoosh.cut (-3) | apex | склейка #6→#7: из вставки обратно в сцену | transition |
| c0029 | 7 | 241 | 0:08.02 | hit.event (-4) | onset | толчок камеры: подпись «BUNKER & HERBERT HUNT — BROTHERS FROM TEXAS» | event |
| c0030 | 7 | 241 | 0:08.02 | ui.slide (-3) | onset | подпись «BUNKER & HERBERT HUNT — BROTHERS FROM TEXAS» | caption |
| c0031 | 7 | 285 | 0:09.48 | snap (-6) | apex | рывок на «tried» | camera |
| c0032 | 7 | 285 | 0:09.48 | cloth.rustle (-10) | onset | Банкер ухмыляется | foley |
| c0033 | 8 | 309 | 0:10.30 | whoosh.cut (-8) | apex | склейка #7→#8: склейка внутри сцены | transition |
| c0034 | 8 | 331 | 0:11.05 | snap (-6) | apex | рывок на «1980» | camera |
| c0035 | 8 | 331 | 0:11.05 | cloth.rustle (-6) | onset | встаёт последний | foley |
| c0036 | 8 | 348 | 0:11.59 | tag.pop | onset | бирка/плашка «JAN 1980 → FEB 1980 → MAR 1980» | event |
| c0037 | 8 | 348 | 0:11.59 | page.turn | onset | листки «JAN 1980 → FEB 1980 → MAR 1980» срываются | foley ≈слот |
| c0038 | 9 | 360 | 0:12.00 | whoosh.cut | apex | склейка #8→#9: смена места | transition |
| c0039 | 9 | 382 | 0:12.73 | snap (-6) | apex | рывок на «winning» | camera |
| c0040 | 9 | 382 | 0:12.73 | tag.pop | onset | бирка/плашка «$50 · JAN 1980» | event |
| c0041 | 10 | 401 | 0:13.35 | hit.event (-4) | onset | толчок камеры: подпись «MARCH 27, 1980» | event |
| c0042 | 10 | 401 | 0:13.37 | type.run (-2) | span 0.35 с | подпись «MARCH 27, 1980» печатается | caption |
| c0043 | 10 | 402 | 0:13.39 | whoosh.cut (-8) | apex | склейка #9→#10: склейка внутри сцены | transition |
| c0044 | 10 | 404 | 0:13.45 | air.move (-3) | span 0.94 с | движение камеры: проезд вправо → стоп → рывок на «1980» · →3D:comex/hook | camera |
| c0045 | 10 | 435 | 0:14.51 | snap | apex | рывок на «1980» | camera |
| c0046 | 10 | 446 | 0:14.86 | paper.flap (-2) | onset | тикеты на полу, табло, толпа | foley ≈слот |
| c0047 | 11 | 469 | 0:15.64 | whoosh.cut | apex | склейка #10→#11: смена места | transition |
| c0048 | 11 | 474 | 0:15.81 | type.run (-2) | span 0.35 с | подпись «NEW YORK · 1980» печатается | caption |
| c0049 | 11 | 476 | 0:15.86 | snap (-6) | apex | рывок на «York» | camera |
| c0050 | 12 | 494 | 0:16.47 | whoosh.cut | apex | склейка #11→#12: смена места | transition |
| c0051 | 12 | 496 | 0:16.54 | air.move (-3) | span 0.80 с | движение камеры: проезд вправо → стоп → рывок на «floor» · →3D:comex/hook | camera |
| c0052 | 12 | 518 | 0:17.26 | snap (-6) | apex | рывок на «floor» | camera |
| c0053 | 12 | 518 | 0:17.26 | tag.pop | onset | бирка/плашка «SILVER» | event |
| c0054 | 13 | 540 | 0:17.99 | whoosh.cut (-8) | apex | склейка #12→#13: склейка внутри сцены | transition |
| c0055 | 13 | 542 | 0:18.07 | crowd.react (-6) | span 1.40 с | зал ахает | foley |
| c0056 | 13 | 567 | 0:18.89 | snap (-6) | apex | рывок на «falling» | camera |
| c0057 | 13 | 567 | 0:18.89 | tag.pop | onset | бирка/плашка «SILVER $21.62 ▼» | event |
| c0058 | 13 | 581 | 0:19.35 | tag.pop | onset | бирка/плашка «$10.80» | event |
| c0059 | 13 | 581 | 0:19.35 | cloth.rustle (-12) | onset | цифры перещёлкиваются «$10.80» | foley |
| c0060 | 13 | 581 | 0:19.35 | hit.reveal (-5) | onset | хук: цифры табло падают вдвое — тяжёлый удар | foley |
| c0061 | 13 | 585 | 0:19.50 | power.down (-8) | onset | спад после удара | foley |
| c0062 | 14 | 610 | 0:20.34 | hit.soft | onset | склейка #13→#14: в шаблон T-number | transition |
| c0063 | 14 | 611 | 0:20.36 | type.run (-4) | span 0.27 с | «−50%» впечатывается | template |
| c0064 | 14 | 619 | 0:20.64 | snap.soft (-6) | apex | рывок на «day» | camera |
| c0065 | 14 | 619 | 0:20.64 | type.run | span 0.60 с | впечатывается «−50%» | foley |
| c0066 | 14 | 619 | 0:20.64 | hit.number | onset | цифра встала: −50% | template |
| c0067 | 15 | 640 | 0:21.34 | whoosh.cut (-3) | apex | склейка #14→#15: из вставки обратно в сцену | transition |
| c0068 | 15 | 652 | 0:21.73 | snap (-6) | apex | рывок на «ringing» | camera |
| c0069 | 15 | 652 | 0:21.73 | phone.ring | span 1.20 с | трубки подпрыгивают | foley |
| c0070 | 16 | 671 | 0:22.37 | whoosh.cut (-8) | apex | склейка #15→#16: склейка внутри сцены | transition |
| c0071 | 16 | 684 | 0:22.80 | snap (-6) | apex | рывок на «running» | camera |
| c0072 | 16 | 684 | 0:22.80 | paper.flap (-2) | onset | бумаги взлетают над ямой | foley |
| c0073 | 17 | 703 | 0:23.43 | whoosh.cut | apex | склейка #16→#17: смена места | transition |
| c0074 | 17 | 714 | 0:23.80 | hit.event (-4) | onset | толчок камеры: подпись «THE HUNT BROTHERS» | event |
| c0075 | 17 | 714 | 0:23.82 | type.run (-2) | span 0.35 с | подпись «THE HUNT BROTHERS» печатается | caption |
| c0076 | 17 | 725 | 0:24.18 | snap | apex | рывок на «buyers» | camera |
| c0077 | 18 | 756 | 0:25.19 | whoosh.cut (-8) | apex | склейка #17→#18: склейка внутри сцены | transition |
| c0078 | 18 | 785 | 0:26.16 | snap (-6) | apex | рывок на «cash» | camera |
| c0079 | 18 | 785 | 0:26.16 | whoosh.small (-8) | onset | из бумажника выпадает моль | foley |
| c0080 | 19 | 807 | 0:26.91 | type.run (-2) | span 0.35 с | подпись «BY SOME ACCOUNTS» печатается | caption |
| c0081 | 19 | 808 | 0:26.92 | whoosh.cut | apex | склейка #18→#19: смена места | transition |
| c0082 | 19 | 836 | 0:27.87 | snap (-6) | apex | рывок на «losing» | camera |
| c0083 | 19 | 836 | 0:27.87 | flip.board | span 0.60 с | табло мигает красным | foley |
| c0084 | 19 | 838 | 0:27.92 | hit.red (-4) | onset | табло мигает красным | foley |
| c0085 | 20 | 842 | 0:28.07 | hit.soft | onset | склейка #19→#20: в шаблон T-number | transition |
| c0086 | 20 | 843 | 0:28.10 | type.run (-4) | span 0.57 с | «$1,000,000» впечатывается | template |
| c0087 | 20 | 860 | 0:28.67 | snap.soft (-6) | apex | рывок на «million» | camera |
| c0088 | 20 | 860 | 0:28.67 | hit.number | onset | цифра встала: $1,000,000 | template |
| c0089 | 20 | 868 | 0:28.92 | type.run (-8) | span 0.40 с | подпись «PER MINUTE · BY SOME ACCOUNTS» | template |
| c0090 | 21 | 903 | 0:30.10 | whoosh.cut (-3) | apex | склейка #20→#21: из вставки обратно в сцену | transition |
| c0091 | 21 | 917 | 0:30.57 | steps (-6) | span 1.00 с | брокер мечется (лицо: shock), клерк невозмутим | foley ≈слот |
| c0092 | 22 | 938 | 0:31.27 | glasses.tick | onset | клерк поправляет очки (лицо: stone) | foley |
| c0093 | 22 | 939 | 0:31.30 | whoosh.cut (-8) | apex | склейка #21→#22: склейка внутри сцены | transition |
| c0094 | 22 | 946 | 0:31.52 | snap | apex | рывок на «Broke» | camera |
| c0095 | 23 | 961 | 0:32.04 | whoosh.cut (-8) | apex | склейка #22→#23: склейка внутри сцены | transition |
| c0096 | 23 | 974 | 0:32.48 | cloth.rustle (-8) | onset | брокер разводит руки (лицо: shock) | foley |
| c0097 | 23 | 981 | 0:32.70 | cloth.rustle (-6) | onset | vis_audit: событие без звука — на «mountain» брокер разводит руки (лицо: shock) | foley |
| c0098 | 23 | 988 | 0:32.94 | snap | apex | рывок на «silver» | camera |
| c0099 | 24 | 1012 | 0:33.75 | whoosh.cut (-8) | apex | склейка #23→#24: склейка внутри сцены | transition |
| c0100 | 24 | 1026 | 0:34.22 | snap | apex | рывок на «problem» | camera |
| c0101 | 24 | 1029 | 0:34.31 | stamp | onset | клерк ставит печать (лицо: smug) | foley |
| c0102 | 25 | 1035 | 0:34.52 | riser.title | end | склейка #24→#25: засвет в белое | transition |
| c0103 | 25 | 1036 | 0:34.55 | sting.title | onset | название ролика встаёт | title |
| c0104 | 25 | 1069 | 0:35.64 | shimmer.sweep (-6) | span 0.82 с | блик по названию | title |
| c0105 | 26 | 1098 | 0:36.60 | whoosh.cut (-3) | apex | склейка #25→#26: из вставки обратно в сцену | transition |
| c0106 | 26 | 1131 | 0:37.69 | snap (-6) | apex | рывок на «oil» | camera |
| c0107 | 26 | 1131 | 0:37.69 | water.splash (-2) | onset | из вышки бьёт нефть | foley |
| c0108 | 27 | 1149 | 0:38.30 | whoosh.cut | apex | склейка #26→#27: смена места | transition |
| c0109 | 27 | 1163 | 0:38.77 | snap (-6) | apex | рывок на «trusting» | camera |
| c0110 | 27 | 1163 | 0:38.77 | cash | onset | на купюру падает штамп «NO TRUST» | foley |
| c0111 | 27 | 1166 | 0:38.87 | stamp | onset | штамп «NO TRUST» | event |
| c0112 | 28 | 1196 | 0:39.86 | whoosh.cut | apex | склейка #27→#28: смена места | transition |
| c0113 | 28 | 1198 | 0:39.92 | air.move (-3) | span 0.96 с | движение камеры: проезд → стоп → рывок на «million» · →3D:vault/aisle | camera |
| c0114 | 28 | 1230 | 0:41.01 | snap (-6) | apex | рывок на «million» | camera |
| c0115 | 28 | 1230 | 0:41.01 | tag.pop | onset | бирка/плашка «≈ 200,000,000 OZ» | event |
| c0116 | 28 | 1262 | 0:42.06 | hit.event (-4) | onset | толчок камеры: номер «2/5» | event |
| c0117 | 29 | 1282 | 0:42.72 | whoosh.cut | apex | склейка #28→#29: смена места | transition |
| c0118 | 29 | 1336 | 0:44.52 | snap (-6) | apex | рывок на «spoons» | camera |
| c0119 | 29 | 1336 | 0:44.52 | fry.sizzle (-4) | span 1.20 с | ложка летит в тигель | foley |
| c0120 | 29 | 1337 | 0:44.58 | flame.burst (-6) | onset | ложка летит в тигель | foley |
| c0121 | 30 | 1359 | 0:45.30 | whoosh.cut | apex | склейка #29→#30: смена места | transition |
| c0122 | 30 | 1392 | 0:46.41 | snap | apex | рывок на «rules» | camera |
| c0123 | 30 | 1396 | 0:46.55 | stamp | onset | штамп «NEW RULES» | event |
| c0124 | 31 | 1399 | 0:46.64 | whoosh.cut | apex | склейка #30→#31: смена места | transition |
| c0125 | 31 | 1417 | 0:47.23 | snap (-6) | apex | рывок на «game» | camera |
| c0126 | 31 | 1417 | 0:47.23 | cloth.rustle (-6) | onset | рефери встаёт между боксёрами | foley |
| c0127 | 32 | 1435 | 0:47.82 | whoosh.cut | apex | склейка #31→#32: смена места | transition |
| c0128 | 32 | 1480 | 0:49.33 | snap (-6) | apex | рывок на «saving» | camera |
| c0129 | 32 | 1480 | 0:49.33 | tag.pop | onset | бирка/плашка «$1.1 BILLION» | event |
| c0130 | 32 | 1480 | 0:49.33 | paper.handle | onset | банкир протягивает Банкеру чек «$1.1 BILLION» | foley |
| c0131 | 33 | 1505 | 0:50.18 | whoosh.zoomin | end | склейка #32→#33: наезд-удар | transition |
| c0132 | 33 | 1505 | 0:50.18 | hit.punch | onset | склейка #32→#33: удар на склейке | transition |
| c0133 | 33 | 1547 | 0:51.58 | snap (-6) | apex | рывок на «family» | camera |
| c0134 | 33 | 1547 | 0:51.58 | sand.pour (-6) | span 1.60 с | из пыли проступает фигура в шляпе | foley |
