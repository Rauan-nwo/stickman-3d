# -*- coding: utf-8 -*-
"""make_shotlist.py — раскадровка L003 (shotlist.md) из списка планов ниже + narration.txt (= текст script.md, сверен make_narration.py).
  python -X utf8 production/L003/animatic/make_shotlist.py          — пишет shotlist.md (старт/длительность 0)
  python -X utf8 production/L003/animatic/make_shotlist.py --sync   — после make_timing.mjs: старт, длительность, шапки глав, итоги, проверка
Как в L002 (production/L002/animatic/make_shotlist.py): план задаётся началом своего куска текста (первые слова, как в сценарии;
'—' — план без голоса), локацией, крупностью, событием («на «слово» — действие», части через «;») и, если нужно, камерой (иначе —
грамматика L001: наезд → стоп → рывок на первое ударное слово события; карточки и титры — статично; вип-пан — если в крупности есть
«вип-пан → ИМЯ»). Основа — план конкурента кадр в кадр (competitor/shot_for_shot.md): его событие с той же информацией = наш план,
рисунок и ракурс свои; номер его плана — в колонке «событие» в скобках «(к#N)».
Шкала голоса ЗАМОРОЖЕНА (out/lines_fish.json): тишину не вставляем, титры глав стоят в паузах 1.0 с перед главами."""
import os, re, sys, json
sys.stdout.reconfigure(encoding='utf-8')
D = os.path.dirname(os.path.abspath(__file__)); L = os.path.dirname(D)
sys.path.insert(0, L)
import make_narration as MN

CH = {0: 'Hook', 1: 'Twelve Days', 2: 'The Bets Only He Would Sign', 3: 'Built Around One Man', 4: 'The Accountant Takes the Wheel',
      5: 'Tuesday Happened', 6: 'Who Can Replace a Founder?', 7: 'The Man Who Wants Him Back', 8: 'Finale'}

S = []  # (start, loc, framing, event, camera|None, silent_dur|None)
def ch(n): S.append(('CH', n))
def p(start, loc, framing, event, cam=None, dur=None): S.append((start, loc, framing, event, cam, dur))

# ───────────────────────── 0. Hook (холодное начало) ─────────────────────────
ch(0)
p('This is Jensen.', 'L02-ceo-office', 'общий Дженсен у окна штаба', 'ночь, за панорамным окном светится кампус; Дженсен в кожанке разводит руки над городом; на «Jensen» подпись «JENSEN HUANG — NVIDIA CO-FOUNDER» (к#1)', 'отъезд → стоп → рывок на «Jensen»')
p('For thirty-three years,', 'T-number', 'шаблон цифра', 'счётчик лет «1993 → 2026»; на «thirty-three» встаёт «33 YEARS»; на «company» под цифрой «ONE COMPANY» (к#3)')
p('He saved it from going broke.', 'L09-nvidia-90s', 'вставка отрывной календарь', 'календарь «30 DAYS LEFT»: листки срываются сами; на «broke» ладонь Дженсена прихлопывает лист «30» (к#4–5)')
p('He bet on software nobody wanted,', 'L09-nvidia-90s', 'общий склад с коробкой', 'в углу склада коробка; на «software» на ней проступает «CUDA»; на «nobody» с потолка спускается паук на нитке (к#7)', 'панорама вправо → стоп → рывок на «software»')
p('and waited ten years to be right.', 'L09-nvidia-90s', 'крупно коробка в паутине', 'часы над коробкой щёлкают «10 YEARS»; на «right» коробка вспыхивает зелёными лучами (к#8)')
p('He turned a gaming-chip maker', 'L09-nvidia-90s', 'вставка игровая видеокарта', 'видеокарта в старом корпусе ПК; на «gaming-chip» вентилятор раскручивается, огоньки бегут (к#9)')
p('into a company worth five trillion dollars.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$5 TRILLION» на «trillion»; на «company» корона падает на цифру (к#9)')
p('And on November twelfth,', 'T-year', 'шаблон календарь', 'на «November» на гвоздь падает листок «NOV 12, 2026»')
p('he walked out of it.', 'L02-ceo-office', 'общий кабинет, дверь', 'Дженсен идёт к двери; на «walked» кожанка слетает с его плеч и падает на кресло (к#11–12)', 'панорама влево → стоп → рывок на «walked»')
p('BOARD: We accept your resignation.', 'L01-boardroom', 'общий совет за длинным столом', 'шесть членов совета; на «resignation» председательствующая кладёт перед Дженсеном лист «RESIGNATION» (к#14)')
p('JENSEN: Can I keep the jacket?', 'L01-boardroom', 'крупно Дженсен вип-пан → BOARD', 'Дженсен прижимает кожанку к груди → вип-пан со смазом: на «No» рука совета забирает кожанку, она падает на пол (к#14)')
p('In one morning,', 'L11-trading', 'средний трейдеры у табло', 'на «morning» табло «NVDA» разом краснеет; на «stock» трейдер хватается за голову')
p('fell fourteen percent.', 'T-number', 'шаблон цифра', 'цифра падает к «−14%» на «fourteen»; подпись «IN ONE MORNING»')
p('Over a month,', 'T-chart', 'шаблон график NVDA', 'линия NVDA с пика; на «month» она обрывается вниз; на «trillion» в провал падает табличка «−$1 TRILLION»; подпись «SINCE LATE OCTOBER»')
p('The reason? An affair.', 'T-card', 'шаблон карточка', 'карточка «The reason? An affair.» (к#13)')
p('With a woman US intelligence suspects', 'T-doc', 'шаблон газетная вырезка', 'вырезка «THE NEW YORK TIMES»; на «intelligence» маркер ведёт по строке «US INTELLIGENCE SUSPECTS…»; на «China» штамп «AS REPORTED BY THE NYT»')
p('AIDE: So who runs Nvidia now?', 'L03-two-desks', 'средний помощник в дверях вип-пан → COLETTE', 'на «now» помощник показывает на пустое кресло CEO → вип-пан со смазом к Колетт: на «Temporarily» она вешает кожанку на вешалку у калькулятора; подпись «COLETTE KRESS — NVIDIA CFO» (к#25)')
p('Five days later,', 'T-year', 'шаблон календарь', 'листки «NOV 12 … NOV 17» срываются; на «later» встаёт «NOV 17»')
p('Nvidia posted the best quarter in its history.', 'L11-trading', 'вставка табло', 'на «best» табло зеленеет «$115.8B»; на «history» штамп «RECORD»')
p('And yesterday, the President', 'L25-oval', 'общий Овальный кабинет', 'Трамп за столом с телефоном; на «President» подпись «DONALD TRUMP — US PRESIDENT»; на «board» большой палец жмёт «отправить»')
p('to take him back.', 'T-phone', 'шаблон телефон пост', 'пост Truth Social в телефоне; на «back» выпадает уведомление «"…REHIRES JENSEN HUANG." — NOV 23»')
p('The board says no.', 'L01-boardroom', 'крупно председатель совета', 'на «no» молоток бьёт по столу, на телефон падает лист «NO»')
p('So how does the most valuable company', 'L02-ceo-office', 'общий пустое кресло в луче', 'пустое кресло CEO, кожанка на спинке, ценник «MOST VALUABLE COMPANY ON EARTH»; на «one» кожанка медленно сползает (к#30)', 'отъезд → стоп → рывок на «one»')
p('and can it survive without him?', 'T-title', 'шаблон название ролика', 'засвет в белое → название «Nvidia Without Jensen»; на «without» под названием гаснет лампа над пустым креслом (к#30)')

# ───────────────────────── 1. Twelve Days ─────────────────────────
ch(1)
p('October twenty-ninth.', 'T-title', 'шаблон титр', 'засвет в белое → титр «1. TWELVE DAYS»; под титром отрывной листок «OCT 29»')
p('The New York Times reports', 'L05-newsroom', 'общий редакция ночью', 'на «Times» печатный станок запускается, полосы бегут; подпись «THE NEW YORK TIMES · OCT 29»', 'панорама вправо → стоп → рывок на «Times»')
p('that the US government believes', 'T-doc', 'шаблон газетная полоса', 'полоса газеты; на «government» подсвечивается строка «US GOVERNMENT BELIEVES…»; на «relationship» маркер обводит «"CLOSE RELATIONSHIP"»')
p('with a woman named Alice Huang.', 'T-board', 'шаблон доска фото', 'на «Alice» на доску прикалывается фото-силуэт с подписью «ALICE HUANG»; нить от фото Дженсена тянется к нему')
p('No relation.', 'T-card', 'шаблон карточка', 'карточка «No relation.»')
p('She was an executive at Megaspeed', 'L06-megaspeed', 'общий офис в Сингапуре', 'дождь за окном; на «Megaspeed» на двери загорается табличка «MEGASPEED»; подпись «SINGAPORE»', 'наезд → стоп → рывок на «Megaspeed»')
p('a Singapore company US investigators', 'T-map', 'шаблон карта Сингапур', 'булавка «SINGAPORE»; на «investigators» над ней наводится лупа')
p('for moving Nvidia chips into China.', 'L06-megaspeed', 'вставка ящики с чипами', 'штабель ящиков «NVIDIA»; на «China» на ящик клеится бирка «→ CHINA?»; подпись «PROBE REPORTED BY BLOOMBERG»')
p('November fifth.', 'T-year', 'шаблон календарь', 'на «fifth» листок «NOV 5» падает на гвоздь')
p('Three chairmen in Congress', 'L04-congress', 'общий зал комитета', 'три высоких кресла председателей; на «Three» над ними загораются три лампы; подпись «U.S. CONGRESS»', 'отъезд → стоп → рывок на «Three»')
p('foreign affairs, the China committee,', 'L04-congress', 'средний три таблички', 'на «foreign» табличка «FOREIGN AFFAIRS»; на «China» — «CHINA COMMITTEE»; на «intelligence» — «INTELLIGENCE»', 'панорама вправо → рывок на «foreign» и «China»')
p('send Jensen a letter.', 'T-doc', 'шаблон письмо Конгресса', 'конверт «TO: JENSEN HUANG»; на «letter» печать «HOUSE OF REPRESENTATIVES»')
p('They call her', 'T-doc', 'шаблон строка письма', 'письмо «LETTER OF 3 HOUSE CHAIRMEN · NOV 5» с первого кадра; на «publicly» подсвечивается «"A PUBLICLY REPORTED PRC INTELLIGENCE ASSET"»; подпись «— LETTER OF 3 HOUSE CHAIRMEN, NOV 5»')
p('JENSEN: Publicly reported.', 'L02-ceo-office', 'средний Дженсен с письмом вип-пан → AIDE', 'на «reported» Дженсен опускает письмо → вип-пан со смазом к помощнику: на «worry» тот кладёт на стол свежую газету')
p('November eighth.', 'T-year', 'шаблон календарь', 'на «eighth» листок «NOV 8»')
p('Jensen writes to every employee.', 'L02-ceo-office', 'крупно Дженсен за ноутбуком', 'ночь, свет экрана на лице; на «employee» в письме строка «TO: ALL NVIDIA EMPLOYEES»')
p('"I was unfaithful to my wife."', 'T-doc', 'шаблон письмо сотрудникам', 'письмо «FROM: JENSEN HUANG»; на «unfaithful» подсвечивается «"I WAS UNFAITHFUL TO MY WIFE."»')
p('"An apology cannot undo', 'T-card', 'шаблон карточка-цитата', 'карточка «"An apology cannot undo what I have done." — JENSEN HUANG, NOV 8»')
p('The board opens an investigation,', 'L01-boardroom', 'общий совет', 'на «investigation» на стол шлёпается папка «INVESTIGATION»', 'панорама влево → стоп → рывок на «investigation»')
p('and says it has', 'T-doc', 'шаблон заявление совета', 'заявление «NVIDIA BOARD — STATEMENT»; на «believe» подсвечивается «"NO REASON TO BELIEVE"»; на «compromised» штамп «BOARD: "NO REASON TO BELIEVE…"»')
p('November ninth.', 'T-year', 'шаблон календарь', 'на «ninth» листок «NOV 9»')
p('Shareholders sue.', 'L13-court', 'вставка иск на столе клерка', 'на «sue» на иск падает штамп «SHAREHOLDER SUIT · SAN JOSE»')
p('November eleventh.', 'T-year', 'шаблон календарь', 'на «eleventh» листок «NOV 11»')
p('The Times reports a second relationship', 'L05-newsroom', 'крупно печатный станок', 'на «second» на бегущей полосе всплывает цифра «2»')
p('with Kimberly Powell,', 'T-board', 'шаблон доска второе фото', 'на «Powell» прикалывается второе фото «KIMBERLY POWELL — NVIDIA VP, HEALTHCARE»; на «healthcare» под ним карточка «NYT REPORT · NOT CONFIRMED OR DENIED»')
p('BOARD MEMBER: How many more are there?', 'L01-boardroom', 'крупно член совета', 'на «more» член совета снимает очки и трёт переносицу')
p('November twelfth.', 'T-year', 'шаблон календарь', 'на «twelfth» листок «NOV 12»')
p('Reuters reports a third.', 'T-board', 'шаблон доска третье фото', 'на «third» прикалывается третье фото — силуэт с «?»; под ним «REPORTED BY REUTERS»')
p('That same morning,', 'L02-ceo-office', 'общий кабинет утром', 'на «morning» жалюзи поднимаются, в кабинет падает холодный свет', 'панорама вправо → стоп → рывок на «morning»')
p('Jensen Huang resigns as president, CEO and director.', 'T-doc', 'шаблон заявление об уходе', 'лист «RESIGNATION — NOV 12»; на «president» вычёркивается «PRESIDENT»; на «CEO» вычёркивается «CEO»; на «director» вычёркивается «DIRECTOR»')
p('Effective immediately.', 'L02-ceo-office', 'вставка табличка на двери', 'на «immediately» рука снимает с двери табличку «JENSEN HUANG — CEO»')
p('The stock drops fourteen percent before lunch.', 'L11-trading', 'средний трейдеры', 'на «fourteen» табло «NVDA −14%»; на «lunch» трейдер роняет сэндвич')
p('Up to six hundred billion dollars,', 'T-number', 'шаблон цифра', 'цифра досчитывает к «UP TO $600 BILLION» на «billion»; на «hours» подпись «IN HOURS · PER BLOOMBERG»')
p('And the acting attorney general', 'L26-doj', 'общий трибуна Минюста', 'вспышки фотографов; на «general» подпись «ACTING U.S. ATTORNEY GENERAL»', 'наезд → стоп → рывок на «general»')
p('says there is no finding of espionage.', 'T-doc', 'шаблон заявление Минюста', 'заявление «U.S. DEPARTMENT OF JUSTICE»; на «finding» подсвечивается «NO FINDING OF ESPIONAGE»')
p('No charges. No proof.', 'T-split', 'шаблон сплит два штампа', 'слева папка, справа папка; на «charges» слева штамп «NO CHARGES»; на «proof» справа штамп «NO PROOF»')
p('Just a company with no boss.', 'L02-ceo-office', 'общий пустой кабинет', 'кресло медленно разворачивается к нам — пустое, кожанка на спинке; на «boss» гаснет настольная лампа', 'отъезд → стоп → рывок на «boss»')

# ───────────────────────── 2. The Bets Only He Would Sign ─────────────────────────
ch(2)
p('To see why that matters,', 'T-title', 'шаблон титр', 'засвет в белое → титр «2. THE BETS ONLY HE WOULD SIGN»; ручка ставит подпись под титром (к#31)')
p('go back to April nineteen ninety-three.', 'T-year', 'шаблон календарь перемотка', 'листки летят назад «2026 … 2000 …»; на «ninety-three» встаёт «APRIL 1993»')
p("Three engineers, a booth at Denny's,", 'L07-dennys', 'общий кабинка Denny\'s 1993', 'тёплый день; трое за столиком; на «Denny\'s» загорается неон «DENNY\'S»; подпись «SAN JOSE · 1993» (к#32)', 'панорама вправо → стоп → рывок на «Denny\'s»')
p('and a graphics chip company called Nvidia.', 'L07-dennys', 'сверху салфетка у кофе', 'на «chip» ручка рисует квадрат чипа; на «Nvidia» пишет под ним «NVIDIA» (к#33)')
p('Their first big chip was built the wrong way.', 'T-split', 'шаблон сплит кривые / треугольники', 'слева чип «CURVES»; на «wrong» справа встаёт стандарт «TRIANGLES», на левом — красный крест (к#34–37)')
p('Its biggest customer, Sega,', 'L08-sega', 'общий офис Sega 1993', 'на «Sega» загорается вывеска «SEGA»; подпись «TOKYO · 1993» (к#38)', 'наезд → стоп → рывок на «Sega»')
p('was paying for the next one', 'L08-sega', 'вставка контракт на столе', 'на «paying» штамп «NEXT CHIP — PAID»; на «wrong» поверх — красный крест «SAME DESIGN»')
p('So Jensen flew to Japan.', 'T-map', 'шаблон карта США → Япония', 'дуга перелёта от Калифорнии; на «Japan» булавка «TOKYO» (к#39)')
p('JENSEN: Our chip is a dead end.', 'L08-sega', 'средний Дженсен у стола босса', 'на «dead» Дженсен кладёт чип на стол и отодвигает (к#40)')
p('Cancel our contract.', 'L08-sega', 'вставка контракт', 'на «Cancel» Дженсен сам рвёт контракт пополам; на «else» пододвигает чужую визитку (к#40)')
p('SEGA: You flew here to fire yourself?', 'L08-sega', 'крупно босс Sega', 'на «yourself» босс снимает очки; подпись «SEGA EXECUTIVE» (к#40)')
p('JENSEN: Yes. And turn your last payment', 'L08-sega', 'средний оба над столом', 'на «payment» расписка «OWED» на столе переворачивается — «SHARES IN NVIDIA» (к#40)')
p('Sega said yes.', 'T-card', 'шаблон карточка', 'карточка «Sega said yes.» (к#41)')
p('Five million dollars,', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$5 MILLION» на «million»; под ней спасательный круг (к#42–43)')
p('and it kept Nvidia alive.', 'L09-nvidia-90s', 'общий офис 90-х ночью', 'на «alive» лампы в тёмном офисе загораются одна за другой (к#43)', 'панорама влево → стоп → рывок на «alive»')
p('ENGINEER: How long have we got?', 'L09-nvidia-90s', 'средний инженер у стола вип-пан → JENSEN', 'инженер с кружкой → вип-пан со смазом: на «Thirty» Дженсен стучит по календарю «30 DAYS LEFT» (к#45–46)')
p('In two thousand six,', 'T-year', 'шаблон календарь', 'на «six» листок «2006» падает на гвоздь')
p('he spent a fortune on something', 'L09-nvidia-90s', 'общий лаборатория 2006', 'на «fortune» в коробку «CUDA» сыплются деньги из тачки; на «never» за окном проходят геймеры, не глядя (к#49)', 'панорама вправо → стоп → рывок на «fortune»')
p('CFO: Three years. Still flat.', 'L09-nvidia-90s', 'средний финдиректор у графика', 'на «flat» указка ведёт по плоской линии «CUDA REVENUE»; подпись «3 YEARS» (к#54)')
p("It's eating our margins.", 'T-chart', 'шаблон стена прибыли', 'зелёная стена прибыли; на «eating» из неё выкусывается кусок с надписью «CUDA» (к#52)')
p('JENSEN: Then leave it out of the forecast.', 'L09-nvidia-90s', 'крупно Дженсен', 'на «forecast» Дженсен вырывает лист «FORECAST» из папки финдиректора (к#56)')
p('Keep it in the company.', 'L09-nvidia-90s', 'вставка коробка CUDA', 'на «company» Дженсен кладёт лист в коробку CUDA и закрывает крышку (к#56)')
p('In twenty twelve, a team in Toronto', 'L10-toronto', 'общий зал конкурса', 'на «Toronto» подпись «TORONTO · 2012»; на экране «CAT? DOG?» (к#57)', 'наезд → стоп → рывок на «Toronto»')
p('won an image contest by a mile', 'T-chart', 'шаблон гонка столбиков', 'столбики команд; на «mile» один столбик улетает вверх «WINNER» (к#57)')
p('on two Nvidia gaming cards.', 'L10-toronto', 'вставка две видеокарты на подиуме', 'на «two» две игровые видеокарты на подиуме; на «cards» на них ложится медаль «1» (к#58)')
p('Every AI lab on Earth noticed.', 'T-map', 'шаблон карта мира', 'на «Every» точки лабораторий загораются по всему миру; нити тянутся к Санта-Кларе (к#59)')
p('Today, analysts say roughly eight', '3D-dc', '3D ряды стоек', 'проезд вдоль стоек; на «eight» загораются зелёным восемь рядов из десяти (к#61)', 'проезд → стоп → рывок на «eight»')
p('of every ten AI chips', 'T-number', 'шаблон доля', 'на «ten» встаёт «~8 IN 10»; подпись «AI CHIPS · ANALYST ESTIMATES» (к#61)')
p('Every year CUDA lost money,', 'L09-nvidia-90s', 'вставка коробка в паутине', 'на «money» из щели коробки CUDA сыплются монеты (к#63)')
p('cutting it was the sensible call.', 'L09-nvidia-90s', 'средний финдиректор с ножницами', 'на «sensible» финдиректор подносит ножницы к ленте «CUDA» (к#63)')
p("Only one man wouldn't make it.", 'L09-nvidia-90s', 'крупно Дженсен', 'на «wouldn\'t» ладонь Дженсена накрывает ножницы и отводит их (к#63)')

# ───────────────────────── 3. Built Around One Man ─────────────────────────
ch(3)
p('Most big companies', 'T-title', 'шаблон титр', 'засвет в белое → титр «3. BUILT AROUND ONE MAN» (к#67)')
p('built like an office tower.', 'T-split', 'шаблон сплит башня', 'слева на «tower» вырастает офисная башня — оргсхема этажами «CEO · COO · VP · …» (к#71)')
p('Nvidia was built like a bicycle wheel.', 'T-wheel', 'шаблон колесо', 'на «wheel» вместо башни встаёт колесо: в центре «JENSEN», спицы к ободу (к#71)')
p('About sixty people reported straight', 'T-wheel', 'шаблон колесо сверху', 'на «sixty» по ободу загораются фигурки, счётчик «60»; на «straight» все спицы вспыхивают к центру (к#73)', 'панорама влево → рывок на «sixty»')
p('No chief operating officer.', '3D-hq', '3D коридор штаба', 'проезд мимо дверей; на «officer» табличка «COO» падает — кабинет пуст; на «two» дверь «No. 2» открывается в пустоту (к#71, к#80)', 'проезд → стоп → рывок на «officer» и «two»')
p('EXEC: Who needs a decision?', 'T-wheel', 'шаблон колесо — решения', 'на «decision» с обода поднимаются руки; на «Yes» по спицам вылетают таблички «YES»; на «No» — «NO»; на «Next» колесо проворачивается (к#74–75)')
p("He didn't even hold one-on-ones.", 'L02-ceo-office', 'вставка календарь встреч', 'на «one-on-ones» в пустом календаре зачёркивается «1:1» (к#71)')
p('In his words:', 'L23-podcast', 'общий подкаст-студия', 'Дженсен у микрофона, горит «ON AIR»; на «impossible» над ним плашка «"…BECAUSE IT\'S IMPOSSIBLE."»; подпись «LEX FRIDMAN PODCAST · MARCH 2026» (к#72)', 'панорама вправо → стоп → рывок на «impossible»')
p('He personally reviewed the pay', 'L02-ceo-office', 'сверху стол со стопками', 'на «pay» стопка листов «PAY REVIEW» растёт до края кадра; на «every» Дженсен ставит галочку (к#73)')
p('It made Nvidia fast.', 'T-wheel', 'шаблон колесо катится', 'на «fast» колесо срывается с места и катится, из-под обода искры (к#76–77)')
p('As Jensen told Bloomberg,', 'T-doc', 'шаблон заметка Bloomberg', 'заметка «BLOOMBERG»; на «management» подсвечивается «"MY MANAGEMENT STYLE…"» (к#77)')
p('is what made it possible', 'T-chart', 'шаблон линия роста', 'линия выручки Nvidia; на «grow» она взмывает вверх «MADE IT POSSIBLE…» (к#77)')
p('It also meant there was no plan B.', 'L02-ceo-office', 'вставка ящик стола', 'на «plan» ящик выдвигается — пусто, на дне табличка «PLAN B» (к#78, к#175)')
p("EXEC: So who's number two?", 'L01-boardroom', 'средний двое у стола вип-пан → AIDE', 'на «two» руководитель показывает на кресло «No. 2» → вип-пан со смазом: на «one» помощник поднимает табличку — под ней пусто (к#79–81)')
p('And the hub held more than people.', 'T-wheel', 'шаблон колесо — хаб', 'на «hub» к центру колеса тянутся нити; на «customers» по нитям к центру едут ящики (к#82)')
p('In the first half of this year,', 'T-board', 'шаблон доска три покупателя', 'на «three» прикалываются три силуэта «DIRECT BUYER A», «DIRECT BUYER B», «DIRECT BUYER C» (к#83)')
p('brought in forty-four cents', 'T-number', 'шаблон монета', 'монета досчитывает к «44¢ OF EVERY $1» на «forty-four»; подпись «H1 2026 · 10-Q» (к#84)')
p('EXEC: And who did they deal with?', 'L01-boardroom', 'крупно руководитель вип-пан → AIDE', 'руководитель разводит руками → вип-пан со смазом: на «Guess» помощник кивает на портрет Дженсена на стене (к#85)')
p('One investor put it this way:', 'L11-trading', 'средний инвестор у мониторов', 'на «investor» подпись «THOMAS FERGUSON — INVESTOR, BLUE BEAR (VIA BLOOMBERG)» (к#86)')
p("I don't know if there's ever been", 'T-arch', 'шаблон арка', 'каменная арка над городом; на «key» в замковом камне загорается фигурка «JENSEN»; на «up» арка вздрагивает, сыплется пыль (к#87)')
p('For thirty-three years, a company worth trillions', 'L01-boardroom', 'общий стол совета', 'во главе стола кресло в паутине, табличка «CHAIR OF THE BOARD: —»; на «thirty-three» подпись «33 YEARS»; на «chair» паук перебегает по табличке (к#177)', 'панорама вправо → стоп → рывок на «chair»')
p('And this wheel holds more than chips.', 'T-wheel', 'шаблон колесо — копилки', 'на «chips» на спицах повисают копилки «401(k)» (к#88)')
p("VIEWER: I don't own Nvidia.", 'L12-kitchen', 'средний зритель на кухне', 'зритель с кружкой; на «own» машет рукой; на «fund» на холодильник магнитом прикалывается выписка «S&P 500 FUND» (к#89–91)')
p('VIEWER: Yes.', 'L12-kitchen', 'крупно зритель', 'на «Yes» кивает; на «own» в выписке на холодильнике загорается строка «NVIDIA» (к#92)')
p('Put ten thousand dollars', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$10,000» на «thousand»; подпись «S&P 500 FUND» (к#94)')
p('and several hundred of it is Nvidia.', 'T-scale', 'шаблон весы', 'на левой чаше «499 OTHERS»; на «Nvidia» на правую падает «NVIDIA: SEVERAL HUNDRED» (к#94–95)')
p('Your retirement rides on one company.', 'L12-kitchen', 'вставка копилка на чипе', 'копилка «RETIREMENT» стоит на одной плате; на «one» на плате загорается «NVIDIA» (к#95)')
p('And that company rode on one man.', 'T-card', 'шаблон карточка', 'карточка «And that company rode on one man.» (к#96)')
p('VIEWER: I never picked this guy.', 'L12-kitchen', 'средний зритель с газетой', 'на «guy» тычет пальцем в фото Дженсена в газете (к#97)')
p("You didn't have to.", 'L12-kitchen', 'вставка пенсионная выписка', 'на «retirement» на выписку падает штамп «AUTO-ENROLLED» (к#98)')
p('VIEWER: So my retirement rode on his private life.', 'L12-kitchen', 'крупно зритель', 'на «private» на газете заголовок «NVIDIA CEO RESIGNS»; на «vote» бюллетень «SHAREHOLDER VOTE» сдувает со стола (к#98)')

# ───────────────────────── 4. The Accountant Takes the Wheel ─────────────────────────
ch(4)
p('Thursday, November twelfth.', 'T-title', 'шаблон титр', 'засвет в белое → титр «4. THE ACCOUNTANT TAKES THE WHEEL»; под ним листок «THU, NOV 12» (к#111–112)')
p("Nvidia's new boss is Colette Kress.", 'L03-two-desks', 'общий кабинет CEO', 'Колетт входит в пустой кабинет; на «Kress» подпись «COLETTE KRESS — NVIDIA CFO SINCE 2013» (к#112)', 'панорама влево → стоп → рывок на «Kress»')
p('Thirteen years running its money.', 'L03-two-desks', 'вставка шкаф с папками', 'на «Thirteen» папки «2013 … 2026» множатся на полках (к#113)')
p('Now interim CEO', 'L03-two-desks', 'средний два стола', 'на «CEO» на левый стол табличка «CEO (INTERIM)»; на «CFO» на правый — «CFO» (к#116)')
p('The finance chief reports to herself.', 'T-card', 'шаблон карточка', 'карточка «The finance chief reports to herself.» (к#117)')
p("ENGINEER: I'd like money for something bold.", 'L03-two-desks', 'средний инженер у стола CEO вип-пан → COLETTE', 'на «bold» инженер кладёт на стол CEO конверт с ракетой → вип-пан со смазом: Колетт перебегает за стол CFO (к#118–120)')
p("ENGINEER: There aren't any yet.", 'L03-two-desks', 'крупно Колетт за столом CFO вип-пан → COLETTE', 'инженер пожимает плечами → вип-пан со смазом: на «come» Колетт отправляет конверт-ракету обратно (к#121)')
p("We've seen this move before.", 'T-card', 'шаблон карточка', 'карточка «We\'ve seen this move before.» (к#125)')
p('August twenty ten.', 'T-year', 'шаблон календарь', 'на «ten» листок «AUG 2010» (к#126)')
p("HP's CEO resigns", 'L14-hp', 'общий коридор HP', 'CEO выходит с коробкой; на «resigns» с двери снимается табличка «CEO»; подпись «HP · 2010» (к#126–127)', 'панорама вправо → стоп → рывок на «resigns»')
p('over a "close personal relationship"', 'T-doc', 'шаблон пресс-релиз HP', 'пресс-релиз «HP — STATEMENT»; на «relationship» подсвечивается «"CLOSE PERSONAL RELATIONSHIP"»; на «contractor» штамп «RESIGNED» (к#127)')
p('AIDE: So who runs HP now?', 'L14-hp', 'общий совет HP — пустое кресло', 'на «now» все за столом поворачиваются к пустому креслу CEO (к#128)')
p('CFO: Me. Temporarily.', 'L14-hp', 'крупно финдиректор HP', 'на «Temporarily» садится в кресло CEO; подпись «HP CFO · INTERIM CEO» (к#129)')
p('In two weeks,', 'T-scale', 'шаблон весы', 'на левой чаше «HP»; на «weeks» рядом календарь «2 WEEKS»; на «fifteen» с чаши HP слетает гиря «−$15 BILLION» (к#130)')
p("Over the next year, HP's stock", 'T-chart', 'шаблон график HP и рынок', 'на «third» линия HP падает «−29.5%» (к#132)')
p('The market, meanwhile, went up.', 'L11-trading', 'средний трейдеры у табло', 'на «up» табло рынка зеленеет «S&P 500 +6.8%», красная строка «HP» внизу (к#132)')
p('Twenty eighteen.', 'T-year', 'шаблон календарь', 'на «eighteen» листок «2018» (к#134)')
p("Intel's CEO resigns", 'L15-intel', 'общий коридор Intel', 'на «resigns» с двери снимается табличка «CEO»; подпись «INTEL · 2018» (к#134)', 'панорама влево → стоп → рывок на «resigns»')
p('AIDE: So who runs Intel now?', 'L15-intel', 'средний совет Intel вип-пан → CFO', 'на «now» все смотрят на пустое кресло → вип-пан со смазом: на «Temporarily» финдиректор Intel поднимает руку (к#135–136)')
p('BOARD: Want to make it permanent?', 'L15-intel', 'крупно член совета вип-пан → CFO', 'на «permanent» протягивает табличку «CEO» → вип-пан со смазом: на «Sure» финдиректор её берёт (к#137)')
p('Under its former finance chief,', 'L15-intel', 'вставка лестница техпроцессов', 'синие ступени на стене; на «step» ступень «NEXT NODE» сползает вниз (к#138)')
p('and slipped again.', 'L15-intel', 'сверхкрупно ступень', 'на «again» ступень соскальзывает ещё раз и трескается (к#138)')
p('In twenty twenty-one, it brought back an engineer', 'L15-intel', 'общий цех Intel', 'на «engineer» в цех входит инженер в каске; подпись «2021» (к#138)', 'отъезд → стоп → рывок на «engineer»')
p('Too late.', 'T-card', 'шаблон карточка', 'карточка «Too late.» (к#139)')
p('Last year, Nvidia', 'T-split', 'шаблон сплит две лестницы', 'слева синяя лестница «INTEL» осыпается; на «passed» справа вырастает зелёная «NVIDIA» выше (к#140)')
p('put five billion dollars into Intel.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$5 BILLION» на «billion»; подпись «NVIDIA → INTEL · 2025» (к#140)')
p('A burger chain can run on a spreadsheet.', 'L16-burger', 'общий бургерная', 'конвейер котлет; на «spreadsheet» над поваром опускается таблица «EXCEL» (к#141)', 'панорама вправо → стоп → рывок на «spreadsheet»')
p('A kitchen with three Michelin stars', 'L17-michelin', 'общий кухня Мишлен', 'на «three» над кухней загораются три звезды «★★★»; на «can\'t» пламя со сковороды до потолка (к#142)')
p('Nvidia is that kitchen.', 'L17-michelin', 'средний шеф у плиты', 'шеф в кожанке под фартуком пробует соус; на «kitchen» на фартуке проступает «NVIDIA» (к#143)')
p('And the chef just walked out.', 'L17-michelin', 'общий пустая кухня', 'на «walked» дверь кухни хлопает, колпак шефа падает на плиту (к#144–145)', 'отъезд → стоп → рывок на «walked»')
p('Rivals can smell it.', 'L17-michelin', 'обратная окно кухни', 'за стеклом принюхиваются двое в фартуках; на «smell» на их бейджах «GOOGLE» и «AMD» (к#146)')
p('Three days before Jensen quit,', 'T-year', 'шаблон календарь', 'на «days» листки «NOV 12 → NOV 9» летят назад (к#147)')
p('Google unveiled a new AI chip system', 'L18-google', 'общий сцена Google', 'на «unveiled» занавес слетает с чипа, вспышки (к#148)', 'наезд → стоп → рывок на «unveiled»')
p('built for governments', 'L18-google', 'вставка таблички покупателей', 'на «governments» над чипом табличка «GOVERNMENTS»; на «regulated» — «REGULATED INDUSTRIES» (к#148)')
p('And every month Nvidia goes without a permanent boss,', 'T-year', 'шаблон календарь листается', 'на «month» листки «DEC → JAN → FEB» срываются один за другим (к#149)')
p("a rival's sales pitch gets easier.", 'L18-google', 'средний стенды выставки', 'на «easier» к стенду Google выстраивается очередь; стенд Nvidia пуст, на нём табличка «CEO: —» (к#149)')
p('Steadying the ship is the job.', 'L19-ship', 'общий палуба в шторм', 'Колетт у штурвала, на штурвале висит кожанка; на «ship» волна бьёт в борт (к#150)', 'панорама влево → стоп → рывок на «ship»')
p('Look at what calm costs.', 'T-card', 'шаблон карточка', 'карточка «Look at what calm costs.» (к#151)')
p('ENGINEER: Colette', 'L01-boardroom', 'общий совет — инженер с коробкой', 'на «profits» инженер ставит на стол коробку «NEXT BIG BET»; на «years» на ней проступает «NO CUSTOMERS FOR YEARS» (к#152)')
p("COLETTE: What's the return?", 'L01-boardroom', 'крупно Колетт вип-пан → ENGINEER', 'на «return» Колетт поднимает калькулятор → вип-пан со смазом: на «knows» инженер пожимает плечами (к#153–154)')
p('COLETTE: Then no.', 'L01-boardroom', 'сверхкрупно Колетт', 'на «no» на коробку падает штамп «DECLINED»; на «Perfect» члены совета одобрительно кивают (к#155–156)')
p("It's also the answer", 'L01-boardroom', 'вставка шредер', 'на «killed» коробка «CUDA» уходит в шредер, из него лентами выходит «C-U-D-A» (к#156–157)')

# ───────────────────────── 5. Tuesday Happened ─────────────────────────
ch(5)
p('Then came Tuesday,', 'T-title', 'шаблон титр', 'засвет в белое → титр «5. TUESDAY HAPPENED»; под ним листок «TUE, NOV 17» (к#198)')
p('The first report without Jensen.', 'L20-press', 'общий стол пресс-конференции', 'ряд микрофонов; на «without» в центре — пустое кресло, на спинке кожанка (к#26)', 'отъезд → стоп → рывок на «without»')
p('One hundred fifteen point eight billion', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$115.8 BILLION» на «billion»; подпись «SALES · Q3 FY2027» (к#199)')
p('Up a hundred and three percent.', 'T-chart', 'шаблон столбики', 'на «hundred» столбик квартала вырастает вдвое выше прошлогоднего «+103%» (к#199)')
p('More than a billion dollars a day.', 'L11-trading', 'вставка табло', 'на «day» табло «$1B+ A DAY»; трейдеры аплодируют (к#199–200)')
p('And a forecast of around one hundred thirty billion', 'T-doc', 'шаблон прогноз', 'лист «NVIDIA — OUTLOOK»; на «thirty» подсвечивается «NEXT QUARTER: ~$130 BILLION» (к#200)')
p("VIEWER: So it's fine.", 'L12-kitchen', 'средний зритель у ТВ', 'на «fine» зритель показывает телевизору большой палец (к#211)')
p("That's the trap.", 'T-card', 'шаблон карточка', 'карточка «That\'s the trap.» (к#201)')
p('Those chips were designed,', '3D-conveyor', '3D конвейер чипов', 'ящики едут по ленте; на «designed» на ящиках штамп «DESIGNED»; на «ordered» — «ORDERED»; на «sold» — «SOLD»; на «Jensen» на каждом ящике инициалы «J.H.» (к#202)', 'проезд → стоп → рывок на «designed» и «sold»')
p('The first report after a founder leaves', 'L02-ceo-office', 'вставка стол с фишками', 'стопка фишек «JENSEN\'S LAST BETS»; на «bets» фишки превращаются в монеты и катятся по столу (к#110)')
p('Intel kept making money for years', 'T-split', 'шаблон сплит деньги / лидерство', 'слева на «money» мешок «PROFIT ↑» растёт; справа на «lead» падает корона «LEAD ↓» (к#202)')
p('Before the report, Wall Street was split three ways.', 'L11-trading', 'общий зал делится на три', 'на «three» мелом по полу проводятся две линии — трейдеры расходятся в три лагеря (к#203)', 'панорама вправо → стоп → рывок на «three»')
p('One bear said Jensen built the company around himself,', 'T-split', 'шаблон сплит лагерь 1', 'на «bear» встаёт табличка «BEAR»; на «insider» печатается «NO INSIDER CAN RUN IT ALL»; подпись «JAY GOLDBERG (PARAPHRASED)» (к#203)')
p('One investor bought the dip,', 'T-chart', 'шаблон график Apple 2011', 'на «dip» рука ставит флажок «BUY» в провал; на «Jobs» линия «APPLE · 2011» уходит вверх; подпись «DAN NILES (VIA BENZINGA)» (к#203)')
p('And one said Nvidia was worth a quarter less', 'T-number', 'шаблон ценник', 'на «quarter» цифра встаёт «−25%»; на «without» ценник рвётся пополам; подпись «DAN IVES» (к#203)')
p('And the stock?', 'T-chart', 'шаблон график NVDA по часам', 'на «Up» линия прыгает вверх «AFTER HOURS ↑»; на «Down» падает «NEXT DAY ↓» (к#199)')
p("Wall Street wasn't pricing the quarter.", 'L11-trading', 'средний трейдеры спиной к табло', 'на «quarter» табло с «$115.8B» гаснет; все поворачиваются к пустому экрану (к#226)')
p('It was pricing the empty chair.', 'L20-press', 'общий пустое кресло в прожекторе', 'на «chair» на кожанку на кресле вешается ценник «?» (к#227)', 'отъезд → стоп → рывок на «chair»')

# ───────────────────────── 6. Who Can Replace a Founder? ─────────────────────────
ch(6)
p('Apple lost Steve Jobs twice.', 'T-title', 'шаблон титр', 'засвет в белое → титр «6. WHO CAN REPLACE A FOUNDER?» (к#157)')
p('The first time, it nearly went broke.', 'L21-apple85', 'вставка яблоко на столе', 'на «broke» яблоко «1985» чернеет и сморщивается (к#158)')
p('The second time,', 'L22-apple11', 'вставка яблоко под лампой', 'на «richest» яблоко «2011» наливается золотом, вокруг сыплются монеты (к#158)')
p('The difference was who picked the next boss.', 'T-card', 'шаблон карточка', 'карточка «The difference was who picked the next boss.» (к#158)')
p('Nineteen eighty-five.', 'T-year', 'шаблон календарь', 'на «eighty-five» листок «1985» (к#159)')
p("Apple's board strips Jobs of his duties.", 'L21-apple85', 'общий совет Apple 1985', 'на «strips» табличку «STEVE JOBS» снимают со стола; подпись «CUPERTINO · 1985» (к#159)', 'панорама вправо → стоп → рывок на «strips»')
p("BOARD: We're backing the professional, Steve.", 'L21-apple85', 'средний член совета вип-пан → JOBS', 'на «professional» член совета протягивает картонную коробку → вип-пан со смазом: на «Sure» Джобс берёт коробку; подпись «STEVE JOBS — APPLE CO-FOUNDER» (к#160–161)')
p('Apple goes through three CEOs in twelve years,', 'L21-apple85', 'общий кресло под яблоком', 'на «three» таблички на кресле меняются трижды «CEO · CEO · CEO»; на «twelve» подпись «1985 → 1997» (к#162)')
p('and nearly runs out of money.', 'L21-apple85', 'вставка касса', 'на «money» ящик кассы выезжает пустым, из него вылетает моль (к#164)')
p('Twenty eleven is the opposite.', 'T-year', 'шаблон календарь', 'на «eleven» листки летят вперёд, встаёт «2011» (к#167)')
p('Jobs picks his successor himself:', 'L22-apple11', 'вставка лист на столе', 'на «successor» рука пишет «TIM COOK»; рядом связка ключей (к#169)')
p("JOBS: It's yours, Tim.", 'L22-apple11', 'средний Джобс и Кук', 'на «yours» Джобс протягивает Куку ключи; на «everything» Кук оглядывает кабинет; подпись «TIM COOK — APPLE COO» (к#171)')
p('Cook took over a company worth', 'T-chart', 'шаблон график Apple', 'на «fifty» точка «$350B · 2011» (к#172)')
p('It went on to be worth trillions.', 'T-number', 'шаблон цифра', 'на «trillions» встаёт «TRILLIONS»; подпись «APPLE UNDER TIM COOK» (к#173)')
p('Nvidia, this month, is nineteen eighty-five.', 'T-card', 'шаблон карточка', 'карточка «Nvidia, this month, is 1985.» (к#174)')
p('In March, on a podcast,', 'L23-podcast', 'общий подкаст-студия', 'Дженсен и ведущий у микрофонов; на «March» подпись «MARCH 2026»; на «podcast» загорается «ON AIR» (к#176)', 'панорама влево → стоп → рывок на «podcast»')
p('Jensen waved off classic succession plans.', 'L23-podcast', 'крупно Дженсен', 'на «waved» Дженсен отмахивается; на «plans» папка «SUCCESSION PLAN» соскальзывает со стола (к#176)')
p('His idea was to pass on what he knew', 'T-doc', 'шаблон цитата из подкаста', 'расшифровка «LEX FRIDMAN PODCAST #494»; на «continuously» подсвечивается «"AS OFTEN AND CONTINUOUSLY AS YOU CAN."» (к#176)')
p('And the real list of candidates', 'L01-boardroom', 'вставка папка кандидатов', 'на «exist» папка «CANDIDATES» открывается — пустая (к#185)')
p('The board had to hire an outside firm', 'L01-boardroom', 'средний человек с портфелем', 'на «firm» в зал входит человек с портфелем «SEARCH FIRM» (к#186)')
p("EXEC: So who's on it?", 'L24-ring', 'общий ринг — афиша боя', 'на «Colette» на афише «TONIGHT\'S CARD» встаёт «KRESS»; на «engineers» — «ENGINEERS»; на «Su» — «LISA SU» (к#181–182)')
p("EXEC: Doesn't she run AMD?", 'L24-ring', 'средний Лиза Су выходит на ринг', 'на «AMD» на халате надпись «AMD»; подпись «LISA SU — AMD CEO» (к#183)')
p("AIDE: Yes. She's also a distant relative", 'L24-ring', 'крупно два портрета у ринга', 'на «relative» между портретами Су и Дженсена натягивается нить «DISTANT RELATIVES» (к#184)')
p('Whoever gets the job also inherits Washington', 'L04-congress', 'общий Капитолий', 'на «Washington» на ступенях Капитолия лента-бант «TO WHOEVER»; подпись «WASHINGTON» (к#187)', 'подъём → стоп → рывок на «Washington»')
p('where Jensen did the talking himself.', 'L04-congress', 'средний Дженсен жмёт руки', 'на «talking» Дженсен жмёт руку конгрессмену, вспышка фотографа (к#188)')
p('Last year, the President wanted twenty percent', 'T-number', 'шаблон доля', 'на «twenty» встаёт «20%»; подпись «OF NVIDIA\'S CHINA CHIP SALES» (к#189)')
p('Jensen talked him down to fifteen.', 'L25-oval', 'средний Трамп и Дженсен', 'на «fifteen» Трамп зачёркивает на листе «20%» и пишет «15%» (к#189–190)')
p('That deal was personal.', 'L25-oval', 'вставка фото рукопожатия', 'на «personal» рукопожатие застывает фотографией в рамке (к#191)')
p('A new boss inherits the hearings,', 'T-split', 'шаблон сплит слушания / дружба', 'слева на «hearings» на стол падает коробка «HEARINGS»; справа на «friendship» рамка с рукопожатием трескается (к#192)')

# ───────────────────────── 7. The Man Who Wants Him Back ─────────────────────────
ch(7)
p("The board isn't waiting.", 'T-title', 'шаблон титр', 'засвет в белое → титр «7. THE MAN WHO WANTS HIM BACK»')
p('It named its first chairman ever:', 'L01-boardroom', 'общий совет', 'на «chairman» на кресло председателя ставят табличку «CHAIRMAN»; на «Jones» подпись «HARVEY JONES — NVIDIA CHAIRMAN» (к#178)', 'панорама вправо → стоп → рывок на «chairman»')
p('It hired headhunters,', 'L01-boardroom', 'средний хедхантеры с биноклями', 'на «headhunters» в двери двое с биноклями; на «Heidrick» подпись «HEIDRICK & STRUGGLES» (к#186)')
p('to find a new CEO.', 'L01-boardroom', 'вставка объявление на стене', 'на «CEO» на стену шлёпается объявление «WANTED: CEO»')
p('JONES: We are not planning to bring Jensen back.', 'L01-boardroom', 'крупно Джонс', 'на «back» Джонс закрывает дверцу шкафа с кожанкой')
p('But Washington has other plans.', 'L25-oval', 'общий Овальный кабинет', 'на «Washington» Трамп берёт телефон; на «changing» флюгер на столе разворачивается (к#193)', 'наезд → стоп → рывок на «Washington»')
p('The same day Jensen resigned,', 'L25-oval', 'крупно Трамп печатает', 'на «resigned» подпись «NOV 12»; на «pick» большой палец жмёт «отправить» (к#193)')
p('"TIM COOK of Apple.', 'T-xpost', 'шаблон пост Truth Social', 'пост «NOV 12, 2026» печатается сам; на «Legend» подсвечивается «A Legend replaces a Legend!» (к#194)')
p("EXEC: Doesn't Tim Cook already have a job?", 'L01-boardroom', 'крупно руководитель с телефоном', 'на «job» руководитель разворачивает телефон с постом к камере (к#195)')
p('AIDE: He stepped down as Apple\'s CEO in September.', 'L22-apple11', 'общий кабинет Кука', 'на «September» табличка на двери «CEO» сменяется на «CHAIRMAN»; подпись «SEPTEMBER 2026» (к#195)')
p('So the pick to replace a CEO who just left…', 'T-split', 'шаблон сплит два пустых кресла', 'слева на «replace» кресло «NVIDIA · JUST LEFT»; справа на «is» кресло «APPLE · JUST LEFT» (к#195)')
p('November sixteenth.', 'T-year', 'шаблон календарь', 'на «sixteenth» листок «NOV 16»')
p('The President:', 'T-card', 'шаблон карточка-цитата', 'карточка «"Nobody\'s proven that she\'s a spy." — DONALD TRUMP, NOV 16»')
p('November twenty-third, a new idea:', 'T-year', 'шаблон календарь', 'на «twenty-third» листок «NOV 23»')
p('"I hope the Board of Nvidia rehires', 'T-xpost', 'шаблон пост Truth Social', 'пост «NOV 23, 2026»; на «rehires» подсвечивается «rehires Jensen Huang»')
p('In under two weeks,', 'L25-oval', 'общий Трамп с кожанкой', 'Трамп держит кожанку; на «Cook» протягивает её к фото Кука (к#25, к#192)', 'панорама вправо → стоп → рывок на «Cook»')
p('back to the man who just quit.', 'L25-oval', 'крупно Трамп с кожанкой', 'на «quit» Трамп разворачивается и протягивает кожанку к фото Дженсена')
p('BOARD MEMBER: Can he do that?', 'L01-boardroom', 'средний два члена совета вип-пан → BOARD MEMBER 2', 'на «do» член совета показывает на телефон → вип-пан со смазом: на «hard» второй кладёт телефон экраном вниз — он тут же звонит')
p("Because the next boss doesn't just inherit the chips.", 'L01-boardroom', 'вставка кресло CEO', 'на «chips» на пустое кресло CEO ставят коробку «CHIPS»')
p('They inherit China, export rules, and Congress.', 'L01-boardroom', 'сверхкрупно стопка коробок на кресле', 'на «China» сверху падает коробка «CHINA»; на «export» — «EXPORT RULES»; на «Congress» — «CONGRESS», стопка шатается')
p('And on December first,', 'T-year', 'шаблон календарь', 'на «December» листок «DEC 1»')
p('to sit down with three House committees.', 'L04-congress', 'общий зал слушаний', 'на «three» загораются три таблички комитетов; в центре стол свидетеля «MR. HUANG»; подпись «PER CNN»', 'отъезд → стоп → рывок на «three»')
p('The man who left still has to answer the questions.', 'L04-congress', 'крупно стол свидетеля', 'на «questions» на микрофоне загорается красный огонёк')

# ───────────────────────── 8. Finale ─────────────────────────
ch(8)
p('In twenty thirteen, the founder of TSMC', 'L27-tsmc', 'общий кабинет TSMC 2013', 'на «thirteen» подпись «HSINCHU · 2013»; на «founder» подпись «MORRIS CHANG — TSMC FOUNDER» (к#219)', 'панорама вправо → стоп → рывок на «founder»')
p("the company that makes Nvidia's chips", 'L27-tsmc', 'вставка пластина на столе', 'на «chips» на кремниевой пластине вспыхивают зелёные квадраты «NVIDIA»')
p('offered Jensen the top job there.', 'L27-tsmc', 'средний Чанг и Дженсен', 'на «job» Чанг пододвигает табличку «CEO — TSMC»; часы на столе «10 MIN» (к#220–221)')
p('Jensen said no.', 'L27-tsmc', 'крупно Дженсен', 'на «no» Дженсен отодвигает табличку; на «job» поправляет воротник кожанки (к#222–223)')
p("He doesn't anymore.", 'L02-ceo-office', 'общий пустое кресло с кожанкой', 'на «anymore» кожанка на пустом кресле рассыпается листками по столам (к#224–225)', 'отъезд → стоп → рывок на «anymore»')
p('Nvidia will keep making money for years.', '3D-conveyor', '3D конвейер с тележками денег', 'тележки с деньгами едут по ленте; на «years» над лентой табло «2026 · 2027 · 2028» (к#217)', 'проезд → стоп → рывок на «years»')
p('The chips are mapped out through twenty twenty-eight.', 'T-chart', 'шаблон дорога-график', 'дорога-линия поднимается вверх к флажку «2028»; на «twenty-eight» линия доходит до флажка и обрывается (к#214)')
p("The danger isn't a crash.", 'T-card', 'шаблон карточка', 'карточка «The danger isn\'t a crash.» (к#215–216)')
p("It's that nobody left in charge", 'L01-boardroom', 'общий пустая доска', 'у доски «NEXT CUDA» люди с калькуляторами; на «charge» все поворачиваются друг к другу — никто не берёт маркер (к#218)')
p('is paid to make the next bet like CUDA.', 'L01-boardroom', 'сверхкрупно маркер у доски', 'на «CUDA» колпачок маркера щёлкает и закрывается; на калькуляторе «0» (к#218)')
p('And right now, nobody knows', 'L20-press', 'общий пустое кресло в прожекторе', 'на «nobody» прожектор сужается до кожанки на пустом кресле; табличка «CEO: ?» (к#227–228)', 'отъезд → стоп → рывок на «nobody»')
p('—', 'L20-press', 'сверхкрупно кожанка на кресле', 'кожанка в луче; прожектор гаснет (к#229)', 'медленный наезд', dur=2.0)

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
    start, loc, fr, ev, cam, dur = it
    if start == '—': shots.append(dict(ch=cur, pos=None, loc=loc, fr=fr, ev=ev, cam=cam, dur=dur)); continue
    k = [norm(w) for w in start.split() if norm(w)]
    if k and k[0].upper() != k[0] and re.match(r'^[A-Z][A-Z0-9 ]{1,20}:', start): pass
    spk = re.match(r'^([A-Z][A-Z0-9 ]{1,20}):\s*(.*)$', start)
    want = ([spk[1] + ':'] if spk else []) + (spk[2].split() if spk else start.split())
    kk = [w if w.endswith(':') and w[:-1].isupper() else norm(w) for w in want]; kk = [w for w in kk if w]
    i = pos
    def at(j): return [t[0] if t[0].endswith(':') and t[0][:-1].replace(' ', '').isupper() else norm(t[0]) for t in toks[j:j + len(kk)]]
    while i < len(toks) and at(i) != kk: i += 1
    if i >= len(toks): errs.append(f'не найдено: {start!r} (глава {cur})'); continue
    if toks[i][1] != cur: errs.append(f'{start!r}: глава в сценарии {toks[i][1]}, в списке {cur}')
    shots.append(dict(ch=cur, pos=i, loc=loc, fr=fr, ev=ev, cam=cam, dur=dur)); pos = i + 1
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
        for alt in ({'средний': ['крупно', 'общий'], 'крупно': ['средний', 'сверхкрупно'], 'общий': ['средний', 'крупно'], 'вставка': ['сверхкрупно', 'крупно']}.get(key(shots[k]), ['средний'])):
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

LOCS = """| id | Фон в аниматике (заглушка) | Палитра | Главы | Что сюда сведено |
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
или `L001/scenes/dc_inspection`), 3D-conveyor — конвейер чипов (`production/L001/scenes/conveyor`). В аниматике — заглушки."""

def write():
    rows = {}; n = 0
    for s in shots:
        n += 1
        text = '— (без голоса, музыка)' if s['pos'] is None else head(chunk(s))
        fr = re.sub(r' вип-пан → [A-Z][A-Z0-9 ]*$', ' (вип-пан)', s['fr'])
        rows.setdefault(s['ch'], []).append(f"| {n} | 0:00.0 | {text} | {s['loc']} | {fr} | {s['dur'] or 0:.1f} | {s['ev']} | {camera(s)} |")
    out = ['---', 'type: video', 'status: production', 'tags: [l003, shotlist, animatic, stickman-noir]', 'created: 2026-11-23', 'updated: 2026-11-23',
           'sources: [2026-11-23-l003-factcheck.md, 2026-11-23-paperbillions-nvidia-without-jensen]', '---', '',
           '# L003 — раскадровка (шотлист) всего ролика', '',
           'Собрано 2026-11-23 по `script.md` (текст дословно — через `narration.txt`, здесь только картинка), финальному голосу Fish',
           '(`out/lines_fish.json`, 10:40, **шкала заморожена**: тишина не вставляется, титры глав стоят в паузах 1.0 с), правилам',
           '[[stickman-noir]] (разд. 4–7), [[staging-and-camera]] и грамматике камеры L001/L002. Основа — план конкурента кадр в кадр',
           '(`competitor/shot_for_shot.md`): номер его плана с той же информацией — «(к#N)» в колонке «событие»; рисунок и ракурс свои.',
           'Генератор — `animatic/make_shotlist.py`; старт и длительность — `animatic/make_timing.mjs` + `make_shotlist.py --sync`.', '',
           '**Правило 3**: Alice Huang нигде не подписана и не показана как шпионка — только атрибуция («US intelligence suspects», NYT;',
           'цитата письма конгрессменов — как цитата письма; слова Трампа «Nobody\'s proven…» — как цитата). Kimberly Powell — по имени,',
           'с атрибуцией NYT и «not confirmed or denied». Реплики реальных людей — драматизация (в описании ролика).', '',
           '## Итоги', '', '(заполняет `make_shotlist.py --sync`)', '',
           '**Обозначения** — как в L001/L002: крупность / шаблон / 3D; в колонке «событие» часть «на «слово» — действие» встаёт ровно на',
           'это слово; текст в «КАПСЕ» — вещь в кадре (табличка, штамп, мел), остаётся до конца плана; «подпись «…»» — подпись места/даты',
           'или имени в нижней трети. Камера: «наезд → стоп → рывок на «слово»», «стоп → вип-пан со смазом на ИМЯ», «панорама/проезд/',
           'отъезд → стоп → рывок», «+ удары ×N» — перекадровка на N ударных словах; «статично (стоп)» — карточки, титры, календарь.', '',
           '## Локации', '', LOCS, '', '## Раскадровка', '']
    for c in sorted(rows):
        out += [f'### Гл. {c}. {CH[c]} — 0:00.0, 0 планов, 0.0 с, 0.0 пл/мин, карточек 0', '',
                '| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера |',
                '|---|---|---|---|---|---|---|---|'] + rows[c] + ['']
    out += ['## Проверка', '', '(заполняет `make_shotlist.py --sync`)', '', '## Sources', '',
            '- `production/L003/script.md`, `production/L003/narration.txt`, `production/L003/out/lines_fish.json`',
            '- `production/L003/competitor/shot_for_shot.md`, `structure.md`, `dynamics.md`',
            '- `raw/research/2026-11-23-l003-factcheck.md`', '']
    open(os.path.join(L, 'shotlist.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(out))
    print(n, 'планов;', sum(1 for s in shots if s['pos'] is None), 'без голоса')

def sync():
    """старт/длительность из timing.json, шапки глав, итоги и проверка (аналог shotlist_tool.mjs sync L002)"""
    T = json.load(open(os.path.join(D, 'timing.json'), encoding='utf-8')); sh = T['shots']; by = {s['n']: s for s in sh}
    fmt = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
    md = open(os.path.join(L, 'shotlist.md'), encoding='utf-8').read().split('\n'); out = []
    ROW = re.compile(r'^\| (\d+) \| ([\d:.]+) \| (.*?) \| (\S+) \| (.*?) \| ([\d.]+) \| (.*?) \| (.*?) \|$')
    for ln in md:
        m = ROW.match(ln)
        if m: s = by[int(m[1])]; ln = f"| {m[1]} | {fmt(s['start'])} | {m[3]} | {m[4]} | {m[5]} | {s['dur']:.1f} | {m[7]} | {m[8]} |"
        h = re.match(r'^### Гл\. (\d+)\. (.+?) —', ln)
        if h:
            a = [s for s in sh if s['ch'] == int(h[1])]; d = a[-1]['end'] - a[0]['start']
            ln = f"### Гл. {h[1]}. {h[2]} — {fmt(a[0]['start'])}, {len(a)} планов, {d:.1f} с, {len(a) / d * 60:.1f} пл/мин, карточек {sum(1 for x in a if x['loc'] == 'T-card')}"
        out.append(ln)
    total = T['total']; import collections
    tpl = collections.Counter(s['loc'] for s in sh if s['loc'].startswith('T-'))
    whip = sum(1 for s in sh if 'вип-пан' in s['camera']); static = sum(1 for s in sh if s['camera'].startswith('статично'))
    snap = sum(1 for s in sh if 'snap' in s or s.get('whip')); evs = sum(len(s.get('ev', [])) for s in sh); bts = sum(len(s.get('beats', [])) for s in sh)
    durs = sorted(s['dur'] for s in sh); med = durs[len(durs) // 2]
    first30 = sum(1 for s in sh if s['start'] < 30)
    ka = sum(1 for s in sh if '(к#' in s['event'])
    summ = [f"| | Значение |", '|---|---|',
            f"| Планов | **{len(sh)}** |", f"| Длина | **{fmt(total)}** ({total:.1f} с): голос Fish {T['voiceDuration']:.1f} с (шкала заморожена) + хвост |",
            f"| Склеек в минуту | **{(len(sh) - 1) / total * 60:.1f}** (цель ≥ 19; конкурент 17.1) |",
            f"| Средний план / медиана | **{total / len(sh):.2f} с** / {med:.2f} с (цель ≤ 3.3 с) |",
            f"| Планов > 8 с | {sum(1 for x in durs if x > 8)} · < 1 с: {sum(1 for x in durs if x < 1)} |",
            f"| Первые 30 с | {first30} планов ({first30 * 2} склеек/мин; цель ≥ 28) |",
            f"| Шаблоны | " + ', '.join(f'{k} {v}' for k, v in sorted(tpl.items(), key=lambda x: -x[1])) + ' |',
            f"| 3D | {sum(1 for s in sh if s['loc'].startswith('3D'))} |", f"| Локаций (плейтов) | {len({s['loc'] for s in sh if s['loc'].startswith('L')})} |",
            f"| Камера | рывков/вип-панов в {snap} планах ({snap / len(sh) * 100:.0f} %), вип-панов {whip}, статично {static} ({static / len(sh) * 100:.0f} %); ударов по словам {bts} |",
            f"| Событий на слове | {evs} ({evs / total * 60:.1f}/мин) + удары {bts} ({(evs + bts) / total * 60:.1f}/мин вместе) |",
            f"| Планов кадр-в-кадр с конкурентом (к#) | {ka} из {len(sh)} |"]
    chrows = ['| Глава | Старт | Планов | с | пл/мин | карточек |', '|---|---|---|---|---|---|']
    for c in sorted({s['ch'] for s in sh}):
        a = [s for s in sh if s['ch'] == c]; d = a[-1]['end'] - a[0]['start']
        chrows.append(f"| {c}. {a[0]['chTitle']} | {fmt(a[0]['start'])} | {len(a)} | {d:.1f} | {len(a) / d * 60:.1f} | {sum(1 for x in a if x['loc'] == 'T-card')} |")
    # проверка: каждое «на «слово»» нашлось в своём плане; длинные планы
    miss = []
    for s in sh:
        parts = s['event'].split(';'); got = {e['p'] for e in s.get('ev', [])}
        for i, x in enumerate(re.split(r';\s*', s['event'])):
            if re.search(r'(?:^|\s)на «', x) and i not in got: miss.append(f"#{s['n']} часть {i + 1}: {x.strip()[:60]}")
    chk = [f"- Слово события не нашлось в своём плане (встаёт в свободный слот): {len(miss)}" + (''.join(f'\n  - {m}' for m in miss[:40]))]
    chk.append(f"- Планов > 8 с: {', '.join('#%d %.1f' % (s['n'], s['dur']) for s in sh if s['dur'] > 8) or 'нет'}")
    chk.append(f"- Планов < 0.8 с: {', '.join('#%d %.2f' % (s['n'], s['dur']) for s in sh if s['dur'] < .8) or 'нет'}")
    txt = '\n'.join(out)
    txt = re.sub(r'## Итоги\n\n.*?\n\n\*\*Обозначения', '## Итоги\n\n' + '\n'.join(summ) + '\n\n' + '\n'.join(chrows) + '\n\n**Обозначения', txt, flags=re.S)
    txt = re.sub(r'## Проверка\n\n.*?\n\n## Sources', '## Проверка\n\n' + '\n'.join(chk) + '\n\n## Sources', txt, flags=re.S)
    open(os.path.join(L, 'shotlist.md'), 'w', encoding='utf-8', newline='\n').write(txt)
    print('\n'.join(summ)); print('\n'.join(chrows)); print('\n'.join(chk))

if '--sync' in sys.argv: sync()
else: write()
