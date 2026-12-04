# -*- coding: utf-8 -*-
# Звук E002 v2 «отец и сын» по timeline_v2.json. Общие функции и шина — sound_head.py (ЛЕНТА переопределяется здесь).
# Правила — raw/research/2026-12-01-documentary-sound-study.md (А1–25) и 2026-12-03-horror-sound-study.md:
#   одна тема-лейтмотив «отец и сын» и её вариации по состояниям (надежда, давление, горе, победа, память) вместо разных треков;
#   напряжение — пульсом и плотностью, не громкостью; перед главными ударами музыка ОБРЫВАЕТСЯ (не гаснет);
#   тишина — это room tone, а не ноль; голос — константа, музыка −18 дБ под речью с мягким дакингом; мастер −14 LUFS, пик ≤ −1 dBTP.
import os, json
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'sound_head.py'), encoding='utf-8').read().replace("'timeline.json'", "'timeline_v2.json'")
exec(src)

class Pad(np.ndarray):
    def __add__(s, o):
        if isinstance(o, np.ndarray) and o.ndim == 1 and s.ndim == 1 and len(o) != len(s):
            n = max(len(s), len(o)); x = np.zeros(n); x[:len(s)] = s; y = np.zeros(n); y[:len(o)] = o; return (x + y).view(Pad)
        return np.add(np.asarray(s), np.asarray(o)).view(Pad)
    __radd__ = __add__
_burst, _tone = burst, tone
def burst(*a): return np.asarray(_burst(*a)).view(Pad)
def tone(*a, **k): return np.asarray(_tone(*a, **k)).view(Pad)

Z = [('f80', 0, E['doorA']), ('sA', E['doorA'], E['f70']), ('f70', E['f70'], E['stairB']), ('sB', E['stairB'], E['door65']), ('f65', E['door65'], E['climax']), ('room', E['climax'], E['f60']), ('s60', E['f60'], E['street']), ('st', E['street'], E['end_q'])]
def zone(x):
    for n, a, b in Z:
        if a <= x < b: return n
    return 'none'
def zmask(names, fade=.4):
    pts = [(0, 0)]
    for n, a, b in Z:
        if n in names: pts += [(a - 1e-3, 0), (a + fade, 1), (b - fade, 1), (b, 0)]
    pts.append((DUR, 0)); pts.sort(); return env(pts)
BLIND = (E['tie'], E['door65'])
office_rev = Pedalboard([Reverb(room_size=.45, wet_level=.12, dry_level=.95, damping=.6)])
stair_rev = Pedalboard([Reverb(room_size=.82, wet_level=.3, dry_level=.85, damping=.3)])
room_rev = Pedalboard([Reverb(room_size=.2, wet_level=.08, dry_level=1, damping=.7)])
phone_fx = Pedalboard([HighpassFilter(320), LowpassFilter(3400), Compressor(threshold_db=-20, ratio=4), Distortion(drive_db=4)])
landline_fx = Pedalboard([HighpassFilter(300), LowpassFilter(3000), Distortion(drive_db=8), Compressor(threshold_db=-22, ratio=5)])
pa_fx = Pedalboard([HighpassFilter(400), LowpassFilter(3000), Distortion(drive_db=7), Reverb(room_size=.6, wet_level=.35, dry_level=.7)])
tie_fx = Pedalboard([LowpassFilter(2000), Gain(-1)])
smoke_fx = Pedalboard([LowpassFilter(1700), Reverb(room_size=.7, wet_level=.35, dry_level=.75)])
door_fx = Pedalboard([LowpassFilter(800), Reverb(room_size=.4, wet_level=.2, dry_level=.8)])

# ---------- голоса (если озвучка ещё не готова — пропускаются) ----------
VOX_DIR = os.path.join(HERE, 'voice2')
for lid, l in LN.items():
    f = os.path.join(VOX_DIR, lid + '.mp3')
    if not os.path.exists(f): continue
    x = st(mp3(f)); who, t0, n = l['who'], l['t'], int(lid[1:]); z = zone(t0)
    if who == '911': put(vox, phone_fx(x, SR), t0, lu=-20, p=.2); continue
    if who == 'MIA' and t0 < E['doorA']: put(vox, landline_fx(x, SR), t0, lu=-21, p=-.3); continue          # девочка в трубке проводного телефона
    if who == 'THEO' and E['call_dad'] <= t0 < E['look_card']: put(vox, phone_fx(x, SR), t0, lu=-20, p=.2); continue   # отец по телефону
    blind = BLIND[0] <= t0 < BLIND[1]
    if n in (102,): y = door_fx(x, SR)
    elif blind: y = tie_fx(x, SR) if who == 'SAM' else smoke_fx(x, SR)
    elif z in ('sA', 'sB', 's60'): y = stair_rev(x, SR)
    elif z == 'room': y = room_rev(x, SR)
    elif z == 'st': y = x
    else: y = office_rev(x, SR)
    lvl = {'SAM': -17.5, 'THEO': -18, 'DANA': -18.5, 'MIA': -18.5, 'REYES': -18.5, 'ROSA': -17}[who]
    if who == 'THEO' and blind and t0 > E['find_theo']: lvl = -20                                                  # слабый голос
    put(vox, y, t0, lu=lvl, p={'SAM': 0, 'THEO': .18, 'DANA': -.2, 'MIA': -.15, 'REYES': .1, 'ROSA': -.3}[who])
pa_f = os.path.join(HERE, 'voice', 'pa.mp3')
if os.path.exists(pa_f): pa = st(mp3(pa_f))[:, :int(2.95 * SR)]; put(vox, pa_fx(pa, SR), E['pa'] + .1, lu=-22)

# ---------- room tone: никогда не ноль ----------
w = rng.standard_normal(N)
power = env([(0, 1), (E['pa'], .8), (E['doorA'], 0), (E['door65'], 0), (E['door65'] + .3, 1), (E['climax'], .8), (E['silence'], .45), (E['f60'], 0), (DUR, 0)])
put(amb, (lp(w, 260) * .6 + np.sin(2 * np.pi * 118 * t) * .12) * power * zmask(('f80', 'f65', 'room')), 0, lu=-42)
put(amb, lp(bp(w, 60, 500), 600) * (1 + .3 * np.sin(2 * np.pi * .21 * t)) * zmask(('sA', 'sB', 's60')), 0, lu=-40)
put(amb, (bp(w, 150, 1400) * (1 + .12 * np.sin(2 * np.pi * 7.3 * t)) + np.sin(2 * np.pi * 96 * t) * .25) * env([(0, 0), (E['doorB_pull'], 0), (E['doorB_pull'] + .5, 1), (E['door_slam'], 1), (E['door_slam'] + 1.6, 0), (DUR, 0)]), 0, lu=-34)   # вентиляторы подпора — смолкают на хлопке
rumble = lp(w, 85) * (1 + .5 * np.sin(2 * np.pi * .37 * t) * np.sin(2 * np.pi * .13 * t + 1))
put(amb, rumble * env([(0, 0), (E['thump'], 0), (E['thump'] + 2, .2), (E['doorA'], .3), (E['f72'], .4), (E['f70'], .3), (E['stairB'], .2), (E['heat'], .7), (E['tie'], .9), (E['door65'], .5), (E['climax'], .6), (E['silence'], .75), (E['f60'], .5), (E['street'], .1), (E['end_q'], 0), (DUR, 0)]), 0, lu=-27)
ph = np.cumsum(2 * np.pi * (700 + 250 * np.sin(2 * np.pi * .33 * t)) / SR); siren = np.sin(ph) * .6 + np.sin(ph * 2) * .15
put(amb, lp(siren, 900) * env([(0, 0), (E['to_window'], 0), (E['look_down'], .6), (E['look_down'] + 6, .6), (E['look_down'] + 10, 0), (E['window'], 0), (E['window'] + 1, .5), (E['window'] + 9, 0), (DUR, 0)]), 0, lu=-46)   # сирена внизу — только когда смотрим в окно (приёмка: «надоедает»)
put(amb, lp(siren, 2600) * env([(0, 0), (E['street'], 0), (E['street'] + 1, 1), (E['street'] + 14, 1), (E['street'] + 22, .25), (DUR, .25)]), 0, lu=-37, p=.4)
put(amb, (lp(w, 140) * (1 + .5 * np.sin(2 * np.pi * 23 * t)) + np.sin(2 * np.pi * 46 * t) * .3) * zmask(('st',), .8), 0, lu=-33, p=-.3)
wind = np.cumsum(w) * .01; wind = wind - lp(wind, 3); put(amb, lp(bp(wind, 80, 500), 600) * zmask(('st',), .8), 0, lu=-35)
babble = bp(w, 300, 1800) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 1.7 * t))) * env([(0, 0), (E['lock_click'], 0), (E['descend'], .7), (E['crowd'], 1), (E['silence_steps'], .3), (E['f72'], 0), (DUR, 0)])
put(amb, stair_rev(st(babble.astype(np.float32)), SR), 0, lu=-35)
radio = np.zeros(N)
for x in np.arange(E['f60'] + 1, E['street'] + 10, 3.3):
    i = int(x * SR); d = .5 + rng.random() * .7; c = bp(rng.standard_normal(int(d * SR)), 500, 2400) * (np.abs(np.sin(2 * np.pi * (4 + rng.random() * 3) * np.arange(int(d * SR)) / SR)) > .35); radio[i:i + len(c)] += c[:max(0, N - i)]
put(amb, radio, 0, lu=-37, p=-.4)

# ---------- голова героя: дыхание, шаги ----------
# живая одышка на лестницах (приёмка 2026-12-04: «реальные звуки дыхания, отдышки») — запись CC0 OpenGameArt «Breathing Tired», production/POV/sfx/LICENSES.txt
import soundfile as _sf
_bx, _bsr = _sf.read(os.path.join(HERE, '..', 'sfx', 'breathing_tired_cc0.wav')); _bx = _bx.mean(1) if _bx.ndim > 1 else _bx
_bx = np.interp(np.arange(0, len(_bx) * SR / _bsr) * _bsr / SR, np.arange(len(_bx)), _bx); _bx = hp(_bx, 110); _bx = _bx / (np.abs(_bx).max() + 1e-9)
def _cut(a, b): seg = _bx[int(a * SR):int(b * SR)]; n = len(seg); i = np.arange(n); return seg * np.minimum(1, np.minimum(i, i[::-1]) / (.04 * SR))
_BR = [_cut(a, b) for a, b in [(0.0, 1.2), (1.15, 2.4), (2.35, 3.17)]]
_SAM = [(l['t'] - .2, l['t'] + l['dur'] + .1) for l in LN.values() if l['who'] == 'SAM']
def real_breaths(a, b, period, lu):
    t, last = a, -1
    while t < b:
        if not any(x <= t <= y for x, y in _SAM):
            k = int(rng.integers(len(_BR)))
            if k == last: k = (k + 1) % len(_BR)
            last = k; r = .94 + .12 * rng.random(); seg = _BR[k]; seg = np.interp(np.arange(0, len(seg), r), np.arange(len(seg)), seg)
            put(fx, seg.astype(np.float32), t, lu=lu + rng.uniform(-2, 2))
        t += period * (.88 + .24 * rng.random())
SFX = os.path.join(HERE, '..', 'sfx')
def _load(name):
    x, sr = _sf.read(os.path.join(SFX, name)); x = x.mean(1) if x.ndim > 1 else x
    x = np.interp(np.arange(0, len(x) * SR / sr) * sr / SR, np.arange(len(x)), x); return x / (np.abs(x).max() + 1e-9)
def _segs(x, rel=18, mn=.25, mx=1.6):
    w = int(.02 * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); d = 20 * np.log10(e + 1e-9); on = d > d.max() - rel; out = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[min(len(on) - 1, j):min(len(on), j + int(.15 * SR))].any(): j += 1
            if mn * SR < j - i < mx * SR: out.append(x[max(0, i - int(.05 * SR)):j])
            i = j
        else: i += 1
    return out
_BM = _segs(hp(_load('breath_male.wav'), 110)); _BR += [b * np.minimum(1, np.minimum(np.arange(len(b)), np.arange(len(b))[::-1]) / (.03 * SR)) for b in _BM]
_CY = [_load(f'cough_y{i}.wav') for i in range(1, 4)]
_STEPS = [_load(f'step_hard{i}.wav') for i in range(1, 5)]; _syn_step = step
def step(kind='tile'):   # живые шаги по бетону/плитке (CC0), снег и лёд — прежние
    if kind in ('snow', 'ice'): return _syn_step(kind)
    x = _STEPS[int(rng.integers(4))]; r = .94 + .12 * rng.random(); x = np.interp(np.arange(0, len(x), r), np.arange(len(x)), x)
    return (x * (.75 + .25 * rng.random())).astype(np.float32)
breaths(E['thump'], E['doorA'], 2.6, -38); real_breaths(E['doorA'], E['f72'], 1.15, -27); breaths(E['f72'], E['stairB'], 1.6, -33); real_breaths(E['stairB'] + 2, E['glass'], 1.4, -30); real_breaths(E['glass'], E['tie'], 1.15, -28)
real_breaths(E['tie'], E['door65'], 1.05, -24); breaths(E['door65'], E['vent_wisp'], .8, -23, .5); breaths(E['vent_wisp'], E['climax'], 2.2, -33); breaths(E['climax'], E['phone_dies'], .95, -28, .36); breaths(E['phone_dies'], E['knock'], 2.6, -32, .6)
def carpet(a, b, period=.55, lu=-40):
    for k_, x in enumerate(np.arange(a, b, period)): n = int(.12 * SR); put(fx, lp(rng.standard_normal(n), 420) * np.exp(-np.arange(n) / (SR * .03)), x, lu=lu, p=(-.1 if k_ % 2 else .1))
carpet(E['walk_in'], E['to_desk'] + 3.8); carpet(E['to_window'], E['to_window'] + 2.6); carpet(E['to_doorA'], E['doorA'], .4, -36); carpet(E['f70'], E['f70'] + 3); carpet(E['f70_cross'] + 1, E['stairB'], .34, -36)
carpet(E['to_break'], E['hand_door']); carpet(E['climax'], E['room_in'] + 1, .4, -36); carpet(E['cooler'], E['cooler'] + 2.2, .42); carpet(E['window'], E['window'] + 2.2, .5)
steps(E['descend'], E['f72'], .34, 'tile', -27); steps(E['down_fast'] + .8, E['theo_turns'], .46, 'tile', -31); steps(E['taps'], E['taps_stop'], .8, 'tile', -30); steps(E['go_down'], E['door65'], .7, 'tile', -30); steps(E['f60'], E['see60'], .5, 'tile', -30)
for x in np.arange(E['descend'], E['silence_steps'], .2): put(fx, step('tile'), x + rng.random() * .05, lu=-37 - rng.random() * 4, p=rng.random() * 1.2 - .6)   # чужие ноги

# ---------- события ----------
vib = lambda: lp(rng.standard_normal(int(.35 * SR)), 180) * np.sin(np.linspace(0, np.pi, int(.35 * SR)))
for t0 in [E['text_friend'], E['dana_text'], E['mia_dot']]: put(fx, vib(), t0, db=-22, p=.25)
for k_ in range(int(2.2 * 10)): put(fx, burst(.02, 2000, 6000, .004), E['text_friend'] + .3 + k_ / 10 + rng.random() * .03, db=-36, p=.25)
put(fx, burst(.25, 1800, 6000, .03) * .8, E['photo_plan'] + .4, db=-26, p=.25)                                                 # затвор камеры телефона
# стол: карточка в карман — шорох; кружка дрожит — СНАЧАЛА слышно удар снизу
put(fx, lp(burst(.3, 400, 3000, .08), 3000), E['card_pocket'] + .9, db=-30)
put(fx, burst(1.6, 22, 110, .4) * 4, E['thump'], db=-11); put(fx, np.concatenate([tone(2900, .12), tone(3400, .12), tone(2900, .08)]), E['coffee'] + .9, db=-26)
for k_ in range(5): put(fx, burst(.03, 1500, 4000, .006) + tone(900, .03, .001, .01) * .4, E['dana_button'] + .2 + k_ * .26, db=-28, p=.3)
for k_ in range(2): put(fx, tone(440, .9, .02, .2) + tone(480, .9, .02, .2), E['ring'] + k_ * 1.4 - .3, db=-34, p=.2)
# проводной телефон звонит (двойные трели) — главный поворот; перед ним музыка обрывается
ring = np.zeros(int(.4 * SR)); tt = np.arange(len(ring)) / SR; ring = (np.sin(2 * np.pi * 1180 * tt) + np.sin(2 * np.pi * 1400 * tt)) * (np.sin(2 * np.pi * 20 * tt) > 0)
for k_ in range(3): put(fx, ring, E['landline_ring'] + k_ * 1.1, db=-19, p=-.3); put(fx, ring, E['landline_ring'] + k_ * 1.1 + .45, db=-19, p=-.3)
put(fx, burst(.12, 300, 2500, .03), E['pickup'] - .2, db=-22, p=-.3)
# лестница A: дверь, замок, ручка
put(fx, burst(.5, 50, 500, .12) * 2 + burst(.12, 600, 3000, .02), E['lock_click'], db=-14); put(fx, burst(.1, 800, 4000, .015) * 2, E['lock_click'] + .25, db=-16)
# пожарный: шаги и дыхательный аппарат — СНАЧАЛА слышно
def scba(a, b, lu=-31):
    for i, x in enumerate(np.arange(a, b, 1.9)): n = int(.8 * SR); s_ = bp(rng.standard_normal(n), 900 if i % 2 else 500, 3200) * np.sin(np.linspace(0, np.pi, n)) ** .7; put(fx, s_, x, lu=lu, p=.1)
scba(E['reyes_steps'], E['reyes_up'] + 3); scba(E['knock'] + .6, E['f60'], -33); scba(E['see60'], E['street'], -37)
for x in np.arange(E['reyes_steps'] + .3, E['reyes_in'] + 1.2, .62): put(fx, burst(.2, 50, 400, .05) * 2, x, db=-20)
put(fx, burst(.5, 50, 500, .12) * 2, E['theo_doors'] + 1.3, db=-22)
n = int(1.6 * SR); put(fx, bp(rng.standard_normal(n), 150, 1800) * np.linspace(0, 1, n) ** 2, E['doorB_pull'] - .2, lu=-28)
put(fx, lp(burst(.4, 300, 2500, .1), 2500), E['theo_turns'] + .4, db=-30)                                                    # крышка контейнера
# УДАР 1: стекло ниже — волна жара
put(fx, stair_rev(st(lp(burst(.9, 2500, 9000, .16) * 2, 5000).astype(np.float32)), SR), E['glass'], db=-12)
n = int(2.4 * SR); put(fx, lp(rng.standard_normal(n), 220) * np.sin(np.linspace(0, np.pi, n)) ** .6 * 3 + bp(rng.standard_normal(n), 200, 900) * np.sin(np.linspace(0, np.pi, n)) ** 2, E['heat'], db=-9)
put(fx, burst(.5, 50, 500, .12) * 2, E['door_slam'], db=-15)
for k_ in range(3): put(fx, burst(.1, 500, 3000, .02), E['try67'] + .4 + k_ * .3, db=-20, p=.2)
# живой кашель (запись CC0 OpenGameArt «Old Man Cough», production/POV/sfx/LICENSES.txt): у Тео как есть, у Сэма выше и в ладонь (глуше)
_cx, _csr = _sf.read(os.path.join(HERE, '..', 'sfx', 'cough_cc0.ogg')); _cx = _cx.mean(1) if _cx.ndim > 1 else _cx
_cx = np.interp(np.arange(0, len(_cx) * SR / _csr) * _csr / SR, np.arange(len(_cx)), _cx); _cx = _cx / (np.abs(_cx).max() + 1e-9)
_CG = [_cut2 for _cut2 in [(_cx[int(a * SR):int(b * SR)]) for a, b in [(0.03, 1.36), (1.49, 2.19)]]]
def real_cough(t, lu, pitch=1.0, k=None, muffle=None, pan=0):
    seg = _CG[int(rng.integers(2)) if k is None else k]; seg = np.interp(np.arange(0, len(seg), pitch * (.97 + .06 * rng.random())), np.arange(len(seg)), seg)
    n = len(seg); i = np.arange(n); seg = seg * np.minimum(1, np.minimum(i, i[::-1]) / (.02 * SR))
    if muffle: seg = lp(seg, muffle)
    put(fx, seg.astype(np.float32), t, lu=lu, p=pan)
_free = lambda t, d=1.4: not any(x - .1 <= t <= y and True for x, y in [(l['t'], l['t'] + l['dur']) for l in LN.values()] if x - d < t < y)
_tc = E['descend'] + 2.0
while _tc < E['silence_steps'] - 1:
    pass   # (убрано по Рауану: №2 только у Тео на 67-м)
    _tc += 4.2 + 2.0 * rng.random()
real_cough(E['theo_cough'], -22, k=0, pan=.15); real_cough(E['theo_cough'] + 1.45, -24, k=1, pan=.15)   # Тео на 67-м
_tc = E['tie'] + 3.0
while _tc < E['door65'] - 1:
    if _free(_tc): put(fx, lp(_CY[int(rng.integers(3))], 1400).astype(np.float32), _tc, lu=-25)   # вслепую в дыму, сквозь галстук — молодой кашель №3–5
    _tc += 5.0 + 2.5 * rng.random()
# вслепую: вода на галстук, стук карточкой по перилам (тук… тук…), сердце, звон в ушах
for k_ in range(6): put(fx, burst(.08, 1500, 6000, .02), E['tie'] + .2 + k_ * .07, db=-30)
tapsnd = (tone(2350, .09, .001, .07) * .6 + tone(3520, .06, .001, .05) * .3 + burst(.04, 2000, 7000, .006))
for x in np.arange(E['taps'], E['taps_stop'], .9): put(fx, stair_rev(st(tapsnd.astype(np.float32)), SR), x, db=-20 - (x - E['taps']) * 1.2, p=-.2)
for x in [E['tap_near'], E['tap_near'] + .9]: put(fx, tapsnd, x, db=-16, p=-.1)
for x in np.arange(E['go_down'] + .5, E['door65'] - .5, 1.1): put(fx, stair_rev(st(tapsnd.astype(np.float32)), SR), x, db=-22 - (x - E['go_down']) * 2.2, p=-.3)   # стук отца всё тише
for x in np.arange(E['tie'], E['door65'], .66): put(fx, burst(.14, 30, 110, .04) * 3, x, db=-27); put(fx, burst(.12, 30, 110, .035) * 2, x + .21, db=-31)
put(fx, np.sin(2 * np.pi * 5600 * t) * env([(0, 0), (E['deep_smoke'], 0), (E['taps_stop'], 1), (E['find_theo'], .4), (E['go_down'], .8), (E['door65'] + .5, 0), (DUR, 0)]), 0, lu=-42)
put(fx, burst(.4, 60, 600, .1) * 2, E['door65'], db=-16); put(fx, burst(.5, 50, 500, .12) * 2, E['look_back'] + .4, db=-22)
n = int(3.0 * SR); put(fx, hp(rng.standard_normal(n), 2500) * np.linspace(0, 1, n), E['vent_wisp'], lu=-44)
put(fx, burst(.12, 500, 3000, .02), E['open_break'] + .2, db=-22)
for t0 in [E['call_dad'] + .6, E['call_dad'] + 2.0]: put(fx, tone(440, .9, .02, .2) + tone(480, .9, .02, .2), t0, db=-34, p=.2)
# переговорка: кулер, мокрая ткань, скотч, фонарик, гудки без ответа, телефон гаснет
for k_ in range(7): put(fx, tone(180 + rng.random() * 120, .12, .01, .08) * .8 + burst(.1, 300, 1200, .03), E['cooler'] + 2.0 + k_ * .15, db=-26, p=.3)
for k_ in range(5): put(fx, lp(burst(.35, 200, 1800, .1), 1800), E['under_door'] + 2.2 + k_ * .5, db=-24)
for k_ in range(3):
    n = int(.55 * SR); f = np.linspace(2200, 3600, n); put(fx, np.sin(2 * np.pi * np.cumsum(f) / SR) * .15 + hp(rng.standard_normal(n), 2500) * np.linspace(.3, 1, n) ** 2 * .9, E['mia_tape'] + .6 + k_ * .8, lu=-27, p=-.3)
for k_ in range(4): put(fx, tone(440, .9, .02, .2) + tone(480, .9, .02, .2), E['call_theo'] + .4 + k_ * 1.0, db=-32, p=.2)
put(fx, tone(880, .12) + tone(440, .12), E['phone_dies'] - .6, db=-30, p=.2); put(fx, burst(.03, 1500, 5000, .004), E['phone_dies'], db=-24, p=.2)
# песенка из наушника Мии — тихо, тонко, в одно ухо
song = music([(E['headphone'] + .4 + i * .45, 'piano', m, .5, 30) for i, m in enumerate([84, 86, 88, 84, 84, 86, 88, 84, 88, 89, 91])], wet=.1)
put(fx, Pedalboard([HighpassFilter(900), LowpassFilter(3500)])(song, SR), 0, db=-14, p=-.6)
for k_ in range(3): put(fx, burst(.25, 60, 700, .05) * 3, E['knock'] + k_ * .32, db=-9)                                        # три удара в дверь
put(fx, burst(.5, 50, 500, .12) * 2, E['rescued'] - .3, db=-18)
for x in np.arange(E['f60'], E['street'], .47): put(fx, tone(1500 + rng.random() * 900, .04, .002, .03), x + rng.random() * .2, db=-34, p=rng.random() - .5)   # капель
put(fx, lp(burst(.4, 300, 2500, .1), 2500), E['container'] + .3, db=-28)
for c0, c1 in [(E['choice1'], E['choice1_end']), (E['choice2'], E['choice2_end']), (E['choice3'], E['choice3_end'])]:
    x = 0.0
    while c0 + x < c1: put(fx, burst(.04, 2000, 7000, .005), c0 + x, db=-25, p=.15); x += .9 - .09 * x        # часы: выбор не ждёт

# ---------- музыка: тема «отец и сын» и её вариации ----------
FAM = [(74, .9), (78, .9), (81, 1.4), (79, .9), (78, 2.2)]                                       # D F# A G F# — 5 нот
def fam(t0, root=0, step=.62, vel=34, inst='piano'):
    ev = []; x = t0
    for m, d in FAM: ev.append((x, inst, m + root, d * step * 1.6, vel)); x += d * step
    return ev
MIN = [(74, .9), (77, .9), (81, 1.4), (79, .9), (77, 2.4)]                                       # то же в миноре (горе)
DMAJ = [(50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71])]
put(mus, music(theme(E['title'] + .2) + theme(E['end_q'] + .6, 36), wet=.5, lpf=6500), 0, db=-14)                        # знак канала
# (а) надежда: одинокое пиано в начале — тема отца ещё не узнана
put(mus, music(fam(E['to_desk'] + 2, vel=26) + [(E['card_pocket'] + .4, 'piano', 66, 3, 26)], wet=.45), 0, db=-22)
# странность после удара: одна низкая нота и виолончели
put(mus, music([(E['look_down'] + .6, 'cellos', 50, 5, 34), (E['theo_relief'], 'piano', 69, 3, 24), (E['mia_dot'], 'cellos', 49, 6, 36), (E['theo_stare'], 'cellos', 48, 7, 38)], wet=.5), 0, db=-21)
# (б) давление: тема сжата до двух нот поверх пульса — лестница A и спор
pu = [(x, 'timp', 38, .35, 46 + i // 5) for i, x in enumerate(np.arange(E['choice1'], E['silence_steps'], 60 / 100))]
put(mus, music(pu, wet=.2) * env([(0, 0), (E['choice1'], 0), (E['choice1'] + 1, 1), (E['lean'], .4), (E['descend'], 1), (E['silence_steps'], 1), (E['silence_steps'] + .05, 0), (DUR, 0)])[None], 0, db=-19)
put(mus, music([(x, 'pizz', 62 + (4 if i % 2 else 0), .3, 40) for i, x in enumerate(np.arange(E['descend'], E['silence_steps'], 60 / 100))], wet=.25), 0, db=-24)
# 72-й и 70-й (Рейес, пустой этаж): тихая тревога вместо 40 с пустоты — две долгие ноты виолончелей + редкие высокие ноты, глохнет к лестнице B
put(mus, music([(E['reyes_in'] - .5, 'cellos', 43, 18, 26), (E['reyes_up'] - 1, 'cellos', 41, 14, 26), (E['f70'] + .5, 'cellos', 38, 14, 24), (E['reyes_in'] + 6, 'trem', 79, 8, 20), (E['f70_walk'] + 3, 'piano', 74, 3, 18)], wet=.6)
    * env([(0, 0), (E['reyes_in'] - .5, 0), (E['reyes_in'] + 3, 1), (E['f70_cross'], .8), (E['stairB'] + 2, 0), (DUR, 0)])[None], 0, db=-24)
# (в) тепло на чистой лестнице: тема целиком, пиано + мягкие аккорды (пельмени)
vl = E['down_fast'] + 1; put(mus, music(chords(vl, DMAJ * 3) + fam(E['theo_turns'] + 1.0, vel=32) + fam(ls(56) - .4, vel=30), wet=.4) * env([(0, 0), (vl, 0), (vl + 1.5, 1), (E['quiet'] + 2, 1), (E['glass'] - .05, 1), (E['glass'], 0), (DUR, 0)])[None], 0, db=-20)   # обрыв на стекле
# дым и стук: гул и тремоло, растёт к «Dad?» и обрывается — тишина; после находки — тема в миноре (горе)
dr = np.sin(2 * np.pi * 46 * t) + .35 * np.sin(2 * np.pi * 92 * t)
put(mus, dr * env([(0, 0), (E['smoke_rises'], 0), (E['choice2'], .8), (E['taps'], 1), (E['taps_stop'], 1.1), (E['taps_stop'] + .05, 0), (E['find_theo'], 0), (E['find_theo'] + 2, .4), (E['door65'], .3), (E['door65'] + .5, 0), (DUR, 0)]), 0, db=-28)
grief = [(E['card_give'] + .4 + i * .8 * d / .9, 'piano', m, d * 1.4, 30) for i, (m, d) in enumerate(MIN)]
put(mus, music(grief + [(ls(71), 'cellos', 50, 8, 34), (ls(73), 'cellos', 45, 8, 32)], wet=.5), 0, db=-20)
put(mus, music([(E['go_down'], 'cellos', 50, 9, 30), (E['go_down'] + 2, 'trem', 74, 6, 30)], wet=.5) * env([(0, 0), (E['go_down'], 0), (E['go_down'] + 1, 1), (E['door65'], .6), (E['door65'] + .2, 0), (DUR, 0)])[None], 0, db=-22)
# 65, один: одна высокая нота — пусто; находка Мии — тема тихо, челеста-регистр (надежда)
put(mus, music([(E['f65'] + .5, 'piano', 81, 4, 22)] + fam(E['see_mia'] + .6, root=12, step=.55, vel=22), wet=.6), 0, db=-22)
# (г) кульминация: пульс + тремоло по слоям, обрыв на погасшем телефоне; 6 с почти тишины
ri = music([(E['climax'], 'ctrem', 50, E['phone_dies'] - E['climax'], 48), (E['under_door'], 'trem', 74, E['phone_dies'] - E['under_door'], 42), (E['window'], 'trem', 81, E['phone_dies'] - E['window'], 40)], wet=.3) * env([(0, 0), (E['climax'], 0), (E['phone_dies'], 1), (E['phone_dies'] + .05, 0), (DUR, 0)])[None]
put(mus, ri, 0, db=-17)
put(mus, music([(x, 'timp', 38, .35, 50 + i // 4) for i, x in enumerate(np.arange(E['climax'], E['phone_dies'], 60 / 108))], wet=.2), 0, db=-17)
put(mus, music(fam(E['answer_light'] + .2, step=.4, vel=40, inst='piano'), wet=.3), 0, db=-18)                                  # ответный свет — тема коротко вспыхивает
# «nobody on sixty-six»: стоп. Потом — тема в миноре на 60-м
put(mus, music([(ls(106), 'cellos', 48, 8, 30)] + [(ls(108) + i * .9, 'piano', m, d * 1.5, 26) for i, (m, d) in enumerate(MIN)], wet=.5), 0, db=-21)
# (д) победа: отец жив — тема целиком, полный состав, разрешение на тонике на последнем кадре
vt = E['find_dad'] + .3; put(mus, music(fam(vt, step=.7, vel=40) + chords(vt, DMAJ * 3, 1.0, 34) + fam(E['mia_shows'], step=.7, vel=38) + [(E['street_end'], 'cellos', 50, 6, 40), (E['street_end'], 'piano', 62, 6, 40)], wet=.45), 0, db=-18)

# ---------- сведение ----------
mute = np.ones(N); a, b = int(E['silence'] * SR), int(E['knock'] * SR); mute[a:b] = np.interp(np.arange(b - a) / SR, [0, .6, (b - a) / SR - .4, (b - a) / SR], [1, .14, .14, 1]); amb *= mute[None]; mus *= mute[None]   # «почти тишина»: room tone остаётся
a, b = int(BLIND[0] * SR), int(BLIND[1] * SR); amb[:, a:b] = lp(amb[:, a:b], 1400)
# мягкий дакинг музыки под речь: −5 дБ, атака ~100 мс, отпуск ~500 мс (по огибающей голосов)
# ---------- сквозная музыка-сопровождение (приёмка 2026-12-04: «фоновая композиция, атмосфера, как в кино») ----------
# по raw/research/2026-12-01-thriller-sound-study.md: ковёр струнных весь фильм; ужас «из низа» (педаль); остинато 1–2 ноты в напряжении,
# ступени каждые ~20 с; долины 20–40 с одним инструментом; обрыв (не затухание) перед главными ударами; финал одним куском
_w = [x for x in LN['l105']['words'] if 'obody' in x[0]]; NOBODY = LN['l105']['t'] + (_w[0][1] if _w else 1.6)   # музыка обрывается на «nobody»
MINP = [(38, [53, 57, 62]), (34, [53, 58, 62]), (41, [53, 57, 60]), (36, [52, 55, 60])]   # Dm  Bb  F  C
MAJP = [(38, [54, 57, 62]), (35, [54, 59, 62]), (43, [55, 59, 62]), (45, [54, 57, 61])]   # D  Bm  G  A
WARM = [(E['stairB'] + 4, E['glass']), (E['rescued'], E['f60']), (E['street'], DUR)]
warm = lambda x: any(a <= x < b for a, b in WARM)
pad = []
for i, x in enumerate(np.arange(0, DUR, 8.0)):
    root, ch = (MAJP if warm(x) else MINP)[i % 4]
    pad += [(x, 'cellos', root + 12, 8.6, 26)] + [(x + .15 * j, 'violas', m, 8.6 - .15 * j, 22) for j, m in enumerate(ch)]
padlvl = env([(0, .35), (E['to_window'], .45), (E['look_down'], .8), (E['landline_ring'] - .6, .8), (E['landline_ring'] - .55, 0), (E['pickup'] + 2, 0), (E['pickup'] + 5, .55),
              (E['choice1'], .9), (E['silence_steps'], 1), (E['silence_steps'] + .05, 0), (E['reyes_in'] + 6, 0), (E['reyes_in'] + 10, .4), (E['stairB'], .5), (E['stairB'] + 4, .55),
              (E['glass'] - .05, .55), (E['glass'], 0), (E['heat'] + 2, 0), (E['heat'] + 5, .9), (E['taps_stop'], 1), (E['taps_stop'] + .05, 0), (E['find_theo'] + 2, 0), (E['find_theo'] + 5, .6),
              (E['door65'], .5), (E['see_mia'], .45), (E['dad_ring'] - .5, .45), (E['dad_ring'] - .45, 0), (E['look_card'], 0), (E['look_card'] + 3, .6), (E['climax'], .9),
              (E['phone_dies'], 1), (E['phone_dies'] + .05, 0), (E['knock'], 0), (E['rescued'], .2), (E['rescued'] + 4, .5), (NOBODY, .5), (NOBODY + .04, 0), (E['f60'] + 1.5, 0), (E['f60'] + 4, .6), (E['see60'], .8),
              (E['street'] - .05, .8), (E['street'], 0), (E['street'] + 3, .7), (E['end_q'], 1), (E['end_q'] + 6, 0), (DUR, 0)])
put(mus, music(pad, wet=.6, lpf=5000) * padlvl[None], 0, db=-23)
# низкая педаль D (контрабас) — опасность: лестница A, дым, вслепую, кульминация, 60-й
DANGER = [(E['choice1'], E['silence_steps']), (E['heat'] + 2, E['taps_stop']), (E['climax'], E['phone_dies']), (E['f60'], E['street'] - .05)]
ped = [(x, 'contrabass', 26, 6.4, 34) for a, b in DANGER for x in np.arange(a, b - 1, 6.0)]
put(mus, music(ped, wet=.4) * env([(0, 0)] + sum([[(a, 0), (a + 2, 1), (b - .05, 1), (b, 0)] for a, b in DANGER], []) + [(DUR, 0)])[None], 0, db=-20)
# остинато пианино: две ноты + «неправильная» (Eb над D), плотность растёт ступенями по 20 с
ost = []
for a, b in DANGER:
    x, k = a + 1, 0
    while x < b - .5:
        stepn = int((x - a) // 20); dt = [.6, .45, .3, .3][min(3, stepn)]; m = [74, 69, 74, 75][k % 4] + (1 if stepn >= 3 and k % 8 == 7 else 0)
        ost.append((x, 'piano', m, .5, 20 + 3 * min(3, stepn))); x += dt; k += 1
put(mus, music(ost, wet=.45, lpf=3500), 0, db=-27)
ve = np.abs(vox).max(0); ve = lp(ve, 8); duck = 1 - .44 * np.clip(ve / (np.percentile(ve[ve > 1e-4], 70) if (ve > 1e-4).any() else 1), 0, 1)
mus *= lp(duck, 2)[None]
endm = env([(0, 1), (E['end_q'], 1), (E['end_q'] + .3, .2), (DUR, .2)]); amb *= endm[None]
# ---------- живые звуки (CC0, production/POV/sfx/LICENSES.txt) ----------
_tc = E['descend'] + 3.3                                                                  # Сэм: молодой кашель в рукав (поверх прежнего)
while _tc < E['silence_steps'] - 1:
    if _free(_tc): put(fx, lp(_CY[int(rng.integers(3))], 1800).astype(np.float32), _tc, lu=-28)
    _tc += 6 + 3 * rng.random()
_run = _load('crowd_run.wav')                                                             # соседи бегут по лестнице A — топот ниже, слева/справа
for k, (pn, off) in enumerate([(-.5, 0), (.45, 4.3)]):
    tt = E['descend'] + off
    while tt < E['silence_steps'] - 2:
        put(amb, lp(_run, 2500).astype(np.float32), tt, lu=-36, p=pn); tt += len(_run) / SR - .3
_tap = _load('tap_water.wav'); put(fx, (_tap[int(2 * SR):int(3.2 * SR)] * np.minimum(1, np.minimum(np.arange(int(1.2 * SR)), np.arange(int(1.2 * SR))[::-1]) / (.08 * SR))).astype(np.float32), E['cooler'] + 2.0, lu=-27)   # кран кулера
_DC = [_load(f'door_close{i}.ogg') for i in range(1, 5)]                                  # двери лестниц
for ev, lu in [('lock_click', -20), ('door_slam', -16), ('door65', -20), ('theo_doors', -24), ('open_break', -25)]:
    if ev in E: put(fx, _DC[int(rng.integers(4))].astype(np.float32), E[ev] + (.9 if ev == 'theo_doors' else 0), lu=lu)
_sir = _load('siren.wav'); _sl = np.tile(_sir, int(np.ceil(len(t) / len(_sir))) + 1)[:len(t)]   # живая сирена: окно, 65-й, улица
put(amb, lp(_sl, 3000) * env([(0, 0), (E['to_window'], 0), (E['look_down'], .5), (E['look_down'] + 8, 0), (E['window'], 0), (E['window'] + 1, .5), (E['window'] + 10, 0), (E['street'], 0), (E['street'] + .5, 1), (E['street'] + 15, 1), (E['street'] + 24, .2), (DUR, .2)]), 0, lu=-36, p=-.3)
# реакция Сэма «No… DAD!»: резкий вдох, сердце, звон в ушах (мир отдалился)
put(fx, hp(_load('gasp.wav'), 150).astype(np.float32), NOBODY + .25, lu=-22)
for k_, x_ in enumerate([.5, .78, 1.35, 1.63, 2.2, 2.48]):
    n_ = int(.16 * SR); hb = lp(rng.standard_normal(n_), 70) * np.exp(-np.arange(n_) / (SR * .035)) * (1 if k_ % 2 == 0 else .6); put(fx, hb.astype(np.float32), NOBODY + x_, lu=-20 - k_)
n_ = int(3.2 * SR); put(fx, (np.sin(2 * np.pi * 4300 * np.arange(n_) / SR) * np.linspace(1, 0, n_) ** 2 * .3).astype(np.float32), NOBODY + .3, lu=-40)
mix = amb + fx + mus + vox
mix = Pedalboard([Limiter(threshold_db=-1.5, release_ms=120)])(mix, SR)
mix = mix[:, :int(DUR * SR)]
for _ in range(3): mix = mix * 10 ** ((-14 - lufs(mix)) / 20); mix = Pedalboard([Limiter(threshold_db=-1.6, release_ms=80)])(mix.astype(np.float32), SR)
mix = mix * 10 ** ((-14 - lufs(mix)) / 20); mix = mix * min(1, 10 ** (-1.0 / 20) / np.abs(mix).max())
np.save(os.path.join(HERE, 'out', 'mus.npy'), np.asarray(mus, dtype=np.float32)[:, ::480]); np.save(os.path.join(HERE, 'out', 'vox.npy'), np.asarray(vox, dtype=np.float32)[:, ::480]) if 'vox' in dir() else None
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'sound_v2.wav'), mix.T, SR, subtype='PCM_24')
rms = lambda a, b: 20 * np.log10(np.sqrt((mix[:, int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
print('LUFS', round(lufs(mix), 1), 'peak', round(20 * np.log10(np.abs(mix).max()), 2), '| голоса:', sum(os.path.exists(os.path.join(VOX_DIR, f'l{i:03d}.mp3')) for i in range(1, len(LN) + 1)), 'из', len(LN))
mt = (np.abs(mus).max(0) > 10 ** (-60 / 20)); print('музыка звучит', round(100 * mt[: int(DUR * SR)].mean()), '% времени')
for nm, a, b in [('пять минут', 0, E['thump']), ('удар/окно', E['thump'], E['lobby']), ('звонок 65', E['landline_ring'], E['choice1']), ('лестница A', E['descend'], E['f72']), ('пельмени', E['theo_turns'], E['glass']),
                 ('удар 67', E['glass'], E['heat'] + 3), ('вслепую', E['taps'], E['taps_stop']), ('отец', E['find_theo'], E['choice3']), ('один', E['door65'], E['climax']), ('кульминация', E['climax'], E['phone_dies']),
                 ('ПОЧТИ ТИШИНА', E['silence'] + .8, E['knock'] - .5), ('60-й', E['see60'], E['street']), ('улица', E['street'], E['end_q']), ('финал', E['end_q'] + 1, DUR)]:
    print(f'  {nm:14s}{rms(a, b):6.1f} dB')
