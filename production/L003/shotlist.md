---
type: video
status: production
tags: [l003, shotlist, animatic, stickman-noir]
created: 2026-11-23
updated: 2026-11-23
sources: [2026-11-23-l003-factcheck.md, 2026-11-23-paperbillions-nvidia-without-jensen]
---

# L003 — раскадровка (шотлист) всего ролика

Собрано 2026-11-23 по `script.md` (текст дословно — через `narration.txt`, здесь только картинка), финальному голосу Fish
(`out/lines_fish.json`, 10:40, **шкала заморожена**: тишина не вставляется, титры глав стоят в паузах 1.0 с), правилам
[[stickman-noir]] (разд. 4–7), [[staging-and-camera]] и грамматике камеры L001/L002. Основа — план конкурента кадр в кадр
(`competitor/shot_for_shot.md`): номер его плана с той же информацией — «(к#N)» в колонке «событие»; рисунок и ракурс свои.
Генератор — `animatic/make_shotlist.py`; старт и длительность — `animatic/make_timing.mjs` + `make_shotlist.py --sync`.

**Правило 3**: Alice Huang нигде не подписана и не показана как шпионка — только атрибуция («US intelligence suspects», NYT;
цитата письма конгрессменов — как цитата письма; слова Трампа «Nobody's proven…» — как цитата). Kimberly Powell — по имени,
с атрибуцией NYT и «not confirmed or denied». Реплики реальных людей — драматизация (в описании ролика).

## Итоги

| | Значение |
|---|---|
| Планов | **247** |
| Длина | **10:42.5** (642.5 с): голос Fish 640.1 с (шкала заморожена) + хвост |
| Склеек в минуту | **23.0** (цель ≥ 19; конкурент 17.1) |
| Средний план / медиана | **2.60 с** / 2.41 с (цель ≤ 3.3 с) |
| Планов > 8 с | 0 · < 1 с: 1 |
| Первые 30 с | 16 планов (32 склеек/мин; цель ≥ 28) |
| Шаблоны | T-year 18, T-card 14, T-number 13, T-doc 12, T-chart 10, T-title 8, T-split 8, T-wheel 6, T-board 4, T-map 3, T-scale 2, T-xpost 2, T-phone 1, T-arch 1 |
| 3D | 4 |
| Локаций (плейтов) | 27 |
| Камера | рывков/вип-панов в 206 планах (83 %), вип-панов 13, статично 40 (16 %); ударов по словам 165 |
| Событий на слове | 291 (27.2/мин) + удары 165 (42.6/мин вместе) |
| Планов кадр-в-кадр с конкурентом (к#) | 182 из 247 |

| Глава | Старт | Планов | с | пл/мин | карточек |
|---|---|---|---|---|---|
| 0. Hook | 0:00.0 | 24 | 53.1 | 27.1 | 1 |
| 1. Twelve Days | 0:53.1 | 37 | 81.5 | 27.2 | 2 |
| 2. The Bets Only He Would Sign | 2:14.6 | 31 | 70.9 | 26.2 | 1 |
| 3. Built Around One Man | 3:25.6 | 31 | 88.0 | 21.1 | 1 |
| 4. The Accountant Takes the Wheel | 4:53.6 | 42 | 106.8 | 23.6 | 4 |
| 5. Tuesday Happened | 6:40.4 | 18 | 58.0 | 18.6 | 1 |
| 6. Who Can Replace a Founder? | 7:38.4 | 29 | 85.3 | 20.4 | 2 |
| 7. The Man Who Wants Him Back | 9:03.7 | 23 | 70.8 | 19.5 | 1 |
| 8. Finale | 10:14.5 | 12 | 28.0 | 25.7 | 1 |

**Обозначения** — как в L001/L002: крупность / шаблон / 3D; в колонке «событие» часть «на «слово» — действие» встаёт ровно на
это слово; текст в «КАПСЕ» — вещь в кадре (табличка, штамп, мел), остаётся до конца плана; «подпись «…»» — подпись места/даты
или имени в нижней трети. Камера: «наезд → стоп → рывок на «слово»», «стоп → вип-пан со смазом на ИМЯ», «панорама/проезд/
отъезд → стоп → рывок», «+ удары ×N» — перекадровка на N ударных словах; «статично (стоп)» — карточки, титры, календарь.

## Локации

| id | Фон в аниматике (заглушка) | Палитра | Главы | Что сюда сведено |
|---|---|---|---|---|
| L01-boardroom | L002 `bg_spacex_boardroom` | холодный, ночь, стекло | 0, 1, 3, 4, 6, 7, 8 | совет: отставка, «Can I keep the jacket?», расследование, «Then no» + шредер, председатель, хедхантеры, коробки на кресле, пустая доска NEXT CUDA |
| L02-ceo-office | L001 `bg_nvidia_ceo_office` | нуар-янтарь, зелёные акценты | 0, 1, 3, 5, 8 | кабинет Дженсена: кожанка на кресле, письмо, письмо сотрудникам, табличка с двери, ящик PLAN B, фишки, финальное пустое кресло |
| L03-two-desks | L001 `bg_nvidia_office_dry` | нуар-янтарь, свет калькулятора | 0, 4 | кабинет Колетт: два стола CEO/CFO, вешалка с кожанкой, конверт-ракета |
| L04-congress | L001 `bg_washington_office` | холодный синий | 1, 6, 7 | три председателя, Капитолий «TO WHOEVER», рукопожатия, слушания 1 декабря |
| L05-newsroom | L001 `bg_newsroom` | нуар-янтарь, мониторы | 1 | печатный станок NYT |
| L06-megaspeed | L001 `bg_megaspeed_office` | дождь, Сингапур | 1 | Megaspeed, ящики «→ CHINA?» |
| L07-dennys | L001 `bg_diner_booth` (+ `bg_desk_dennys_top` сверху) | тёплый день, 1993 | 2 | трое в кабинке, салфетка NVIDIA |
| L08-sega | L002 `bg_meeting_room` | тёплый, Токио 1993 | 2 | «fire yourself», OWED → SHARES |
| L09-nvidia-90s | L002 `bg_openai_2015_office` | тёплый (прошлое) / ночь | 0, 2 | календарь 30 DAYS LEFT, коробка CUDA, финдиректор с плоским графиком, ножницы |
| L10-toronto | L001 `bg_event_hall` | холодный, зал конкурса | 2 | CAT/DOG, две игровые карты |
| L11-trading | L002 `bg_trading_floor` | холодный, табло | 0, 1, 3, 5 | NVDA −14 %, $115.8B, три лагеря, табло гаснет |
| L12-kitchen | L001 `bg_relatives_porch` | тёплый вечер, дом | 3, 5 | зритель: выписка S&P 500, копилка, «So it's fine» |
| L13-court | L002 `bg_courtroom` | холодный, дерево | 1 | иск акционеров |
| L14-hp | L002 `bg_meeting_room` (тонировка) | холодный, 2010 | 4 | HP: уход CEO, «Me. Temporarily.» |
| L15-intel | L001 `bg_washington_cold` | холодный синий, 2018 | 4 | Intel: уход CEO, «permanent? — Sure», лестница техпроцессов, инженер |
| L16-burger | L001 `bg_dennys_dishpit` | кухонный свет | 4 | бургерная с таблицей Excel |
| L17-michelin | `longform/style-test/bg_restaurant_v2` | тёплый янтарь, огонь | 4 | кухня трёх звёзд, шеф ушёл, конкуренты за стеклом |
| L18-google | L001 `bg_event_hall_reverse` | сцена, прожекторы | 4 | занавес с чипа, очередь к стенду |
| L19-ship | нет (тёмная стена) | шторм, ночь | 4 | Колетт у штурвала с кожанкой |
| L20-press | L002 `bg_cnbc_set` | прожектор, пустая сцена | 5, 8 | пустое кресло с кожанкой в луче — сквозной кадр |
| L21-apple85 | L002 `bg_anthropic_2021_tiny` | тёплый, 1985 | 6 | совет Apple, коробка Джобса, кресло под яблоком |
| L22-apple11 | L002 `bg_altman_window` | вечер, 2011 / 2026 | 6, 7 | «It's yours, Tim», ключи; табличка CHAIRMAN |
| L23-podcast | L002 `bg_tv_studio_2023` | тёплая студия | 3, 6 | подкаст: one-on-ones, преемники |
| L24-ring | L002 `bg_boxing_gym` | ночь, прожектор над рингом | 6 | афиша кандидатов, Лиза Су |
| L25-oval | L001 `bg_washington_cold` (тонировка тёплая) | тёплый официальный | 0, 6, 7 | Трамп: телефон, 20 % → 15 %, кожанка Куку → Дженсену |
| L26-doj | L002 `bg_dealbook_stage` | холодный, трибуна | 1 | исполняющий обязанности генпрокурора |
| L27-tsmc | L001 `bg_huang_hall` | тёплый день, 2013 | 8 | Моррис Чанг предлагает пост |

**Шаблоны (T-)**: T-card чёрная карточка, T-title титр главы / название ролика, T-year отрывной календарь (сквозной для
«двенадцати дней»), T-number цифра, T-doc документ/заметка/письмо, T-board доска с фото, T-split экран на 2–3 окна, T-map
карта, T-xpost пост (Truth Social), T-phone экран телефона, T-scale весы, T-chart линия/столбики; **новые**: T-wheel —
колесо-оргсхема (центр JENSEN, 60 фигурок, YES/NO по спицам, катится), T-arch — арка на замковом камне.

**3D**: 3D-hq — коридор штаба Nvidia (`production/L001/scenes/hq_corridor`), 3D-dc — ряды стоек (`production/L002/scenes/colossus`
или `L001/scenes/dc_inspection`), 3D-conveyor — конвейер чипов (`production/L001/scenes/conveyor`). В аниматике — заглушки.

## Раскадровка

### Гл. 0. Hook — 0:00.0, 24 планов, 53.1 с, 27.1 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера |
|---|---|---|---|---|---|---|---|
| 1 | 0:00.0 | This is Jensen. | L02-ceo-office | общий Дженсен у окна штаба | 1.4 | ночь, за панорамным окном светится кампус; Дженсен в кожанке разводит руки над городом; на «Jensen» подпись «JENSEN HUANG — NVIDIA CO-FOUNDER» (к#1) | отъезд → стоп → рывок на «Jensen» |
| 2 | 0:01.4 | For thirty-three years, he ran one company. | T-number | шаблон цифра | 2.9 | счётчик лет «1993 → 2026»; на «thirty-three» встаёт «33 YEARS»; на «company» под цифрой «ONE COMPANY» (к#3) | наезд → стоп → рывок на «thirty-three» и «company» + удары ×2 |
| 3 | 0:04.3 | He saved it from going broke. | L09-nvidia-90s | вставка отрывной календарь | 1.8 | календарь «30 DAYS LEFT»: листки срываются сами; на «broke» ладонь Дженсена прихлопывает лист «30» (к#4–5) | наезд → стоп → рывок на «broke» + удары ×2 |
| 4 | 0:06.1 | He bet on software nobody wanted, | L09-nvidia-90s | общий склад с коробкой | 1.8 | в углу склада коробка; на «software» на ней проступает «CUDA»; на «nobody» с потолка спускается паук на нитке (к#7) | панорама вправо → стоп → рывок на «software» + удары ×2 |
| 5 | 0:07.9 | and waited ten years to be right. | L09-nvidia-90s | крупно коробка в паутине | 2.5 | часы над коробкой щёлкают «10 YEARS»; на «right» коробка вспыхивает зелёными лучами (к#8) | наезд → стоп → рывок на «right» + удары ×2 |
| 6 | 0:10.4 | He turned a gaming-chip maker | L09-nvidia-90s | вставка игровая видеокарта | 1.5 | видеокарта в старом корпусе ПК; на «gaming-chip» вентилятор раскручивается, огоньки бегут (к#9) | наезд → стоп → рывок на «gaming-chip» + удары ×2 |
| 7 | 0:11.9 | into a company worth five trillion dollars. | T-number | шаблон цифра | 3.1 | цифра досчитывает к «$5 TRILLION» на «trillion»; на «company» корона падает на цифру (к#9) | наезд → стоп → рывок на «trillion» и «company» + удары ×2 |
| 8 | 0:15.0 | And on November twelfth, | T-year | шаблон календарь | 1.3 | на «November» на гвоздь падает листок «NOV 12, 2026» | статично (стоп) |
| 9 | 0:16.4 | he walked out of it. | L02-ceo-office | общий кабинет, дверь | 1.3 | Дженсен идёт к двери; на «walked» кожанка слетает с его плеч и падает на кресло (к#11–12) | панорама влево → стоп → рывок на «walked» + удары ×2 |
| 10 | 0:17.6 | BOARD: We accept your resignation. | L01-boardroom | общий совет за длинным столом | 1.4 | шесть членов совета; на «resignation» председательствующая кладёт перед Дженсеном лист «RESIGNATION» (к#14) | наезд → стоп → рывок на «resignation» + удары ×2 |
| 11 | 0:19.1 | JENSEN: Can I keep the jacket? BOARD: No. | L01-boardroom | крупно Дженсен (вип-пан) | 1.7 | Дженсен прижимает кожанку к груди → вип-пан со смазом: на «No» рука совета забирает кожанку, она падает на пол (к#14) | стоп → вип-пан со смазом на BOARD |
| 12 | 0:20.8 | In one morning, Nvidia's stock | L11-trading | средний трейдеры у табло | 1.7 | на «morning» табло «NVDA» разом краснеет; на «stock» трейдер хватается за голову | наезд → стоп → рывок на «morning» и «stock» + удары ×2 |
| 13 | 0:22.6 | fell fourteen percent. | T-number | шаблон цифра | 1.7 | цифра падает к «−14%» на «fourteen»; подпись «IN ONE MORNING» | наезд → стоп → рывок на «fourteen» |
| 14 | 0:24.3 | Over a month, more than a trillion dollars was gone. | T-chart | шаблон график NVDA | 3.1 | линия NVDA с пика; на «month» она обрывается вниз; на «trillion» в провал падает табличка «−$1 TRILLION»; подпись «SINCE LATE OCTOBER» | наезд → стоп → рывок на «month» и «trillion» + удары ×2 |
| 15 | 0:27.4 | The reason? An affair. | T-card | шаблон карточка | 1.8 | карточка «The reason? An affair.» (к#13) | статично (стоп) |
| 16 | 0:29.1 | With a woman US intelligence suspects of working … | T-doc | шаблон газетная вырезка | 3.7 | вырезка «THE NEW YORK TIMES»; на «intelligence» маркер ведёт по строке «US INTELLIGENCE SUSPECTS…»; на «China» штамп «AS REPORTED BY THE NYT» | наезд → стоп → рывок на «intelligence» и «China» + удары ×2 |
| 17 | 0:32.8 | AIDE: So who runs Nvidia now? COLETTE: Me. … | L03-two-desks | средний помощник в дверях (вип-пан) | 3.7 | на «now» помощник показывает на пустое кресло CEO → вип-пан со смазом к Колетт: на «Temporarily» она вешает кожанку на вешалку у калькулятора; подпись «COLETTE KRESS — NVIDIA CFO» (к#25) | стоп → вип-пан со смазом на COLETTE |
| 18 | 0:36.5 | Five days later, | T-year | шаблон календарь | 1.5 | листки «NOV 12 … NOV 17» срываются; на «later» встаёт «NOV 17» | статично (стоп) |
| 19 | 0:37.9 | Nvidia posted the best quarter in its history. | L11-trading | вставка табло | 2.8 | на «best» табло зеленеет «$115.8B»; на «history» штамп «RECORD» | наезд → стоп → рывок на «best» и «history» + удары ×2 |
| 20 | 0:40.7 | And yesterday, the President of the United States … | L25-oval | общий Овальный кабинет | 3.4 | Трамп за столом с телефоном; на «President» подпись «DONALD TRUMP — US PRESIDENT»; на «board» большой палец жмёт «отправить» | наезд → стоп → рывок на «President» и «board» + удары ×2 |
| 21 | 0:44.1 | to take him back. | T-phone | шаблон телефон пост | 1.2 | пост Truth Social в телефоне; на «back» выпадает уведомление «"…REHIRES JENSEN HUANG." — NOV 23» | наезд → стоп → рывок на «back» + удары ×2 |
| 22 | 0:45.3 | The board says no. | L01-boardroom | крупно председатель совета | 1.4 | на «no» молоток бьёт по столу, на телефон падает лист «NO» | наезд → стоп → рывок на «no» + удары ×2 |
| 23 | 0:46.7 | So how does the most valuable company on Earth … | L02-ceo-office | общий пустое кресло в луче | 4.5 | пустое кресло CEO, кожанка на спинке, ценник «MOST VALUABLE COMPANY ON EARTH»; на «one» кожанка медленно сползает (к#30) | отъезд → стоп → рывок на «one» + удары ×2 |
| 24 | 0:51.2 | and can it survive without him? | T-title | шаблон название ролика | 1.9 | засвет в белое → название «Nvidia Without Jensen»; на «without» под названием гаснет лампа над пустым креслом (к#30) | статично (стоп) |

### Гл. 1. Twelve Days — 0:53.1, 37 планов, 81.5 с, 27.2 пл/мин, карточек 2

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера |
|---|---|---|---|---|---|---|---|
| 25 | 0:53.1 | October twenty-ninth. | T-title | шаблон титр | 2.6 | засвет в белое → титр «1. TWELVE DAYS»; под титром отрывной листок «OCT 29» | статично (стоп) |
| 26 | 0:55.7 | The New York Times reports | L05-newsroom | общий редакция ночью | 1.1 | на «Times» печатный станок запускается, полосы бегут; подпись «THE NEW YORK TIMES · OCT 29» | панорама вправо → стоп → рывок на «Times» + удары ×1 |
| 27 | 0:56.8 | that the US government believes Jensen has a … | T-doc | шаблон газетная полоса | 3.4 | полоса газеты; на «government» подсвечивается строка «US GOVERNMENT BELIEVES…»; на «relationship» маркер обводит «"CLOSE RELATIONSHIP"» | наезд → стоп → рывок на «government» и «relationship» + удары ×2 |
| 28 | 1:00.2 | with a woman named Alice Huang. | T-board | шаблон доска фото | 2.3 | на «Alice» на доску прикалывается фото-силуэт с подписью «ALICE HUANG»; нить от фото Дженсена тянется к нему | наезд → стоп → рывок на «Alice» + удары ×1 |
| 29 | 1:02.4 | No relation. | T-card | шаблон карточка | 1.2 | карточка «No relation.» | статично (стоп) |
| 30 | 1:03.6 | She was an executive at Megaspeed | L06-megaspeed | общий офис в Сингапуре | 2.3 | дождь за окном; на «Megaspeed» на двери загорается табличка «MEGASPEED»; подпись «SINGAPORE» | наезд → стоп → рывок на «Megaspeed» + удары ×1 |
| 31 | 1:05.9 | a Singapore company US investigators were already … | T-map | шаблон карта Сингапур | 3.3 | булавка «SINGAPORE»; на «investigators» над ней наводится лупа | наезд → стоп → рывок на «investigators» + удары ×2 |
| 32 | 1:09.2 | for moving Nvidia chips into China. | L06-megaspeed | вставка ящики с чипами | 2.3 | штабель ящиков «NVIDIA»; на «China» на ящик клеится бирка «→ CHINA?»; подпись «PROBE REPORTED BY BLOOMBERG» | наезд → стоп → рывок на «China» + удары ×1 |
| 33 | 1:11.6 | November fifth. | T-year | шаблон календарь | 1.0 | на «fifth» листок «NOV 5» падает на гвоздь | статично (стоп) |
| 34 | 1:12.6 | Three chairmen in Congress | L04-congress | общий зал комитета | 1.7 | три высоких кресла председателей; на «Three» над ними загораются три лампы; подпись «U.S. CONGRESS» | отъезд → стоп → рывок на «Three» |
| 35 | 1:14.3 | foreign affairs, the China committee, and … | L04-congress | средний три таблички | 2.9 | на «foreign» табличка «FOREIGN AFFAIRS»; на «China» — «CHINA COMMITTEE»; на «intelligence» — «INTELLIGENCE» | панорама вправо → рывок на «foreign» и «China» + удары ×1 |
| 36 | 1:17.2 | send Jensen a letter. | T-doc | шаблон письмо Конгресса | 2.0 | конверт «TO: JENSEN HUANG»; на «letter» печать «HOUSE OF REPRESENTATIVES» | наезд → стоп → рывок на «letter» |
| 37 | 1:19.3 | They call her "a publicly reported PRC … | T-doc | шаблон строка письма | 4.2 | письмо «LETTER OF 3 HOUSE CHAIRMEN · NOV 5» с первого кадра; на «publicly» подсвечивается «"A PUBLICLY REPORTED PRC INTELLIGENCE ASSET"»; подпись «— LETTER OF 3 HOUSE CHAIRMEN, NOV 5» | наезд → стоп → рывок на «publicly» + удары ×2 |
| 38 | 1:23.5 | JENSEN: Publicly reported. AIDE: That's the part … | L02-ceo-office | средний Дженсен с письмом (вип-пан) | 3.3 | на «reported» Дженсен опускает письмо → вип-пан со смазом к помощнику: на «worry» тот кладёт на стол свежую газету | стоп → вип-пан со смазом на AIDE |
| 39 | 1:26.7 | November eighth. | T-year | шаблон календарь | 1.0 | на «eighth» листок «NOV 8» | статично (стоп) |
| 40 | 1:27.7 | Jensen writes to every employee. | L02-ceo-office | крупно Дженсен за ноутбуком | 2.1 | ночь, свет экрана на лице; на «employee» в письме строка «TO: ALL NVIDIA EMPLOYEES» | наезд → стоп → рывок на «employee» + удары ×1 |
| 41 | 1:29.9 | "I was unfaithful to my wife." | T-doc | шаблон письмо сотрудникам | 2.0 | письмо «FROM: JENSEN HUANG»; на «unfaithful» подсвечивается «"I WAS UNFAITHFUL TO MY WIFE."» | наезд → стоп → рывок на «unfaithful» + удары ×1 |
| 42 | 1:31.9 | "An apology cannot undo what I have done." | T-card | шаблон карточка-цитата | 2.7 | карточка «"An apology cannot undo what I have done." — JENSEN HUANG, NOV 8» | статично (стоп) |
| 43 | 1:34.6 | The board opens an investigation, | L01-boardroom | общий совет | 1.3 | на «investigation» на стол шлёпается папка «INVESTIGATION» | панорама влево → стоп → рывок на «investigation» + удары ×1 |
| 44 | 1:35.9 | and says it has "no reason to believe" any secrets … | T-doc | шаблон заявление совета | 4.7 | заявление «NVIDIA BOARD — STATEMENT»; на «believe» подсвечивается «"NO REASON TO BELIEVE"»; на «compromised» штамп «BOARD: "NO REASON TO BELIEVE…"» | наезд → стоп → рывок на «believe» и «compromised» + удары ×2 |
| 45 | 1:40.5 | November ninth. | T-year | шаблон календарь | 1.1 | на «ninth» листок «NOV 9» | статично (стоп) |
| 46 | 1:41.7 | Shareholders sue. | L13-court | вставка иск на столе клерка | 1.5 | на «sue» на иск падает штамп «SHAREHOLDER SUIT · SAN JOSE» | наезд → стоп → рывок на «sue» |
| 47 | 1:43.1 | November eleventh. | T-year | шаблон календарь | 1.3 | на «eleventh» листок «NOV 11» | статично (стоп) |
| 48 | 1:44.5 | The Times reports a second relationship | L05-newsroom | крупно печатный станок | 2.1 | на «second» на бегущей полосе всплывает цифра «2» | наезд → стоп → рывок на «second» + удары ×1 |
| 49 | 1:46.5 | with Kimberly Powell, Nvidia's vice president of … | T-board | шаблон доска второе фото | 4.0 | на «Powell» прикалывается второе фото «KIMBERLY POWELL — NVIDIA VP, HEALTHCARE»; на «healthcare» под ним карточка «NYT REPORT · NOT CONFIRMED OR DENIED» | наезд → стоп → рывок на «Powell» и «healthcare» + удары ×1 |
| 50 | 1:50.6 | BOARD MEMBER: How many more are there? | L01-boardroom | крупно член совета | 1.3 | на «more» член совета снимает очки и трёт переносицу | наезд → стоп → рывок на «more» + удары ×1 |
| 51 | 1:51.9 | November twelfth. | T-year | шаблон календарь | 1.1 | на «twelfth» листок «NOV 12» | статично (стоп) |
| 52 | 1:53.0 | Reuters reports a third. | T-board | шаблон доска третье фото | 1.7 | на «third» прикалывается третье фото — силуэт с «?»; под ним «REPORTED BY REUTERS» | наезд → стоп → рывок на «third» |
| 53 | 1:54.7 | That same morning, | L02-ceo-office | общий кабинет утром | 1.1 | на «morning» жалюзи поднимаются, в кабинет падает холодный свет | панорама вправо → стоп → рывок на «morning» |
| 54 | 1:55.8 | Jensen Huang resigns as president, CEO and director. | T-doc | шаблон заявление об уходе | 3.8 | лист «RESIGNATION — NOV 12»; на «president» вычёркивается «PRESIDENT»; на «CEO» вычёркивается «CEO»; на «director» вычёркивается «DIRECTOR» | наезд → стоп → рывок на «president» и «CEO» + удары ×1 |
| 55 | 1:59.6 | Effective immediately. | L02-ceo-office | вставка табличка на двери | 1.4 | на «immediately» рука снимает с двери табличку «JENSEN HUANG — CEO» | наезд → стоп → рывок на «immediately» |
| 56 | 2:01.0 | The stock drops fourteen percent before lunch. | L11-trading | средний трейдеры | 2.7 | на «fourteen» табло «NVDA −14%»; на «lunch» трейдер роняет сэндвич | наезд → стоп → рывок на «fourteen» и «lunch» + удары ×1 |
| 57 | 2:03.7 | Up to six hundred billion dollars, in hours. | T-number | шаблон цифра | 3.0 | цифра досчитывает к «UP TO $600 BILLION» на «billion»; на «hours» подпись «IN HOURS · PER BLOOMBERG» | наезд → стоп → рывок на «billion» и «hours» + удары ×1 |
| 58 | 2:06.8 | And the acting attorney general | L26-doj | общий трибуна Минюста | 1.3 | вспышки фотографов; на «general» подпись «ACTING U.S. ATTORNEY GENERAL» | наезд → стоп → рывок на «general» + удары ×1 |
| 59 | 2:08.1 | says there is no finding of espionage. | T-doc | шаблон заявление Минюста | 2.8 | заявление «U.S. DEPARTMENT OF JUSTICE»; на «finding» подсвечивается «NO FINDING OF ESPIONAGE» | наезд → стоп → рывок на «finding» + удары ×1 |
| 60 | 2:10.9 | No charges. No proof. | T-split | шаблон сплит два штампа | 2.1 | слева папка, справа папка; на «charges» слева штамп «NO CHARGES»; на «proof» справа штамп «NO PROOF» | наезд → стоп → рывок на «charges» и «proof» |
| 61 | 2:13.0 | Just a company with no boss. | L02-ceo-office | общий пустой кабинет | 1.6 | кресло медленно разворачивается к нам — пустое, кожанка на спинке; на «boss» гаснет настольная лампа | отъезд → стоп → рывок на «boss» + удары ×1 |

### Гл. 2. The Bets Only He Would Sign — 2:14.6, 31 планов, 70.9 с, 26.2 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера |
|---|---|---|---|---|---|---|---|
| 62 | 2:14.6 | To see why that matters, | T-title | шаблон титр | 2.8 | засвет в белое → титр «2. THE BETS ONLY HE WOULD SIGN»; ручка ставит подпись под титром (к#31) | статично (стоп) |
| 63 | 2:17.5 | go back to April nineteen ninety-three. | T-year | шаблон календарь перемотка | 2.5 | листки летят назад «2026 … 2000 …»; на «ninety-three» встаёт «APRIL 1993» | статично (стоп) |
| 64 | 2:20.0 | Three engineers, a booth at Denny's, | L07-dennys | общий кабинка Denny's 1993 | 2.3 | тёплый день; трое за столиком; на «Denny's» загорается неон «DENNY'S»; подпись «SAN JOSE · 1993» (к#32) | панорама вправо → стоп → рывок на «Denny's» + удары ×1 |
| 65 | 2:22.3 | and a graphics chip company called Nvidia. | L07-dennys | сверху салфетка у кофе | 2.6 | на «chip» ручка рисует квадрат чипа; на «Nvidia» пишет под ним «NVIDIA» (к#33) | наезд → стоп → рывок на «chip» и «Nvidia» + удары ×1 |
| 66 | 2:24.8 | Their first big chip was built the wrong way. | T-split | шаблон сплит кривые / треугольники | 2.6 | слева чип «CURVES»; на «wrong» справа встаёт стандарт «TRIANGLES», на левом — красный крест (к#34–37) | наезд → стоп → рывок на «wrong» + удары ×2 |
| 67 | 2:27.4 | Its biggest customer, Sega, | L08-sega | общий офис Sega 1993 | 1.7 | на «Sega» загорается вывеска «SEGA»; подпись «TOKYO · 1993» (к#38) | наезд → стоп → рывок на «Sega» |
| 68 | 2:29.2 | was paying for the next one built the same wrong … | L08-sega | вставка контракт на столе | 2.9 | на «paying» штамп «NEXT CHIP — PAID»; на «wrong» поверх — красный крест «SAME DESIGN» | наезд → стоп → рывок на «paying» и «wrong» + удары ×2 |
| 69 | 2:32.1 | So Jensen flew to Japan. | T-map | шаблон карта США → Япония | 2.0 | дуга перелёта от Калифорнии; на «Japan» булавка «TOKYO» (к#39) | наезд → стоп → рывок на «Japan» + удары ×1 |
| 70 | 2:34.0 | JENSEN: Our chip is a dead end. | L08-sega | средний Дженсен у стола босса | 1.7 | на «dead» Дженсен кладёт чип на стол и отодвигает (к#40) | наезд → стоп → рывок на «dead» + удары ×1 |
| 71 | 2:35.8 | Cancel our contract. Hire someone else. | L08-sega | вставка контракт | 2.7 | на «Cancel» Дженсен сам рвёт контракт пополам; на «else» пододвигает чужую визитку (к#40) | наезд → стоп → рывок на «Cancel» и «else» + удары ×1 |
| 72 | 2:38.5 | SEGA: You flew here to fire yourself? | L08-sega | крупно босс Sega | 2.4 | на «yourself» босс снимает очки; подпись «SEGA EXECUTIVE» (к#40) | наезд → стоп → рывок на «yourself» + удары ×1 |
| 73 | 2:40.9 | JENSEN: Yes. And turn your last payment into a … | L08-sega | средний оба над столом | 3.6 | на «payment» расписка «OWED» на столе переворачивается — «SHARES IN NVIDIA» (к#40) | наезд → стоп → рывок на «payment» + удары ×2 |
| 74 | 2:44.5 | Sega said yes. | T-card | шаблон карточка | 1.5 | карточка «Sega said yes.» (к#41) | статично (стоп) |
| 75 | 2:46.1 | Five million dollars, | T-number | шаблон цифра | 1.3 | цифра досчитывает к «$5 MILLION» на «million»; под ней спасательный круг (к#42–43) | наезд → стоп → рывок на «million» |
| 76 | 2:47.4 | and it kept Nvidia alive. | L09-nvidia-90s | общий офис 90-х ночью | 1.8 | на «alive» лампы в тёмном офисе загораются одна за другой (к#43) | панорама влево → стоп → рывок на «alive» + удары ×1 |
| 77 | 2:49.2 | ENGINEER: How long have we got? JENSEN: Thirty … | L09-nvidia-90s | средний инженер у стола (вип-пан) | 3.3 | инженер с кружкой → вип-пан со смазом: на «Thirty» Дженсен стучит по календарю «30 DAYS LEFT» (к#45–46) | стоп → вип-пан со смазом на JENSEN |
| 78 | 2:52.5 | In two thousand six, | T-year | шаблон календарь | 1.7 | на «six» листок «2006» падает на гвоздь | статично (стоп) |
| 79 | 2:54.2 | he spent a fortune on something gamers would never … | L09-nvidia-90s | общий лаборатория 2006 | 3.8 | на «fortune» в коробку «CUDA» сыплются деньги из тачки; на «never» за окном проходят геймеры, не глядя (к#49) | панорама вправо → стоп → рывок на «fortune» + удары ×2 |
| 80 | 2:58.0 | CFO: Three years. Still flat. | L09-nvidia-90s | средний финдиректор у графика | 2.9 | на «flat» указка ведёт по плоской линии «CUDA REVENUE»; подпись «3 YEARS» (к#54) | наезд → стоп → рывок на «flat» + удары ×1 |
| 81 | 3:00.9 | It's eating our margins. | T-chart | шаблон стена прибыли | 1.4 | зелёная стена прибыли; на «eating» из неё выкусывается кусок с надписью «CUDA» (к#52) | наезд → стоп → рывок на «eating» |
| 82 | 3:02.3 | JENSEN: Then leave it out of the forecast. | L09-nvidia-90s | крупно Дженсен | 1.9 | на «forecast» Дженсен вырывает лист «FORECAST» из папки финдиректора (к#56) | наезд → стоп → рывок на «forecast» + удары ×1 |
| 83 | 3:04.2 | Keep it in the company. | L09-nvidia-90s | вставка коробка CUDA | 1.4 | на «company» Дженсен кладёт лист в коробку CUDA и закрывает крышку (к#56) | наезд → стоп → рывок на «company» + удары ×1 |
| 84 | 3:05.6 | In twenty twelve, a team in Toronto | L10-toronto | общий зал конкурса | 1.9 | на «Toronto» подпись «TORONTO · 2012»; на экране «CAT? DOG?» (к#57) | наезд → стоп → рывок на «Toronto» + удары ×1 |
| 85 | 3:07.6 | won an image contest by a mile | T-chart | шаблон гонка столбиков | 2.2 | столбики команд; на «mile» один столбик улетает вверх «WINNER» (к#57) | наезд → стоп → рывок на «mile» + удары ×1 |
| 86 | 3:09.8 | on two Nvidia gaming cards. | L10-toronto | вставка две видеокарты на подиуме | 2.6 | на «two» две игровые видеокарты на подиуме; на «cards» на них ложится медаль «1» (к#58) | наезд → стоп → рывок на «two» и «cards» + удары ×1 |
| 87 | 3:12.3 | Every AI lab on Earth noticed. | T-map | шаблон карта мира | 2.4 | на «Every» точки лабораторий загораются по всему миру; нити тянутся к Санта-Кларе (к#59) | наезд → стоп → рывок на «Every» + удары ×1 |
| 88 | 3:14.7 | Today, analysts say roughly eight | 3D-dc | 3D ряды стоек | 2.4 | проезд вдоль стоек; на «eight» загораются зелёным восемь рядов из десяти (к#61) | проезд → стоп → рывок на «eight» |
| 89 | 3:17.1 | of every ten AI chips are Nvidia's. | T-number | шаблон доля | 2.9 | на «ten» встаёт «~8 IN 10»; подпись «AI CHIPS · ANALYST ESTIMATES» (к#61) | наезд → стоп → рывок на «ten» + удары ×1 |
| 90 | 3:20.0 | Every year CUDA lost money, | L09-nvidia-90s | вставка коробка в паутине | 1.8 | на «money» из щели коробки CUDA сыплются монеты (к#63) | наезд → стоп → рывок на «money» + удары ×1 |
| 91 | 3:21.8 | cutting it was the sensible call. | L09-nvidia-90s | средний финдиректор с ножницами | 2.0 | на «sensible» финдиректор подносит ножницы к ленте «CUDA» (к#63) | наезд → стоп → рывок на «sensible» + удары ×1 |
| 92 | 3:23.8 | Only one man wouldn't make it. | L09-nvidia-90s | крупно Дженсен | 1.8 | на «wouldn't» ладонь Дженсена накрывает ножницы и отводит их (к#63) | наезд → стоп → рывок на «wouldn't» + удары ×1 |

### Гл. 3. Built Around One Man — 3:25.6, 31 планов, 88.0 с, 21.1 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера |
|---|---|---|---|---|---|---|---|
| 93 | 3:25.6 | Most big companies are | T-title | шаблон титр | 2.3 | засвет в белое → титр «3. BUILT AROUND ONE MAN» (к#67) | статично (стоп) |
| 94 | 3:27.8 | built like an office tower. | T-split | шаблон сплит башня | 1.6 | слева на «tower» вырастает офисная башня — оргсхема этажами «CEO · COO · VP · …» (к#71) | наезд → стоп → рывок на «tower» + удары ×1 |
| 95 | 3:29.4 | Nvidia was built like a bicycle wheel. | T-wheel | шаблон колесо | 2.4 | на «wheel» вместо башни встаёт колесо: в центре «JENSEN», спицы к ободу (к#71) | наезд → стоп → рывок на «wheel» + удары ×1 |
| 96 | 3:31.8 | About sixty people reported straight to Jensen. | T-wheel | шаблон колесо сверху | 2.9 | на «sixty» по ободу загораются фигурки, счётчик «60»; на «straight» все спицы вспыхивают к центру (к#73) | панорама влево → рывок на «sixty» + удары ×1 |
| 97 | 3:34.7 | No chief operating officer. No number two. | 3D-hq | 3D коридор штаба | 3.2 | проезд мимо дверей; на «officer» табличка «COO» падает — кабинет пуст; на «two» дверь «No. 2» открывается в пустоту (к#71, к#80) | проезд → стоп → рывок на «officer» и «two» |
| 98 | 3:37.9 | EXEC: Who needs a decision? JENSEN: Me. Yes. Yes. … | T-wheel | шаблон колесо — решения | 4.4 | на «decision» с обода поднимаются руки; на «Yes» по спицам вылетают таблички «YES»; на «No» — «NO»; на «Next» колесо проворачивается (к#74–75) | наезд → стоп → рывок на «decision» и «Yes» + удары ×2 |
| 99 | 3:42.3 | He didn't even hold one-on-ones. | L02-ceo-office | вставка календарь встреч | 1.9 | на «one-on-ones» в пустом календаре зачёркивается «1:1» (к#71) | наезд → стоп → рывок на «one-on-ones» + удары ×1 |
| 100 | 3:44.2 | In his words: "I don't have one-on-ones with them … | L23-podcast | общий подкаст-студия | 4.5 | Дженсен у микрофона, горит «ON AIR»; на «impossible» над ним плашка «"…BECAUSE IT'S IMPOSSIBLE."»; подпись «LEX FRIDMAN PODCAST · MARCH 2026» (к#72) | панорама вправо → стоп → рывок на «impossible» + удары ×2 |
| 101 | 3:48.7 | He personally reviewed the pay of every employee. | L02-ceo-office | сверху стол со стопками | 2.9 | на «pay» стопка листов «PAY REVIEW» растёт до края кадра; на «every» Дженсен ставит галочку (к#73) | наезд → стоп → рывок на «pay» и «every» + удары ×1 |
| 102 | 3:51.6 | It made Nvidia fast. | T-wheel | шаблон колесо катится | 1.6 | на «fast» колесо срывается с места и катится, из-под обода искры (к#76–77) | наезд → стоп → рывок на «fast» |
| 103 | 3:53.3 | As Jensen told Bloomberg, "My management style | T-doc | шаблон заметка Bloomberg | 3.1 | заметка «BLOOMBERG»; на «management» подсвечивается «"MY MANAGEMENT STYLE…"» (к#77) | наезд → стоп → рывок на «management» + удары ×1 |
| 104 | 3:56.3 | is what made it possible for the company to grow." | T-chart | шаблон линия роста | 3.0 | линия выручки Nvidia; на «grow» она взмывает вверх «MADE IT POSSIBLE…» (к#77) | наезд → стоп → рывок на «grow» + удары ×2 |
| 105 | 3:59.3 | It also meant there was no plan B. | L02-ceo-office | вставка ящик стола | 2.3 | на «plan» ящик выдвигается — пусто, на дне табличка «PLAN B» (к#78, к#175) | наезд → стоп → рывок на «plan» + удары ×1 |
| 106 | 4:01.6 | EXEC: So who's number two? AIDE: There isn't one. | L01-boardroom | средний двое у стола (вип-пан) | 2.0 | на «two» руководитель показывает на кресло «No. 2» → вип-пан со смазом: на «one» помощник поднимает табличку — под ней пусто (к#79–81) | стоп → вип-пан со смазом на AIDE |
| 107 | 4:03.7 | And the hub held more than people. It held the … | T-wheel | шаблон колесо — хаб | 3.3 | на «hub» к центру колеса тянутся нити; на «customers» по нитям к центру едут ящики (к#82) | наезд → стоп → рывок на «hub» и «customers» + удары ×2 |
| 108 | 4:06.9 | In the first half of this year, just three direct … | T-board | шаблон доска три покупателя | 2.9 | на «three» прикалываются три силуэта «DIRECT BUYER A», «DIRECT BUYER B», «DIRECT BUYER C» (к#83) | наезд → стоп → рывок на «three» + удары ×2 |
| 109 | 4:09.8 | brought in forty-four cents of every dollar Nvidia … | T-number | шаблон монета | 3.5 | монета досчитывает к «44¢ OF EVERY $1» на «forty-four»; подпись «H1 2026 · 10-Q» (к#84) | наезд → стоп → рывок на «forty-four» + удары ×2 |
| 110 | 4:13.3 | EXEC: And who did they deal with? AIDE: Guess. | L01-boardroom | крупно руководитель (вип-пан) | 1.8 | руководитель разводит руками → вип-пан со смазом: на «Guess» помощник кивает на портрет Дженсена на стене (к#85) | стоп → вип-пан со смазом на AIDE |
| 111 | 4:15.2 | One investor put it this way: | L11-trading | средний инвестор у мониторов | 2.2 | на «investor» подпись «THOMAS FERGUSON — INVESTOR, BLUE BEAR (VIA BLOOMBERG)» (к#86) | наезд → стоп → рывок на «investor» + удары ×1 |
| 112 | 4:17.3 | "I don't know if there's ever been such a key man … | T-arch | шаблон арка | 4.6 | каменная арка над городом; на «key» в замковом камне загорается фигурка «JENSEN»; на «up» арка вздрагивает, сыплется пыль (к#87) | наезд → стоп → рывок на «key» и «up» + удары ×2 |
| 113 | 4:22.0 | For thirty-three years, a company worth trillions … | L01-boardroom | общий стол совета | 4.2 | во главе стола кресло в паутине, табличка «CHAIR OF THE BOARD: —»; на «thirty-three» подпись «33 YEARS»; на «chair» паук перебегает по табличке (к#177) | панорама вправо → стоп → рывок на «chair» + удары ×2 |
| 114 | 4:26.2 | And this wheel holds more than chips. | T-wheel | шаблон колесо — копилки | 2.2 | на «chips» на спицах повисают копилки «401(k)» (к#88) | наезд → стоп → рывок на «chips» + удары ×1 |
| 115 | 4:28.4 | VIEWER: I don't own Nvidia. Got an S&P 500 fund? | L12-kitchen | средний зритель на кухне | 3.5 | зритель с кружкой; на «own» машет рукой; на «fund» на холодильник магнитом прикалывается выписка «S&P 500 FUND» (к#89–91) | наезд → стоп → рывок на «own» и «fund» + удары ×2 |
| 116 | 4:32.0 | VIEWER: Yes. Then you own Nvidia. | L12-kitchen | крупно зритель | 2.3 | на «Yes» кивает; на «own» в выписке на холодильнике загорается строка «NVIDIA» (к#92) | наезд → стоп → рывок на «Yes» и «own» + удары ×1 |
| 117 | 4:34.3 | Put ten thousand dollars in an S&P 500 fund, | T-number | шаблон цифра | 3.0 | цифра досчитывает к «$10,000» на «thousand»; подпись «S&P 500 FUND» (к#94) | наезд → стоп → рывок на «thousand» + удары ×2 |
| 118 | 4:37.3 | and several hundred of it is Nvidia. | T-scale | шаблон весы | 2.7 | на левой чаше «499 OTHERS»; на «Nvidia» на правую падает «NVIDIA: SEVERAL HUNDRED» (к#94–95) | наезд → стоп → рывок на «Nvidia» + удары ×1 |
| 119 | 4:40.0 | Your retirement rides on one company. | L12-kitchen | вставка копилка на чипе | 2.4 | копилка «RETIREMENT» стоит на одной плате; на «one» на плате загорается «NVIDIA» (к#95) | наезд → стоп → рывок на «one» + удары ×1 |
| 120 | 4:42.5 | And that company rode on one man. | T-card | шаблон карточка | 2.3 | карточка «And that company rode on one man.» (к#96) | статично (стоп) |
| 121 | 4:44.8 | VIEWER: I never picked this guy. | L12-kitchen | средний зритель с газетой | 1.5 | на «guy» тычет пальцем в фото Дженсена в газете (к#97) | наезд → стоп → рывок на «guy» + удары ×1 |
| 122 | 4:46.3 | You didn't have to. You just had to save for … | L12-kitchen | вставка пенсионная выписка | 3.2 | на «retirement» на выписку падает штамп «AUTO-ENROLLED» (к#98) | наезд → стоп → рывок на «retirement» + удары ×2 |
| 123 | 4:49.5 | VIEWER: So my retirement rode on his private life. … | L12-kitchen | крупно зритель | 4.1 | на «private» на газете заголовок «NVIDIA CEO RESIGNS»; на «vote» бюллетень «SHAREHOLDER VOTE» сдувает со стола (к#98) | наезд → стоп → рывок на «private» и «vote» + удары ×2 |

### Гл. 4. The Accountant Takes the Wheel — 4:53.6, 42 планов, 106.8 с, 23.6 пл/мин, карточек 4

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера |
|---|---|---|---|---|---|---|---|
| 124 | 4:53.6 | Thursday, November twelfth. | T-title | шаблон титр | 3.0 | засвет в белое → титр «4. THE ACCOUNTANT TAKES THE WHEEL»; под ним листок «THU, NOV 12» (к#111–112) | статично (стоп) |
| 125 | 4:56.6 | Nvidia's new boss is Colette Kress. | L03-two-desks | общий кабинет CEO | 2.7 | Колетт входит в пустой кабинет; на «Kress» подпись «COLETTE KRESS — NVIDIA CFO SINCE 2013» (к#112) | панорама влево → стоп → рывок на «Kress» + удары ×1 |
| 126 | 4:59.3 | Thirteen years running its money. | L03-two-desks | вставка шкаф с папками | 1.9 | на «Thirteen» папки «2013 … 2026» множатся на полках (к#113) | наезд → стоп → рывок на «Thirteen» + удары ×1 |
| 127 | 5:01.3 | Now interim CEO and still CFO. | L03-two-desks | средний два стола | 3.2 | на «CEO» на левый стол табличка «CEO (INTERIM)»; на «CFO» на правый — «CFO» (к#116) | наезд → стоп → рывок на «CEO» и «CFO» + удары ×1 |
| 128 | 5:04.5 | The finance chief reports to herself. | T-card | шаблон карточка | 2.2 | карточка «The finance chief reports to herself.» (к#117) | статично (стоп) |
| 129 | 5:06.6 | ENGINEER: I'd like money for something bold. … | L03-two-desks | средний инженер у стола CEO (вип-пан) | 3.3 | на «bold» инженер кладёт на стол CEO конверт с ракетой → вип-пан со смазом: Колетт перебегает за стол CFO (к#118–120) | стоп → вип-пан со смазом на COLETTE |
| 130 | 5:10.0 | ENGINEER: There aren't any yet. COLETTE: Then come … | L03-two-desks | крупно Колетт за столом CFO (вип-пан) | 3.0 | инженер пожимает плечами → вип-пан со смазом: на «come» Колетт отправляет конверт-ракету обратно (к#121) | стоп → вип-пан со смазом на COLETTE |
| 131 | 5:13.0 | We've seen this move before. | T-card | шаблон карточка | 1.8 | карточка «We've seen this move before.» (к#125) | статично (стоп) |
| 132 | 5:14.7 | August twenty ten. | T-year | шаблон календарь | 1.5 | на «ten» листок «AUG 2010» (к#126) | статично (стоп) |
| 133 | 5:16.3 | HP's CEO resigns | L14-hp | общий коридор HP | 1.7 | CEO выходит с коробкой; на «resigns» с двери снимается табличка «CEO»; подпись «HP · 2010» (к#126–127) | панорама вправо → стоп → рывок на «resigns» |
| 134 | 5:18.0 | over a "close personal relationship" with a … | T-doc | шаблон пресс-релиз HP | 3.3 | пресс-релиз «HP — STATEMENT»; на «relationship» подсвечивается «"CLOSE PERSONAL RELATIONSHIP"»; на «contractor» штамп «RESIGNED» (к#127) | наезд → стоп → рывок на «relationship» и «contractor» + удары ×1 |
| 135 | 5:21.3 | AIDE: So who runs HP now? | L14-hp | общий совет HP — пустое кресло | 1.8 | на «now» все за столом поворачиваются к пустому креслу CEO (к#128) | наезд → стоп → рывок на «now» + удары ×1 |
| 136 | 5:23.1 | CFO: Me. Temporarily. | L14-hp | крупно финдиректор HP | 2.1 | на «Temporarily» садится в кресло CEO; подпись «HP CFO · INTERIM CEO» (к#129) | наезд → стоп → рывок на «Temporarily» |
| 137 | 5:25.2 | In two weeks, HP was fifteen billion dollars … | T-scale | шаблон весы | 3.9 | на левой чаше «HP»; на «weeks» рядом календарь «2 WEEKS»; на «fifteen» с чаши HP слетает гиря «−$15 BILLION» (к#130) | наезд → стоп → рывок на «weeks» и «fifteen» + удары ×2 |
| 138 | 5:29.0 | Over the next year, HP's stock lost almost a third. | T-chart | шаблон график HP и рынок | 3.7 | на «third» линия HP падает «−29.5%» (к#132) | наезд → стоп → рывок на «third» + удары ×2 |
| 139 | 5:32.7 | The market, meanwhile, went up. | L11-trading | средний трейдеры у табло | 1.9 | на «up» табло рынка зеленеет «S&P 500 +6.8%», красная строка «HP» внизу (к#132) | наезд → стоп → рывок на «up» + удары ×1 |
| 140 | 5:34.6 | Twenty eighteen. | T-year | шаблон календарь | 1.3 | на «eighteen» листок «2018» (к#134) | статично (стоп) |
| 141 | 5:35.9 | Intel's CEO resigns over a past relationship with … | L15-intel | общий коридор Intel | 4.3 | на «resigns» с двери снимается табличка «CEO»; подпись «INTEL · 2018» (к#134) | панорама влево → стоп → рывок на «resigns» + удары ×2 |
| 142 | 5:40.2 | AIDE: So who runs Intel now? CFO: Me. Temporarily. | L15-intel | средний совет Intel (вип-пан) | 4.2 | на «now» все смотрят на пустое кресло → вип-пан со смазом: на «Temporarily» финдиректор Intel поднимает руку (к#135–136) | стоп → вип-пан со смазом на CFO |
| 143 | 5:44.4 | BOARD: Want to make it permanent? CFO: Sure. | L15-intel | крупно член совета (вип-пан) | 1.8 | на «permanent» протягивает табличку «CEO» → вип-пан со смазом: на «Sure» финдиректор её берёт (к#137) | стоп → вип-пан со смазом на CFO |
| 144 | 5:46.1 | Under its former finance chief, Intel's next … | L15-intel | вставка лестница техпроцессов | 4.1 | синие ступени на стене; на «step» ступень «NEXT NODE» сползает вниз (к#138) | наезд → стоп → рывок на «step» + удары ×2 |
| 145 | 5:50.2 | and slipped again. | L15-intel | сверхкрупно ступень | 1.6 | на «again» ступень соскальзывает ещё раз и трескается (к#138) | наезд → стоп → рывок на «again» |
| 146 | 5:51.8 | In twenty twenty-one, it brought back an engineer … | L15-intel | общий цех Intel | 3.6 | на «engineer» в цех входит инженер в каске; подпись «2021» (к#138) | отъезд → стоп → рывок на «engineer» + удары ×2 |
| 147 | 5:55.5 | Too late. | T-card | шаблон карточка | 0.8 | карточка «Too late.» (к#139) | статично (стоп) |
| 148 | 5:56.3 | Last year, Nvidia the company that passed it | T-split | шаблон сплит две лестницы | 3.3 | слева синяя лестница «INTEL» осыпается; на «passed» справа вырастает зелёная «NVIDIA» выше (к#140) | наезд → стоп → рывок на «passed» + удары ×1 |
| 149 | 5:59.6 | put five billion dollars into Intel. | T-number | шаблон цифра | 2.2 | цифра досчитывает к «$5 BILLION» на «billion»; подпись «NVIDIA → INTEL · 2025» (к#140) | наезд → стоп → рывок на «billion» + удары ×1 |
| 150 | 6:01.8 | A burger chain can run on a spreadsheet. | L16-burger | общий бургерная | 2.3 | конвейер котлет; на «spreadsheet» над поваром опускается таблица «EXCEL» (к#141) | панорама вправо → стоп → рывок на «spreadsheet» + удары ×1 |
| 151 | 6:04.1 | A kitchen with three Michelin stars can't. | L17-michelin | общий кухня Мишлен | 2.5 | на «three» над кухней загораются три звезды «★★★»; на «can't» пламя со сковороды до потолка (к#142) | наезд → стоп → рывок на «three» и «can't» + удары ×1 |
| 152 | 6:06.6 | Nvidia is that kitchen. | L17-michelin | средний шеф у плиты | 2.0 | шеф в кожанке под фартуком пробует соус; на «kitchen» на фартуке проступает «NVIDIA» (к#143) | наезд → стоп → рывок на «kitchen» |
| 153 | 6:08.6 | And the chef just walked out. | L17-michelin | общий пустая кухня | 1.9 | на «walked» дверь кухни хлопает, колпак шефа падает на плиту (к#144–145) | отъезд → стоп → рывок на «walked» + удары ×1 |
| 154 | 6:10.5 | Rivals can smell it. | L17-michelin | обратная окно кухни | 1.5 | за стеклом принюхиваются двое в фартуках; на «smell» на их бейджах «GOOGLE» и «AMD» (к#146) | наезд → стоп → рывок на «smell» |
| 155 | 6:12.1 | Three days before Jensen quit, | T-year | шаблон календарь | 2.3 | на «days» листки «NOV 12 → NOV 9» летят назад (к#147) | статично (стоп) |
| 156 | 6:14.4 | Google unveiled a new AI chip system | L18-google | общий сцена Google | 2.2 | на «unveiled» занавес слетает с чипа, вспышки (к#148) | наезд → стоп → рывок на «unveiled» + удары ×1 |
| 157 | 6:16.6 | built for governments and regulated industries. | L18-google | вставка таблички покупателей | 2.8 | на «governments» над чипом табличка «GOVERNMENTS»; на «regulated» — «REGULATED INDUSTRIES» (к#148) | наезд → стоп → рывок на «governments» и «regulated» + удары ×1 |
| 158 | 6:19.5 | And every month Nvidia goes without a permanent … | T-year | шаблон календарь листается | 3.3 | на «month» листки «DEC → JAN → FEB» срываются один за другим (к#149) | статично (стоп) |
| 159 | 6:22.7 | a rival's sales pitch gets easier. | L18-google | средний стенды выставки | 2.1 | на «easier» к стенду Google выстраивается очередь; стенд Nvidia пуст, на нём табличка «CEO: —» (к#149) | наезд → стоп → рывок на «easier» + удары ×1 |
| 160 | 6:24.9 | Steadying the ship is the job. | L19-ship | общий палуба в шторм | 2.3 | Колетт у штурвала, на штурвале висит кожанка; на «ship» волна бьёт в борт (к#150) | панорама влево → стоп → рывок на «ship» + удары ×1 |
| 161 | 6:27.2 | Look at what calm costs. | T-card | шаблон карточка | 1.8 | карточка «Look at what calm costs.» (к#151) | статично (стоп) |
| 162 | 6:29.0 | ENGINEER: Colette would you bet our profits on … | L01-boardroom | общий совет — инженер с коробкой | 4.4 | на «profits» инженер ставит на стол коробку «NEXT BIG BET»; на «years» на ней проступает «NO CUSTOMERS FOR YEARS» (к#152) | наезд → стоп → рывок на «profits» и «years» + удары ×2 |
| 163 | 6:33.4 | COLETTE: What's the return? ENGINEER: Nobody knows. | L01-boardroom | крупно Колетт (вип-пан) | 2.6 | на «return» Колетт поднимает калькулятор → вип-пан со смазом: на «knows» инженер пожимает плечами (к#153–154) | стоп → вип-пан со смазом на ENGINEER |
| 164 | 6:36.0 | COLETTE: Then no. Perfect answer. | L01-boardroom | сверхкрупно Колетт | 2.1 | на «no» на коробку падает штамп «DECLINED»; на «Perfect» члены совета одобрительно кивают (к#155–156) | наезд → стоп → рывок на «no» и «Perfect» + удары ×1 |
| 165 | 6:38.1 | It's also the answer that would have killed CUDA. | L01-boardroom | вставка шредер | 2.3 | на «killed» коробка «CUDA» уходит в шредер, из него лентами выходит «C-U-D-A» (к#156–157) | наезд → стоп → рывок на «killed» + удары ×2 |

### Гл. 5. Tuesday Happened — 6:40.4, 18 планов, 58.0 с, 18.6 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера |
|---|---|---|---|---|---|---|---|
| 166 | 6:40.4 | Then came Tuesday, November seventeenth. | T-title | шаблон титр | 3.7 | засвет в белое → титр «5. TUESDAY HAPPENED»; под ним листок «TUE, NOV 17» (к#198) | статично (стоп) |
| 167 | 6:44.1 | The first report without Jensen. | L20-press | общий стол пресс-конференции | 2.2 | ряд микрофонов; на «without» в центре — пустое кресло, на спинке кожанка (к#26) | отъезд → стоп → рывок на «without» + удары ×1 |
| 168 | 6:46.3 | One hundred fifteen point eight billion dollars in … | T-number | шаблон цифра | 4.0 | цифра досчитывает к «$115.8 BILLION» на «billion»; подпись «SALES · Q3 FY2027» (к#199) | наезд → стоп → рывок на «billion» + удары ×2 |
| 169 | 6:50.3 | Up a hundred and three percent. | T-chart | шаблон столбики | 2.1 | на «hundred» столбик квартала вырастает вдвое выше прошлогоднего «+103%» (к#199) | наезд → стоп → рывок на «hundred» + удары ×1 |
| 170 | 6:52.4 | More than a billion dollars a day. | L11-trading | вставка табло | 1.9 | на «day» табло «$1B+ A DAY»; трейдеры аплодируют (к#199–200) | наезд → стоп → рывок на «day» + удары ×1 |
| 171 | 6:54.3 | And a forecast of around one hundred thirty … | T-doc | шаблон прогноз | 3.7 | лист «NVIDIA — OUTLOOK»; на «thirty» подсвечивается «NEXT QUARTER: ~$130 BILLION» (к#200) | наезд → стоп → рывок на «thirty» + удары ×2 |
| 172 | 6:58.0 | VIEWER: So it's fine. | L12-kitchen | средний зритель у ТВ | 1.2 | на «fine» зритель показывает телевизору большой палец (к#211) | наезд → стоп → рывок на «fine» |
| 173 | 6:59.2 | That's the trap. | T-card | шаблон карточка | 1.1 | карточка «That's the trap.» (к#201) | статично (стоп) |
| 174 | 7:00.3 | Those chips were designed, ordered and sold while … | 3D-conveyor | 3D конвейер чипов | 4.5 | ящики едут по ленте; на «designed» на ящиках штамп «DESIGNED»; на «ordered» — «ORDERED»; на «sold» — «SOLD»; на «Jensen» на каждом ящике инициалы «J.H.» (к#202) | проезд → стоп → рывок на «designed» и «sold» |
| 175 | 7:04.8 | The first report after a founder leaves is the … | L02-ceo-office | вставка стол с фишками | 4.8 | стопка фишек «JENSEN'S LAST BETS»; на «bets» фишки превращаются в монеты и катятся по столу (к#110) | наезд → стоп → рывок на «bets» + удары ×2 |
| 176 | 7:09.6 | Intel kept making money for years while it lost … | T-split | шаблон сплит деньги / лидерство | 3.4 | слева на «money» мешок «PROFIT ↑» растёт; справа на «lead» падает корона «LEAD ↓» (к#202) | наезд → стоп → рывок на «money» и «lead» + удары ×2 |
| 177 | 7:13.0 | Before the report, Wall Street was split three ways. | L11-trading | общий зал делится на три | 3.5 | на «three» мелом по полу проводятся две линии — трейдеры расходятся в три лагеря (к#203) | панорама вправо → стоп → рывок на «three» + удары ×2 |
| 178 | 7:16.5 | One bear said Jensen built the company around … | T-split | шаблон сплит лагерь 1 | 5.2 | на «bear» встаёт табличка «BEAR»; на «insider» печатается «NO INSIDER CAN RUN IT ALL»; подпись «JAY GOLDBERG (PARAPHRASED)» (к#203) | наезд → стоп → рывок на «bear» и «insider» + удары ×2 |
| 179 | 7:21.6 | One investor bought the dip, pointing to how … | T-chart | шаблон график Apple 2011 | 5.5 | на «dip» рука ставит флажок «BUY» в провал; на «Jobs» линия «APPLE · 2011» уходит вверх; подпись «DAN NILES (VIA BENZINGA)» (к#203) | наезд → стоп → рывок на «dip» и «Jobs» + удары ×2 |
| 180 | 7:27.2 | And one said Nvidia was worth a quarter less … | T-number | шаблон ценник | 3.6 | на «quarter» цифра встаёт «−25%»; на «without» ценник рвётся пополам; подпись «DAN IVES» (к#203) | наезд → стоп → рывок на «quarter» и «without» + удары ×2 |
| 181 | 7:30.8 | And the stock? Up after the bell. Down the next day. | T-chart | шаблон график NVDA по часам | 3.5 | на «Up» линия прыгает вверх «AFTER HOURS ↑»; на «Down» падает «NEXT DAY ↓» (к#199) | наезд → стоп → рывок на «Up» и «Down» + удары ×2 |
| 182 | 7:34.3 | Wall Street wasn't pricing the quarter. | L11-trading | средний трейдеры спиной к табло | 2.3 | на «quarter» табло с «$115.8B» гаснет; все поворачиваются к пустому экрану (к#226) | наезд → стоп → рывок на «quarter» + удары ×1 |
| 183 | 7:36.6 | It was pricing the empty chair. | L20-press | общий пустое кресло в прожекторе | 1.8 | на «chair» на кожанку на кресле вешается ценник «?» (к#227) | отъезд → стоп → рывок на «chair» + удары ×1 |

### Гл. 6. Who Can Replace a Founder? — 7:38.4, 29 планов, 85.3 с, 20.4 пл/мин, карточек 2

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера |
|---|---|---|---|---|---|---|---|
| 184 | 7:38.4 | Apple lost Steve Jobs twice. | T-title | шаблон титр | 3.6 | засвет в белое → титр «6. WHO CAN REPLACE A FOUNDER?» (к#157) | статично (стоп) |
| 185 | 7:42.0 | The first time, it nearly went broke. | L21-apple85 | вставка яблоко на столе | 2.5 | на «broke» яблоко «1985» чернеет и сморщивается (к#158) | наезд → стоп → рывок на «broke» + удары ×1 |
| 186 | 7:44.4 | The second time, it became one of the richest … | L22-apple11 | вставка яблоко под лампой | 3.6 | на «richest» яблоко «2011» наливается золотом, вокруг сыплются монеты (к#158) | наезд → стоп → рывок на «richest» + удары ×2 |
| 187 | 7:48.1 | The difference was who picked the next boss. | T-card | шаблон карточка | 3.0 | карточка «The difference was who picked the next boss.» (к#158) | статично (стоп) |
| 188 | 7:51.1 | Nineteen eighty-five. | T-year | шаблон календарь | 1.6 | на «eighty-five» листок «1985» (к#159) | статично (стоп) |
| 189 | 7:52.8 | Apple's board strips Jobs of his duties. | L21-apple85 | общий совет Apple 1985 | 2.6 | на «strips» табличку «STEVE JOBS» снимают со стола; подпись «CUPERTINO · 1985» (к#159) | панорама вправо → стоп → рывок на «strips» + удары ×1 |
| 190 | 7:55.4 | BOARD: We're backing the professional, Steve. … | L21-apple85 | средний член совета (вип-пан) | 3.7 | на «professional» член совета протягивает картонную коробку → вип-пан со смазом: на «Sure» Джобс берёт коробку; подпись «STEVE JOBS — APPLE CO-FOUNDER» (к#160–161) | стоп → вип-пан со смазом на JOBS |
| 191 | 7:59.1 | Apple goes through three CEOs in twelve years, | L21-apple85 | общий кресло под яблоком | 2.7 | на «three» таблички на кресле меняются трижды «CEO · CEO · CEO»; на «twelve» подпись «1985 → 1997» (к#162) | наезд → стоп → рывок на «three» и «twelve» + удары ×1 |
| 192 | 8:01.8 | and nearly runs out of money. | L21-apple85 | вставка касса | 2.3 | на «money» ящик кассы выезжает пустым, из него вылетает моль (к#164) | наезд → стоп → рывок на «money» + удары ×1 |
| 193 | 8:04.1 | Twenty eleven is the opposite. | T-year | шаблон календарь | 1.6 | на «eleven» листки летят вперёд, встаёт «2011» (к#167) | статично (стоп) |
| 194 | 8:05.7 | Jobs picks his successor himself: Tim Cook. | L22-apple11 | вставка лист на столе | 3.1 | на «successor» рука пишет «TIM COOK»; рядом связка ключей (к#169) | наезд → стоп → рывок на «successor» + удары ×1 |
| 195 | 8:08.8 | JOBS: It's yours, Tim. You already know where … | L22-apple11 | средний Джобс и Кук | 3.0 | на «yours» Джобс протягивает Куку ключи; на «everything» Кук оглядывает кабинет; подпись «TIM COOK — APPLE COO» (к#171) | наезд → стоп → рывок на «yours» и «everything» + удары ×2 |
| 196 | 8:11.8 | Cook took over a company worth about three hundred … | T-chart | шаблон график Apple | 4.0 | на «fifty» точка «$350B · 2011» (к#172) | наезд → стоп → рывок на «fifty» + удары ×2 |
| 197 | 8:15.8 | It went on to be worth trillions. | T-number | шаблон цифра | 2.0 | на «trillions» встаёт «TRILLIONS»; подпись «APPLE UNDER TIM COOK» (к#173) | наезд → стоп → рывок на «trillions» + удары ×1 |
| 198 | 8:17.7 | Nvidia, this month, is nineteen eighty-five. | T-card | шаблон карточка | 3.3 | карточка «Nvidia, this month, is 1985.» (к#174) | статично (стоп) |
| 199 | 8:21.1 | In March, on a podcast, | L23-podcast | общий подкаст-студия | 1.5 | Дженсен и ведущий у микрофонов; на «March» подпись «MARCH 2026»; на «podcast» загорается «ON AIR» (к#176) | панорама влево → стоп → рывок на «podcast» + удары ×1 |
| 200 | 8:22.5 | Jensen waved off classic succession plans. | L23-podcast | крупно Дженсен | 3.3 | на «waved» Дженсен отмахивается; на «plans» папка «SUCCESSION PLAN» соскальзывает со стола (к#176) | наезд → стоп → рывок на «waved» и «plans» + удары ×1 |
| 201 | 8:25.8 | His idea was to pass on what he knew "as often and … | T-doc | шаблон цитата из подкаста | 4.7 | расшифровка «LEX FRIDMAN PODCAST #494»; на «continuously» подсвечивается «"AS OFTEN AND CONTINUOUSLY AS YOU CAN."» (к#176) | наезд → стоп → рывок на «continuously» + удары ×2 |
| 202 | 8:30.5 | And the real list of candidates didn't exist. | L01-boardroom | вставка папка кандидатов | 2.6 | на «exist» папка «CANDIDATES» открывается — пустая (к#185) | наезд → стоп → рывок на «exist» + удары ×1 |
| 203 | 8:33.2 | The board had to hire an outside firm to write it. | L01-boardroom | средний человек с портфелем | 2.8 | на «firm» в зал входит человек с портфелем «SEARCH FIRM» (к#186) | наезд → стоп → рывок на «firm» + удары ×2 |
| 204 | 8:36.0 | EXEC: So who's on it? AIDE: Colette. A few of … | L24-ring | общий ринг — афиша боя | 5.0 | на «Colette» на афише «TONIGHT'S CARD» встаёт «KRESS»; на «engineers» — «ENGINEERS»; на «Su» — «LISA SU» (к#181–182) | наезд → стоп → рывок на «Colette» и «engineers» + удары ×2 |
| 205 | 8:40.9 | EXEC: Doesn't she run AMD? The rival? | L24-ring | средний Лиза Су выходит на ринг | 2.4 | на «AMD» на халате надпись «AMD»; подпись «LISA SU — AMD CEO» (к#183) | наезд → стоп → рывок на «AMD» + удары ×1 |
| 206 | 8:43.3 | AIDE: Yes. She's also a distant relative of … | L24-ring | крупно два портрета у ринга | 3.2 | на «relative» между портретами Су и Дженсена натягивается нить «DISTANT RELATIVES» (к#184) | наезд → стоп → рывок на «relative» + удары ×2 |
| 207 | 8:46.4 | Whoever gets the job also inherits Washington | L04-congress | общий Капитолий | 2.7 | на «Washington» на ступенях Капитолия лента-бант «TO WHOEVER»; подпись «WASHINGTON» (к#187) | подъём → стоп → рывок на «Washington» + удары ×1 |
| 208 | 8:49.1 | where Jensen did the talking himself. | L04-congress | средний Дженсен жмёт руки | 2.0 | на «talking» Дженсен жмёт руку конгрессмену, вспышка фотографа (к#188) | наезд → стоп → рывок на «talking» + удары ×1 |
| 209 | 8:51.2 | Last year, the President wanted twenty percent of … | T-number | шаблон доля | 5.4 | на «twenty» встаёт «20%»; подпись «OF NVIDIA'S CHINA CHIP SALES» (к#189) | наезд → стоп → рывок на «twenty» + удары ×2 |
| 210 | 8:56.6 | Jensen talked him down to fifteen. | L25-oval | средний Трамп и Дженсен | 2.2 | на «fifteen» Трамп зачёркивает на листе «20%» и пишет «15%» (к#189–190) | наезд → стоп → рывок на «fifteen» + удары ×1 |
| 211 | 8:58.8 | That deal was personal. | L25-oval | вставка фото рукопожатия | 1.6 | на «personal» рукопожатие застывает фотографией в рамке (к#191) | наезд → стоп → рывок на «personal» |
| 212 | 9:00.4 | A new boss inherits the hearings, not the … | T-split | шаблон сплит слушания / дружба | 3.3 | слева на «hearings» на стол падает коробка «HEARINGS»; справа на «friendship» рамка с рукопожатием трескается (к#192) | наезд → стоп → рывок на «hearings» и «friendship» + удары ×2 |

### Гл. 7. The Man Who Wants Him Back — 9:03.7, 23 планов, 70.8 с, 19.5 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера |
|---|---|---|---|---|---|---|---|
| 213 | 9:03.7 | The board isn't waiting. | T-title | шаблон титр | 2.7 | засвет в белое → титр «7. THE MAN WHO WANTS HIM BACK» | статично (стоп) |
| 214 | 9:06.4 | It named its first chairman ever: Harvey Jones. | L01-boardroom | общий совет | 3.5 | на «chairman» на кресло председателя ставят табличку «CHAIRMAN»; на «Jones» подпись «HARVEY JONES — NVIDIA CHAIRMAN» (к#178) | панорама вправо → стоп → рывок на «chairman» + удары ×1 |
| 215 | 9:09.8 | It hired headhunters, Heidrick Struggles, | L01-boardroom | средний хедхантеры с биноклями | 2.6 | на «headhunters» в двери двое с биноклями; на «Heidrick» подпись «HEIDRICK & STRUGGLES» (к#186) | наезд → стоп → рывок на «headhunters» и «Heidrick» + удары ×1 |
| 216 | 9:12.4 | to find a new CEO. | L01-boardroom | вставка объявление на стене | 2.0 | на «CEO» на стену шлёпается объявление «WANTED: CEO» | наезд → стоп → рывок на «CEO» + удары ×1 |
| 217 | 9:14.4 | JONES: We are not planning to bring Jensen back. | L01-boardroom | крупно Джонс | 2.1 | на «back» Джонс закрывает дверцу шкафа с кожанкой | наезд → стоп → рывок на «back» + удары ×2 |
| 218 | 9:16.5 | But Washington has other plans. And they keep … | L25-oval | общий Овальный кабинет | 3.4 | на «Washington» Трамп берёт телефон; на «changing» флюгер на столе разворачивается (к#193) | наезд → стоп → рывок на «Washington» + удары ×2 |
| 219 | 9:19.9 | The same day Jensen resigned, the President had … | L25-oval | крупно Трамп печатает | 3.9 | на «resigned» подпись «NOV 12»; на «pick» большой палец жмёт «отправить» (к#193) | наезд → стоп → рывок на «resigned» и «pick» + удары ×2 |
| 220 | 9:23.8 | "TIM COOK of Apple. A Legend replaces a Legend!" | T-xpost | шаблон пост Truth Social | 3.3 | пост «NOV 12, 2026» печатается сам; на «Legend» подсвечивается «A Legend replaces a Legend!» (к#194) | наезд → стоп → рывок на «Legend» + удары ×2 |
| 221 | 9:27.1 | EXEC: Doesn't Tim Cook already have a job? | L01-boardroom | крупно руководитель с телефоном | 2.1 | на «job» руководитель разворачивает телефон с постом к камере (к#195) | наезд → стоп → рывок на «job» + удары ×1 |
| 222 | 9:29.2 | AIDE: He stepped down as Apple's CEO in September. … | L22-apple11 | общий кабинет Кука | 4.2 | на «September» табличка на двери «CEO» сменяется на «CHAIRMAN»; подпись «SEPTEMBER 2026» (к#195) | наезд → стоп → рывок на «September» и «CHAIRMAN» + удары ×2 |
| 223 | 9:33.4 | So the pick to replace a CEO who just left… is a … | T-split | шаблон сплит два пустых кресла | 4.9 | слева на «replace» кресло «NVIDIA · JUST LEFT»; справа на «is» кресло «APPLE · JUST LEFT» (к#195) | наезд → стоп → рывок на «replace» и «is» + удары ×2 |
| 224 | 9:38.3 | November sixteenth. | T-year | шаблон календарь | 1.3 | на «sixteenth» листок «NOV 16» | статично (стоп) |
| 225 | 9:39.6 | The President: "Nobody's proven that she's a spy." | T-card | шаблон карточка-цитата | 4.0 | карточка «"Nobody's proven that she's a spy." — DONALD TRUMP, NOV 16» | статично (стоп) |
| 226 | 9:43.6 | November twenty-third, a new idea: | T-year | шаблон календарь | 3.2 | на «twenty-third» листок «NOV 23» | статично (стоп) |
| 227 | 9:46.8 | "I hope the Board of Nvidia rehires Jensen Huang." | T-xpost | шаблон пост Truth Social | 3.3 | пост «NOV 23, 2026»; на «rehires» подсвечивается «rehires Jensen Huang» | наезд → стоп → рывок на «rehires» + удары ×2 |
| 228 | 9:50.1 | In under two weeks, the President's pick went from … | L25-oval | общий Трамп с кожанкой | 3.1 | Трамп держит кожанку; на «Cook» протягивает её к фото Кука (к#25, к#192) | панорама вправо → стоп → рывок на «Cook» + удары ×2 |
| 229 | 9:53.1 | back to the man who just quit. | L25-oval | крупно Трамп с кожанкой | 2.3 | на «quit» Трамп разворачивается и протягивает кожанку к фото Дженсена | наезд → стоп → рывок на «quit» + удары ×1 |
| 230 | 9:55.5 | BOARD MEMBER: Can he do that? BOARD MEMBER 2: No. … | L01-boardroom | средний два члена совета (вип-пан) | 4.2 | на «do» член совета показывает на телефон → вип-пан со смазом: на «hard» второй кладёт телефон экраном вниз — он тут же звонит | стоп → вип-пан со смазом на BOARD MEMBER 2 |
| 231 | 9:59.6 | Because the next boss doesn't just inherit the … | L01-boardroom | вставка кресло CEO | 3.1 | на «chips» на пустое кресло CEO ставят коробку «CHIPS» | наезд → стоп → рывок на «chips» + удары ×2 |
| 232 | 10:02.7 | They inherit China, export rules, and Congress. | L01-boardroom | сверхкрупно стопка коробок на кресле | 3.4 | на «China» сверху падает коробка «CHINA»; на «export» — «EXPORT RULES»; на «Congress» — «CONGRESS», стопка шатается | наезд → стоп → рывок на «China» и «export» + удары ×1 |
| 233 | 10:06.1 | And on December first, Jensen is due | T-year | шаблон календарь | 2.3 | на «December» листок «DEC 1» | статично (стоп) |
| 234 | 10:08.4 | to sit down with three House committees. | L04-congress | общий зал слушаний | 2.4 | на «three» загораются три таблички комитетов; в центре стол свидетеля «MR. HUANG»; подпись «PER CNN» | отъезд → стоп → рывок на «three» + удары ×1 |
| 235 | 10:10.8 | The man who left still has to answer the questions. | L04-congress | крупно стол свидетеля | 3.7 | на «questions» на микрофоне загорается красный огонёк | наезд → стоп → рывок на «questions» + удары ×2 |

### Гл. 8. Finale — 10:14.5, 12 планов, 28.0 с, 25.7 пл/мин, карточек 1

| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера |
|---|---|---|---|---|---|---|---|
| 236 | 10:14.5 | In twenty thirteen, the founder of TSMC | L27-tsmc | общий кабинет TSMC 2013 | 3.2 | на «thirteen» подпись «HSINCHU · 2013»; на «founder» подпись «MORRIS CHANG — TSMC FOUNDER» (к#219) | панорама вправо → стоп → рывок на «founder» + удары ×1 |
| 237 | 10:17.7 | the company that makes Nvidia's chips | L27-tsmc | вставка пластина на столе | 2.2 | на «chips» на кремниевой пластине вспыхивают зелёные квадраты «NVIDIA» | наезд → стоп → рывок на «chips» + удары ×1 |
| 238 | 10:19.9 | offered Jensen the top job there. | L27-tsmc | средний Чанг и Дженсен | 1.9 | на «job» Чанг пододвигает табличку «CEO — TSMC»; часы на столе «10 MIN» (к#220–221) | наезд → стоп → рывок на «job» + удары ×1 |
| 239 | 10:21.8 | Jensen said no. He already had a job. | L27-tsmc | крупно Дженсен | 2.9 | на «no» Дженсен отодвигает табличку; на «job» поправляет воротник кожанки (к#222–223) | наезд → стоп → рывок на «no» и «job» + удары ×1 |
| 240 | 10:24.7 | He doesn't anymore. | L02-ceo-office | общий пустое кресло с кожанкой | 1.2 | на «anymore» кожанка на пустом кресле рассыпается листками по столам (к#224–225) | отъезд → стоп → рывок на «anymore» |
| 241 | 10:25.9 | Nvidia will keep making money for years. | 3D-conveyor | 3D конвейер с тележками денег | 2.6 | тележки с деньгами едут по ленте; на «years» над лентой табло «2026 · 2027 · 2028» (к#217) | проезд → стоп → рывок на «years» |
| 242 | 10:28.5 | The chips are mapped out through twenty … | T-chart | шаблон дорога-график | 2.7 | дорога-линия поднимается вверх к флажку «2028»; на «twenty-eight» линия доходит до флажка и обрывается (к#214) | наезд → стоп → рывок на «twenty-eight» + удары ×1 |
| 243 | 10:31.2 | The danger isn't a crash. | T-card | шаблон карточка | 1.6 | карточка «The danger isn't a crash.» (к#215–216) | статично (стоп) |
| 244 | 10:32.8 | It's that nobody left in charge | L01-boardroom | общий пустая доска | 1.5 | у доски «NEXT CUDA» люди с калькуляторами; на «charge» все поворачиваются друг к другу — никто не берёт маркер (к#218) | наезд → стоп → рывок на «charge» + удары ×1 |
| 245 | 10:34.4 | is paid to make the next bet like CUDA. | L01-boardroom | сверхкрупно маркер у доски | 2.7 | на «CUDA» колпачок маркера щёлкает и закрывается; на калькуляторе «0» (к#218) | наезд → стоп → рывок на «CUDA» + удары ×2 |
| 246 | 10:37.1 | And right now, nobody knows who gets to make it. | L20-press | общий пустое кресло в прожекторе | 3.4 | на «nobody» прожектор сужается до кожанки на пустом кресле; табличка «CEO: ?» (к#227–228) | отъезд → стоп → рывок на «nobody» + удары ×2 |
| 247 | 10:40.5 | — (без голоса, музыка) | L20-press | сверхкрупно кожанка на кресле | 2.0 | кожанка в луче; прожектор гаснет (к#229) | медленный наезд |

## Проверка

- Слово события не нашлось в своём плане (встаёт в свободный слот): 0
- Планов > 8 с: нет
- Планов < 0.8 с: нет

## Sources

- `production/L003/script.md`, `production/L003/narration.txt`, `production/L003/out/lines_fish.json`
- `production/L003/competitor/shot_for_shot.md`, `structure.md`, `dynamics.md`
- `raw/research/2026-11-23-l003-factcheck.md`
