#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""build_spec.py — собирает music_v2_spec.json (музыка L004 по настроениям) из таблицы ниже. Правка музыки — здесь, затем:
  python -X utf8 sound/music/build_spec.py && C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/music_v2.py   (из production/L004)
Границы фонов — начала фраз (out/lines_fish.json) или слово голоса {w, near}; стинги — слово голоса (edge 'e' — конец слова)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def W(w, near, edge='e', dt=0):
    d = {'w': w, 'near': near}
    if edge == 'e': d['edge'] = 'e'
    if dt: d['dt'] = dt
    return d


# id, настроение, t0, t1, трек, параметры, зачем
B = [
    ('b01', 'intrigue', 0.0, W('worst', 17.08, 's'), 'inc-rising-tide', {'gain_db': -1, 'xf_out': .12}, "хук: «Look at this chart» — Bitcoin? мой режим сна? нет — это Intel; рекорд в июне, ×4 за полгода"),
    ('b02', 'crash', W('worst', 17.08, 's'), 28.24, 'inc-stay-the-course', {'xf_in': .12}, "обвал 30 октября: худший день с 1974 (удар на «worst»), −140 млрд за полдня, −$400 до ужина"),
    ('b03', 'comedic', 28.24, 38.34, 'inc-hackbeat', {}, "«And here's the crazy part»: Intel видела беды и говорила «no, thanks» — Отеллини со штампом, «It's a phone»"),
    ('b04', 'intrigue', 38.34, 55.631, 'inc-phantom-from-space', {}, "список-обещание на 10 минут: iPhone, Nvidia, OpenAI, фабрики, Apple, госдоля (6 штампов); BUT «But first…»"),
    ('b05', 'curious', 55.631, 77.93, 'inc-digital-lemonade', {'gain_db': -1.5}, "гл. 1: 1971, первый микропроцессор, ПК, Wintel; «Intel Inside — Inside what? — Everything»"),
    ('b06', 'comedic', 77.93, 91.97, 'inc-pixel-peeker-polka-slower', {'gain_db': -1.5}, "AMD «the other one», стикер на ноутбуках, джингл; под «Bum, bum, bum, BUM» музыка уходит"),
    ('b07', 'curious', 91.97, 101.599, 'inc-cipher', {}, "вау: свои фабрики, фабрика = авианосец, «Nobody could catch them»"),
    ('b08', 'tension', 101.599, 105.839, 'inc-stay-the-course', {'xf_in': .12}, "BUT «But when you're the king for thirty years…» — перестаёшь смотреть на дверь → титр гл. 2"),
    ('b09', 'detective', 105.839, 126.41, 'inc-spy-glass', {'gain_db': -1}, "гл. 2: 2006, Джобс звонит Отеллини, секретный телефон, расчёт; «Trust me»; «Intel passes» (штамп)"),
    ('b10', 'curious', 126.41, 137.64, 'inc-funkorama', {}, "вау: больше миллиарда iPhone, «My gut told me to say yes», ×100"),
    ('b11', 'comedic', 137.64, 143.978, 'inc-hackbeat', {}, "батарея — как подросток ест пиццу; «может, и не вышло бы»"),
    ('b12', 'tension', 143.978, 159.94, 'inc-crypto', {'gain_db': -1, 'xf_in': .12}, "BUT «But Intel didn't just lose one phone» — вся эра телефонов, «Intel gets nothing»; BUT «even bigger» → титр гл. 3"),
    ('b13', 'detective', 159.94, 177.02, 'inc-investigations', {'gain_db': -3}, "гл. 3: 2005, по NYT Отеллини хотел купить Nvidia за 20 млрд; совет — нет (штамп); «Too expensive… Exactly»"),
    ('b14', 'neutral', 177.02, 189.66, 'inc-bass-walker', {'gain_db': -1}, "Larrabee: показали в 2008, отменили в 2009, к 2010 мечта мертва"),
    ('b15', 'intrigue', 189.66, 207.03, 'inc-rising-tide', {'gain_db': -1}, "«And here's the twist»: игровые чипы — для ИИ; миллионы задач разом; ChatGPT — все бегут к Nvidia; «Not Intel.»"),
    ('b16', 'curious', 207.03, 220.51, 'inc-cipher', {}, "вау: Nvidia дороже десяти Intel, 20 млрд — меньше её месяца; Bitcoin за $1 — «I'll wait for a discount»"),
    ('b17', 'intrigue', 220.51, 239.0, 'inc-covert-affair', {'gain_db': -2}, "второй шанс: OpenAI 2017, 15 % за миллиард, Свон — нет (штамп); «What do they make? … Hard pass»"),
    ('b18', 'comedic', 239.0, 246.398, 'inc-sneaky-snitch', {'gain_db': -1.5}, "через 5 лет ChatGPT; «говорить нет будущему — хобби Intel»"),
    ('b19', 'tension', 246.398, 249.254, 'inc-stay-the-course', {'xf_in': .12}, "BUT «But at least Intel still had its factories. Right?» → титр гл. 4"),
    ('b20', 'curious', 249.254, 261.19, 'inc-thinking-music', {}, "гл. 4: чипы из крошечных переключателей; 10 нм — в 10 000 раз тоньше волоса"),
    ('b21', 'comedic', 261.19, 273.24, 'inc-sneaky-adventure', {}, "график едет: 2016 → 2017 → 2019; три года опоздания — «в чипах это целая жизнь»"),
    ('b22', 'curious', 273.24, 291.96, 'inc-mesmerizing-galaxy', {'gain_db': -2}, "вау: старые инструменты против EUV TSMC — имя на рисовом зерне с орбиты; «We bought the laser — …more coffee»"),
    ('b23', 'tension', 291.96, 306.81, 'inc-chase-pulse', {'gain_db': -3}, "TSMC ушла вперёд, снова опоздание, паника инвесторов, сила → слабость; BUT «customer was watching» → титр гл. 5"),
    ('b24', 'detective', 306.81, 325.44, 'inc-deadly-roulette', {}, "гл. 5: Apple с 2006 на Intel; WWDC 2020 «we're leaving»; M1 «Built by… TSMC»; Faster. Cooler. Battery."),
    ('b25', 'neutral', 325.44, 331.84, 'inc-crypto', {'gain_db': -1}, "в деньгах — несколько процентов; BUT «But in reputation?» — «Everyone saw it»"),
    ('b26', 'detective', 331.84, 341.23, 'inc-acid-trumpet', {}, "«we can do better without you»; бывший инженер: Apple — главный баг-репортёр Intel"),
    ('b27', 'comedic', 341.23, 345.87, 'inc-hackbeat', {}, "«Found another bug. — Thanks! — That's the last one. We're out.»"),
    ('b28', 'tension', 345.87, 356.551, 'inc-investigations', {'gain_db': -3}, "«So let's count»: телефон — missed, графика — missed, фабрики — behind, Apple — gone; нужен герой; BUT «called back an old one» → титр гл. 6"),
    ('b29', 'hope', 356.551, 393.944, 'inc-inspired', {}, "гл. 6: Гелсингер, 486-й, «chips for everyone», фабрика по найму, 20 млрд Аризона, Огайо, Европа, 100 млрд; «король снова на троне»"),
    ('b30', 'comedic', 393.944, 407.05, 'inc-sneaky-snitch', {'gain_db': -1.5, 'xf_in': .12}, "BUT «But a factory for hire needs one thing» — «Customers.»; клиентка: «…and also sell a chip against it? — …Yes.»"),
    ('b31', 'tension', 407.05, W('falls', 414.28, 's'), 'inc-chase-pulse', {'gain_db': -3, 'xf_out': .12}, "август 2024: −15 % сотрудников, 15 000 человек"),
    ('b32', 'crash', W('falls', 414.28, 's'), 419.01, 'inc-stay-the-course', {'xf_in': .12}, "обвал: акции −26 % за день (удар на «falls»), худший день за 50 лет"),
    ('b33', 'intrigue', 419.01, 427.11, 'inc-covert-affair', {'gain_db': -2}, "из Dow Jones после 1999; «Its replacement? — Nvidia.»"),
    ('b34', 'tension', 427.11, 437.43, 'inc-crypto', {'gain_db': -1}, "−19 млрд за год, Гелсингер ушёл — «спаситель продержался меньше телефонного контракта» → титр гл. 7"),
    ('b35', 'detective', 437.43, 454.37, 'inc-acid-trumpet', {}, "гл. 7: Лип-Бу Тан, холодное письмо; нет клиентов — нет фабрики; Германия и Польша заморожены"),
    ('b36', 'tension', 454.37, 463.69, 'inc-chase-pulse', {'gain_db': -3}, "Трамп: «highly CONFLICTED», требует отставки; через неделю — встреча в Белом доме"),
    ('b37', 'intrigue', 463.69, 476.44, 'inc-rising-tide', {'gain_db': -1}, "сделка, которой никто не ждал: государство покупает ~10 % Intel на деньги грантов"),
    ('b38', 'comedic', 476.44, 479.82, 'inc-sneaky-adventure', {}, "«как родитель, который дал денег — и въехал в свободную комнату»"),
    ('b39', 'intrigue', 479.82, 492.65, 'inc-phantom-from-space', {}, "SoftBank 2 млрд; ещё инвестор — Nvidia, 5 млрд; «Remember?» — теперь Nvidia покупает кусок Intel"),
    ('b40', 'comedic', 492.65, 495.42, 'inc-hackbeat', {'xf_out': .12}, "«Hi. I'm here to help. — …I hate this.»"),
    ('b41', 'curious', 495.42, 513.35, 'inc-digital-lemonade', {'gain_db': -1.5, 'xf_in': .12}, "BUT «But then, something strange happened» → гл. 8: агенты 2026, обычные процессоры — те, что делает Intel; спрос > предложения"),
    ('b42', 'intrigue', 513.35, 528.19, 'inc-spy-glass', {'gain_db': -1, 'xf_out': .3}, "апрель: Маск — Tesla на техпроцессе Intel; июнь: WSJ — Apple; Трамп подтверждает; «Apple and Intel? — Silence.» (музыка замолкает)"),
    ('b43', 'rally', 528.19, 544.3, 'inc-cut-and-run', {'hit': {'film': W('up', 528.77, 's'), 'src': 65.53}, 'xf_in': .3, 'xf_out': .12}, "РАЛЛИ: «up, and up, and up» — сильная доля раздела D на первое «up»; ×4 за полгода, $1000 → $4000; «Intel is back! — The chart!»"),
    ('b44', 'tension', 544.3, 546.08, 'inc-stay-the-course', {'xf_in': .12}, "BUT «But a chart can go both ways.» — ралли обрывается на «But» → титр гл. 9"),
    ('b45', 'neutral', 546.08, 556.2, 'inc-bass-walker', {'gain_db': -1}, "гл. 9: 29 октября, квартал хороший, ЦОД +80 %"),
    ('b46', 'tension', 556.2, 568.01, 'inc-chase-pulse', {'gain_db': -3}, "прогноз слабее надежд, ПК дорожают из-за памяти, авария в Израиле −300 млн"),
    ('b47', 'comedic', 568.01, W('minus', 573.87, 's'), 'inc-sneaky-snitch', {'gain_db': -1.5, 'xf_out': .12}, "«Good news and bad news. — Good news first. — That was the good news.»"),
    ('b48', 'crash', W('minus', 573.87, 's'), 585.11, 'inc-stay-the-course', {'xf_in': .12}, "обвал: «minus twenty-nine percent» (удар на «minus»), $1000 → меньше $400, худший день с 1974"),
    ('b49', 'intrigue', 585.11, 598.56, 'inc-covert-affair', {'gain_db': -2}, "ноябрь: иск, увольнения; первый клиент — «Who is it? He won't say»; +16 % за день"),
    ('b50', 'comedic', 598.56, 604.671, 'inc-sneaky-adventure', {}, "«график — как мой пульс на фильме ужасов» → титр гл. 10"),
    ('b51', 'reflect', 604.671, 626.97, 'inc-dreamer', {'gain_db': -2}, "гл. 10: как Intel упустила всё — один вопрос «принесёт ли деньги прямо сейчас?»; iPhone? Nvidia? машины? (3 штампа); «every no was cheap»"),
    ('b52', 'tension', 626.97, 639.6, 'inc-crypto', {'gain_db': -1, 'xf_in': .12}, "«Until it wasn't.» — нет iPhone стоило 0, нет Nvidia сэкономило 20 млрд; через 20 лет пришёл счёт — «All at once.»"),
    ('b53', 'finale', 639.6, 653.479, 'inc-i-knew-a-guy', {'gain_db': -1.5, 'src_exact': round(154.92 - (651.479 - 639.6), 3), 'xf_out': 0, 'tail_fade': 1.5},
     "финал: «Intel runs on hope», камбэк или самое большое «no, thanks»?; тема канала, финальный аккорд (доля 154.92) — на последний план #322"),
]

S = [   # вид, слово, зачем
    ('joke', W('no', 4.225), "«Bitcoin? My sleep schedule? — No.»"),
    ('crash', W('worst', 17.08, 's'), "«its worst day since 1974» — обвал 30.10"),
    ('but', W('but', 53.71, 's'), "BUT #30 «But first — how do you get that big?»"),
    ('gag', W('everything', 74.62), "«Inside what? — Everything.»"),
    ('but', W('but', 101.6, 's'), "BUT #55 «But when you're the king for thirty years»"),
    ('gag', W('me', 124.65), "«How many phones could you possibly sell? — Trust me.»"),
    ('joke', W('pizza', 141.44), "«ate battery like a teenager eats pizza»"),
    ('but', W('but', 143.98, 's'), "BUT #77 «But Intel didn't just lose one phone»"),
    ('but', W('and', 158.26, 's'), "BUT #83 «And the next miss was even bigger»"),
    ('gag', W('exactly', 176.34), "«For a company that makes chips for video games? — Exactly.»"),
    ('joke', W('discount', 219.84), "«Bitcoin at one dollar — I'll wait for a discount»"),
    ('gag', W('pass', 238.21), "«Nothing yet. Just research. — Hard pass.»"),
    ('joke', W('hobby', 245.76), "«saying no to the future was basically Intel's hobby»"),
    ('but', W('but', 246.4, 's'), "BUT #125 «But at least Intel still had its factories. Right?»"),
    ('gag', W('coffee', 291.14), "«We bought the laser. — We bought… more coffee.»"),
    ('but', W('and', 304.49, 's'), "BUT #151 «And its most famous customer was watching»"),
    ('but', W('but', 328.71, 's'), "BUT #162 «But in reputation?»"),
    ('gag', W('out', 345.39), "«That's the last one. We're out.»"),
    ('but', W('and', 355.27, 's'), "BUT #177 «And it called back an old one»"),
    ('but', W('but', 393.94, 's'), "BUT #198 «But a factory for hire needs one thing»"),
    ('gag', W('yes', 406.06), "«…and also sell a chip against it? — …Yes.»"),
    ('crash', W('falls', 414.28, 's'), "«The stock falls twenty-six percent in a day»"),
    ('joke', W('nvidia', 426.18), "«Its replacement? — Nvidia.»"),
    ('joke', W('contracts', 436.93), "«lasted less time than most phone contracts»"),
    ('joke', W('room', 479.22), "«and then moves into your spare room»"),
    ('gag', W('this', 494.79), "«Hi. I'm here to help. — …I hate this.»"),
    ('but', W('but', 495.42, 's'), "BUT #245 «But then, something strange happened»"),
    ('gag', W('chart', 543.33), "«What changed? — The chart!»"),
    ('but', W('but', 544.3, 's'), "BUT #271 «But a chart can go both ways»"),
    ('gag', W('news', 572.15), "«Good news first. — That was the good news.»"),
    ('crash', W('minus', 573.87, 's'), "«The next day, minus twenty-nine percent»"),
    ('crash2', W('worst', 582.05, 's'), "«The worst day since 1974» (повтор хука)"),
    ('joke', W('movie', 603.2), "«my heart rate during a horror movie»"),
    ('but', W('until', 626.97, 's'), "поворот финала «Until it wasn't.»"),
    ('crash2', W('once', 638.72, 's'), "«the bill arrived. All at once.»"),
]

beds = []
for id_, mood, t0, t1, f, ex, why in B:
    d = {'id': id_, 'mood': mood, 't0': t0, 't1': t1, 'file': f, **ex}
    if 'hit' not in d and 'src_exact' not in d: d['src'] = 'auto'
    d['why'] = why; beds.append(d)
spec = {
    '_note': 'Музыка L004 по этапам повествования (MOOD_MAP.md). Собрано build_spec.py — не править руками. tools/music_v2.py -> out/full_v2/music.wav + out/master.wav. '
             't0/t1 — границы (начала фраз out/lines_fish.json или слово {w, near}); xf — кроссфейд вокруг границы (центр на t0), xf_in/xf_out 0.12 — резка на удар (BUT, обвал). '
             'src auto — ровный кусок трека с сильной доли, не повторяющий взятые; hit — сильная доля трека src попадает в кадр film. stings — мотивы по видам (motifs) на словах голоса; mutes — фон уходит.',
    'ref_lufs': -20.0,
    'mood_gain_db': {'intrigue': 0, 'detective': 0, 'neutral': -1.5, 'curious': 0.5, 'comedic': 0.5, 'tension': 0, 'crash': 1.0, 'rally': 1.0, 'hope': 0, 'reflect': -0.5, 'finale': 1.0},
    'beds': beds,
    'motifs': {
        'gag': {'file': 'inc-sneaky-snitch', 'src': 0.07, 'dur': 2.0, 'fade_out': 0.6, 'gain_db': -6.0, 'dip_db': -10, 'dip_s': 1.2,
                'why': 'первый такт Sneaky Snitch (пиццикато) — мотив гэгов канала, как в L003, но на 6 дБ громче'},
        'joke': {'file': 'inc-loping-sting', 'src_exact': 0.0, 'dur': 1.4, 'fade_out': 0.5, 'gain_db': -6.0, 'dip_db': -10, 'dip_s': 1.0,
                 'why': 'начало Loping Sting (бодрый юмористический стинг) — на конце шутки рассказчика'},
        'but': {'file': 'inc-mystery-sting', 'src_exact': 0.28, 'dur': 1.8, 'fade_out': 0.9, 'gain_db': -4.0, 'dip_db': -12, 'dip_s': 1.0,
                'why': 'удар Mystery Sting (тёмный, загадочный) — на каждом «But…»-повороте'},
        'crash': {'file': 'inc-danse-macabre-big-hit-1', 'src_exact': 0.48, 'dur': 3.0, 'fade_out': 1.5, 'gain_db': 0.0, 'dip_db': -14, 'dip_s': 1.5,
                  'why': 'тяжёлый оркестровый удар — обвал акции'},
        'crash2': {'file': 'inc-danse-macabre-big-hit-2', 'src_exact': 0.18, 'dur': 2.4, 'fade_out': 1.2, 'gain_db': -3.0, 'dip_db': -12, 'dip_s': 1.2,
                   'why': 'удар полегче — повтор «worst day», «All at once»'},
    },
    'stings': [{'kind': k, 'at': at, 'why': why} for k, at, why in S],
    'mutes': [
        {'t0': 90.0, 't1': 91.9, 'db': -14, 'why': 'помощник поёт джингл «Bum, bum, bum, BUM» — музыка уступает'},
        {'t0': W('silence', 527.31, 's', -.08), 't1': 528.12, 'db': -40, 'why': '«Apple and Intel? — Silence.» — музыка замолкает на слове'},
    ],
    'duck': {'depth_db': -11.0, 'attack_ms': 60, 'release_ms': 450, 'hold_ms': 150, 'sting_depth_db': -2.0},
    'eq': {'peak_hz': 2500, 'gain_db': -3.0, 'q': 0.7},
    'xf_default': 1.5, 'guard_db': 9.0, 'guard_max_db': 12.0, 'sting_below_voice_db': 3.0, 'target_music_lufs': -25.0,
}
json.dump(spec, open(HERE / 'music_v2_spec.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'фонов {len(beds)}, стингов {len(S)} -> {HERE / "music_v2_spec.json"}')

# ---------- MOOD_MAP.md (из этой же таблицы; замеры — из out/full_v2/report.json, если сведено) ----------
import re
WORDS = json.load(open(HERE.parents[1] / 'animatic/words.json', encoding='utf-8'))['words']
nrm = lambda w: re.sub(r"[^a-z0-9$%]", '', w.lower().replace("'", ''))


def tt(x):
    if isinstance(x, (int, float)): return float(x)
    w = min((w for w in WORDS if nrm(w['w']) == nrm(x['w']) and abs(w['s'] - x['near']) < 3), key=lambda w: abs(w['s'] - x['near']))
    return w['e' if x.get('edge') == 'e' else 's'] + x.get('dt', 0)


mm = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
TITLE = {f: ' '.join(x.capitalize() for x in f[4:].split('-')) for f in {b['file'] for b in beds} | {m['file'] for m in spec['motifs'].values()}}
TITLE.update({'inc-i-knew-a-guy': 'I Knew a Guy', 'inc-cut-and-run': 'Cut and Run', 'inc-pixel-peeker-polka-slower': 'Pixel Peeker Polka - slower',
              'inc-phantom-from-space': 'Phantom from Space', 'inc-stay-the-course': 'Stay the Course',
              'inc-danse-macabre-big-hit-1': 'Danse Macabre - Big Hit 1', 'inc-danse-macabre-big-hit-2': 'Danse Macabre - Big Hit 2'})
MOODS = {'intrigue': 'интрига', 'detective': 'детектив', 'neutral': 'фон', 'curious': 'интересное', 'comedic': 'юмор', 'tension': 'напряжение',
         'crash': 'обвал', 'rally': 'разгон', 'hope': 'надежда', 'reflect': 'вывод', 'finale': 'финал'}
rep_p = HERE.parent / 'out' / 'full_v2' / 'report.json'
R = json.load(open(rep_p, encoding='utf-8')) if rep_p.exists() else None
lines = ['# L004 — карта настроений музыки', '',
         'Музыка идёт по этапам повествования (как L003 v2) и **меняется по блокам** (подача по Топлесу, `raw/research/2026-11-24-toples-delivery-study.md`',
         'разд. 6–7): граница — начало фразы (`out/lines_fish.json`), смена трека — равномощный кроссфейд 1.5 с с центром на границе; на «But…»-поворотах',
         'и обвалах — резка на удар (0.12 с) под стинг. Данные — `music_v2_spec.json` (собирает `build_spec.py`, эта страница — оттуда же), сборка —',
         '`../tools/music_v2.py` → `../out/master.wav`. **Рауан на слух не проверял.**', '',
         'Настроения: интрига, детектив (расследование, нуар), фон (ровное изложение), интересное («вау»-факты), юмор (гэги и простые смешные места),',
         'напряжение, обвал (после удара — спад: низкий гул Stay the Course), разгон (ралли акции), надежда (Гелсингер), вывод и финал.', '',
         '| время | настроение | трек | что в кадре / зачем |', '|---|---|---|---|']
for b in beds: lines.append(f"| {mm(tt(b['t0']))}–{mm(tt(b['t1']))} | {MOODS.get(b['mood'], b['mood'])} | {TITLE[b['file']]} | {b['why']} |")
KIND = {'gag': 'гэг (диалог)', 'joke': 'шутка рассказчика', 'but': 'BUT-поворот', 'crash': 'обвал', 'crash2': 'удар'}
VS = {round(x['t'], 1): x.get('vs_voice_db') for x in (R or {}).get('stings', [])}
lines += ['', '## Стинги и удары', '',
          'Пять видов (`motifs`): **гэг** — первый такт Sneaky Snitch (пиццикато, мотив гэгов канала с L003) на конце панчлайна диалога; **шутка** — начало',
          'Loping Sting на конце шутки рассказчика; **BUT** — удар Mystery Sting на слове «But…/And…/Until» поворота (картинка в этот момент — наезд-удар,',
          'в эффектах `whoosh.zoomin` + `hit.punch`); **обвал** — оркестровый удар Danse Macabre Big Hit 1 (+ в эффектах `hit.reveal` и спад `power.down`);',
          '**удар** — Big Hit 2. Под стингом фон прижат на 10–14 дБ. В L003 мотив гэгов стоял на −12 дБ к уровню фона и прижимался голосом на −3 дБ —',
          'его было плохо слышно; в L004 −6/−4/0 дБ и прижим −2 дБ, а страж держит самое громкое окно 400 мс стинга **не громче речи минус 3 дБ**.', '',
          '| время | вид | что | стинг к голосу, дБ |', '|---|---|---|---|']
for k, at, why in S:
    t = tt(at); lines.append(f"| {mm(t)} | {KIND[k]} | {why} | {VS.get(round(t, 1), '—')} |")
lines += ['', '## Музыка уходит', '']
for m in spec['mutes']: lines.append(f"- {mm(tt(m['t0']))}–{mm(tt(m['t1']))}: {m['db']} дБ — {m['why']}")
lines += ['', '## Уровни', '',
          'Каждый кусок выровнен к одному уровню (−20 LUFS до прижима; поправки настроения: фон −1.5, интересное/юмор +0.5, обвал/разгон/финал +1,',
          'вывод −0.5) и подрезан `gain_db` по опыту L003 (Chase Pulse и Investigations −3, Covert Affair −2, Sneaky Snitch −1.5, мелодичные новые',
          'треки −1…−1.5). Провал 2.5 кГц −3 дБ. Прижим по голосу −11 дБ (атака 60 мс, удержание 150 мс, отпуск 450 мс) + страж запаса: где в окне',
          '1.5 с запас голос − фон под речью < 9 дБ, фон прижимается ещё (до 12 дБ, только пока звучит голос). Цель музыки −25 LUFS (L003: −25.2).', '']
if R:
    V = R['voice_minus_music_under_speech_db']; E = R['ebur128']; G = R['music_rms_db_speech_vs_gaps']
    lines += [f"Замер (`../out/full_v2/report.json`): музыка {R['stem_lufs']['music']} LUFS, голос {R['stem_lufs']['voice']}, эффекты {R['stem_lufs'].get('sfx')},",
              f"подложки {R['stem_lufs'].get('amb')} LUFS; запас голоса под речью (окна 1.5 с, вся музыка со стингами) — медиана {V['median']}, p10 {V['p10']},",
              f"p5 {V['p5']} дБ, ≥ 8 дБ в {V['pct_ge_8db']} % окон; без окон со стингами — ≥ 8 дБ в {V['beds_only_pct_ge_8db']} % (p5 {V['beds_only_p5']} дБ);",
              f"музыка в паузах ≥ 1 с громче, чем под речью, на {round(G['gaps_median'] - G['speech_median'], 1)} дБ; мастер {E['I']} LUFS, {E['TP']} dBTP.",
              f"Срезано стражем стингов (время с — на сколько дБ): {', '.join(f'{t:.1f} — {o:.1f}' for t, o in R['stings_capped']) or 'ничего'}."]
else:
    lines += ['Замера ещё нет: `../tools/music_v2.py` не запускался.']
lines += ['', '## Sources', '', '- `production/L004/out/lines_fish.json`, `production/L004/animatic/words.json` — фразы и слова',
          '- `production/L004/script.md`, `production/L004/shotlist.md` (таблица «BUT-акценты») — сценарий и повороты',
          '- `raw/research/2026-11-24-toples-delivery-study.md` — подача по Топлесу (разд. 6–7)',
          '- `production/L003/sound/music/MOOD_MAP.md` — схема L003 v2']
(HERE / 'MOOD_MAP.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('MOOD_MAP.md')

# ---------- MUSIC.md: треки, лицензии, блок в описание (порядок — первое появление в ролике) ----------
LED = {x['id']: x for x in json.load(open(HERE / 'music_ledger.json', encoding='utf-8'))}
order = []
for f in [b['file'] for b in beds] + [spec['motifs'][k]['file'] for k, _, _ in S]:
    if f not in order: order.append(f)
NEW = {'inc-rising-tide', 'inc-digital-lemonade', 'inc-hackbeat', 'inc-cut-and-run', 'inc-inspired', 'inc-phantom-from-space', 'inc-pixel-peeker-polka-slower',
       'inc-loping-sting', 'inc-danse-macabre-big-hit-1', 'inc-danse-macabre-big-hit-2', 'inc-mystery-sting'}
uses = {f: sum(b['file'] == f for b in beds) for f in order}
st_uses = {f: sum(spec['motifs'][k]['file'] == f for k, _, _ in S) for f in order}
miss = [f for f in order if f not in LED or LED[f].get('license') != 'CC BY 4.0']
if miss: raise SystemExit(f'нет лицензии CC BY 4.0 в music_ledger.json: {miss}')
ml = ['# L004 — музыка: треки, лицензии, раскладка', '',
      'Музыка по этапам повествования и по блокам — карта `MOOD_MAP.md`, данные `music_v2_spec.json` (собирает `build_spec.py`), сборка `../tools/music_v2.py`',
      f'→ `../out/master.wav`. {len(order)} треков Kevin MacLeod (incompetech.com), все **CC BY 4.0**: коммерция и монетизация на YouTube разрешены,',
      'резать и сводить можно, обязательна строка автора в описании ролика (блок ниже). Реестр — `music_ledger.json` (адрес файла, ISRC, sha256,',
      'дата проверки лицензии). Файлы — `candidates/` (в git не кладём: `*.mp3` в .gitignore), анализ (темп, доли, громкость, полоса речи) — `analysis/`.',
      f'Новые для L004 (скачаны 2026-11-24, `../tools/music_fetch.py`): {", ".join(TITLE[f] for f in order if f in NEW)}; остальные — из L001–L003.',
      'Скачаны, но не вошли: Blip Stream (14 % энергии в полосе речи 1–4 кГц), Volatile Reaction (агрессивная медь 7/4 — спорит с голосом),',
      'Der Kleber Sting, Discovery Hit. **Рауан на слух не проверял.**', '',
      '| трек | фонов | стингов | BPM | тональность | полоса речи 1–4 кГц | новый |', '|---|---|---|---|---|---|---|']
for f in order:
    A = json.load(open(HERE / 'analysis' / f'{f}.json', encoding='utf-8')); sp = A.get('spectrum', {})
    band = sp.get('1_4k_share_pct') if isinstance(sp, dict) else None
    ml.append(f"| {TITLE[f]} | {uses[f]} | {st_uses[f]} | {A.get('tempo_bpm')} | {(A.get('key') or {}).get('key', '—') if isinstance(A.get('key'), dict) else A.get('key')} | "
              f"{f'{band:.1f} %' if band is not None else '—'} | {'да' if f in NEW else ''} |")
ml += ['', '## Блок в описание ролика', '', 'Перед публикацией сверить на https://incompetech.com/music/royalty-free/licenses/.', '', '```', 'Music (edited to fit the video):', '']
for f in order: ml += [LED[f]['attribution'], '']
ml[-1:] = ['```', '', '## Sources', '', '- `production/L004/sound/music/music_ledger.json` — адреса, ISRC, sha256, дата проверки лицензии',
           '- `production/L003/sound/music/MUSIC.md`, `production/L001/sound/music/MUSIC.md` — треки прошлых роликов и их замеры']
(HERE / 'MUSIC.md').write_text('\n'.join(ml) + '\n', encoding='utf-8')
print('MUSIC.md')
