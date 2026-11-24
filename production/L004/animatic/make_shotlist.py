# -*- coding: utf-8 -*-
"""make_shotlist.py — раскадровка L004 (shotlist.md) из списка планов ниже + narration.txt (= текст script.md, сверен make_narration.py).
  python -X utf8 production/L004/animatic/make_shotlist.py          — пишет shotlist.md (старт/длительность 0)
  python -X utf8 production/L004/animatic/make_shotlist.py --sync   — после make_timing.mjs: старт, длительность, шапки глав, итоги, проверка
Как в L003 (production/L003/animatic/make_shotlist.py): план задаётся началом своего куска текста (первые слова, как в сценарии;
'—' — план без голоса), локацией, крупностью, событием («на «слово» — действие», части через «;») и, если нужно, камерой (иначе —
грамматика L001: наезд → стоп → рывок на первое ударное слово события; карточки и титры — статично).
Основа — план конкурента кадр в кадр (competitor/shot_for_shot.md): тема плана k= -> номера его планов из K (колонка «к#»).
НОВОЕ L004 (правила динамики Рауана по разбору Топлеса, raw/research/2026-11-24-toples-delivery-study.md, разд. 6–7):
  смена картинки каждые 3–5 с максимум, на перечислениях 1–2 с; ≥ 24 склеек/мин; средний план ≤ 2,6 с; планов > 6 с — 0;
  каждая цифра и имя — крупно на экран; сквозной штамп «NO, THANKS»; сквозной график акции INTC; диалоги — смена плана на каждой
  реплике; «But…» в конце главы — BUT-акцент (рывок/резкая смена, метка для звука); лица — только ключи EMO (film/tools/charsheet.mjs).
Шкала голоса ЗАМОРОЖЕНА (out/lines_fish.json): тишину не вставляем, титры глав стоят в паузах 1.0 с перед главами."""
import os, re, sys, json
sys.stdout.reconfigure(encoding='utf-8')
D = os.path.dirname(os.path.abspath(__file__)); L = os.path.dirname(D)
sys.path.insert(0, L)
import make_narration as MN

CH = {0: 'Hook', 1: 'The King', 2: 'Miss #1: The iPhone', 3: 'Miss #2: Nvidia', 4: "Miss #3: The Factory That Couldn't",
      5: 'Miss #4: Apple Walks Out', 6: 'The Savior', 7: 'New Boss, New Owners', 8: 'The Rocket', 9: 'The Crash', 10: 'Ending'}
FACES = {'neutral', 'talk', 'stone', 'calm', 'smile', 'happy', 'worried', 'sad', 'surprised', 'annoyed', 'shock', 'nervous', 'smug',
         'question', 'jawDrop', 'delight'}   # = FACE_KEYS film/tools/charsheet.mjs

S = []  # (start, loc, framing, event, camera|None, silent_dur|None, k)
def ch(n): S.append(('CH', n))
def p(start, loc, framing, event, cam=None, dur=None, k=None): S.append((start, loc, framing, event, cam, dur, k))
def BUT(w='But'): return f'резкий наезд → стоп → рывок на «{w}» · BUT-акцент'

# ───────────────────────── 0. Hook ─────────────────────────
ch(0)
p('Look at this chart.', 'T-chart', 'шаблон график INTC (хук)', 'график акции Intel рисуется: долго ползёт по дну, взлетает почти вчетверо и обрывается; на «chart» линия доходит до обрыва', 'отъезд → стоп → рывок на «chart»', k='stock')
p('Bitcoin?', 'L05-kitchen', 'средний зритель с телефоном', 'зритель щурится на тот же график в телефоне (лицо: question); на «Bitcoin» над головой пузырь-догадка «₿ BITCOIN?»')
p('My sleep schedule?', 'L05-kitchen', 'крупно зритель сонный', 'мешки под глазами, зевает (лицо: worried); на «sleep» второй пузырь «MY SLEEP SCHEDULE?»')
p('No.', 'T-chart', 'шаблон график INTC (весь)', 'график целиком с первого кадра; на «Intel» над ним впечатывается «INTEL · INTC»', 'наезд → стоп → рывок на «Intel»', k='stock')
p("The company that's probably inside", 'L05-kitchen', 'вставка ноутбук зрителя', 'на «inside» в углу ноутбука вспыхивает стикер «INTEL INSIDE»; на «watching» в экране отражается зритель', k='wintel')
p('In June, Intel hit an all-time record.', 'T-chart', 'шаблон график INTC (рекорд)', 'линия взлетает к пику; на «record» табличка «$140.94 — RECORD»; подпись «JUNE 22, 2026»', k='stock')
p('The stock had almost quadrupled', 'T-number', 'шаблон цифра', 'цифра досчитывает к «×4» на «quadrupled»; подпись «IN SIX MONTHS»')
p('Then, on October thirtieth,', 'T-year', 'шаблон календарь', 'на «October» на гвоздь падает листок «OCT 30, 2026»')
p('it had its worst day since 1974.', 'T-number', 'шаблон цифра', 'на «worst» впечатывается «WORST DAY SINCE 1974»; подпись «INTEL · OCT 30, 2026»', k='flames')
p('One afternoon.', 'L17-trading', 'общий трейдеры у табло', 'на «afternoon» табло разом краснеет «INTC ▼»; трейдеры замирают (лицо: shock)', k='flames')
p('One hundred and forty billion', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$140 BILLION» на «billion»; на «gone» штамп «GONE»', k='flames')
p("That's like every person in America", 'T-map', 'шаблон карта США', 'карта США заполняется человечками; на «America» подпись «≈ 340 MILLION PEOPLE»')
p('losing four hundred dollars before dinner.', 'L05-kitchen', 'средний зритель за ужином', 'зритель с вилкой над тарелкой; на «four» из кармана вылетают купюры «−$400»; на «dinner» часы на стене «6 PM» (лицо: shock)')
p("And here's the crazy part.", 'L03-intel-ceo', 'общий кабинет CEO Intel 2006', 'ночь, лампа над столом; на «crazy» лампа щёлкает и разгорается')
p('Intel saw almost every disaster coming.', 'L03-intel-ceo', 'средний Отеллини за столом', 'на «disaster» на стол один за другим падают три конверта «iPHONE · NVIDIA · OPENAI»; подпись «PAUL OTELLINI — INTEL CEO 2005–2013»', k='iphone')
p('And said "no, thanks."', 'L03-intel-ceo', 'сверхкрупно штамп над конвертами', 'рука Отеллини заносит штамп; на «thanks» штамп бьёт по верхнему конверту «NO, THANKS»', k='iphone')
p('OTELLINI: No, thanks.', 'L03-intel-ceo', 'крупно Отеллини', 'Отеллини отодвигает конверт двумя пальцами (лицо: smug)')
p("JOBS: It's a phone.", 'L04-apple-office', 'крупно Джобс с телефоном', 'Джобс у телефона, в руке прототип под тканью (лицо: question); подпись «STEVE JOBS — APPLE CEO»')
p('OTELLINI: Exactly.', 'L03-intel-ceo', 'средний Отеллини с трубкой', 'на «Exactly» кладёт трубку (лицо: smug); на «thanks» второй удар штампа «NO, THANKS»')
p('In the next ten minutes,', 'T-title', 'шаблон название ролика', 'засвет в белое → название «How Intel Missed Everything»; на «minutes» под названием бежит таймер «10:00»')
p('why Intel turned down the iPhone,', 'L04-apple-office', 'вставка коробка iPhone 2007', 'номер «1/6» в углу; на «iPhone» по коробке бьёт штамп «NO, THANKS»', k='iphone')
p('how it could have bought Nvidia', 'L06-intel-board', 'вставка папка на столе совета', 'номер «2/6»; на «Nvidia» на стол ложится зелёная папка «NVIDIA»', k='gpu')
p('for the price of a mid-size bank,', 'T-scale', 'шаблон весы', 'слева «NVIDIA · 2005», справа «MID-SIZE BANK»; на «bank» чаши уравниваются')
p('why it said no to OpenAI,', 'L08-openai17', 'общий лофт OpenAI', 'номер «3/6»; на доске мелом «OPENAI»; на «no» штамп «NO, THANKS»')
p('why the fanciest factories on Earth', 'L09-intel-fab', 'общий чистая комната', 'номер «4/6»; на «fanciest» ряды машин зажигаются жёлтым', k='foundry')
p('fell three years behind schedule,', 'T-year', 'шаблон календарь', 'листки «2016 → 2017 → 2018 → 2019» срываются; на «three» встаёт последний', k='10nm')
p('how Apple quietly walked out,', 'L12-wwdc', 'общий сцена WWDC', 'номер «5/6»; на «walked» Кук уходит за кулисы с ноутбуком; с экрана слетает стикер «INTEL INSIDE»', k='apple')
p('and why the US government', 'L19-oval', 'общий Овальный кабинет', 'номер «6/6»; на «government» в дверь входит дядя Сэм с ключом')
p('owns a tenth of Intel.', 'T-number', 'шаблон цифра', 'на «tenth» впечатывается «1/10»; подпись «OF INTEL · US GOVERNMENT»')
p('But first —', 'L02-pcstore', 'общий магазин ПК 90-х', 'стена коробок ПК, на каждой стикер «INTEL INSIDE»; на «big» камера отскакивает назад — коробок тысячи', BUT('But'), k='wintel')

# ───────────────────────── 1. The King ─────────────────────────
ch(1)
p('1971.', 'T-title', 'шаблон титр', 'засвет в белое → титр «1. THE KING»; под титром листок «1971»')
p('A small company in California', 'L01-intel71', 'общий лаборатория 1971', 'трое инженеров у верстака, тёплая лампа; подпись «SANTA CLARA, CALIFORNIA · 1971»', 'панорама вправо → стоп → рывок на «California»', k='4004')
p("makes the world's first commercial microprocessor.", 'L01-intel71', 'вставка пинцет с чипом', "пинцет поднимает крошечный чип; на «first» табличка «INTEL 4004 — WORLD'S FIRST MICROPROCESSOR»", k='4004')
p('A whole computer brain', 'L01-intel71', 'крупно чип на ладони инженера', 'на «brain» над чипом вспыхивает схема-мозг «CPU = THE BRAIN»')
p('on a chip the size of a fingernail.', 'L01-intel71', 'сверхкрупно палец с чипом на ногте', 'чип лежит на ногте инженера; на «fingernail» обводка «≈ FINGERNAIL»')
p('Then comes the PC.', 'L02-pcstore', 'общий магазин ПК', 'на «PC» продавец ставит на витрину бежевый ПК; подпись «THE PC ERA»', 'панорама влево → стоп → рывок на «PC»', k='wintel')
p('Microsoft writes the software,', 'T-split', 'шаблон сплит MICROSOFT / INTEL', 'окно «MICROSOFT — SOFTWARE» на «Microsoft»; окно «INTEL — THE BRAIN» на «Intel»', k='wintel')
p('People call it "Wintel."', 'L02-pcstore', 'вставка баннер над кассой', 'на баннере половинки «WIN» и «TEL»; на «Wintel» они съезжаются в «WINTEL»', k='wintel')
p('INTEL EXEC: Intel Inside.', 'L02-pcstore', 'средний директор Intel у стенда', 'на «Inside» хлопает стикер «INTEL INSIDE» на корпус ПК (лицо: smug); подпись «INTEL MARKETING · 1991»')
p('AIDE: Inside what?', 'L02-pcstore', 'крупно помощник', 'помощник с блокнотом (лицо: question)')
p('INTEL EXEC: Everything.', 'L02-pcstore', 'вставка стикеры на всём', 'на «Everything» стикеры «INTEL INSIDE» летят на кассу, тостер и лоб помощника (лицо: delight)')
p('For thirty years,', '3D-conveyor', '3D конвейер ПК', 'по ленте едут ПК со стикерами; на «thirty» над лентой табло «30 YEARS»', 'проезд → стоп → рывок на «thirty»')
p('Intel was so dominant', 'T-chart', 'шаблон столбики доли рынка', 'на «dominant» столбик «INTEL» вырастает выше всех', k='amd')
p('its main rival, AMD,', 'L02-pcstore', 'вставка полка с коробками', 'огромная коробка «INTEL»; на «AMD» рядом встаёт крошечная «AMD»', k='amd')
p('was often called "the other one."', 'L02-pcstore', 'средний продавец у полки', 'на «other» продавец клеит на маленькую коробку ценник «THE OTHER ONE» (лицо: smug)', k='amd')
p('Its sticker was on hundreds', 'T-number', 'шаблон цифра', 'на «hundreds» впечатывается «HUNDREDS OF MILLIONS»; подпись «LAPTOPS · INTEL INSIDE»')
p('Its jingle — four notes —', 'L02-pcstore', 'крупно телевизор в магазине', 'реклама на ТВ; на «four» по экрану бегут «4 NOTES»')
p('was more famous than most pop songs.', 'T-scale', 'шаблон весы', 'слева «INTEL JINGLE», справа «POP SONGS»; на «famous» чаша с джинглом перевешивает')
p('AIDE: Bum, bum, bum, BUM.', 'L02-pcstore', 'средний помощник дирижирует', 'на каждое «bum» над головой нота; на «BUM» витрина вспыхивает (лицо: delight)')
p("Intel didn't just design chips.", 'L01-intel71', 'средний инженер у доски', 'на «design» мелом пишет на доске «DESIGN» и рисует схему чипа')
p('It built them in its own factories,', 'L09-intel-fab', 'общий чистая комната', 'жёлтый свет, люди в белых костюмах; на «factories» включаются ряды ламп', 'проезд → стоп → рывок на «factories»', k='foundry')
p('called fabs.', 'L09-intel-fab', 'вставка ворота цеха', 'на «fabs» на воротах загорается табличка «FAB»', k='foundry')
p('And building a fab costs', 'T-scale', 'шаблон весы', 'слева «1 FAB», справа «AIRCRAFT CARRIER»; на «carrier» чаши уравниваются')
p('Nobody could catch them.', 'T-chart', 'шаблон столбики', 'на «Nobody» столбик «INTEL» уходит вверх, остальные отстают')
p("But when you're the king", 'L03-intel-ceo', 'общий директор Intel в кресле', 'директор Intel в кресле, на голове корона; на «king» корона блестит (лицо: smug)', BUT('But'), k='complacent')
p('you stop looking at the door.', 'L03-intel-ceo', 'вставка дверь кабинета', 'на «door» дверь приоткрывается, в щели три тени «TSMC · NVIDIA · APPLE»', k='complacent')

# ───────────────────────── 2. Miss #1: The iPhone ─────────────────────────
ch(2)
p('2006.', 'T-title', 'шаблон титр', 'засвет в белое → титр «2. MISS #1: THE IPHONE»; под титром листок «2006»')
p('Steve Jobs calls', 'L04-apple-office', 'средний Джобс у телефона', 'на «calls» Джобс набирает номер; подпись «STEVE JOBS — APPLE CEO»', k='iphone')
p('Paul Otellini.', 'L03-intel-ceo', 'средний Отеллини берёт трубку', 'на «Otellini» звонок; подпись «PAUL OTELLINI — INTEL CEO»', k='iphone')
p('Apple is building a secret phone.', 'L04-apple-office', 'вставка прототип под тканью', 'на «secret» на папку рядом бьёт штамп «TOP SECRET»')
p('It needs a chip.', 'L04-apple-office', 'сверхкрупно плата прототипа', 'на «chip» пустое гнездо на плате подсвечивается «CHIP ?»')
p('Would Intel make it?', 'L03-intel-ceo', 'крупно Отеллини с трубкой', 'Отеллини поднимает бровь (лицо: question)')
p('Otellini does the math.', 'L03-intel-ceo', 'вставка калькулятор', 'на «math» на калькуляторе бегут цифры «$ − $$ = ?»', k='iphone')
p("Apple's price is below", 'T-split', 'шаблон сплит цена / себестоимость', 'окно «APPLE PAYS: $» на «price»; окно «INTEL COST: $$» на «cost»', k='iphone')
p('And the volume looks small.', 'T-chart', 'шаблон столбики', 'на «small» единственный столбик «VOLUME?» едва поднимается')
p('OTELLINI: How many phones', 'L03-intel-ceo', 'средний Отеллини в трубку', 'Отеллини откидывается в кресле (лицо: smug)')
p('JOBS: Trust me.', 'L04-apple-office', 'крупно Джобс', 'Джобс поправляет очки (лицо: calm)')
p('Intel passes.', 'L03-intel-ceo', 'сверхкрупно штамп на листе', 'лист «APPLE — PHONE CHIP» на столе; на «passes» штамп «NO, THANKS»', k='iphone')
p('Apple went on to sell', 'T-number', 'шаблон цифра', 'цифра досчитывает к «1 BILLION» на «billion»; подпись «MORE THAN · iPHONES SOLD»')
p('Years later, Otellini admitted', 'T-doc', 'шаблон журнальная статья', 'вырезка «THE ATLANTIC · 2013»; на «admitted» маркер подчёркивает «INTERVIEW: PAUL OTELLINI»')
p('My gut told me', 'T-card', 'шаблон карточка', 'карточка «"My gut told me to say yes." — PAUL OTELLINI»')
p('And the volume?', 'T-chart', 'шаблон столбики', 'на «volume» маленький столбик «2006 GUESS»')
p('A hundred times what anyone thought.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «×100» на «hundred»; подпись «WHAT ANYONE THOUGHT — OTELLINI»')
p('To be fair,', 'L03-intel-ceo', 'вставка чип на ладони Отеллини', 'на «chips» на чипе проступает «INTEL CHIP · 2006»')
p('ate battery like a teenager eats pizza.', 'L05-kitchen', 'вставка телефон и коробка пиццы', 'на «battery» значок батареи падает «100% → 3%»; на «pizza» пицца исчезает по кусочку')
p('Maybe it would never have worked anyway.', 'L03-intel-ceo', 'средний Отеллини разводит руками', 'на «never» Отеллини пожимает плечами (лицо: calm)')
p("But Intel didn't just lose one phone.", 'L04-apple-office', 'вставка один телефон на столе', 'на «one» телефон падает на бок', BUT('But'), k='iphone')
p('It lost the whole phone era.', 'T-year', 'шаблон календарь', 'листки «2007 → 2010 → 2015 → 2020» срываются; на «era» встаёт последний', k='iphone')
p('Every phone after the iPhone copied it.', 'L02-pcstore', 'вставка витрина телефонов', 'на «copied» в витрине выстраивается ряд одинаковых чёрных прямоугольников «COPY · COPY · COPY»')
p('And almost none of them had Intel inside.', 'L02-pcstore', 'сверхкрупно задняя крышка телефона', 'на «none» стикер «INTEL INSIDE» отклеивается и падает')
p('Think about how many phones', 'L05-kitchen', 'общий кухня зрителя', 'на «phones» по дому один за другим загораются экраны «1 · 2 · 3 · 4»')
p('Intel gets nothing', 'T-number', 'шаблон цифра', 'на «nothing» встаёт «$0»; подпись «FOR INTEL»')
p('And the next miss was even bigger.', 'L03-intel-ceo', 'общий кабинет Отеллини', 'на «bigger» за окном разгорается огромный зелёный свет', BUT('bigger'))

# ───────────────────────── 3. Miss #2: Nvidia ─────────────────────────
ch(3)
p('2005.', 'T-title', 'шаблон титр', 'засвет в белое → титр «3. MISS #2: NVIDIA»; под титром листок «2005»')
p('According to the New York Times,', 'T-doc', 'шаблон газетная полоса', 'полоса «THE NEW YORK TIMES»; на «Times» штамп «AS REPORTED BY THE NYT · OCT 2024»')
p('Otellini wanted to buy', 'L06-intel-board', 'средний Отеллини у доски', 'на «graphics» маркером пишет на доске «GPU?»', k='gpu')
p('Its name — Nvidia.', 'L06-intel-board', 'вставка зелёная папка', 'на «Nvidia» на стол ложится папка «NVIDIA»', k='gpu')
p('The price — as much as', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$20 BILLION» на «billion»; подпись «UP TO · NYT»')
p('The board said no.', 'L06-intel-board', 'общий совет за столом', 'на «no» штамп «NO, THANKS» на зелёную папку; совет отворачивается', k='gpu')
p('BOARD: Too expensive.', 'L06-intel-board', 'крупно член совета', 'член совета снимает очки (лицо: stone)')
p('OTELLINI: For a company that makes chips', 'L06-intel-board', 'средний Отеллини с джойстиком', 'на «games» Отеллини поднимает игровой джойстик (лицо: question)', k='gpu')
p('BOARD: Exactly.', 'L06-intel-board', 'крупно член совета', 'кивает (лицо: smug)')
p('Instead, Intel decided to build', 'L09-intel-fab', 'средний инженер Intel с чипом', 'на «own» инженер поднимает чип «INTEL GPU»')
p('Code name: Larrabee.', 'T-doc', 'шаблон папка проекта', 'папка «INTEL — CONFIDENTIAL»; на «Larrabee» штамп «CODE NAME: LARRABEE»')
p('It was shown off in 2008.', 'L07-siggraph', 'общий зал SIGGRAPH', 'на экране сцены «LARRABEE»; вспышки фотографов; подпись «SIGGRAPH · AUG 2008»', 'панорама вправо → стоп → рывок на «2008»')
p('The first graphics card was cancelled', 'T-doc', 'шаблон пресс-релиз', 'лист «INTEL NEWS · DEC 2009»; на «cancelled» штамп «CANCELLED»')
p('And by 2010, the dream was dead.', 'L07-siggraph', 'общий пустой зал', 'на «dead» экран гаснет; на сцене табличка «LARRABEE 2008–2010»')
p("And here's the twist.", 'L02-pcstore', 'вставка видеокарта на полке', 'на «twist» коробка видеокарты разворачивается к нам — «GPU · NVIDIA»', k='gpu')
p('Those "video game" chips', 'L05-kitchen', 'средний зритель с джойстиком', 'зритель играет, видеокарта в ПК светится зелёным (лицо: delight); на «else» экран игры гаснет', k='gpu')
p('artificial intelligence.', 'T-number', 'шаблон цифра', 'на «artificial» впечатывается «AI»; подпись «ARTIFICIAL INTELLIGENCE»', k='gpu')
p('Training an AI means', 'T-split', 'шаблон сплит три окна', 'окно «2 + 2» на «Training»; окно «7 × 8» на «math»; окно «MILLIONS AT ONCE» на «once»')
p('A graphics chip does exactly that.', '3D-dc', '3D стойка с видеокартами', 'на «exactly» видеокарты загораются зелёным; ярлык «GPU = MILLIONS AT ONCE»', 'проезд → стоп → рывок на «exactly»')
p('So when ChatGPT arrived,', 'T-phone', 'шаблон телефон чат ChatGPT', 'окно чата «CHATGPT»; на «ChatGPT» пузырь «HI! HOW CAN I HELP?»')
p('the whole world ran to buy Nvidia.', 'L17-trading', 'общий трейдеры бегут', 'на «Nvidia» табло зеленеет «NVDA ▲»; толпа бежит к нему', k='gpu')
p('Not Intel.', 'L17-trading', 'вставка табло INTC', 'на «Intel» табло «INTC» серое, перед ним пусто')
p('Today, Nvidia is worth more', 'T-scale', 'шаблон весы', 'слева «NVIDIA», справа «10 × INTEL»; на «ten» чаша NVIDIA перевешивает')
p('Twenty billion dollars.', 'T-number', 'шаблон цифра', 'на «Twenty» встаёт «$20 BILLION»; подпись «THE 2005 PRICE»')
p("That's less than Nvidia now makes", 'T-chart', 'шаблон столбики', 'на «Nvidia» столбик «NVIDIA: ONE MONTH» вырастает выше столбика 2005; на «month» он вспыхивает')
p("It's like being offered Bitcoin", 'L05-kitchen', 'средний зритель за столом', 'на «Bitcoin» перед зрителем монета «₿ $1»')
p('and saying "I\'ll wait for a discount."', 'L05-kitchen', 'крупно зритель отмахивается', 'на «discount» зритель отодвигает монету, табличка «WAIT FOR DISCOUNT» (лицо: smug)')
p('And Intel got a second chance at AI.', 'L03-intel-ceo', 'общий кабинет CEO Intel', 'на «second» под дверь просовывают конверт «AI · 2ND CHANCE»')
p('2017.', 'T-year', 'шаблон календарь', 'на «2017» на гвоздь падает листок «2017»')
p('A tiny lab called OpenAI', 'L08-openai17', 'общий лофт OpenAI', 'горстка людей у доски; на «OpenAI» на доске мелом «OPENAI»; подпись «SAN FRANCISCO · 2017»')
p('offers Intel fifteen percent', 'L08-openai17', 'вставка доска OpenAI', 'на «fifteen» мелом на доске отрезается кусок круга «15%»; на «itself» подпись «OPENAI → INTEL?»')
p('for one billion dollars.', 'T-number', 'шаблон цифра', 'на «for» впечатывается «15% FOR $1 BILLION»; подпись «AS REPORTED BY REUTERS»')
p("Intel's CEO at the time, Bob Swan,", 'L03-intel-ceo', 'средний Свон за столом', 'на «Swan» Свон поднимает голову от бумаг; подпись «BOB SWAN — INTEL CEO»', k='swan')
p('says no.', 'L03-intel-ceo', 'сверхкрупно штамп на папке', 'папка «OPENAI — 15%»; на «no» штамп «NO, THANKS»')
p('SWAN: What do they make?', 'L03-intel-ceo', 'крупно Свон', 'Свон листает папку (лицо: question)')
p('AIDE: Nothing yet.', 'L03-intel-ceo', 'средний помощник с папкой', 'помощник разводит руками (лицо: nervous)')
p('SWAN: Hard pass.', 'L03-intel-ceo', 'крупно Свон', 'на «pass» Свон роняет папку в корзину (лицо: smug)')
p('Five years later,', 'T-year', 'шаблон календарь', 'листки «2018 → 2019 → 2020 → 2021 → 2022» срываются; на «later» встаёт последний')
p('OpenAI releases ChatGPT.', 'L08-openai17', 'общий лофт OpenAI', 'на «ChatGPT» доска вспыхивает «ChatGPT · NOV 30, 2022»; люди хлопают')
p('At this point, saying no', 'L03-intel-ceo', 'общий стена кабинета', 'на стене в рамках листы со штампами «NO, THANKS»; на «future» рамок становится три')
p("was basically Intel's hobby.", 'L03-intel-ceo', 'вставка рамка на стене', 'на «hobby» в новую рамку вешают табличку «HOBBY: SAYING NO»')
p('But at least Intel still had its factories.', 'L09-intel-fab', 'общий огромный цех', 'на «factories» свет включается рядами; на «Right» одна лампа мигает', BUT('But'), k='foundry')

# ───────────────────────── 4. Miss #3: The Factory That Couldn't ─────────────────────────
ch(4)
p('Chips are made of tiny switches.', 'T-title', 'шаблон титр', "засвет в белое → титр «4. MISS #3: THE FACTORY THAT COULDN'T»; под титром щёлкает рубильник «ON / OFF»", k='process')
p('Smaller switches mean faster,', 'T-split', 'шаблон сплит три окна', 'окно «SMALLER» на «Smaller»; окно «FASTER» на «faster»; окно «COOLER» на «cooler»', k='process')
p("Intel's next step was called", 'T-number', 'шаблон цифра', "на «step» впечатывается «10 NM»; подпись «INTEL'S NEXT STEP»", k='10nm')
p("That's about ten thousand times thinner", 'T-split', 'шаблон сплит волос / транзистор', 'окно «10 NM» на «ten»; окно «HUMAN HAIR = 10,000× THICKER» на «hair»')
p("Intel's own schedule said 2016.", 'T-doc', 'шаблон план-график Intel', 'лист «INTEL ROADMAP»; на «2016» маркер подсвечивает «10 NM — 2016»', k='10nm')
p('Then 2017.', 'T-year', 'шаблон календарь', 'листки «2016 → 2017» срываются; на «2017» встаёт последний', k='10nm')
p('Then 2019.', 'L09-intel-fab', 'средний инженер Intel с табличкой', 'на «2019» инженер переворачивает табличку на станке «2019» (лицо: nervous)', k='10nm')
p('It finally shipped in volume', '3D-conveyor', '3D конвейер чипов', 'по ленте едут чипы «10 NM»; подпись «ICE LAKE · LATE 2019»', 'проезд → стоп → рывок на «finally»', k='10nm')
p('Three years late.', 'T-number', 'шаблон цифра', 'на «Three» впечатывается «10 nm: 2016 → 2019»; подпись «3 YEARS LATE»', k='10nm')
p('In chips, three years is a lifetime.', 'L09-intel-fab', 'крупно инженер Intel ждёт у станка', 'на «lifetime» станок зарастает паутиной, часы «3 YEARS» (лицо: sad)')
p('Why?', 'T-card', 'шаблон карточка', 'карточка «Why?»')
p('Intel tried to make switches smaller', 'L09-intel-fab', 'вставка старые инструменты', 'на «old» лупа и напильник, ярлык «OLD TOOLS»', k='euv')
p('Meanwhile, a company in Taiwan, TSMC,', 'T-map', 'шаблон карта Тайвань', 'на «Taiwan» булавка «TAIWAN»; на «TSMC» над ней ярлык «TSMC»', k='tsmc')
p('bought new, insanely expensive machines', 'L10-tsmc-fab', 'общий цех TSMC с машиной', 'на «expensive» на машине ценник «INSANELY EXPENSIVE»', 'проезд → стоп → рывок на «expensive»', k='euv')
p('EUV, that print with light', 'L10-tsmc-fab', 'вставка луч в машине', 'на «light» внутри вспыхивает луч; ярлык «EUV — EXTREME ULTRAVIOLET»', k='euv')
p("it's like writing your name", 'L10-tsmc-fab', 'сверхкрупно рисовое зерно на пинцете', 'на «name» на зерне сама собой пишется «YOUR NAME»; на «rice» подпись «1 GRAIN OF RICE»')
p('from orbit.', 'T-map', 'шаблон карта Земля с орбиты', 'Земля целиком; на «orbit» над ней пролетает спутник, луч к Тайваню; подпись «FROM ORBIT»')
p('TSMC ENGINEER: We bought the laser.', 'L10-tsmc-fab', 'средний инженер TSMC у машины', 'гладит машину (лицо: smug); подпись «TSMC · TAIWAN»', k='euv')
p('INTEL ENGINEER: We bought… more coffee.', 'L09-intel-fab', 'крупно инженер Intel с кружкой', 'на «coffee» ставит кружку «MORE COFFEE» к пяти пустым (лицо: nervous)', k='euv')
p('TSMC jumped ahead.', 'T-chart', 'шаблон график TSMC', 'на «ahead» линия «TSMC» уходит вверх', k='tsmc-nm')
p('Then in 2020,', 'T-year', 'шаблон календарь', 'на «2020» на гвоздь падает листок «2020»', k='7nm')
p('Intel admitted that the next step', 'T-doc', 'шаблон план-график Intel', 'лист «INTEL ROADMAP · JULY 2020»; на «late» штамп «DELAYED»', k='7nm')
p('Investors panicked.', 'L17-trading', 'средний трейдеры', 'на «panicked» трейдеры хватаются за головы; табло «INTC ▼» (лицо: shock)')
p("For fifty years, Intel's factories", 'L09-intel-fab', 'общий цех сияет', 'на «superpower» над воротами загорается вывеска «SUPERPOWER»', 'отъезд → стоп → рывок на «superpower»')
p('Now they were its weakness.', 'L09-intel-fab', 'общий тот же цех ночью', 'на «weakness» лампы гаснут рядами; вывеска переворачивается «WEAKNESS»')
p('And its most famous customer was watching.', 'L04-apple-office', 'средний Кук у окна с биноклем', 'на «watching» Кук опускает бинокль (лицо: stone)', BUT('watching'), k='apple')

# ───────────────────────── 5. Miss #4: Apple Walks Out ─────────────────────────
ch(5)
p('Apple had been putting', 'T-title', 'шаблон титр', 'засвет в белое → титр «5. MISS #4: APPLE WALKS OUT»; под титром листок «2006»')
p('Intel chips in every Mac', 'L04-apple-office', 'вставка MacBook на столе', 'на «Mac» на крышке стикер «INTEL INSIDE»; подпись «2006–2020»', k='apple')
p('Then, in June 2020,', 'T-year', 'шаблон календарь', 'на «June» на гвоздь падает листок «JUNE 22, 2020»', k='apple')
p('Apple took the stage', 'L12-wwdc', 'общий сцена WWDC', 'Кук выходит под прожектор; на «leaving» на экране «APPLE SILICON»; подпись «WWDC · JUNE 22, 2020»', 'панорама вправо → стоп → рывок на «leaving»', k='apple')
p('In November came the M1', 'L12-wwdc', 'вставка экран с чипом', 'на «M1» на экране встаёт чип «M1»; подпись «NOV 10, 2020»', k='m1')
p('Built by… TSMC.', 'L10-tsmc-fab', 'средний инженер TSMC с коробкой', 'на «TSMC» кладёт чип «M1» в коробку «APPLE» (лицо: smug)', k='m1')
p('Faster.', 'T-chart', 'шаблон столбики', 'на «Faster» столбик «M1» обгоняет', k='m1')
p('Cooler.', 'T-number', 'шаблон цифра', 'на «Cooler» впечатывается «COOLER»; подпись «M1 · 2020»', k='m1')
p('Way longer battery.', 'L05-kitchen', 'вставка ноутбук на столе', 'на «battery» значок батареи «100%» не убывает, часы бегут «10 H»', k='m1')
p('In money, Apple was only', 'T-number', 'шаблон цифра', "на «money» впечатывается «2–4%»; подпись «APPLE'S SHARE OF INTEL SALES · ESTIMATES»")
p('But in reputation?', 'L12-wwdc', 'общий зал WWDC', 'на «reputation» зал встаёт, вспышки', BUT('But'))
p('Everyone saw it.', 'L20-newsroom', 'общий редакция', 'на «saw» все мониторы разом показывают «M1»')
p('The coolest computer company', 'L12-wwdc', 'средний Кук на сцене', 'на «coolest» прожектор вспыхивает; Кук держит MacBook (лицо: calm)', k='m1')
p('we can do better without you.', 'L12-wwdc', 'вставка экран сцены', 'на «without» на экране стикер «INTEL INSIDE» отклеивается и падает', k='m1')
p('One former Intel engineer', 'T-doc', 'шаблон интервью', 'лист «INTERVIEW · FORMER INTEL ENGINEER»; на «claimed» маркер подсвечивает «CLAIM»', k='apple-bugs')
p("Apple had been Intel's number one", 'T-number', 'шаблон цифра', 'на «Apple» впечатывается «#1 BUG REPORTER»; подпись «APPLE · PER A FORMER INTEL ENGINEER»', k='apple-bugs')
p('APPLE ENGINEER: Found another bug.', 'L04-apple-office', 'средний инженер Apple с банкой', 'в банке жук; на «bug» наклеивает ярлык «BUG #…» (лицо: annoyed)', k='apple-bugs')
p('INTEL ENGINEER: Thanks!', 'L09-intel-fab', 'крупно инженер Intel', 'принимает банку (лицо: smile)')
p("APPLE ENGINEER: That's the last one.", 'L04-apple-office', 'средний инженер Apple уходит', 'на «out» захлопывает ноутбук и уходит (лицо: smug)')
p("So let's count.", 'T-card', 'шаблон карточка', "карточка «So let's count.»")
p('The phone — missed.', 'L04-apple-office', 'вставка iPhone на столе', 'на «missed» штамп «MISSED»')
p('Graphics and AI — missed.', 'L07-siggraph', 'вставка сцена с экраном', 'экран «LARRABEE»; на «missed» штамп «MISSED»')
p('Factories — behind.', 'L09-intel-fab', 'общий цех', 'на «behind» штамп «BEHIND»')
p('Apple — gone.', 'L12-wwdc', 'общий пустая сцена', 'на «gone» штамп «GONE»')
p('Intel needed a hero.', 'L03-intel-ceo', 'общий пустое кресло CEO', 'кресло в луче; на «hero» на кресло падает красный плащ')
p('And it called back an old one.', 'L03-intel-ceo', 'вставка звонящий телефон', 'на «old» на экране телефона «CALLING: PAT»', BUT('old'), k='gelsinger')

# ───────────────────────── 6. The Savior ─────────────────────────
ch(6)
p('February 2021.', 'T-title', 'шаблон титр', 'засвет в белое → титр «6. THE SAVIOR»; под титром листок «FEB 2021»', k='gelsinger')
p('Pat Gelsinger becomes CEO.', 'L03-intel-ceo', 'средний Гелсингер входит', 'на «CEO» вешает пиджак на кресло (лицо: happy); подпись «PAT GELSINGER — INTEL CEO»', k='gelsinger')
p('He joined Intel at eighteen', 'T-number', 'шаблон цифра', 'цифра досчитывает к «18» на «eighteen»; подпись «JOINED INTEL AT»', k='486')
p('and led the design', 'L01-intel71', 'вставка чип 486 на столе', 'на «486» на чипе проступает «INTEL 486»', k='486')
p('Engineers loved him.', 'L09-intel-fab', 'общий инженеры аплодируют', 'на «loved» инженеры поднимают кружки (лицо: delight)', k='staff')
p('A month later, he goes on camera', 'L13-idm-studio', 'общий студия вебкаста', 'камеры и свет; на «camera» загорается лампа «ON AIR»; подпись «MARCH 23, 2021»', 'панорама влево → стоп → рывок на «camera»', k='idm')
p('with a giant plan.', 'L13-idm-studio', 'вставка экран студии', 'на «plan» на экране встаёт «IDM 2.0»', k='idm')
p('GELSINGER: We will build chips', 'L13-idm-studio', 'средний Гелсингер к камере', 'на «everyone» на экранах «FOR EVERYONE» (лицо: happy)', k='idm')
p('Even for our rivals.', 'L13-idm-studio', 'крупно Гелсингер', 'на «rivals» на боковых экранах «RIVALS TOO» (лицо: smile)', k='idm')
p('Intel would become a factory for hire,', 'L09-intel-fab', 'общий ворота фабрики', 'на «hire» над воротами вывеска «FOUNDRY — FOR HIRE»', k='foundry')
p('like TSMC.', 'T-split', 'шаблон сплит TSMC / INTEL', 'окно «INTEL FOUNDRY» на «like»; окно «= TSMC» на «TSMC»', k='tsmc')
p('Twenty billion for new fabs in Arizona.', 'L14-fab-site', 'общий стройка фабрики', 'на «Twenty» над стройкой ярлык «$20 BILLION»; подпись «ARIZONA»', 'проезд → стоп → рывок на «Twenty»', k='20b')
p('Then Ohio.', 'T-map', 'шаблон карта США', 'булавка «ARIZONA» стоит; на «Ohio» встаёт «OHIO»', k='fabs-map')
p('Then Europe.', 'T-number', 'шаблон цифра', 'на «Then» впечатывается «EUROPE»; подпись «GERMANY · POLAND»', k='fabs-map')
p('In total, Intel said', 'L14-fab-site', 'вставка кран с табличкой', 'на «planned» кран поднимает табличку «PLAN»', k='100b')
p('more than a hundred billion', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$100 BILLION» на «billion»; подпись «MORE THAN · IN AMERICA»', k='100b')
p('Washington loved it.', 'L15-congress', 'общий зал Конгресса', 'на «loved» конгрессмены аплодируют', k='chips')
p('Almost eight billion dollars', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$7.86 BILLION» на «billion»; подпись «CHIPS ACT GRANTS»', k='chips')
p('Investors loved it.', 'L17-trading', 'средний трейдеры у табло', 'на «loved» табло зеленеет «INTC ▲» (лицо: happy)', k='stock-64')
p('For a moment, it looked like the king', 'L03-intel-ceo', 'общий Гелсингер в кресле', 'Гелсингер садится в кресло; на «throne» на голову опускается корона (лицо: happy)')
p('But a factory for hire needs one thing.', 'L09-intel-fab', 'общий пустой цех', 'на «hire» вывеска «FOR HIRE» качается в пустом цеху', BUT('But'), k='no-customers')
p('Customers.', 'T-card', 'шаблон карточка', 'карточка «Customers.»', k='no-customers')
p('And customers were nervous.', 'L06-intel-board', 'средний клиентка с папкой', 'прижимает папку к груди (лицо: nervous)', k='trust')
p('Would you hand your secret designs', 'L06-intel-board', 'вставка папка над столом', 'на «hand» на стол ложится папка «SECRET DESIGN»; на «competes» с другой стороны стола тянется рука с бейджем «INTEL»', k='conflict')
p("CUSTOMER: So you'll make my chip…", 'L06-intel-board', 'крупно клиентка', 'клиентка кладёт папку на стол (лицо: question)', k='conflict')
p('INTEL: Yes!', 'L06-intel-board', 'крупно продавец Intel', 'тянется к папке (лицо: delight)')
p('CUSTOMER: …and also sell', 'L06-intel-board', 'крупно клиентка', 'прищуривается и забирает папку (лицо: annoyed)', k='conflict')
p('INTEL: …Yes.', 'L06-intel-board', 'крупно продавец Intel', 'улыбка застывает (лицо: nervous)')
p('August 2024.', 'T-year', 'шаблон календарь', 'на «August» на гвоздь падает листок «AUG 2024»', k='layoffs')
p('Intel cuts about fifteen percent', 'T-number', 'шаблон цифра', 'цифра падает к «−15%» на «fifteen»; подпись «OF ITS WORKERS»', k='layoffs')
p('Fifteen thousand people.', 'L16-corridor', 'общий сотрудники в коридоре', 'сотрудники с коробками идут к выходу; на «thousand» ярлык «15,000»', 'проезд → стоп → рывок на «thousand»', k='layoffs')
p('The stock falls twenty-six percent', 'T-chart', 'шаблон график INTC (−26%)', 'на «falls» линия обрывается; табличка «−26% IN A DAY»', k='stock-20')
p('Its worst day in fifty years.', 'L17-trading', 'общий табло', 'на «worst» табло красное «INTC ▼»; на «fifty» ярлык «WORST DAY IN 50 YEARS»', k='stock-20')
p('In November, Intel is kicked out', 'T-doc', 'шаблон список Dow Jones', 'список «DOW JONES INDUSTRIAL AVERAGE»; на «kicked» вычёркивается «INTEL»')
p('where it had been since 1999.', 'T-year', 'шаблон календарь', 'листки «1999 → 2009 → 2019 → 2024» срываются; на «1999» встаёт первый')
p('Its replacement?', 'L17-trading', 'вставка табло Dow', 'на «replacement» табло мигает «DOW: ?»')
p('Nvidia.', 'T-doc', 'шаблон список Dow Jones', 'список «DOW JONES INDUSTRIAL AVERAGE»; на «Nvidia» штамп «NVIDIA»')
p('That year, Intel lost almost nineteen', 'T-number', 'шаблон цифра', 'цифра падает к «−$18.8 BILLION» на «nineteen»; подпись «2024 LOSS»')
p('mostly on write-downs.', 'T-doc', 'шаблон отчёт', 'лист «INTEL ANNUAL REPORT 2024»; на «write-downs» маркер подсвечивает «WRITE-DOWNS»')
p('In December, Gelsinger is out.', 'L18-press', 'общий пресс-центр', 'пустая трибуна; на «out» с неё снимают табличку «PAT GELSINGER»; подпись «DEC 1, 2024»', k='gelsinger-out')
p('The savior lasted less time', 'T-split', 'шаблон сплит спаситель / договор', 'окно «SAVIOR» на «savior»; окно «PHONE CONTRACT» на «contracts»', k='gelsinger-out')

# ───────────────────────── 7. New Boss, New Owners ─────────────────────────
ch(7)
p('March 2025.', 'T-title', 'шаблон титр', 'засвет в белое → титр «7. NEW BOSS, NEW OWNERS»; под титром листок «MAR 2025»')
p('The new CEO is Lip-Bu Tan,', 'L03-intel-ceo', 'средний Тан за столом', 'на «Tan» поднимает глаза (лицо: calm); подпись «LIP-BU TAN — INTEL CEO»')
p('a veteran chip investor.', 'L03-intel-ceo', 'вставка стол Тана', 'на «investor» на столе папки «PORTFOLIO» и россыпь чипов')
p('His message is cold.', 'L03-intel-ceo', 'крупно Тан', 'на «cold» по стеклу окна ползёт иней (лицо: stone)')
p('I do not subscribe', 'T-card', 'шаблон карточка', 'карточка «"I do not subscribe to the belief that if you build it, they will come." — LIP-BU TAN»')
p('No customers — no new factory.', 'L14-fab-site', 'общий ворота стройки', 'на «factory» ворота закрываются, табличка «NO CUSTOMERS — NO FAB»', k='no-customers')
p('Projects in Germany and Poland', 'T-split', 'шаблон сплит Германия / Польша', 'окно «GERMANY» на «Germany»; окно «POLAND» на «Poland»; на «frozen» по обоим окнам штамп «FROZEN»')
p('Then, in August, President Trump', 'L19-oval', 'общий Трамп за столом с телефоном', 'Трамп печатает в телефоне; подпись «DONALD TRUMP — US PRESIDENT»; подпись «AUG 7, 2025»')
p('calls Tan "highly CONFLICTED"', 'T-xpost', 'шаблон пост Truth Social (CONFLICTED)', 'пост; на «CONFLICTED» подсвечивается «highly CONFLICTED»')
p('and demands that he resign,', 'L03-intel-ceo', 'крупно Тан с телефоном', 'на «resign» Тан читает пост (лицо: worried)')
p('over his ties to China.', 'T-map', 'шаблон карта Китай', 'на «China» булавка «CHINA»; подпись «TRUMP: TIES TO CHINA»')
p('A week later, they meet', 'L19-oval', 'общий Трамп и Тан', 'на «meet» Тан входит, Трамп встаёт; вспышка фотографа')
p('And they walk out with a deal', 'L19-oval', 'средний Трамп и Тан', 'на «deal» рукопожатие, между ними папка «DEAL»; на «nobody» вспышки')
p('The US government buys almost ten percent', 'T-number', 'шаблон цифра', 'цифра досчитывает к «9.9%» на «ten»; подпись «OF INTEL · US GOVERNMENT»')
p('Paid for with money', 'T-doc', 'шаблон документ гранта', 'лист «CHIPS ACT GRANTS»; на «grants» штамп «→ SHARES»', k='chips')
p('So instead of a gift,', 'L19-oval', 'вставка торт на столе', 'на «gift» с торта «INTEL» слетает подарочный бант; на «piece» дядя Сэм отрезает кусок')
p('Like a parent who lends you money', 'L05-kitchen', 'средний дядя Сэм и зритель', 'на «lends» дядя Сэм протягивает зрителю купюру (лицо: smile)')
p('and then moves into your spare room.', 'L05-kitchen', 'общий кухня', "на «moves» дядя Сэм вкатывает чемодан; на «room» вешает на дверь табличку «UNCLE SAM'S ROOM»")
p('SoftBank puts in two billion.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$2 BILLION» на «billion»; подпись «SOFTBANK»')
p('And in September — another investor.', 'L03-intel-ceo', 'общий кабинет Тана', 'на «September» стук в дверь; подпись «SEPT 18, 2025»; на «investor» дверь открывается, зелёный свет')
p('Nvidia.', 'L03-intel-ceo', 'средний Дженсен в дверях', 'на «Nvidia» силуэт в кожанке шагает в кабинет; подпись «JENSEN HUANG — NVIDIA CEO»')
p('Five billion dollars.', 'T-number', 'шаблон цифра', 'на «billion» встаёт «$5 BILLION»; подпись «NVIDIA → INTEL»')
p('Remember?', 'L06-intel-board', 'вставка флэшбэк 2005 папка', 'сепия; на «Remember» папка «NVIDIA — $20B» со штампом «NO, THANKS»; на «bought» штамп вспыхивает', k='gpu')
p('Now Nvidia was buying a piece', 'L03-intel-ceo', 'вставка стол Тана чек', 'на «buying» на стол ложится чек «$5 BILLION»')
p("JENSEN: Hi.", 'L03-intel-ceo', 'средний Дженсен', 'машет рукой (лицо: smile)')
p('TAN: …I hate this.', 'L03-intel-ceo', 'крупно Тан', 'смотрит на чек (лицо: annoyed)')
p('But then, something strange happened.', 'T-chart', 'шаблон график INTC (дно)', 'линия ползёт по дну; на «strange» дёргается вверх', BUT('But'), k='stock')

# ───────────────────────── 8. The Rocket ─────────────────────────
ch(8)
p('2026.', 'T-title', 'шаблон титр', 'засвет в белое → титр «8. THE ROCKET»; под титром листок «2026»')
p('AI gets a new trick', '3D-dc', '3D ряды стоек', 'на «agents» над стойками ярлык «AI AGENTS»', 'проезд → стоп → рывок на «agents»')
p("Programs that don't just chat,", 'T-split', 'шаблон сплит чат / задачи', 'окно «CHAT» на «Programs»; окно «DO TASKS» на «tasks»')
p('And agents need lots', '3D-dc', '3D стойка крупно', 'на «processors» в стойке загораются ряды «CPU»', 'наезд → стоп → рывок на «processors»')
p('The kind Intel makes.', '3D-conveyor', '3D конвейер чипов', 'на «Intel» по ленте едут чипы «INTEL CPU»', 'проезд → стоп → рывок на «Intel»')
p('Tan says demand', 'L21-earnings', 'средний Тан у экрана', 'на «demand» на экране столбик «DEMAND»')
p('is bigger than supply.', 'T-chart', 'шаблон столбики', 'на «bigger» столбик «DEMAND > SUPPLY» перерастает соседний')
p('April.', 'T-year', 'шаблон календарь', 'на «April» на гвоздь падает листок «APR 22, 2026»')
p('Elon Musk says Tesla', 'T-phone', 'шаблон телефон звонок Tesla', 'экран звонка «TESLA EARNINGS CALL»; на «Musk» аватар-силуэт «ELON MUSK» (немой)')
p('will make chips on', 'T-number', 'шаблон цифра', 'на «make» впечатывается «INTEL 14A»; подпись «TESLA CHIPS · PER ELON MUSK»')
p('Intel itself says nothing.', 'L18-press', 'общий пустая трибуна', 'микрофоны, никого; на «nothing» табличка «NO COMMENT»')
p('June.', 'T-year', 'шаблон календарь', 'на «June» на гвоздь падает листок «JUNE 18, 2026»')
p('The Wall Street Journal reports', 'L20-newsroom', 'общий редакция', 'на «Journal» станок печатает полосу; подпись «THE WALL STREET JOURNAL»')
p('Apple has agreed', 'T-doc', 'шаблон газетная полоса', 'полоса «THE WALL STREET JOURNAL»; на «agreed» маркер подсвечивает «APPLE → INTEL: SOME CHIPS»; на «chips» штамп «AS REPORTED BY THE WSJ»')
p('Trump confirms it online.', 'T-xpost', 'шаблон пост Truth Social (Apple)', 'пост; на «online» подсвечивается «Apple agreed to work with Intel»')
p('Apple and Intel?', 'T-split', 'шаблон сплит APPLE / INTEL', 'окно «APPLE» на «Apple»; окно «INTEL» на «Intel»')
p('Silence.', 'T-card', 'шаблон карточка', 'карточка «Silence.»')
p('The stock goes up,', 'T-chart', 'шаблон график INTC (ралли)', 'на каждое «up» линия делает рывок вверх', k='stock-64')
p('Almost four times higher', 'T-number', 'шаблон цифра', 'цифра досчитывает к «×4» на «four»; подпись «IN SIX MONTHS»')
p('If you had put a thousand dollars', 'L05-kitchen', 'средний зритель с копилкой', 'на «thousand» зритель опускает в копилку «INTC» купюры «$1,000»; подпись «JAN 2026»')
p("by June you'd have almost four thousand.", 'L05-kitchen', 'вставка копилка', 'на «four» копилка раздувается, ярлык «≈ $4,000»')
p("The government's stake", 'L19-oval', 'средний дядя Сэм с калькулятором', 'на «several» на калькуляторе растёт «STAKE ▲» (лицо: delight)')
p('INVESTOR: Intel is back!', 'L17-trading', 'средний инвестор с телефоном', 'на «back» подбрасывает телефон (лицо: delight)')
p('AIDE: What changed?', 'L17-trading', 'крупно помощник', 'помощник чешет затылок (лицо: question)')
p('INVESTOR: The chart!', 'L17-trading', 'вставка табло', 'инвестор тычет в табло «INTC ▲▲▲» (лицо: happy)')
p('But a chart can go both ways.', 'T-chart', 'шаблон график INTC (пик)', 'линия на пике; на «both» замирает и клонится вниз', BUT('But'), k='stock')

# ───────────────────────── 9. The Crash ─────────────────────────
ch(9)
p('October twenty-ninth.', 'T-title', 'шаблон титр', 'засвет в белое → титр «9. THE CRASH»; под титром листок «OCT 29, 2026»')
p("Intel's quarter is actually good.", 'L21-earnings', 'общий звонок с инвесторами', 'Тан у спикерфона; на «good» на экране «Q3 2026 ✓»')
p('Data-center sales', 'T-number', 'шаблон цифра', 'цифра досчитывает к «+80%» на «sales»; подпись «DATA-CENTER SALES»')
p('And then Intel tells investors', 'L21-earnings', 'средний Тан у экрана', 'на «next» Тан переключает слайд «NEXT QUARTER» (лицо: worried)')
p('The next quarter will be weaker', 'T-chart', 'шаблон столбики', 'на «weaker» столбик «$15–16B» не дотягивает до черты «~$17B HOPED»')
p('PC sales are shrinking', 'L02-pcstore', 'общий полупустой магазин', 'на «shrinking» ценник «PC SALES ▼»', 'панорама вправо → стоп → рывок на «shrinking»', k='pc-slow')
p('AI data centers are eating', '3D-dc', '3D стойки AI', 'на «eating» стойки «AI» втягивают плашки «MEMORY»', 'наезд → стоп → рывок на «eating»')
p('so PCs get pricier.', 'L02-pcstore', 'вставка ценник на ПК', 'на «pricier» ценник перечёркивается, новый «$$$»')
p('And an accident at a factory in Israel', 'L22-fab-israel', 'общий фабрика ночью', 'маячки у ворот; на «Israel» подпись «ISRAEL · INTEL FAB»', 'медленный наезд')
p('will cost about three hundred million.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$300 MILLION» на «million»; подпись «ACCIDENT COST»')
p('TAN: Good news and bad news.', 'L21-earnings', 'средний Тан', 'Тан у спикерфона (лицо: nervous)')
p('INVESTOR: Good news first.', 'L21-earnings', 'крупно инвестор на экране', 'инвестор в окне видеосвязи (лицо: smile)')
p('TAN: That was the good news.', 'L21-earnings', 'крупно Тан', 'Тан снимает очки (лицо: sad)')
p('The next day, minus twenty-nine percent.', 'T-chart', 'шаблон график INTC (обвал)', 'на «minus» линия обрывается в пропасть; табличка «−29% · OCT 30»', k='flames')
p('That thousand dollars from June?', 'L05-kitchen', 'средний зритель с копилкой', 'копилка «≈ $4,000» (лицо: worried)')
p('By late November,', 'L05-kitchen', 'вставка копилка сдувается', 'на «four» купюры улетают, ярлык «< $400»')
p('The worst day since 1974.', 'T-number', 'шаблон цифра', 'на «worst» впечатывается «WORST DAY SINCE 1974»; подпись «OCT 30, 2026 · −29%»', k='flames')
p('November.', 'T-year', 'шаблон календарь', 'на «November» на гвоздь падает листок «NOV 2026»')
p('Shareholders sue Tan', 'T-doc', 'шаблон иск', 'иск «U.S. DISTRICT COURT»; на «sue» подсвечивается «SHAREHOLDERS v. INTEL»; на «chief» штамп «ALLEGATIONS · NOT PROVEN»')
p('New layoffs.', 'L16-corridor', 'средний сотрудник с коробкой', 'на «layoffs» в коробку падает бейдж «INTEL»', k='layoffs')
p('Then — Tan announces', 'L18-press', 'средний Тан на трибуне', 'вспышки; на «first» поднимает палец; подпись «NOV 18, 2026»')
p("for Intel's most advanced", 'L18-press', 'вставка экран за трибуной', 'на «process» на экране «FIRST CUSTOMER: ?»')
p('Who is it?', 'L18-press', 'крупно фотограф', 'опускает камеру (лицо: question)')
p("He won't say.", 'L18-press', 'крупно Тан', 'палец к губам (лицо: smug)')
p('The stock jumps sixteen percent', 'L17-trading', 'общий трейдеры у табло', 'на «jumps» табло зеленеет «INTC +16%», трейдер подпрыгивает (лицо: surprised); подпись «NOV 23, 2026»')
p("At this point, Intel's chart", 'T-chart', 'шаблон график INTC (весь 2024–2026)', 'на «chart» вся линия: обвал, ралли, обвал', k='stock')
p('and more like my heart rate', 'T-chart', 'шаблон кардиограмма', 'на «heart» линия становится кардиограммой; на «horror» пик, табличка «HEART RATE: HORROR MOVIE»')

# ───────────────────────── 10. Ending ─────────────────────────
ch(10)
p('So — how did Intel miss everything?', 'L03-intel-ceo', 'общий пустой кабинет', 'в луче стопка листов со штампами «NO, THANKS»; на «everything» лампа над ней разгорается', 'медленный наезд', k='moral')
p('Not because it was stupid.', 'T-card', 'шаблон карточка', 'карточка «Not because it was stupid.»', k='moral')
p('Intel had the money,', 'T-split', 'шаблон сплит три окна', 'окно «MONEY» на «money»; окно «ENGINEERS» на «engineers»; окно «EVERY CHANCE» на «chance»', k='moral')
p('It just kept asking one question:', 'L06-intel-board', 'общий совет', 'на «question» все головы поворачиваются к доске')
p('will this make us money right now?', 'L06-intel-board', 'вставка доска', 'маркером пишется «WILL THIS MAKE US MONEY RIGHT NOW?»')
p('The iPhone?', 'L04-apple-office', 'вставка iPhone в луче', 'на «iPhone» в луче света iPhone «iPHONE»')
p('Not enough.', 'L04-apple-office', 'сверхкрупно штамп', 'на «enough» штамп «NO, THANKS»; ярлык «NOT ENOUGH»')
p('Nvidia?', 'L06-intel-board', 'вставка зелёная папка', 'на «Nvidia» папка «NVIDIA» в луче')
p('Too expensive.', 'L06-intel-board', 'сверхкрупно штамп', 'на «expensive» штамп «NO, THANKS»; ярлык «TOO EXPENSIVE»')
p('New machines?', 'L10-tsmc-fab', 'вставка EUV-машина', 'на «machines» машина «EUV» в луче')
p('Too risky.', 'L10-tsmc-fab', 'сверхкрупно штамп', 'на «risky» штамп «NO, THANKS»; ярлык «TOO RISKY»')
p('And every "no" was cheap.', 'L03-intel-ceo', 'вставка штамп на столе', 'на «every» на стол опускается штамп «NO, THANKS»; на «cheap» к нему привязывают ценник «$0»')
p("Until it wasn't.", 'T-card', 'шаблон карточка', "карточка «Until it wasn't.»")
p('Saying no to the iPhone', 'T-split', 'шаблон сплит iPhone / цена', 'окно «iPHONE · 2006» на «Saying»; окно «COST: $0» на «nothing»')
p('Saying no to Nvidia', 'T-split', 'шаблон сплит Nvidia / цена', 'окно «NVIDIA · 2005» на «Saying»; окно «SAVED: $20B» на «twenty»')
p('Twenty years later, the bill arrived.', 'L03-intel-ceo', 'средний Тан за столом', 'на «bill» на стол падает счёт «THE BILL» (лицо: shock)')
p('All at once.', 'L03-intel-ceo', 'вставка счёт до пола', 'на «once» рулон разворачивается: «iPHONE · NVIDIA · AI · FABS · APPLE»')
p('Today, Intel runs on hope.', 'L09-intel-fab', 'общий цех', 'горит половина ламп; на «hope» над воротами табличка «HOPE»')
p('The government, Nvidia,', 'T-board', 'шаблон доска', 'в центре фото «INTEL»; на «government» карточка «US GOVERNMENT · 9.9%»; на «Nvidia» карточка «NVIDIA · $5B»; на «mystery» карточка «MYSTERY CUSTOMER ?»')
p('So what do you think —', 'L05-kitchen', 'средний зритель смотрит в камеру', 'зритель поворачивается к нам (лицо: question)')
p('is this the comeback,', 'T-chart', 'шаблон график INTC (камбэк)', 'на «comeback» линия идёт вверх; табличка «COMEBACK?»')
p('just the biggest', 'L03-intel-ceo', 'сверхкрупно гигантский штамп', 'на «biggest» штамп «NO, THANKS» на весь кадр')
p('Tell me in the comments.', 'L05-kitchen', 'общий зритель с телефоном', 'на «comments» зритель печатает, ярлык «COMMENTS ↓»')
p('—', 'L03-intel-ceo', 'сверхкрупно штамп в луче', 'штамп «NO, THANKS» в луче; свет гаснет', 'медленный наезд', dur=2.0, k='moral')

# ───────────────────────── соответствие конкуренту ─────────────────────────
# тема -> его планы (competitor/shot_for_shot.md); пусто — у него этой темы нет (наш рисунок)
K = {'stock': 'к#7, 19', 'flames': 'к#16–20', 'wintel': 'к#32–34', '4004': 'к#23', 'iphone': 'к#24–27', 'gpu': 'к#28–30', 'amd': 'к#31, 53–54',
     'complacent': 'к#35', 'foundry': 'к#50–51, 56–59', '10nm': 'к#107, 113', 'process': 'к#102–106', 'euv': 'к#112, 118', 'tsmc': 'к#62–64',
     'tsmc-nm': 'к#121–126', '7nm': 'к#117', 'apple': 'к#157–158, 169–170', 'm1': 'к#170–172, 177', 'apple-bugs': 'к#173', 'gelsinger': 'к#36–38',
     '486': 'к#42–43', 'staff': 'к#43–45', 'idm': 'к#2, 10–11, 48, 82', '20b': 'к#91–92, 128–131', '100b': 'к#93, 198', 'chips': 'к#87, 90',
     'stock-64': 'к#99', 'fabs-map': 'к#187–198', 'no-customers': 'к#137–139', 'trust': 'к#149–156', 'conflict': 'к#156–157', 'swan': 'к#144–145',
     'layoffs': 'к#200–201', 'stock-20': 'к#204', 'gelsinger-out': 'к#206–208', 'pc-slow': 'к#34, 94–95', 'moral': 'к#212–213'}

# ───────────────────────── генерация ─────────────────────────
def norm(w): return re.sub(r'[^a-z0-9]', '', w.lower().replace('’', '').replace("'", ''))

def stream():
    """поток слов narration.txt с главами (make_narration.chapters — те же главы, что у голоса); реплика = «NAME:» + слова"""
    md = open(os.path.join(L, 'script.md'), encoding='utf-8').read()
    toks = []
    for c, lines in enumerate(MN.chapters(md)):
        for ln in lines:
            m = re.match(r'^\[([A-Z][A-Z0-9 ]{1,20})\] (.*)$', ln)
            if m and m[1] != 'NARRATOR': toks.append((m[1] + ':', c)); text = m[2]
            elif m: text = m[2]
            else: text = ln
            toks += [(w, c) for w in text.split() if norm(w)]
    nt = [l.rstrip('\n') for l in open(os.path.join(L, 'narration.txt'), encoding='utf-8')]
    if nt != MN.build(md): raise SystemExit('narration.txt не совпадает со script.md — make_narration.py --check')
    return toks

toks = stream()
def head(chunk):
    if len(chunk) <= 52: return chunk
    o = ''
    for x in chunk.split(' '):
        if len((o + ' ' + x).strip()) > 50: break
        o = (o + ' ' + x).strip()
    return o + ' …'

shots = []; cur = None; pos = 0; errs = []
for it in S:
    if it[0] == 'CH': cur = it[1]; continue
    start, loc, fr, ev, cam, dur, kk_ = it
    for f in re.findall(r'лицо: (\w+)', ev):
        if f not in FACES: errs.append(f'{start!r}: выражение «{f}» нет в EMO (film/tools/charsheet.mjs)')
    if start == '—': shots.append(dict(ch=cur, pos=None, loc=loc, fr=fr, ev=ev, cam=cam, dur=dur, k=kk_)); continue
    spk = re.match(r'^([A-Z][A-Z0-9 ]{1,20}):\s*(.*)$', start)
    want = ([spk[1] + ':'] if spk else []) + (spk[2].split() if spk else start.split())
    kk = [w if w.endswith(':') and w[:-1].replace(' ', '').isupper() else norm(w) for w in want]; kk = [w for w in kk if w]
    if spk: kk = [spk[1] + ':'] + [norm(w) for w in spk[2].split() if norm(w)]
    i = pos
    def at(j): return [t[0] if t[0].endswith(':') and t[0][:-1].replace(' ', '').isupper() else norm(t[0]) for t in toks[j:j + len(kk)]]
    while i < len(toks) and at(i) != kk: i += 1
    if i >= len(toks): errs.append(f'не найдено: {start!r} (глава {cur})'); continue
    if toks[i][1] != cur: errs.append(f'{start!r}: глава в сценарии {toks[i][1]}, в списке {cur}')
    shots.append(dict(ch=cur, pos=i, loc=loc, fr=fr, ev=ev, cam=cam, dur=dur, k=kk_)); pos = i + 1
voiced = [s for s in shots if s['pos'] is not None]
if voiced and voiced[0]['pos'] != 0: errs.append('первый план не с начала сценария')
for a, b in zip(voiced, voiced[1:]): a['end'] = b['pos']
if voiced: voiced[-1]['end'] = len(toks)
if errs: print('\n'.join(errs)); raise SystemExit(1)

# ---- не две одинаковые крупности подряд на плейтах: второй план берёт соседнюю крупность
def key(s): return s['loc'] if s['loc'].startswith(('T-', '3D')) else s['fr'].split()[0]
for k in range(1, len(shots)):
    if not shots[k]['loc'].startswith(('T-', '3D')) and shots[k]['loc'] == shots[k - 1]['loc'] and key(shots[k]) == key(shots[k - 1]):
        nxt = key(shots[k + 1]) if k + 1 < len(shots) else None
        for alt in ({'средний': ['крупно', 'общий'], 'крупно': ['средний', 'сверхкрупно'], 'общий': ['средний', 'крупно'], 'вставка': ['сверхкрупно', 'крупно'], 'сверхкрупно': ['вставка', 'крупно']}.get(key(shots[k]), ['средний'])):
            if alt != key(shots[k - 1]) and alt != nxt:
                print(f'крупность: план {k + 1} {shots[k]["fr"]!r} → {alt}'); shots[k] = dict(shots[k], fr=alt + shots[k]['fr'][len(key(shots[k])):]); break

def chunk(s): return ' '.join(t[0] for t in toks[s['pos']:s['end']]) if s['pos'] is not None else ''
def beats(s):
    """удары камеры по словам (L002-грамматика): длинный план на плейте или шаблоне — 1–2 удара; хук — по словам"""
    if s['loc'] in ('T-card', 'T-title', 'T-year') or s['loc'].startswith('3D'): return ''
    n = len(chunk(s).split())
    if s['ch'] == 0 and n >= 4: return ' + удары ×2'
    return ' + удары ×2' if n >= 9 else ' + удары ×1' if n >= 5 else ''
def camera(s):
    if s['cam']: return s['cam'] + ('' if 'вип-пан' in s['cam'] or s['cam'].startswith('медленный') else beats(s))
    if s['loc'] in ('T-card', 'T-title', 'T-year'): return 'статично (стоп)'
    m = re.search(r'вип-пан → (.+)$', s['fr'])
    if m: return f'стоп → вип-пан со смазом на {m.group(1)}'
    w = re.findall(r'на (?:втором |каждое )?«([^»]+)»', s['ev'])
    if not w: return 'медленный наезд' + beats(s)
    return f'наезд → стоп → рывок на «{w[0]}»' + (f' и «{w[1]}»' if len(w) > 1 and w[1] != w[0] else '') + beats(s)

# ---- герои плана (колонка «герои»): говорящий «ИМЯ:» + имена в колонке «план» (те же правила, что NAMES в core.js)
HERO = [(r'пуст', None), (r'Трамп и Тан', 'TRUMP · TAN'), (r'дядя Сэм и зритель', 'UNCLE SAM · VIEWER'), (r'Отеллини', 'OTELLINI'), (r'Джобс', 'JOBS'),
        (r'Свон', 'SWAN'), (r'Гелсингер', 'GELSINGER'), (r'Дженсен', 'JENSEN'), (r'Тан\b|Тана\b', 'TAN'), (r'директор Intel', 'INTEL EXEC'),
        (r'инженер TSMC', 'TSMC ENGINEER'), (r'инженер Apple', 'APPLE ENGINEER'), (r'инженер Intel|инженеры|инженер', 'INTEL ENGINEER'),
        (r'клиентка', 'CUSTOMER'), (r'продавец Intel', 'INTEL'), (r'продавец', 'SELLER'), (r'инвестор', 'INVESTOR'), (r'дядя Сэм', 'UNCLE SAM'),
        (r'фотограф', 'PHOTOGRAPHER'), (r'Трамп', 'TRUMP'), (r'Кук', 'COOK'), (r'член совета', 'BOARD'), (r'совет', 'BOARD'),
        (r'помощник', 'AIDE'), (r'зритель', 'VIEWER'), (r'трейдер', 'TRADERS'), (r'конгрессмен|Конгресс', 'CONGRESS'), (r'сотрудник', 'STAFF')]
def heroes(s):
    out = []
    for m in re.finditer(r'(?:^|\s)([A-Z][A-Z0-9 ]{1,20}):', chunk(s)):
        if m[1] not in out: out.append(m[1])
    if s['loc'].startswith('T-'):
        if re.search(r'Маск|Musk', s['ev'] + s['fr']): out.append('MUSK (avatar, mute)')
        if s['loc'] == 'T-xpost': out.append('TRUMP (post, mute)')
        return ', '.join(out) or '—'
    rest = s['fr'].split(' ', 1)[1] if ' ' in s['fr'] else ''
    for rx, nm in HERO:
        if re.search(rx, rest):
            if nm: [out.append(x) for x in nm.split(' · ') if x not in out]
            break
    for rx, nm in HERO[3:]:   # упомянутые в событии (Отеллини со штампом, Кук на сцене, дядя Сэм …)
        if nm and re.search(rx, s['ev']) and nm not in out and len(out) < 3 and not re.search(r'стикер|подпись «[^»]*' + rx, s['ev']): out.append(nm)
    return ', '.join(out) or '—'
# ---- титр (колонка «титр»): всё, что в «КАПСЕ» в событии — цифры, имена, надписи; T-card — сама фраза
def titles(s):
    if s['loc'] == 'T-card':
        m = re.search(r'«(.+)»', s['ev']); return m[1] if m else ''
    trig = set(re.findall(r'на (?:каждое |втором |)«([^»]+)»', s['ev']))
    q = [x for x in re.findall(r'«([^«»]+)»', s['ev']) if x not in trig and re.search(r'[A-Z0-9$%₿]', x)]
    return ' · '.join(dict.fromkeys(q))
def comp(s): return K.get(s['k'], '') if s['k'] else ''

LOCS = """| id | Плейт (готов, `film/staging/plates/plates.json`) | Главы | Что сюда сведено |
|---|---|---|---|
| L01-intel71 | новый `bg_intel71` | 1, 6 | лаборатория 1971: 4004, «мозг» на ногте, доска DESIGN; чип 486 |
| L02-pcstore | новый `bg_pcstore` | 0, 1, 2, 3, 9 | магазин ПК: Wintel, Intel Inside, AMD «the other one», джингл, телефоны-клоны; 2026 — полупустой, ценник $$$ |
| L03-intel-ceo | новый `bg_intel_ceo` | 0, 1, 2, 3, 5, 6, 7, 10 | кабинет CEO Intel: Отеллини 2006 (штамп NO, THANKS), Свон 2017, Гелсингер 2021, Тан 2025; корона, рамки отказов, счёт «THE BILL» |
| L04-apple-office | L003 `bg_apple11` | 0, 2, 4, 5, 10 | Джобс у телефона 2006, прототип, Кук с биноклем, инженер Apple с банкой-жуком |
| L05-kitchen | L003 `bg_kitchen` | 0, 2, 3, 5, 7, 8, 9, 10 | зритель: график в телефоне, −$400 до ужина, пицца/батарейка, Bitcoin за $1, копилка $1000 → $4000 → < $400, дядя Сэм в свободной комнате |
| L06-intel-board | L003 `bg_intel` | 0, 3, 6, 7, 10 | совет 2005 «Too expensive», папка NVIDIA; клиентка и продавец Foundry; доска «WILL THIS MAKE US MONEY RIGHT NOW?» |
| L07-siggraph | L001 `bg_event_hall` | 3, 5 | SIGGRAPH 2008, Larrabee; пустой зал 2010 |
| L08-openai17 | L002 `bg_openai_2015_office` | 0, 3 | OpenAI 2017 (15 % за $1 млрд), ChatGPT 2022 |
| L09-intel-fab | новый `bg_intel_fab` | 0, 1, 3, 4, 5, 6, 10 | чистая комната Intel: fabs, старые инструменты, «more coffee», SUPERPOWER → WEAKNESS, FOR HIRE, HOPE |
| L10-tsmc-fab | новый `bg_tsmc_fab` | 4, 5, 10 | TSMC и EUV: «We bought the laser», рисовое зерно, M1 в коробке APPLE |
| L12-wwdc | новый `bg_wwdc` | 0, 5 | WWDC 22.06.2020, M1, стикер INTEL INSIDE слетает |
| L13-idm-studio | новый `bg_idm_studio` | 6 | IDM 2.0, 23.03.2021, «for everyone» |
| L14-fab-site | новый `bg_fab_site` | 6, 7 | стройка в Аризоне, $20 млрд, «NO CUSTOMERS — NO FAB» |
| L15-congress | L003 `bg_congress` | 6 | CHIPS Act |
| L16-corridor | L003 `bg_hp` | 6, 9 | увольнения 2024 и 2026 |
| L17-trading | L002 `bg_trading_floor` | 0, 3, 4, 6, 8 | табло INTC/NVDA, Dow, инвестор «The chart!» |
| L18-press | L003 `bg_press` | 6, 8, 9 | уход Гелсингера, «no comment», первый клиент Тана |
| L19-oval | L003 `bg_oval` | 0, 7, 8 | Трамп (немой) и Тан, сделка 9.9 %, дядя Сэм с тортом и калькулятором |
| L20-newsroom | L001 `bg_newsroom` | 5, 8 | «Everyone saw it», WSJ |
| L21-earnings | новый `bg_earnings_call` | 8, 9 | звонок 29.10.2026: «Good news and bad news» |
| L22-fab-israel | новый `bg_fab_israel` | 9 | авария в Израиле, $300 млн (маячки, без огня) |

**Шаблоны (T-)**: как в L003 — T-card, T-title, T-year (отрывной календарь), T-number, T-doc, T-board, T-split, T-map, T-xpost
(Truth Social), T-phone, T-scale, T-chart. **Сквозной график INTC** (T-chart «график INTC (…)», `conf.js` INTC): хук, рекорд,
−26 %, дно 2025, ралли «up, up, up», пик, обвал −29 %, +16 %, вся линия 2024–2026 и кардиограмма; столбики — T-chart «столбики».
**Сквозной штамп «NO, THANKS»** — на каждом отказе Intel: хук (×3), список обещаний (iPhone, OpenAI), iPhone, Nvidia (совет), OpenAI (Свон),
флэшбэк 2005 в гл. 7, финал (iPhone / Nvidia / EUV и «biggest no, thanks»), последний кадр.

**3D**: 3D-dc — ряды стоек (`production/L002/scenes/colossus`), 3D-conveyor — конвейер (`production/L001/scenes/conveyor`). В аниматике — заглушки."""

def write():
    rows = {}; n = 0
    for s in shots:
        n += 1
        text = '— (без голоса, музыка)' if s['pos'] is None else head(chunk(s))
        fr = re.sub(r' вип-пан → [A-Z][A-Z0-9 ]*$', ' (вип-пан)', s['fr'])
        rows.setdefault(s['ch'], []).append(f"| {n} | 0:00.0 | {text} | {s['loc']} | {fr} | {s['dur'] or 0:.1f} | {s['ev']} | {camera(s)} | {heroes(s)} | {titles(s)} | {comp(s)} |")
    out = ['---', 'type: video', 'status: production', 'tags: [l004, shotlist, animatic, stickman-noir]', 'created: 2026-11-24', 'updated: 2026-11-24',
           'sources: [2026-11-24-l004-intel-research.md, 2026-11-24-toples-delivery-study.md, logically-answered-DODTTHzUp1U]', '---', '',
           '# L004 — раскадровка (шотлист) всего ролика', '',
           'Собрано 2026-11-24 по `script.md` (текст дословно — через `narration.txt`, здесь только картинка), финальному голосу Fish',
           '(`out/lines_fish.json`, 10:51, **шкала заморожена**: тишина не вставляется, титры глав стоят в паузах 1.0 с), правилам',
           '[[stickman-noir]] (разд. 4–7), [[staging-and-camera]], грамматике камеры L001–L003 и **новым правилам динамики** Рауана по разбору',
           'Топлеса (`raw/research/2026-11-24-toples-delivery-study.md`, разд. 6–7). Основа — ролик Logically Answered DODTTHzUp1U',
           '(`competitor/shot_for_shot.md`): номера его планов с той же информацией — колонка «к#»; рисунок и ракурс свои; где у нас глав у него',
           'нет (Nvidia 2005, OpenAI, Тан, господоля, 2026) — свой рисунок, «к#» пусто.',
           'Генератор — `animatic/make_shotlist.py`; старт и длительность — `animatic/make_timing.mjs` + `make_shotlist.py --sync`.', '',
           '**Реальные люди — драматизация** (в описании ролика). Цитаты Трампа и Маска читает рассказчик: Трамп и Маск в кадре **немые**',
           '(Трамп — за столом с телефоном и пост Truth Social; Маск — аватар на экране звонка Tesla). Атрибуция в кадре: NYT (Nvidia 2005),',
           'Reuters (OpenAI), WSJ (Apple 2026), «per a former Intel engineer» (bug reporter), иск — «allegations · not proven».', '',
           '## Итоги', '', '(заполняет `make_shotlist.py --sync`)', '',
           '**Обозначения** — как в L001–L003: крупность / шаблон / 3D; в колонке «событие» часть «на «слово» — действие» встаёт ровно на',
           'это слово; текст в «КАПСЕ» — вещь в кадре (табличка, штамп, мел), остаётся до конца плана; «подпись «…»» — подпись места/даты',
           'или имени в нижней трети; «(лицо: key)» — выражение героя, только ключи EMO (`film/tools/charsheet.mjs`). Камера: «наезд → стоп →',
           'рывок на «слово»», «панорама/проезд/отъезд → стоп → рывок», «+ удары ×N» — перекадровка на N ударных словах; «статично (стоп)» —',
           'карточки, титры, календарь; **«BUT-акцент»** — резкий наезд-рывок на входе в план (переход «zoom» со смазом) на «But…»/мостике',
           'в конце главы, метка для звука (стинг). Колонки «герои» (кто в кадре; T- — немые аватары), «титр» (что крупно на экране),',
           '«к#» (его планы с той же информацией).', '',
           '## Локации', '', LOCS, '', '## Раскадровка', '']
    for c in sorted(rows):
        out += [f'### Гл. {c}. {CH[c]} — 0:00.0, 0 планов, 0.0 с, 0.0 пл/мин, карточек 0', '',
                '| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |',
                '|---|---|---|---|---|---|---|---|---|---|---|'] + rows[c] + ['']
    out += ['## BUT-акценты (для звука)', '', '(заполняет `make_shotlist.py --sync`)', '',
            '## Динамика аниматика', '', '(заполняет `energy.py` через `make_shotlist.py --sync`, если есть `animatic/out/energy.json`)', '',
            '## Проверка', '', '(заполняет `make_shotlist.py --sync`)', '', '## Sources', '',
            '- `production/L004/script.md`, `production/L004/narration.txt`, `production/L004/out/lines_fish.json`',
            '- `production/L004/competitor/shot_for_shot.md`, `structure.md`, `dynamics.md`',
            '- `raw/research/2026-11-24-l004-intel-research.md`, `raw/research/2026-11-24-toples-delivery-study.md`', '']
    open(os.path.join(L, 'shotlist.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(out))
    print(n, 'планов;', sum(1 for s in shots if s['pos'] is None), 'без голоса')

ROW = re.compile(r'^\| (\d+) \| ([\d:.]+) \| (.*?) \| (\S+) \| (.*?) \| ([\d.]+) \| (.*?) \| (.*?) \| (.*?) \| (.*?) \| (.*?) \|$')
def sync():
    """старт/длительность из timing.json, шапки глав, итоги, BUT-акценты, динамика аниматика и проверка"""
    T = json.load(open(os.path.join(D, 'timing.json'), encoding='utf-8')); sh = T['shots']; by = {s['n']: s for s in sh}
    fmt = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
    md = open(os.path.join(L, 'shotlist.md'), encoding='utf-8').read().split('\n'); out = []
    for ln in md:
        m = ROW.match(ln)
        if m: s = by[int(m[1])]; ln = f"| {m[1]} | {fmt(s['start'])} | {m[3]} | {m[4]} | {m[5]} | {s['dur']:.1f} | {m[7]} | {m[8]} | {m[9]} | {m[10]} | {m[11]} |"
        h = re.match(r'^### Гл\. (\d+)\. (.+?) — \d', ln)
        if h:
            a = [s for s in sh if s['ch'] == int(h[1])]; d = a[-1]['end'] - a[0]['start']
            ln = f"### Гл. {h[1]}. {h[2]} — {fmt(a[0]['start'])}, {len(a)} планов, {d:.1f} с, {len(a) / d * 60:.1f} пл/мин, карточек {sum(1 for x in a if x['loc'] == 'T-card')}"
        out.append(ln)
    total = T['total']; import collections
    tpl = collections.Counter(s['loc'] for s in sh if s['loc'].startswith('T-'))
    static = sum(1 for s in sh if s['camera'].startswith('статично'))
    snap = sum(1 for s in sh if 'snap' in s or s.get('whip')); evs = sum(len(s.get('ev', [])) for s in sh); bts = sum(len(s.get('beats', [])) for s in sh)
    durs = sorted(s['dur'] for s in sh); med = durs[len(durs) // 2]
    first30 = sum(1 for s in sh if s['start'] < 30)
    ka = sum(1 for s in sh if s.get('comp'))
    stamps = sum(1 for s in sh if 'NO, THANKS' in s['event']); charts = sum(1 for s in sh if 'график INTC' in s['framing'] or 'кардиограмма' in s['framing'])
    cpm = (len(sh) - 1) / total * 60; avg = total / len(sh); n6 = sum(1 for x in durs if x > 6)
    ok = lambda c: '✅' if c else '❌'
    summ = [f"| | Значение | Цель | |", '|---|---|---|---|',
            f"| Планов | **{len(sh)}** | ≥ 262 | {ok(len(sh) >= 262)} |",
            f"| Длина | **{fmt(total)}** ({total:.1f} с): голос Fish {T['voiceDuration']:.1f} с (шкала заморожена) + хвост | — | |",
            f"| Склеек в минуту (по шотлисту) | **{cpm:.1f}** | ≥ 24 (L003 — 23.0) | {ok(cpm >= 24)} |",
            f"| Средний план / медиана | **{avg:.2f} с** / {med:.2f} с | ≤ 2.6 с | {ok(avg <= 2.6)} |",
            f"| Планов > 6 с · > 5 с · < 0.8 с | {n6} · {sum(1 for x in durs if x > 5)} · {sum(1 for x in durs if x < .8)} | > 6 с — 0 | {ok(n6 == 0)} |",
            f"| Первые 30 с | {first30} планов ({(first30 - 1) * 2} склеек/мин) | выше хука конкурента | |",
            f"| Шаблоны | " + ', '.join(f'{k} {v}' for k, v in sorted(tpl.items(), key=lambda x: -x[1])) + ' | | |',
            f"| 3D | {sum(1 for s in sh if s['loc'].startswith('3D'))} | | |", f"| Локаций (плейтов) | {len({s['loc'] for s in sh if s['loc'].startswith('L')})} | | |",
            f"| Камера | рывков в {snap} планах ({snap / len(sh) * 100:.0f} %), статично {static} ({static / len(sh) * 100:.0f} %); ударов по словам {bts} | | |",
            f"| Событий на слове | {evs} ({evs / total * 60:.1f}/мин) + удары {bts} ({(evs + bts) / total * 60:.1f}/мин вместе) | | |",
            f"| Штамп «NO, THANKS» / график INTC | {stamps} планов / {charts} планов | сквозные | |",
            f"| BUT-акцентов | {sum(1 for s in sh if 'BUT-акцент' in s['camera'])} | каждая глава | |",
            f"| Планов кадр-в-кадр с конкурентом (к#) | {ka} из {len(sh)} | | |"]
    chrows = ['| Глава | Старт | Планов | с | пл/мин | средний, с | макс, с | карточек |', '|---|---|---|---|---|---|---|---|']
    for c in sorted({s['ch'] for s in sh}):
        a = [s for s in sh if s['ch'] == c]; d = a[-1]['end'] - a[0]['start']
        chrows.append(f"| {c}. {a[0]['chTitle']} | {fmt(a[0]['start'])} | {len(a)} | {d:.1f} | {len(a) / d * 60:.1f} | {d / len(a):.2f} | {max(x['dur'] for x in a):.1f} | {sum(1 for x in a if x['loc'] == 'T-card')} |")
    buts = ['Акцент — на входе в план (наезд-удар со смазом, стинг в звуке); второй рывок внутри плана — на слове.', '', '| # | вход (стинг) | глава | рывок внутри на слове | текст |', '|---|---|---|---|---|'] + [
        f"| {s['n']} | {fmt(s['start'])} | {s['ch']} | {s.get('snapWord', '')} | {s['spoken'][:70]} |" for s in sh if 'BUT-акцент' in s['camera']]
    miss = []
    for s in sh:
        got = {e['p'] for e in s.get('ev', [])}
        for i, x in enumerate(re.split(r';\s*', s['event'])):
            if re.search(r'(?:^|\s)на (?:каждое |втором |)«', x) and i not in got: miss.append(f"#{s['n']} часть {i + 1}: {x.strip()[:60]}")
    chk = [f"- Слово события не нашлось в своём плане (встаёт в свободный слот): {len(miss)}" + (''.join(f'\n  - {m}' for m in miss[:40]))]
    chk.append(f"- Планов > 6 с: {', '.join('#%d %.1f' % (s['n'], s['dur']) for s in sh if s['dur'] > 6) or 'нет'}")
    chk.append(f"- Планов < 0.8 с: {', '.join('#%d %.2f' % (s['n'], s['dur']) for s in sh if s['dur'] < .8) or 'нет'}")
    same = [f"#{b['n']}" for a, b in zip(sh, sh[1:]) if a['loc'] == b['loc'] and a['framing'] == b['framing']]
    chk.append(f"- Два одинаковых плана подряд (локация + крупность): {', '.join(same) or 'нет'}")
    dyn = '(нет `animatic/out/energy.json` — запустить `energy.py` после рендера)'
    ej = os.path.join(D, 'out', 'energy.json')
    if os.path.exists(ej):
        E = json.load(open(ej, encoding='utf-8')); dyn = E.get('md', dyn)
    txt = '\n'.join(out)
    txt = re.sub(r'## Итоги\n\n.*?\n\n\*\*Обозначения', '## Итоги\n\n' + '\n'.join(summ) + '\n\n' + '\n'.join(chrows) + '\n\n**Обозначения', txt, flags=re.S)
    txt = re.sub(r'## BUT-акценты \(для звука\)\n\n.*?\n\n## Динамика', '## BUT-акценты (для звука)\n\n' + '\n'.join(buts) + '\n\n## Динамика', txt, flags=re.S)
    txt = re.sub(r'## Динамика аниматика\n\n.*?\n\n## Проверка', '## Динамика аниматика\n\n' + dyn + '\n\n## Проверка', txt, flags=re.S)
    txt = re.sub(r'## Проверка\n\n.*?\n\n## Sources', '## Проверка\n\n' + '\n'.join(chk) + '\n\n## Sources', txt, flags=re.S)
    open(os.path.join(L, 'shotlist.md'), 'w', encoding='utf-8', newline='\n').write(txt)
    print('\n'.join(summ)); print('\n'.join(chrows)); print('\n'.join(chk))

if '--sync' in sys.argv: sync()
else: write()
