---
type: analysis
status: evergreen
tags: [l004, competitor, shot-for-shot, staging]
created: 2026-11-24
updated: 2026-11-24
sources: [DODTTHzUp1U/video.mp4, video.en.vtt, video.en-orig.vtt]
---

# L004 — конкурент план за планом: Logically Answered, «Intel's $100 Billion Bet Goes Horribly Wrong…What Happened?»

Ролик 14:32, 854×480, **25 к/с**, 21 802 кадра. Сделано 2026-11-24 тем же способом, что для L003
(`production/L003/competitor/shot_for_shot.md`). Транскрипт и главы — `transcript.md`, `structure.md`; динамика — `dynamics.md`.

## Как делали

- **Стиль ролика другой, чем в L001/L003.** Это не анимация, а нарезка стока, архивных эфиров и скриншотов статей, склеенная
  **наплывами**. ffmpeg `scene>0.3` нашёл всего 109 склеек (7,5/мин): наплыв он не видит.
- **Склейки (три детектора + глаза).**
  1. Жёсткие. Кандидаты ffmpeg + скачки `diff` из `analyze.py`, фильтр по корреляции миниатюр за 1–2 кадра до и после
     (< 0.55), как в L003. Получилось 115.
  2. Наплывы. Кадр — линейная смесь кадров i−k и i+k (k = 3…16), концы разные, смесь объясняет кадр лучше любого конца.
     Автоматически нашлось 53. По листам длинных планов глаза нашли ещё ~40 пропусков. Для них сделана полоска из 5 кадров
     на каждого из 81 кандидата со слабым порогом и частые раскадровки по 0,25 с. Подтверждено и добавлено 37.
  3. Уходы в чёрное — 9.
  4. Убрано 10 ложных склеек: кадры моушн-анимации логотипа intel (#205), ложный наплыв внутри плана с пластиной,
     дубли одного наплыва, анимация перехода в заставку.
  5. Карточка графика, въезжающая поверх того же фона (#99, #204), по правилу L003 считается **событием**, а не склейкой.

  Итог: **215 склеек, 216 планов**. История без конечной заставки (0:00–14:27.2) — 215 планов, **14,8 склейки/мин**, средний
  план 4,03 с, медиана 2,92 с. Склейки по типам: жёстких ≈ 117, наплывов ≈ 87 (≈ 40 %), уходов в чёрное 9. Список кадров
  лежит в `dynamics/comp_cuts_final.txt`, ручные правки — в `dynamics/cuts_manual_fix.txt`.
- **Картинка.** На каждый план сделано 3 кадра (начало, середина, конец) с подписью слова, звучащего в этот момент (тайминг
  слов — из `video.en-orig.vtt`). 14 листов просмотрены глазами. Длинные планы (> 6 с) дополнительно разложены по кадру в
  секунду (10 листов) и описаны подробнее (**Подробно:**). Подробность ограничена этими кадрами.
- **Камера** — базовое движение плана и число рывков по `final.py`. Это детектор, а не глаза. У стока «наезд» и «пан» часто
  означают движение дрона или стедикама внутри исходника, а не монтажный приём.
- **Текст** — слова авто-субтитров, начало которых попадает в план. Орфография авто-субтитров («jel singer» = Gelsinger)
  не исправлена.

Обозначения: «Наплыв:» в начале — план входит наплывом; «→ наплыв» в конце — уходит наплывом. Время — начало плана.
**Границы глав** взяты из `structure.md` и уточнены по словам и стыкам планов. На экране у него только три титра глав
(на кубе intel): Chapter 1 (#21), Chapter 2 (#101), Chapter 3 (#147).

## Глава 1 — Хук-сцена: IDM 2.0 → «Intel в огне» (0:00–1:23)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 1 | 0:00.0 | 2.7 | стоит | Здание Intel снизу через мост-переход, виньетка; печатается дата «March 23rd, 2021» | March 23rd 2021 Intel's |
| 2 | 0:02.7 | 4.0 | наезд | Гелсингер в студии на синем фоне с кругами, сбоку рука с кистью гримёра; плашка-имя «Pat Gelsinger» | new CEO Pat the Joel singer stands in a studio the camera crew |
| 3 | 0:06.8 | 3.7 | пан, рывков 4 | Наплыв: Гелсингер обнимает женщину на сцене CES → идёт по сцене к креслам, ведущая с карточками | bustles around him as he prepares to address the company and share his |
| 4 | 0:10.4 | 3.9 | тилт | Наплыв: сцена тает в фасад здания Intel; печатается «A plan to save» + въезжает синий логотип «intel» | strategy a plan to save Intel |
| 5 | 0:14.4 | 7.0 | наезд | Наплыв на аэросъёмку кампуса со стройкой фабрики, надпись тает; дрон летит. **Подробно:** дрон 7 с без смены: надпись «A plan to save intel» тает за первые 0,5 с, дальше чистый пролёт над стройкой | the tech giant had once ruled the industry yet recently they had been beaten down time and time again |
| 6 | 0:21.4 | 4.1 | тилт | Наплыв: зал, люди сидят спинами к камере (сотрудники на собрании) | morale within the company was at rock bottom and investors were losing |
| 7 | 0:25.5 | 4.9 | наезд | График акции Intel (Google Finance, тёмная тема, «23.60 USD»), вся история с 1980-х; камера наезжает | patience as the stock had been going sideways for over 20 years Intel |
| 8 | 0:30.4 | 2.2 | наезд | Уход в чёрное → куб-вывеска «intel» у штаб-квартиры ночью, мокрая плитка | needed a savior and the board |
| 9 | 0:32.5 | 5.2 | наезд | Сцена CES широко: логотип CES, двое в креслах | believed they'd found one the cameras began rolling and everyone watches eagerly |
| 10 | 0:37.7 | 8.0 | стоит, рывков 1 | Гелсингер в студии говорит → кадр размывается, поверх цитата «Great companies are able to come back…», слова подсвечиваются оранжевой плашкой по мере речи. **Подробно:** 37,7–41 Гелсингер говорит в кадр; 41,1 кадр размывается и выезжает цитата; 42,3–45,6 слова цитаты по очереди закрашиваются оранжевой плашкой синхронно с его голосом | the new CEO unveils his strategy great companies are able to come back from periods of Challenge and to come back stronger and more capable |
| 11 | 0:45.7 | 7.5 | стоит, рывков 1 | Наплыв: Гелсингер у белой стены с логотипом «IDM 2.0», слева въезжают цифры 1-2-3. **Подробно:** 45,7 конец цитаты → 46,9 Гелсингер у стены «IDM 2.0»; 50,6 слева въезжают цифры 1-2-3; 52,9 наплыв в куб | than ever IDM 2.0 is an elegant strategy that only Intel can deliver and it's a winning formula |
| 12 | 0:53.2 | 2.0 | пан | Наплыв: синий куб «intel» крупно днём | this was Intel's moment |
| 13 | 0:55.2 | 1.2 | отъезд | Наплыв: коридор фабрики, инженеры в касках идут на камеру | employees |
| 14 | 0:56.4 | 1.0 | пан, рывков 1 | Рука с ручкой над распечаткой графиков, мониторы | investors and the |
| 15 | 0:57.4 | 1.8 | отъезд | Совещание: трое у стола с чертежами → наплыв | board had a total faith in Joel |
| 16 | 0:59.3 | 7.6 | стоит | Гелсингер в интервью («intel innovation») жестикулирует → на «that's not how it played out» кадр уходит в ч/б. **Подробно:** 59,9–65,5 цветное интервью; 65,7 на «that's not how it played out» картинка уходит в ч/б и темнеет | singer they were going to take back the industry and rise to the top once again yet that's not how it played out |
| 17 | 1:06.9 | 4.0 | наезд | Уход в чёрное → факел на фабричной вышке, синее пламя («Intel is in flames»), наплывом проступает Гелсингер | less than 4 years later Intel is in Flames jel singer's |
| 18 | 1:10.9 | 1.2 | пан | Гелсингер на сцене (синий фон) жестикулирует, поверх наплывом бегут биржевые цифры | perfect strategy has |
| 19 | 1:12.1 | 2.8 | пан | Стена биржевых котировок: красные числа (падение), камера скользит | backfired costs are being cut the stock price is plummeting |
| 20 | 1:14.8 | 3.0 | наезд | Портрет Гелсингера со скрещёнными руками на сером фоне → за ним вырастает красный крест «X» на «forced out» | and gel singer has been forced out |
| 21 | 1:17.8 | 5.2 | наезд | Синий куб «intel» днём → печатается титр главы «Chapter 1: IDM 2.0» прямо на кубе | this is the story of how Intel destroyed itself |

## Глава 2 — Контекст-грехи: 4004, iPhone, GPU, AMD, Wintel (1:23–2:32)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 22 | 1:23.0 | 5.3 | наезд | Уход в чёрное → фасад Intel снизу, у входа молодой человек; «Intel has been falling for decades» | first we need some context Intel has been falling behind their competitors for decades |
| 23 | 1:28.4 | 9.5 | наезд, рывков 1 | Скриншот Википедии об Intel → скролл к «Intel 4004», фото Федерико Фаджина, строки подсвечиваются жёлтым маркером. **Подробно:** 88,5 вся страница Википедии → 89,5 наезд на текст → 91–95 скролл, жёлтый маркер на «Intel 4004», фото Фаджина; 96,9 наплыв в сцену Джобса | despite creating the world world's first commercial microprocessor chip the Intel 404 along with a long long list of breakthroughs they completely |
| 24 | 1:37.9 | 2.3 | наезд | Стив Джобс на сцене Macworld «There's something in the Air», общий план | ignored the boom of smartphones and |
| 25 | 1:40.2 | 2.4 | пан | Джобс средним планом, руки сложены | even when Steve Jobs offered them the chance to make |
| 26 | 1:42.5 | 1.3 | пан | Джобс средним, другой ракурс (пауза перед «they declined») | chips for the iPhone |
| 27 | 1:43.8 | 4.8 | наезд | Скриншот статьи (виньетка) об отказе от iPhone, маркер выделяет «declined» / маржу; наплыв | they declined according to them the margins were too small but that's not all |
| 28 | 1:48.7 | 7.6 | отъезд | Тёмная комната, красная игровая видеокарта/ПК крупно, контровой свет («niche product for gaming») | they also totally underestimated gpus thinking they were a niche product for gaming and instead focused on CPUs needless |
| 29 | 1:56.3 | 2.6 | отъезд | Рука держит биткоин на фоне смартфона («crypto mining») | to say with crypto Mining and especially |
| 30 | 1:58.9 | 3.3 | отъезд | 3D-плата: чип с надписью «AI» светится, частицы | AI they were very very wrong |
| 31 | 2:02.2 | 6.2 | стоит | Плата: рука в перчатке ставит процессор (Ryzen) в сокет; засветка. **Подробно:** 122,2 3D-чип «AI» → 123,4 плата с процессором → 125,5–127,7 рука в перчатке вдавливает процессор, засветка на выходе | they also completely underestimated amd's comeback with ryzen so why the lack of foresight |
| 32 | 2:08.4 | 3.7 | отъезд, рывков 2 | Наплыв: куб «intel» у входа, дрон летит над дорожкой → наплывом логотип «Wintel» | well Intel slowly became complacent they were such an integral |
| 33 | 2:12.0 | 3.8 | наезд | Логотип «Wintel» (окна Windows + овал Intel) на белом, проявляется из кампуса | part of PCS with their deal with Microsoft Windows AKA winel |
| 34 | 2:15.8 | 8.8 | наезд | Наплыв: «Wintel» тает в стол с ноутбуками → Руки за ноутбуками на выставке (продажи ПК) → наплыв в куб. **Подробно:** «Wintel» тает в стол с ноутбуками → руки на клавиатурах, медленный наезд до 144 | they made billions from this but this also made them blindsided when PC sales began to slow in the 2010s to call Intel a slow |
| 35 | 2:24.6 | 7.3 | пан | Синий куб «intel» у здания Robert Noyce Building, дрон облетает («slow mover», «radical change») | mover would be an understatement they needed a radical change they needed a old new strategy they needed |

## Глава 3 — Спаситель: Гелсингер-инженер (2:32–3:14)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 36 | 2:31.9 | 3.2 | наезд | Наплыв: Гелсингер на зелёном фоне улыбается, держит пластину-чип; печатается «Early 2021» | Patrick jelinger in early 2021 |
| 37 | 2:35.1 | 0.7 | стоит | Наплыв: размытый двухплан интервью, надпись «Early 2021» |  |
| 38 | 2:35.8 | 5.6 | наезд | Гелсингер в интервью («intel innovation») объясняет руками → наплыв | the board appointed jel singer as CEO and there was reason to be confident many giant companies fall |
| 39 | 2:41.4 | 3.9 | наезд | Наплыв: CEO-«менеджер» в костюме с бирюзовым галстуком (интервью, логотип «MC») — «accounting or general business experience» | into the Trap of appointing someone with accounting or general business experience |
| 40 | 2:45.3 | 2.1 | наезд | Наплыв: Стив Балмер на фоне логотипа Windows → наплыв | into the role of CEO Intel |
| 41 | 2:47.4 | 4.6 | наезд | Бывшие руководители Intel на сцене Economic Club of Washington (двое в креслах) — «Intel themselves had done this for most of the 2000s» | themselves had done this for most of the 2000s but jaw singer was different |
| 42 | 2:52.0 | 5.8 | тилт | Молодой Гелсингер с бородой держит веер плат, фон «Itanium 2» (архивное фото), наплыв | he had been an engineer at Intel for 30 years and even LED VMware as CEO he was |
| 43 | 2:57.8 | 8.3 | наезд | Наплыв: Гелсингер с процессором у микрофона → наплыв в CES | the lead architect on the 486 Intel's first x86 chip which is still a huge part of computers today it wasn't just the board |
| 44 | 3:06.1 | 5.7 | пан | Сцена CES: гигантские экраны «ALL ON», вспышка-блик | either Intel staff was ecstatic even those inevitably laid off by gel singer believed |
| 45 | 3:11.8 | 2.5 | отъезд, рывков 2 | Гелсингер идёт по синей сцене CES к креслам (повтор хука) | he was the right person for the job |

## Глава 4 — План: фабрики, TSMC, IDM 2.0, CHIPS Act, $20 → $100 млрд, $64 (3:14–6:25)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 46 | 3:14.3 | 1.9 | пан | Наплыв: размытая сцена CES, по центру надпись «What was his plan?» | so what was his plan |
| 47 | 3:16.2 | 5.2 | стоит | Гелсингер в интервью («intel innovation») жестикулирует → наплыв в ночной город | as he addressed the company he laid out his vision to put Intel back on top we are setting |
| 48 | 3:21.4 | 18.9 | стоит | Ночной Токио с башней (таймлапс, 19 с): поверх печатается цитата Гелсингера на оранжевых плашках «We are setting a course…», затем вопросы «What even was IDM 2.0?» → «How is it going to save Intel?». **Подробно:** 201,4 ночной Токио, внизу пляшет звуковая волна (звучит голос Гелсингера); 203,1 выезжает цитата на оранжевых плашках, слова подсвечиваются по мере речи до 215; 216,7 печатается «What even was IDM 2.0?»; 218,4 пусто; 220,1 «How is it going to save Intel?» | a course for a new era of innovation and product leadership at Intel we will use IDM 2.0 to design the best product and manufactur them in the best way possible for every category we compete in but what even was IDM 2.0 and how is it going to save Intel |
| 49 | 3:40.3 | 3.6 | стоит | Bloomberg: Гелсингер в эфире, плашка «INTEL CEO: IT WAS A CHALLENGING QUARTER», бегущая котировка, имя-плашка | well jel singer was betting big on something called foundaries These |
| 50 | 3:43.9 | 2.4 | стоит | Фабрика: потолочные рельсы транспорта пластин, длинный коридор | are massive manufacturing plants |
| 51 | 3:46.2 | 1.8 | пан | Цех фабрики: ряды машин, люди в комбинезонах | where microchips are manufactured |
| 52 | 3:48.0 | 1.0 | отъезд | Рука в синей перчатке держит процессор → наплыв «GeForce RTX» | chip makers |
| 53 | 3:49.0 | 1.3 | наезд | Видеокарта GeForce RTX в красном свете → из глубины проступает «AMD» | like Nvidia and AMD |
| 54 | 3:50.2 | 4.2 | отъезд | 3D: светящийся фиолетовый бокс «AMD» над платой | designed their own microchips but they outsourc their production |
| 55 | 3:54.5 | 5.7 | стоит | Наплыв: плата смартфона, пинцет в руке в перчатке | Intel however designs and produces their own chips and now they were going to massively expand |
| 56 | 4:00.2 | 1.0 | стоит | Наплыв: робот-манипулятор над пластинами (0,9 с) | this production |
| 57 | 4:01.1 | 1.6 | пан | Машина обработки пластин в фиолетовом свете | why well when you |
| 58 | 4:02.7 | 1.0 | отъезд, рывков 1 | Белые станки с зелёными бирками | look at the benefits |
| 59 | 4:03.7 | 2.2 | стоит | Жёлтый свет: карусель-робот с пластинами | it makes a lot of sense with Intel falling |
| 60 | 4:05.9 | 1.3 | тилт | Фура у погрузочной рампы | behind they needed |
| 61 | 4:07.2 | 0.3 | — | Аэросъёмка парковки, по ней едет фура (0,4 с) → наплыв | a huge |
| 62 | 4:07.5 | 5.5 | наезд | Башня TSMC с логотипом на фоне облаков, камера медленно ползёт | way to catch up specifically to tsmc tsmc is a gigantic chip |
| 63 | 4:13.0 | 1.4 | наезд | Наплыв: анаморфный 3D-билборд TSMC в атриуме → кадр размывается | producer based in Taiwan |
| 64 | 4:14.3 | 3.4 | наезд | Размытый фон билборда, вырастает 3D-сектор круговой диаграммы с выноской «TSMC Global Foundry Market >50%»; засветка | which holds over 50% of the global Foundry Market |
| 65 | 4:17.8 | 1.9 | стоит | Вспышка-белый кадр → потолочный транспорт пластин фабрики (зеленоватый) | in fact they just recently crossed |
| 66 | 4:19.7 | 2.7 | отъезд | Потолочные шаттлы с номерами на рельсах («$1 trillion market cap») | a $1 trillion market cap but tsmc |
| 67 | 4:22.4 | 1.5 | стоит | Шаттлы крупнее, камера едет вдоль рельсов | was unique |
| 68 | 4:23.9 | 2.8 | наезд | Жёлтая комната фабрики (литография), инженер в комбинезоне у стеллажа | they didn't design their own chips they only produced |
| 69 | 4:26.7 | 2.0 | стоит | Сервер Nvidia (DGX), вид сверху на открытый корпус | chips for others like Nvidia or |
| 70 | 4:28.7 | 2.5 | стоит | Очередь у Apple Store (стеклянный фасад, логотип) | apple there there are very few options for foundaries |
| 71 | 4:31.2 | 2.3 | стоит | Рука вставляет сервер в стойку дата-центра | and pretty much everyone relies on tsmc |
| 72 | 4:33.5 | 1.9 | пан | Толпа людей с телефонами на выставке у стойки | in some capacity |
| 73 | 4:35.4 | 4.1 | наезд | Логотип SMIC на чипе (3D-плата) → наплыв | they made the most advanced chips yet Intel who only made their own chips |
| 74 | 4:39.5 | 2.1 | тилт | Плата смартфона, пинцет (повтор из 56) | were falling far behind |
| 75 | 4:41.6 | 1.9 | тилт | Наплыв: коробки Intel Core i5 на столе, руки распаковывают | Intel needed to catch up |
| 76 | 4:43.5 | 0.6 | стоит | Склад, таймлапс: люди-шлейфы бегут сквозь кадр | they already |
| 77 | 4:44.2 | 1.6 | стоит | Склад: паллет с лотками чипов, человек с тележкой | had their own foundaries which |
| 78 | 4:45.7 | 2.3 | наезд | Рука в оранжевом жилете держит процессор на камеру | exclusively produce their own chips but |
| 79 | 4:48.0 | 2.2 | наезд | Руки в перчатках укладывают процессоры в лоток | with this investment they were going to produce |
| 80 | 4:50.3 | 2.1 | наезд | Рабочий в оранжевом заклеивает коробку на конвейере склада → наплыв | chips for everyone else as well |
| 81 | 4:52.4 | 2.9 | отъезд, рывков 2 | Наплыв: пачки долларов летят/пролистываются («external customers meant more money») | external customers meant more money jel singer |
| 82 | 4:55.3 | 7.7 | стоит, рывков 1 | Наплыв: Гелсингер в интервью → кадр размывается, цитата «IDM 2.0 is an elegant strategy… winning formula» → наплыв. **Подробно:** Гелсингер в интервью → 296,8 размытие и цитата «IDM 2.0 is an elegant strategy…» → 302,5 наплыв в стелу intel | said IDM 2.0 is an elegant strategy that only Intel can deliver and it's a winning formula intel was in |
| 83 | 5:03.0 | 2.6 | наезд | Синяя стела «intel» у Robert N. Noyce Building, проявляется из цитаты | a unique position being the only chip manufacturer |
| 84 | 5:05.6 | 1.6 | стоит | Руки над светящимся сенсорным столом-картой (синий свет) | in the United States |
| 85 | 5:07.2 | 3.7 | отъезд, рывков 1 | 3D-карта мира ночью: светящиеся сети, США в центре, самолёты; камера скользит к Азии | and the US government saw this as the way to defend |
| 86 | 5:10.9 | 2.1 | стоит | Пластина с цветными кристаллами крупно в станке | American chip superiority |
| 87 | 5:13.0 | 11.8 | стоит | Затемнение → новости CNBC (The News with Shepard Smith): «SENATE ADVANCES BILL TO BOOST PRODUCTION OF MICROCHIPS IN U.S.» (11 с, ведущий в кадре) → наплыв. **Подробно:** 11,8 с архивного эфира CNBC: Шепард Смит в кадре, нижняя плашка о законе про микрочипы; на выходе наплыв в плату | the Senate is now on the verge of passing a major Bill to produce the production of crucial microchips right here in America so that the US doesn't need to buy them from Asia specifically Taiwan |
| 88 | 5:24.8 | 7.0 | пан | Наплыв: красная плата в руке на фоне монитора, рука жестикулирует | with the chips sack soon passed Intel alone would have access to billions in funding and subsidies the stars were aligning |
| 89 | 5:31.8 | 7.7 | наезд, рывков 1 | Наплыв: Гелсингер на синем фоне студии → размытие, цитата «Intel has its best days in front of us» → снова резкий. **Подробно:** наплыв на Гелсингера (синий фон) → 334 размытие, цитата «Intel has its best days in front of us» → 338 снова резко, он разводит руками | and Joel singer was optimistic Intel has its best days in front of us he said yet it wasn't a small bet |
| 90 | 5:39.4 | 1.4 | стоит | Подписание CHIPS Act: Байден на сцене «A FUTURE MADE IN AMERICA», Сиракьюс | Intel needed to invest over |
| 91 | 5:40.9 | 1.2 | стоит | Зал на митинге сзади → размытие, счётчик «$20,000,000,000» набегает | $20 billion |
| 92 | 5:42.1 | 2.1 | наезд | Наплыв: пластина крупно, счётчик «$20,000,000,000» продолжает расти | to enact IDM 2.0 |
| 93 | 5:44.2 | 8.9 | пан | Наплыв: аэросъёмка фабрики на закате → кадр размывается, счётчик «$100,000,000,000» → снова резко (9 с). **Подробно:** аэросъёмка, счётчик «$20,000,000,000» тает → 348 кадр размывается, новый счётчик набегает до «$100,000,000,000» → 352,5 резкость возвращается | and there'd be many more costs after that adding up to a total of $100 billion but this could have put them back in the game Intel |
| 94 | 5:53.1 | 2.0 | наезд | Наплыв: ряды мониторов в магазине (Staples) | had become too reliant on consumer |
| 95 | 5:55.1 | 1.4 | наезд | Стенд Chromebook в магазине | desktop CPUs |
| 96 | 5:56.5 | 2.0 | отъезд | Монитор «reimagine your workspace with Staples» в магазине → наплыв в сцену CES | leaving its Revenue tied to market |
| 97 | 5:58.5 | 6.4 | наезд | Сцена CES: Гелсингер и ведущая в креслах, общий → наплыв | conditions even a small small Ripple in demand could Cascade into a Title Wave shaking the entire company they needed |
| 98 | 6:04.8 | 3.8 | наезд | Пальцы крупно держат микросхему на голубом фоне («Lifeboat») | to diversify IDM 2.0 was Intel's Lifeboat |
| 99 | 6:08.6 | 8.6 | тилт | Распечатка-накладная со списком процессоров («64BIT MPU…»), камера ползёт → на неё выезжает карточка графика → График акции Intel (TradingView) карточкой поверх накладной; красная рамка выделяет пик «$64» → наплыв. **Подробно:** накладная со списком процессоров, камера ползёт → 370,8 сверху выезжает карточка графика TradingView; 373–374 красная рамка на пике $64; 377 наплыв | investors were confident and after jel singer took the Reigns Intel share price jumped to $64 the highest in two decades everything was going |
| 100 | 6:17.3 | 7.6 | отъезд | Наплыв: здание Intel на закате, дрон облетает («before things even began»), уход в темноту. **Подробно:** дрон облетает здание Intel на закате, к 384 кадр темнеет (уход в главу 2) | great intel was set up to Take On The World yet before things even began the cracks began to |

## Глава 5 — Трещина №1: техпроцесс, титр «Chapter 2: The Early Cracks» (6:25–9:33)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 101 | 6:24.9 | 5.2 | наезд | Чёрный → куб «intel» днём, печатается титр «Chapter 2: The Early Cracks» | show the plan was excellent |
| 102 | 6:30.2 | 2.1 | пан, рывков 2 | Затемнение → тёмная плата, процессор Intel с логотипом крупно, проезд камеры | but Intel still had a massive |
| 103 | 6:32.2 | 1.0 | пан | Логотип Intel Evo Core i7 на корпусе ноутбука (0,4 с вспышкой) | problem one of |
| 104 | 6:33.2 | 8.0 | отъезд | Процессор в синей перчатке на фоне платы, медленный проезд (8 с) | the most important factors of a semiconductor is its process size the smaller the process the more transistors can fit on a microchip |
| 105 | 6:41.2 | 3.5 | стоит | Сокет на материнской плате → пальцы ставят процессор | more transistors means faster speed and less power used |
| 106 | 6:44.7 | 0.9 | наезд | Процессор в сокете крупно → наплыв | in the 2010s |
| 107 | 6:45.6 | 9.9 | наезд | Наплыв: крошечный чип на подушечке пальца (10 нм), камера на месте. **Подробно:** чип на подушечке пальца, почти статично 10 с — самый «пустой» план главы 2 | Intel announced a massive breakthrough their chips were going to have a 10 nanm process nodes and they were going to be ready in 2016 extremely impressive |
| 108 | 6:55.5 | 1.8 | тилт, рывков 1 | Процессор в пальцах на фоне лица человека в очках, размытый | but there was a problem |
| 109 | 6:57.3 | 1.6 | пан | Инженер Intel в студии на белом фоне показывает чип (рекламный ролик Intel) | a few years went by and |
| 110 | 6:59.0 | 2.8 | стоит | Рука держит чип на белом фоне (продолжение рекламного ролика) | the semic doctors were nowhere to be seen |
| 111 | 7:01.7 | 5.7 | стоит | Инженер Intel на белом фоне держит чип у лица → наплыв в конвейер | there was delay after delay despite Intel's aggressive plans they hadn't laid the groundwork |
| 112 | 7:07.4 | 5.3 | пан | Конвейер сборки плат, медленный проезд («same old technology») | and were're trying to shrink the semiconductors with the same old technology the Revolutionary 10 |
| 113 | 7:12.7 | 5.1 | наезд, рывков 1 | Скриншот статьи «Intel Delays Mass Production of 10 nm CPUs to 2019», заголовок выделен жёлтым маркером, камера наезжает → засветка | NM chips would eventually be pushed back to 2019 this would have been impressive in 2016 |
| 114 | 7:17.8 | 3.8 | стоит | Красный свет: внутренности фабричного станка, проезд | but keep in mind Intel isn't the only one |
| 115 | 7:21.5 | 2.9 | пан | Пластина-вафля крупно в красно-зелёных бликах → наплыв | making semiconductors by 2019 this |
| 116 | 7:24.4 | 5.1 | стоит | Наплыв: Таймс-сквер, экран Nasdaq «Micron 45 years», → наплыв в статью | breakthrough was already out of date but it gets even worse heaps of the chip |
| 117 | 7:29.5 | 18.3 | наезд | Скриншот длинной статьи, скролл, маркер выделяет «2021 to 2023» (18 с одним планом) → наплыв в чистую комнату. **Подробно:** 18 с одной статьи: белая страница, плавный скролл, жёлтый маркер на «2021 to 2023» (~457,8) и «2016 → 2019»; 466,5 наплыв в чистую комнату | chips they were producing at 10 NM were defective so they had to push back their next Innovation at 7 nmet chips from 2021 to 2023 or even later but why couldn't Intel keep up what was causing all these delays well other foundries had adopted a new |
| 118 | 7:47.8 | 4.4 | отъезд | Чистая комната: инженер в комбинезоне у машины ASML «EXTREME ULTRAVIOLET LITHOGRAPHY» | technology extreme ultraviolet lithography or euv |
| 119 | 7:52.2 | 2.8 | наезд | Станки фабрики, оранжевые конусы (ч/б-холодный цвет) | Intel however had tried to innovate without it |
| 120 | 7:55.0 | 8.9 | наезд | Скриншот статьи «Its 10nm Plans» с картинкой кристаллов, маркер по заголовку → засветка. **Подробно:** статья «Its 10nm Plans»: заголовок под жёлтым маркером, медленный наезд, на выходе засветка | they were extremely aggressive and optimistic yet hadn't laid the foundation to support this Leap Forward in 2021 as Intel began IDM 2.0 |
| 121 | 8:03.9 | 4.6 | тилт, рывков 2 | Плата крупно → пластина в радужных бликах | and building the new foundaries they were still simultaneously fixing their massive failure |
| 122 | 8:08.5 | 3.2 | наезд | Зелёные чипы на ленте, по ним пробегает зелёный световой блик | still trying to deliver these 10 NM and 7 NMM |
| 123 | 8:11.8 | 0.5 | наезд | Логотип TSMC на фасаде с зелёным бликом (0,4 с, переход-вспышка) | semiconductors |
| 124 | 8:12.2 | 6.2 | наезд | Фасад TSMC с логотипом среди зелени, наезд | things get even worse however when we look at tsmc since they were producing semiconductors |
| 125 | 8:18.4 | 1.5 | наезд | Наплыв: логотип TSMC на станке в чистой комнате | for all kinds of clients |
| 126 | 8:19.9 | 3.4 | стоит | Коридор фабрики TSMC (зелёный свет), проезд вперёд → наплыв | they were far more experienced than Intel who only manufactured their |
| 127 | 8:23.3 | 13.2 | пан | Наплыв: процессор в синей перчатке на фоне фиолетового света (13 с одним планом, медленный наезд). **Подробно:** 13 с: процессор в синей перчатке, фиолетовый свет, медленный проезд — под перечисление «7, 5 и даже 3 нм» | own chips not only that tsmc had adopted UV technology early along with Samsung and by this point tsmc was producing chips with 7 nanm 5 nanm and even 3 NM processes |
| 128 | 8:36.4 | 0.9 | наезд | Аэросъёмка стройплощадки фабрики (Огайо), краны — начало быстрой монтажной серии | as Intel built |
| 129 | 8:37.3 | 1.0 | пан | Рабочие в жёлтых жилетах заливают бетон | its foundaries spending |
| 130 | 8:38.3 | 0.8 | тилт | Возводимая стена корпуса фабрики, появляется счётчик «$20…» | over $20 |
| 131 | 8:39.2 | 1.0 | тилт | Размытая стройка сверху, счётчик набегает до «$20,000,000,000» | billion |
| 132 | 8:40.1 | 2.5 | стоит | Наплыв: чистая комната (ч/б-холодная), счётчик тает; человек в комбинезоне | they were eager to capture some of tsmc's |
| 133 | 8:42.6 | 0.9 | пан | Инженеры в комбинезонах двигают стеллаж оборудования | market share |
| 134 | 8:43.5 | 0.8 | тилт | Комбинезон крупно у машины «Polystar» | but |
| 135 | 8:44.3 | 0.7 | наезд | Сварщик внутри гигантской трубы-цилиндра | they began |
| 136 | 8:45.0 | 1.1 | наезд | Рабочий фотографирует гигантский металлический цилиндр-резервуар | to notice something |
| 137 | 8:46.1 | 0.9 | отъезд | Тёмный зал, световое шоу дронов/фейерверк над людьми («despite all the hype») → засветка | despite all |
| 138 | 8:47.0 | 6.6 | наезд, рывков 1 | Наплыв: скриншот статьи «Intel's challenges and market dynamics», виньетка, маркер выделяет строки. **Подробно:** статья «Intel's challenges and market dynamics» в виньетке, маркер выделяет 2 абзаца (530–533) | the hype and excitement the demand wasn't nearly as high as they thought in fact they were struggling to capture new customers |
| 139 | 8:53.7 | 4.5 | стоит | Наплыв: ноутбуки на стенде, руки печатают → наплыв | but the explanation is pretty simple intel was falling further behind |
| 140 | 8:58.2 | 5.0 | пан | Здание Intel на закате, дрон пролетает вдоль фасада → наплыв | and it was apparent to everyone other Tech Giants just didn't trust them especially |
| 141 | 9:03.2 | 2.3 | стоит | Промо Intel: спикер «Rob Kelton» на белом фоне, графика «Integrated device manufacturer IDM» въезжает | compared to tsmc |
| 142 | 9:05.5 | 3.9 | наезд | Тот же спикер, справа въезжают фото-карточки «Designs & builds» (фабрика, пластины) | Intel was aggressive but they got too far ahead of themselves |
| 143 | 9:09.4 | 5.7 | стоит | Спикер на белом фоне → справа въезжает «IDM 2.0» → наплыв | now they were playing catchup and it was impacting their new IDM strategy at a time when manufacturing |
| 144 | 9:15.1 | 6.9 | тилт, рывков 1 | Наплыв: экс-CEO Роберт Свон на сцене Fortune → размытие, цитата «At a time when manufacturing was getting harder…» на оранжевых плашках → снова резко. **Подробно:** Свон на сцене Fortune → 556,2 размытие, цитата «At a time when manufacturing…» на оранжевых плашках → 560,7 снова резко | was getting harder and harder we set a more and more aggressive goal said Intel's past CEO Robert Swan |
| 145 | 9:22.0 | 7.8 | стоит | Свон, другой ракурс → цитата «We prioritized performance at a time when predictability was really important» → резко. **Подробно:** Свон, другой ракурс → 563 размытие, цитата «We prioritized performance…» → 568,5 резко | we prioritized performance at a time when predictability was really important Intel's new investment was off to a troubling start |
| 146 | 9:29.7 | 2.9 | наезд | Смартфон с логотипом «intel» лежит на плате (стоковое фото), камера наезжает | but things were about to get much |

## Глава 6 — Трещина №2: доверие, Apple, титр «Chapter 3: Bad To Worse» (9:33–11:43)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 147 | 9:32.6 | 5.4 | наезд | Затемнение → куб «intel», печатается титр «Chapter 3: Bad To Worse» | worse in differed |
| 148 | 9:38.0 | 0.6 | отъезд | Тёмный проход между станками фабрики (0,6 с) | significantly |
| 149 | 9:38.6 | 2.8 | пан | Фасад TSMC с логотипом, серый металл | from tsmc in a very important area |
| 150 | 9:41.5 | 0.8 | пан | Лазер/игла над пластиной, синие искры | though it was |
| 151 | 9:42.3 | 2.6 | наезд | Станок с пластиной, манипулятор опускается | more than just their chips or manufacturing |
| 152 | 9:45.0 | 2.4 | стоит | Интервью CNBC: пожилой мужчина и журналистка в креслах (общий) | it was something at the heart of each |
| 153 | 9:47.4 | 1.3 | пан | Крупно: Моррис Чанг (основатель TSMC) говорит → наплыв | company tsmc |
| 154 | 9:48.7 | 5.4 | стоит | Наплыв: глава TSMC (женщина в красном воротнике) и журналистка (двухплан) | spent a huge amount of time and effort with their customers they had a reputation for this |
| 155 | 9:54.0 | 1.6 | стоит | Крупно: женщина-руководитель TSMC → наплыв | Decades of it tsmc's |
| 156 | 9:55.6 | 9.8 | тилт, рывков 1 | Наплыв: сайт TSMC «Strategies, Targets & Achievements», скролл, всплывает карточка с выделенной жёлтым строкой → наплыв. **Подробно:** руководитель TSMC → 596,4 наплыв сайта TSMC «Strategies, Targets & Achievements» → 600–603 всплывает карточка, маркер на строке → 605 наплыв в Economic Club | Foundry was dedicated to external parties so keeping customer trust is their top priority they even say so on their website with Intel however it's |
| 157 | 10:05.4 | 1.6 | стоит | Economic Club: Гелсингер в кресле на синем фоне (двухплан) → наплыв в Apple Store | much more complicated they |
| 158 | 10:07.0 | 2.7 | отъезд | Apple Store в Сингапуре (стеклянный фасад), камера стоит | struggle to build trust with other giants like apple |
| 159 | 10:09.8 | 1.7 | тилт | Ряды модулей Nvidia крупно, проезд по диагонали | or Nvidia part of it came |
| 160 | 10:11.5 | 1.2 | пан | Цех: сотни станков и людей в комбинезонах, вид сверху | from a conflict of interest |
| 161 | 10:12.6 | 1.7 | пан | Пластина с цветными кристаллами в станке (повтор 87) | Intel manufactured |
| 162 | 10:14.3 | 3.0 | пан | Диспетчерская: женщина за компьютером, инженер в жилете у видеостены с круговыми диаграммами | chips but it also designed them naturally |
| 163 | 10:17.3 | 4.4 | наезд | Абстрактная «пиксельная» стена-мозаика в тёмном свете → наплыв | they would prioritize their own chips over external Partners who despite manufacturing for |
| 164 | 10:21.7 | 3.2 | стоит | Наплыв: витрина Samsung на улице, прохожие, велосипед | them were actually competitors as such |
| 165 | 10:24.9 | 1.5 | наезд | Плата видеокарты Nvidia крупно, проезд | companies like Nvidia didn't |
| 166 | 10:26.4 | 1.2 | пан, рывков 1 | Плата в синем свете, «PG520-PCB» | exactly trust them |
| 167 | 10:27.6 | 0.9 | стоит, рывков 1 | Манипулятор опускает плату (синий свет) | so getting their |
| 168 | 10:28.6 | 1.8 | пан | Станок тестирования плат, синий свет | business was was unbelievably |
| 169 | 10:30.4 | 7.5 | стоит | Apple Store ночью над дорогой (Сингапур), машины-шлейфы → наплыв | difficult other companies like apple had abandoned Intel altogether in a dramatic fashion the two companies used to have a strong partnership |
| 170 | 10:37.9 | 6.9 | наезд | Наплыв: пресс-релиз Apple «transition to Apple silicon», маркер выделяет заголовок → наплыв. **Подробно:** пресс-релиз «transition to Apple silicon»: заголовок под жёлтым маркером (642,4), камера ползёт, на выходе наплыв в Кука | but in 2020 Apple announced it would start using its own custom silicon for its Mac products Apple silicon |
| 171 | 10:44.8 | 6.0 | стоит | Тим Кук в Apple Park за столом → размытие, цитата «Apple silicon will make the Mac stronger and more capable than ever» → резко | will make the Mac stronger and more capable than ever said Tim Cook yet behind the scenes this |
| 172 | 10:50.8 | 2.1 | пан, рывков 1 | Наплыв: Тим Кук крупно (интервью), → наплыв | was really a breakup a former |
| 173 | 10:52.9 | 28.3 | стоит, рывков 1 | Наплыв: мужчина с телефоном на фоне светящихся колонн → размытие и длинная цитата бывшего инженера Intel о Skylake, строки допечатываются абзацами («Basically our buddies at Apple became the number one filer of problems…») — 28 с одним планом. **Подробно:** 28 с одним планом: 653–656 мужчина с телефоном среди светящихся колонн; 656,6 размытие, абзац 1 цитаты (Skylake «abnormally bad»); 668 печатается абзац 2 («our buddies at Apple became the number one filer of problems»); 680 абзац 3 («When your customer starts finding almost as many bugs as you…») — самый длинный план ролика | Intel engineer revealed that the quality assurance of Skylake one of Intel's General processors was more than a problem it was abnormally bad we were getting way too much sighting for little things inside Skylake basically our buddies at Apple became the number one filer of problems in the architecture and that went really really bad when your customer starts finding almost as many bugs as you found yourself you're not leading into the right place Apple was becoming more and |
| 174 | 11:21.2 | 6.4 | наезд | Наплыв: iPhone на витрине Apple Store, проезд → наплыв в Apple Park | more frustrated with Miss deadlines and issues and decided enough was enough I mean just think about it |
| 175 | 11:27.6 | 0.6 | отъезд | Apple Park сверху (кольцо), дрон | why |
| 176 | 11:28.2 | 3.7 | наезд | Apple Park ближе, дрон летит над крышей | wouldn't you use the company making better products with more advanced technology |
| 177 | 11:31.9 | 2.9 | наезд, рывков 1 | Тим Кук на чёрной сцене презентации с кликером → наплыв | with no conflict of interest with better customer service |
| 178 | 11:34.8 | 2.2 | стоит | Наплыв: стеклянный фасад Apple Store с логотипом, блики | at that point marginal price differences |
| 179 | 11:37.0 | 1.7 | стоит | Логотип Apple на стекле крупно, камера скользит → наплыв | are irrelevant the |
| 180 | 11:38.8 | 4.5 | стоит | Наплыв: руководитель Apple в свитере у окна Apple Park → наплыв | answer in this industry is not price but customer service to make matters worse |

## Глава 7 — Развязка: спад, фабрики по миру, −15 %, $20, отставка, иск (11:43–13:56)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 181 | 11:43.2 | 5.1 | наезд | Гелсингер в интервью («intel innovation»), руки к груди → наплыв | the trend Intel banked on had played out its natural and unfortunate course the |
| 182 | 11:48.4 | 2.4 | наезд | Наплыв: затопленный посёлок с дрона («surge in semiconductors was slowing down» — метафора) | 2020 surge in semiconductors was slowing down |
| 183 | 11:50.8 | 2.2 | тилт | Плакат COVID-19 «Social Distancing Outside» на заборе | and had now hit a slump what |
| 184 | 11:53.0 | 4.2 | отъезд | Видеокарта (GPU) крупно, проезд («everyone wanted… GPUs, not CPUs») | everyone wanted now was gpus not CPUs So Not |
| 185 | 11:57.2 | 4.6 | пан | Наплыв: Apple Store, покупатели у столов с iPhone; человек проходит перед камерой (шторка) | only was Intel fighting to win back custom customers but the industry itself and the |
| 186 | 12:01.8 | 3.6 | пан | Толпа покупателей в Apple Store (Азия) | trend they banked on was failing them by this point Intel had |
| 187 | 12:05.4 | 0.9 | тилт | Стройка фабрики в Аризоне сверху, краны — начало серии «$… billion in …» | poured billions |
| 188 | 12:06.4 | 2.5 | стоит | Чистая комната (ч/б-холодная) → проявляется надпись «$20 billion in Arizona» | into foundaries they set out to build two in Arizona |
| 189 | 12:08.9 | 0.9 | пан | Инженеры в комбинезонах у стеллажа оборудования, надпись «$20 billion in Arizona» держится | but also |
| 190 | 12:09.8 | 0.8 | стоит | Комбинезон крупно у машины «Polystar», надпись «$20 billion in Arizona» | needed to invest to |
| 191 | 12:10.6 | 0.9 | наезд | Размытая пластина, надпись «$20 billion in Arizona» | upgrade their existing |
| 192 | 12:11.5 | 1.5 | наезд | Чистая комната: люди в комбинезонах идут к двери, надпись разлетается по буквам и собирается в «$3.5 billion in New Mexico» (наплыв) | plants 3.5 |
| 193 | 12:13.0 | 1.6 | наезд | Фабрика в Нью-Мексико с дрона, надпись «$3.5 billion in New Mexico» | billion in New Mexico |
| 194 | 12:14.5 | 1.6 | наезд | Фабрика в Орегоне (мост-переход), буквы перестраиваются: «$3 billion in Oregon» → «$3.5 billion in Costa Rica» | 3 billion in Oregon 350 |
| 195 | 12:16.1 | 1.3 | наезд | Фабрика в Коста-Рике с дрона, «$3.5 billion in Costa Rica» | million in Costa Rica 7 |
| 196 | 12:17.4 | 1.6 | наезд | Фабрика в Ирландии среди полей, «$7 billion in Ireland» | billion in Ireland and |
| 197 | 12:19.0 | 2.1 | наезд | Фабрика в Израиле (пальмы), «$7 billion in Ireland» → «$10 billion in Israel» | over 10 billion in Israel |
| 198 | 12:21.1 | 9.6 | отъезд | Израильская фабрика сверху, «$10 billion in Israel» → итог «$100 billion» → наплыв в статью. **Подробно:** фабрика в Израиле, «$10 billion in Israel» → 744,2 буквы перестраиваются в итог «$100 billion» → 750 наплыв в статью | it's estimated Intel had spent over $100 billion in its new strategy a strategy that wasn't pulling in Revenue nearly as fast as it hoped there were |
| 199 | 12:30.7 | 6.9 | наезд | Наплыв: скриншот статьи про пластину (тёмная тема, картинка вафли), маркер | some big contracts even from Nvidia but by this point it was years into the strategy to solve |
| 200 | 12:37.6 | 14.7 | тилт | Наплыв: статья Semafor: фото Гелсингера, заголовок о выделении Foundry в отдельную компанию. **Подробно:** статья Semafor: фото Гелсингера, медленный тилт по заголовку и тексту (14,7 с) | this problem Intel had to take drastic action in 2024 with a lack of customer trust and revenue they created an independent subsidiary for its Foundry business the idea was to completely remove bias and conflict of interest from manufacturing |
| 201 | 12:52.4 | 10.3 | стоит, рывков 1 | Статья Semafor → резкий скролл к новости Intel и тексту «Intel's Transformation Plan Underway», маркер выделяет «15%» / «15,000» (10 с). **Подробно:** новость Intel → 774,3 резкий скролл к тексту «Intel's Transformation Plan Underway» → 777–782 оранжевый маркер на «15%», «15,000» | then came the cost cutting Intel announced $10 billion in cost cutting 15% of Staff would be removed moved 15,000 jobs would be lost |
| 202 | 13:02.6 | 5.6 | наезд | Вывеска AWS (жёлтый неон на стекле) → наплыв | despite this move of good faith and a contractor produced chips for Amazon's AWS it was too |
| 203 | 13:08.2 | 1.5 | наезд | Наплыв: Гелсингер в эфире Bloomberg, плашка «Pat Gelsinger, INTEL CEO» | little too late |
| 204 | 13:09.8 | 7.8 | стоит, рывков 2 | Затемнение → здание Intel на закате, дрон → Поверх здания выезжает карточка графика акции (TradingView) с красной рамкой на падении до $20, потом уезжает → Здание Intel на закате (продолжение). **Подробно:** тёмное здание → 791,6 снизу выезжает карточка графика, красная рамка на падении до $20 (793–795) → 796 карточка уезжает, снова здание | by the end of 2024 their share price had fallen to just over $20 the entire company had turned unprofitable and staff morale |
| 205 | 13:17.6 | 4.0 | отъезд, рывков 1 | Синие пиксели-квадраты заполняют экран → собирается логотип «intel» (моушн-анимация, 2,4 с) → Логотип «intel» дособирается → фон сереет → персиковая засветка-переход | had fallen once again enough was enough |
| 206 | 13:21.5 | 0.6 | наезд | Заставка CNBC «BREAKING NEWS» (красные кубы), рассыпается | in December |
| 207 | 13:22.2 | 8.0 | стоит | CNBC: ведущий у Nasdaq, плашка «BREAKING NEWS · INTEL CEO PAT GELSINGER OUT». **Подробно:** ведущий CNBC; 803,6 выезжает плашка «INTEL CEO PAT GELSINGER OUT» | 2024 Intel announced the abrupt and sudden retirement of Patrick jelinger most suspect however that the board had fired him |
| 208 | 13:30.2 | 7.0 | стоит | CNBC сплит: график INTC против AMD + окно Jon Fortt, плашка «INTEL NAMES INTERIM CO-CEOS» (7 с) | it was so sudden that the board didn't even have a successor in mind yet they just knew that it was time for Joel singer to go |
| 209 | 13:37.2 | 3.0 | наезд | Гелсингер на синем фоне студии, опустил взгляд («troubles aren't over») | and Joel singer's troubles aren't over just yet |
| 210 | 13:40.2 | 7.3 | наезд | Наплыв: статья «Intel ex-CEO and co-CEO Sued Over Alleged Misleading Foundry Disclosures» с фото Гелсингера (7 с) → наплыв | Intel is now suing him and seeking to reclaim the $27 million he earned as a salary the claim is |
| 211 | 13:47.5 | 8.4 | наезд | Гелсингер на сцене держит процессор, говорит (8 с) | that he hid the mismanagement and failure of his Foundry strategy from investors and it really seems like The Foundry strategy was doomed from the start |

## Глава 8 — Финал-мораль и CTA (13:56–14:27)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 212 | 13:55.9 | 15.8 | стоит | Economic Club: Гелсингер и интервьюер в креслах (16 с) — мораль «spend their way out». **Подробно:** 16 с архивного Economic Club без единой графики — под мораль «spend their way out» | they had made mistakes prior and they were trying to spend their way out Mo ofate core issue instead of tackling their foundation in the early days of jel singer's plan critics believed that an 11th Hour spending spree won't Rectify its years of manufacturing mistakes and they were right |
| 213 | 14:11.7 | 8.3 | наезд | Штаб-квартира Intel сверху, дрон медленно (8 с) — «I'm not so optimistic». **Подробно:** 8 с медленного дрона над штаб-квартирой — под «I'm not so optimistic» | Intel may still be able to turn this strategy around but based on their track record and entrenched mindset I'm not so optimistic |
| 214 | 14:20.0 | 5.0 | наезд | Вывеска AT&T на кирпичном фасаде (тизер следующего ролика) | another American Giant that has completely lost their way is AT&T check out this video |
| 215 | 14:25.0 | 2.3 | наезд | Шар-логотип AT&T ночью, силуэт прохожего → на 867,1 шар крупно (0,1 с) → анимация ухода в заставку | to learn more but until then I'm |

## Конечная заставка

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 216 | 14:27.2 | 4.8 | стоит | Конечная заставка: «SUBSCRIBE FOR MORE», два слота роликов на жёлтом | Harry and I'll see you guys on the next one |

## Визуальные события конкурента (для «кадр в кадр»)

Номера — планы из таблиц выше.

| Тип | Сколько | Где (план) | Как сделано |
|---|---|---|---|
| **Цитата на размытом кадре** | 8 | #10, #48, #82, #89, #144, #145, #171, #173 | Кадр со спикером размывается. Поверх — цитата белым шрифтом, слова по очереди закрашиваются оранжевой плашкой синхронно с голосом. Потом резкость возвращается. #173 тянется 28 с: три абзаца допечатываются один за другим |
| **Титр главы на кубе intel** | 3 | #21 «Chapter 1: IDM 2.0», #101 «Chapter 2: The Early Cracks», #147 «Chapter 3: Bad To Worse» | Из чёрного — синий куб-вывеска intel, на нём печатается титр. Тот же куб ещё 5 раз стоит перебивкой: #8, #12, #32, #35, стела #83 |
| **Печатная надпись-вопрос / дата** | 5 | #1 «March 23rd, 2021», #4 «A plan to save intel», #36–37 «Early 2021», #46 «What was his plan?», #48 «What even was IDM 2.0?» → «How is it going to save Intel?» | Тонкий белый шрифт по центру, печатается по буквам на живом фоне |
| **Счётчик денег** | 3 серии | #91–93 «$20,000,000,000» → «$100,000,000,000»; #130–131 «$20,000,000,000»; #198 «$10 billion» → «$100 billion» | Цифры набегают, фон часто размыт; счётчик идёт сквозь склейки |
| **Перечисление «$X billion in <место>»** | 1 серия, 11 планов | #187–198 (12:05–12:31) | Arizona → New Mexico → Oregon → Costa Rica → Ireland → Israel → итог $100 billion. Смена плана каждые 0,8–2,1 с, надпись перестраивается по буквам из одной в другую. **Самый динамичный кусок ролика** |
| **График акции карточкой** | 4 | #7 (Google Finance, вся история, 23.60 USD); #99 (TradingView поверх накладной, красная рамка на пике $64); #204 (поверх здания, красная рамка на падении до $20); #208 (CNBC: INTC против AMD) | Карточка въезжает поверх фона, ключевая точка обведена красной рамкой |
| **Диаграммы** | 2 | #64 3D-сектор «TSMC Global Foundry Market >50%»; #162 видеостена с круговыми | Сектор вырастает на размытом фоне, выноска с подписью |
| **Скриншот статьи + жёлтый маркер** | 12 | #23 (Википедия), #27, #113, #117, #120, #138, #156 (сайт TSMC), #170 (Apple), #199, #200, #201, #210 | Страница в виньетке, медленный наезд или скролл, нужные строки закрашиваются жёлтым (#201 — оранжевым). Самые длинные планы ролика (#117 — 18 с, #200 — 15 с) |
| **Новостной эфир как доказательство** | 7 | #49, #203 (Bloomberg); #87 (CNBC, «Senate advances bill…»); #152 (CNBC-интервью TSMC); #206 → #207 → #208 (CNBC «BREAKING NEWS» → «INTEL CEO PAT GELSINGER OUT» → «INTEL NAMES INTERIM CO-CEOS») | Эфир идёт как есть, с родными плашками; заставка «BREAKING NEWS» на 0,6 с работает как удар |
| **Карта** | 1 (+1) | #85 3D-карта мира ночью (США ↔ Азия, самолёты); #84 сенсорный стол-карта | Камера скользит по карте от США к Азии на «defend American chip superiority» |
| **3D-логотипы / моушн** | 6 | #30 чип «AI»; #53–54 GeForce RTX → бокс «AMD»; #73 SMIC на чипе; #33 «Wintel»; #205 логотип intel собирается из пикселей | Стоковая 3D-графика с логотипами конкурентов |
| **Штамп-крест** | 1 | #20 | За портретом Гелсингера вырастает красный «X» на «forced out» |
| **Цветовой акцент** | 4 | #16 (уход в ч/б на «that's not how it played out»), #17 (факел «Intel is in flames»), #19 (красные котировки), #119/#132/#188 (холодный ч/б-цех) | Цвет как смысл: ч/б = провал, красный = падение |
| **Уход в чёрное** | 9 | перед #8, #17, #22, #87, #101, #102, #147, #204; конец #100 | Перед поворотом и титром главы |
| **Засветки-переходы (light leak)** | ~7 | #31, #65 (белая вспышка), #115, #120, #123 (зелёный блик), #205 (персиковая) | Тёплая засветка вместо наплыва |
| **Архивные лица** | — | Джобс #24–26, Балмер #40, Байден #90, Свон #144–145, Чанг #153, Кук #171–172, #177 | Короткие куски выступлений, без нижних плашек (имя подписано только у Гелсингера, #2) |

## Повторяющиеся приёмы (что берём для «кадр в кадр»)

1. **Наплыв — основной стык** (≈ 40 % стыков). Ровный, 0,5–1 с. Даёт «документальное» спокойствие, но и низкую энергию:
   наплыв не считается рывком и не даёт удара.
2. **Цитата поверх размытого спикера, слова подсвечиваются по голосу** (8 раз). Это его главный «текстовый» приём:
   в кадре 6–28 с, и монотонность скрыта. У нас — живая сцена героя, цитата карточкой с подсветкой по словам. Не держать
   дольше 4–5 с без смены крупности.
3. **Куб intel — визуальный якорь.** Им открываются три главы с титром и 5 перебивок. У нас — свой повторяющийся
   объект-якорь (штаб-квартира / логотип), на него титр главы.
4. **Счётчик денег набегает цифрами** (3 серии). Тема «$100 млрд» держится на нём.
5. **Перечисление с перестройкой надписи по буквам** (#187–198) — смена 0,8–2,1 с. Это эталон для нашего правила
   «на перечислениях смена 1–2 с», и он его выполняет только здесь.
6. **Скриншот статьи + маркер + медленный наезд** (12 раз). Это его «доказательство», но и самые длинные и медленные
   планы (#117 — 18 с, #200 — 15 с, #201 — 10 с). У нас — та же функция короче: заголовок, маркер, удар, 2–3 с.
7. **График акции карточкой с красной рамкой на ключевой точке** (#99 пик $64, #204 дно $20). Взять как есть.
8. **Новостной эфир с плашкой** — финальный удар развязки (#206–208: BREAKING NEWS → «GELSINGER OUT» → «CO-CEOS»).
9. **Быстрая монтажная серия стока по 0,7–2 с** под перечисление действий: #56–61 (фабрика), #128–137 (стройка +
   счётчик), #187–197 (фабрики мира). Его пики энергии — ровно в этих местах.
10. **Метафорический кадр** вместо буквального: факел «в огне» (#17), красные котировки (#19), наводнение «спад» (#182),
    шоу дронов «хайп» (#137), карта «защита США» (#85).
11. **Уход в чёрное и ч/б на повороте** (#16, перед титрами глав).
12. **Повтор кадров** ради экономии: сцена CES с Гелсингером (#3 и #45), плата с пинцетом (#55 и #74), пластина
    (#86 и #161), процессор в перчатке (#104 и #127).
13. **Конец без визуального финала.** Мораль идёт под 16 с архивного интервью (#212) и 8 с дрона (#213), потом тизер AT&T.
    Это самое слабое место ролика: энергия главы 0.31.

**Хук (0:00–1:23) по шагам:** дата печатается (#1) → герой в студии с плашкой-именем (#2) → сцена CES (#3) → «A plan to
save intel» (#4) → кампус с дрона (#5) → зал (#6) → график 20 лет вбок (#7) → цитата героя (#10) → «IDM 2.0» (#11) →
вера всех (#13–15) → ч/б на «not how it played out» (#16) → чёрный → факел «Intel is in flames» (#17) → котировки (#19)
→ красный крест (#20) → титр «Chapter 1» (#21). Энергия хука 0:00–0:30 — 1.12, всего 12 склеек/мин: хук спокойный.

## Sources

- `raw/donors/`: исходник не скопирован; локально `…\scratchpad\l004_comp\video.mp4`, YouTube `DODTTHzUp1U` (в git не кладётся)
- `…\scratchpad\l004_comp\video.en.vtt`, `video.en-orig.vtt` (авто-субтитры YouTube)
- `production/L004/competitor/transcript.md`, `production/L004/competitor/structure.md`
- `production/L004/competitor/dynamics/` (скрипты, `comp_cuts_final.txt`, `cuts_manual_fix.txt`)
