# -*- coding: utf-8 -*-
"""make_shotlist.py — раскадровка L005 (shotlist.md + animatic/stage.json) из списка планов ниже + narration.txt (= текст script.md, сверен make_narration.py).
  python -X utf8 production/L005/animatic/make_shotlist.py          — пишет shotlist.md (старт/длительность 0) и animatic/stage.json
  python -X utf8 production/L005/animatic/make_shotlist.py --sync   — после make_timing.mjs (+ energy.py): старт, длительность, шапки глав, итоги, проверка
Как L004 (production/L004/animatic/make_shotlist.py): план задаётся началом своего куска текста (первые слова, как в сценарии; '—' — план без голоса),
локацией, крупностью, событием («на «слово» — действие», части через «;»), камерой (иначе — грамматика L001: наезд → стоп → рывок на первое
ударное слово события) и к# — номерами планов конкурента с той же информацией (competitor/shot_for_shot.md; пусто — своё).
НОВОЕ L005:
  · st= — постановка плана на настоящем плейте с настоящими героями (animatic/stage.js): «кадр[;флаги]|герой@точка/лицо+реквизит^вид>L|R, #предмет».
    кадр — базовый кадр плейта (views plates.json) или «a>b» (проезд между кадрами) или «cx,cy,k»; флаги: night, flat;
    герой — рисунок chars_L5 (crowd80:2 — номер массовки), точка — spots/seats разметки (сиденье — сидит, кисти на столешнице);
    лицо — ключ EMO; реквизит — props_L5 (calculator, paperBag, teapot, heldSpoon, rifle, heldBox, heldGavel, cigarette, briefcase, newspaper, heldFolder),
    handset — трубка у уха; ^вид — front|threeQuarter|side|back; >L|>R — куда смотрит; #предмет — вещь крупно (stage.js ITEMS).
    T-split: «split|герой~действие, герой~действие» — герои в окнах.
  · Зоны вне порога динамики: передышка 340.8–380.0, пауза 533.575–538.375, финальный вопрос гл. 14 (с «So — were they greedy…»).
  · Тишина в середине (пауза гл. 10) — план '—' с dur: встаёт сразу после последнего слова, титр следующей главы — за 1.0 с до её голоса.
Шкала голоса ЗАМОРОЖЕНА (out/lines_fish.json, 11:34.7): тишину не вставляем, титры глав — в паузах ≈ 1.0 с перед главами."""
import os, re, sys, json
sys.stdout.reconfigure(encoding='utf-8')
D = os.path.dirname(os.path.abspath(__file__)); L = os.path.dirname(D)
sys.path.insert(0, L)
import make_narration as MN

CH = {0: 'Hook', 1: 'The Father', 2: 'Two Blows', 3: 'Why Silver', 4: 'The Pile', 5: 'The Fever', 6: 'Breather', 7: 'Wall Street in the Corner',
      8: 'Changing the Rules', 9: 'Silver Thursday', 10: 'Pause', 11: 'The Rescue', 12: 'The Fall', 13: 'Today', 14: 'Ending'}
FACES = {'neutral', 'talk', 'stone', 'calm', 'smile', 'happy', 'worried', 'sad', 'surprised', 'annoyed', 'shock', 'nervous', 'smug',
         'question', 'jawDrop', 'delight'}   # = FACE_KEYS film/tools/charsheet.mjs
WHO = {'bunker': 'BUNKER', 'bunker61': 'BUNKER', 'herbert': 'HERBERT', 'hl30': 'H. L. HUNT', 'hl60': 'H. L. HUNT', 'joiner': 'JOINER', 'lawyer5': 'LAWYER',
       'gaddafi69': 'GADDAFI (mute)', 'nixon71': 'NIXON (TV, mute)', 'wife71': 'WIFE', 'husband71': 'HUSBAND', 'broker80': 'BROKER', 'clerk80': 'CLERK',
       'sheikh': 'SHEIKH', 'sheikh2': 'SHEIKH 2 (mute)', 'mexOfficial': 'MEXICO OFFICIAL', 'grandma80': 'GRANDMA', 'grandson80': 'GRANDSON', 'trader80': 'TRADER',
       'aide80': 'AIDE', 'brimmer': 'BRIMMER (mute)', 'referee': 'REFEREE', 'volcker': 'VOLCKER (mute)', 'volckerPj': 'VOLCKER (mute)', 'bacheBoss': 'BACHE BOSS (mute)',
       'banker': 'BANKER', 'auctioneer': 'AUCTIONEER', 'cowboy': 'COWBOYS', 'worker5': 'WORKERS', 'crowd80': 'FLOOR', 'queue80': 'QUEUE', 'congress80': 'CONGRESS',
       'juror88': 'JURY', 'judge': 'JUDGE', 'moneyman': 'MONEYMAN'}
ACTS = {'run', 'walk', 'exit', 'enter', 'raise', 'lift', 'slam', 'point', 'shrug', 'guard', 'give', 'hammer', 'sign', 'shout', 'nod', 'jump', 'stand', 'slump', 'lookup', 'phone', 'back', 'fwd'}
# FIX_1: глагол события -> действие героя (ключевая поза на слове события); порядок важен
VERB = [(r'бег|мечется|бежит', 'run'), (r'уход|к выходу|выносят|выходит', 'exit'), (r'входит|вклинивается|шагает в', 'enter'), (r'встаёт|встают|вскакивает', 'stand'),
        (r'оседает|опускаются в кресла|выдыхают', 'slump'), (r'подписыва|ставит .*галочку|ставит подпись', 'sign'), (r'молоток бьёт|бьёт молотком', 'hammer'),
        (r'кричит', 'shout'), (r'кивает на|тычет|кивнул на|показывает', 'point'), (r'кивает|кивают', 'nod'), (r'пожима|разводит|разводят', 'shrug'),
        (r'хлопает|стучит|бьёт ладонью|захлопывает|сгребает|похлопывает|бьёт по столу', 'slam'),
        (r'протягивает|пододвигает|разливает|ставит печать|кладёт|грозит пальцем', 'give'),
        (r'поднимает глаза|поднимает голову|задирает голову|оборачиваются', 'lookup'), (r'снимает трубку|хватают трубки|набирает номер', 'phone'),
        (r'поднимают бокал|поднимает (?!бров|глаз|голов)|подбрасывает|достаёт|снимает очки|свистит|прижимает|крутит на пальце|потирает', 'raise'), (r'отступает', 'back'), (r'теснит', 'fwd'),
        (r'закрывается', 'guard'), (r'подпрыгивает', 'jump')]
WHO_RU = [(r'Банкер', ('bunker', 'bunker61')), (r'Херберт', ('herbert',)), (r'Хант(?!ы)', ('hl30', 'hl60')), (r'Джойнер', ('joiner',)), (r'юрист', ('lawyer5',)),
          (r'Каддафи', ('gaddafi69',)), (r'жена', ('wife71',)), (r'муж', ('husband71',)), (r'брокеры|толпа', ('crowd80', 'broker80')), (r'брокер', ('broker80',)),
          (r'клерк', ('clerk80',)), (r'шейх', ('sheikh', 'sheikh2')), (r'чиновник', ('mexOfficial',)), (r'бабушк', ('grandma80',)), (r'внук', ('grandson80',)),
          (r'трейдер|соперник', ('trader80',)), (r'помощник', ('aide80',)), (r'Бриммер', ('brimmer',)), (r'рефери', ('referee',)), (r'Волкер', ('volcker', 'volckerPj')),
          (r'глава Bache', ('bacheBoss',)), (r'банкиры', ('banker', 'congress80', 'juror88')), (r'банкир', ('banker',)), (r'аукционист', ('auctioneer',)),
          (r'ковбо', ('cowboy',)), (r'рабоч', ('worker5',)), (r'ведущий', ('moneyman',)), (r'присяжные', ('juror88',)), (r'судья', ('judge',)), (r'конгрессмен', ('congress80',)),
          (r'оба|все|члены|совет', ('*',))]
def infer_acts(stp, ev):
    """действие — тому, кто назван в части события первым (до глагола или после); «оба/все/члены» — всем; без названного героя — ничего"""
    if not stp or not stp.get('cast'): return
    for pi, part in enumerate(re.split(r';\s*', ev)):
        part = re.sub(r'«[^»]*»', '«»', part)   # надписи в кавычках — не люди и не глаголы
        act = next((a for rx, a in VERB if re.search(rx, part)), None)
        if not act: continue
        hits = sorted(((m.start(), ws) for rx, ws in WHO_RU for m in [re.search(rx, part)] if m), key=lambda x: x[0])
        if not hits: continue
        ws = hits[0][1]
        for c in stp['cast']:
            if ('*' in ws or c['who'] in ws) and 'act' not in c: c['act'] = act; c['ap'] = pi
PROPS = {'calculator', 'paperBag', 'teapot', 'heldSpoon', 'rifle', 'heldBox', 'heldGavel', 'cigarette', 'briefcase', 'newspaper', 'heldFolder', 'handset'}

S = []  # (start, loc, framing, event, camera|None, silent_dur|None, k, st)
def ch(n): S.append(('CH', n))
def p(start, loc, framing, event, cam=None, dur=None, k=None, st=None): S.append((start, loc, framing, event, cam, dur, k, st))
def BUT(w='But'): return f'резкий наезд → стоп → рывок на «{w}» · BUT-акцент'
OFF = 'hunt_office'
# ───────────────────────── 0. Hook ─────────────────────────
ch(0)
p('What if you tried', '3D-spoon', '3D ложка под лампой', 'пустой стол, одна серебряная ложка в луче; на «buy» лампа вспыхивает', 'наезд → стоп → рывок на «buy»')
p('all the silver in the world?', 'T-map', 'шаблон глобус (серебро)', 'глобус крутится; на «world» по всем материкам вспыхивают серебряные точки «ALL THE SILVER»', k='к#10–11')
p('Not a ring.', '3D-spoon', '3D кольцо под лампой', 'вместо ложки — кольцо; на «ring» по нему бьёт красный крест «✗ RING»')
p('Not a coin.', '3D-spoon', '3D монета под лампой', 'серебряная монета; на «coin» крест «✗ COIN»')
p('All of it.', '3D-spoon', '3D гора слитков', 'на «All» монета разрастается в гору слитков до потолка «ALL OF IT»', 'отъезд → стоп → рывок на «All»')
p('Sounds impossible, right?', 'T-scale', 'шаблон весы (один покупатель / всё серебро)', 'слева «ONE BUYER», справа «ALL THE SILVER»; на «impossible» правая чаша падает до упора')
p('Two brothers from Texas', 'L06-hunt-office', 'общий Банкер и Херберт в офисе', 'Банкер за столом, Херберт с калькулятором; на «brothers» подпись «BUNKER & HERBERT HUNT — BROTHERS FROM TEXAS»; на «tried» Банкер ухмыляется',
  k='к#9', st='wide|bunker@desk/smug, herbert@frontR/calm+calculator')
p('And for a few weeks in 1980,', 'L06-hunt-office', 'общий офис Хантов: календарь на стене', 'листки «JAN 1980 → FEB 1980 → MAR 1980» срываются; на «1980» встаёт последний', st='960,560,1.25|bunker@desk/smug, herbert@frontR/calm+calculator, #tpl:T-year@700,570,140')   # FIX_1: шаблон/карта -> сцена
p('it looked like they were winning.', 'L15-comex-floor', 'вставка табло зала: график серебра (хук: взлёт)', 'линия цены серебра взлетает; на «winning» табличка «$50 · JAN 1980»', k='к#17', st='1050,470,2.6|#tpl:T-chart@1050,470,640')   # FIX_1: шаблон/карта -> сцена
p('March twenty-seventh, 1980.', 'L15-comex-floor', 'общий зал COMEX, проезд', 'тикеты на полу, табло, толпа; на «March» подпись «MARCH 27, 1980»', 'проезд вправо → стоп → рывок на «1980»', k='к#1–2',
  st='travelL>hall|broker80@front/shock, crowd80:0@pitL/worried, crowd80:1@pitC/shock, crowd80:3@pitR/worried, crowd80:2@mid/worried^side')
p('New York.', 'L19-tiffany', 'общий Пятая авеню 1980', 'улица Нью-Йорка, жёлтое такси; на «York» подпись «NEW YORK · 1980»', k='к#1', st='facade>wide|queue80:3@front/calm^back, queue80:1@winL/calm>R')   # FIX_1: шаблон/карта -> сцена
p('The silver trading floor.', 'L15-comex-floor', 'общий зал COMEX, проезд сквозь толпу', 'на «floor» табло «SILVER» загорается янтарным', 'проезд вправо → стоп → рывок на «floor»', k='к#3–4',
  st='hall>travelR|crowd80:1@pitC/worried, crowd80:5@pitR/shock, clerk80@aisle/stone')
p('The price of silver is falling by half.', 'L15-comex-floor', 'вставка табло цен', 'на «falling» табло «SILVER $21.62 ▼»; на «half» цифры перещёлкиваются «$10.80»', st='1050,470,1.7|#board')
p('In one day.', 'T-number', 'шаблон цифра', 'на «day» впечатывается «−50%»; подпись «IN ONE DAY · MARCH 27, 1980»', k='к#326')
p('Phones are ringing.', 'L15-comex-floor', 'крупно брокер у телефонов', 'брокер с трубкой у стойки; на «ringing» трубки подпрыгивают', k='к#5', st='420,700,1.8|broker80@boothL/shock+handset')
p('Brokers are running.', 'L15-comex-floor', 'общий брокеры бегут', 'на «running» бумаги взлетают над ямой', k='к#3', st='hall|broker80@aisle/shock>L~run, crowd80:2@mid/worried>L~run, crowd80:5@far/shock>R~run, crowd80:0@pitL/shock, #papers')
p('And the two richest buyers in the room…', 'L06-hunt-office', 'средний братья за столом ночью', 'ночь, на столе гора бумаг; на «richest» подпись «THE HUNT BROTHERS»', k='к#6',
  st='two;night|bunker@desk/stone, herbert@frontL/worried+calculator')
p('just ran out of cash.', 'L06-hunt-office', 'вставка пустой бумажник на столе', 'на «cash» из бумажника выпадает моль; штамп «NO CASH»', st='phones;night|#wallet')
p('By some accounts, they were losing', 'L15-comex-floor', 'крупно брокер кричит', 'на «losing» табло мигает красным; подпись «BY SOME ACCOUNTS»', k='к#7', st='1060,600,2.0|broker80@front/shock, clerk80@aisle/stone')
p('about a million dollars a minute.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$1,000,000» на «million»; подпись «PER MINUTE · BY SOME ACCOUNTS»', k='к#8')
p('BROKER: Where are the Hunts?', 'L15-comex-floor', 'средний брокер и клерк у стойки', 'брокер мечется (лицо: shock), клерк невозмутим', st='1080,600,1.5|broker80@front/shock>R~fwd, clerk80@aisle/stone>L')
p('CLERK: Broke.', 'L15-comex-floor', 'крупно клерк и брокер', 'на «Broke» клерк поправляет очки (лицо: stone)', st='1150,540,1.85|broker80@front/surprised>R, clerk80@aisle/stone>L')
p('BROKER: They own a mountain of silver!', 'L15-comex-floor', 'средний брокер машет на табло', 'на «mountain» брокер разводит руки (лицо: shock)', st='1010,580,1.75|broker80@front/shock>R, clerk80@aisle/calm>L')
p("CLERK: That's the problem.", 'L15-comex-floor', 'крупно клерк, брокер в кадре', 'на «problem» клерк ставит печать (лицо: smug)', st='1120,540,1.9|broker80@front/worried>R, clerk80@aisle/smug>L')
p('In the next eleven minutes,', 'T-title', 'шаблон название ролика', 'засвет в белое → название «They Bought All the Silver»; на «minutes» таймер «11:00»')
p('why a family of oil billionaires', 'L01-texas30', 'общий вышки на закате', 'номер «1/5»; на «oil» из вышки бьёт нефть', k='к#21–22', st='wide>1000,640,1.8|hl30@road/smug')
p('stopped trusting money,', 'L03-hl-office', 'средний Х. Л. Хант за столом', 'на «trusting» на купюру падает штамп «NO TRUST»', k='к#39', st='desk|hl60@desk/annoyed, #cash@.5,.64,.42')
p('how they piled up about two hundred million ounces of silver,', 'L07-vault', 'общий хранилище, проезд', 'номер «2/5»; на «million» ярлык «≈ 200,000,000 OZ»', 'проезд → стоп → рывок на «million»', k='к#10–11, 169–171',
  st='aisle>960,560,1.8|herbert@rackL/calm+calculator')
p('why grandmas across America melted their spoons,', 'L12-smelter', 'общий бабушка у тигля', 'номер «3/5»; на «spoons» ложка летит в тигель', k='к#188, 192–196', st='wide|grandma80@frontL/annoyed~raise, worker5:0@frontR/calm, #spoon~toss@.3,.52,.35')
p('how the exchange changed the rules', 'L16-comex-board', 'общий совет COMEX за столом', 'номер «4/5»; на «rules» по столу бьёт штамп «NEW RULES»', k='к#278–279',
  st='table|brimmer@head/stone, congress80:0@b2/annoyed, banker@b3/stone, trader80@b4/worried')
p('in the middle of the game,', 'L17-ring', 'общий ринг', 'на «game» рефери встаёт между боксёрами', k='к#284–285', st='ring|bunker@refL/annoyed>R, referee@center/smug, trader80@refR/worried>L')
p('and why the people they fought ended up saving them.', 'L20-boca', 'общий банкиры за столом', 'номер «5/5»; на «saving» банкир протягивает Банкеру чек «$1.1 BILLION»', k='к#336',
  st='table|banker@b3/smile~give, bunker@b4/surprised, congress80:1@b5/stone, #check~up@.45,.66,.5')
p('But first —', 'L01-texas30', 'общий вышки, пыльная дорога', 'на «family» из пыли проступает фигура в шляпе', BUT('But'), k='к#20–21', st='derricks>1050,640,2.0|hl30@road/calm')

# ───────────────────────── 1. The Father ─────────────────────────
ch(1)
p('East Texas.', 'T-title', 'шаблон титр', 'засвет в белое → титр «1. THE FATHER»; под титром листок «EAST TEXAS · 1930»')
p('1930.', '3D-derricks', '3D пролёт над вышками', 'пыль и закат; на «1930» подпись «EAST TEXAS · 1930»; на «Dust» по кадру несёт пыль', 'пролёт → стоп → рывок на «heat»', k='к#24–26')
p('and a hole in the ground', 'L01-texas30', 'крупно вышка: фонтан нефти', 'на «spitting» из скважины бьёт фонтан нефти', 'наезд → стоп → рывок на «spitting»', st='derricks|#gusher@.27,.62,.9', k='к#25–26')
p('A gambler named H. L. Hunt buys it.', 'L01-texas30', 'средний Х. Л. Хант у дороги', 'на «Hunt» подпись «H. L. HUNT — GAMBLER, 1930»; на «buys» хлопает по карману с картами', k='к#23', st='panR>1050,700,2.0|hl30@road/smug, joiner@shack/calm')
p('The legend says', 'L02-joiner-shack', 'вставка карты на столе', 'на «poker» на карту аренд падают карты и фишки; табличка «LEGEND»', k='к#27', st='map|#cards')
p('The truth is less fun:', 'L02-joiner-shack', 'общий Хант и Джойнер за столом', 'на «truth» Хант сгребает карты со стола (лицо: annoyed)', st='960,560,1.2|hl30@chairL/annoyed, joiner@chairR/calm')
p('a little cash up front', 'L02-joiner-shack', 'вставка пачка купюр на карте', 'на «cash» на карту ложится тонкая пачка «$»', st='table|#cash')
p('and a promise to pay the rest out of the oil.', 'L02-joiner-shack', 'вставка расписка на столе', 'лист «I.O.U.»; на «promise» маркер подсвечивает «THE REST — PAID FROM THE OIL»', st='960,600,1.4|hl30@chairL/smug, joiner@chairR/question, #tpl:T-doc@1000,690,300!front')   # FIX_1: шаблон/карта -> сцена
p('JOINER: Cash?', 'L02-joiner-shack', 'средний Джойнер и Хант', 'Джойнер поднимает бровь (лицо: question)', st='two|hl30@chairL/smug, joiner@chairR/question')
p('HUNT: Some.', 'L02-joiner-shack', 'крупно Хант, Джойнер в кадре', 'на «oil» Хант кивает на окно с вышкой (лицо: smug)', st='900,560,1.55|hl30@chairL/smug, joiner@chairR/stone')
p('JOINER: What oil?', 'L02-joiner-shack', 'крупно Джойнер, Хант в кадре', 'Джойнер щурится (лицо: annoyed)', st='1060,560,1.55|hl30@chairL/calm, joiner@chairR/annoyed')
p('HUNT: Exactly.', 'L02-joiner-shack', 'средний Хант стучит по карте', 'на «Exactly» Хант стучит пальцем по карте аренд (лицо: smug)', st='table|hl30@chairL/smug, joiner@chairR/surprised')
p('That hole sat on one of the biggest oil fields', 'T-map', 'шаблон карта Техас', 'на «biggest» пятно месторождения разрастается «EAST TEXAS OIL FIELD»', k='к#24')
p('By 1957, Fortune ranked him', 'L03-hl-office', 'средний Хант с журналом Fortune', "обложка «FORTUNE · 1957»; на «ranked» маркер подсвечивает «AMERICA'S RICHEST»", k='к#27–29', st='desk|hl60@desk/smug, #tpl:T-doc@1180,600,280!front')   # FIX_1: шаблон/карта -> сцена
p('among the eight richest people in the country.', 'T-number', 'шаблон цифра', 'на «eight» впечатывается «TOP 8»; подпись «FORTUNE 1957 · RICHEST AMERICANS»', k='к#29')
p('And he lived like it was still 1930.', 'L03-hl-office', 'общий кабинет 60-х', 'Хант за простым столом; на «1930» подпись «DALLAS · 1960s»', k='к#30', st='wide|hl60@desk/calm')
p('He reportedly carried his lunch', 'L03-hl-office', 'средний Хант с бумажным пакетом', 'на «bag» Хант поднимает пакет «LUNCH»; подпись «ESQUIRE · 1967»', st='two|hl60@frontL/smile+paperBag>R')
p('Fifteen children.', 'T-number', 'шаблон цифра', 'на «Fifteen» впечатывается «15 CHILDREN»')
p('Three wives.', 'T-number', 'шаблон цифра (второй пункт списка)', 'на «Three» впечатывается «3 WIVES»')
p("Let's just say — it's complicated.", 'L03-hl-office', 'крупно Хант пожимает плечами', 'на «complicated» Хант разводит руками (лицо: worried)', st='desk|hl60@desk/worried')
p("But his real inheritance wasn't oil.", 'L03-hl-office', 'вставка папка на столе', 'на «inheritance» на стол ложится папка «LAST WILL»; на «oil» слово «OIL» перечёркнуто', k='к#30', st='940,560,1.5|hl60@desk/stone, #folder@.5,.74,.75')
p('It was an idea: banks can fail,', 'L03-hl-office', 'средний Хант у карты', 'на «banks» мелом на карте «BANKS CAN FAIL»', k='к#33–34', st='two|hl60@frontR/stone>L')
p("governments can't be trusted,", 'T-number', 'шаблон цифра', 'на «trusted» впечатывается «GOVERNMENT ≠ TRUST»', k='к#35–38')
p('and paper money is just a promise.', 'L03-hl-office', 'средний Хант с купюрой', 'лист «FEDERAL RESERVE NOTE · ONE DOLLAR»; на «promise» маркер подсвечивает «JUST A PROMISE»', k='к#39', st='two|hl60@frontR/stone>L~point, #tpl:T-doc@700,560,300!front')   # FIX_1: шаблон/карта -> сцена
p('Two of his sons took that idea very seriously.', 'L06-hunt-office', 'общий Банкер и Херберт', 'на «sons» подпись «THE HUNT BROTHERS · DALLAS»', k='к#45', st='wide|bunker@desk/stone, herbert@frontL/calm+calculator')
p('Bunker — big, stubborn,', 'L06-hunt-office', 'средний Банкер за столом', 'на «Bunker» подпись «NELSON BUNKER HUNT — BIG, STUBBORN»', k='к#40–41', st='desk|bunker@desk/stone')
p('crazy about racehorses.', 'L06-hunt-office', 'вставка картина с лошадью', 'на «racehorses» статуэтка лошади блестит, ярлык «♥ RACEHORSES»', st='horse|')
p('Herbert — quiet, careful,', 'L06-hunt-office', 'средний Херберт с калькулятором', 'на «Herbert» подпись «WILLIAM HERBERT HUNT — QUIET, CAREFUL»', k='к#42–43', st='960,620,1.3|herbert@frontL/calm+calculator>R, bunker@desk/calm')
p('the one with the numbers.', 'L06-hunt-office', 'вставка калькулятор Херберта', 'на «numbers» на табло калькулятора бегут цифры «$$$,$$$»', st='phones|#calc')
p('And in the early seventies,', 'L06-hunt-office', 'общий братья в офисе: календарь на стене', 'листки «1970 → 1971 → 1973» срываются; на «seventies» встаёт последний', st='wide|bunker@desk/calm, herbert@frontL/calm+calculator, #tpl:T-year@700,570,140')   # FIX_1: шаблон/карта -> сцена
p('the world gave them two reasons', 'L06-hunt-office', 'общий братья у окна', 'на «two» на стекле проступает «2 REASONS»', BUT('two'), k='к#47', st='two|bunker@frontR/worried>L, herbert@frontL/worried>R')

# ───────────────────────── 2. Two Blows ─────────────────────────
ch(2)
p('Reason one: Libya.', 'T-title', 'шаблон титр', 'засвет в белое → титр «2. TWO BLOWS»; под титром листок «REASON 1: LIBYA»', k='к#49–51')
p('1961.', 'T-map', 'шаблон глобус Техас → Ливия', 'на «1961» пунктир Техас → Ливия, булавка «LIBYA · 1961»', k='к#51')
p('Bunker and the oil company BP', 'L04-libya61', 'общий пустыня, лагерь', 'на «Bunker» подпись «BUNKER HUNT — LIBYA, 1961»; на «BP» к лагерю подъезжает грузовик', 'панорама вправо → стоп → рывок на «BP»', k='к#52',
  st='panL>560,640,2.0|bunker61@camp/smile')
p('strike oil in the Libyan desert.', 'L04-libya61', 'вставка вышка', 'на «strike» из вышки бьёт фонтан нефти', k='к#53–54', st='rig|#gusher@.5,.16,1')
p('Not a little oil.', 'L04-libya61', 'крупно Банкер в шляпе', 'Банкер задирает голову (лицо: surprised)', st='camp|bunker61@camp/surprised')
p('The biggest field in Africa at the time.', 'T-map', 'шаблон глобус Африка', 'на «Africa» булавка «SARIR — BIGGEST FIELD IN AFRICA»', k='к#54–56')
p('By some estimates,', 'T-doc', 'шаблон купюры (серия)', 'лист «FEDERAL RESERVE NOTE»; на «estimates» штамп «BY SOME ESTIMATES»', k='к#57–70')
p('it made him one of the richest men alive.', 'L04-libya61', 'средний Банкер у вышки', 'на «richest» табличка «ONE OF THE RICHEST MEN ALIVE» (лицо: smug)', k='к#71–72', st='wide>560,640,2.0|bunker61@camp/smug')
p('Then a young colonel named Gaddafi', 'L04-libya61', 'общий к лагерю едут грузовики', 'на «Gaddafi» подпись «MUAMMAR GADDAFI — 1969»', 'панорама влево → стоп → рывок на «Gaddafi»', k='к#73–75', st='panR>820,660,1.9|gaddafi69@trucks/stone')
p('takes power.', 'L04-libya61', 'крупно Каддафи', 'на «power» вспыхивает «1969» (лицо: stone)', k='к#75–76', st='820,600,2.6|gaddafi69@trucks/stone^front')
p('June eleventh, 1973.', 'T-number', 'шаблон цифра', 'на «June» впечатывается «JUNE 11, 1973»; подпись «LIBYA NATIONALIZES»', k='к#77–79')
p("Libya takes Bunker's share.", 'L04-libya61', 'общий вышка, лагерь пустеет', 'на «takes» на вышку падает штамп «NATIONALIZED»', k='к#79', st='rig|gaddafi69@rig/smug')
p('RADIO: As of today — the field belongs to Libya.', 'L06-hunt-office', 'вставка радиоприёмник на столе', 'на «Libya» шкала радио загорается; табличка «RADIO · JUNE 11, 1973»', k='к#81', st='phones|#radio')
p('BUNKER: Can they do that?', 'L06-hunt-office', 'средний Банкер и юрист', 'Банкер вскакивает (лицо: shock)', k='к#82', st='two|bunker@frontL/shock>R, lawyer5@frontR/stone>L')
p('LAWYER: They just did.', 'L06-hunt-office', 'крупно юрист, Банкер в кадре', 'на «did» юрист закрывает портфель (лицо: stone)', st='980,640,1.45|bunker@frontL/sad>R, lawyer5@frontR/stone+briefcase>L')
p('Reason two came from home.', 'L05-living71', 'общий гостиная 1971', 'семья за ужином; на «home» ламповый телевизор включается', k='к#83',
  st='wide|wife71@chairL/calm, husband71@chairC/stone+newspaper, #tv:nixon71')
p('August 1971.', 'L05-living71', 'общий гостиная: календарь на стене', 'на «August» на гвоздь падает листок «AUG 15, 1971»', k='к#83', st='table|wife71@chairL/calm, husband71@chairC/stone+newspaper, #tv:nixon71, #tpl:T-year@420,250,150')   # FIX_1: шаблон/карта -> сцена
p('President Nixon goes on TV:', 'L05-living71', 'вставка ТВ — Никсон', 'на «Nixon» подпись «RICHARD NIXON — AUG 15, 1971»', 'медленный наезд', k='к#84', st='tv|#tv:nixon71')
p("from now on, dollars can't be swapped for gold.", 'T-split', 'шаблон сплит доллар / золото', 'окно «$1» на «dollars»; окно «GOLD ✗» на «gold»', k='к#87–88')
p('Most families watching that night', 'L05-living71', 'общий семья у ТВ', 'на «night» за окном зажигаются окна соседей', k='к#85', st='table|wife71@chairL/calm, husband71@chairC/stone, #tv:nixon71')
p('just shrugged.', 'L05-living71', 'средний муж пожимает плечами', 'на «shrugged» муж пожимает плечами (лицо: calm)', st='two|wife71@chairL/calm, husband71@chairC/calm+newspaper')
p('WIFE: Does that change anything?', 'L05-living71', 'средний жена и муж', 'жена кивает на ТВ (лицо: question)', st='840,520,1.5|wife71@chairL/question>R, husband71@chairC/stone')
p('HUSBAND: Pass the potatoes.', 'L05-living71', 'крупно муж, жена в кадре', 'на «potatoes» жена пододвигает миску картошки (лицо: stone)', st='900,570,1.6|wife71@chairL/annoyed>R~give, husband71@chairC/stone>L')
p("The Hunts didn't shrug.", 'L06-hunt-office', 'общий братья ночью', 'на «shrug» Банкер встаёт из-за стола (лицо: annoyed)', st='wide;night|bunker@desk/annoyed, herbert@frontR/worried')
p('In their eyes, the dollar was now backed by…', 'L06-hunt-office', 'средний Херберт с купюрой ночью', 'лист «ONE DOLLAR»; на «dollar» маркер подсвечивает «BACKED BY GOLD»; на «backed» строка вычёркивается «GOLD»', k='к#88', st='desk;night|herbert@desk/worried, #tpl:T-doc@1160,600,280!front')   # FIX_1: шаблон/карта -> сцена
p('trust.', 'T-number', 'шаблон цифра', 'на «trust» впечатывается «TRUST»', k='к#88')
p('One government had taken their oil.', 'L04-libya61', 'общий вышка за шлагбаумом', 'на «oil» на шлагбаум падает штамп «TAKEN»', k='к#90–91', st='panR>1270,560,1.8|gaddafi69@rig/stone')
p('The other could print money whenever it wanted.', 'L05-living71', 'вставка ТВ: график денег в обращении', 'на «print» столбик «$ PRINTED» растёт рывками', k='к#92', st='tv|#tpl:T-chart@tv')   # FIX_1: шаблон/карта -> сцена
p('So they needed something nobody could take away.', 'L06-hunt-office', 'средний Банкер у окна', 'на «nobody» Банкер сжимает кулак (лицо: stone)', k='к#94–96', st='two|bunker@frontR/stone>L, herbert@frontL/calm')
p('Something you could hold.', 'L06-hunt-office', 'вставка слиток в руке', 'на «hold» на ладонь ложится серебряный слиток, блик', BUT('hold'), k='к#97–99', st='phones|#bars')

# ───────────────────────── 3. Why Silver ─────────────────────────
ch(3)
p('Gold was the obvious choice.', 'T-title', 'шаблон титр', 'засвет в белое → титр «3. WHY SILVER»; под титром листок «GOLD?»', k='к#101')
p("Except Americans weren't allowed to own gold bars.", 'L06-hunt-office', 'средний Херберт читает закон', 'лист «PRIVATE GOLD — U.S. LAW»; на «allowed» штамп «NOT ALLOWED»', k='к#102–105', st='960,620,1.3|herbert@frontL/stone>R, bunker@desk/calm, #tpl:T-doc@700,620,280!front')   # FIX_1: шаблон/карта -> сцена
p('Not until the end of 1974.', 'L06-hunt-office', 'общий офис: календарь на стене', 'на «1974» на гвоздь падает листок «DEC 31, 1974»', st='wide|bunker@desk/calm, #tpl:T-year@700,570,140')   # FIX_1: шаблон/карта -> сцена
p("So the brothers looked at gold's little brother.", 'L06-hunt-office', 'общий братья у стола', 'на столе золотой и серебряный слиток; на «little» Херберт пододвигает серебряный (лицо: smug)',
  st='two|bunker@frontL/calm>R, herbert@frontR/smug+calculator>L, #bars')
p('Silver.', 'T-number', 'шаблон цифра', 'на «Silver» впечатывается «Ag · SILVER»', k='к#106')
p('Silver was everywhere.', 'L12-smelter', 'вставка серебро на верстаке', 'на «everywhere» по верстаку бегут блики', k='к#107', st='spoons|')
p('Coins,', 'T-object', 'шаблон предмет: монеты', 'на «Coins» на стол сыплются монеты', k='к#108')
p('rings,', 'L19-tiffany', 'вставка витрина ювелира: кольца', 'на «rings» в витрине вспыхивает кольцо', k='к#110', st='winL|#ring@.5,.5,.95')   # FIX_1: шаблон -> сцена
p("grandma's forks.", 'T-object', 'шаблон предмет: вилки', 'на «forks» рядом ложатся серебряные вилки', k='к#111')
p('Even photo film needed silver to work.', 'L13-film-factory', 'вставка рулон плёнки', 'на «film» ярлык «FILM = SILVER»', k='к#113', st='machineL|')
p("But here's the key:", 'T-scale', 'шаблон весы (рынок золота / рынок серебра)', 'слева «GOLD MARKET», справа «SILVER MARKET»; на «tiny» чаша серебра взлетает', k='к#114')
p('One rich enough buyer', 'L06-hunt-office', 'средний Банкер за столом', 'на «buyer» Банкер потирает руки (лицо: smug)', k='к#115', st='desk|bunker@desk/smug')
p('could push the price all by himself.', 'L15-comex-floor', 'вставка табло зала: график серебра (толчок)', 'на «push» линия цены прыгает вверх', k='к#116–117', st='1050,470,2.6|#tpl:T-chart@1050,470,640')   # FIX_1: шаблон/карта -> сцена
p("And the Hunts didn't buy silver like Wall Street does", 'L15-comex-floor', 'общий зал COMEX 70-х', 'на «Wall» над ямой вспыхивает табло «SILVER FUTURES»', 'панорама вправо → стоп → рывок на «Wall»', k='к#119–120',
  st='travelL>travelR|crowd80:1@pitC/smile, crowd80:3@pitR/calm, broker80@front/smile')
p('on paper.', 'L15-comex-floor', 'крупно брокер с контрактом', 'лист «SILVER FUTURES CONTRACT»; на «paper» штамп «PAPER»', k='к#121', st='1000,580,1.6|broker80@front/smile~give, #tpl:T-doc@1240,560,320!front')   # FIX_1: шаблон/карта -> сцена
p('Most traders buy a contract', 'L15-comex-floor', 'средний брокер с бланком', 'на «contract» брокер поднимает бланк «5,000 OZ · LATER»; на «later» бланк трепещет в руке', k='к#121', st='1180,560,1.4|broker80@front/smile, clerk80@aisle/calm')
p('and sell it before the date.', 'L18-bache', 'общий брокеры у столов: календарь на стене', 'листки «MAR → APR → DELIVERY DAY» срываются; на «date» встаёт последний', st='aisle|trader80@aisle/smile+handset, #tpl:T-year@600,330,170')   # FIX_1: шаблон/карта -> сцена
p('The Hunts waited for the date', 'L06-hunt-office', 'общий братья у календаря', 'на «date» на стене листок «DELIVERY DAY» (лицо: calm)', k='к#122–123', st='wide|bunker@desk/calm, herbert@frontR/calm+calculator')
p('and said: "Give us the metal."', 'L06-hunt-office', 'крупно Банкер стучит по столу', 'на «metal» Банкер бьёт ладонью по столу (лицо: smug)', k='к#123–124', st='desk|bunker@desk/smug')
p('BROKER: Nobody takes delivery.', 'L15-comex-floor', 'средний брокер и Херберт', 'брокер смеётся (лицо: smile)', st='1080,600,1.5|broker80@front/smile>R, herbert@aisle/calm>L')
p('HERBERT: We do.', 'L15-comex-floor', 'крупно Херберт, брокер в кадре', 'на «do» Херберт поправляет очки (лицо: smug)', st='1170,540,1.9|broker80@front/jawDrop>R, herbert@aisle/smug+calculator>L')
p('Trucks full of bars.', 'L07-vault', 'общий хранилище, проезд к воротам', 'на «Trucks» ярлык «TRUCKS → VAULTS»; на «Switzerland» на воротах табличка «SWITZERLAND»', 'проезд → стоп → рывок на «Switzerland»', k='к#124–126',
  st='aisle>960,560,1.8|herbert@rackR/calm+calculator')
p('Biographers even tell a story:', 'T-map', 'шаблон глобус США → Швейцария', 'на «story» самолётик летит из Нью-Йорка в Швейцарию; табличка «AS BIOGRAPHERS TELL IT»', k='к#100, 127')
p('three cargo jets,', 'L08-airfield', 'общий самолёты ночью', 'на «three» ярлык «3 JETS»', k='к#127', st='planes|')
p('forty million ounces,', 'L08-airfield', 'вставка поддоны у самолёта', 'на «forty» ярлык «40,000,000 OZ»', st='cargoL|#bars')
p('and a dozen cowboys with rifles.', 'L08-airfield', 'общий ковбои с ружьями', 'на «cowboys» прожектор выхватывает ковбоев', st='wide|cowboy:0@frontL/stone+rifle, cowboy:1@center/stone+rifle, cowboy:2@frontR/stone+rifle')
p('We did the math.', 'L06-hunt-office', 'вставка калькулятор Херберта', 'на «math» на калькуляторе бегут цифры «1,244 T»', st='phones|#calc')   # FIX_1: шаблон/карта -> сцена
p("That's about thirty flights, not three.", 'T-number', 'шаблон цифра', 'на «thirty» впечатывается «≈ 30 FLIGHTS»; подпись «NOT 3 · ≈ 1,244 TONS»')
p('The cowboys?', 'L08-airfield', 'крупно ковбой', 'ковбой опускает ружьё (лицо: question)', st='620,650,3.0|cowboy:1@planeL/question+rifle')
p("We'll allow it.", 'L08-airfield', 'средний ковбои кивают', 'на «allow» ковбои кивают (лицо: smug)', BUT('allow'), st='wide|cowboy:0@frontL/smug+rifle, cowboy:1@center/smug+rifle, cowboy:2@frontR/smug+rifle')

# ───────────────────────── 4. The Pile ─────────────────────────
ch(4)
p('They started around 1973,', 'T-title', 'шаблон титр', 'засвет в белое → титр «4. THE PILE»; под титром листок «1973»', k='к#135–136')
p('when an ounce cost about two dollars.', 'T-number', 'шаблон цифра', 'на «two» впечатывается «$2»; подпись «PER OUNCE · 1973»', k='к#137')
p('By the end of that year', 'L07-vault', 'общий хранилище: счётчик унций над воротами', 'счётчик крутится; цифра досчитывает к «20,000,000» на «twenty»; подпись «OUNCES · END OF 1973»', k='к#138', st='aisle|herbert@rackL/calm+calculator, #tpl:T-number@960,420,380')   # FIX_1: шаблон/карта -> сцена
p('As the story goes, the price soon more than doubled', 'L15-comex-floor', 'вставка табло зала: график серебра ($2 → $7)', 'на «doubled» линия удваивается; табличка «AS THE STORY GOES»', k='к#141–142', st='1050,470,2.6|#tpl:T-chart@1050,470,640')   # FIX_1: шаблон/карта -> сцена
p('to about seven dollars.', 'T-number', 'шаблон цифра', 'на «seven» впечатывается «$7»; подпись «PER OUNCE»', k='к#143')
p('And then Mexico,', 'T-map', 'шаблон карта Мексика', 'на «Mexico» булавка «MEXICO»', k='к#145')
p("one of the world's biggest silver producers,", 'L10-mexico', 'общий кабинет чиновника', 'на «producers» на столе блестит стопка слитков «MEXICO»', k='к#146', st='wide|mexOfficial@desk/stone, #bars')
p('dumped its reserves on the market.', 'L15-comex-floor', 'общий зал, табло падает', 'на «dumped» табло «SILVER ▼»', k='к#147–148', st='hall|crowd80:0@pitL/worried, crowd80:1@pitC/shock, broker80@front/worried, #board')   # FIX_1: шаблон/карта -> сцена
p('The price fell back to about four.', 'L15-comex-floor', 'вставка табло зала: график серебра ($7 → $4)', 'на «four» линия падает; табличка «$4»', k='к#149–150', st='1050,470,2.6|#tpl:T-chart@1050,470,640')   # FIX_1: шаблон/карта -> сцена
p('MEXICO OFFICIAL: Enough.', 'L10-mexico', 'крупно чиновник', 'на «Enough» захлопывает папку (лицо: annoyed)', k='к#151', st='desk|mexOfficial@desk/annoyed+heldFolder')
p('A clear signal.', 'L06-hunt-office', 'средний Херберт читает телеграмму', 'на «signal» в руках телеграмма «ENOUGH» (лицо: worried)', st='960,620,1.3|herbert@frontL/worried+newspaper>R, bunker@desk/calm')
p('Most people would have taken the profit', 'L15-comex-floor', 'общий брокеры уходят', 'на «profit» брокеры прячут бланки в карманы', k='к#152–156', st='hall|crowd80:0@pitL/smile^back, crowd80:2@mid/smile^back, broker80@aisle/smile^back')
p('and walked away.', 'L15-comex-floor', 'средний брокер уходит', 'на «walked» брокер уходит из кадра', k='к#156–157', st='travelR|broker80@aisle/smile^back')
p('The Hunts saw a discount.', 'L06-hunt-office', 'средний Банкер улыбается', 'на «discount» на стену шлёпается ценник «SALE −40%» (лицо: smug)', k='к#158', st='desk|bunker@desk/smug')
p('And doubled down.', 'L07-vault', 'вставка стопка слитков удваивается', 'на «doubled» стопка слитков вырастает вдвое «×2»', k='к#159', st='barsL|#bars~up@.45,.62,.9')
p('Their father died in 1974.', 'L03-hl-office', 'общий пустой кабинет', 'на столе бумажный пакет; на «1974» подпись «H. L. HUNT · 1889–1974»', 'медленный наезд', st='wide|#paperbag@.49,.58,.45')
p('The brothers kept buying.', 'L06-hunt-office', 'общий братья на телефонах', 'на «buying» оба хватают трубки (лицо: smug)', st='wide|bunker@desk/smug+handset, herbert@frontR/calm+handset')
p('Then, in the summer of 1979,', 'L09-hotel79', 'общий номер отеля: календарь на стене', 'на «summer» на гвоздь падает листок «SUMMER 1979»', k='к#167', st='1400,480,1.4|sheikh2@frontR/calm>L, #tpl:T-year@1500,300,150')   # FIX_1: шаблон/карта -> сцена
p('they found partners:', 'L09-hotel79', 'общий номер отеля 1979', 'на «partners» ярлык «PARTNERS · 1979»', k='к#160–161',
  st='wide|sheikh@sofaR/calm^threeQuarter>L, bunker@sofaL/smile^threeQuarter>R, sheikh2@frontR/calm>L')
p('two Saudi sheikhs,', 'L09-hotel79', 'средний шейхи', 'на «Saudi» подпись «SAUDI PARTNERS · 1979»', k='к#161–162', st='1400,600,1.4|sheikh@sofaR/calm^threeQuarter>L, sheikh2@frontR/calm>L')
p('and a new company,', 'L09-hotel79', 'вставка документ на столике', 'лист «INTERNATIONAL METAL INVESTMENT CO.»; на «company» маркер подсвечивает «IMIC · 1979»', k='к#160', st='table|#tpl:T-doc@960,560,360!front')   # FIX_1: шаблон/карта -> сцена
p('reportedly registered in Bermuda.', 'T-map', 'шаблон карта Бермуды', 'на «Bermuda» булавка «BERMUDA · REPORTEDLY»')
p('SHEIKH: How much silver do you want?', 'L09-hotel79', 'средний шейх и Банкер', 'шейх разливает кофе (лицо: calm)', st='1290,560,1.6|sheikh@sofaR/calm^threeQuarter>L, bunker@armchair/smile>R')
p('BUNKER: Yes.', 'L09-hotel79', 'крупно Банкер, шейх в кадре', 'на «Yes» Банкер кивает (лицо: smug)', st='1260,560,1.6|sheikh@sofaR/surprised^threeQuarter>L, bunker@armchair/smug>R')
p('Their main broker, Bache,', 'L18-bache', 'общий офис Bache', 'на «Bache» подпись «BACHE · THE HUNTS\' BROKER»', k='к#312', st='aisle|bacheBoss@phoneR/smile, trader80@aisle/calm+cigarette')
p('lent them more than', 'L18-bache', 'вставка чек на столе Bache', 'на «lent» на стол ложится чек «LOAN → HUNT»', st='phone|bacheBoss@phoneR/smile~give, #loan~up@.6,.7,.8')
p('two hundred thirty million dollars.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$230,000,000» на «million»; подпись «MORE THAN · TIME, 1980»')
p('Now watch the counter.', 'L07-vault', 'вставка счётчик унций над воротами от 20,000,000', 'счётчик «20,000,000» крутится; на «counter» он вздрагивает «OUNCES»', st='aisle|#tpl:T-number@960,420,380')   # FIX_1: шаблон/карта -> сцена
p('July 1979:', 'L07-vault', 'вставка стеллаж: календарь', 'на «July» на гвоздь падает листок «JULY 1979»', st='barsL|#tpl:T-year@420,430,260!front')   # FIX_1: шаблон/карта -> сцена
p('about one hundred twenty-three million ounces.', 'L07-vault', 'общий хранилище: счётчик унций от 20,000,000', 'цифра досчитывает к «123,000,000» на «million»; подпись «OUNCES · SEC 1982»', k='к#169', st='aisle|herbert@rackL/surprised+calculator, #tpl:T-number@960,420,380')   # FIX_1: шаблон/карта -> сцена
p("New Year's Day, 1980:", 'L07-vault', 'вставка стеллаж справа: календарь', 'на «Day» на гвоздь падает листок «JAN 1, 1980»', st='barsR|#tpl:T-year@1500,430,260!front')   # FIX_1: шаблон/карта -> сцена
p('about one hundred ninety-five million.', 'T-number', 'шаблон счётчик унций от 123,000,000', 'цифра досчитывает к «195,000,000» на «million»; подпись «OUNCES · SEC 1982»', k='к#169–170')
p("That's six thousand tons.", 'L07-vault', 'общий гора слитков', 'на «six» ярлык «6,000 TONS»', 'проезд → стоп → рывок на «six»', k='к#170–173', st='aisle>wide|herbert@mid/surprised+calculator')
p('A cube of solid silver', 'T-split', 'шаблон сплит куб / дом', 'окно «SILVER CUBE ≈ 8.3 M» на «cube»; окно «3-STORY HOUSE» на «solid»')
p('as tall as a three-story building.', 'L11-town80', 'общий улица: дом в три этажа', 'на «three» на дом опускается серебряный куб, ярлык «≈ 8.3 M»', st='wide|#cube@.78,.55,1.0')
p('By some estimates,', 'T-doc', 'шаблон иск Minpeco', 'лист «MINPECO v. HUNT»; на «estimates» штамп «BY SOME ESTIMATES»')
p('up to a third', 'T-number', 'шаблон цифра', 'на «third» впечатывается «1/3»; подпись «OF THE SILVER ON THE MARKET»', k='к#170')
p('of the silver on the market.', 'L15-comex-floor', 'вставка табло: треть рынка', 'на «market» табло «HUNTS: 1/3» вспыхивает', BUT('market'), k='к#170–171', st='1050,470,1.7|#board')

# ───────────────────────── 5. The Fever ─────────────────────────
ch(5)
p('And the price?', 'T-title', 'шаблон титр', 'засвет в белое → титр «5. THE FEVER»; под титром листок «1979»', k='к#175')
p('Watch.', 'L15-comex-floor', 'вставка табло зала: график серебра (старт $6)', 'на «Watch» линия вздрагивает у «$6»', k='к#181', st='1050,470,2.6|#tpl:T-chart@1050,470,640')   # FIX_1: шаблон/карта -> сцена
p('January 1979:', 'L18-bache', 'общий Bache: календарь на стене', 'на «January» на гвоздь падает листок «JAN 1979»', k='к#180', st='aisle|trader80@aisle/smile+handset, #tpl:T-year@600,330,170')   # FIX_1: шаблон/карта -> сцена
p('six dollars.', 'L18-bache', 'крупно табло на стене Bache: график серебра ($6)', 'на «six» табличка «$6»', k='к#180', st='1560,310,4.6|#tpl:T-chart@1560,300,360')   # FIX_1: шаблон/карта -> сцена
p('September: eleven.', 'T-number', 'шаблон цифра', 'на «eleven» впечатывается «$11»; подпись «SEPT 1979 · PER OUNCE»', k='к#180')
p("New Year's Eve: thirty-four.", 'L15-comex-floor', 'вставка табло зала: график серебра ($34)', 'на «thirty» линия взлетает, табличка «$34 · DEC 31, 1979»', k='к#181', st='1050,470,2.6|#tpl:T-chart@1050,470,640')   # FIX_1: шаблон/карта -> сцена
p('January eighteenth, 1980:', 'T-year', 'шаблон календарь', 'на «January» листок «JAN 18, 1980»', k='к#181')
p('almost fifty.', 'T-number', 'шаблон цифра', 'на «fifty» впечатывается «≈ $50»; подпись «PER OUNCE · JAN 18, 1980»', k='к#182')
p('Eight times more in one year.', 'L15-comex-floor', 'общий зал у табло: график серебра ($6 → $50, ×8)', 'на «Eight» табличка «×8 IN ONE YEAR»', k='к#183', st='hall|crowd80:0@pitL/delight, crowd80:1@pitC/jawDrop, crowd80:3@pitR/delight, #tpl:T-chart@1050,470,620')   # FIX_1: шаблон/карта -> сцена
p("On paper, the Hunts' pile was worth", 'L07-vault', 'общий гора слитков, Банкер', 'на «paper» Банкер похлопывает стопку (лицо: delight)', 'проезд → стоп → рывок на «paper»', st='aisle>door|bunker@mid/delight')
p('almost ten billion dollars.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$10 BILLION» на «billion»; подпись «ON PAPER · ALMOST»')
p('And America went silver crazy.', 'L11-town80', 'общий очередь к скупке', 'на «crazy» вывеска загорается', k='к#185–187',
  st='queue|queue80:0@q1/calm^side>L, queue80:1@q2/smile^side>L, queue80:2@q3/calm^side>L, queue80:3@q4/happy^side>L, queue80:4@q5/calm^side>L, #sign')
p("Families lined up with grandma's teapots.", 'L11-town80', 'средний бабушка с чайником в очереди', 'на «teapots» бабушка прижимает чайник (лицо: annoyed)', k='к#188–191',
  st='760,640,1.7|grandma80@nearL/annoyed+teapot>R, grandson80@near/smug>L, queue80:0@q1/calm^side>L')
p('People melted old coins:', 'L12-smelter', 'вставка тигель', 'на «melted» в тигле плавятся монеты', k='к#192–195', st='crucible|#coins~melt@.5,.5,.55')
p('a silver quarter from the sixties', 'T-object', 'шаблон предмет: четвертак 1964', 'на «quarter» ярлык «25¢ · 1964»')
p('now held almost nine dollars of metal.', 'T-number', 'шаблон цифра', 'на «nine» впечатывается «≈ $9»; подпись «OF SILVER IN ONE 25¢ COIN»', k='к#191')
p("GRANDMA: That's my wedding silver!", 'L11-town80', 'средний бабушка и внук', 'бабушка тянет чайник к себе (лицо: annoyed)', st='760,660,1.6|grandma80@nearL/annoyed+teapot>R, grandson80@near/smug>L')
p("GRANDSON: That's my new car, Grandma.", 'L11-town80', 'крупно внук, бабушка в кадре', 'на «car» внук крутит на пальце ключи (лицо: smug)', st='800,700,1.8|grandma80@nearL/shock+teapot>R, grandson80@near/smug>L')
p('In one New York suburb,', 'L11-town80', 'общий улица пригорода', 'на «suburb» подпись «WESTCHESTER, N.Y.»', st='wide|queue80:0@q1/calm^side>L, queue80:2@q3/calm^side>L')   # FIX_1: шаблон/карта -> сцена
p('home break-ins for silver shot up.', 'L11-town80', 'средний внук с газетой: столбики (кражи)', 'на «shot» столбик «BREAK-INS ▲» вырастает', st='900,600,1.4|grandson80@near/smug, grandma80@nearL/annoyed+teapot, #tpl:T-chart@1250,420,300')   # FIX_1: шаблон/карта -> сцена
p('Photo film got pricier,', 'L13-film-factory', 'общий цех плёнки', 'на «pricier» на станке ценник «PRICE ▲»', 'проезд → стоп → рывок на «pricier»', k='к#200–203', st='aisle|worker5:0@aisle/worried+heldBox')
p('and film makers took heavy losses.', 'L13-film-factory', 'общий цех: столбики (убытки) на стене', 'на «losses» столбик «LOSSES» уходит вниз красным', k='к#205–206', st='wide|worker5:0@aisle/sad+heldBox, #tpl:T-chart@960,330,420')   # FIX_1: шаблон/карта -> сцена
p('In England, the film maker Ilford', 'T-map', 'шаблон глобус Англия', 'на «Ilford» булавка «ILFORD · ENGLAND»', k='к#200–201')
p('reportedly had to cut jobs.', 'L13-film-factory', 'общий рабочие с коробками', 'на «jobs» рабочие несут коробки к выходу (лицо: sad)', k='к#207',
  st='wide|worker5:0@aisle/sad+heldBox^back, worker5:1@left/worried+heldBox^back')
p('Workers losing their jobs —', 'L13-film-factory', 'средний рабочая с коробкой', 'на «losing» часы на стене бьют конец смены (лицо: sad)', k='к#208', st='aisle|worker5:1@aisle/sad+heldBox^front')
p('because two Texans were buying metal', 'L06-hunt-office', 'общий братья на телефонах', 'на «buying» оба кивают в трубки (лицо: happy)', k='к#209–210', st='wide|bunker@desk/happy+handset, herbert@frontR/smile+handset')
p('on the other side of the ocean.', 'T-map', 'шаблон глобус Англия ↔ Техас', 'на «ocean» пунктир через океан Техас → Англия')
p('And Bunker?', 'L06-hunt-office', 'крупно Банкер', 'Банкер поднимает глаза от бумаг (лицо: calm)', st='desk|bunker@desk/calm')
p('Bunker kept buying.', 'L07-vault', 'общий Банкер в хранилище', 'на «buying» на стеллаж с грохотом встаёт ещё ряд слитков (лицо: smug)', BUT('buying'), st='aisle|bunker@mid/smug')

# ───────────────────────── 6. Breather (зона вне порога динамики) ─────────────────────────
ch(6)
p('MONEYMAN: Okay.', 'L14-moneyman', 'общий ведущий в кабинете', 'тёплая лампа, тишина; на «breath» ведущий выдыхает (лицо: calm)', 'медленный наезд', st='wide|moneyman@host/calm')
p('MONEYMAN: Go to your kitchen.', 'L14-moneyman', 'средний ведущий у ящика', 'на «kitchen» ведущий кивает в сторону (лицо: smile)', 'медленный наезд', st='mid|moneyman@host/smile')
p('MONEYMAN: Open the drawer', 'L14-moneyman', 'вставка ящик со столовым серебром', 'на «drawer» ящик выдвигается; на «spoons» ложки блестят', 'медленный наезд', st='1000,560,1.5|#drawer@.5,.74,1.0')
p('MONEYMAN: You know the one.', 'L14-moneyman', 'крупно ведущий подмигивает', 'на «one» ведущий подмигивает (лицо: smug)', 'медленный наезд', st='cu|moneyman@host/smug')
p('MONEYMAN: Got an old silver dollar', 'L14-moneyman', 'средний ведущий с серебряным долларом', 'на «dollar» монета встаёт на ребро и крутится', st='mid|moneyman@host/smile~raise, #dollar~up@.64,.56,.75')   # FIX_1: шаблон/карта -> сцена
p('MONEYMAN: In January 1980,', 'L14-moneyman', 'средний ведущий с монетой', 'на «January» ведущий подбрасывает монету (лицо: smile)', 'медленный наезд', st='900,500,1.25|moneyman@host/smile~raise, #dollar~up@.64,.5,.6')
p('was worth about thirty-eight dollars.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$38» на «thirty»; подпись «SILVER IN ONE OLD DOLLAR · JAN 1980»')
p('MONEYMAN: And that peak —', 'L14-moneyman', 'общий кабинет ведущего: график серебра (пик $50) на стене', 'на «peak» табличка «$50 · 1980»', st='970,330,1.6|moneyman@host/question, #tpl:T-chart@970,230,560')   # FIX_1: шаблон/карта -> сцена
p("MONEYMAN: In today's money,", 'T-number', 'шаблон цифра', 'на «two» впечатывается «$215+»; подпись «IN TODAY\'S MONEY · CPI ×4.34»')
p("MONEYMAN: So here's my question.", 'L14-moneyman', 'средний ведущий', 'на «question» ведущий наклоняется к нам (лицо: question)', 'медленный наезд', st='mid|moneyman@host/question')
p("MONEYMAN: You're Bunker Hunt.", 'L07-vault', 'общий Банкер на горе слитков', 'на «Bunker» Банкер поднимает руки (лицо: delight)', 'медленный наезд', st='960,620,1.8|bunker@mid/delight')
p("MONEYMAN: You're up billions.", 'T-number', 'шаблон цифра', 'на «billions» впечатывается «+ $ BILLIONS»')
p('MONEYMAN: Do you sell?', 'L14-moneyman', 'крупно ведущий', 'на «sell» ведущий замирает (лицо: question)', 'медленный наезд', st='cu|moneyman@host/question')
p('MONEYMAN: Tell me in the comments.', 'L14-moneyman', 'средний ведущий', 'на «comments» ярлык «COMMENTS ↓» (лицо: smile)', 'медленный наезд', st='mid|moneyman@host/smile')
p('MONEYMAN: Honestly.', 'L14-moneyman', 'крупно ведущий', 'на «Honestly» ведущий поднимает бровь (лицо: smug)', 'медленный наезд', st='cu|moneyman@host/smug')
p("MONEYMAN: Because the Hunts didn't.", 'L14-moneyman', 'общий ведущий кладёт ложку в ящик', 'на «didn\'t» ложка ложится в ящик, ящик задвигается (лицо: calm)', 'медленный наезд', st='wide|moneyman@host/calm~give, #spoon~drop@.45,.57,.3')
p('But somebody else was doing the math, too.', 'L16-comex-board', 'общий тёмный зал правления', 'дым над столом; на «math» Бриммер поднимает калькулятор', BUT('But'), k='к#221–222',
  st='wide|brimmer@head/stone+calculator, banker@b3/stone, trader80@b4/worried')

# ───────────────────────── 7. Wall Street in the Corner ─────────────────────────
ch(7)
p("Here's what people outside didn't see.", 'T-title', 'шаблон титр', 'засвет в белое → титр «7. WALL STREET IN THE CORNER»; под титром листок «1979»', k='к#222')
p('For years, banks and traders', 'L18-bache', 'общий брокеры продают по телефону', 'на «banks» все телефоны звонят разом', k='к#223–225', st='aisle|bacheBoss@phoneR/smile+handset, trader80@aisle/smile+handset')
p("had sold silver they didn't have —", 'L15-comex-floor', 'крупно трейдер с контрактом', 'лист «PROMISE TO DELIVER · 5,000 OZ»; на «have» штамп «NO METAL»', k='к#225–226', st='1000,580,1.6|trader80@front/smug+cigarette~give, #tpl:T-doc@1240,560,320!front')   # FIX_1: шаблон/карта -> сцена
p('promises to deliver later.', 'L15-comex-floor', 'вставка бланки на полу', 'на «promises» на пол сыплются бланки «IOU · IOU · IOU»', k='к#226', st='pit|#tickets')
p('On one side of the scale — real metal.', 'L16-comex-board', 'общий стол правления: весы металл / обещания', 'слева «REAL METAL» на «metal»; справа пустая чаша', k='к#233', st='table|banker@b3/stone, trader80@b4/worried, #tpl:T-scale@960,470,780!front')   # FIX_1: шаблон/карта -> сцена
p('On the other — promises.', 'T-scale', 'шаблон весы металл / обещания (обещания)', 'справа «PROMISES» на «promises»; чаша опускается')
p('A lot more promises.', 'L16-comex-board', 'крупно весы на столе: металл / обещания (перевес)', 'на «lot» на правую чашу валится гора бланков «PROMISES ×10»', k='к#235', st='960,500,1.8|banker@b3/shock, #tpl:T-scale@960,470,560!front')   # FIX_1: шаблон/карта -> сцена
p("Normally, that's fine.", 'L15-comex-floor', 'общий спокойный зал', 'на «fine» клерк зевает (лицо: calm)', k='к#229', st='hall|clerk80@aisle/calm, crowd80:0@pitL/calm, crowd80:3@pitR/smile')
p('Nobody asks for the metal.', 'L07-vault', 'общий пустой проход хранилища', 'на «metal» лампа над проходом гудит', 'проезд → стоп → рывок на «metal»', k='к#226', st='aisle>door|')
p('But the Hunts asked.', 'L06-hunt-office', 'крупно Банкер с трубкой', 'на «asked» Банкер снимает трубку (лицо: smug)', k='к#227', st='desk|bunker@desk/smug+handset')
p('According to the regulators,', 'T-doc', 'шаблон отчёт CFTC', 'лист «CFTC REPORT»; на «regulators» штамп «ACCORDING TO THE CFTC»')
p('by the end of 1979', 'L16-comex-board', 'общий зал правления: календарь на стене', 'на «1979» на гвоздь падает листок «DEC 1979»', st='wide|brimmer@head/stone, banker@b3/stone, #tpl:T-year@520,330,160')   # FIX_1: шаблон/карта -> сцена
p('held over half the silver', 'L07-vault', 'общий хранилище: столбики (склады COMEX) на стене', 'на «half» столбик «HUNTS + ALLIES > 50%» перерастает остальные', k='к#228–232', st='aisle|#tpl:T-chart@960,400,520')   # FIX_1: шаблон/карта -> сцена
p('TRADER: We have to buy back silver.', 'L15-comex-floor', 'средний трейдер и помощник', 'трейдер с сигаретой у стойки (лицо: worried)', k='к#237', st='1080,600,1.5|trader80@front/worried+cigarette>R, aide80@aisle/question>L')
p('AIDE: From who?', 'L15-comex-floor', 'крупно помощник, трейдер в кадре', 'помощник с блокнотом (лицо: question)', st='1170,540,1.9|trader80@front/worried>R, aide80@aisle/question>L')
p('TRADER: From them.', 'L15-comex-floor', 'крупно трейдер', 'на «them» трейдер кивает на газету с братьями (лицо: worried)', st='1000,560,1.9|trader80@front/worried+newspaper>R, aide80@aisle/shock>L')
p('So in October 1979,', 'L16-comex-board', 'вставка календарь в зале правления', 'на «October» на гвоздь падает листок «OCT 4, 1979»', k='к#236', st='400,420,2.2|#tpl:T-year@300,330,160')   # FIX_1: шаблон/карта -> сцена
p('the New York exchange, COMEX,', 'L16-comex-board', 'общий зал правления COMEX', 'на «COMEX» над дверью табличка «COMEX · BOARD ROOM»', 'панорама вправо → стоп → рывок на «COMEX»', k='к#236–238',
  st='wide|brimmer@head/stone, congress80:0@b1/stone, banker@b3/smile, trader80@b4/worried')
p('set up a special silver committee.', 'L16-comex-board', 'средний члены за столом', 'на «committee» на стол ложится папка «SILVER COMMITTEE»', k='к#245', st='table|brimmer@head/stone, banker@b3/calm, trader80@b4/stone, congress80:0@b2/calm')
p('Its chairman — Andrew Brimmer,', 'L16-comex-board', 'средний Бриммер во главе стола', 'на «Brimmer» подпись «ANDREW BRIMMER — CHAIRMAN, SILVER COMMITTEE»', k='к#246', st='head|brimmer@head/stone')
p('a former governor of the Federal Reserve.', 'T-doc', 'шаблон карточка ФРС', 'лист «FEDERAL RESERVE BOARD»; на «governor» штамп «FORMER GOVERNOR»', k='к#246')
p('Meeting after meeting.', 'L16-comex-board', 'общий заседание в дыму', 'на «Meeting» часы над столом прыгают вперёд', k='к#248–250', st='table|brimmer@head/annoyed, banker@b3/worried, trader80@b4/worried, congress80:0@b2/stone')
p('Behind closed doors.', 'L16-comex-board', 'вставка лампа над столом', 'на «closed» жалюзи захлопываются, свет гаснет до лампы', k='к#248', st='lamp|')
p('By some counts, more than twenty.', 'T-number', 'шаблон цифра', 'на «twenty» впечатывается «20+ MEETINGS»; подпись «BY SOME COUNTS»', k='к#250')
p('And they came to one conclusion:', 'L16-comex-board', 'крупно Бриммер', 'на «conclusion» Бриммер снимает очки (лицо: stone)', k='к#251', st='head|brimmer@head/stone')
p('the game had to change.', 'L17-ring', 'общий ринг под прожектором', 'на «change» прожектор вспыхивает над пустым рингом', BUT('change'), k='к#271', st='ring|')

# ───────────────────────── 8. Changing the Rules ─────────────────────────
ch(8)
p('First, they made betting on credit', 'T-title', 'шаблон титр', 'засвет в белое → титр «8. CHANGING THE RULES»; под титром листок «OCT 25, 1979»', k='к#272')
p('more expensive.', 'T-number', 'шаблон цифра', 'на «expensive» впечатывается «MARGIN ▲»; подпись «BETTING ON CREDIT · OCT 25, 1979»', k='к#276–277')
p('January seventh, 1980:', 'L16-comex-board', 'общий зал правления: календарь', 'на «January» на гвоздь падает листок «JAN 7, 1980»', k='к#272–273', st='wide|brimmer@head/stone, trader80@b4/worried, #tpl:T-year@520,330,160')   # FIX_1: шаблон/карта -> сцена
p('no one may hold more than ten million ounces', 'L16-comex-board', 'вставка правило на столе', 'лист «COMEX · POSITION LIMIT»; на «ten» маркер подсвечивает «NO MORE THAN 10,000,000 OZ»', k='к#278', st='table|brimmer@head/stone, banker@b3/stone, #tpl:T-doc@960,560,380!front')   # FIX_1: шаблон/карта -> сцена
p('in contracts.', 'T-number', 'шаблон цифра', 'на «contracts» впечатывается «10,000,000 OZ MAX»', k='к#278')
p('The Hunts held many times that.', 'L15-comex-floor', 'вставка табло зала: столбики (лимит / Ханты)', 'на «many» столбик «HUNTS» перерастает черту «LIMIT» в разы', st='1050,470,2.6|#tpl:T-chart@1050,470,640')   # FIX_1: шаблон/карта -> сцена
p('January twenty-first:', 'T-year', 'шаблон календарь', 'на «January» листок «JAN 21, 1980»')   # FIX_1: дата в воздухе зала -> календарь
p('the big one.', 'L16-comex-board', 'общий совет встаёт', 'на «big» Бриммер встаёт (лицо: stone)', st='wide|brimmer@frontR/stone>L, banker@b3/stone, trader80@b4/shock, congress80:0@b2/stone')
p('"Liquidation only."', 'T-number', 'шаблон цифра', 'на «Liquidation» штамп «LIQUIDATION ONLY»', k='к#279')
p('You can sell.', 'T-split', 'шаблон сплит SELL / BUY (sell)', 'окно «SELL ✓» на «sell»; окно «BUY» пустое', k='к#280–281')
p("You can't buy.", 'L15-comex-floor', 'крупно брокер с бланком BUY', 'на «buy» на бланк падает штамп «BUY ✗» (лицо: shock)', k='к#281', st='1000,580,1.8|broker80@front/shock, clerk80@aisle/smug')
p('Imagine a boxing match.', 'L17-ring', 'общий ринг', 'на «boxing» гонг, прожектор', k='к#282–283', st='ring|bunker@refL/smug>R, trader80@refR/worried>L')
p('One guy is winning.', 'L17-ring', 'средний Банкер теснит соперника', 'на «winning» соперник отступает к канатам (лицо: smug)', k='к#284', st='two|bunker@refL/delight>R, trader80@refR/worried>L')
p('And the referee says:', 'L17-ring', 'средний рефери между ними', 'на «referee» рефери вклинивается между ними', k='к#285', st='960,560,1.2|bunker@refL/surprised>R, referee@center/smug, trader80@refR/smile>L')
p('"New rule.', 'L17-ring', 'крупно рефери с табличкой', 'на «rule» рефери поднимает табличку «NEW RULE»', k='к#285', st='refR|referee@center/smug, trader80@refR/smug>L')
p('No more punching.', 'L17-ring', 'вставка перчатки Банкера', 'на «punching» на перчатку падает штамп «NO PUNCHING»', st='refL|bunker@refL/shock>R')
p('Only blocking."', 'L17-ring', 'средний Банкер закрывается', 'на «blocking» табличка «ONLY BLOCKING» (лицо: worried)', st='two|bunker@refL/worried>R, referee@center/smug, trader80@refR/smug>L')
p('BUNKER: Since when?', 'L17-ring', 'средний Банкер и рефери', 'Банкер разводит перчатками (лицо: annoyed)', st='880,470,2.3|bunker@refL/annoyed>R, referee@center/smug>L')
p('REFEREE: Since you started winning.', 'L17-ring', 'крупно рефери, Банкер в кадре', 'на «winning» рефери свистит (лицо: smug)', k='к#285–286', st='1040,470,2.3|bunker@refL/shock>R, referee@center/smug>L')
p('Was that saving the market', 'T-split', 'шаблон сплит рынок / игроки', 'окно «SAVING THE MARKET?» на «market»; окно «SAVING THE PLAYERS?» на «players»', k='к#287–289')
p('People still argue.', 'L15-comex-floor', 'общий брокеры спорят', 'на «argue» двое брокеров тычут друг в друга (лицо: annoyed)', k='к#289', st='pit|crowd80:0@pitL/annoyed>R, crowd80:1@pitC/shock>L, broker80@front/annoyed')
p('Critics pointed out', 'L16-comex-board', 'средний директор читает Fortune', 'лист «FORTUNE · JULY 28, 1980»; на «Critics» маркер подсвечивает «WHO GUARDS WHOM AT THE COMMODITY EXCHANGE»', k='к#290', st='table|banker@b3/smug, trader80@b4/worried, #tpl:T-doc@980,560,340!front')   # FIX_1: шаблон/карта -> сцена
p('that some exchange directors came from firms', 'L16-comex-board', 'средний директора за столом', 'на «firms» у одного под локтем папка «SHORT SILVER»', k='к#290', st='wide|banker@b3/smug, trader80@b4/worried, congress80:0@b2/stone')
p("on the other side of the Hunts' bets.", 'T-split', 'шаблон сплит биржа / шорт', 'окно «EXCHANGE DIRECTORS» на «side»; окно «SHORT SILVER» на «bets»', k='к#290–296')
p('And in March, Washington tightened credit', 'T-doc', 'шаблон указ о кредите', 'лист «FEDERAL RESERVE · MARCH 14, 1980»; на «tightened» штамп «CREDIT CONTROLS»', k='к#298')
p('The price started sliding.', 'L18-bache', 'крупно табло на стене Bache: график серебра (спуск с $50)', 'на «sliding» линия сползает от «$50» вниз', k='к#305', st='1560,310,4.6|#tpl:T-chart@1560,300,360')   # FIX_1: шаблон/карта -> сцена
p("And the Hunts' mountain had a weak spot:", 'L07-vault', 'общий гора слитков', 'на «weak» по стеллажу ползёт трещина', 'проезд → стоп → рывок на «weak»', k='к#301', st='aisle>wide|herbert@mid/worried+calculator')
p('it was built on borrowed money.', 'L07-vault', 'вставка подножие стеллажа', 'на «borrowed» под слитками — пачка расписок «BORROWED»', BUT('borrowed'), k='к#317', st='barsR|#cash')

# ───────────────────────── 9. Silver Thursday ─────────────────────────
ch(9)
p("Here's how borrowing on silver works.", 'T-title', 'шаблон титр', 'засвет в белое → титр «9. SILVER THURSDAY»; под титром листок «MARCH 1980»')
p('You hand the bank silver as a pledge.', 'L18-bache', 'средний глава Bache: весы залог (слиток) на столе', 'слева «SILVER · PLEDGE» на «pledge»', k='к#313', st='wide|bacheBoss@phoneR/calm~point, #tpl:T-scale@760,520,620!front')   # FIX_1: шаблон/карта -> сцена
p('The bank hands you cash.', 'T-scale', 'шаблон весы залог (деньги)', 'справа «CASH» на «cash»; чаши уравниваются')
p('If silver falls,', 'L15-comex-floor', 'вставка табло зала: график серебра (падение)', 'на «falls» линия падает', st='1050,470,2.6|#tpl:T-chart@1050,470,640')   # FIX_1: шаблон/карта -> сцена
p('the bank calls:', 'L18-bache', 'средний глава Bache с трубкой', 'на «calls» глава Bache набирает номер (лицо: annoyed)', k='к#312', st='1300,640,1.6|bacheBoss@phoneR/annoyed+handset')
p('"Your pledge is worth less.', 'L18-bache', 'крупно весы залог (худеет) на столе Bache', 'на «less» слиток на чаше сжимается; табличка «WORTH LESS»', st='1300,560,2.0|bacheBoss@phoneR/annoyed, #tpl:T-scale@1200,560,520!front')   # FIX_1: шаблон/карта -> сцена
p('Send money."', 'L06-hunt-office', 'вставка звонящий телефон ночью', 'на «money» трубка подпрыгивает; табличка «SEND MONEY»', st='phones;night|#phone')
p('That call has a name:', 'L06-hunt-office', 'средний Херберт с трубкой ночью', 'на «name» Херберт бледнеет (лицо: worried)', st='desk;night|herbert@desk/worried+handset')
p('a margin call.', 'T-number', 'шаблон цифра', 'на «margin» впечатывается «MARGIN CALL»')
p('March twenty-fifth.', 'L06-hunt-office', 'общий офис ночью: календарь', 'на «March» на гвоздь падает листок «MARCH 25, 1980»', st='wide;night|herbert@desk/worried, #tpl:T-year@700,570,140')   # FIX_1: шаблон/карта -> сцена
p('Herbert tells the lenders:', 'L06-hunt-office', 'общий Херберт за столом ночью', 'на «lenders» Херберт кладёт трубку (лицо: sad)', st='desk;night|herbert@desk/sad+handset, bunker@frontL/worried>R')
p("there's no more money.", 'L06-hunt-office', 'вставка пустой ящик стола', 'на «money» ящик выдвигается пустой; штамп «$0»', k='к#314–315', st='phones;night|#drawerEmpty')
p('March twenty-sixth.', 'L06-hunt-office', 'общий офис утром: календарь', 'на «March» листок «MARCH 26, 1980»', st='wide|bunker@desk/calm+newspaper, #tpl:T-year@700,570,140')   # FIX_1: шаблон/карта -> сцена
p('Tiffany runs a full-page ad', 'L19-tiffany', 'общий витрина на Пятой авеню', 'на «Tiffany» подпись «FIFTH AVENUE · NEW YORK, 1980»', 'панорама вправо → стоп → рывок на «Tiffany»', k='к#211–213',
  st='facade|queue80:2@winL/surprised>R, queue80:3@front/calm^back')
p('in the New York Times.', 'L06-hunt-office', 'средний Банкер раскрывает NYT', 'полоса «THE NEW YORK TIMES · MARCH 26, 1980»; на «Times» маркер подсвечивает «FULL-PAGE AD · TIFFANY & CO.»', k='к#214', st='two|bunker@frontL/question>R, herbert@frontR/calm>L, #tpl:T-doc@960,560,380!front')   # FIX_1: шаблон/карта -> сцена
p('One word in big letters:', 'L06-hunt-office', 'крупно газета NYT в руках Банкера (объявление)', 'полоса объявления; на «big» маркер подсвечивает «TIFFANY & CO.»', k='к#214', st='900,560,1.7|bunker@frontL/question>R, #tpl:T-doc@1000,560,340!front')   # FIX_1: шаблон/карта -> сцена
p('"Unconscionable."', 'T-number', 'шаблон цифра', 'на «Unconscionable» впечатывается «UNCONSCIONABLE»; подпись «TIFFANY & CO. · NYT, 1980»', k='к#214')
p('BUNKER: Is that… bad?', 'L06-hunt-office', 'средний Банкер с газетой и Херберт', 'Банкер держит газету вверх ногами (лицо: question)', st='two|bunker@frontL/question+newspaper>R, herbert@frontR/stone>L')
p("HERBERT: It's not a compliment.", 'L06-hunt-office', 'крупно Херберт, Банкер в кадре', 'на «compliment» Херберт снимает очки (лицо: stone)', st='980,640,1.45|bunker@frontL/worried+newspaper>R, herbert@frontR/stone>L')
p('March twenty-seventh.', 'L18-bache', 'общий Bache: календарь на стене', 'на «March» листок «MARCH 27, 1980»', k='к#303', st='aisle|trader80@aisle/worried+cigarette, #tpl:T-year@600,330,170')   # FIX_1: шаблон/карта -> сцена
p('Silver Thursday.', 'T-number', 'шаблон цифра', 'на «Thursday» впечатывается «SILVER THURSDAY»', k='к#304')
p('The Hunts owe Bache', 'L18-bache', 'общий офис Bache, телетайп', 'на «owe» телетайп выбрасывает ленту «HUNT · MARGIN»', 'проезд → стоп → рывок на «owe»', k='к#312', st='wide|bacheBoss@phoneR/annoyed, trader80@aisle/worried+cigarette')
p('about one hundred twenty-two million dollars', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$122,000,000» на «million»; подпись «OWED TO BACHE · SEC»', k='к#313')
p("they can't cover.", 'L18-bache', 'вставка телетайп', 'на «cover» на ленту падает штамп «CAN\'T COVER»', st='teletype|')
p('Now Bache itself is in danger.', 'L18-bache', 'средний глава Bache', 'на «danger» лампы мигают (лицо: shock)', k='к#329', st='phone|bacheBoss@phoneR/shock')
p('Trading in its own stock is halted.', 'L18-bache', 'вставка телетайп: лента', 'лента «BACHE GROUP INC.»; на «halted» штамп «TRADING HALTED»', k='к#330', st='teletype|#tpl:T-doc@330,650,230!front')   # FIX_1: шаблон/карта -> сцена
p("In Paul Volcker's telling,", 'T-doc', 'шаблон мемуары Волкера', 'лист «PAUL VOLCKER · MEMOIRS»; на «telling» маркер подсвечивает «IN VOLCKER\'S TELLING»')
p("Bache's boss called the head of the Federal Reserve", 'T-split', 'шаблон сплит глава Bache / Волкер (телефон)', 'окно «BACHE» на «boss»; окно «FEDERAL RESERVE» на «Reserve»', k='к#331',
  st='split|bacheBoss~phone, volcker~phone')
p('"Close the market!"', 'L18-bache', 'крупно глава Bache кричит в трубку', 'на «Close» табличка «CLOSE THE MARKET!» (лицо: shock)', st='1300,640,1.6|bacheBoss@phoneR/shock+handset~shout')
p('Silver falls from twenty-one dollars', 'L15-comex-floor', 'вставка табло зала: график серебра ($21.62 → $10.80)', 'на «falls» линия обрывается вниз; табличка «$21.62»', k='к#326–327', st='1050,470,2.6|#tpl:T-chart@1050,470,640')   # FIX_1: шаблон/карта -> сцена
p('to ten-eighty.', 'T-number', 'шаблон цифра от $21.62', 'цифра падает к «$10.80» на «ten-eighty»; подпись «PER OUNCE · ONE DAY»', k='к#326')
p('In one day.', 'L15-comex-floor', 'вставка табло зала', 'на «day» табло «−50% · ONE DAY» мигает красным', k='к#310', st='1050,470,1.7|#board')
p('Remember that trading floor from the beginning?', 'L15-comex-floor', 'общий зал COMEX — проезд с другой стороны', 'тот же зал, камера идёт обратно; на «beginning» вспышка-отсылка к хуку', 'проезд влево → стоп → рывок на «beginning»', k='к#306–309',
  st='travelR>travelL|clerk80@aisle/stone, crowd80:1@pitC/shock, crowd80:3@pitR/worried, broker80@front/shock')
p('This is that day.', 'L15-comex-floor', 'общий зал, паника', 'на «day» подпись «MARCH 27, 1980»', k='к#306–309', st='hall|broker80@front/shock, crowd80:0@pitL/shock, crowd80:1@pitC/shock, crowd80:5@pitR/shock, clerk80@aisle/stone')

# ───────────────────────── 10. Pause (зона вне порога динамики) ─────────────────────────
ch(10)
p('—', 'L15-comex-floor', 'общий пустой зал вечером', 'тикеты на полу, одна лампа; тишина', 'медленный отъезд', dur=3.7, st='wide;night|#tickets')

# ───────────────────────── 11. The Rescue ─────────────────────────
ch(11)
p('And now — the strangest part.', 'T-title', 'шаблон титр', 'засвет в белое → титр «11. THE RESCUE»; под титром листок «MARCH 30, 1980»', k='к#333')
p('If the Hunts went down,', 'L06-hunt-office', 'общий братья за столом', 'на «down» Банкер оседает в кресле (лицо: sad)', k='к#340', st='wide|bunker@desk/sad, herbert@frontR/worried')
p('they could drag their brokers and banks down with them.', 'L18-bache', 'общий офис Bache, лампы гаснут рядами', 'на «drag» лампы гаснут ряд за рядом; на «banks» табличка «CHAIN REACTION»', k='к#334, 340', st='wide|bacheBoss@phoneR/shock, trader80@aisle/shock')
p("So that weekend, at a bankers' convention in Florida,", 'L20-boca', 'общий бальный зал во Флориде', 'на «Florida» подпись «BOCA RATON, FLORIDA · MARCH 30, 1980»', 'панорама вправо → стоп → рывок на «Florida»',
  st='wide|banker@b3/smile, congress80:1@b2/stone, juror88:1@b5/calm')
p('thirteen banks made a deal.', 'T-number', 'шаблон цифра', 'на «thirteen» впечатывается «13 BANKS»', k='к#334')
p("They lent the family's oil company", 'L20-boca', 'средний банкир и Банкер', 'на «oil» на стол ложится папка «PLACID OIL»', k='к#336', st='two|banker@b3/smile, bunker@b4/calm')
p('one point one billion dollars.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$1,100,000,000» на «billion»; подпись «LOAN · 13 BANKS»', k='к#336')
p('On one condition:', 'L20-boca', 'крупно банкир', 'на «condition» банкир поднимает палец (лицо: smug)', st='two|banker@b3/smug, bunker@b4/worried')
p('no more silver speculation.', 'L20-boca', 'вставка договор займа на столе', 'лист «LOAN AGREEMENT»; на «speculation» маркер подсвечивает «NO SILVER SPECULATION»', k='к#336', st='1000,600,1.25|banker@b3/smug~point, bunker@b4/worried, #tpl:T-doc@980,600,330!front')   # FIX_1: шаблон/карта -> сцена
p('BANKER: Sign here.', 'L20-boca', 'средний банкир и Банкер', 'банкир пододвигает договор (лицо: smile)', st='table|banker@b3/smile~give, bunker@b4/stone~sign, #contract@.5,.7,.35')
p('And here.', 'L20-boca', 'вставка договор и ручка', 'на «here» рука ставит вторую галочку «SIGN HERE ✓✓»', k='к#337', st='960,620,1.5|#contract')
p('And promise — no silver.', 'L20-boca', 'крупно банкир, Банкер в кадре', 'на «silver» банкир грозит пальцем (лицо: smug)', st='900,560,2.2|banker@b3/smug, bunker@b4/worried')
p('BUNKER: Not even a spoon?', 'L20-boca', 'крупно Банкер с ложкой, банкир в кадре', 'на «spoon» Банкер достаёт из кармана серебряную ложку (лицо: question)', st='980,560,2.2|banker@b3/annoyed, bunker@b4/question~raise, #spoon~up@.6,.6,.42')
p('The head of the Fed, Paul Volcker,', 'L20-boca', 'общий Волкер у стола', 'на «Volcker» подпись «PAUL VOLCKER — FED CHAIRMAN»', k='к#335', st='960,560,1.3|volckerPj@frontR/stone>L, banker@b3/smile, bunker@b4/calm')
p('was there while the deal was talked over.', 'L20-boca', 'средний Волкер смотрит на стол', 'на «deal» банкиры склоняются над договором', st='1250,560,1.5|volckerPj@frontR/stone>L, banker@b3/calm, bunker@b4/calm')
p('He later testified', 'L21-congress80', 'общий Волкер — свидетель', 'на «testified» вспышка фотографа', st='wide|volcker@witness/calm^back, congress80:1@1150,470/stone')
p("that he didn't start it or guide it.", 'L21-congress80', 'вставка стенограмма на столе свидетеля', "лист «TESTIMONY · APRIL 30, 1980»; на «start» маркер подсвечивает «DIDN'T START IT · DIDN'T GUIDE IT»", st='960,560,1.3|volcker@witness/calm^back, #tpl:T-doc@1180,620,320!front')   # FIX_1: шаблон/карта -> сцена
p('The story goes he showed up', 'L20-boca', 'общий Волкер в дверях', 'на «showed» Волкер входит в зал (лицо: stone)', k='к#335', st='wide|volckerPj@frontR/stone^front, banker@b3/surprised, bunker@b4/surprised')
p('with a shirt pulled over his pajamas.', 'L20-boca', 'крупно пижама под рубашкой', 'на «pajamas» из-под рубашки торчат полосатые штанины; табличка «AS THE STORY GOES» (лицо: stone)', st='1420,560,1.55|volckerPj@frontR/stone^front')
p("So the system the Hunts didn't trust…", 'L20-boca', 'общий банкиры за столом', 'на «trust» все банкиры оборачиваются к Банкеру', k='к#337–339', st='table|banker@b3/smug, bunker@b4/worried, congress80:1@b2/smug, juror88:1@b5/smug')
p('ended up rescuing them.', 'L06-hunt-office', 'общий братья выдыхают', 'на «rescuing» оба опускаются в кресла (лицо: calm)', st='wide|bunker@desk/calm, herbert@frontR/calm')
p('To rescue itself.', 'L20-boca', 'общий банкиры поднимают бокалы', 'на «itself» звон бокалов', BUT('itself'), k='к#340', st='table|banker@b3/happy, congress80:1@b2/happy, juror88:1@b5/smile')

# ───────────────────────── 12. The Fall ─────────────────────────
ch(12)
p('In Congress, Herbert said:', 'T-title', 'шаблон титр', 'засвет в белое → титр «12. THE FALL»; под титром листок «1980–1990»')
p('"At no time did I attempt', 'L21-congress80', 'общий Херберт — свидетель', 'на «attempt» подпись «HERBERT HUNT — TESTIMONY, 1980»', k='к#6, 209', st='wide|herbert@witness/stone^back, congress80:1@1150,470/stone')
p('to corner, squeeze or manipulate', 'T-card', 'шаблон карточка', 'карточка «"At no time did I attempt to corner, squeeze or manipulate the silver market." — HERBERT HUNT»')
p('Asked how much he was worth,', 'L21-congress80', 'общий Банкер — свидетель', 'на «worth» конгрессмен наклоняется к микрофону', k='к#15', st='wide|bunker@witness/calm^back, congress80:1@1150,470/stone')
p('"People who know how much', 'T-card', 'шаблон карточка', 'карточка «"People who know how much they\'re worth aren\'t usually worth that much." — BUNKER HUNT»')
p('And he reportedly added:', 'L21-congress80', 'крупно Банкер у микрофона', 'на «added» Банкер наклоняется к микрофону (лицо: smug)', st='960,540,1.6|bunker@witness/smug^front')
p('"A billion dollars isn\'t what it used to be."', 'T-card', 'шаблон карточка', 'карточка «"A billion dollars isn\'t what it used to be." — BUNKER HUNT · REPORTEDLY»')
p('Then came the lawsuits.', 'L22-court88', 'общий зал суда 1988', 'на «lawsuits» судья раскрывает папку', k='к#343', st='wide|judge@judge/stone, juror88:0@plaintiff/stone, lawyer5@clerk/calm')
p('1988.', 'L22-court88', 'общий зал суда: календарь', 'на «1988» на гвоздь падает листок «AUG 1988»', k='к#342', st='judge|judge@judge/stone, #tpl:T-year@560,420,140')   # FIX_1: шаблон/карта -> сцена
p('A Peruvian state metals company sued.', 'L22-court88', 'средний юрист с иском', 'лист «MINPECO S.A. v. HUNT»; на «sued» штамп «LAWSUIT»', st='aisle|lawyer5@clerk/calm~give, juror88:0@plaintiff/stone, #tpl:T-doc@1350,640,240!front')   # FIX_1: шаблон/карта -> сцена
p('A New York jury found the brothers liable', 'L22-court88', 'средний присяжные', 'на «liable» присяжные кивают (лицо: stone)', st='wide|juror88:0@plaintiff/stone, juror88:2@clerk/stone')
p('for conspiring to manipulate the silver market.', 'L22-court88', 'вставка вердикт у судьи', 'лист «JURY VERDICT · AUG 20, 1988»; на «manipulate» штамп «LIABLE»', k='к#343', st='judge|judge@judge/stone, #tpl:T-doc@1290,560,200!front')   # FIX_1: шаблон/карта -> сцена
p('The bill —', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$134,000,000» на «million»; подпись «MINPECO VERDICT · 1988»')
p('To be clear: this was a civil case.', 'T-doc', 'шаблон справка суда', 'лист «CIVIL CASE»; на «civil» штамп «CIVIL — NOT CRIMINAL»')
p('Nobody went to prison.', 'L22-court88', 'вставка пустая скамья подсудимых', 'на «prison» табличка «NO PRISON»', st='ledge|')
p('A month later, Bunker and Herbert filed for bankruptcy.', 'L06-hunt-office', 'средний Банкер с заявлением о банкротстве', 'лист «U.S. BANKRUPTCY COURT · SEPT 1988»; на «bankruptcy» штамп «BANKRUPTCY»', k='к#345', st='desk|bunker@desk/sad, #tpl:T-doc@1220,540,260!front')   # FIX_1: шаблон/карта -> сцена
p('Five hundred eighty racehorses', 'L23-auction', 'общий аукцион лошадей', 'на «racehorses» на табло «580 HORSES»; Банкер на трибуне (лицо: sad)', 'панорама вправо → стоп → рывок на «racehorses»', k='к#347',
  st='ring|auctioneer@rostrum/smile+heldGavel, bunker@frontL/sad>R')
p('went under the hammer —', 'L23-auction', 'крупно аукционист с молотком', 'на «hammer» молоток бьёт, табличка «SOLD!»', k='к#347', st='960,500,2.6|auctioneer@rostrum/delight+heldGavel~hammer')
p('for almost forty-seven million dollars.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$46,900,000» на «million»; подпись «KEENELAND · 1988»')
p('Then the ancient coins.', 'T-object', 'шаблон предмет: древние монеты', 'на «coins» монеты сыплются на сукно; табличка «SOTHEBY\'S · 1990»', k='к#348–349')
p('And in 1989, regulators fined them', 'L06-hunt-office', 'средний братья читают решение CFTC', 'лист «CFTC · DEC 1989»; на «fined» штамп «FINED»', k='к#343–344', st='two|bunker@frontL/sad>R, herbert@frontR/sad>L, #tpl:T-doc@960,560,360!front')   # FIX_1: шаблон -> сцена
p('and banned them from trading commodities.', 'L06-hunt-office', 'общий братья выносят коробки', 'на «banned» на дверь клеят табличку «BANNED FOR LIFE» (лицо: sad)', k='к#344', st='wide|bunker@frontL/sad+heldBox, herbert@frontR/sad+heldBox')
p('From more than five billion dollars…', 'T-chart', 'шаблон столбики (состояние $5B → $1B)', 'столбик «$5 BILLION+» стоит с первого кадра; на «billion» он оседает', k='к#350')
p('to about a billion, or less.', 'T-number', 'шаблон цифра', 'цифра падает к «$1 BILLION» на «billion»; подпись «OR LESS · TIME, 1988»', k='к#350')
p('Which, to be fair,', 'L06-hunt-office', 'крупно Банкер пожимает плечами', 'на «fair» Банкер пожимает плечами (лицо: worried)', st='desk|bunker@desk/worried')
p('is still a billion.', 'L06-hunt-office', 'средний Банкер улыбается', 'на «billion» табличка «STILL $1,000,000,000» (лицо: smug)', BUT('still'), k='к#351', st='two|bunker@frontL/smug>R, herbert@frontR/annoyed>L')

# ───────────────────────── 13. Today ─────────────────────────
ch(13)
p('For forty-five years,', 'T-title', 'шаблон титр', 'засвет в белое → титр «13. TODAY»; под титром листок «2025»', k='к#354')
p("the Hunts' record held.", 'L14-moneyman', 'общий кабинет: экран на стене — график серебра 1980–2025 (плато)', 'на «record» табличка «$50 · 1980 RECORD»', k='к#361', st='wide|#tpl:T-chart@970,230,560')   # FIX_1: шаблон/карта -> сцена
p('Then, on October ninth, 2025,', 'T-year', 'шаблон календарь', 'на «October» на гвоздь падает листок «OCT 9, 2025»', k='к#360')
p('silver finally broke fifty dollars again.', 'T-phone', 'шаблон телефон график серебра (2025)', 'на «fifty» линия пробивает черту «$50 AGAIN»', k='к#361')
p('In January 2026,', 'L14-moneyman', 'вставка календарь на доске', 'на «January» листок «JAN 29, 2026»', k='к#361', st='mid|#tpl:T-year@820,320,180')   # FIX_1: шаблон/карта -> сцена
p('it hit about one hundred twenty-one.', 'T-number', 'шаблон цифра', 'цифра досчитывает к «$121» на «twenty»; подпись «PER OUNCE · RECORD, JAN 2026»', k='к#361')
p('The very next day,', 'T-phone', 'шаблон телефон уведомление', 'на «day» уведомление «SILVER ▼»', k='к#361')
p('it crashed by about thirty percent,', 'L14-moneyman', 'средний экран на стене: график серебра 2026 (обвал)', 'на «crashed» линия обрывается; табличка «≈ −30%»', k='к#361', st='970,330,1.6|#tpl:T-chart@970,230,560')   # FIX_1: шаблон/карта -> сцена
p('as traders were forced to sell.', 'T-phone', 'шаблон телефон MARGIN CALL', 'на «forced» уведомление «MARGIN CALL · SELL»', k='к#361')
p('Sound familiar?', 'L15-comex-floor', 'вставка табло 1980', 'на «familiar» табло «MARCH 27, 1980» мигает красным', k='к#362–364', st='1050,470,1.7|#board')
p("And it's not only silver.", 'T-object', 'шаблон предмет: телефон с акциями', 'на «only» на экране вместо серебра — «GME»', k='к#364')
p('In 2021,', 'L14-moneyman', 'общий кабинет: календарь на доске', 'на «2021» листок «JAN 28, 2021»', k='к#365', st='wide|#tpl:T-year@820,230,200')   # FIX_1: шаблон/карта -> сцена
p('during the GameStop craze,', 'L14-moneyman', 'средний экран на стене: график GME (взлёт)', 'на «GameStop» линия взлетает; табличка «GME ▲»', k='к#365–367', st='970,330,1.6|#tpl:T-chart@970,230,560')   # FIX_1: шаблон/карта -> сцена
p('some trading apps suddenly blocked buying.', 'T-phone', 'шаблон телефон кнопка BUY', 'на «blocked» кнопка «BUY» гаснет, штамп «BLOCKED»', k='к#368–369')
p('Selling?', 'T-split', 'шаблон сплит BUY / SELL (2021)', 'окно «BUY ✗» с первого кадра; окно «SELL ✓» на «Selling»', k='к#369')
p('Go right ahead.', 'L14-moneyman', 'вставка телефон на столе: кнопка SELL', 'на «ahead» кнопка «SELL» горит зелёным', k='к#370', st='mid|#tpl:T-phone@1000,520,200!front')   # FIX_1: шаблон/карта -> сцена
p('Today?', 'L14-moneyman', 'общий кабинет: календарь на доске', 'на «Today» листок «NOV 2026»', st='wide|#tpl:T-year@820,230,200')   # FIX_1: шаблон/карта -> сцена
p('About forty.', 'T-number', 'шаблон цифра', 'на «forty» впечатывается «≈ $40»; подпись «PER OUNCE · NOV 2026»')
p("And here's the twist.", 'L14-moneyman', 'средний экран на стене: график серебра 1980 ↔ 2026', 'на «twist» обе вершины подсвечиваются «1980 · 2026»', k='к#371', st='970,330,1.6|#tpl:T-chart@970,230,560')   # FIX_1: шаблон/карта -> сцена
p("In today's money,", 'T-chart', 'шаблон столбики (1980 в сегодняшних деньгах)', 'на «money» столбик «1980 PEAK» вырастает к «$215+»')
p('was over two hundred dollars an ounce.', 'T-number', 'шаблон цифра', 'на «two» впечатывается «$215+»; подпись «1980 PEAK IN TODAY\'S MONEY»')
p('So even that 2026 record…', 'L14-moneyman', 'вставка весы на столе ($121 / $215)', 'слева «2026 · $121», справа «1980 · $215+»; на «record» правая чаша падает', st='mid|#tpl:T-scale@1000,520,500!front')   # FIX_1: шаблон/карта -> сцена
p("wasn't even close.", 'T-chart', 'шаблон столбики ($121 / $215)', 'на «close» столбик «$215+» перерастает «$121» вдвое', BUT('close'), k='к#372–382')

# ───────────────────────── 14. Ending ─────────────────────────
ch(14)
p('So what did the Hunts', 'T-title', 'шаблон титр', 'засвет в белое → титр «14. ENDING»; под титром листок «?»', k='к#383')
p('really do?', '3D-spoon', '3D ложка под лампой (круг хука)', 'на «really» лампа вспыхивает над ложкой', 'наезд → стоп → рывок на «really»')
p('They asked a simple question:', 'L06-hunt-office', 'общий братья у стола', 'на «question» над столом знак «?»', k='к#383–384', st='wide|bunker@desk/question, herbert@frontR/calm+calculator')
p('if everyone is selling promises', 'L15-comex-floor', 'общий брокеры с бланками', 'на «promises» бланки летят над ямой «IOU»', k='к#373–377', st='pit|crowd80:0@pitL/smile, crowd80:1@pitC/smile, crowd80:3@pitR/smile, broker80@front/smile, #papers')
p('of silver…', 'T-scale', 'шаблон весы обещания / металл (финал)', 'на «silver» чаша обещаний проваливается «PROMISES»; слева «METAL»', k='к#378')
p('is there enough real silver', 'L07-vault', 'общий хранилище пустеет', 'на «enough» стеллажи гаснут ряд за рядом', 'проезд → стоп → рывок на «enough»', k='к#379–380', st='door>aisle|')
p('behind them?', 'T-object', 'шаблон предмет: пустой стеллаж', 'на «behind» на пустой полке остаётся только пыль «?»', k='к#381')   # FIX_1: стеллаж был полный
p('The answer was no.', 'T-number', 'шаблон цифра', 'на «no» впечатывается «NO.»', k='к#382')
p('And when they got too close to proving it,', 'L17-ring', 'средний Банкер теснит соперника', 'на «close» соперник у канатов (лицо: smug)', k='к#376–377', st='two|bunker@refL/smug>R, trader80@refR/shock>L')
p('the rules changed', 'L16-comex-board', 'вставка штамп по столу', 'на «changed» по столу бьёт штамп «NEW RULES»', k='к#379–381', st='960,560,1.6|brimmer@head/stone, banker@b3/smug, trader80@b4/stone')
p('in the middle of the game.', 'L17-ring', 'крупно рефери свистит', 'на «game» рефери свистит (лицо: smug)', k='к#382', st='two|bunker@refL/shock>R, referee@center/smug, trader80@refR/smile>L')
p('So — were they greedy manipulators?', 'L21-congress80', 'средний Банкер — свидетель', 'тишина; на «greedy» Банкер поднимает глаза (лицо: stone)', 'медленный наезд', k='к#383', st='960,540,1.6|bunker@witness/stone^front')
p('Or the guys who found the crack in the system?', 'L21-congress80', 'средний Херберт — свидетель', 'на «crack» Херберт поднимает глаза (лицо: calm)', 'медленный наезд', k='к#384', st='960,560,1.35|herbert@witness/calm^front')
p('Tell me in the comments.', '3D-spoon', '3D ложка под лампой — отъезд', 'на «comments» ярлык «COMMENTS ↓»', 'медленный отъезд', k='к#385–386')
p('—', '3D-spoon', '3D ложка в луче, свет гаснет', 'одна ложка под лампой; свет гаснет', 'медленный наезд', dur=2.0, k='к#387')

# ───────────────────────── генерация ─────────────────────────
def norm(w): return re.sub(r'[^a-z0-9]', '', w.lower().replace('’', '').replace("'", ''))

def stream():
    md = open(os.path.join(L, 'script.md'), encoding='utf-8').read()
    toks = []
    for c, lines in enumerate(MN.chapters(md)):
        for ln in lines:
            m = re.match(r'^\[([A-Z][A-Z0-9 ]{1,20})\] (.*)$', ln)
            if m and m[1] != 'NARRATOR': toks.append(('§' + m[1] + ':', c)); text = m[2]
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

# ---- постановка: «кадр[;флаги]|каст» -> dict
def parse_st(st, loc):
    if st is None: return None
    vpart, _, cpart = st.partition('|')
    vbits = vpart.split(';'); view = vbits[0].strip(); flags = [f.strip() for f in vbits[1:] if f.strip()]
    out = {'flags': flags, 'cast': [], 'items': []}
    if view == 'split':
        out['split'] = [dict(zip(('who', 'act'), x.strip().split('~'))) for x in cpart.split(',') if x.strip()]; return out
    if re.match(r'^[\d.]+,[\d.]+,[\d.]+$', view): out['view'] = [float(x) for x in view.split(',')]
    elif '>' in view: out['travel'] = [[float(x) for x in v.split(',')] if ',' in v else v for v in view.split('>')]
    else: out['view'] = view
    for it in re.split(r',\s*(?=[#a-zA-Z])', cpart):
        it = it.strip()
        if not it: continue
        if it.startswith('#tpl:'):
            mt = re.match(r'^#tpl:(T-\w+)@([A-Za-z]\w*|[\d.]+,[\d.]+,[\d.]+)((?:!\w+)*)$', it)
            if not mt: raise SystemExit(f'постановка: вставка не разобрана «{it}» ({loc})')
            fl = [x for x in mt[3].split('!') if x]; at = [float(v) for v in mt[2].split(',')] if ',' in mt[2] else mt[2]
            fr = next((x for x in fl if x in ('mon', 'cal', 'paper', 'none')), {'T-year': 'cal', 'T-doc': 'paper'}.get(mt[1], 'mon'))
            out.setdefault('insets', []).append({'tpl': mt[1], 'at': at, 'frame': fr, **({'front': True} if 'front' in fl else {})}); continue
        if it.startswith('#'): out['items'].append(it[1:]); continue
        m = re.match(r'^(\w+)(?::(\d+))?@([\w]+|\d+,\d+)/(\w+)((?:\+\w+)*)(?:\^(\w+))?(?:>([LR]))?(?:~(\w+))?$', it)
        if not m: raise SystemExit(f'постановка: не разобрано «{it}» ({loc})')
        who, idx, spot, face, props, pv, look, actn = m.groups()
        if face not in FACES: raise SystemExit(f'постановка: лицо «{face}» нет в EMO ({it})')
        pr = [x for x in props.split('+') if x]
        for x in pr:
            if x not in PROPS: raise SystemExit(f'постановка: реквизит «{x}» неизвестен ({it})')
        c = {'who': who, 'spot': [int(v) for v in spot.split(',')] if ',' in spot else spot, 'face': face}
        if idx: c['i'] = int(idx)
        if pr: c['props'] = pr
        if pv: c['view'] = pv
        if look: c['look'] = look
        if actn:
            if actn not in ACTS: raise SystemExit(f'постановка: действие «{actn}» неизвестно ({it})')
            c['act'] = actn
        out['cast'].append(c)
    return out

shots = []; cur = None; pos = 0; errs = []
for it in S:
    if it[0] == 'CH': cur = it[1]; continue
    start, loc, fr, ev, cam, dur, kk_, st = it
    for f in re.findall(r'лицо: (\w+)', ev):
        if f not in FACES: errs.append(f'{start!r}: выражение «{f}» нет в EMO')
    try: stp = parse_st(st, loc)
    except SystemExit as e: errs.append(str(e)); stp = None
    infer_acts(stp, ev)
    if loc.startswith('L') and stp is None: errs.append(f'{start!r}: план на плейте {loc} без постановки st=')
    if start == '—': shots.append(dict(ch=cur, pos=None, loc=loc, fr=fr, ev=ev, cam=cam, dur=dur, k=kk_, st=stp)); continue
    spk = re.match(r'^([A-Z][A-Z0-9 ]{1,20}):\s*(.*)$', start)
    kk = (['§' + spk[1] + ':'] + [norm(w) for w in spk[2].split() if norm(w)]) if spk else [norm(w) for w in start.split() if norm(w)]
    i = pos
    def at(j): return [t[0] if t[0].startswith('§') else norm(t[0]) for t in toks[j:j + len(kk)]]
    while i < len(toks) and at(i) != kk: i += 1
    if i >= len(toks): errs.append(f'не найдено: {start!r} (глава {cur})'); continue
    if toks[i][1] != cur: errs.append(f'{start!r}: глава в сценарии {toks[i][1]}, в списке {cur}')
    shots.append(dict(ch=cur, pos=i, loc=loc, fr=fr, ev=ev, cam=cam, dur=dur, k=kk_, st=stp)); pos = i + 1
voiced = [s for s in shots if s['pos'] is not None]
if voiced and voiced[0]['pos'] != 0: errs.append('первый план не с начала сценария')
for a, b in zip(voiced, voiced[1:]): a['end'] = b['pos']
if voiced: voiced[-1]['end'] = len(toks)
if errs: print(chr(10).join(errs)); raise SystemExit(1)
IDX = {id(_s): _i for _i, _s in enumerate(shots)}

def _pos_of(words):
    kk = [norm(w) for w in words.split() if norm(w)]
    for j in range(len(toks)):
        if [norm(t[0]) for t in toks[j:j + len(kk)]] == kk: return j
    raise SystemExit('нет ' + words)
CH7_BUILD = _pos_of('According to the regulators'); CH4B = _pos_of('Then, in the summer of 1979'); FINAL_Q = _pos_of('So — were they greedy manipulators')
def chunk(s): return ' '.join(t[0].lstrip('§') for t in toks[s['pos']:s['end']]) if s['pos'] is not None else ''
# FIX_1: волна динамики по кривой эмоций (direction.md п. 3) — долины: дрейф/плавный проезд без рывков; середина: один рывок на ключевом слове;
#   пики: рывок + удары по словам. Рывков в среднем 20–25/мин (замер energy.py), сосредоточены на пиках.
PEAK = {0, 2, 4, 5, 9, 13, 14}; VALLEY = {1, 11, 12}; SOFT = {3}; MID = {7, 8}
def zone(s):
    if s['ch'] in (6, 10): return 'calm'
    if s['ch'] == 7 and s['pos'] is not None and s['pos'] < CH7_BUILD: return 'valley'   # начало гл. 7 — долина после передышки
    if s['ch'] == 14 and s['pos'] is not None and s['pos'] >= FINAL_Q: return 'calm'
    if s['ch'] == 4 and s['pos'] is not None and s['pos'] >= CH4B: return 'peak'          # 4b: саудиты и счётчик — у него пик 1.68
    return 'peak' if s['ch'] in PEAK else 'valley' if s['ch'] in VALLEY else 'soft' if s['ch'] in SOFT else 'mid'
# рывок: пики — каждый план; середина — 2 из 3; объяснение — 2 из 3; долины — 1 из 3 (остальные — дрейф). Удары по словам — только гл. 9 (главный пик).
def snaps_ok(s):
    z, i = zone(s), IDX[id(s)]
    return z == 'peak' or (z == 'mid' and i % 3 != 2) or (z == 'soft' and i % 2 == 0) or (z == 'valley' and (i % 3 == 0 or (s['ch'] == 12 and i % 3 == 1)))
def beats(s):
    if s['loc'] in ('T-card', 'T-title', 'T-year') or s['loc'].startswith('3D'): return ''
    n = len(chunk(s).split())
    return ' + удары ×1' if s['ch'] == 9 and n >= 5 else ''
def camera(s):
    z = zone(s)
    if s['cam'] and 'BUT-акцент' in s['cam']: return s['cam']
    if s['loc'] == 'T-title': return 'статично (стоп)'
    if s['loc'] in ('T-card', 'T-year'): return 'дрейф (плавный наезд)'
    if z == 'calm' or (s['cam'] and re.match(r'медленный', s['cam'])): return s['cam'] if s['cam'] else 'дрейф (плавный наезд)'
    w = re.findall(r'на (?:втором |каждое )?«([^»]+)»', s['ev'])
    if not snaps_ok(s):
        if s['cam'] and re.match(r'(панорама|проезд|пролёт|отъезд)', s['cam']): return re.sub(r' → стоп → рывок на «[^»]+»', ' (плавно)', s['cam'])
        return 'дрейф (плавный наезд)'
    if s['cam']: return s['cam'] + beats(s)
    if not w: return 'медленный наезд' + beats(s)
    return f'наезд → стоп → рывок на «{w[0]}»' + beats(s)

def heroes(s):
    out = []
    for m in re.finditer(r'(?:^|\s)([A-Z][A-Z0-9 ]{1,20}):', chunk(s)):
        if m[1] not in out: out.append(m[1])
    st = s['st']
    if st:
        for c in st.get('cast', []) + [{'who': x['who']} for x in st.get('split', [])]:
            nm = WHO.get(c['who'], c['who'])
            if nm not in out: out.append(nm)
        for x in st.get('items', []):
            if x.startswith('tv:'):
                nm = WHO.get(x[3:], x[3:])
                if nm not in out: out.append(nm)
    return ', '.join(out) or '—'
def titles(s):
    if s['loc'] == 'T-card':
        m = re.search(r'«(.+)»', s['ev']); return m[1] if m else ''
    trig = set(re.findall(r'на (?:каждое |втором |)«([^»]+)»', s['ev']))
    q = [x for x in re.findall(r'«([^«»]+)»', s['ev']) if x not in trig and re.search(r'[A-Z0-9$%✗✓?]', x)]
    return ' · '.join(dict.fromkeys(q))


# ---- 3D / 2,5D (решение Рауана 26.11, сцены строят другие агенты): план, который станет 3D-проездом или 2,5D-движением плейта — метка в колонке «камера».
#   В аниматике композиция пока прежняя; подключение — после готовности сцен. Цель ~60–80 планов.
P25 = {'L06-hunt-office': 'hunt_office', 'L18-bache': 'bache', 'L16-comex-board': 'comex_board', 'L20-boca': 'boca', 'L11-town80': 'town80', 'L12-smelter': 'smelter',
       'L05-living71': 'living71', 'L21-congress80': 'congress'}
def to3d(s, st):
    loc, fr, ch = s['loc'], s['fr'], s['ch']; trav = bool(st and st.get('travel')); gen = fr.startswith('общий')
    if loc == '3D-spoon': return '→3D:spoon/' + ('finale' if ch == 14 else 'hook')
    if loc == '3D-derricks' or loc == 'L01-texas30': return '→3D:derricks/' + ('flyover' if trav or loc == '3D-derricks' else 'hunt_joiner' if 'Хант' in fr else 'flyover')
    if loc == 'L14-moneyman' and st and any(i.startswith('drawer') or i.startswith('spoon') for i in st.get('items', [])): return '→3D:spoon/drawer'
    if loc == 'L15-comex-floor':
        if ch == 10: return '→3D:comex/empty_evening'
        if trav and ch == 9: return '→3D:comex/crash_mirror'
        if trav or (gen and ch in (0, 9)): return '→3D:comex/' + ('hook' if ch == 0 else 'crash' if ch == 9 else 'hall')
        return ''
    if loc == 'L07-vault': return '→3D:vault/' + ('aisle' if trav or gen else 'crane')
    if loc in P25 and (gen or trav) and not (st and st.get('insets')): return f'→2.5D:{P25[loc]}/' + ('truck' if trav else 'push')
    return ''

LOCS = """| id | Плейт (`film/staging/plates/plates.json`) | Главы | Что сюда сведено |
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
(`scenes/derricks`, готова). В аниматике 3D-spoon — 2D-заглушка на столе под лампой, 3D-derricks — проверочные кадры сцены с проездом."""

def write():
    rows = {}; n = 0; stage = {}
    for s in shots:
        n += 1
        text = '— (без голоса)' if s['pos'] is None else head(chunk(s))
        tg = to3d(s, s['st']); s['to3d'] = tg
        rows.setdefault(s['ch'], []).append(f"| {n} | 0:00.0 | {text} | {s['loc']} | {s['fr']} | {s['dur'] or 0:.1f} | {s['ev']} | {camera(s)}{' · ' + tg if tg else ''} | {heroes(s)} | {titles(s)} | {s['k'] or ''} |")
        if s['st']: stage[n] = s['st']
    json.dump(stage, open(os.path.join(D, 'stage.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    out = ['---', 'type: video', 'status: production', 'tags: [l005, shotlist, animatic, stickman-noir]', 'created: 2026-11-25', 'updated: 2026-11-25',
           'sources: [2026-11-25-l005-hunt-research.md, 2026-11-24-toples-delivery-study.md, investigate-money-sAABDnmn29Y]', '---', '',
           '# L005 — раскадровка (шотлист) всего ролика', '',
           'Собрано 2026-11-25 по `script.md` (текст дословно — через `narration.txt`, здесь только картинка), режиссуре `direction.md`, героям и локациям',
           '`assets_needed.md`, финальному голосу Fish (`out/lines_fish.json`, 11:34.7, **шкала заморожена**: тишина не вставляется, титры глав стоят в паузах',
           '≈ 1.0 с), правилам [[stickman-noir]] (разд. 4–7), [[staging-and-camera]] и подаче Топлеса (`raw/research/2026-11-24-toples-delivery-study.md`, разд. 6–7).',
           'Основа — Investigate Money sAABDnmn29Y (`competitor/shot_for_shot.md`): номера его планов с той же информацией — колонка «к#»; рисунок и ракурс',
           'свои; где у него этого нет (диалоги-гэги, весы залога, Бока-Ратон, суды, аукцион, 2025–26) — свой план, «к#» пусто. Его непроверенные факты',
           '(Мексика, Ilford, $1 млн в минуту, 20+ встреч, самолёты) — с мягкой подачей, как в сценарии («AS THE STORY GOES», «BY SOME ACCOUNTS»).',
           'Генератор — `animatic/make_shotlist.py` (+ `animatic/stage.json` — постановка героев на плейтах); старт и длительность — `animatic/make_timing.mjs`',
           '+ `make_shotlist.py --sync`; динамика — `animatic/energy.py`.', '',
           '**Динамика — наша подача** (решение Рауана 25.11): планы конкурента дают информацию и события (к#), а форма энергии — по нашей кривой эмоций',
           '(`direction.md` п. 3) и правилам Топлеса; цель главы — доля от энергии его главы (таблица «Динамика аниматика»), в среднем по ролику ≥ 1.1×.',
           '**Зоны вне порога** (скользящая энергия, планы > 6 с): передышка 5:40.8–6:20.0, пауза 8:53.6–8:58.4, финальный вопрос с «So — were they greedy…».', '',
           '**Реальные люди — драматизация** (в описании ролика). Цитаты Ханта, Волкера, Tiffany читает рассказчик; Каддафи, Никсон, Бриммер, Волкер, глава',
           'Bache в кадре **немые**. Вывод о манипуляции — только как решение присяжных (гражданский иск) и CFTC; «Nobody went to prison» — в кадре.', '',
           '## Итоги', '', '(заполняет `make_shotlist.py --sync`)', '',
           '**Обозначения** — как в L004: крупность / шаблон / 3D; в колонке «событие» часть «на «слово» — действие» встаёт ровно на это слово; текст в',
           '«КАПСЕ» — вещь в кадре (табличка, штамп, маркер), остаётся до конца плана; «подпись «…»» — подпись места/даты или имени в нижней трети;',
           '«(лицо: key)» — выражение героя (ключи EMO). Камера: «наезд → стоп → рывок на «слово»», «проезд/панорама → стоп → рывок», «+ удары ×N» —',
           'перекадровка на N ударных словах; «статично (стоп)» — карточки, титры, календарь; **«BUT-акцент»** — наезд-удар со смазом на входе в план',
           '(стинг в звуке); **«→3D:сцена/проезд»**, **«→2.5D:плейт/движение»** — план станет 3D-сценой или 2,5D-движением (решение Рауана 26.11); «герои» — кто в кадре (постановка аниматика — `animatic/stage.json`), «титр» — что крупно на экране, «к#» — его планы.', '',
           '## Локации', '', LOCS, '', '## Раскадровка', '']
    for c in sorted(rows):
        out += [f'### Гл. {c}. {CH[c]} — 0:00.0, 0 планов, 0.0 с, 0.0 пл/мин, карточек 0', '',
                '| # | старт | текст (начало…) | локация | план | с | событие в кадре | камера | герои | титр | к# |',
                '|---|---|---|---|---|---|---|---|---|---|---|'] + rows[c] + ['']
    out += ['## BUT-акценты (для звука)', '', '(заполняет `make_shotlist.py --sync`)', '',
            '## Динамика аниматика', '', '(заполняет `energy.py` через `make_shotlist.py --sync`, если есть `animatic/out/energy.json`)', '',
            '## Проверка', '', '(заполняет `make_shotlist.py --sync`)', '', '## Sources', '',
            '- `production/L005/script.md`, `production/L005/narration.txt`, `production/L005/out/lines_fish.json`, `production/L005/direction.md`, `production/L005/assets_needed.md`',
            '- `production/L005/competitor/shot_for_shot.md`, `structure.md`, `dynamics.md`, `dynamics/targets.json`',
            '- `raw/research/2026-11-25-l005-hunt-research.md`, `raw/research/2026-11-24-toples-delivery-study.md`', '']
    open(os.path.join(L, 'shotlist.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(out))
    print(n, 'планов;', sum(1 for s in shots if s['pos'] is None), 'без голоса;', sum(1 for s in shots if s.get('to3d')), 'с меткой →3D/→2.5D')


# ---- FIX_1: проверка кадра по разметке плейтов: голова срезана верхом, герой разрезан боковой кромкой, герой слишком мелкий (до рендера; рендер смотрим глазами)
LOCMOD = {'L01-texas30': 'texas30', 'L02-joiner-shack': 'joiner_shack', 'L03-hl-office': 'hl_office', 'L04-libya61': 'libya61', 'L05-living71': 'living71', 'L06-hunt-office': 'hunt_office',
  'L07-vault': 'vault', 'L08-airfield': 'airfield', 'L09-hotel79': 'hotel79', 'L10-mexico': 'mex_office', 'L11-town80': 'town80', 'L12-smelter': 'smelter', 'L13-film-factory': 'film_factory',
  'L14-moneyman': 'host', 'L15-comex-floor': 'comex_floor', 'L16-comex-board': 'comex_board', 'L17-ring': 'ring', 'L18-bache': 'bache', 'L19-tiffany': 'tiffany', 'L20-boca': 'boca',
  'L21-congress80': 'congress', 'L22-court88': 'court', 'L23-auction': 'auction'}
WIDE = {'bunker': 1.6, 'bunker61': 1.4, 'sheikh': 1.2, 'sheikh2': 1.2, 'volcker': 1.1, 'volckerPj': 1.1}
TALL = {'bunker': 1.05, 'bunker61': 1.04, 'volcker': 1.2, 'volckerPj': 1.2}
def people_check(stage, shots_by_n):
    P = json.load(open(os.path.join(L, 'film', 'staging', 'plates', 'plates.json'), encoding='utf-8')); out = []
    for n, st in stage.items():
        s = shots_by_n.get(int(n)); m = P.get(LOCMOD.get(s['loc'] if s else '', ''), None)
        if not s or not m or not st.get('cast'): continue
        vs = [st['travel'][0], st['travel'][-1]] if st.get('travel') else [st.get('view')]
        for vi, vv in enumerate(vs):
            V = {'cx': vv[0], 'cy': vv[1], 'k': vv[2]} if isinstance(vv, list) else m['views'].get(vv) or m['views']['wide']
            k = min(V['k'], 1.35) * 1.15   # запас на наезд камеры; D2: плейт ≤ 1.5 (с камерой ≤ 1.6)
            for c in st['cast']:
                if isinstance(c['spot'], list): x, y, fs, seat = c['spot'][0], c['spot'][1], .32, True
                elif c['spot'] in m.get('seats', {}): x, y = m['seats'][c['spot']]['at']; fs = m['seats'][c['spot']]['fs']; seat = True
                elif c['spot'] in m.get('spots', {}):
                    x, y = m['spots'][c['spot']]; sf = (m.get('spotFs') or {}).get(c['spot']); fs = sf if sf else m['fsK'] * (y - m['vy']); seat = False
                else: continue
                if c.get('act') in ('run', 'walk', 'exit', 'enter'): continue   # уходит/входит — кромка по делу
                fs *= TALL.get(c['who'], 1); top = y - (600 if seat else 850) * fs; hw = 150 * fs * WIDE.get(c['who'], 1)
                X = (x - V['cx']) * k + 960; Yt = (top - V['cy']) * k + 540; R = 67 * fs * k; Xl, Xr = X - hw * k, X + hw * k
                nm = c['who'] + (f":{c['i']}" if 'i' in c else '')
                if Yt < 54 and Yt + 2 * R > 0 and 0 < X < 1920: out.append(f"#{n} {nm}: голова у верхней кромки ({Yt:.0f}px)")
                elif (Xl < 0 < Xr and X < 1920 * .12) or (Xl < 1920 < Xr and X > 1920 * .88): out.append(f"#{n} {nm}: разрезан боковой кромкой (x {X:.0f})")
                elif 0 < X < 1920 and R < 16 and vi == len(vs) - 1: out.append(f"#{n} {nm}: мелкий (голова {2 * R:.0f}px)")
                xs_ = [((m['seats'].get(o['spot'], {}).get('at') or m['spots'].get(o['spot']) or o['spot'] if not isinstance(o['spot'], list) else o['spot'])[0]) for o in st['cast'] if o is not c and (isinstance(o['spot'], list) or o['spot'] in m.get('seats', {}) or o['spot'] in m.get('spots', {}))]
                mx_ = sum(xs_) / len(xs_) if xs_ else 960; f_ = 1 if c.get('look') == 'R' else -1 if c.get('look') == 'L' else (1 if mx_ >= x else -1)
                if vi == len(vs) - 1 and ((X > 1920 * .8 and f_ > 0) or (X < 1920 * .2 and f_ < 0)): out.append(f"#{n} {nm}: смотрит в край кадра (x {X:.0f}) — нет места по взгляду")
    prev = None
    for n in sorted(stage, key=int):
        st = stage[n]; sh = shots_by_n.get(int(n))
        if not sh or not sh['loc'].startswith('L'): prev = None; continue
        key = (sh['loc'], json.dumps(st.get('view')), json.dumps(st.get('travel')), tuple(sorted(c['who'] for c in st.get('cast', []))), tuple(st.get('items', [])))
        if prev and prev[0] == int(n) - 1 and prev[1][:3] == key[:3]: out.append(f"#{n}: тот же кадр локации, что #{prev[0]}")
        prev = (int(n), key)
    return out

ROW = re.compile(r'^\| (\d+) \| ([\d:.]+) \| (.*?) \| (\S+) \| (.*?) \| ([\d.]+) \| (.*?) \| (.*?) \| (.*?) \| (.*?) \| (.*?) \|$')
def maxrun(sh):
    r = m = 0
    for x in sh: r = r + 1 if x['loc'].startswith('T-') else 0; m = max(m, r)
    return m
def sync():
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
    EX = [(340.8, 380.0), (533.575, 538.375), (T.get('finalQ', 688.88), total + 1)]
    inEx = lambda s: any(s['start'] >= a - .5 and s['end'] <= b + .5 for a, b in EX)
    tpl = collections.Counter(s['loc'] for s in sh if s['loc'].startswith('T-'))
    static = sum(1 for s in sh if s['camera'].startswith('статично'))
    snap = sum(1 for s in sh if 'snap' in s); evs = sum(len(s.get('ev', [])) for s in sh); bts = sum(len(s.get('beats', [])) for s in sh)
    durs = sorted(s['dur'] for s in sh); med = durs[len(durs) // 2]
    first30 = sum(1 for s in sh if s['start'] < 30)
    ka = sum(1 for s in sh if s.get('comp'))
    stage = json.load(open(os.path.join(D, 'stage.json'), encoding='utf-8'))
    spoon = [s['n'] for s in sh if re.search(r'(?<![а-яё])ложк|spoon', s['framing'] + s['event'], re.I) or 'heldSpoon' in json.dumps(stage.get(str(s['n']), {})) or 'drawer' in json.dumps(stage.get(str(s['n']), {}))]
    counter = [s['n'] for s in sh if 'счётчик унций' in s['framing']]
    chart = [s['n'] for s in sh if 'график серебра' in s['framing']]
    scales = [s['n'] for s in sh if s['loc'] == 'T-scale']
    acc = ['LIQUIDATION ONLY', '10,000,000 OZ MAX', '−50%', '$1,000,000', '$122,000,000', '$1,100,000,000', '$121', '195,000,000', '≈ $50', '$2', 'TOP 8', 'JUNE 11, 1973']
    accN = {a: [s['n'] for s in sh if s['loc'] == 'T-number' and '«' + a + '»' in s['event']] for a in acc}
    cpm = (len(sh) - 1) / total * 60; avg = total / len(sh); over6 = [s for s in sh if s['dur'] > 6]; over6x = [s for s in over6 if not inEx(s)]
    locs = {s['loc'] for s in sh if s['loc'].startswith('L')}
    ok = lambda c: '✅' if c else '❌'
    summ = [f"| | Значение | Цель | |", '|---|---|---|---|',
            f"| Планов | **{len(sh)}** | ≥ 328 (его 387 на 15:02) | {ok(len(sh) >= 328)} |",
            f"| Длина | **{fmt(total)}** ({total:.1f} с): голос Fish {T['voiceDuration']:.1f} с (шкала заморожена) + хвост | — | |",
            f"| Склеек в минуту (по шотлисту) | **{cpm:.1f}** | ≥ 28.2 (его 25.7) | {ok(cpm >= 28.2)} |",
            f"| Средний план / медиана | **{avg:.2f} с** / {med:.2f} с | ≤ 2.12 с | {ok(avg <= 2.12)} |",
            f"| Планов > 6 с (вне зон) · > 6 с в зонах · > 5 с · < 0.8 с | {len(over6x)} · {len(over6) - len(over6x)} · {sum(1 for x in durs if x > 5)} · {sum(1 for x in durs if x < .8)} | > 6 с вне зон — 0 | {ok(not over6x)} |",
            f"| Первые 30 с | {first30} планов ({(first30 - 1) * 2} склеек/мин) | его хук — 14 планов, 26 склеек/мин | {ok((first30 - 1) * 2 > 26)} |",
            f"| Шаблоны | " + ', '.join(f'{k} {v}' for k, v in sorted(tpl.items(), key=lambda x: -x[1])) + f' (всего {sum(tpl.values())}) | | |',
            f"| Доля шаблонов (T-) | {sum(1 for s in sh if s['loc'].startswith('T-'))} из {len(sh)} = {sum(1 for s in sh if s['loc'].startswith('T-')) / len(sh) * 100:.0f} %; вставок шаблона в сцену {sum(len(v.get('insets', [])) for v in stage.values())}; тёмных шаблонов подряд — макс. {maxrun(sh)} | ≤ 30 %, подряд ≤ 2 | {ok(sum(1 for s in sh if s['loc'].startswith('T-')) / len(sh) <= .3 and maxrun(sh) <= 2)} |",
            f"| 3D | {sum(1 for s in sh if s['loc'].startswith('3D'))} (3D-spoon {sum(1 for s in sh if s['loc'] == '3D-spoon')}, 3D-derricks {sum(1 for s in sh if s['loc'] == '3D-derricks')}) | | |",
            f"| Локаций (плейтов) | {len(locs)} из 23 · планов на плейтах {sum(1 for s in sh if s['loc'].startswith('L'))} | | |",
            f"| Камера | рывков в {snap} планах ({snap / len(sh) * 100:.0f} %), статично {static} ({static / len(sh) * 100:.0f} %); ударов по словам {bts} | его: рывки в 31 % | |",
            f"| Событий на слове | {evs} ({evs / total * 60:.1f}/мин) + удары {bts} ({(evs + bts) / total * 60:.1f}/мин вместе) | | |",
            f"| Ложка (сквозная) | {len(spoon)} планов: " + ', '.join(f'#{x}' for x in spoon) + " | хук → тигель → ящик → «Not even a spoon?» → финал | |",
            f"| Счётчик унций / график серебра / весы | {len(counter)} ({', '.join('#%d' % x for x in counter)}) / {len(chart)} / {len(scales)} | сквозные | |",
            f"| Акценты (T-number) | " + ', '.join(f"{a} {'#' + ',#'.join(map(str, v)) if v else '—'}" for a, v in accN.items()) + ' | все на экране | ' + ok(all(accN.values())) + ' |',
            f"| Метки →3D / →2.5D (планы станут 3D-сценой или 2,5D-движением; в аниматике композиция прежняя) | {sum(1 for s in sh if '→3D:' in s['camera'])} / {sum(1 for s in sh if '→2.5D:' in s['camera'])} | ~60–80 | |",
            f"| BUT-акцентов | {sum(1 for s in sh if 'BUT-акцент' in s['camera'])} | каждая глава | |",
            f"| Планов кадр-в-кадр с конкурентом (к#) | {ka} из {len(sh)} | | |",
            f"| Зоны вне порога | передышка 5:40.8–6:20.0, пауза 8:53.6–8:58.4, финальный вопрос {fmt(EX[2][0])}–конец | | |"]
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
    chk.append(f"- Планов > 6 с: {', '.join('#%d %.1f%s' % (s['n'], s['dur'], ' (зона)' if inEx(s) else '') for s in over6) or 'нет'}")
    chk.append(f"- Планов < 0.8 с: {', '.join('#%d %.2f' % (s['n'], s['dur']) for s in sh if s['dur'] < .8) or 'нет'}")
    same = [f"#{b['n']}" for a, b in zip(sh, sh[1:]) if a['loc'] == b['loc'] and a['framing'] == b['framing']]
    pc = people_check(stage, {x['n']: x for x in sh}); chk.append(f"- Кадр по разметке (голова у верхней кромки, герой разрезан кромкой, мелкий): {len(pc)}" + ''.join(chr(10) + '  - ' + x for x in pc))
    chk.append(f"- Два одинаковых плана подряд (локация + крупность): {', '.join(same) or 'нет'}")
    dlg = [s for s in sh if re.match(r'^[A-Z][A-Z ]+:', s['text']) and s['loc'].startswith('L') and s['ch'] != 6]
    solo = [f"#{s['n']}" for s in dlg if len(stage.get(str(s['n']), {}).get('cast', [])) < 2 and s['text'].split(':')[0] not in ('RADIO', 'MEXICO OFFICIAL')]
    chk.append(f"- Реплики диалогов на плейтах: {len(dlg)}; без собеседника в кадре: {', '.join(solo) or 'нет'} (RADIO — приёмник, MEXICO OFFICIAL — одиночная реплика-сигнал)")
    qa = os.path.join(D, 'out', 'qa.md')
    if os.path.exists(qa): chk.append(open(qa, encoding='utf-8').read().strip())
    dyn = '(нет `animatic/out/energy.json` — запустить `energy.py` после рендера)'
    ej = os.path.join(D, 'out', 'energy.json')
    if os.path.exists(ej):
        E = json.load(open(ej, encoding='utf-8')); dyn = E.get('md', dyn)
    txt = '\n'.join(out)
    txt = re.sub(r'## Итоги\n\n.*?\n\n\*\*Обозначения', lambda _: '## Итоги\n\n' + '\n'.join(summ) + '\n\n' + '\n'.join(chrows) + '\n\n**Обозначения', txt, flags=re.S)
    txt = re.sub(r'## BUT-акценты \(для звука\)\n\n.*?\n\n## Динамика', lambda _: '## BUT-акценты (для звука)\n\n' + '\n'.join(buts) + '\n\n## Динамика', txt, flags=re.S)
    txt = re.sub(r'## Динамика аниматика\n\n.*?\n\n## Проверка', lambda _: '## Динамика аниматика\n\n' + dyn + '\n\n## Проверка', txt, flags=re.S)
    txt = re.sub(r'## Проверка\n\n.*?\n\n## Sources', lambda _: '## Проверка\n\n' + '\n'.join(chk) + '\n\n## Sources', txt, flags=re.S)
    open(os.path.join(L, 'shotlist.md'), 'w', encoding='utf-8', newline='\n').write(txt)
    print('\n'.join(summ)); print('\n'.join(chrows)); print('\n'.join(chk))

if '--people' in sys.argv:
    TT = json.load(open(os.path.join(D, 'timing.json'), encoding='utf-8'))['shots']
    print(chr(10).join(people_check(json.load(open(os.path.join(D, 'stage.json'), encoding='utf-8')), {x['n']: x for x in TT})) or 'нет'); sys.exit()
if '--sync' in sys.argv: sync()
else: write()
