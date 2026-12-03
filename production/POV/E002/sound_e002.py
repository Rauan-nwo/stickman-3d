# -*- coding: utf-8 -*-
# Звук E002. Общие функции и шина — в sound_head.py (взяты из E001/v3/sound_v3.py). Запуск: C:/dev/tools/sound-venv/Scripts/python.exe sound_e002.py
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sound_head.py'), encoding='utf-8').read())

# звуки разной длины складываются с дополнением тишиной (иначе numpy падает на «burst + tone»)
class Pad(np.ndarray):
    def __add__(s, o):
        if isinstance(o, np.ndarray) and o.ndim == 1 and s.ndim == 1 and len(o) != len(s):
            n = max(len(s), len(o)); x = np.zeros(n); x[:len(s)] = s; y = np.zeros(n); y[:len(o)] = o; return (x + y).view(Pad)
        return np.add(np.asarray(s), np.asarray(o)).view(Pad)
    __radd__ = __add__
_burst, _tone = burst, tone
def burst(*a): return np.asarray(_burst(*a)).view(Pad)
def tone(*a, **k): return np.asarray(_tone(*a, **k)).view(Pad)

# ---------- места по времени ----------
Z = [('f65h', 0, E['hook_cut']), ('f80', E['f80'], E['choice1_out']), ('sA', E['choice1_out'], E['f70']), ('f70', E['f70'], E['stairB']), ('sB', E['stairB'], E['f65']),
     ('f65', E['f65'], E['room']), ('room', E['room'], E['f60']), ('s60', E['f60'], E['street']), ('st', E['street'], E['end_cards'])]
def zone(x):
    for n, a, b in Z:
        if a <= x < b: return n
    return 'none'
zmask = lambda names, fade=.25: env([p for n, a, b in Z if n in names for p in [(a - 1e-3, 0), (a + fade, 1), (b - fade, 1), (b, 0)]] or [(0, 0), (DUR, 0)]) if any(n in names for n, a, b in Z) else np.zeros(N)
BLIND = (E['choice2_out'], E['door65'] + .6)
office_rev = Pedalboard([Reverb(room_size=.45, wet_level=.12, dry_level=.95, damping=.6)])
stair_rev = Pedalboard([Reverb(room_size=.82, wet_level=.3, dry_level=.85, damping=.3)])
room_rev = Pedalboard([Reverb(room_size=.2, wet_level=.08, dry_level=1, damping=.7)])
phone_fx = Pedalboard([HighpassFilter(320), LowpassFilter(3400), Compressor(threshold_db=-20, ratio=4), Distortion(drive_db=4)])
pa_fx = Pedalboard([HighpassFilter(400), LowpassFilter(3000), Distortion(drive_db=7), Reverb(room_size=.6, wet_level=.35, dry_level=.7)])
collar_fx = Pedalboard([LowpassFilter(2000), Gain(-1)])
smoke_fx = Pedalboard([LowpassFilter(1700), Reverb(room_size=.7, wet_level=.35, dry_level=.75)])
door_fx = Pedalboard([LowpassFilter(800), Reverb(room_size=.4, wet_level=.2, dry_level=.8)])

# ---------- голоса ----------
for lid, l in LN.items():
    x = st(mp3(os.path.join(HERE, 'voice', lid + '.mp3'))); who, t0, n = l['who'], l['t'], int(lid[1:]); z = zone(t0)
    if who == '911': put(vox, phone_fx(x, SR), t0, lu=-20, p=.2); continue
    blind = BLIND[0] <= t0 < BLIND[1]
    if n == 107: y = door_fx(x, SR)                                   # пожарный за дверью
    elif blind: y = collar_fx(x, SR) if who == 'SAM' else smoke_fx(x, SR)
    elif z in ('sA', 'sB', 's60'): y = stair_rev(x, SR)
    elif z == 'room': y = room_rev(x, SR)
    elif z == 'st': y = x
    else: y = office_rev(x, SR)
    lvl = {'SAM': -17.5, 'THEO': -18, 'DANA': -18.5, 'MARCO': -19, 'REYES': -18.5}[who]
    if n == 86: lvl = -21
    put(vox, y, t0, lu=lvl, p={'SAM': 0, 'THEO': .18, 'DANA': -.2, 'MARCO': -.25, 'REYES': .1}[who])
pa = st(mp3(os.path.join(HERE, 'voice', 'pa.mp3')))[:, :int(2.95 * SR)]; put(vox, pa_fx(pa, SR), E['pa'] + .1, lu=-22)   # оповещение здания обрывается на полуслове

# ---------- атмосфера ----------
w = rng.standard_normal(N)
power = env([(0, .5), (E['hook_cut'], .5), (E['f80'], 1), (E['chirp'], .8), (E['choice1_out'], 0), (E['f65'], 0), (E['f65'] + .3, 1), (E['room'], .7), (E['silence'], .45), (E['f60'], 0), (DUR, 0)])
hvac = lp(w, 260) * .6 + np.sin(2 * np.pi * 118 * t) * .12
put(amb, hvac * power * zmask(('f65h', 'f80', 'f65', 'room')), 0, lu=-44)
# шахта лестницы: гулкий воздух; лестница B — вентиляторы подпора до хлопка двери
shaft = lp(bp(w, 60, 500), 600) * (1 + .3 * np.sin(2 * np.pi * .21 * t))
put(amb, shaft * zmask(('sA', 'sB', 's60')), 0, lu=-42)
fans = (bp(w, 150, 1400) * (1 + .12 * np.sin(2 * np.pi * 7.3 * t)) + np.sin(2 * np.pi * 96 * t) * .25) * env([(0, 0), (E['doorB_pull'], 0), (E['doorB_pull'] + .5, 1), (E['door_slam'], 1), (E['door_slam'] + 1.6, 0), (E['f60'], 0), (E['f60'] + .5, .8), (E['street'], .8), (E['street'] + .1, 0), (DUR, 0)])
put(amb, fans, 0, lu=-37)
# огонь: низкий гул, растёт к 67-му, на спуске вслепую — рядом; в переговорке — за стеной
rumble = lp(w, 85) * (1 + .5 * np.sin(2 * np.pi * .37 * t) * np.sin(2 * np.pi * .13 * t + 1))
put(amb, rumble * env([(0, .5), (E['hook_cut'], .5), (E['f80'], 0), (E['thump'], 0), (E['thump'] + 2, .2), (E['choice1_out'], .25), (E['f72'], .35), (E['f70'], .3), (E['stairB'], .2), (E['heat'], .6), (E['choice2_out'], .6), (E['slap'], .7), (E['f65'], .4), (E['lost'], .6), (E['silence'], .7), (E['f60'], .5), (E['street'], .1), (E['end_cards'], 0), (DUR, 0)]), 0, lu=-27)
# дальняя сирена здания в шахтах: редкие гудки
horn = np.zeros(N)
for x in np.arange(E['choice1_out'], E['f65'], 2.4):
    if zone(x) in ('sA', 'sB'): i = int(x * SR); h = tone(520, .9, .05, .3) + tone(655, .9, .05, .3) * .6; horn[i:i + len(h)] += h[:max(0, N - i)]
put(amb, lp(Pedalboard([Reverb(room_size=.9, wet_level=.6, dry_level=.4)])(st(horn.astype(np.float32)), SR), 1800), 0, lu=-40)
# улица: сирены далеко (через стекло на 80-м и в переговорке) и рядом в финале
ph = np.cumsum(2 * np.pi * (700 + 250 * np.sin(2 * np.pi * .33 * t)) / SR); siren = np.sin(ph) * .6 + np.sin(ph * 2) * .15
far = env([(0, 0), (E['to_window'], 0), (E['look_down'], 1), (E['lobby'], .3), (E['choice1_out'], 0), (E['room'], 0), (E['window'], .7), (E['silence'], 1), (E['rescued'], .4), (E['f60'], 0), (DUR, 0)])
put(amb, lp(siren, 900) * far, 0, lu=-40)
put(amb, lp(siren, 2600) * zmask(('st',), .6), 0, lu=-30, p=.4)
idle = (lp(w, 140) * (1 + .5 * np.sin(2 * np.pi * 23 * t)) + np.sin(2 * np.pi * 46 * t) * .3) * zmask(('st',), .6); put(amb, idle, 0, lu=-32, p=-.3)
wind = np.cumsum(w) * .01; wind = wind - lp(wind, 3); put(amb, lp(bp(wind, 80, 500), 600) * zmask(('st',), .6), 0, lu=-34)
# толпа на лестнице A: шум шагов и голосов сверху
babble = bp(w, 300, 1800) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 1.7 * t))) * env([(0, 0), (E['lock_click'], 0), (E['crowd'], .6), (E['crowd'] + 2, 1), (E['stairA_end'], .7), (E['f72'], .25), (E['f70'], 0), (DUR, 0)])
put(amb, stair_rev(st(babble.astype(np.float32)), SR), 0, lu=-34)
# рация и капель у 60-го
radio = np.zeros(N)
for x in np.arange(E['f60'] + 1, E['street'] + 12, 3.3):
    i = int(x * SR); d = .5 + rng.random() * .7; c = bp(rng.standard_normal(int(d * SR)), 500, 2400) * (np.abs(np.sin(2 * np.pi * (4 + rng.random() * 3) * np.arange(int(d * SR)) / SR)) > .35); radio[i:i + len(c)] += c[:max(0, N - i)]
put(amb, radio, 0, lu=-36, p=-.4)
for x in np.arange(E['f60'], E['street'], .47): put(fx, tone(1500 + rng.random() * 900, .04, .002, .03), x + rng.random() * .2, db=-34, p=rng.random() - .5)

# ---------- «голова героя»: дыхание и шаги ----------
breaths(0, E['hook_cut'], 1.3, -29); breaths(E['f80'], E['thump'], 3.6, -44); breaths(E['thump'], E['choice1_out'], 2.6, -38)
breaths(E['choice1_out'], E['crowd'], 2.0, -35); breaths(E['crowd'], E['f72'], .8, -27, .36); breaths(E['f72'], E['f70'], 1.5, -32); breaths(E['f70'], E['stairB'], 1.6, -33)
breaths(E['stairB'], E['f67'], 2.2, -37); breaths(E['f67'], E['choice2_out'], 1.3, -30); breaths(E['collar'], E['door65'] + 1, 1.05, -24, .5)
breaths(E['f65'], E['dana_feet'], .9, -22, .5); breaths(E['dana_feet'], E['archive'], 2.2, -33); breaths(E['archive'], E['room'], 1.6, -30)
breaths(E['room'], E['phone_dies'], .9, -27, .36); breaths(E['phone_dies'], E['knock'], 2.4, -31, .6); breaths(E['knock'], E['street'], 1.6, -31); breaths(E['street'], E['end_cards'], 3.0, -36)
def carpet(a, b, period=.55, lu=-40):
    for k, x in enumerate(np.arange(a, b, period)): n = int(.12 * SR); put(fx, lp(rng.standard_normal(n), 420) * np.exp(-np.arange(n) / (SR * .03)), x, lu=lu, p=(-.1 if k % 2 else .1))
carpet(E['to_window'], E['to_window'] + 2.6); carpet(E['to_doorA'], E['to_doorA'] + 1.5); carpet(E['f70'], E['f70'] + 3); carpet(ls(52) + .8, E['stairB'], .34, -36)
carpet(ls(81) + 2.4, E['archive']); carpet(E['room'], E['into_room'] + 3, .36, -35); carpet(E['cooler'], E['cooler'] + 2.2, .42); carpet(E['under_door'], E['under_door'] + 1.5, .42); carpet(E['window'], E['window'] + 2.2, .5)
steps(E['crowd'], E['stairA_end'], .3, 'tile', -27); steps(E['down_fast'], E['valley_end'], .46, 'tile', -32); steps(E['steps1'], E['landing66'] + 1, .7, 'tile', -30); steps(ls(74) + .6, E['slap'], .78, 'tile', -30); steps(E['f60'], E['see60'], .5, 'tile', -30)
for x in np.arange(E['crowd'], E['stairA_end'], .19): put(fx, step('tile'), x + rng.random() * .05, lu=-36 - rng.random() * 4, p=rng.random() * 1.2 - .6)          # чужие ноги
for x in np.arange(E['crowd'], E['heels'] + .9, .3): put(fx, tone(2400, .03, .001, .02) + burst(.03, 1800, 5000, .006), x + .12, db=-30, p=-.3)                    # каблуки Даны
for x in np.arange(E['f60'], E['see60'], .5): put(fx, burst(.2, 300, 2500, .05), x + .05, db=-30)                                                           # шаги по воде
for x in np.arange(E['f80'], E['end_cards'], 3.1): put(fx, lp(burst(.25, 400, 2500, .09), 2500), x + rng.random(), db=-47 - rng.random() * 5)                      # одежда

# ---------- события ----------
vib = lambda: lp(rng.standard_normal(int(.35 * SR)), 180) * np.sin(np.linspace(0, np.pi, int(.35 * SR)))
for t0 in [E['marco_text'], E['marco_text2'], E['marco_text3'], E['delivered']]: put(fx, vib(), t0, db=-22, p=.25)
for k in range(int(1.8 * 9)): put(fx, burst(.02, 2000, 6000, .004), E['typing'] + k / 9 + rng.random() * .03, db=-36, p=.25)
for k in range(int(2.2 * 11)): put(fx, burst(.02, 2000, 6000, .004), E['text_marco'] + .5 + k / 11 + rng.random() * .03, db=-36, p=.25)
# кашель Марко за дверью — СНАЧАЛА слышно (хук и перед дверью), потом слабый стук
for t0 in [E['hook_cough'], E['hook_cough'] + .35, E['hook_cough'] + .8, E['arch_cough'], E['arch_cough'] + .35, E['arch_cough'] + .85]: put(fx, lp(cough(), 700), t0, db=-24, p=-.1)
n = int(.3 * SR); knockw = lp(rng.standard_normal(n), 300) * np.exp(-np.arange(n) / (SR * .03)) * 2
put(fx, knockw, E['hook_knock'] + .6, db=-24); put(fx, knockw, le(84) + .5, db=-24); put(fx, knockw, le(84) + .85, db=-24)
# 80-й: хлопок снизу (СНАЧАЛА слышно), сирена чирикает и глохнет
put(fx, burst(1.4, 22, 110, .35) * 4, E['thump'], db=-12)
put(fx, np.concatenate([tone(2900, .12), tone(3400, .12), tone(2900, .12), tone(3400, .08)]), E['chirp'], db=-24)
for k in range(5): put(fx, burst(.03, 1500, 4000, .006) + tone(900, .03, .001, .01) * .4, E['dana_button'] + .2 + k * .26, db=-28, p=.3)                                 # кнопка лифта
for k in range(2): put(fx, tone(440, .9, .02, .2) + tone(480, .9, .02, .2), E['ring'] + k * 1.4 - .2, db=-34, p=.2)                                            # гудки 911
for a in ('dial2',): put(fx, tone(440, .8, .02, .2) + tone(480, .8, .02, .2), E[a] + .3, db=-34, p=.2)
for k in range(3): put(fx, tone(620, .2), E['call_drop'] + .2 + k * .3, db=-32, p=.2)
# двери
def door(t0, heavy=True, db=-18): put(fx, burst(.5, 50, 500 if heavy else 900, .12) * 2 + burst(.12, 600, 3000, .02), t0, db=db)
put(fx, lp(bp(rng.standard_normal(int(1.2 * SR)), 200, 1500), 1500) * np.sin(np.linspace(0, np.pi, int(1.2 * SR))), E['doorA_open'], lu=-34)                  # дверь A приоткрыта
door(E['lock_click'], db=-14); put(fx, burst(.1, 800, 4000, .015) * 2, E['lock_click'] + .25, db=-16)                                                       # дверь и щелчок замка
for k in range(3): put(fx, burst(.1, 500, 3000, .02), E['dana_handle'] + k * .28, db=-22, p=.3)
for k in range(3): put(fx, burst(.1, 500, 3000, .02), E['try67'] + .4 + k * .3, db=-20, p=.2)
door(E['theo_doors'] + 1.3, db=-22); door(E['door_slam'], db=-15); door(E['f65'] + 1.6, db=-22); door(E['door_close'] + .9, False, -20)
n = int(1.6 * SR); put(fx, bp(rng.standard_normal(n), 150, 1800) * np.linspace(0, 1, n) ** 2, E['doorB_pull'] - .2, lu=-28)                                  # дверь B: ветер из щели
put(fx, burst(.12, 1500, 6000, .02) * 2 + burst(.6, 80, 500, .15), E['catch'] + .2, db=-22)                                                                 # споткнулась, подхватили
# пожарный: тяжёлые шаги и дыхательный аппарат — СНАЧАЛА слышно
def scba(a, b, lu=-31):
    for i, x in enumerate(np.arange(a, b, 1.9)): n = int(.8 * SR); s_ = bp(rng.standard_normal(n), 900 if i % 2 else 500, 3200) * np.sin(np.linspace(0, np.pi, n)) ** .7; put(fx, s_, x, lu=lu, p=.1); put(fx, burst(.04, 2500, 6000, .008), x + .82, db=-36)
scba(E['reyes_steps'], E['reyes_up'] + 3.4); scba(E['knock'] + .6, E['see60'], -33); scba(E['see60'], E['street'], -37)
for x in np.arange(E['reyes_steps'] + .3, E['reyes_in'] + 1.2, .62): put(fx, burst(.2, 50, 400, .05) * 2 + burst(.06, 1500, 4000, .012) * .5, x, db=-20)
for x in np.arange(E['reyes_up'], E['reyes_up'] + 3.4, .55): put(fx, burst(.2, 50, 400, .05) * 2, x, db=-22)
# 70-й: стул
n = int(.5 * SR); put(fx, bp(rng.standard_normal(n), 400, 2600) * np.linspace(1, .2, n), E['dana_chair'] + .2, lu=-34, p=.2)
# УДАР 1: стекло лопается ниже, потом волна жара по шахте
gl = burst(.9, 2500, 9000, .16) * 2; put(fx, stair_rev(st(lp(gl, 5000).astype(np.float32)), SR), E['glass'], db=-12)
n = int(2.4 * SR); put(fx, lp(rng.standard_normal(n), 220) * np.sin(np.linspace(0, np.pi, n)) ** .6 * 3 + bp(rng.standard_normal(n), 200, 900) * np.sin(np.linspace(0, np.pi, n)) ** 2, E['heat'], db=-9)
# спуск вслепую: сердце, звон в ушах, кашель Даны, туфли, ладонь по металлу
for x in np.arange(E['collar'], E['door65'] + .5, .66): put(fx, burst(.14, 30, 110, .04) * 3, x, db=-27); put(fx, burst(.12, 30, 110, .035) * 2, x + .21, db=-31)
ring = np.sin(2 * np.pi * 5600 * t) * env([(0, 0), (E['landing66'] + 1, 0), (E['woozy'] + 1.5, 1), (E['slap'], 1), (E['door65'] + .9, 0), (DUR, 0)]); put(fx, ring, 0, lu=-40)
for t0 in [E['cough'], E['cough'] + .3, E['cough'] + .8, E['landing66'] + 2.2, E['landing66'] + 2.5]: put(fx, lp(cough(), 1500), t0, db=-22, p=-.3)
for k, dt in enumerate([0, .22, .5, .72, 1.0]): put(fx, burst(.06, 900, 4000, .012), E['shoe_drop'] + dt, db=-22 - k * 2, p=-.4)
put(fx, slap(), E['landing66'] + 1.3, db=-16); put(fx, slap(), E['slap'] + .1, db=-13); door(E['door65'] + .5, db=-16)
# 65-й: струйка из решётки
n = int(3.2 * SR); put(fx, hp(rng.standard_normal(n), 2500) * np.linspace(0, 1, n), E['vent_wisp'], lu=-44)
# архив: ручка, удар в стеллаж, толкают вдвоём, огнетушитель-рычаг, вытаскивают
put(fx, burst(.12, 500, 3000, .02), E['handle'] + .4, db=-22); put(fx, burst(.5, 60, 600, .12) * 2, E['stuck'] + .2, db=-15)
n = int(2.6 * SR); put(fx, lp(bp(rng.standard_normal(n), 120, 900), 900) * (1 + .5 * np.sin(2 * np.pi * 4 * np.arange(n) / SR)) * np.sin(np.linspace(0, np.pi, n)) ** .5, E['push'] + .3, lu=-27)
put(fx, burst(.1, 1500, 5000, .02) * 2 + tone(700, .25) * .3, E['gap'] - .2, db=-20, p=.2)
for k in range(5): put(fx, burst(.25, 80, 500, .07), E['pull_out'] + .3 + k * .33, db=-20, p=k * .2 - .4)
put(fx, burst(1.4, 22, 110, .35) * 4, E['thump2'], db=-14)
# переговорка: кулер, мокрая ткань, скотч, папка, фонарик
for k in range(7): put(fx, tone(180 + rng.random() * 120, .12, .01, .08) * .8 + burst(.1, 300, 1200, .03), E['cooler'] + 2.3 + k * .15, db=-26, p=.3)
n = int(1.1 * SR); put(fx, bp(rng.standard_normal(n), 1500, 6000) * np.linspace(.3, 1, n), E['cooler'] + 2.3, lu=-36, p=.3)
for k in range(5): put(fx, lp(burst(.35, 200, 1800, .1), 1800), E['under_door'] + 1.8 + k * .5, db=-24)
for k in range(4):
    n = int(.55 * SR); f = np.linspace(2200, 3600, n); put(fx, np.sin(2 * np.pi * np.cumsum(f) / SR) * .15 * np.linspace(.4, 1, n) + hp(rng.standard_normal(n), 2500) * np.linspace(.3, 1, n) ** 2 * .9, E['tape'] + .5 + k * .8, lu=-27, p=-.3)
put(fx, burst(.2, 300, 2500, .05), E['vent'] + .9, db=-24, p=.4)
put(fx, tone(880, .12) + tone(440, .12), E['phone_dies'] - 1.2, db=-30, p=.2); put(fx, burst(.03, 1500, 5000, .004), E['phone_dies'], db=-24, p=.2)
# стук пожарных: три удара в дверь
for k in range(3): put(fx, burst(.25, 60, 700, .05) * 3, E['knock'] + k * .32, db=-9)
door(E['rescued'] - .3, False, -18)
# часы на карточках выбора
for c0 in [E['choice1'], E['choice2'], E['choice3']]:
    x = 0.0
    while x < 5.0: put(fx, burst(.04, 2000, 7000, .005), c0 + x, db=-24, p=.15); x += .9 - .1 * x

# ---------- музыка ----------
put(mus, music(theme(E['hook_cut'] + .3) + theme(E['end_cards'] + .6, 36), wet=.5, lpf=6500), 0, db=-14)
put(mus, music([(E['look_down'] + .6, 'piano', 74, 3, 30), (E['marco_text2'], 'piano', 73, 3, 30), (ls(31), 'cellos', 50, 5, 34), (E['call_drop'], 'cellos', 48, 5, 34), (E['dana_chair'], 'piano', 69, 4, 26), (E['vent_wisp'], 'cellos', 49, 6, 34), (E['thump2'], 'cellos', 48, 6, 38)], wet=.5), 0, db=-20)
pu = [(x, 'timp', 38, .35, 48 + i // 3) for i, x in enumerate(np.arange(E['crowd'], E['stairA_end'], 60 / 104))]; put(mus, music(pu, wet=.2), 0, db=-19)
vl = E['down_fast'] - 2; put(mus, music(chords(vl, DMAJ * 3), wet=.4) * env([(0, 0), (vl, 0), (vl + 1, 1), (E['valley_end'], 1), (E['glass'] - .05, 0), (DUR, 0)])[None], 0, db=-21)
dr = np.sin(2 * np.pi * 46 * t) + .35 * np.sin(2 * np.pi * 92 * t)
put(mus, dr * env([(0, .5), (E['hook_cut'], .5), (E['hook_cut'] + .1, 0), (E['heat'], 0), (E['smoke_rises'], .7), (E['choice2_in'], 1), (E['choice2_out'], .6), (E['slap'], 1), (E['door65'] + 1, 0), (E['lost'], 0), (E['choice3_in'], .9), (E['choice3_out'], 0), (DUR, 0)]), 0, db=-28)
ri = music([(E['room'], 'ctrem', 50, E['phone_dies'] - E['room'], 48), (E['under_door'], 'trem', 74, E['phone_dies'] - E['under_door'], 42), (E['vent'], 'trem', 81, E['phone_dies'] - E['vent'], 40)], wet=.3) * env([(0, 0), (E['room'], 0), (E['phone_dies'], 1), (E['phone_dies'] + .1, 0), (DUR, 0)])[None]
put(mus, ri, 0, db=-17)
pu3 = [(x, 'timp', 38, .35, 50 + i // 4) for i, x in enumerate(np.arange(E['room'], E['phone_dies'], 60 / 108))]; put(mus, music(pu3, wet=.2), 0, db=-17)
mo = E['see60']; put(mus, music(chords(mo, DMAJ * 4, 1.0, 34), wet=.45) * env([(0, 0), (mo, 0), (mo + 1.5, 1), (E['street_end'], 1), (E['end_cards'], 0), (DUR, 0)])[None], 0, db=-21)

# ---------- сведение ----------
mute = np.ones(N); a, b = int(E['silence'] * SR), int(E['knock'] * SR); mute[a:b] = np.interp(np.arange(b - a) / SR, [0, .6, 5.6, 6.0], [1, .12, .12, 1]); amb *= mute[None]; mus *= mute[None]   # «почти тишина» 6 с
bl = np.ones(N); bl[int(E['hook_cut'] * SR):int((E['hook_cut'] + .25) * SR)] = 0; amb *= bl[None]; fx *= bl[None]
endm = env([(0, 1), (E['end_cards'], 1), (E['end_cards'] + .3, 0), (DUR, 0)]); amb *= endm[None]
a, b = int(BLIND[0] * SR), int(BLIND[1] * SR); amb[:, a:b] = lp(amb[:, a:b], 1400)                                       # в дыму всё глухо
mix = amb + fx + mus + vox
mix = Pedalboard([Limiter(threshold_db=-1.5, release_ms=120)])(mix, SR)
g = -14 - lufs(mix); mix = Pedalboard([Gain(g), Limiter(threshold_db=-3, release_ms=80)])(mix, SR)
mix = mix[:, :int(DUR * SR)]; mix = mix * 10 ** ((-14 - lufs(mix)) / 20); mix = mix * min(1, 10 ** (-1.0 / 20) / np.abs(mix).max())
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'sound.wav'), mix.T, SR, subtype='PCM_24')
rms = lambda a, b: 20 * np.log10(np.sqrt((mix[:, int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
print('LUFS', round(lufs(mix), 1), 'peak', round(20 * np.log10(np.abs(mix).max()), 2))
mt = (np.abs(mus).max(0) > 10 ** (-60 / 20)); print('музыка звучит', round(100 * mt[: int(DUR * SR)].mean()), '% времени')
hi = hp(mix.mean(0), 2500, 4)
for nm, a, b in [('хук', 0, E['hook_cut']), ('офис', E['f80'], E['thump']), ('тревога', E['thump'], E['lobby']), ('911', E['dial'], E['to_plan']), ('лестница A', E['crowd'], E['stairA_end']), ('пожарный', E['f72'], E['f70']), ('70-й', E['f70'], E['stairB']),
                 ('долина', E['down_fast'], E['valley_end']), ('удар', E['glass'], E['heat'] + 3), ('вслепую', E['steps1'], E['slap']), ('65-й чисто', E['f65'], E['vent_wisp']), ('архив', E['archive'], E['lost']),
                 ('заделка', E['room'], E['phone_dies']), ('ПОЧТИ ТИШИНА', E['silence'] + .8, E['silence'] + 5.4), ('стук', E['knock'], E['knock'] + 2), ('60-й', E['see60'], E['street']), ('улица', E['street'], E['end_cards']), ('финал', E['end_cards'] + 1, DUR)]:
    print(f'  {nm:14s}{rms(a, b):6.1f} dB   верх {20 * np.log10(np.sqrt((hi[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9) - rms(a, b):6.1f}')
