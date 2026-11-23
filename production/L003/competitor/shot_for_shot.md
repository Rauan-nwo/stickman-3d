---
type: analysis
status: evergreen
tags: [l003, competitor, shot-for-shot, staging]
created: 2026-11-23
updated: 2026-11-23
sources: [2026-11-23-paperbillions-nvidia-without-jensen/video.mp4, video.en.vtt]
---

# L003 — конкурент план за планом: Paper Billions, «Why Nvidia Would Fail Without Jensen Huang»

Ролик 14:20, 1080p, 30 к/с, 25 808 кадров. Сделано 2026-11-23 тем же способом, что для L001 (`production/L001/shot_for_shot.md`).

## Как делали

- **Склейки.** ffmpeg `scene>0.3` дал 244 кандидата, но у конкурента мерцает свет (календарь в 0:07 давал склейку на каждом кадре). Кандидаты + покадровые скачки `diff` из `analyze.py` проверены корреляцией миниатюр за 2 кадра до и после: склейка, если корреляция < 0.55. Итог — **230 склеек, 231 план, 16.0 склеек/мин**, средний план 3.72 с, медиана 2.67 с. Список кадров — `dynamics/comp_cuts_final.txt`.
- **Длинные планы (> 9 с) — не один кадр.** Внутри #40, #49, #71, #107, #158, #195, #197, #202, #203 — смены крупности наездом/рывком и **сплит-экраны: панели въезжают одна за другой** (триптихи). Детектор склеек их не считает, поэтому 16/мин — нижняя граница. Рывки и появления панелей учтены как события в `dynamics.md`.
- **Картинка.** На каждый план — 3 кадра (начало, середина, конец) с подписью слова, звучащего в этот момент (тайминг слов — авто-субтитры YouTube); 15 листов просмотрены глазами. Длинные планы дополнительно разложены на 10 кадров. Подробность описания ограничена этими кадрами — мелкие жесты между ними могли не попасть.
- **Камера** — базовое движение плана и число рывков (snap) по `final.py` из L001.

Обозначения: `ЧК` — чёрная карточка с рукописной фразой, печатается по словам (его фирменный приём). Время — начало плана.


## Глава 0 — Jensen has a huge problem (хук и интро)

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 1 | 0:00.0 | 1.4 | наезд | Хук-персонаж: Дженсен в кожанке стоит на стопке зелёных плат над городом на закате, раскидывает руки; слева пролетает самолёт | This is Jensen, |
| 2 | 0:01.4 | 2.6 | стоит | ЧК, рукописная фраза печатается по словам | and Jensen has a huge problem. For |
| 3 | 0:04.1 | 2.6 | отъезд, рывков 1 | Таймлапс: табличка 1993 → стопка плат растёт рядом с башней; ярлык «33 YEARS», камера вверх по стопке | 33 years, he built one company. |
| 4 | 0:06.7 | 1.7 | отъезд, рывков 1 | Отрывной календарь «DAYS LEFT 30» на стене с трещинами; листы срываются (30 → 29 → 30) | It almost went broke, and he saved |
| 5 | 0:08.3 | 0.5 | стоит, рывков 1 | Тот же календарь, рука в рубашке хлопает и прижимает лист «30» (спасение) | it. |
| 6 | 0:08.9 | 0.2 | — | Микро-план: рука держит лист (0.2 с) | He |
| 7 | 0:09.1 | 3.5 | наезд | Склад: сотрудник везёт тачку денег в коробку CUDA; в дверях заглядывает человек | bet a huge share of his profits on software nobody wanted and |
| 8 | 0:12.6 | 2.0 | наезд | Коробка CUDA под часами «x YEARS», обрастает паутиной; на «be right» — зелёный взрыв лучей | waited 10 years to be right. |
| 9 | 0:14.6 | 4.3 | наезд, рывков 1 | Цепочка: ребёнок у ТВ с аркадой → плата в ПК крупно → плата с короной улетает к Земле (смена масштаба) | He turned a video game chip maker into the most valuable company on Earth. |
| 10 | 0:18.9 | 1.7 | наезд | Снова Дженсен на стопке; сверху падает плата, справа золотая плашка | 33 years, |
| 11 | 0:20.5 | 1.1 | наезд, рывков 1 | Крупно: Дженсен рвёт/давит рулон в руках, зелёный взрыв с осколками (вспышка) | and this week he lost |
| 12 | 0:21.7 | 0.5 | тилт | Кожанка улетает с вершины стопки в небо (потеря) | it |
| 13 | 0:22.1 | 1.8 | стоит | ЧК «because he couldn't keep his pants zipped» | because he couldn't keep his pants zipped. |
| 14 | 0:23.9 | 7.4 | наезд | Зал совета директоров у окна с небоскрёбами; 6 членов; Дженсен в центре; кожанка падает на пол / диалог «Can I keep the jacket?» — «No.» | — We accept your resignation. — Can I keep the jacket? — No. But that's Jensen's problem. Here's Nvidia's. Nobody |
| 15 | 0:31.4 | 2.0 | стоит | ЧК «Nobody thought he would actually go.» | thought he would actually go. |
| 16 | 0:33.4 | 4.3 | наезд, рывков 2 | Букмекерская контора: табло «THIS YEAR? YES 18%» → резко «100%», ярлык «2 DAYS BEFORE», игроки | Two days before he quit, the betting markets gave it 18% because nobody |
| 17 | 0:37.7 | 2.3 | наезд, рывков 1 | Художник в берете рисует Nvidia HQ на холсте у пальм — в картине нет Дженсена/он не помещается | could picture Nvidia without him. |
| 18 | 0:40.0 | 4.9 | тилт, рывков 4 | Портрет Дженсена в раме → отъезд: портрет-хаб, 60 мини-портретов, линии от всех к нему (орг-схема-паутина) | Nvidia never had a number two. 60 people reported straight to one man. No |
| 19 | 0:45.0 | 1.7 | стоит | ЧК «No backup, no plan B.» | backup, no plan B. |
| 20 | 0:46.6 | 3.5 | стоит, рывков 1 | Музей Nvidia: кожанка на манекене за канатом, экскурсовод, посетитель, ценник $300 | There has to be somebody else. The guy in the leather jacket. |
| 21 | 0:50.1 | 1.3 | наезд, рывков 1 | Крупно экскурсовод у кожанки и портрета: «That's Jensen» | — That's Jensen. — The |
| 22 | 0:51.4 | 2.4 | наезд, рывков 1 | Посетитель поворачивается: «The other guy in the leather jacket?» | other guy in the leather jacket? |
| 23 | 0:53.8 | 2.1 | стоит | ЧК «Wall Street has even put a price on it» | Wall Street has even put a price on it. |
| 24 | 0:55.9 | 9.8 | наезд, рывков 1 | Кожанка с ценником $300; разделение на 3 панели: Дженсен+аналитик $300 / пустая кожанка $225 / обрыв «ALMOST $2 TRILLION» | One analyst says Nvidia is worth $300 a share with Jensen in that jacket and 225 with it empty. That gap is almost $2 Right |
| 25 | 1:05.7 | 4.7 | наезд, рывков 3 | Кабинет CFO (календарь NOVEMBER, калькулятор): Колетт держит кожанку на вешалке → Овальный кабинет: Трамп с кожанкой протягивает Тиму Куку | now, the finance chief is holding it. The president wants to hand it to Tim Cook. |
| 26 | 1:10.4 | 4.5 | наезд, рывков 2 | Пустой стол пресс-конференции с микрофонами → табличка «TUESDAY» падает → пустые кресла, портреты, выезд | And on Tuesday, Nvidia reports its numbers without him for the first time ever. |
| 27 | 1:14.8 | 1.5 | наезд | Тёмный кабинет ночью: дверь открывается, свет полосой | So how does a man throw away 33 |
| 28 | 1:16.3 | 1.9 | наезд | Вращающаяся пластинка/диск: чертёж чипа NVIDIA, ярлык «33 YEARS» | years of work? |
| 29 | 1:18.2 | 1.6 | пан | Ночной кабинет: Дженсен в наушниках за столом, лампа (наш «рассказчик-ведущий» у конкурента — он сам) | We've told that story already. The |
| 30 | 1:19.8 | 4.5 | отъезд, рывков 4 | Пустой кабинет, кожанка на подставке светится синим, ценник «-$2 TRILLION»; врезается титр «WHY NVIDIA WOULD FAIL WITHOUT» | big question is the one he left behind. Can Nvidia survive without |

## Глава 1 — The Bets Only He Would Sign

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 31 | 1:24.3 | 4.2 | стоит, рывков 1 | Титр «…JENSEN HUANG» с наездом → чёрная карточка главы «The Bets Only He Would Sign» |  |
| 32 | 1:28.5 | 4.2 | наезд, рывков 2 | Улица 1993: закусочная Denny's, машина проезжает, в окне трое за столиком | April 1993, Jensen Huang and two other engineers |
| 33 | 1:32.7 | 3.0 | стоит, рывков 1 | Вид сверху: салфетка, ручка рисует чип и надпись NVIDIA, кофе, пачка | start a graphics chip company. They call it Nvidia. |
| 34 | 1:35.6 | 5.7 | наезд | Офис 90-х: коллега вбегает с коробкой Microsoft (треугольник) | — Jensen, Microsoft just set the rules for PC games. Everything's triangles. |
| 35 | 1:41.3 | 2.4 | наезд, рывков 1 | Инженер у ПК, чип с кривыми светится зелёным, «Our chip does curves» | — Our chip does curves. |
| 36 | 1:43.7 | 1.3 | стоит | Двухшот: коллега с коробкой-треугольником, чип-кривые — противопоставление | — Only curves. |
| 37 | 1:45.0 | 4.4 | наезд, рывков 1 | Метафора: ключ не подходит к замку; дверь с новым замком (подсвечен) | — Nvidia has cut a beautiful key for a lock that just got changed. |
| 38 | 1:49.4 | 5.9 | пан, рывков 1 | Цех Sega: доска с ключами, станок; инженер Nvidia и рабочий Sega, ящики SEGA | Worse, its biggest customer, Sega, is paying for the next chip built the same wrong way. |
| 39 | 1:55.2 | 2.0 | наезд, рывков 1 | Карта: США → дуга перелёта → Япония подсвечивается красным | So Jensen flies to Japan. |
| 40 | 1:57.2 | 14.6 | наезд, рывков 4 | Кабинет босса Sega (длинный план с внутренними сменами крупности): «Cancel our contract» → «fire yourself?» → стол с распиской «OWED» превращается в акции «SHARES» | — Our chip is a dead end. Cancel our Hire someone else. — You flew here to fire yourself? — Yes. And keep the money you still owe us inside Nvidia as an investment. — In the company whose chip doesn't work. — You'll probably lose it. |
| 41 | 2:11.8 | 1.5 | стоит | ЧК «Sega said yes.» | — Sega said yes, |
| 42 | 2:13.3 | 1.9 | отъезд | Шторм: Nvidia-шлюпка тонет у борта корабля SEGA, молния; сверху спускают чек | $5 million, and it |
| 43 | 2:15.3 | 1.5 | наезд, рывков 1 | Манга-взрыв (чёрно-белые лучи), затем шлюпка с чеком $5 000 000 и спасательным кругом | kept Nvidia alive. |
| 44 | 2:16.8 | 3.3 | наезд | Палуба на закате: босс Sega вручает чек Дженсену, рукопожатие | The reason? Sega's boss simply believed in him. |
| 45 | 2:20.1 | 1.5 | наезд | Ночной офис Nvidia: календарь 30 на стене, Дженсен за столом, коллега: «How long have we got?» | — How long have we got? |
| 46 | 2:21.7 | 1.8 | наезд, рывков 1 | Тот же офис крупнее: «30 days» — бумаги летят | — 30 days, same as always. |
| 47 | 2:23.5 | 1.7 | наезд | Общий: «Same as always», календарь «30» | — That was the company's motto, |
| 48 | 2:25.1 | 2.1 | стоит | ЧК «thirty days from going out of business» | 30 days from going out of business. |
| 49 | 2:27.2 | 16.0 | стоит | Длинная сборка: завод 1997 (роботы, счётчик 989 254 → 1 000 000 «IN 4 MONTHS»), сплит на 3 панели: SOLD OUT / грузовики / трон с короной «King»; потом 2006 — тачка денег | In 1997, its next chip sold about a million in four months, and within a few years, Nvidia was the king of gaming chips. Then in 2006, Jensen spent a big piece of the money on something gamers would never see. He called it CUDA. — A |
| 50 | 2:43.2 | 5.2 | наезд, рывков 1 | Тёмная лаборатория: учёный держит светящийся чип, вокруг всплывают иконки задач (погода, ДНК, космос) | graphics chip does thousands of tiny sums at once. Scientists could use that for anything. |
| 51 | 2:48.4 | 2.6 | наезд | Тот же: финансист в коричневом справа «Who pays for it?» — «Nobody. Yet.» | Who pays for it? — Nobody yet. |
| 52 | 2:51.0 | 3.1 | наезд | Стена из зелёных блоков-прибыли, из неё выкусывается кусок; финансист указывает | — It cost Nvidia a huge share of its profits, |
| 53 | 2:54.1 | 2.6 | стоит | ЧК «and for years it earned almost nothing» | and for years it earned almost |
| 54 | 2:56.7 | 4.1 | наезд | Кабинет: финансист с указкой у доски CUDA (плоская линия), ярлык «3 YEARS» | — Three years, still flat. It's eating our — It's |
| 55 | 3:00.8 | 3.4 | наезд, рывков 1 | Дженсен в кресле напротив стола финансиста — «It's early» / «I can't put early in a forecast» | early. — I can't put early in a forecast. |
| 56 | 3:04.1 | 2.7 | наезд, рывков 1 | Дженсен выдёргивает лист прогноза с доски и уносит: «Keep it in the company» | — Then leave it out of the forecast. Keep it in the company. |
| 57 | 3:06.9 | 5.1 | наезд, рывков 2 | Торонто 2012: зал конкурса, экран CAT/DOG, толпа → вид окна с CN Tower | — In 2012, a team in Toronto won an image recognition contest by a mile |
| 58 | 3:12.0 | 3.3 | наезд | Подиум: стопка из двух игровых видеокарт, медаль «1», «DOG ✓», ярлык «x2» | with a program trained on two Nvidia gaming cards. |
| 59 | 3:15.3 | 4.1 | наезд, рывков 1 | Кабинет Дженсена: телефоны трезвонят (линии от AI-лабов), кожанка на вешалке | Every AI lab on Earth noticed. CUDA took a decade to pay |
| 60 | 3:19.4 | 0.9 | отъезд, рывков 1 | Дженсен в кожанке у графика-хоккейной клюшки «10 YEARS», камера рывком | off. Today, |
| 61 | 3:20.4 | 5.5 | пан, рывков 3 | Дата-центр: Дженсен идёт между стойками, стойки зажигаются зелёным «9 из 10» | nine of every 10 graphics chips that run AI are Nvidia's. And that finance chief, |
| 62 | 3:25.8 | 0.7 | стоит | Финансист в кресле у камина, кот спит (короткий) | he was right. |
| 63 | 3:26.6 | 3.8 | наезд | Финансист у камина держит список; карточка «He was right.» вставлена между | Every year CUDA lost money. Cutting it was the sensible call. |
| 64 | 3:30.4 | 5.4 | пан, рывков 3 | Жёлтая конвейерная лента с ящиками-чипами, люди на платформе; ярлык «2 YEARS», лента обрывается | Even the investors who think Nvidia will be fine give Jensen's pipeline two years. |
| 65 | 3:35.8 | 1.9 | пан, рывков 2 | Совет директоров: табличка «YEAR 3», пустое место | So who signs year three? |
| 66 | 3:37.6 | 3.6 | тилт, рывков 1 | Колетт подсаживается к столу с калькулятором, табличка YEAR 3 | As of this week, Nvidia's boss is its finance |

## Глава 2 — Built Around One Man

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 67 | 3:41.2 | 2.1 | стоит | ЧК главы «Built Around One Man» |  |
| 68 | 3:43.3 | 4.8 | стоит, рывков 1 | Опознание в полиции: ряд силуэтов, прожектор, один из них — Дженсен | Back to that test, name one Nvidia executive who isn't Jensen Huang. |
| 69 | 3:48.1 | 0.9 | стоит | ЧК «You can't.» | You can't. |
| 70 | 3:49.0 | 6.0 | пан, рывков 2 | Стена экранов-обложек — везде Дженсен; девушка с чемоданом смотрит, всплывает портрет | That was on purpose. For years, Jensen was Nvidia's only face, [music] inside and out. |
| 71 | 3:55.0 | 11.0 | отъезд | Небоскрёб-«офисная башня» (ячейки с людьми) против велоколеса на площади, внутри Дженсен; сплит на 3: башня / колесо «60» / дверь «CHIEF OPERATING OFFICER» пустая | Most big companies are built like an office tower. Nvidia was built like a bicycle wheel. 60 people reported straight to Jensen. no chief operating officer, no one-on-ones. |
| 72 | 4:06.0 | 3.2 | пан | Подкаст-студия: Дженсен у микрофона, цитата «I don't have one-on-ones» | — I don't have one-on-ones with them because it's impossible. |
| 73 | 4:09.1 | 3.2 | пан, рывков 2 | Сверху: зелёное неоновое колесо, 60 человек по ободу, Дженсен в центре; спицы загораются | — He even reviewed every employee's pay. — Who needs |
| 74 | 4:12.3 | 1.3 | пан, рывков 1 | Изнутри колеса: обод с людьми, у каждого зелёная лампа | a decision? |
| 75 | 4:13.6 | 2.6 | пан, рывков 1 | Дженсен в центре колеса раздаёт «YES / NO / YES» — таблички вылетают по спицам, ритм на каждое слово | — Yes. Yes. No. Yes. Next. |
| 76 | 4:16.2 | 1.9 | пан, рывков 2 | Колесо с ракетой (красная) разгоняется, Дженсен сверху, «It made Nvidia fast» | — It made Nvidia fast. |
| 77 | 4:18.1 | 5.4 | стоит, рывков 2 | Улица: колесо-ракета с огнём мчится, Дженсен верхом, люди отлетают | In Jensen's own words, my management style is what made it possible for the company to grow. It |
| 78 | 4:23.5 | 1.5 | стоит | ЧК «It also meant this.» | also meant this. |
| 79 | 4:25.0 | 1.9 | наезд | Парковка Nvidia: места «CEO» и «No. 2», журналист с вопросом | — So who's number two? |
| 80 | 4:26.9 | 1.7 | наезд | Наезд на табличку «NO NUMBER TWO» → дописывается «NO SUCCESSION PLAN» | — There isn't one. No succession |
| 81 | 4:28.6 | 1.0 | отъезд, рывков 1 | Табличка в руках гида, пустое место «No. 2» | plan |
| 82 | 4:29.6 | 3.4 | отъезд, рывков 1 | 3D-ракурс колеса-хаба: к центру тянутся нити; по краям погрузчики с коробками | — So what was the hub holding? First, the |
| 83 | 4:33.0 | 1.9 | тилт, рывков 1 | Склад-магазин: полки, покупатели с корзинами «Who buys all these chips?» | — Who buys all these chips? |
| 84 | 4:34.9 | 4.7 | наезд | Пирог-монета 44¢ вываливается из корзины покупателя | — Three direct buyers. About 44 cents of every dollar this year so far. |
| 85 | 4:39.5 | 2.1 | наезд, рывков 1 | Покупатели, затем на кассе — Дженсен (касса «Guess») | — And who did they deal with? |
| 86 | 4:41.6 | 2.9 | наезд, рывков 1 | Сцена-трибуна: табличка «THOMAS FERGUSON INVESTOR», занавес | — One investor, Thomas Ferguson, said this. |
| 87 | 4:44.5 | 7.0 | тилт, рывков 4 | Книга истории экономики листается → каменная арка, на замковом камне Дженсен держит всю арку над городом | As a student of economic history, I don't know if there's ever been such a key man holding so much of this industry up. |
| 88 | 4:51.6 | 2.4 | стоит | ЧК «And that industry includes your money.» | And that industry includes your |
| 89 | 4:54.0 | 1.9 | наезд, рывков 1 | Кухня: парень с бумагой 401(k), гость в костюме: «I don't own Nvidia» | — I don't own Nvidia. |
| 90 | 4:55.8 | 0.5 | тилт, рывков 1 | Двухшот: финансист показывает выписку | — Got an |
| 91 | 4:56.3 | 2.4 | тилт, рывков 2 | Вставка: выписка 401(k) «S&P 500 FUND $31 400… BALANCE $48 210», переворачивается | S&P 500 fund in there? |
| 92 | 4:58.8 | 1.0 | наезд | Двухшот у выписки «Then you own Nvidia» | — Then you |
| 93 | 4:59.7 | 0.9 | тилт, рывков 1 | Колесо обозрения с Дженсеном в кабине над городом, дождь | own Nvidia. |
| 94 | 5:00.7 | 6.0 | пан, рывков 3 | Сверху: руки раскладывают $10 000 на 500 карточек-компаний, одна зелёная «Nvidia $600–700» | — Put $10,000 in an S&P 500 fund, and six or 700 of it is Nvidia. |
| 95 | 5:06.7 | 4.5 | тилт, рывков 1 | Весы-доска на опоре: длинный ряд акций, перекос в сторону Nvidia | One of the biggest bets in your whole retirement is riding on one company. |
| 96 | 5:11.2 | 2.6 | стоит | ЧК «And that company was riding on one man.» | And that company was riding on one man. |
| 97 | 5:13.8 | 1.9 | стоит, рывков 1 | Весы стоят на голове Дженсена; парень у стола: «I never picked this guy» | — I never picked this guy. |
| 98 | 5:15.7 | 8.0 | стоит, рывков 1 | Кухня: «You just had to save for retirement» — выписка, парень расстроен | — You didn't have to. You just had to save for retirement. — So my retirement rides on Tuesday, and I didn't even get a vote. |
| 99 | 5:23.7 | 7.0 | пан, рывков 1 | Улица: очередь людей (строитель, бабушки) у DELI/CAFE; у всех выписки, одна с замком | — Everybody has a call on Tuesday. Most people never act on it. Nvidia sits inside a fund they never picked. — I |
| 100 | 5:30.8 | 4.0 | наезд | Кухня: парень с ноутбуком, график; «I do have a theory» (переход в рекламу) | do have a theory. I'm just not betting my retirement on it. |

## Рекламная вставка trench.io

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 101 | 5:34.8 | 5.2 | тилт, рывков 2 | РЕКЛАМА trench.io: ноутбук → «Trade on MSFT / NVDA» | — You don't have to. Trench.io gives you access to stocks, crypto, and more with |
| 102 | 5:40.0 | 9.9 | стоит, рывков 2 | РЕКЛАМА: интерфейс, слайдер x1→x1000, $20 | up to a 1,000x multiplier. Meaning a trade that would normally make $20 in profit could make $20,000 with a 1,000x multiplier |
| 103 | 5:49.8 | 3.3 | наезд | РЕКЛАМА: «TOTAL EXPOSURE» обведено, «1,000x LARGER» | because your position size is 1,000 times larger. |
| 104 | 5:53.1 | 5.9 | наезд | РЕКЛАМА: «$20 → $19 946»; «Never lose more than you put in» | You can also never lose more than you put into a trade, but your upside is uncapped. |
| 105 | 5:59.0 | 4.4 | отъезд | РЕКЛАМА в истории: парень на кухне, облачко «NVIDIA CEO RESIGNS» и стрелка вниз | So if you think Nvidia is going down because their CEO just resigned, you |
| 106 | 6:03.5 | 3.4 | стоит | РЕКЛАМА: график $224.84, ставка Down x1000 | can place that trade with up to a thousand X, like this. |
| 107 | 6:06.9 | 15.8 | стоит, рывков 1 | РЕКЛАМА: закрытие сделки; «Thousands trade every day»; «$2,000,000+» | Then the candles do what candles do, and you close the trade whenever you like. Thousands of people are already trading on trench.io every day with over $10 billion in notional trading volume and more than $2 million withdrawn so far. |
| 108 | 6:22.7 | 12.0 | стоит, рывков 2 | РЕКЛАМА: Trade on META, SIGN UP FREE, QR, код PAPERB | Signing up is free and trench.io is giving five people $500 each. Sign up with the code paper B. It's on screen and in the first link in the description. Now back |
| 109 | 6:34.7 | 1.0 | стоит | Возврат: парень на кухне у ноутбука | to Nvidia. For |
| 110 | 6:35.6 | 7.3 | стоит, рывков 2 | Покерный стол: стопка фишек «BIG BETS 1993–2026», рука Дженсена уходит, появляется калькулятор и бумаги | 33 years, one man made the big bets there. As of this week, someone very different makes them. |

## Глава 3 — When the Accountant Takes the Wheel

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 111 | 6:43.0 | 2.1 | стоит | ЧК главы «When the Accountant Takes the Wheel» |  |
| 112 | 6:45.1 | 4.4 | наезд, рывков 1 | Офис: календарь 11 → 12, пустое кресло; входит Колетт | Thursday, November 12th. Nvidia's new boss is Colette Kress, |
| 113 | 6:49.5 | 2.3 | пан | Колетт у шкафа с папками — папки множатся (13 лет) | 13 years running Nvidia's money. |
| 114 | 6:51.8 | 3.6 | пан, рывков 1 | Бейджи Cisco / Microsoft / Texas Instruments сыплются на шкаф | Before that, Cisco, Microsoft, and Texas Instruments. |
| 115 | 6:55.4 | 2.6 | наезд | ТВ-студия: Колетт читает результаты, за ней экран с Дженсеном и графиком | Her job in public was reading out the results. |
| 116 | 6:58.0 | 3.4 | наезд, рывков 2 | Колетт садится в кресло CEO, табличка «CEO (INTERIM)», кожанка на вешалке | Now she's interim CEO and still CFO. |
| 117 | 7:01.4 | 2.4 | стоит | ЧК «so the finance chief reports to herself.» | So the finance chief reports to |
| 118 | 7:03.9 | 2.4 | наезд, рывков 1 | Колетт за столом CEO, рядом стол CFO; на стол падает конверт с ракетой | — I'd like money for something bold. |
| 119 | 7:06.3 | 0.6 | пан | Колетт перебегает к столу CFO |  |
| 120 | 7:06.8 | 2.9 | стоит, рывков 2 | Колетт-CFO отвечает Колетт-CEO «Show me the numbers» | Show me the numbers. There aren't any yet. Then |
| 121 | 7:09.7 | 1.8 | наезд, рывков 1 | Колетт пересаживается обратно, конверт-ракета летит обратно | come back when there are. — Is |
| 122 | 7:11.5 | 1.4 | наезд, рывков 1 | Автобусная остановка: плакат с Колетт, двое ждут | she the new Jensen? |
| 123 | 7:12.8 | 5.3 | наезд, рывков 1 | Табличка «STEADY THE SHIP / ONE YEAR»; подъезжает автобус «outsider» | — She's the one to steady the ship for a year. Then they hire an outsider. |
| 124 | 7:18.2 | 5.6 | пан, рывков 1 | Колетт в кабинете CEO; сплит: «Keep customers calm» (кофе) / чек-лист «FORECAST Q1–Q4 ✓» / Колетт с кожанкой | — That's what an interim boss is for. Keep customers calm, hit the numbers, break nothing. |
| 125 | 7:23.7 | 2.1 | стоит | ЧК «We've seen this exact move before.» | We've seen this exact move before. |
| 126 | 7:25.8 | 2.8 | наезд, рывков 2 | Доска «2010» → HP: календарь AUG 2010, коридор, дверь «MARK HURD» | August 2010, HP's CEO |
| 127 | 7:28.6 | 8.3 | наезд, рывков 3 | Марк Хёрд выходит из кабинета; лист расходов, лупа зачёркивает строки «EXPENSES» | Mark Hurd resigns after an investigation finds a close personal relationship with a contractor and inaccurate expense |
| 128 | 7:36.9 | 2.3 | наезд, рывков 1 | Заседание совета HP: пустое кресло CEO | — So who runs HP now? |
| 129 | 7:39.2 | 1.5 | наезд, рывков 1 | Крупно женщина-CFO: «Me. Temporarily.» | — Me, temporarily. |
| 130 | 7:40.7 | 4.4 | стоит | Весы и календарь 6 → «2 WEEKS», сыплются бумаги, табличка «-$15B» | — In two weeks, HP was $15 billion lighter. One |
| 131 | 7:45.2 | 4.0 | пан, рывков 1 | Коридор с 6 дверями: выходят 6 CEO (scandal exits), счётчик «6» | study later looked at six big CEO scandal exits. Over |
| 132 | 7:49.2 | 5.6 | наезд, рывков 1 | Беговая дорожка: 6 бегунов-CEO, сезоны меняются; HP отстаёт, лента «NEARLY 40 POINTS» | the next year, HP did the worst of all six, nearly 40 points behind the market. |
| 133 | 7:54.8 | 1.3 | стоит | ЧК «Intel tried it too.» | Intel tried it too. |
| 134 | 7:56.1 | 5.1 | наезд, рывков 1 | Тетрадь «2018» → календарь JUN 2018, коридор Intel | In 2018, its CEO resigned over a past relationship with an employee. |
| 135 | 8:01.2 | 2.1 | наезд | Совет Intel: пустое кресло CEO | — So who runs Intel now? |
| 136 | 8:03.3 | 1.5 | наезд, рывков 1 | Крупно CFO Боб Свон: «Me. Temporarily.» | — Me, temporarily. |
| 137 | 8:04.7 | 2.6 | пан, рывков 2 | Совет: «Want to make it permanent?» — «Sure» | — Want to make it permanent? |
| 138 | 8:07.4 | 7.1 | наезд, рывков 3 | Лестница из синих блоков-техпроцессов; Свон на ступени; блоки рушатся; инженер в каске | — Swan, Intel's next manufacturing steps slipped again. And in 2021, it replaced him with an engineer |
| 139 | 8:14.5 | 0.8 | стоит | ЧК «Too late.» | too late. |
| 140 | 8:15.3 | 5.8 | стоит, рывков 3 | Инженер на синих блоках; рядом вырастает зелёная лестница Nvidia с глазом; Nvidia бросает пачку денег | Last year, the company that had passed it, Nvidia, put $5 billion into Intel. |
| 141 | 8:21.1 | 2.3 | пан | Бургерная: конвейер, повар, таблица Excel над ним | A burger chain can run on a spreadsheet. |
| 142 | 8:23.4 | 2.7 | наезд, рывков 2 | Вип-переход → кухня 3 звезды Мишлен, пламя на сковороде | A kitchen with three Michelin stars can't. |
| 143 | 8:26.0 | 4.5 | наезд, рывков 2 | Шеф пробует, всплывает облачко «Again.», тыквы-блюда | Its best dish exists because the chef tried something weird and said again, Nvidia |
| 144 | 8:30.6 | 1.7 | стоит, рывков 1 | Кухня: шеф уходит, остаются пустые места | is that kitchen |
| 145 | 8:32.2 | 1.6 | стоит | ЧК «the chef just walked out.» | and the chef just walked out. |
| 146 | 8:33.8 | 1.6 | наезд, рывков 1 | Витрина: конкуренты-шефы (Google, AMD) принюхиваются, запах-линии | Rivals can smell it. |
| 147 | 8:35.4 | 2.3 | наезд | Кампус Google на рассвете, подъезжает фургон | The first morning after the scandal [music] broke, |
| 148 | 8:37.7 | 4.8 | отъезд, рывков 1 | Презентация: занавес снимается с чипа, покупатели «GOVERNMENTS / REGULATED INDUSTRIES» | Google unveiled a new AI chip built for governments and regulated industries. |
| 149 | 8:42.5 | 5.4 | наезд | Выставка: стенд Nvidia без человека, календарь DEC → FEB → MAR, очередь к Google | And every month Nvidia goes without a permanent boss, rival's sales pitch gets easier. |
| 150 | 8:47.9 | 2.1 | наезд | Колетт у штурвала корабля, кожанка висит на штурвале, компас | Steadying the ship is the job. |
| 151 | 8:50.0 | 1.7 | стоит | ЧК «Look at what calm costs.» | Look at what Calm costs. |
| 152 | 8:51.8 | 5.9 | наезд, рывков 1 | Совет: Колетт; на стол кладут коробку CUDA «what it earned» | — Colette, would you bet a huge share of our profits on something with no customers for years? |
| 153 | 8:57.7 | 1.2 | наезд, рывков 1 | Крупно Колетт: «What's the return?» | — What's the return? |
| 154 | 8:58.9 | 1.4 | наезд | Директора: «Nobody knows.» | — Nobody knows. |
| 155 | 9:00.3 | 1.2 | наезд | Колетт: «Then no.» — штамп по CUDA | — Then no. |
| 156 | 9:01.5 | 2.1 | наезд, рывков 1 | Совет «Perfect answer»; затем коробка CUDA в шредер | — Perfect answer. — It is. |

## Глава 4 — Who Can Replace a Founder?

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 157 | 9:03.6 | 4.8 | стоит | ЧК «It's also the answer that would have killed CUDA.» → титр главы «Who Can Replace a Founder?» | It's also the answer that would have killed Kuda. |
| 158 | 9:08.5 | 10.8 | пан, рывков 1 | Галерея Apple: портреты, яблоко; сплит/смены: яблоко гниёт; затем деньги и рука «WHO PICKS?» | Apple lost Steve Jobs twice. The first time, it nearly went broke. The second time, it became one of the richest companies on Earth. The difference was who picked the next boss. |
| 159 | 9:19.2 | 4.1 | наезд, рывков 1 | Совет Apple 1985: календарь, Джобс встаёт | 1985, Apple's board strips Jobs of his duties. |
| 160 | 9:23.3 | 2.8 | пан, рывков 1 | Совет вручает Джобсу коробку: «We're backing the professional» | — We're backing the professional, Steve. We'll take it from here. |
| 161 | 9:26.1 | 2.8 | наезд | Джобс уходит с коробкой; календарь MAY → SEP 1985 | — Sure you will. — In September, he resigns. |
| 162 | 9:28.9 | 3.5 | наезд | Пустое кресло под яблоком: таблички CEO меняются, «12 YEARS», 85 → 97 | Apple goes through three CEOs in 12 years and |
| 163 | 9:32.4 | 2.4 | наезд | Склад: копятся забытые компьютеры, пирамида, одна падает | a pile of forgettable computers. |
| 164 | 9:34.9 | 3.6 | наезд, рывков 2 | Красный офис 1997: монитор «-$1.8B», плашка «ALMOST $2 BILLION» | In two years, it loses almost $2 billion. |
| 165 | 9:38.5 | 4.1 | пан, рывков 1 | Сцена Macworld: экран с Гейтсом, чек «$150 MILLION» | When Jobs comes back, he takes $150 million from Bill Gates. |
| 166 | 9:42.6 | 3.5 | наезд | Музей/магазин: газета «THE DAILY AUG 1997»: «Apple got rescued by Microsoft?» | — Apple got rescued by Microsoft? That's how bad it got. |
| 167 | 9:46.1 | 1.9 | стоит | ЧК «Twenty eleven is the opposite.» | — 2011 is the opposite. |
| 168 | 9:48.0 | 2.6 | наезд | Кабинет Джобса 2011, лампа, календарь 24 | Jobs is dying and he picks his successor |
| 169 | 9:50.6 | 0.8 | наезд | Рука пишет «TIM COO…» на листе, ключи рядом | himself, Tim |
| 170 | 9:51.4 | 3.6 | наезд, рывков 1 | Тим Кук в центре управления цепочками поставок, экраны-карты | Cook, who had run Apple's operations for |
| 171 | 9:55.0 | 2.9 | наезд, рывков 1 | Джобс передаёт Куку ключи: «It's yours, Tim» | — It's yours, Tim. You already know where everything is. — Cook took |
| 172 | 9:57.9 | 3.7 | отъезд, рывков 1 | Кук идёт по растущему графику «$350B → $347B» | over at about $347 billion. |
| 173 | 10:01.6 | 3.7 | наезд, рывков 1 | Кук на графике-лестнице: «SEP 2026 $4.7T», воздушный шар | This September, Apple was worth $4.7 trillion. |
| 174 | 10:05.3 | 3.2 | стоит | ЧК «Nvidia this week is nineteen eighty-five.» | Nvidia this week is 1985. |
| 175 | 10:08.5 | 1.5 | пан | Две коробки: «PLAN B» пустая, в другой кожанка; «THIS WEEK» | There was no plan B. |
| 176 | 10:10.0 | 9.3 | пан, рывков 1 | Подкаст-студия: Дженсен и ведущий; толпа сотрудников по ленте учатся (передача знаний) | In March, on a podcast, Jensen waved off classic succession plans. His idea was to pass on what he knew as often and continuously as you can. |
| 177 | 10:19.3 | 4.9 | пан, рывков 1 | Зал совета: пустое место «CHAIR OF THE BOARD», ярлык «33 YEARS», паутина | And for 33 years, a company now worth trillions had no board chair. |
| 178 | 10:24.2 | 2.2 | наезд, рывков 1 | Календарь WED 11 → THU 12, на стул ставят «NEW» председателя | It announced its first one on Thursday. |
| 179 | 10:26.3 | 1.7 | наезд, рывков 1 | Председатель с молотком: «We have a chair now» | — We have a chair now. |
| 180 | 10:28.0 | 2.6 | наезд, рывков 2 | Календарь TUE 10 → WED 11 перелистывается молотком | — Since when? — Since Wednesday night. |
| 181 | 10:30.6 | 1.5 | наезд | Ринг: двое у канатов — «So who's on the list?» | — So who's on the list? |
| 182 | 10:32.1 | 4.8 | наезд, рывков 2 | Карточка «TONIGHT'S CARD»: Kress → инженеры → табло KRESS vs LISA SU | — Colette, a few of Jensen's engineers. Lisa Su, who runs AMD. |
| 183 | 10:36.9 | 1.9 | наезд | Ринг: Лиза Су выходит, попкорн | — Isn't AMD the rival? |
| 184 | 10:38.8 | 1.9 | наезд, рывков 1 | Ринг общий → баннер «cousin»: портреты Su и Дженсена | — Yes. She's also his cousin. |
| 185 | 10:40.7 | 2.2 | стоит | ЧК «The real list doesn't exist yet.» | — The real list doesn't exist yet. |
| 186 | 10:42.9 | 3.8 | наезд | Кабинет совета: хедхантер в красной шапке с папкой | The board hired an outside firm to write it. Nobody had one ready. |
| 187 | 10:46.8 | 2.9 | тилт | Капитолий с лентой-бантом «TO WHOEVER» | Whoever gets it also inherits Washington, where Jensen |
| 188 | 10:49.7 | 1.8 | наезд | Конгресс-зал: Дженсен в ряду политиков, жмёт руки | did the talking himself. |
| 189 | 10:51.5 | 6.9 | наезд, рывков 1 | Стол «CHINA CHIP SALES»: пирог, табличка 20% → 15% | Last year, Trump wanted 20% of Nvidia's China chip sales for the government. Jensen talked him down to 15. |
| 190 | 10:58.4 | 2.3 | наезд, рывков 1 | Пресс-подиум Трампа, вспышка «So we negotiated a little deal» | — So we negotiated a little deal. |
| 191 | 11:00.7 | 1.6 | наезд, рывков 1 | Рукопожатие Трамп–Дженсен, кадр превращается в фото-рамку | — That deal was personal. |
| 192 | 11:02.3 | 9.2 | пан, рывков 1 | Трамп передаёт кожанку; слушания: «HEARINGS» коробка, лист прогноза | Now Congress wants answers, and Nvidia's forecast counts on nothing from China's data centers. A new boss inherits the hearings, not the friendship. |
| 193 | 11:11.5 | 1.9 | наезд, рывков 1 | Овальный кабинет: Трамп за столом | Then the president joined the search. |
| 194 | 11:13.4 | 6.1 | наезд | Телефон в руках: пост «There is only one man… TIM COOK», второй пост «A Legend replaces a Legend!» | — There is only one man to take his place, Tim Cook of Apple. A legend replaces a legend. |
| 195 | 11:19.5 | 15.2 | пан, рывков 2 | Овальный кабинет экскурсия: гид и турист «Doesn't Tim Cook already have a job?» — календарь SEPTEMBER 1; Кук в кожанке, твит Маска «would be an honor» | — Doesn't Tim Cook already have a job? — He stepped down as Apple's CEO on September 1st. — So the pick to replace a CEO who just — is a CEO who just left. — Elon Musk had already said hiring Jensen would be an honor. |
| 196 | 11:34.7 | 1.8 | стоит | ЧК «Cook is a great operator.» | Cook is a great operator. |
| 197 | 11:36.5 | 12.6 | пан, рывков 2 | Витрина: Watch / AirPods; Кук в кожанке у конвейера Apple; затем зелёный завод Nvidia с игральными костями | Under him, Apple got the watch and AirPods, but never another iPhone. An operator keeps a machine running. Nvidia's machine was one man making On |

## Глава 5 — Tuesday

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 198 | 11:49.1 | 2.0 | стоит | ЧК главы «Tuesday» | Tuesday, Nvidia reports. |
| 199 | 11:51.2 | 6.2 | наезд, рывков 1 | Биржа: табло «$108 B THIS QUARTER», «$1B+ A DAY» | — What are they expecting? — About $108 billion of sales for the quarter, more than a billion a day. |
| 200 | 11:57.3 | 1.9 | наезд | Трофей на красном постаменте среди трейдеров | — The numbers will be great. |
| 201 | 11:59.2 | 1.1 | стоит | ЧК «That's the trap.» | That's the trap. Those |
| 202 | 12:00.4 | 12.5 | пан, рывков 3 | Зелёный завод Nvidia: конвейер чипов, кожанка в капсуле; → беговая дорожка 2020: Intel с мешком денег отстаёт | chips were designed, ordered, and promised while Jensen was in charge. The first report after a founder leaves is the founder's last bets paying out. Intel kept making money for years while it lost its lead. |
| 203 | 12:12.9 | 15.9 | стоит | Биржа (длинный, со сплитами): Goldberg «GOOD. NOBODY CARES» / Niles и ужин / Ives «$300» → ценник рвётся | Wall Street is split three ways. Analyst Jay Goldberg says the quarter will be good and nobody will care. Investor Dan Niles bet his interviewer dinner that a strong report sends the stock up, whoever is CEO. And Ives says it's worth a quarter less without him. |
| 204 | 12:28.8 | 1.9 | стоит | ЧК «The bulls have a real case.» | The bulls have a real case. |
| 205 | 12:30.6 | 5.0 | тилт | Дата-центр: ступени из 3 чипов-поколений, линия 2026–2028 | Nvidia's next three chip generations are already maxed out through 2028. |
| 206 | 12:35.6 | 6.9 | тилт | Дженсен в прожекторе с подзорной трубой «$1 TRILLION», «MARCH 2026» | In March, Jensen said he could see at least a trillion dollars of sales from his two newest chips through next year. It |
| 207 | 12:42.6 | 3.2 | отъезд, рывков 1 | Толпа сотрудников крупно → отъезд: 40 000 человек вокруг сцены | has about 40,000 employees, not one. Fund |
| 208 | 12:45.8 | 6.0 | стоит | Крыша: Бакли смотрит в телескоп, в линзе «2027» | manager Jeremiah Buckley says, we think visibility is extremely high for 2027. |
| 209 | 12:51.8 | 3.4 | тилт | Ночная витрина Apple 2011: девушка с цветами (траур) | And in 2011, the year Jobs stepped down and died, Apple's |
| 210 | 12:55.2 | 1.5 | стоит | ЧК «Apple's stock went up.» | stock went up. |
| 211 | 12:56.6 | 4.7 | наезд, рывков 1 | Диван: двое смотрят, ярлык «2 YEARS», кот | — So it's fine. — For two years, then somebody has to make the next bet. |
| 212 | 13:01.3 | 2.5 | наезд, рывков 1 | ТВ-пульт: экран «TUESDAY», парень с листом | — Okay, Tuesday. What am I watching? — Who |
| 213 | 13:03.9 | 3.9 | наезд | ТВ: сетка аналитиков → «?» на месте Дженсена | answers the questions? — For the first time, it won't be Jensen. |
| 214 | 13:07.8 | 6.3 | стоит, рывков 1 | Диван; сплит: дорога-карта до флажка (2028) обрывается / Китай: пустая чайная церемония и кожанка | — Anything after 2028, where the map ends. And China, now that the man who cut the deals is gone. |
| 215 | 13:14.1 | 1.8 | стоит | ЧК «That's how Nvidia fails.» | — That's how Nvidia fails. |
| 216 | 13:15.9 | 1.7 | стоит | Завод: календарь NOV 12 → TUE 17, доска «NEXT CUDA» пустая | Not with a crash on Tuesday. |
| 217 | 13:17.6 | 2.2 | отъезд | Завод работает, тележки денег, календарь | It keeps making money for years and |
| 218 | 13:19.8 | 5.0 | наезд | Календарь YEAR 2027/2029; у пустой доски «NEXT CUDA» люди с бумагами, никто не рисует | never makes the next cuda because nobody left in charge is paid to bet like that. |
| 219 | 13:24.8 | 6.2 | наезд, рывков 1 | TSMC 2013: Моррис Чанг за столом, Дженсен напротив | In 2013, Morris Chang, the founder of TSMC, the company that makes Nvidia's chips, |
| 220 | 13:30.9 | 2.0 | стоит | Чанг предлагает пост CEO | offered Jensen the top job there. Chang |
| 221 | 13:33.0 | 2.5 | наезд | Часы «10 минут» крупно на переднем плане | spent 10 minutes making his pitch. |
| 222 | 13:35.4 | 1.7 | стоит | Дженсен слушает, отвечает «No» | Jensen listened and said no. |
| 223 | 13:37.2 | 1.2 | стоит | ЧК «He already had a job.» | He already had a job. |
| 224 | 13:38.3 | 5.7 | наезд | Кресло Дженсена — пустая кожанка на стуле; затем кожанка рассыпается листками | He doesn't anymore. His plan for this day was to pass on everything he knew as often as he could to |
| 225 | 13:44.0 | 1.4 | наезд | Сверху: 40 000 столов, листки-знания разлетаются по всем | everyone at Nvidia. |
| 226 | 13:45.4 | 3.7 | пан | Букмекер: табло 100%, ценник «$225» рвётся | That two trillion dollar gap is Wall Street betting that it didn't. |
| 227 | 13:49.1 | 4.0 | наезд, рывков 1 | Пресс-конференция: пустое центральное кресло с кожанкой под прожектором, табличка «TUESDAY» | Tuesday won't settle that. The next big bet will. And right now, nobody |
| 228 | 13:53.1 | 2.0 | стоит | ЧК «nobody knows who gets to make it.» | knows who gets to make it. |
| 229 | 13:55.1 | 1.0 | стоит | Финальный кадр: стол пресс-конференции, пустое кресло, кожанка в свете |  |

## Рекламная вставка trench.io

| # | время | дл., с | камера | что на экране | текст |
|---|---|---|---|---|---|
| 230 | 13:56.1 | 16.1 | стоит, рывков 1 | АУТРО-РЕКЛАМА trench.io (ноутбук, Trade on TSLA/META, QR, PAPERB) | And don't forget to go check out trench.io. They have multipliers of all the way to 1,000 X on stocks and crypto. They're also giving away $500 to five people who sign up for free and use code paper B. Link is in the description and pinned comment. |
| 231 | 14:12.3 | 8.0 | стоит | Конечная заставка: аватар, кожанка, «WATCH NEXT» |  |

## Sources

- `raw/donors/2026-11-23-paperbillions-nvidia-without-jensen/video.mp4` (в git не кладётся)
- `raw/donors/2026-11-23-paperbillions-nvidia-without-jensen/video.en.vtt`, `video.en-orig.vtt`
