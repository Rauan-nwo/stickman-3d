---
type: analysis
status: evergreen
tags: [l005, competitor, shot-for-shot, staging]
created: 2026-11-25
updated: 2026-11-25
sources: [sAABDnmn29Y/video.mp4, video.en.vtt, video.en-orig.vtt, video.info.json]
---

# L005 — конкурент план за планом: Investigate Money, «They Bought Nearly All the World's Silver. It Ended in Disaster»

Ролик 15:02 (902,32 с), 854×480, **25 к/с**, 22 558 кадров. Сделано 2026-11-25 тем же способом, что для L004
(`production/L004/competitor/shot_for_shot.md`). Транскрипт и главы — `transcript.md`, `structure.md`; динамика — `dynamics.md`.
Рекламы и конечной заставки нет: последние 8 с (14:54–15:02) — обычные кадры с всплывающими кнопками «лайк / Subscribe».

## Как делали

- **Стиль монтажа другой, чем у L004-конкурента.** Наплывов почти нет. Стыки жёсткие, плюс засветки, випы,
  размытие-«прицел» видоискателя. Поэтому ffmpeg `scene>0.3` нашёл уже 348 склеек (23,1/мин), а не 7,5/мин, как в L004.
- **Склейки (детекторы + глаза):**
  1. **Жёсткие.** Кандидаты ffmpeg + скачки `diff` из `analyze.py` (436 кандидатов). Фильтр по корреляции миниатюр за
     1–2 кадра до и после (< 0,55), как в L003/L004. Детектор наплывов `cuts.py` нашёл 4, уходов в чёрное — 0.
     После слияния близких (≤ 4 кадра) — 347 склеек.
  2. **Переходы, которые детектор жёстких не видит** — засветка, вип, размытие. Для них новый `trans2.py`: окно кадров
     i−k / i+k (k = 4…16), разные сцены на концах, нет склейки внутри. Нашлось 116 кандидатов, на каждого сделана полоска
     из 7 кадров (`strips/t00…t09.jpg`), все просмотрены глазами. Каждая подтверждённая склейка поставлена на кадр
     с наибольшим `diff` в ±12 кадрах.
  3. **Покадровый скан** соседних кадров (корреляция < 0,4 и через кадр < 0,5, не ближе 2 кадров к склейке). Окна
     по 12 кадров просмотрены глазами (`win.py`). Короткие планы < 0,8 с (52 шт.) проверены полосками по 8 кадров
     (`shortstrips.py`, `strips/short00…03.jpg`).
  4. **Итог правок глазами:**
     - **добавлено 50 склеек:** засветки, випы, размытия, 2 пропуска внутри длинных планов (2:11.5 тёмный зал, 2:18.6
       Каддафи) и часть серии макро купюры $1;
     - **11 склеек детектора возвращено** после слияния: серия макро купюры $1 (2:08.7–2:11.1, планы по 4–5 кадров) и 8:58.0;
     - **убрано 23 ложные склейки:**
       - 9 — в «прыгающем» кадре с мерцанием плёнки (4:57.9–5:00.5, стол трейдера);
       - 12 — в ч/б архиве толпы с царапинами и миганием (6:10.2–6:11.6);
       - 1 — засветка поверх той же карты Швейцарии (4:34.6, #127): по правилу L003/L004 это **событие, а не склейка**;
       - 1 — прохожий на переднем плане, тот же кадр (8:52.2).

  Итог: **386 склеек, 387 планов**. Вся история (0:00–15:02.3) — **25,7 склейки/мин**, средний план **2,33 с**, медиана
  2,20 с, самый длинный 9,96 с (#361, график 2000–2026). Планов > 5 с — 21, > 6 с — 11, > 8 с — 1; < 1 с — 74, < 0,5 с — 30.
  Список кадров — `dynamics/comp_cuts_final.txt` (секунды — `cuts_sec.txt`), ручные правки — `dynamics/cuts_manual_fix.txt`.
  Классификатор стыков `shots.py`: жёсткие 291, вип 62, вспышка-засветка 19, зум 14.
- **Картинка.** На каждый план — 3 кадра (начало, середина, конец) с подписью слова, звучащего в этот момент (тайминг слов
  из `video.en-orig.vtt`). 25 листов `sheets/s00…s24.jpg` просмотрены глазами. Планы > 6 с дополнительно разложены по кадру
  в секунду (`long00…01.jpg`) и описаны подробнее (**Подробно:**). Описания — `dynamics/sfs_desc.txt`, таблицы собирает
  `sfs_table.py`.
- **Камера** — базовое движение плана и число рывков по `final.py`. Это детектор, а не глаза. У стока и архива «пан» и
  «наезд» часто означают движение внутри исходника. У фото — это наезд или проезд, сделанный монтажёром.
- **Текст** — слова авто-субтитров, начало которых попадает в план. Орфография авто-субтитров («Botch» = Bache) не исправлена.

Обозначения: «→» внутри описания — смена внутри плана (переход входа или выхода, всплывающая надпись). Время — начало плана.
**Границы глав** взяты из описания ролика (`video.info.json`) и сдвинуты на стык плана у первого слова главы
(`dynamics/chapters.json`). На экране у него глав нет: ни титров, ни номеров. После хука идёт заставка канала (#20).

## Глава 1 — Хук: паника 27.03.1980, $1 млн в минуту, три вопроса, заставка канала (0:00.0–0:47.6)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 1 | 0:00.0 | 2.5 | пан | Панорама Манхэттена с башнями-близнецами; печатается «MARCH 27, 1980» | March 27th, 1980. |
| 2 | 0:02.5 | 1.6 | стоит, рывков 1 | Снизу: бизнесмены идут на фоне башен-близнецов; дата «1980» уходит, вип вбок | Around 10:00 in the morning, panic |
| 3 | 0:04.2 | 1.2 | пан, рывков 1 | Торговый зал (архив): люди бегут, бумажки на полу | broke out on Wall Street. |
| 4 | 0:05.4 | 1.1 | стоит | Торговый зал сверху, общий план (архив 80-х) | In a single |
| 5 | 0:06.4 | 1.1 | тилт | Брокеры у телефонов на стене → «прицел» видоискателя, кадр размывается (переход) | day, two of |
| 6 | 0:07.6 | 2.0 | тилт, рывков 1 | Ч/б: двое Хантов приносят присягу на слушаниях; засветка | the richest men in America lost more |
| 7 | 0:09.6 | 2.4 | стоит, рывков 2 | Горящие доллары крупно (сток) | than $1 billion. That's |
| 8 | 0:12.0 | 3.4 | отъезд, рывков 1 | Вип → купюра $100 наплывом поверх паники: брокера уносят на руках | roughly $1 million every minute. |
| 9 | 0:15.3 | 5.8 | отъезд, рывков 1 | Засветка-полоса → карточки-портреты «NELSON BUNKER HUNT» и «WILLIAM HERBERT HUNT» на фактуре, красная вспышка на Банкере | Their names were Nelson Bunker Hunt and William Herbert Hunt. Just a few years earlier, they had come |
| 10 | 0:21.1 | 1.6 | тилт, рывков 1 | Белая вспышка → серебряные слитки на поддонах, проезд | within reach of controlling the world's |
| 11 | 0:22.8 | 1.6 | тилт | Слитки на стеллажах, проезд | silver market. |
| 12 | 0:24.3 | 2.3 | пан, рывков 1 | Торговый зал, толпа (архив); вип на выходе | But, something else matters even more. |
| 13 | 0:26.6 | 2.6 | стоит, рывков 1 | Размытый переход → 3D: гигантская костяшка домино падает на статую Свободы (Google Earth) | They made the financial system shudder and scramble |
| 14 | 0:29.3 | 1.8 | стоит | Игровое кино: двое в жилетах у терминалов в торговом зале | to defend itself. [music] How |
| 15 | 0:31.1 | 2.2 | наезд | Белая вспышка → Ханты на слушаниях улыбаются (цвет) | did two Texas billionaires come so close |
| 16 | 0:33.3 | 2.1 | наезд, рывков 1 | Торговый зал общий план (архив, тёплый тон) | to beating Wall Street? Why, |
| 17 | 0:35.4 | 4.4 | отъезд, рывков 2 | График цены серебра 1979–80 поверх фото купюры: линия рисуется, камера едет | at the decisive moment, did the rules of the game suddenly change? And |
| 18 | 0:39.8 | 3.1 | наезд, рывков 1 | Вип → здание ФРС (Eccles), вип на выходе | why, decades later, has this story become relevant |
| 19 | 0:42.9 | 2.1 | наезд | Силуэт человека на фоне горящего дома (метафора краха) | all over again? |
| 20 | 0:45.0 | 2.6 | наезд, рывков 1 | Заставка канала «INVESTIGATE MONEY» (золотой 3D-логотип) | To understand |

## Глава 2 — Наследство Х. Л. Ханта: недоверие к банкам, два брата (0:47.6–1:48.6)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 21 | 0:47.6 | 2.2 | наезд, рывков 1 | Ч/б фото: Х. Л. Хант с медалью в руке (тонировано) | the Hunt brothers' true motives, |
| 22 | 0:49.8 | 2.2 | стоит | Особняк Ханта: фото в рамке поверх размытого фона, пара выходит из дома | you first have to understand their father. |
| 23 | 0:52.0 | 2.5 | стоит, рывков 1 | Х. Л. Хант за столом; плашка «HAROLDSON LAFAYETTE HUNT»; вип | Haroldson Lafayette Hunt started out as a poor |
| 24 | 0:54.5 | 1.6 | пан | Тёмный кадр, в окошке проступает всадник в пустыне | farmer. As the legend |
| 25 | 0:56.1 | 0.7 | наезд | Ч/б: бурение, рабочие у вышки; засветка | goes, |
| 26 | 0:56.8 | 2.0 | стоит | Ч/б нефтяная вышка снизу, металлоконструкции; засветка | he won his first oil well in a game |
| 27 | 0:58.8 | 2.8 | пан | Покер сверху: руки, карты, купюры; печатается «1948» | of poker. And by 1948, Fortune |
| 28 | 1:01.6 | 1.9 | стоит | Игровое кино: мужчина читает газету в баре; «1948» | magazine was already calling |
| 29 | 1:03.6 | 2.7 | пан, рывков 1 | Газетная вырезка «The amazing one-man war this Texan billionaire is waging» | him one of the richest men in America. |
| 30 | 1:06.2 | 2.5 | наезд, рывков 2 | Старый Х. Л. Хант за столом в ресторане (архив, цвет) | But, the most important inheritance he left his sons |
| 31 | 1:08.7 | 1.8 | отъезд, рывков 1 | Размытый вип → человек в плаще стоит на горе из купюр (коллаж) | wasn't money. It was a world |
| 32 | 1:10.6 | 1.0 | наезд | Размытые люди у джипа (переход) | view. |
| 33 | 1:11.6 | 0.5 | отъезд | Офис за стеклом, человек у окна (переход) | He didn't |
| 34 | 1:12.1 | 0.7 | тилт | Силуэты толпы на улице в контровом свете (сток) | trust banks. |
| 35 | 1:12.8 | 0.6 | пан | Толпа идёт по улице в сумерках | He didn't |
| 36 | 1:13.3 | 0.7 | стоит | Пригород: дома, проезжает машина | trust the government. |
| 37 | 1:14.0 | 0.6 | наезд | Из чёрного — бронзовые буквы «WALL ST» |  |
| 38 | 1:14.6 | 0.5 | тилт, рывков 1 | Фасад NYSE с флагами; рябь-искажение (переход) | And he considered |
| 39 | 1:15.1 | 3.8 | наезд, рывков 1 | Горящая куча долларов (метафора «бумажных денег») | paper money a promise that one day might be broken. [music] The |
| 40 | 1:18.8 | 3.4 | стоит | ТВ-интервью: Банкер Хант, плашка «NELSON BUNKER HUNT interviewed Jan 1980» → «прицел» видоискателя | older brother, Bunker, didn't look like a billionaire at all. He |
| 41 | 1:22.2 | 6.0 | отъезд, рывков 1 | Из размытия — ч/б фото Банкера в кресле. **Подробно:** 6 с одного фото под описание характера, в конце — видоискатель | wore plain suits, drove his own car, and preferred to live without any show of luxury. His |
| 42 | 1:28.2 | 3.1 | пан | ТВ-интервью: Херберт Хант → видоискатель | younger brother, Herbert, was the complete opposite. [music] A |
| 43 | 1:31.3 | 5.0 | отъезд | Херберт у микрофонов на слушаниях (цвет); красная вспышка | quiet, calculating man who handled the financial side of the family empire. |
| 44 | 1:36.3 | 1.9 | стоит | Белая вспышка → серебряная монета в пальцах | They didn't need to get any richer. But, |
| 45 | 1:38.2 | 2.5 | наезд | Ч/б фото: два брата улыбаются; плашка «TWO BROTHERS» | very soon, the brothers would face a question |
| 46 | 1:40.7 | 2.6 | отъезд, рывков 1 | Трое Хантов в костюмах спускаются по ступеням с сумками | that would change their whole lives. What |
| 47 | 1:43.3 | 2.8 | отъезд | Белый дом | do you do if the government can change the rules of the game at |
| 48 | 1:46.1 | 2.5 | стоит, рывков 1 | Руки подписывают чеки на столе → плёночная рамка (переход) | any Over the course |

## Глава 3 — Два удара: Ливия 1961→1973, Никсон 15.08.1971 (1:48.6–3:26.4)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 49 | 1:48.6 | 3.4 | стоит, рывков 1 | Плёночная рамка → засвеченное ч/б фото братьев | of a few years, the Hunt brothers lived through two events that |
| 50 | 1:52.0 | 2.8 | отъезд, рывков 3 | Капитолий ночью; уход в чёрное | changed their relationship with money forever. |
| 51 | 1:54.9 | 2.6 | стоит | Из чёрного — флаг Ливии на закате; «1961» | The The blow came from Libya. In 1961, |
| 52 | 1:57.4 | 2.2 | отъезд | Боевик у пулемёта на пикапе (Al Jazeera); «1961» | Bunker Hunt did something |
| 53 | 1:59.6 | 2.5 | наезд | Факелы нефтепромысла; «1961» | almost impossible. He secured the |
| 54 | 2:02.1 | 3.0 | пан, рывков 1 | Нефтепромысел в пустыне (Al Jazeera) | rights to one of the largest oil fields in the world |
| 55 | 2:05.1 | 1.8 | пан | Факел НПЗ над городом | in the North African country of |
| 56 | 2:06.9 | 1.8 | отъезд | Город (Триполи) с флагом Ливии | Libya. For a time, |
| 57 | 2:08.7 | 0.2 | короткий | Макро купюры $1 (серия по 0,2 с): печать казначейства |  |
| 58 | 2:08.9 | 0.2 | короткий | Макро $1: «1» и номер «B561» | by some |
| 59 | 2:09.1 | 0.2 | короткий | Макро $1: «THIS NOTE IS LEGAL TENDER» |  |
| 60 | 2:09.3 | 0.2 | короткий | Макро $1: Вашингтон |  |
| 61 | 2:09.4 | 0.2 | короткий | Макро $1: подпись Гайтнера | estimates, |
| 62 | 2:09.6 | 0.2 | короткий | Макро $1: «1» с листьями |  |
| 63 | 2:09.8 | 0.2 | короткий | Макро $1: «1» крупно |  |
| 64 | 2:09.9 | 0.2 | короткий | Макро $1: «SERIES 2009 / DOLLAR» |  |
| 65 | 2:10.1 | 0.2 | короткий | Макро $1: «THE UNITED … LEGAL TENDER» |  |
| 66 | 2:10.3 | 0.2 | короткий | Макро $1: «IN GOD WE TRUST / ONE» | that |
| 67 | 2:10.4 | 0.2 | короткий | Макро $1: пирамида с глазом | discovery |
| 68 | 2:10.6 | 0.2 | короткий | Макро $1: «ONE» |  |
| 69 | 2:10.8 | 0.2 | короткий | Макро $1: орёл |  |
| 70 | 2:10.9 | 0.2 | короткий | Макро $1: «ONE» крупно |  |
| 71 | 2:11.1 | 0.4 | отъезд | Засветка по «ONE» | made him |
| 72 | 2:11.5 | 3.0 | отъезд | Тёмный зал: мужчины спиной за столом под картиной (заседание) | the richest private individual on the planet. |
| 73 | 2:14.6 | 0.8 | стоит, рывков 1 | Флаг Ливии на фоне камуфляжа; «1969» | But in 1969, |
| 74 | 2:15.3 | 1.6 | тилт, рывков 2 | Человек в куфии (сепия); «1969» | Colonel Muammar |
| 75 | 2:16.9 | 1.6 | пан, рывков 2 | Силуэт с поднятым кулаком на закате; «1969» | Gaddafi came to power in |
| 76 | 2:18.6 | 3.6 | пан | Каддафи в интервью, рука у лица (архив) | Libya. For a few years, everything stayed the same. |
| 77 | 2:22.2 | 1.8 | пан | Набережная с колоннами-трубами; «JUNE 11, 1973» | And then, on June 11th, 1973, |
| 78 | 2:24.0 | 1.7 | наезд | НПЗ с красно-белой трубой; «JUNE 11, 1973» | the Libyan |
| 79 | 2:25.7 | 7.2 | тилт, рывков 1 | Каддафи на встрече с африканскими лидерами (архив); «JUNE 11, 1973». **Подробно:** 7,2 с: группа идёт к шатру, в конце Каддафи крупнее с соседом; на «slap in the face to America» | government nationalized Bunker Hunt's stake. Gaddafi openly called it a slap in the face to America. |
| 80 | 2:32.9 | 1.2 | пан | Руки с документом (подписание) | With a single stroke of |
| 81 | 2:34.1 | 1.2 | отъезд | Телетайп «NSA have intercepted…», красный маркер обводит строки | the pen, the billionaire |
| 82 | 2:35.4 | 4.2 | пан | Вип → карточка на карте: фото Банкера Ханта + карта Ливии «8 MILLION ACRES LIBYA», точки месторождений, искры | lost a huge part [music] of his fortune. But there was a second blow, |
| 83 | 2:39.6 | 3.7 | стоит | Лондон 1971: улица, красный автобус; «AUGUST 15, 1971» | and it was no less painful. On August 15th, 1971, |
| 84 | 2:43.3 | 6.0 | наезд | Горящий ламповый телевизор в пустыне, на экране Никсон; «AUGUST 15, 1971». **Подробно:** 6 с одного кадра — камера наезжает на экран | President Richard Nixon announced that the dollar could no longer be exchanged for gold. |
| 85 | 2:49.3 | 2.3 | пан | Через плечо: люди смотрят ТВ (архив) | For most Americans, almost nothing changed. |
| 86 | 2:51.6 | 2.3 | пан | Биржевой зал сверху (архив 70-х) | But the Hunt brothers immediately understood |
| 87 | 2:53.9 | 2.0 | наезд | Ч/б: обмен у окошка банка, руки | what the decision meant. |
| 88 | 2:55.8 | 4.8 | тилт | Ч/б: кассирша у аппарата → бумага улетает | From that day on, the dollar no longer rested on gold, only on trust |
| 89 | 3:00.6 | 2.7 | пан, рывков 2 | Рука у стеллажа золотых слитков в хранилище | in the government. It was a strange situation. |
| 90 | 3:03.3 | 2.4 | наезд | Конная статуя на фоне неба | One government had just shown that it could take |
| 91 | 3:05.8 | 2.2 | наезд, рывков 3 | Капитолий днём → засветка | away your property, the other that it |
| 92 | 3:08.0 | 3.0 | тилт | Засветка → старая купюра $1 (Silver Certificate) | could change the rules of money at any moment. |
| 93 | 3:10.9 | 2.6 | тилт | Медаль «THE HUNT BROTHERS» вращается | After that, the brothers made a decision. |
| 94 | 3:13.5 | 0.8 | стоит | Стена с плакатом Каддафи, машины (таймлапс) | They needed an asset |
| 95 | 3:14.3 | 1.7 | стоит | Коллаж: Каддафи-плакат на фоне поля | that neither Gaddafi nor |
| 96 | 3:16.0 | 1.7 | тилт | Никсон за столом в рамке ТВ → размытие | Nixon could take away, |
| 97 | 3:17.7 | 1.4 | тилт, рывков 1 | Вип → серебряные слитки крупно | something real, physical, |
| 98 | 3:19.1 | 1.4 | тилт | Слитки KGHM на поддонах, проезд | something you could |
| 99 | 3:20.5 | 2.6 | отъезд | Ч/б фото Х. Л. Ханта с медалью (повтор) | hold in your hands, keep in your own safe, |
| 100 | 3:23.2 | 3.3 | пан, рывков 2 | Карта: самолёт летит из США в Швейцарию, флажки | and if need be, move to another country. At |

## Глава 4 — Почему серебро: золото запрещено, рынок мал, металл, а не бумага (3:26.4–4:54.1)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 101 | 3:26.4 | 1.8 | стоит | Мульт 50-х: рука передаёт стопку золотых монет | first, the brothers looked at gold. |
| 102 | 3:28.2 | 2.7 | стоит, рывков 1 | Мульт: монеты сыплются в ящик-сейф | But in the early 1970s, private |
| 103 | 3:30.9 | 3.0 | отъезд | Игровое кино: мужчина с сигарой в кресле, красный галстук | individuals in the US still weren't allowed to freely |
| 104 | 3:34.0 | 2.5 | тилт | Золотые слитки рядами, проезд | own large stockpiles of gold. The |
| 105 | 3:36.5 | 3.6 | пан | Рузвельт подписывает указ (колоризованный архив) | laws passed back under Roosevelt stood in the way. That |
| 106 | 3:40.0 | 2.3 | стоит | Серебряные слитки Royal Mint 1000 g на чёрном | was when they turned [music] their attention to silver. |
| 107 | 3:42.3 | 1.9 | стоит | Серебряные монеты россыпью | Silver was the gold of ordinary |
| 108 | 3:44.2 | 3.4 | пан | Рулон монет высыпается на стол | people. Within reach of everyday families, it was |
| 109 | 3:47.7 | 2.4 | отъезд | Ретро-касса: продавец заворачивает покупку | kept not in bank vaults, but at home, |
| 110 | 3:50.1 | 1.3 | наезд | Кольцо в пальцах | in rings, dinnerware, |
| 111 | 3:51.4 | 0.6 | тилт | Сервировка: рука кладёт серебряную вилку |  |
| 112 | 3:52.0 | 3.0 | пан, рывков 2 | Серебряный доллар «Морган» в ладони | and coins. But, silver had one more important |
| 113 | 3:55.0 | 1.8 | наезд | Засветка → самородки серебра на чёрном | [music] property. Its global |
| 114 | 3:56.8 | 3.7 | пан | Слиток-сертификат «ONE HUNDRED THOUSAND… CANTON OH», проезд | market was dozens of times smaller than the market for gold, |
| 115 | 4:00.5 | 1.9 | пан | Торговый зал: бегущие люди (архив) | which meant that a wealthy enough player |
| 116 | 4:02.4 | 4.5 | пан | Торговый зал сверху (архив 80-х) | could, in theory, buy up a significant share of all the available metal |
| 117 | 4:06.9 | 2.4 | тилт | Табло котировок на здании | and start dictating the price. And |
| 118 | 4:09.3 | 2.2 | наезд | Засветка → Ханты улыбаются на слушаниях | that is exactly what the Hunt brothers decided |
| 119 | 4:11.5 | 2.0 | пан, рывков 1 | Зелёный экран котировок → вип → толпа брокеров | to test. They began methodically |
| 120 | 4:13.5 | 1.2 | пан | Торговый зал сверху (повтор) | buying up silver. |
| 121 | 4:14.7 | 2.6 | наезд | Табло цен «LIMIT 5000» | But, unlike most speculators, the |
| 122 | 4:17.3 | 1.4 | наезд | Ханты рядом с женщиной в очках (архив, цвет) | brothers had no intention |
| 123 | 4:18.7 | 5.1 | наезд | Ханты сидят (архив, цвет), засветка | of trading paper contracts. When a contract neared its expiration, they said, |
| 124 | 4:23.8 | 4.0 | отъезд | Серебряные слитки грудой | "Deliver the metal, the real thing, physical." Trucks |
| 125 | 4:27.8 | 2.6 | отъезд, рывков 1 | Вип → погрузка слитков погрузчиком в грузовик | loaded with bars left the exchange warehouses |
| 126 | 4:30.4 | 2.7 | отъезд | Склад: стеллажи слитков, погрузчик | and headed for their private safes. The |
| 127 | 4:33.1 | 4.0 | стоит, рывков 1 | Карта Европы: Швейцария зелёным, летят «BOEING 707»; засветка поверх (событие, не склейка) | brothers moved most of their silver to Switzerland and London, far |
| 128 | 4:37.2 | 1.2 | стоит | Улица к Капитолию | from American regulators. |
| 129 | 4:38.3 | 1.2 | наезд, рывков 1 | Из машины: окно, деревья (точка зрения) | After Libya, |
| 130 | 4:39.6 | 1.2 | тилт, рывков 1 | Глаза в очках крупно (бирюзовый тон) | they no longer |
| 131 | 4:40.8 | 2.6 | пан, рывков 4 | Размытие → засветка → человек в очках | trusted the government to safeguard their wealth. |
| 132 | 4:43.4 | 5.6 | пан, рывков 3 | Архив в рамке: рабочие грузят слитки (тонированный) | At that point, the brothers still didn't know that an ordinary purchase of silver would very soon |
| 133 | 4:49.0 | 2.6 | пан | Статуя Франклина у здания с флагами США | turn into the biggest showdown with America's |
| 134 | 4:51.6 | 2.6 | стоит | Капитолий днём → размытие | financial system. The |

## Глава 5 — Первая скупка: <$3, 20→55 млн унц., $7, Мексика, $4 (4:54.1–5:53.6)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 135 | 4:54.2 | 0.7 | пан | Видоискатель → рука с часами на столе | buying began |
| 136 | 4:54.9 | 2.4 | стоит | Стол трейдера, бланки «BUY/SELL» | in late 1973, when |
| 137 | 4:57.2 | 3.7 | наезд, рывков 1 | Засветка → график цены серебра 1973 на тёмной мятой бумаге | silver cost less than $3.00 an oz. The first big |
| 138 | 5:00.9 | 3.4 | наезд, рывков 1 | Пролёт вдоль линии графика → куча серебра, всплывает «200 MILLION OUNCES» | order, nearly 20 million oz. Within |
| 139 | 5:04.3 | 4.2 | тилт, рывков 1 | Вип → график цены поверх слитков | a few months, the brothers held around 55 million oz, almost |
| 140 | 5:08.5 | 3.5 | пан | График поверх слитков, плашка «55 MILLION Ounces» | 8% of [music] the world's annual output. |
| 141 | 5:12.0 | 2.3 | пан, рывков 2 | Руки поднимают слиток | The result wasn't long in coming. The price |
| 142 | 5:14.3 | 2.2 | отъезд, рывков 1 | Старый монитор котировок (архив) | of silver more than doubled |
| 143 | 5:16.4 | 3.1 | тилт | Руки раскладывают монеты; «AN OUNCE 7$» | to nearly $7.00 an oz. And that was |
| 144 | 5:19.5 | 3.0 | пан | Торговый зал, толпа (архив) | when the system got worried for the first time. |
| 145 | 5:22.5 | 2.2 | отъезд | Засветка → флаг Мексики | The government of Mexico stepped in, one |
| 146 | 5:24.6 | 2.7 | пан | Монетный двор: монеты сыплются в бункер | of the largest silver producers. |
| 147 | 5:27.3 | 1.2 | наезд | Ч/б: слитки стопками | It dumped enormous |
| 148 | 5:28.6 | 2.9 | пан, рывков 2 | Ч/б: слитки на конвейере | state reserves of the metal onto the market. The |
| 149 | 5:31.5 | 2.5 | наезд | Ч/б: водопад монет | price crashed back almost immediately |
| 150 | 5:34.0 | 3.4 | отъезд | Ч/б немое кино: кассир пересчитывает деньги; «AN OUNCE 4$» | to about $4.00. It was an unmistakable |
| 151 | 5:37.3 | 2.2 | наезд | Купюра $1 горит от зажигалки («Enough») | signal, "Enough." |
| 152 | 5:39.5 | 1.0 | стоит | Небоскрёбы снизу, тень-крест | Most investors would |
| 153 | 5:40.6 | 0.6 | пан | Табло «MARKET OPEN» (NYSE) | have stopped there, |
| 154 | 5:41.2 | 0.7 | наезд, рывков 1 | Игровое кино: брокеры в офисе | locked |
| 155 | 5:41.8 | 0.8 | тилт | Зал NYSE сверху | in their profit, |
| 156 | 5:42.6 | 0.7 | наезд | Бегущая строка котировок | and walked |
| 157 | 5:43.4 | 1.0 | тилт | Толпа брокеров (игровое кино) | away. But, |
| 158 | 5:44.3 | 3.2 | пан | Игровое кино: человек перед комиссией в зале | the Hunt brothers saw something completely different. |
| 159 | 5:47.5 | 6.1 | отъезд, рывков 1 | Слитки в сейфе, рука в белой перчатке берёт слиток («doubled down»). **Подробно:** 6 с: рука трижды тянется к стопке | If silver had gotten cheap again, that meant they could buy even more, and they doubled down. |

## Глава 6 — Саудиты и серебряная лихорадка: 200 млн унц., $6→$50, ложки и плавильни (5:53.6–7:10.2)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 160 | 5:53.6 | 6.6 | стоит, рывков 1 | Помехи → документ следствия «International Metals Investment Co.», жёлтый маркер. **Подробно:** 6,6 с: маркер закрашивает название компании, камера скользит по тексту | Soon, they gained powerful allies. According to investigators, the Hunts were joined by members of the Saudi |
| 161 | 6:00.2 | 1.6 | наезд | Архив: саудиты в белых одеждах идут | royal family and several |
| 162 | 6:01.8 | 2.2 | пан, рывков 3 | Саудиты крупно | large brokerage houses. This |
| 163 | 6:04.0 | 0.8 | пан | Ч/б архив: толпа на бирже | was no longer |
| 164 | 6:04.9 | 2.2 | отъезд, рывков 2 | Ч/б: брокеры кричат | the gamble of two eccentric Texans. |
| 165 | 6:07.0 | 1.9 | пан | Ч/б: торговцы у стойки | It was a private financial alliance |
| 166 | 6:09.0 | 3.5 | пан, рывков 3 | Ч/б: толпа (плёнка с царапинами и миганием) | that had thrown down a challenge to Wall Street. |
| 167 | 6:12.4 | 2.2 | стоит, рывков 1 | Вашингтон: мемориал Джефферсона; «1979» | By the end of 1979, the Hunts |
| 168 | 6:14.6 | 0.9 | наезд, рывков 1 | Газетное фото: Ханты с женщиной | and their allies |
| 169 | 6:15.6 | 1.8 | наезд, рывков 1 | Газетная полоса, всплывает «200 MILLION OUNCES OF SILVER» | controlled around 200 |
| 170 | 6:17.4 | 2.3 | пан | Хранилище: слитки в лотках, «200 MILLION OUNCES OF SILVER» | million oz of silver, nearly |
| 171 | 6:19.7 | 1.1 | отъезд | Склад слитков, погрузчик; надпись остаётся | a third of all the |
| 172 | 6:20.8 | 1.3 | наезд | Погрузчик в проходе хранилища | world's privately held |
| 173 | 6:22.0 | 1.5 | тилт, рывков 1 | Проход хранилища со слитками | stockpiles. |
| 174 | 6:23.5 | 3.2 | наезд, рывков 1 | Вип → торговый зал NYSE сверху (цвет) | And the market reacted exactly as the brothers |
| 175 | 6:26.8 | 2.0 | тилт | Ч/б фото: Хант сидит | had counted on. At the start |
| 176 | 6:28.8 | 0.4 | наезд | Газета «SILVER A…» с таблицей цен | of 1979, |
| 177 | 6:29.1 | 0.1 | короткий | Газеты «Trade in Silver Futures» → «Silver's Plunge And Brings…» |  |
| 178 | 6:29.2 | 1.2 | наезд | Газета «Hunts Again Charged in 1979-80 Silver Deals», крупно |  |
| 179 | 6:30.4 | 1.0 | отъезд, рывков 1 | Та же полоса общим планом | an oz of silver cost |
| 180 | 6:31.5 | 5.6 | тилт | Карточка «1979: JANUARY $6 / SEPTEMBER $20 / DECEMBER $30» с кубом слитков; вип на выходе | about $6. By the fall, already more than $15. And |
| 181 | 6:37.1 | 2.9 | пан | График цены на тёмном (растёт) | on January 18th, 1980, the price |
| 182 | 6:40.0 | 2.7 | стоит | График доходит до пика, «OUNCE 50$» | reached nearly $50 an oz. |
| 183 | 6:42.7 | 3.7 | стоит, рывков 2 | Купюра в синем тоне «IN GOD WE TRUST», красный ноготь | In less than a year, silver had risen more than eight times |
| 184 | 6:46.4 | 1.0 | стоит | Синие кресла (размытый зал) | over. [music] |
| 185 | 6:47.4 | 3.3 | наезд | Газета «Silver Fever Infecting Investors» с графиком | America was gripped by a genuine silver fever. |
| 186 | 6:50.7 | 2.4 | пан | Ювелирный магазин 1980: пара у прилавка | People carried anything that contained the precious |
| 187 | 6:53.1 | 1.8 | пан | Магазин общим планом, покупатели | metal to the buyers. Grandmother's |
| 188 | 6:54.9 | 1.6 | тилт | Ряд серебряных ложек, рука | teaspoons, [music] wedding |
| 189 | 6:56.5 | 1.2 | стоит | Кольцо в коробочке | rings, family |
| 190 | 6:57.7 | 1.6 | тилт, рывков 1 | Серебряная маслёнка в руках | dinnerware that was 100 |
| 191 | 6:59.2 | 2.0 | стоит | Сундук с монетами и украшениями | years old and more. |
| 192 | 7:01.2 | 1.1 | пан | Плавка: брусок выходит из формы, вспышка | In jewelry workshops, |
| 193 | 7:02.3 | 1.8 | отъезд | Ч/б плавильня: мастер, искры | the melting furnaces |
| 194 | 7:04.2 | 1.5 | пан | Ч/б: штамп по слитку; засветка | ran without stopping. |
| 195 | 7:05.6 | 1.6 | стоит | Тигель с горелкой | Family heirlooms turned into |
| 196 | 7:07.3 | 0.7 | наезд | Разлив расплава в изложницу (красный) | faceless bars |
| 197 | 7:08.0 | 2.2 | пан | Серебряные слитки на камне | in a matter of minutes. But, |

## Глава 7 — Удар по промышленности: Ilford, Tiffany, «герои против Уолл-стрит» (7:10.2–8:06.8)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 198 | 7:10.2 | 3.4 | пан | Руки поднимают слиток Engelhard | silver wasn't getting more expensive only for collectors. |
| 199 | 7:13.7 | 2.7 | наезд | Цилиндры-слитки на стеллаже с номерами | It was a vital industrial metal. One |
| 200 | 7:16.4 | 2.1 | тилт | Ч/б фото здания Ilford → вип | of the first to feel it was the British company |
| 201 | 7:18.4 | 1.1 | тилт, рывков 1 | Коробки плёнки ILFORD HP5 / FP4 | Ilford, |
| 202 | 7:19.6 | 1.0 | пан | Руки в перчатках у фотоаппарата | the largest maker |
| 203 | 7:20.6 | 1.5 | наезд, рывков 1 | Красный свет фотолаборатории: ванночка | of photographic film. |
| 204 | 7:22.1 | 0.7 | тилт, рывков 1 | Ванна с раствором | Silver |
| 205 | 7:22.8 | 1.6 | пан, рывков 1 | Гальваническая установка | became so expensive that production |
| 206 | 7:24.4 | 1.5 | тилт | Серебряные гранулы | turned unprofitable |
| 207 | 7:25.9 | 3.8 | наезд, рывков 3 | Лондон 70-х: толпа на улице | and layoffs began. It was almost absurd. |
| 208 | 7:29.6 | 2.8 | пан, рывков 1 | Уличный рынок → вип | Workers in England were losing their jobs |
| 209 | 7:32.4 | 2.7 | пан | Ч/б: Ханты на слушаниях, табличка «W.H. Hunt» | because two Texas billionaires were buying up |
| 210 | 7:35.2 | 2.6 | пан | Поддон со слитками на погрузчике | metal thousands of miles away. Even |
| 211 | 7:37.8 | 1.0 | тилт | Вход Tiffany & Co. | the famous jewelry |
| 212 | 7:38.8 | 1.8 | пан | 5-я авеню, вывеска Tiffany | house Tiffany took out a full |
| 213 | 7:40.5 | 2.1 | тилт | Стена «TIFFANY & CO.» → вип | page in the New York Times to publicly |
| 214 | 7:42.6 | 2.6 | тилт, рывков 1 | Вип → газета «Gold and Silver Selling at a Fever Pitch» | condemn the actions of the Hunt brothers. |
| 215 | 7:45.2 | 2.8 | наезд, рывков 1 | Газетное фото: скупщик и клиенты; засветка | To business, they had become a threat, [music] |
| 216 | 7:48.0 | 3.2 | стоит | Банкет: богатая публика за столами | but to many ordinary Americans, the opposite, |
| 217 | 7:51.2 | 1.2 | стоит | Тёмный кадр: портфель, шаг (игровое кино) | heroes. |
| 218 | 7:52.4 | 2.6 | тилт | Башни-близнецы снизу | From the outside, it looked simple. Two [music] Texans |
| 219 | 7:55.0 | 4.2 | стоит | Коллаж: Ханты, слитки, деньги | had finally challenged Wall Street, the banks, and a financial system |
| 220 | 7:59.1 | 5.1 | тилт | Купюры в кассе (тёплый тон) | that had been debasing money for years [music] through inflation. And for a while, it seemed |
| 221 | 8:04.2 | 2.8 | наезд, рывков 1 | Размытие → ч/б фото двух мужчин с газетой | they really were But |

## Глава 8 — Уолл-стрит в углу: шорт банков, комитет COMEX, Бриммер (8:06.8–9:56.2)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 222 | 8:07.0 | 2.9 | пан | Видоискатель → указатель «BROAD ST / WALL ST» | Wall Street could no longer ignore it. Financiers |
| 223 | 8:09.9 | 1.0 | наезд | Архив в рамке: брокер на телефоне | saw |
| 224 | 8:10.9 | 1.8 | пан | Архив в рамке: женщина на телефоне | what the public didn't. A great |
| 225 | 8:12.7 | 2.3 | отъезд | Архив в рамке: операционистка у терминала | many banks had sold silver short. |
| 226 | 8:15.0 | 2.9 | тилт | Слитки «PLATA», проезд | They'd promised to deliver metal they didn't have. |
| 227 | 8:17.9 | 6.1 | стоит, рывков 1 | Табло котировок → поверх портреты Банкера и Херберта, красная вспышка. **Подробно:** 6,2 с: 3,5 с табло, затем портреты, на «or admit default» красная вспышка | And to make good on those promises, they would have to either buy silver from the Hunts at $50 or admit |
| 228 | 8:24.0 | 2.9 | пан, рывков 1 | Засветка → рука с надписью «CRISIS» на пачке долларов | default. It turned out the brothers had cornered |
| 229 | 8:26.9 | 1.0 | стоит | Торговый зал сверху | not just the |
| 230 | 8:27.9 | 1.3 | пан | Брокеры у телефонов (повтор) | metal market. They had |
| 231 | 8:29.2 | 1.8 | тилт | Брокеры в наушниках | cornered the entire financial |
| 232 | 8:31.0 | 0.8 | пан | Брокеры у телефонов, движение | elite. |
| 233 | 8:31.8 | 3.0 | наезд | Слиток и монеты на чёрном | If the Hunts kept demanding physical silver, the |
| 234 | 8:34.8 | 2.8 | пан | Фасад Bank of America | banks would have to admit a terrible truth. There |
| 235 | 8:37.6 | 3.9 | тилт, рывков 1 | Меловая анимация на чёрном: рукопожатие → банк → банк рушится | physically wasn't enough metal in the system. |
| 236 | 8:41.6 | 2.4 | стоит, рывков 1 | Монитор котировок (игровое кино) | So, behind the closed doors of the COMEX exchange, |
| 237 | 8:43.9 | 3.6 | наезд, рывков 1 | Курящий трейдер в рамке на размытом фоне | a completely different story was unfolding. The |
| 238 | 8:47.5 | 5.4 | стоит, рывков 1 | Размытие → игровое кино: двое в жилетах у терминалов (повтор) | exchange's leadership understood the problem was no longer the high price of silver. |
| 239 | 8:52.9 | 2.7 | тилт, рывков 5 | Игровое кино: брокеры в яме размахивают руками | What was at stake was the trading system itself. |
| 240 | 8:55.6 | 2.0 | пан, рывков 2 | Игровое кино: брокеры кричат, другой ракурс | To resolve the crisis, |
| 241 | 8:57.6 | 0.3 | короткий | Игровое кино: брокеры в яме, третий ракурс |  |
| 242 | 8:57.8 | 0.2 | короткий | Архив: офис, человек с телефоном у терминала | COMEX |
| 243 | 8:58.0 | 0.2 | короткий | Архив: человек у терминала |  |
| 244 | 8:58.2 | 0.2 | короткий | Архив: офис, люди у компьютеров |  |
| 245 | 8:58.4 | 2.9 | пан, рывков 1 | Телефонная трубка и синяя ручка крупно | created a special silver committee. It was headed |
| 246 | 9:01.3 | 4.7 | наезд | Портрет Эндрю Бриммера на мятой бумаге, плашка «ANDREW BRIMMER» | by Andrew Brimmer, a former member of the Board of Governors of the Federal Reserve, |
| 247 | 9:06.0 | 3.4 | наезд | Рука с ручкой у графика (сток) | one of the most respected economists in the country. Together |
| 248 | 9:09.4 | 3.4 | стоит | Совещание: мужчины за столом (размыто) | with the heads of the largest brokerage houses and banks, Brimmer |
| 249 | 9:12.8 | 3.7 | пан | Руки с документом | met almost every week for emergency sessions. Over |
| 250 | 9:16.5 | 4.1 | стоит | Люди в костюмах у стола | the course of a few months, there were more than 20 such meetings. |
| 251 | 9:20.6 | 2.7 | наезд | Руки над графиками на столе | The picture they saw looked frightening. For |
| 252 | 9:23.3 | 2.5 | пан | Слитки разного размера на столе, руки | years, banks and brokers had been selling |
| 253 | 9:25.8 | 2.3 | пан, рывков 1 | Рука гладит слиток | silver futures contracts, counting |
| 254 | 9:28.1 | 1.6 | тилт | Слиток «100 oz ARGENTUM» | on buying the metal back cheaper |
| 255 | 9:29.8 | 3.4 | отъезд | Пачки купюр лесенкой на столе | later. But now the price was climbing fast, and |
| 256 | 9:33.1 | 2.9 | наезд | Контейнеровоз сверху | physical silver was increasingly disappearing into |
| 257 | 9:36.0 | 0.9 | пан | Груда слитков | the Hunt brothers' |
| 258 | 9:36.9 | 1.0 | тилт | Слитки крупно | vaults, many |
| 259 | 9:37.9 | 0.5 | тилт | Вип → толпа брокеров (архив) | market |
| 260 | 9:38.4 | 2.5 | стоит | Торговый зал широкий | participants faced bankruptcy. The |
| 261 | 9:40.9 | 1.1 | наезд | Брокеры кричат | COMEX board faced |
| 262 | 9:42.0 | 0.9 | пан | Брокер с телефоном | a hard choice, |
| 263 | 9:42.9 | 0.6 | отъезд | Брокеры с телефонами |  |
| 264 | 9:43.5 | 0.6 | пан | Размыто: человек за оранжевым стеклом | leave the market |
| 265 | 9:44.1 | 0.8 | наезд | Ноги и портфель у двери | to live by |
| 266 | 9:44.9 | 1.0 | наезд | Люди за стеклом, джип | its own rules |
| 267 | 9:46.0 | 0.5 | отъезд | Офис за стеклом | and risk |
| 268 | 9:46.4 | 0.6 | тилт | Силуэты толпы в контровом свете (повтор) | bringing the |
| 269 | 9:47.1 | 1.6 | стоит | Торговый зал | whole system down |
| 270 | 9:48.6 | 2.8 | пан | Торговый зал широкий | or step in and change those rules. |
| 271 | 9:51.4 | 4.7 | стоит | Через стекло: люди, джип → размытие | After several months of discussion, Brimmer and the COMEX board made their decision. |

## Глава 9 — Смена правил: Rule 7, «только ликвидация», боксёр и рефери, две версии (9:56.2–11:11.0)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 272 | 9:56.2 | 3.4 | стоит | Табло цен COMEX; «JANUARY 7, 1980» | On January 7th, 1980, the COMEX exchange |
| 273 | 9:59.6 | 1.2 | стоит | Торговый зал широкий; «JANUARY 7, 1980» | effectively began |
| 274 | 10:00.8 | 1.3 | наезд | Брокеры у телефонов (повтор) | to change the rules |
| 275 | 10:02.1 | 0.5 | пан | Брокеры в наушниках (повтор) | of the game. |
| 276 | 10:02.6 | 2.2 | отъезд | Слиток в красной корзине | First, it sharply restricted |
| 277 | 10:04.8 | 1.9 | пан | Пачки $100 крупно | buying silver on credit, introducing |
| 278 | 10:06.7 | 3.4 | стоит | Засветка → карточка «SILVER RULE 7 — STRINGENT MARGIN RESTRICTIONS» | the so-called silver rule 7, and |
| 279 | 10:10.1 | 3.4 | наезд | Страница книги: «liquidation only» | soon trading was switched to a liquidation only mode. |
| 280 | 10:13.4 | 1.3 | наезд | Монитор «CANADIAN DOLLAR SWAPS» (архив) | Buying new |
| 281 | 10:14.7 | 4.0 | пан, рывков 4 | Архив в рамке на размытом фоне: офис трейдеров | contracts was no longer allowed. You could only sell. |
| 282 | 10:18.8 | 1.8 | отъезд | Руки бинтуют боксёрские перчатки | Imagine a boxing match where one of |
| 283 | 10:20.6 | 2.0 | пан | Канаты ринга, перчатка | the fighters is clearly winning, |
| 284 | 10:22.6 | 2.0 | пан | Боксёрская трансляция: бой | and suddenly the referee announces, |
| 285 | 10:24.6 | 6.2 | наезд | Рефери останавливает боксёра. **Подробно:** 6,2 с трансляции — рефери держит боксёра на «You can only defend» | "From this moment on, throwing punches is forbidden. You can only defend." That is exactly |
| 286 | 10:30.8 | 3.1 | пан, рывков 3 | Бой общим планом | the situation the Hunt brothers found themselves in. |
| 287 | 10:33.9 | 1.3 | пан, рывков 1 | Даунтаун сверху | Why did the exchange |
| 288 | 10:35.2 | 1.8 | тилт | Пачки денег, проезд | take this step? There's still |
| 289 | 10:37.0 | 6.2 | пан, рывков 3 | Руки достают купюры из кошелька. **Подробно:** 6,2 с — одна рука, две «версии» на одном плане | no clear answer. Some believe COMEX prevented a market collapse and a chain of bankruptcies. |
| 290 | 10:43.2 | 5.0 | стоит | Игровое кино: пожилой мужчина смотрит на зал через стекло | Others point out that among the exchange's leaders were representatives of the very banks that were |
| 291 | 10:48.1 | 2.8 | стоит | Торговый зал | themselves facing enormous losses. |
| 292 | 10:50.9 | 0.6 | тилт | Рука на клавиатуре, зелёный свет | By that |
| 293 | 10:51.4 | 0.6 | стоит | Табло цен крупно | version, |
| 294 | 10:52.1 | 0.8 | наезд | Человек с телефоном (размыто) | it wasn't the market |
| 295 | 10:52.9 | 1.6 | стоит | Деньги и телефон на столе | they were saving, it was the |
| 296 | 10:54.5 | 1.1 | стоит | Табло COMEX | market's biggest players. |
| 297 | 10:55.6 | 0.9 | стоит | Касса, руки с чеком |  |
| 298 | 10:56.5 | 4.6 | наезд | Вид на Капитолий из окна | Whichever version you hold to, one fact remains beyond dispute. |
| 299 | 11:01.2 | 2.2 | тилт | Ч/б: брокер в полосатом костюме с бумагами; засветка | At the decisive moment, the rules |
| 300 | 11:03.4 | 2.5 | стоит, рывков 1 | Вип → три Ханта в костюмах (цвет, фото в рамке) | were changed, [music] and that completely changed the |
| 301 | 11:05.9 | 3.6 | пан, рывков 1 | Серебряные слитки грудой | course of the game itself. |
| 302 | 11:09.5 | 1.6 | тилт, рывков 1 | Руки кладут слитки с ценниками |  |

## Глава 10 — Серебряный четверг: Bache, $100 млн залога, $6,6 млрд, $21,62→$10,80 (11:11.0–12:31.7)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 303 | 11:11.0 | 2.5 | тилт | Купюры веером; «MARCH 27, 1980» | March 27th, 1980, |
| 304 | 11:13.5 | 3.9 | тилт | Монета «SILVER THURSDAY — MARCH 27, 1980» с графиком | the day that went down in history as Silver Thursday. |
| 305 | 11:17.4 | 4.5 | отъезд | График цены (мятая бумага) до пика и вниз | By this point, the price of silver had already been falling for several weeks. |
| 306 | 11:21.9 | 1.0 | пан | Брокеры в зале, бумаги летят | There were almost |
| 307 | 11:22.9 | 1.0 | пан | Брокер вскидывает руки | no buyers left. |
| 308 | 11:23.9 | 0.8 | пан | Брокеры крупно | The market |
| 309 | 11:24.7 | 1.4 | отъезд | Зал сверху, руки вверх | had only sellers. |
| 310 | 11:26.0 | 0.7 | стоит | Табло: цифры 142 → 140 | And |
| 311 | 11:26.8 | 2.2 | тилт, рывков 1 | Гольф: мяч катится в лунку (сепия, рамка) | then, one of the largest brokerage firms, |
| 312 | 11:29.0 | 2.3 | стоит | Мяч «BACHE & CO.» у лунки | Bache, demanded that the Hunt |
| 313 | 11:31.3 | 4.7 | наезд | Ч/б: Ханты на слушаниях → пачки денег «$100 MILLION IN ADDITIONAL COLLATERAL» | brothers urgently put up $100 million in additional collateral, |
| 314 | 11:36.0 | 0.8 | тилт | Коробка из-под сигар с монетами (пурпурный тон) | but they no longer |
| 315 | 11:36.8 | 2.7 | стоит | Та же коробка, монеты высыпаются | had that kind of money. By that moment, |
| 316 | 11:39.5 | 4.5 | стоит | Засветка → Ханты: «$6.6 BILLION WORTH OF SILVER» | the [music] Hunts controlled nearly $6.6 billion worth of silver, |
| 317 | 11:44.0 | 4.4 | наезд, рывков 1 | Пачки купюр (зеленоватый тон) | yet they had put in only about $1 billion of their own money. |
| 318 | 11:48.4 | 1.8 | пан, рывков 2 | Брокеры кричат | Everything else had been bought with money |
| 319 | 11:50.2 | 1.4 | пан | Руки пишут на бланке у телефона | borrowed from banks and |
| 320 | 11:51.6 | 0.9 | пан | Брокеры в зелёных пиджаках | brokers. |
| 321 | 11:52.5 | 0.6 | пан | Брокеры крупно, телефон | When the market |
| 322 | 11:53.0 | 0.7 | стоит | Руки с бумагами, телефоны | realized |
| 323 | 11:53.8 | 2.5 | тилт | Фасад NYSE | the brothers wouldn't be able to meet the demands, |
| 324 | 11:56.2 | 1.0 | пан | Брокеры у телефонов (повтор) | panic broke out. |
| 325 | 11:57.3 | 1.6 | стоит | Брокеры в наушниках → вип | In a single day, |
| 326 | 11:58.9 | 4.8 | тилт, рывков 4 | График на мятой бумаге: рисуется падение $21.62 → $10.80 | silver crashed from $21.62 to $10.80 |
| 327 | 12:03.7 | 1.8 | стоит | График крупно | an ounce, |
| 328 | 12:05.5 | 7.7 | отъезд | Горящие купюры (повтор). **Подробно:** 7,7 с одного кадра на «almost by half … $1 million a minute» | almost by half. The Hunt brothers were losing money at an incredible speed, roughly $1 million a minute. But |
| 329 | 12:13.2 | 3.9 | стоит | Архив: брокеры в зале; засветка | the most dangerous part was still ahead. The firm Botch itself |
| 330 | 12:17.0 | 4.8 | отъезд | Газета «CRASH!!!» с графиком | was [music] on the brink of bankruptcy, and behind it, others could fall too. |
| 331 | 12:21.9 | 5.8 | пан, рывков 1 | Вип → брокеры в зале, монитор | Later, the head of the financial regulator would say that the crisis around the Hunt brothers had nearly punched |
| 332 | 12:27.7 | 4.0 | отъезд | Стопки монет с цифровой графикой | a hole through the entire financial system of the United States. |

## Глава 11 — Ирония: $1,1 млрд от банков с одобрения ФРС, 8 лет судов, банкротство, распродажа (12:31.7–13:48.4)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 333 | 12:31.7 | 3.1 | наезд, рывков 1 | Лупа над документом | And then came the most unexpected twist of all. |
| 334 | 12:34.8 | 3.6 | тилт, рывков 1 | Вип → 3D-домино падает на статую Свободы (повтор) | To stop [music] the chain reaction, a consortium of banks, with |
| 335 | 12:38.4 | 3.1 | пан | Здание ФРС | the approval of the Federal Reserve, issued the brothers |
| 336 | 12:41.4 | 4.2 | наезд | Ч/б фото: подписание за столом; «$1.1 Billion» | an emergency loan of $1.1 billion. The |
| 337 | 12:45.6 | 2.7 | тилт, рывков 1 | Перо ручки крупно | result was a paradox. The system the |
| 338 | 12:48.3 | 2.5 | наезд | Печать Минфина США на ступенях | Hunts had fought for years was now saving |
| 339 | 12:50.8 | 3.4 | стоит | Табло котировок, брокеры в жёлтом | them from bankruptcy, not because it wanted to help, but because |
| 340 | 12:54.2 | 4.6 | пан, рывков 4 | Руки толпы (размыто) | their collapse could drag a significant part of Wall Street down with it. |
| 341 | 12:58.8 | 7.0 | наезд, рывков 1 | Плёночная рамка → график цены серебра 1970–2015, пик 1980 с фото Хантов. **Подробно:** 7 с: график рисуется, фото выскакивает у пика | The loan saved the financial system, but it no longer saved the Hunt brothers. The next 8 years were spent |
| 342 | 13:05.8 | 2.8 | тилт | Ч/б: Ханты на слушаниях; «AUGUST, 1988» | in court. In August 1988, |
| 343 | 13:08.6 | 5.2 | тилт | Судейский молоток | the Hunts were found guilty of attempting to manipulate the silver market. They were fined, ordered |
| 344 | 13:13.8 | 6.2 | тилт | Ч/б: Ханты приносят присягу (повтор), засветки | to pay multi-million dollar damages, and banned for life from trading on commodity exchanges. That same |
| 345 | 13:20.0 | 3.8 | наезд | Текст «Bankruptcy» на бумаге в рамке | year, Bunker Hunt declared personal bankruptcy. The |
| 346 | 13:23.8 | 2.7 | пан | Нефтебаза сверху | family oil companies had to be sold off. The |
| 347 | 13:26.5 | 2.7 | тилт, рывков 1 | Размытие → люди ведут скаковую лошадь | famous race horses went under the hammer. Even |
| 348 | 13:29.2 | 0.8 | отъезд | Горсть старых монет | the unique collection |
| 349 | 13:30.1 | 3.2 | наезд | Серебряные монеты в ладони | of ancient coins was put up for auction. In |
| 350 | 13:33.3 | 6.0 | наезд, рывков 1 | Силуэт на фоне горящего дома (повтор). **Подробно:** 6 с — под «an empire … came crashing down» | just a few years, an empire the Hunt family had built over decades came crashing down. It |
| 351 | 13:39.4 | 3.5 | наезд | Трое Хантов на улице (цвет) | seemed the story was over. The brothers had lost. But |
| 352 | 13:42.9 | 2.3 | отъезд | Сплит: окна офиса и улица с такси сверху | the question they had put to the financial system |
| 353 | 13:45.2 | 3.3 | стоит | Сплит шире, другой ракурс улицы → видоискатель | hadn't gone anywhere. |

## Глава 12 — Наследие: обещаний больше, чем серебра, 2026, GameStop, финал-вопрос (13:48.4–15:02.3)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 354 | 13:48.5 | 3.9 | отъезд | Размытие → купюра $100 горит | The Hunt brothers had tried to obtain not paper promises, |
| 355 | 13:52.4 | 1.7 | тилт | Слитки на поддоне сверху | but real metal. And |
| 356 | 13:54.1 | 0.3 | короткий | Клавиатура трейдера | it turned |
| 357 | 13:54.4 | 2.0 | тилт, рывков 1 | Руки и стаканчик кофе на столе | out there can be far more promises |
| 358 | 13:56.3 | 1.8 | тилт, рывков 1 | Человек в размытом офисе, рука у лица | than there is silver. Decades |
| 359 | 13:58.1 | 1.0 | отъезд | Офис через стекло | later, that |
| 360 | 13:59.1 | 3.3 | наезд, рывков 1 | Здание ФРС; затемнение | question found itself at the center of attention again. In |
| 361 | 14:02.4 | 10.0 | пан, рывков 3 | График цены серебра 2000–2026 с фото-вставками; линия дорисовывается до нового пика. **Подробно:** 10 с — самый длинный план ролика, графика без смены фона | early 2026, silver set a new all-time high, and then in a single day collapsed sharply after margin requirements were raised. |
| 362 | 14:12.4 | 0.9 | пан | Слитки на столе, руки | Almost the same |
| 363 | 14:13.2 | 1.0 | пан | Слитки крупно | scenario the world |
| 364 | 14:14.2 | 4.8 | наезд | Архив: биржевой зал (таймкод VHS), глитч | had already seen in 1980. And this isn't only about silver. In |
| 365 | 14:19.0 | 1.6 | стоит, рывков 1 | CNBC: протестующие, плашка «GAMESTOP STOCK SURGES, REDDIT USERS LEAD WALL STREET REVOLT» | 2021, during |
| 366 | 14:20.6 | 3.3 | тилт | Глитч → график GameStop «1-WEEK» (CNBC) | the GameStop saga, millions of retail investors |
| 367 | 14:23.9 | 2.9 | наезд | Вывеска GameStop (CNBC) | also tried to corner the big players. And when |
| 368 | 14:26.8 | 1.8 | наезд | CBS: Dow −633.83 / GameStop +134.84% | the situation got dangerous, |
| 369 | 14:28.6 | 3.2 | наезд, рывков 1 | CBS: ведущая, «TURNING THE TABLES» → вип | buying the shares was suddenly banned. Selling? |
| 370 | 14:31.9 | 4.8 | стоит, рывков 1 | Вип → CNBC «GAMESTOP SOARS», Джим Крамер на телефоне | Go right ahead. Coincidence? Everyone can decide for themselves. |
| 371 | 14:36.7 | 4.4 | наезд | Ч/б: Ханты на слушаниях | But the story of the Hunt brothers is a reminder of one simple fact. The financial |
| 372 | 14:41.2 | 1.2 | стоит | Табло «LAST 38 → 35 / OPEN 102» | system operates |
| 373 | 14:42.3 | 0.4 | пан | Толпа брокеров |  |
| 374 | 14:42.8 | 0.7 | пан | Брокер с поднятой рукой | by its own |
| 375 | 14:43.4 | 1.0 | тилт | Женщина-брокер кричит | rules. And |
| 376 | 14:44.4 | 0.8 | тилт, рывков 2 | Брокер в красном пиджаке | if someone gets |
| 377 | 14:45.2 | 1.4 | наезд, рывков 2 | Брокеры кричат, бумажки | too close to its limits, |
| 378 | 14:46.6 | 0.3 | короткий | Руки на клавиатуре | the |
| 379 | 14:46.9 | 0.7 | пан | Монитор котировок | rules sometimes |
| 380 | 14:47.6 | 1.2 | тилт | Руки на клавиатуре, кофе | change right |
| 381 | 14:48.8 | 0.5 | стоит, рывков 1 | Мониторы с графиками | in the middle |
| 382 | 14:49.2 | 1.0 | тилт, рывков 1 | Мониторы | of the game. |
| 383 | 14:50.2 | 2.1 | стоит | Ч/б: Банкер в кресле (повтор) | So, who were the Hunt brothers really? |
| 384 | 14:52.3 | 2.1 | отъезд | Херберт у микрофонов (повтор) | Greedy manipulators or people |
| 385 | 14:54.4 | 2.9 | наезд | Толпа на Уолл-стрит; всплывают кнопки «лайк / Subscribe» | who exposed the weak points of the system? |
| 386 | 14:57.3 | 2.2 | стоит, рывков 2 | Обелиск Вашингтона снизу, облака; кнопка Subscribe нажимается | Write in the comments what you think. |
| 387 | 14:59.5 | 2.8 | наезд | Верховный суд США; кнопки лайк / подписка |  |

## Темп по главам

Склейки в минуту — счёт склеек по секундам главы (тот же срез, что в `energy_ch.py`). Средний и медианный план — по
планам, которые начинаются в главе.

| Гл. | Время | с | Планов | Склеек/мин | Средний план, с | Медиана, с | Самый длинный, с | < 1 с | > 5 с |
|---|---|---|---|---|---|---|---|---|---|
| 1 Хук | 0:00–0:47.6 | 47.6 | 20 | 24.3 | 2.38 | 2.16 | 5.8 (#9) | 0 | 1 |
| 2 Наследство Х. Л. Ханта | 0:47.6–1:48.6 | 61.0 | 28 | 27.5 | 2.18 | 2.22 | 6.0 (#41) | 7 | 1 |
| 3 Два удара | 1:48.6–3:26.4 | 97.8 | 52 | **31.8** | **1.88** | 1.74 | 7.2 (#79) | 17 | 2 |
| 4 Почему серебро | 3:26.4–4:54.1 | 87.6 | 34 | 23.2 | 2.58 | 2.54 | 5.6 (#131) | 1 | 2 |
| 5 Первая скупка | 4:54.1–5:53.6 | 59.5 | 25 | 25.4 | 2.38 | 2.36 | 6.1 (#159) | 6 | 1 |
| 6 Саудиты и лихорадка | 5:53.6–7:10.2 | 76.6 | 38 | 29.6 | 2.02 | 1.82 | 6.6 (#160) | 5 | 2 |
| 7 Удар по промышленности | 7:10.2–8:06.8 | 56.6 | 24 | 25.7 | 2.36 | 2.58 | 5.1 (#220) | 1 | 1 |
| 8 Уолл-стрит в углу | 8:06.8–9:56.2 | 109.3 | 50 | 27.3 | 2.18 | 2.30 | 6.1 (#227) | 14 | 2 |
| 9 Смена правил | 9:56.2–11:11.0 | 74.9 | 31 | 24.8 | 2.42 | 2.00 | 6.2 (#285, #289) | 5 | 2 |
| 10 Серебряный четверг | 11:11.0–12:31.7 | 80.7 | 30 | 22.5 | 2.69 | 2.26 | 7.7 (#328) | 7 | 2 |
| 11 Ирония | 12:31.7–13:48.4 | 76.7 | 21 | **16.4** | **3.66** | 3.32 | 7.0 (#341) | 1 | 4 |
| 12 Наследие | 13:48.4–15:02.3 | 73.9 | 34 | 27.6 | 2.17 | 1.72 | **10.0 (#361)** | 10 | 1 |
| **Весь ролик** | 0:00–15:02.3 | 902.3 | **387** | **25.7** | **2.33** | 2.20 | 10.0 | 74 | 21 |

Диапазон по главам — **16,4–31,8 склейки/мин**. Самая быстрая глава 3 («Два удара»): серия макро купюры $1 по 0,2 с
(#57–70) и даты на каждом плане. Самая медленная — глава 11 («Ирония»): планы по 4–7 с под суды и распродажу. В последних
25 с (14:36.7–15:02.3) он резко ускоряется: 17 планов по 0,3–2 с под мораль (39 склеек/мин).

## Что на экране: стиль ролика

- **Материал.** Почти весь ролик — чужие кадры:
  - архив 1970–80-х: торговые залы COMEX/NYSE, слушания в Конгрессе, фото Хантов, Каддафи, Никсон, Рузвельт;
  - игровое кино про биржу: зал, «двое в жилетах у терминалов» (#14, #238), пожилой у стекла (#290);
  - сток: слитки, монеты, купюры, плавка, офис;
  - новостные эфиры: CNBC и CBS про GameStop (#365–370).

  Своих рисованных сцен нет. Есть редкие вставки другого рода:
  - мульт 50-х (#101–102);
  - меловая анимация на чёрном (#235);
  - карты с самолётами (#100, #127);
  - 3D-домино на статую Свободы (#13, #334).

  Есть коллажи-метафоры: человек на горе купюр (#31), горящий телевизор с Никсоном в пустыне (#84), силуэт на фоне
  горящего дома (#19, #350). Как они сделаны, по кадру не определить.
- **Графика поверх материала** — его основной инструмент ясности:
  - **даты** жирным белым шрифтом в правом нижнем углу: «MARCH 27, 1980», «1961», «1969», «JUNE 11, 1973»,
    «AUGUST 15, 1971», «1948», «1979», «JANUARY 7, 1980», «AUGUST, 1988»;
  - **цифры-плашки**: «55 MILLION Ounces», «AN OUNCE 7$», «AN OUNCE 4$», «200 MILLION OUNCES (OF SILVER)», «OUNCE 50$»,
    «$100 MILLION IN ADDITIONAL COLLATERAL», «$6.6 BILLION WORTH OF SILVER», «$1.1 Billion»;
  - **имена**: портреты-карточки Хантов (#9), «HAROLDSON LAFAYETTE HUNT» (#23), «ANDREW BRIMMER» (#246),
    «TWO BROTHERS» (#45);
  - **карточка-термин** «SILVER RULE 7» (#278);
  - **графики цены** на мятой бумаге или тёмном фоне — линия рисуется (#17, #137–140, #181–182, #305, #326–327, #341, #361);
  - **газеты и документы** — заголовки NYT 1979–80 и документ следствия с жёлтым маркером (#160).
- **Переходы.** Жёсткая склейка — основа (классификатор: 291 из 386). Сверху — фирменные «грязные» стыки
  (счёт по описаниям, нижняя оценка):
  - засветка / белая вспышка — ≈ 25 планов;
  - вип — ≈ 20;
  - размытие — ≈ 20;
  - «прицел» видоискателя (круг с перекрестьем, кадр размывается) — 5;
  - плёночная рамка — 2;
  - уход в чёрное — 3;
  - глитч — 3.

  Наплывов почти нет (детектор — 4).
- **Камера (детектор `final.py`).** Камера движется в 85 % планов и 80 % времени. Базовое движение: пан 27 %, наезд 22 %,
  стоит 20 %, тилт 19 %, отъезд 12 %. Рывков 10,9/мин (зум 82, вип 82), план с рывком — каждый третий (31 %). На фото
  и газетах — наезд или проезд монтажёра; у стока и архива движение своё. Самая длинная неподвижность в плане — 5,4 с.
- **Повторы кадров.** Минимум 12 повторов: брокеры у телефонов (#5 → #230, #274, #324), горящие купюры (#7 → #328),
  силуэт и горящий дом (#19 → #350), домино (#13 → #334), присяга Хантов (#6 → #344), Банкер в кресле и Херберт
  у микрофонов (#41, #43 → #383–384), «двое в жилетах» (#14 → #238).

## Визуальные события конкурента (для «кадр в кадр»)

Номера — планы из таблиц выше.

| Тип | Сколько | Где (план) | Как сделано |
|---|---|---|---|
| **Дата крупно в углу** | ≈ 20 планов | #1–2, #27–28, #51–53, #73–79, #83–84, #167, #272–273, #303–304, #342 | Белый жирный шрифт справа снизу, «печатается» или выезжает. Дата держится на 2–4 планах подряд, сквозь склейки |
| **Цифра-плашка поверх кадра** | 10 | #138 и #169–171 «200 MILLION OUNCES (OF SILVER)», #140 «55 MILLION», #143 «7$», #150 «4$», #182 «50$», #313 «$100 MILLION», #316 «$6.6 BILLION», #336 «$1.1 Billion» | Крупный шрифт с тенью или зелёным, всплывает на слове. «200 MILLION» висит на 4 планах склада |
| **График цены рисуется** | 10 | #17 (1979–80), #137–140 (1973–74), #181–182 (до $50), #305, #326–327 ($21.62 → $10.80), #341 (1970–2015), #361 (2000–2026) | Линия на мятой бумаге или тёмном фоне, камера едет вдоль. #361 — самый длинный план ролика, 10 с |
| **Газета или документ** | ≈ 12 | #29, #160 (маркер), #168–169, #176–179, #185, #214, #279, #330, #345 | Заголовки NYT 1979–80 сменяются по 0,1–1 с (#176–179); документ следствия — жёлтый маркер по названию компании |
| **Портрет-карточка с именем** | 4 | #9 (оба брата), #23 (Х. Л. Хант), #246 (Бриммер), #40 (ТВ-плашка) | Фото на фактуре, машинописное имя |
| **Карта с самолётами** | 3 | #82 (Ливия, «8 MILLION ACRES»), #100 (США → Швейцария), #127 (Швейцария, «BOEING 707») | Карта с точками или самолётиками, фото-вставка |
| **Метафора-коллаж** | ≈ 8 | #13/#334 домино на статую Свободы («system shudder», «chain reaction»), #19/#350 силуэт и горящий дом, #31 человек на горе купюр, #84 горящий телевизор с Никсоном, #151 $1 от зажигалки («Enough»), #228 рука «CRISIS» | Кадр-образ на ключевую фразу |
| **Спортивная метафора** | 2 серии | Бокс #282–286 (рефери запрещает бить); гольф #311–312 (мяч «BACHE & CO.» в лунку) | Его рефери-метафора показана буквально, трансляцией боя на 15 с |
| **Быстрая серия** | 4 | #57–70 макро купюры $1 по 0,16–0,2 с; #176–179 газеты по 0,1–1 с; #241–244 яма и архив офиса по 0,2–0,3 с; #372–382 зал и мониторы по 0,3–1,4 с | Самые динамичные места ролика |
| **Эфир как доказательство** | 6 | #365–370: CNBC «GAMESTOP STOCK SURGES…», график 1-WEEK, CBS «Dow −633 / GameStop +134 %», «TURNING THE TABLES», CNBC «GAMESTOP SOARS» | Эфир с родными плашками, вип между ними |
| **Мульт / меловая анимация** | 3 | #101–102 (мульт: монеты в сейф — «золото запрещено»), #235 (мел: рукопожатие → банк → банк рушится) | Единственная «объясняющая» графика ролика |
| **Заставка канала** | 1 | #20 «INVESTIGATE MONEY» в конце хука | Золотой 3D-логотип, 2,6 с |
| **Кнопки лайк / подписка** | 3 плана | #385–387 | Всплывают поверх последних кадров на «Write in the comments» |

## Повторяющиеся приёмы (что берём для «кадр в кадр»)

1. **Дата на каждом повороте сюжета** держится сквозь 2–4 плана. У нас — тот же якорь времени, своим шрифтом.
2. **Цифра-плашка на слове**: 7$ → 4$ → 50$, 55 млн → 200 млн унций, $100 млн, $6,6 млрд, $1,1 млрд. Это его каркас.
   В сценарии L005 те же цифры уже стоят как [АКЦЕНТ].
3. **График цены рисуется на глазах** — 10 раз. Обвал $21,62 → $10,80 (#326) — главный кадр четверга.
4. **Метафора на ключевую фразу**: домино, горящий дом, бокс, гольф-мяч Bache. У нас — сценки-реплики героев
   (рефери у нас тоже есть).
5. **Грязные стыки** — засветка, вип, размытие, видоискатель. Дают «шум 80-х» без смысловой нагрузки.
6. **Быстрые серии по 0,2 с**: купюра, газеты, мониторы в финале.
7. **Архив-доказательство**: слушания, газеты, эфиры CNBC. У нас — газетная полоса, «Unconscionable» Tiffany, показания.
8. **Финал ускоряется**: последние 25 с — 17 планов. Это не спад, как у L004-конкурента, а второй пик.

**Хук (0:00–0:47.6) по шагам:**
1. Манхэттен + «MARCH 27, 1980» (#1).
2. Бизнесмены у башен (#2).
3. Паника в зале (#3–5), присяга Хантов (#6).
4. Горящие доллары на «$1 billion» (#7); $100 поверх брокера, которого уносят, на «$1 million every minute» (#8).
5. Карточки братьев с именами (#9).
6. Слитки на «controlling the world's silver» (#10–11), зал (#12).
7. Домино на статую Свободы на «financial system shudder» (#13), зал из фильма (#14).
8. Ханты улыбаются на «How did two Texas billionaires» (#15).
9. График на «rules … suddenly change» (#17), ФРС (#18), горящий дом на «relevant all over again» (#19).
10. Заставка канала (#20).

Энергия хука 0:00–0:30 — 1,04 (26 склеек/мин). Хук — словесный (дата → сумма → три вопроса), без сцены; картинка
иллюстрирует каждое слово.

## Sources

- `raw/donors/`: исходник не скопирован; локально `…\scratchpad\l005_comp\sAABDnmn29Y\video.mp4`, YouTube `sAABDnmn29Y` (в git не кладётся)
- `…\scratchpad\l005_comp\sAABDnmn29Y\video.en.vtt`, `video.en-orig.vtt` (авто-субтитры YouTube), `video.info.json` (главы)
- `production/L005/competitor/transcript.md`, `production/L005/competitor/structure.md`
- `production/L005/competitor/dynamics/` (скрипты, `comp_cuts_final.txt`, `cuts_manual_fix.txt`, `sfs_desc.txt`, `chapters.json`)
