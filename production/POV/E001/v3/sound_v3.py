# -*- coding: utf-8 -*-
"""Звук E001 v3 «−148°F: 12 Hours Locked Inside a Supermarket» по timeline.json.
Правила: raw/research/2026-12-04-pov-survival-craft-study.md (звук из головы героя: дыхание и одежда слышны всегда, 3 события
сначала слышно, сильных ударов ≤ 2, музыка ≤ 55 % времени, «почти тишина» 6 с) + 2026-12-03-horror-sound-study.md (сведение).
Инструменты — сэмплы VSCO2 CE (production/L007/sound/live.py). Запуск: C:/dev/tools/sound-venv/Scripts/python.exe sound_v3.py"""
import os, sys, json, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Reverb, PitchShift, HighpassFilter, LowpassFilter, Limiter, Gain, Distortion, Compressor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', '..', 'L007', 'sound'))
import live
SR = 48000; TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8')); E, LN = TL['ev'], TL['lines']
DUR = TL['dur']; N = int(DUR * SR) + SR; METER = pyln.Meter(SR); rng = np.random.default_rng(23)
t = np.arange(N) / SR
ls = lambda n: LN[f'l{n:03d}']['t']; le = lambda n: LN[f'l{n:03d}']['t'] + LN[f'l{n:03d}']['dur']

def st(x): return np.vstack([x, x]) if x.ndim == 1 else x
def lufs(x):
    x = st(x)
    if x.shape[1] < SR: x = np.tile(x, (1, int(np.ceil(SR / max(1, x.shape[1]))) + 1))   # короткий звук (< 0.4 с) измеритель не берёт и он шёл без выравнивания, на сырой громкости (ошибка 2026-12-04) — меряем на повторе
    try: return METER.integrated_loudness(x.T.astype(np.float64))
    except Exception: return -70
def pan(x, p): x = st(np.asarray(x, np.float32)); return x * np.array([[np.cos((p + 1) * np.pi / 4) * 1.414], [np.sin((p + 1) * np.pi / 4) * 1.414]], np.float32)
def put(b, x, t0, db=None, lu=None, p=0.0):
    x = pan(x, p)
    if lu is not None: l = lufs(x); x = x * 10 ** ((lu - l) / 20) if l > -60 else x
    if db is not None: x = x * 10 ** (db / 20)
    i = int(t0 * SR); n = min(x.shape[1], N - i)
    if n > 0 and i >= 0: b[:, i:i + n] += x[:, :n]
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def env(pts): ts, vs = zip(*pts); return np.interp(t, ts, vs)
def mp3(path): return np.frombuffer(subprocess.run(['ffmpeg', '-v', '0', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).copy()
def bus(): return np.zeros((2, N), np.float32)
def burst(d, f0, f1, dec): n = int(d * SR); return bp(rng.standard_normal(n), f0, f1) * np.exp(-np.arange(n) / (SR * dec))
def tone(f, d, a=.003, r=.05): n = int(d * SR); x = np.sin(2 * np.pi * f * np.arange(n) / SR); na, nr = int(a * SR), int(r * SR); x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr); return x
amb, fx, mus, vox = bus(), bus(), bus(), bus()

# ---------- места по времени ----------
FRZ = [(0, E['hook_cut']), (E['tom_in'], E['h4']), (E['h5'], E['door_out6'] + 1), (E['in_box8'], E['door_rip']), (E['pulled_in'], DUR)]
OUT = (E['wind'], E['door_shut'])
BACK = [(E['chain_boxes'], E['tom_in']), (E['h7'], E['in_box8']), (E['door_rip'], E['cross_ice'])]
inside = lambda t0, R: any(a <= t0 < b for a, b in R)
store_rev = Pedalboard([Reverb(room_size=.55, wet_level=.14, dry_level=.95, damping=.5)])
back_rev = Pedalboard([Reverb(room_size=.7, wet_level=.2, dry_level=.9, damping=.4)])
frz_rev = Pedalboard([Reverb(room_size=.12, wet_level=.07, dry_level=1, damping=.8)])
phone_fx = Pedalboard([HighpassFilter(320), LowpassFilter(3400), Compressor(threshold_db=-20, ratio=4), Distortion(drive_db=4)])
scarf_fx = Pedalboard([LowpassFilter(2200), Gain(-1)])                      # голос из-под шарфа
woozy_fx = Pedalboard([LowpassFilter(1500), Reverb(room_size=.5, wet_level=.4, dry_level=.7)])   # «как из-под воды» (угарный газ)
far_fx = Pedalboard([LowpassFilter(2600), Reverb(room_size=.85, wet_level=.5, dry_level=.5)])    # голос издалека в тёмном зале

# ---------- голоса ----------
for lid, l in LN.items():
    x = st(mp3(os.path.join(HERE, 'voice', lid + '.mp3'))); who, t0, n = l['who'], l['t'], int(lid[1:])
    woozy = E['knock1'] <= t0 < E['door_rip']
    if who == 'ALERT': put(vox, phone_fx(x, SR), t0, lu=-20, p=.25); continue
    if E['wind'] <= t0 < E['door_shut']: y = scarf_fx(x, SR) if who == 'RORY' else x
    elif woozy: y = woozy_fx(x, SR)
    elif n in (134, 135): y = far_fx(x, SR)
    else: y = (frz_rev if inside(t0, FRZ) else back_rev if inside(t0, BACK) else store_rev)(x, SR)
    lvl = {'RORY': -17.5, 'RAY': -18.5, 'DEE': -18.5, 'TOM': -19}[who]
    if n in (134,): lvl = -27
    if n in (135,): lvl = -22
    if n == 125: lvl = -21                                       # «Open.» — хрип
    put(vox, y, t0, lu=lvl, p={'RORY': 0, 'RAY': .18, 'DEE': -.2, 'TOM': -.3}[who])

# ---------- атмосфера ----------
w = rng.standard_normal(N)
power = env([(0, 0), (E['hook_cut'], 0), (E['title_end'], 1), (E['lights_half'], 1), (E['lights_half'] + 1.2, .4), (E['pop'] + .9, .4), (E['pop'] + 1.2, 0), (DUR, 0)])
hall = np.array([0 if inside(x, FRZ) else 1 for x in t[::4800]]).repeat(4800)[:N] * (t >= E['title_end']) * ~((t >= OUT[0]) & (t < OUT[1]))
hum = (np.sin(2 * np.pi * 120 * t) * .3 + np.sin(2 * np.pi * 240 * t) * .1 + lp(w, 300) * .5)
put(amb, hum * power * (.25 + .75 * hall), 0, lu=-45)
fridge = lp(w, 110) * (1 + .3 * np.sin(2 * np.pi * .3 * t)) + np.sin(2 * np.pi * 59 * t) * .2
put(amb, fridge * env([(0, 0), (E['title_end'], 0), (E['h0'], 1), (E['lights_half'], 1), (E['lights_half'] + 2.5, 0), (DUR, 0)]) * (.3 + .7 * hall), 0, lu=-44)
# ветер: за стеклом глухой, на улице — в лицо; растёт всю ночь
wn = np.cumsum(w) * .01; wn = wn - lp(wn, 3)
wind_in = lp(bp(wn, 120, 700) * (1 + .6 * np.sin(2 * np.pi * .11 * t) * np.sin(2 * np.pi * .07 * t + 1)), 900)
# метель на улице (правка Рауана 2026-12-04: прежний шум 200–2600 Гц был самым громким местом ролика и резал слух):
# низкое тело ветра + вой на трёх узких полосах, которые дышат порывами; верхов почти нет (шарф на лице)
def lfo(f, ph): return .5 + .5 * np.sin(2 * np.pi * f * t + ph)
gust = np.clip(.35 + .65 * lfo(.13, 0) * lfo(.31, 1.7) + .25 * lfo(.07, 3.1), 0, 1.2)
wind_out = lp(bp(wn, 60, 420), 500) * (.6 + .6 * gust)
for f0, lf, ph, g in [(310, .09, 0, .5), (470, .17, 2.1, .38), (690, .12, 4.0, .22)]: wind_out = wind_out + bp(w, f0 * .94, f0 * 1.06, 2) * lfo(lf, ph) ** 2 * gust * g * (np.abs(wn).mean() / .012)
wind_out = lp(wind_out + hp(w, 5000) * .004 * gust * (np.abs(wn).mean() / .012), 2200)
grow = env([(0, .7), (E['hook_cut'], .7), (E['title_end'], .06), (E['frost_sound'], .12), (E['h2'], .45), (E['h5'], .7), (E['h9'], 1), (DUR, .8)])
frz_m = np.array([.28 if inside(x, FRZ) else 1 for x in t[::4800]]).repeat(4800)[:N]
outm = env([(0, 0), (OUT[0], 0), (OUT[0] + .35, 1), (OUT[0] + 1.6, 1), (OUT[0] + 4.5, .42), (E['drag_back'], .42), (E['drag_back'] + 1.5, .55), (OUT[1], .5), (OUT[1] + .15, 0), (DUR, 0)])   # удар метели на выходе, через 4 с слух привыкает — тише + .16 * (env([(0, 0), (E['door_rip'], 0), (E['door_rip'] + .3, 1), (E['pulled_in'], .6), (E['door_shut10'] + .2, 0), (DUR, 0)]))
put(amb, wind_in * grow * frz_m * (1 - np.clip(outm, 0, 1)), 0, lu=-37)
put(amb, wind_out * outm, 0, lu=-27)
# комната-коробка: очень тихий тон + потрескивание свечей
candles = env([(0, 1), (E['hook_cut'], 1), (E['hook_cut'] + .05, 0), (E['lighter'] + 1.2, 0), (E['candles'] + 2, 1), (E['door_out6'], 1), (E['door_out6'] + .5, 0), (E['in_box8'], 0), (E['in_box8'] + .5, 1), (E['door_rip'], 1), (E['door_rip'] + .3, .2), (E['pulled_in'], .2), (E['door_shut10'], 1), (DUR, .6)])
crk = np.zeros(N)
for k in range(int(DUR * 5)):
    i = int(rng.random() * (N - 400)); crk[i:i + 200] += hp(rng.standard_normal(200), 2500) * np.exp(-np.arange(200) / 40) * rng.random()
put(amb, crk * candles + lp(w, 200) * .15 * candles, 0, lu=-40)
# радио магазина: своя рождественская мелодия; обрывается, когда встаёт питание
mel = [(74, .5), (76, .5), (78, 1), (81, .5), (78, .5), (76, 1), (74, .5), (73, .5), (71, 1), (74, 2)]
def song(dur, bpm=104):
    b = 60 / bpm; out = np.zeros((2, int((dur + 3) * SR)), np.float32); tt = 0.0
    while tt < dur:
        for m, d in mel:
            if tt >= dur: break
            x = live.sample('piano', m + 12, d * b * .9, 46); i = int(tt * SR); out[:, i:i + x.shape[1]] += x[:, :out.shape[1] - i]
            if int(tt / b) % 2 == 0: x2 = live.sample('piano', [50, 55, 57, 50][int(tt / (4 * b)) % 4], 2 * b, 34); out[:, i:i + x2.shape[1]] += x2[:, :out.shape[1] - i]
            tt += d * b
    return Pedalboard([HighpassFilter(300), LowpassFilter(3500), Reverb(room_size=.5, wet_level=.3)])(out, SR)
s0, s1 = E['title_end'], E['lights_half'] + .4
sg = song(s1 - s0 + 1)[:, :int((s1 - s0) * SR)]
gate = np.array([0 if (OUT[0] <= s0 + i / SR < OUT[1]) else 1 for i in range(0, sg.shape[1], 4800)]).repeat(4800)[:sg.shape[1]]
sg = sg * gate[None] * np.interp(np.arange(sg.shape[1]) / SR, [0, 1.5, s1 - s0 - .05, s1 - s0], [0, 1, 1, 0])[None]
put(amb, sg, s0, lu=-37, p=-.4)

# ---------- «голова героя»: дыхание, шаги, одежда ----------
def breath(d, k=1.0): n = int(d * SR); return (hp(lp(rng.standard_normal(n), 1900), 260) * np.sin(np.linspace(0, np.pi, n)) ** 2 * k).astype(np.float32)
def breaths(a, b, period, lu, d=.42):
    for x in np.arange(a, b, period): put(fx, breath(d * (.9 + .2 * rng.random())), x + rng.random() * .1, lu=lu)
breaths(0, E['hook_cut'], 1.5, -31); breaths(E['h0'], E['frost_sound'], 3.6, -44); breaths(E['frost_sound'], E['wind'], 3.0, -40)
breaths(E['wind'], E['door_shut'], .95, -29, .36); breaths(E['door_shut'], E['exhale1'] + 8, 1.0, -25, .5); breaths(E['lights_half'], E['h5'], 2.6, -36); breaths(E['h5'], E['pop'], 3.8, -40)
breaths(E['pop'], E['h7'], 1.3, -30); breaths(E['h7'], E['knock1'], 3.2, -37); breaths(E['knock1'], E['door_rip'], 2.4, -27, .7); breaths(E['door_rip'], E['h10'], 1.2, -27)
breaths(E['h10'], E['dark'], .7, -22, .34); breaths(E['dark'], E['pulled_in'], .9, -26, .4); breaths(E['pulled_in'], E['blink_morning'], 1.2, -28); breaths(E['blink_morning'], E['phone_dark'], 3.6, -40)
def step(kind='tile'):
    n = int(.13 * SR)
    if kind == 'snow': return (bp(rng.standard_normal(n), 900, 3500) * np.sin(np.linspace(0, np.pi, n)) ** .6 * .9 + lp(rng.standard_normal(n), 300) * np.exp(-np.arange(n) / (SR * .03))).astype(np.float32)   # скрип снега
    if kind == 'ice': return (hp(rng.standard_normal(n), 2200) * np.exp(-np.arange(n) / (SR * .012)) * .8 + lp(rng.standard_normal(n), 500) * np.exp(-np.arange(n) / (SR * .02)) * .5).astype(np.float32)
    return (lp(rng.standard_normal(n), 700) * np.exp(-np.arange(n) / (SR * .02)) + hp(rng.standard_normal(n), 3000) * np.exp(-np.arange(n) / (SR * .004)) * .3).astype(np.float32)
def steps(a, b, period=.56, kind='tile', lu=-36):
    for k, x in enumerate(np.arange(a, b, period)): put(fx, step(kind), x, lu=lu, p=(-.12 if k % 2 else .12))
steps(E['go_window'], E['go_window'] + 5.0); steps(E['to_door'], E['to_door'] + 1.1); steps(E['door_open'] + .4, E['run_out'] + .1, .5)
steps(E['run_out'], E['run_out'] + 3.0, .34, 'snow', -28); steps(E['drag_back'], E['drag_back'] + 3.2, .5, 'snow', -29); steps(E['drag_back'] + 3.2, E['drag_back'] + 4.5, .5)
steps(E['walk_freezer'], E['walk_freezer'] + 2.9); steps(E['h4'], E['walk_water'] + 3.4, .62); steps(E['push_cart'], E['push_cart'] + 3.0, .6)
steps(E['door_out6'], E['see_sprinkler'] + 2.2, .36, 'tile', -30); steps(E['see_sprinkler'] + 2.2, E['slip'], .32, 'tile', -28); steps(E['choice2_out'], E['take_bag'] + 2.2)
steps(E['step_out'], E['cross_ice'], .45, 'tile', -30); steps(E['cross_ice'], E['slip2'], .5, 'ice', -27); steps(E['slip2'] + 1.2, E['to_aisle9'] + 3.6, .46, 'ice', -27); steps(E['dark'] + 2, E['see_candle'] + 3.6, .82, 'ice', -30)
# одежда: шорох куртки при каждом повороте головы — редкий тихий шум
for x in np.arange(E['h0'], E['phone_dark'], 2.7): put(fx, lp(burst(.25, 400, 2500, .09), 2500), x + rng.random(), db=-46 - rng.random() * 5)

# ---------- события ----------
vib = lambda: lp(rng.standard_normal(int(.35 * SR)), 180) * np.sin(np.linspace(0, np.pi, int(.35 * SR)))
for t0 in [E['mom_text'], E['alert'], E['alert'] + .5, E['kid_text'], E['kid_text'] + .5, E['phone_alive']]: put(fx, vib(), t0, db=-22, p=.25)
put(fx, np.concatenate([tone(853, .2), tone(960, .2), tone(853, .2), tone(960, .2)]), E['alert'] + .05, db=-27, p=.25)                     # свой сигнал оповещения
put(fx, tone(1900, .09), E['scan'] + .3, db=-26, p=.2)                                                                                # сканер
for t0 in [E['tom_enters'] - .1, E['call_failed'] - 1.7]: put(fx, np.concatenate([tone(660, .18), tone(528, .3)]), t0, db=-30, p=-.2)   # дверной сигнал
for k in range(int(3.0 * 9)): put(fx, burst(.02, 2000, 6000, .004), E['typing'] + k / 9 + rng.random() * .03, db=-36, p=.25)
for k in range(3): put(fx, tone(620, .2), E['call_failed'] + k * .3, db=-33, p=.25)
# иней и лёд трещат — СНАЧАЛА слышно (frost_sound), потом видно
for a, b, dens, lv in [(E['frost_sound'], E['alert'], 16, -30), (E['alert'], E['h2'], 7, -37), (E['h3'], E['pop'], 4, -40), (E['h9'], E['blink_morning'], 5, -38), (0.1, E['hook_cut'], 6, -36)]:
    for k in range(int((b - a) * dens)): put(fx, burst(.015, 3000, 9000, .002), a + rng.random() * (b - a), db=lv - rng.random() * 8, p=rng.random() * 1.4 - .7)
# пикап: стартер СНАЧАЛА слышно
def crank(d=1.3):
    n = int(d * SR); x = np.sign(np.sin(2 * np.pi * 9 * np.arange(n) / SR)) * lp(rng.standard_normal(n), 500) * .7 + np.sin(2 * np.pi * 70 * np.arange(n) / SR) * .3
    return lp(x * np.interp(np.arange(n) / SR, [0, .1, d - .25, d], [0, 1, .8, 0]), 900)
for t0 in [E['starter1'], E['starter2'], E['starter2'] + 1.5]: put(fx, crank(), t0, lu=-33, p=-.5)
def cough(): n = int(.22 * SR); return bp(rng.standard_normal(n), 300, 2200) * np.exp(-np.arange(n) / (SR * .05))
for k, t0 in enumerate([E['tom_runs'] + 1.6, E['tom_runs'] + 1.95, E['tom_falls'] + .2, E['tom_falls'] + .6, E['tom_falls'] + 1.4]): put(fx, lp(cough(), 1200), t0, db=-30, p=-.3)
for k, t0 in enumerate([E['dee_coughs'], E['dee_coughs'] + .35, E['dee_coughs'] + .9, E['dee_laughs'] + .9, E['dee_laughs'] + 1.2]): put(fx, cough(), t0, db=-22, p=-.2)
# двери и рычаг
put(fx, burst(.18, 300, 2500, .04) + tone(140, .18) * .6, E['lever'] + .7, db=-18)
for t0, d in [(E['door_open'], 1.6), (E['door_shut'] + .8, .6), (E['tom_enters'] - .5, .5), (E['call_failed'] - 1.8, .6)]:
    n = int(d * SR); put(fx, lp(bp(rng.standard_normal(n), 200, 1800) * (1 + .4 * np.sin(2 * np.pi * 14 * np.arange(n) / SR)), 1800) * np.sin(np.linspace(0, np.pi, n)), t0, lu=-33)
put(fx, burst(.5, 50, 500, .14) * 2, E['door_shut'] + 1.3, db=-12)                                                                    # дверь захлопнулась
put(fx, burst(.5, 800, 5000, .12), E['glove'] + .9, db=-17, p=.3)                                                                    # варежка остаётся на металле
n = int(4.3 * SR); put(fx, lp(bp(rng.standard_normal(n), 200, 1500), 1500) * (1 + .5 * np.sin(2 * np.pi * 3 * np.arange(n) / SR)) * np.sin(np.linspace(0, np.pi, n)) ** .5, E['drag_back'] + .9, lu=-30)   # санки по снегу
put(fx, tone(880, .12) + tone(440, .12), E['phone_dies'] + .05, db=-30, p=.25); put(fx, burst(.03, 1500, 5000, .004), E['phone_off'] + .05, db=-24, p=.25)
# питание встаёт: гул вентиляции падает вниз; половина ламп
n = int(2.4 * SR); put(fx, np.sin(2 * np.pi * np.cumsum(np.linspace(110, 28, n)) / SR) * np.linspace(1, 0, n) + lp(rng.standard_normal(n), 300) * np.linspace(.6, 0, n), E['lights_half'], lu=-26)
for k in range(8): put(fx, burst(.25, 80, 500, .07), E['chain_boxes'] + .4 + k * .7, db=-24, p=(k % 2) * .6 - .3)                    # коробки наружу
n = int(3.0 * SR); cartn = bp(rng.standard_normal(n), 800, 4000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 11 * np.arange(n) / SR)))
for t0 in [E['h4'] + .2, E['walk_water'] + .4, E['push_cart']]: put(fx, cartn * np.sin(np.linspace(0, np.pi, n)), t0, lu=-36)
put(fx, burst(.12, 1500, 7000, .02), E['bottle_ice'] + .7, db=-24, p=.3)
for k in range(4): put(fx, burst(.25, 100, 700, .06), E['load_water'] + .3 + k * .65, db=-23, p=.3)
for k in range(3): put(fx, burst(.03, 2500, 8000, .004), E['lighter'] + .3 + k * .35, db=-24);
for t0 in [E['lighter'] + 1.2, E['lighter'] + 2.1, E['lighter'] + 3.0]: put(fx, lp(burst(.3, 300, 2500, .1), 2500), t0, db=-30)
# УДАР 1: лопнул спринклер — СНАЧАЛА слышно сквозь стену
b1 = burst(.8, 40, 900, .16) * 3; b2 = np.pad(burst(.25, 1500, 7000, .05), (0, len(b1) - int(.25 * SR)))
put(fx, lp(b1 + b2, 1400), E['pop'], db=-1)
al = (np.sign(np.sin(2 * np.pi * 24 * t)) > 0) * (np.sin(2 * np.pi * 2350 * t) * .6 + np.sin(2 * np.pi * 2900 * t) * .4)                # пожарный звонок
alg = env([(0, 0), (E['alarm'], 0), (E['alarm'] + .1, 1), (E['alarm'] + 2.5, 1), (E['alarm'] + 5, .35), (E['exhale6'], .3),   # звонок бьёт 2.5 с и уходит на фон — иначе 20 с резкого звона
             (E['exhale6'] + .15, 0), (DUR, 0)]) * np.array([.25 if inside(x, FRZ) else 1 for x in t[::4800]]).repeat(4800)[:N]
put(amb, lp(al, 3600) * alg, 0, lu=-27)
hiss = hp(w, 1500) * env([(0, 0), (E['pop'], 0), (E['pop'] + .3, 1), (E['thermo_36'], .7), (E['h7'], 0), (DUR, 0)]) * np.array([.2 if inside(x, FRZ) else .5 if x < E['see_sprinkler'] else 1 for x in t[::4800]]).repeat(4800)[:N]
put(amb, lp(hiss, 5500), 0, lu=-31)
n = int(.8 * SR); put(fx, hp(rng.standard_normal(n), 1800) * np.linspace(1, 0, n) ** 2 + burst(.8, 80, 400, .1) * 2, E['slip'] + .1, db=-13)   # скольжение, удар о стеллаж
for k in range(6): put(fx, burst(.15, 400, 3000, .04), E['slip'] + .5 + k * .12 + rng.random() * .05, db=-22, p=.4)                    # банки сыплются
for k in range(2): put(fx, lp(tone(1700 + 300 * k, .35), 3000) * .3 + burst(.35, 900, 2500, .1), E['valve'] + .4 + k * .7, db=-27)      # вентиль
put(fx, lp(burst(.6, 300, 3000, .18), 3000), E['dee_charcoal'] + .9, db=-24); put(fx, lp(burst(.6, 300, 3000, .18), 3000), E['take_bag'] + .6, db=-25)
put(fx, burst(1.2, 25, 120, .3) * 4, E['thud'], db=-14)                                                                               # морозобойный толчок
# стук ладонью по стали — СНАЧАЛА слышно
def slap(): n = int(.4 * SR); return lp(rng.standard_normal(n), 400) * np.exp(-np.arange(n) / (SR * .035)) * 2 + np.sin(2 * np.pi * 310 * np.arange(n) / SR) * np.exp(-np.arange(n) / (SR * .12)) * .5
for t0 in [.2 + ls(3) - 1.2, .55 + ls(3) - 1.2, E['knock1'], E['knock1'] + .38, E['knock2'], E['knock2'] + .38, E['woozy_open'] + .9, E['woozy_open'] + 1.3]: put(fx, slap(), t0, db=-12, p=-.4)
put(fx, burst(.25, 300, 2500, .05) + tone(120, .25) * .7, E['door_rip'], db=-10); put(fx, burst(1.2, 200, 3000, .3), E['door_rip'] + .9, db=-22, p=.5)   # ручка; противень по льду
put(fx, burst(.5, 50, 500, .14) * 2, E['door_shut10'], db=-13)
# УДАР 2: трещина по витрине
cr = burst(.5, 1800, 9000, .08) * 2; cr2 = np.pad(burst(1.2, 60, 300, .3), (0, 0)); put(fx, cr, E['crack'], db=-6, p=-.3); put(fx, cr2, E['crack'], db=-10)
for k in range(5): put(fx, lp(burst(.5, 300, 2500, .15), 2500), E['grab_bags'] + .5 + k * 1.05, db=-23, p=.3)                         # чехлы спальников
# сердце в темноте
for x in np.arange(E['dark'], E['see_candle'] + 2, .62): put(fx, burst(.14, 30, 110, .04) * 3, x, db=-27); put(fx, burst(.12, 30, 110, .035) * 2, x + .2, db=-31)
for t0 in [E['delivered'] + .2, E['mom_reply']]: put(fx, np.concatenate([tone(1320, .09), tone(1760, .16)]), t0, db=-26, p=.25)
# часы на карточках выбора: тик ускоряется
for c0 in [E['choice1'], E['choice2'], E['choice3']]:
    x = 0.0
    while x < 5.0: put(fx, burst(.04, 2000, 7000, .005), c0 + x, db=-24, p=.15); x += .9 - .1 * x

# ---------- музыка (≤ 55 % времени; ударов нет — удары диегетические) ----------
def music(events, wet=.35, lpf=None):
    b = np.zeros((2, N), np.float32)
    for (t0, inst, m, d, vel) in events:
        x = live.sample(inst, m, d, vel); i = int(t0 * SR); n = min(x.shape[1], N - i)
        if n > 0 and i >= 0: b[:, i:i + n] += x[:, :n]
    return Pedalboard([HighpassFilter(35)] + ([LowpassFilter(lpf)] if lpf else []) + [Reverb(room_size=.85, wet_level=wet, dry_level=1 - wet * .4, damping=.5)])(b, SR)
THEME = [(86, 1.0), (81, 1.0), (83, 2.2)]                                          # знак канала: три ноты
def theme(t0, vel=40): return [(t0 + sum(d for _, d in THEME[:i]) * .8, 'piano', m, d, vel) for i, (m, d) in enumerate(THEME)]
put(mus, music(theme(E['hook_cut'] + .3) + theme(E['end_cards'] + .6, 36), wet=.5, lpf=6500), 0, db=-14)
# странность: один инструмент, редкие ноты
put(mus, music([(E['frost_look'], 'piano', 74, 3, 30), (E['app'], 'piano', 73, 3, 30), (E['alert'] + 9, 'piano', 69, 4, 28), (E['starter2'], 'cellos', 50, 5, 34), (E['tom_falls'], 'cellos', 48, 6, 38)], wet=.5), 0, db=-20)
# пробежка: пульс (литавры тихо) + тремоло, обрыв на двери
pu = [(x, 'timp', 38, .35, 50 + i) for i, x in enumerate(np.arange(E['door_open'], E['door_shut'], 60 / 96))]
put(mus, music(pu, wet=.2), 0, db=-19)
tr = music([(E['wind'], 'ctrem', 50, E['door_shut'] - E['wind'], 46), (E['at_tom'], 'trem', 74, E['door_shut'] - E['at_tom'], 40)], wet=.3) * env([(0, 0), (E['wind'], 0), (E['door_shut'] - .3, 1), (E['door_shut'] + 1.3, 0), (DUR, 0)])[None]
put(mus, tr, 0, db=-22)
# вода: пульс возвращается, ступень вверх
pu2 = [(x, 'pizz', 38 + (2 if x > E['load_water'] else 0), .3, 46) for x in np.arange(E['h4'] + 1, E['push_cart'] + 3, 60 / 84)]
put(mus, music(pu2, wet=.25), 0, db=-22)
# долина: пианино pp, тема героя (ре мажор), 60 ударов
def chords(t0, seq, b_=1.0, vel=32):
    ev = []
    for i, (root, ch) in enumerate(seq): x = t0 + i * 4 * b_; ev.append((x, 'piano', root, 4 * b_, vel)); ev += [(x + j * .28, 'piano', m, 4 * b_ - j * .28, vel - 3) for j, m in enumerate(ch)]
    return ev
DMAJ = [(50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71])]
vl = E['shelter_rise']; put(mus, music(chords(vl, DMAJ * 3)[: int((E['valley_end'] + 2 - vl) / 4 * 4) + 40], wet=.4) * env([(0, 0), (vl, 0), (vl + 1, 1), (E['valley_end'] + 1.5, 1), (E['pop'] - .1, .0), (DUR, 0)])[None], 0, db=-21)
# пропан и спор: низкий гул, скрип металла
dr = np.sin(2 * np.pi * 46 * t) + .35 * np.sin(2 * np.pi * 92 * t)
put(mus, dr * env([(0, 0), (E['h7'], 0), (E['h7'] + 3, 1), (E['choice2_in'], 1.2), (E['choice2_out'], 0), (E['h8'], 0), (E['blink1_open'], .5), (E['h9'], .9), (E['knock1'], 1.0), (E['hand_on_handle'], .6), (E['silence'], 0), (DUR, 0)]), 0, db=-28)
put(mus, music([(E['h8'] + 2, 'cellos', 50, 6, 30), (E['blink1_open'] + 1, 'cellos', 49, 6, 30), (E['dee_leaves'], 'cellos', 48, 7, 32), (E['h9'], 'cellos', 51, 5, 36), (E['see_pan'], 'cellos', 50, 6, 40)], wet=.4), 0, db=-23)
# кульминация: нарастающий тон + пульс; в темноте — только сердце и тон
ri = music([(E['h10'], 'ctrem', 50, E['phone_off'] - E['h10'], 50), (E['cross_ice'], 'trem', 74, E['phone_off'] - E['cross_ice'], 44), (E['to_aisle9'], 'trem', 81, E['phone_off'] - E['to_aisle9'], 42)], wet=.3) * env([(0, 0), (E['h10'], 0), (E['phone_off'], 1), (E['phone_off'] + .1, 0), (DUR, 0)])[None]
put(mus, ri, 0, db=-15)
pu3 = [(x, 'timp', 38, .35, 54 + i // 2) for i, x in enumerate(np.arange(E['h10'], E['phone_off'], 60 / 110))]
put(mus, music(pu3, wet=.2), 0, db=-14)
sh = np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, E['dark'], E['see_candle'] + 3, DUR], [55, 55, 110, 110])) / SR) * env([(0, 0), (E['dark'], 0), (E['dark'] + 2, .6), (E['see_candle'] + 3, 1), (E['pulled_in'] + .5, 0), (DUR, 0)])
put(mus, sh, 0, db=-33)
# утро и развязка: пианино, затем тема
mo = E['grey_light']; put(mus, music(chords(mo, DMAJ * 4, 1.0, 34), wet=.45) * env([(0, 0), (mo, 0), (mo + 1.5, 1), (E['end_talk'], 1), (E['delivered'] + 2, .5), (E['phone_dark'], 0), (DUR, 0)])[None], 0, db=-20)

# ---------- сведение ----------
mute = np.ones(N); a, b = int(E['silence'] * SR), int(E['door_rip'] * SR); mute[a:b] = np.interp(np.arange(b - a) / SR, [0, .6, 5.6, 6.0], [1, .12, .12, 1])     # «почти тишина» 6 с
amb *= mute[None]; mus *= mute[None]
bl = np.ones(N); bl[int(E['hook_cut'] * SR):int((E['hook_cut'] + .25) * SR)] = 0                                                                # обрыв хука в чёрное
amb *= bl[None]; fx *= bl[None]
endm = env([(0, 1), (E['phone_dark'], 1), (E['phone_dark'] + .05, 0), (DUR, 0)]); amb *= endm[None]
mix = amb + fx + mus + vox
mix = Pedalboard([Limiter(threshold_db=-1.5, release_ms=120)])(mix, SR)
g = -14 - lufs(mix); mix = Pedalboard([Gain(g), Limiter(threshold_db=-3, release_ms=80)])(mix, SR)
mix = mix[:, :int(DUR * SR)]; mix = mix * 10 ** ((-14 - lufs(mix)) / 20); mix = mix * min(1, 10 ** (-1.0 / 20) / np.abs(mix).max())   # итог −14 LUFS (ограничитель pedalboard добавляет своё усиление)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'sound.wav'), mix.T, SR, subtype='PCM_24')
rms = lambda a, b: 20 * np.log10(np.sqrt((mix[:, int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
print('LUFS', round(lufs(mix), 1), 'peak', round(20 * np.log10(np.abs(mix).max()), 2))
mt = (np.abs(mus).max(0) > 10 ** (-60 / 20)); print('музыка звучит', round(100 * mt[: int(DUR * SR)].mean()), '% времени')
for nm, a, b in [('хук', 0, E['hook_cut']), ('смена', E['h0'], E['h1']), ('оповещение', E['alert'], E['starter1']), ('пробежка', E['wind'], E['door_shut']), ('выдох у двери', E['exhale1'] + 1, E['exhale1'] + 7), ('коробка', E['h3'], E['h4']),
                 ('долина', E['h5'], E['pop']), ('спринклер', E['pop'], E['pop'] + 2), ('пропан', E['h7'], E['choice2_in']), ('ожидание', E['h8'], E['knock1']), ('ПОЧТИ ТИШИНА', E['silence'] + .8, E['silence'] + 5.4),
                 ('дверь', E['door_rip'], E['door_rip'] + 2), ('кульминация', E['h10'], E['phone_off']), ('темнота', E['dark'] + 2, E['see_candle']), ('утро', E['grey_light'], E['tom_sits']), ('финал', E['end_cards'], DUR)]:
    print(f'  {nm:16s}{rms(a, b):6.1f} dB')

for nm, bb in [('amb', amb), ('fx', fx), ('mus', mus), ('vox', vox)]:
    a, b = int(190 * SR), int(195 * SR); print('  3:10, слой', nm, round(20 * np.log10(np.sqrt((bb[:, a:b] ** 2).mean()) + 1e-9) + g, 1), 'dB')
