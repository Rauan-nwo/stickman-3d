# -*- coding: utf-8 -*-
"""Звук E001 по timeline.json. Правила — raw/research/2026-12-03-horror-sound-study.md.
Инструменты — сэмплы VSCO2 CE (production/L007/sound/live.py). Запуск: C:/dev/tools/sound-venv/Scripts/python.exe sound_e001.py"""
import os, sys, json, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
from pedalboard import Pedalboard, Reverb, PitchShift, HighpassFilter, LowpassFilter, Limiter, Gain, Distortion, Compressor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'L007', 'sound'))
import live
SR = 48000; TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8')); E, LN = TL['ev'], TL['lines']
DUR = TL['dur']; N = int(DUR * SR) + SR; METER = pyln.Meter(SR); rng = np.random.default_rng(11)
ls = lambda i: LN[i]['t']; le = lambda i: LN[i]['t'] + LN[i]['dur']
t = np.arange(N) / SR

def st(x): return np.vstack([x, x]) if x.ndim == 1 else x
def lufs(x):
    try: return METER.integrated_loudness(st(x).T.astype(np.float64))
    except Exception: return -70
def pan(x, p): x = st(x); return x * np.array([[np.cos((p + 1) * np.pi / 4) * 1.414], [np.sin((p + 1) * np.pi / 4) * 1.414]], np.float32)
def put(b, x, t0, db=None, lu=None, p=0.0):
    x = pan(np.asarray(x, np.float32), p)
    if lu is not None: l = lufs(x); x = x * 10 ** ((lu - l) / 20) if l > -60 else x
    if db is not None: x = x * 10 ** (db / 20)
    i = int(t0 * SR); n = min(x.shape[1], N - i)
    if n > 0 and i >= 0: b[:, i:i + n] += x[:, :n]
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def env(tt, pts): ts, vs = zip(*pts); return np.interp(tt, ts, vs)
def mp3(path):
    raw = subprocess.run(['ffmpeg', '-v', '0', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def bus(): return np.zeros((2, N), np.float32)
amb, fx, mus, vox = bus(), bus(), bus(), bus()

# ---------- голоса ----------
store_rev = Pedalboard([Reverb(room_size=.55, wet_level=.14, dry_level=.95, damping=.5)])
dock_rev = Pedalboard([Reverb(room_size=.8, wet_level=.2, dry_level=.9, damping=.4)])
frz_rev = Pedalboard([Reverb(room_size=.15, wet_level=.08, dry_level=1, damping=.7)])
radio_fx = Pedalboard([HighpassFilter(450), LowpassFilter(3200), Distortion(drive_db=9), Gain(-6)])
phone_fx = Pedalboard([HighpassFilter(320), LowpassFilter(3400), Compressor(threshold_db=-20, ratio=4), Distortion(drive_db=4)])
glass_fx = Pedalboard([PitchShift(-.4), LowpassFilter(1100), Reverb(room_size=.6, wet_level=.35, dry_level=.7)])
def room_for(t0): return frz_rev if E['into_freezer'] <= t0 < E['back_front'] else dock_rev if E['go_dock'] <= t0 < E['into_freezer'] else store_rev
for lid, l in LN.items():
    x = st(mp3(os.path.join(HERE, 'voice', l['file'] if 'file' in l else lid + '.mp3')))
    who, t0 = l['who'], l['t']
    if who == 'ALERT': y = phone_fx(x, SR); put(vox, y, t0, lu=-21, p=.25)
    elif who == 'MOM':
        y = phone_fx(x, SR); y = y * np.where(rng.random(y.shape[1] // 2400 + 1) < .06, .15, 1).repeat(2400)[:y.shape[1]]; put(vox, y, t0, lu=-22, p=.25)
    elif who == 'DEE':
        if lid == 'd04': put(vox, glass_fx(x, SR), t0, lu=-24, p=-.1)
        else: y = radio_fx(x, SR); y = y + hp(rng.standard_normal(y.shape[1]), 2000) * .02; put(vox, y, t0, lu=-23, p=-.35 if lid in ('d03', 'd05') else .3)
    elif who == 'RAY': put(vox, room_for(t0)(x, SR), t0, lu=-19 if lid not in ('y15', 'y19', 'y16', 'y23') else -24, p=.15)
    else: put(vox, room_for(t0)(x, SR), t0, lu=-18 if lid not in ('r12',) else -23, p=0)
# мимик в финале: d05 из рации и голос за стеклом звучат вместе — копия той же фразы d04 «...let me in» из-за стекла
d4 = st(mp3(os.path.join(HERE, 'voice', 'd04.mp3'))); tail = d4[:, -int(1.1 * SR):]
put(vox, glass_fx(tail, SR), E['radio_echo'] + .02, lu=-27, p=-.05)

# ---------- атмосфера ----------
w = rng.standard_normal(N)
hum = (np.sin(2 * np.pi * 120 * t) * .3 + np.sin(2 * np.pi * 240 * t) * .1 + lp(w, 300) * .5)
nL = 32; lamp_t = [E['lamps_start'] + (E['last_lamp'] - E['lamps_start']) * i / (nL - 1) for i in range(nL)]
lamps_on = 1 - np.clip(np.searchsorted(np.array(lamp_t), t) / nL, 0, 1)
hum_g = lamps_on * (t < E['into_freezer']) + .35 * (t >= E['back_front'])
put(amb, hum * hum_g, 0, lu=-44)
fridge = lp(w, 120) * (1 + .3 * np.sin(2 * np.pi * .3 * t)) + np.sin(2 * np.pi * 59 * t) * .2
put(amb, fridge * env(t, [(0, .5), (E['into_freezer'], .5), (E['into_freezer'] + .1, 1.6), (E['back_front'], 1.6), (E['back_front'] + .1, .3), (DUR, .3)]), 0, lu=-42)
wind = bp(np.cumsum(w) * .01 - lp(np.cumsum(w) * .01, 3), 150, 900) * (1 + .6 * np.sin(2 * np.pi * .13 * t) * np.sin(2 * np.pi * .07 * t + 1))
wg = env(t, [(0, .05), (E['ray_window'], .1), (E['frost_covers'], .5), (E['gate_open'], .6), (E['gate_open'] + .2, 3.0), (E['gate_slam'], 3.0), (E['gate_slam'] + .05, .5), (E['gate_slam'] + 1.2, .06), (E['silence4'] + 4, .06),
              (E['lamps_start'], .5), (E['into_freezer'], .5), (E['into_freezer'] + .1, .12), (E['back_front'], .12), (E['back_front'] + .1, .7), (E['end_black'], .7), (E['end_black'] + .02, 0), (DUR, 0)])
put(amb, lp(wind, 1400) * wg, 0, lu=-40)
# ---------- радио магазина: своя рождественская мелодия (шкатулка + пианино), замедляется и умолкает ----------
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
s0, s1 = E['store'] - 6, E['frost_covers'] + 1.5
sg = song(s1 - s0 + 2)
from_i = np.arange(sg.shape[1]) / SR; rate = np.interp(from_i, [0, s1 - s0 - 4, s1 - s0], [1, 1, .55]); ph = np.cumsum(rate); ph = ph[ph < sg.shape[1] - 1]
sg = np.vstack([np.interp(ph, np.arange(sg.shape[1]), sg[c]) for c in range(2)]); sg = sg[:, :int((s1 - s0) * SR)]
sg *= np.interp(np.arange(sg.shape[1]) / SR, [0, 1, s1 - s0 - .5, s1 - s0], [0, 1, 1, 0])[None]
put(amb, sg, s0, lu=-36, p=-.4)

# ---------- SFX ----------
def burst(d, f0, f1, dec): n = int(d * SR); return bp(rng.standard_normal(n), f0, f1) * np.exp(-np.arange(n) / (SR * dec))
def tone(f, d, a=.003, r=.05): n = int(d * SR); x = np.sin(2 * np.pi * f * np.arange(n) / SR); x[:int(a * SR)] *= np.linspace(0, 1, int(a * SR)); x[-int(r * SR):] *= np.linspace(1, 0, int(r * SR)); return x
vib = lambda: lp(rng.standard_normal(int(.35 * SR)), 180) * np.sin(np.linspace(0, np.pi, int(.35 * SR)))
for k in range(2): put(fx, vib(), E['phone_on'] + k * .5, db=-20, p=.25)
for t0 in [ls('a01') - .7, E['alert2'] - .7]:
    for k in range(3): put(fx, np.concatenate([tone(853, .18), tone(960, .18)]), t0 + k * .0 + 0, db=-30, p=.25) if k == 0 else None
for k in range(int((E['typing'] + 2.6 - E['typing']) * 9)): put(fx, burst(.02, 2000, 6000, .004), E['typing'] + k / 9 + rng.random() * .03, db=-34, p=.25)
for k, f in enumerate([1336, 1209, 1209]): put(fx, tone(f, .12) + tone(697, .12), ls('r06') + .9 + k * .25, db=-34, p=.25)
put(fx, np.concatenate([tone(950, .25), np.zeros(int(.05 * SR)), tone(1400, .25), np.zeros(int(.05 * SR)), tone(1800, .3)]), E['no_service'], db=-34, p=.25)
# иней трещит
for tt0, tt1, dens in [(E['ray_window'], E['frost_covers'] + 3, 14), (E['melt'], E['melt'] + 2.5, 18), (0.2, ls('a01'), 6)]:
    for k in range(int((tt1 - tt0) * dens)): put(fx, burst(.015, 3000, 9000, .002), tt0 + rng.random() * (tt1 - tt0), db=-36 - rng.random() * 8, p=rng.random() - .5)
# двери: мотор и скрежет
n = int((E['ray_grab'] - E['doors_grind']) * SR); motor = (np.sign(np.sin(2 * np.pi * 47 * np.arange(n) / SR)) * .3 + bp(rng.standard_normal(n), 300, 1200) * .6) * (1 + .5 * np.sin(2 * np.pi * 3 * np.arange(n) / SR))
put(fx, lp(motor, 1800), E['doors_grind'], lu=-34)
put(fx, burst(.5, 800, 5000, .12), E['glove_tear'] + .1, db=-14)      # перчатка рвётся
# ворота: грохот вверх, порыв, удар вниз
put(fx, burst(.7, 200, 2500, .25) + burst(.7, 60, 300, .3), E['gate_open'], db=-14)
put(fx, burst(.9, 40, 400, .25) * 2, E['gate_slam'] - .1, db=-8); put(fx, burst(.4, 1500, 6000, .08), E['gate_slam'] - .1, db=-12)
# шаги: свои при ходьбе, чужие в темноте
def step(k=1.0): n = int(.12 * SR); return (lp(rng.standard_normal(n), 700) * np.exp(-np.arange(n) / (SR * .02)) + hp(rng.standard_normal(n), 3000) * np.exp(-np.arange(n) / (SR * .004)) * .3) * k
for a, b in [(E['doors_grind'], E['doors_grind'] + .8), (E['go_dock'], E['go_dock'] + 2.6), (E['gate_open'] - .8, E['gate_open'] + .4), (le('r11'), E['lamps_start'] + 1), (E['lamps_start'] + 1, le('r12') - .5),
             (E['backroom'], E['backroom'] + 2.2), (E['radio_pick'], E['radio_pick'] + 1.2), (E['into_freezer'], E['into_freezer'] + 1.4)]:
    for k, s0_ in enumerate(np.arange(a, b, .58)): put(fx, step(), s0_, lu=-38, p=(-.12 if k % 2 else .12))
for k, s0_ in enumerate([0, 1.1, 1.9, 3.3, 4.0, 5.6]): put(fx, lp(step(1.6), 400), E['steps'] + s0_ * .45, lu=-33 + k, p=-.5 + k * .08)   # чужие, ближе
# рация: шипение
for t0, d in [(E['static1'], 2.0), (E['static2'], 1.6), (ls('d01') - .2, .25), (ls('d03') - .3, .4), (E['radio_echo'] - .1, .3)]:
    put(fx, bp(rng.standard_normal(int(d * SR)), 1500, 6000) * (.6 + .4 * rng.random(int(d * SR))), t0, lu=-36, p=-.3)
# лампы лопаются
for i, t0 in enumerate(lamp_t): put(fx, np.pad(burst(.08, 1500, 8000, .015), (0, int(.12 * SR))) + burst(.2, 100, 600, .05) * .5, t0, db=-26 + (i / nL) * 8, p=(i % 4 - 1.5) * .3)
# щелчки мимика в морозилке и в финале
for t0 in [E['freezer_silence'] + 2.2, E['freezer_silence'] + 2.45, E['freezer_silence'] + 2.6, E['melt'] + 1.2, E['melt'] + 1.32]: put(fx, lp(burst(.03, 1500, 5000, .003), 3500), t0, db=-18, p=-.2)
# стук в стекло: 3 удара
def knock(): n = int(.35 * SR); return lp(rng.standard_normal(n), 250) * np.exp(-np.arange(n) / (SR * .03)) * 2 + np.sin(2 * np.pi * 1850 * np.arange(n) / SR) * np.exp(-np.arange(n) / (SR * .09)) * .15
for t0 in [E['knock1'], E['knock2']]:
    for k in range(3): put(fx, knock(), t0 + k * .42, db=-9, p=-.05)
# звонок мамы и обрыв
for k in range(2): put(fx, tone(440, .4) + tone(480, .4), E['call'] - 1.4 + k * .7, db=-36, p=.25)
for k in range(3): put(fx, tone(620, .2), E['call_fail'] + k * .3, db=-32, p=.25)
# часы на карточке выбора
for k in range(int(DUR - E['choice'])): put(fx, burst(.04, 2000, 7000, .005), E['choice'] + .3 + k, db=-26, p=.15)

# ---------- музыка ----------
def music(events, wet=.35, lpf=None):
    b = np.zeros((2, N), np.float32)
    for (t0, inst, m, d, vel) in events:
        x = live.sample(inst, m, d, vel); i = int(t0 * SR); n = min(x.shape[1], N - i)
        if n > 0: b[:, i:i + n] += x[:, :n]
    fxs = [HighpassFilter(35)] + ([LowpassFilter(lpf)] if lpf else []) + [Reverb(room_size=.85, wet_level=wet, dry_level=1 - wet * .4, damping=.5)]
    return Pedalboard(fxs)(b, SR)
L0 = E['logo']
put(mus, music([(L0 + .1, 'piano', 86, 1, 40), (L0 + .9, 'piano', 81, 1, 36), (L0 + 1.7, 'piano', 87 - .45, 2.2, 38)], wet=.5, lpf=6500), 0, db=-15)
put(mus, music([(E['frost_covers'] + .8, 'piano', 87 - .45, 3.5, 34), (E['silhouette'] + .5, 'piano', 86 - .45, 3.0, 30), (E['choice'] + .4, 'piano', 86 - .42, 4, 32)], wet=.55, lpf=6000), 0, db=-17)
# угроза: виолончели Eb→D, контрабас, суб-дрон
thr = [(E['alert2'] + .5, 'cellos', 51, 2.5, 38), (E['alert2'] + 3.0, 'cellos', 50, 3.0, 36), (E['silence4'] + .4, 'contrabass', 39, 4.0, 40),
       (E['chase'] + .5, 'cellos', 51, 2.0, 44), (E['chase'] + 2.5, 'cellos', 50, 2.5, 44)]
put(mus, music(thr, wet=.3), 0, db=-22)
drone = np.sin(2 * np.pi * 48 * t) + .35 * np.sin(2 * np.pi * 96 * t)
put(mus, drone * env(t, [(0, 0), (E['alert2'], 0), (E['alert2'] + 3, 1), (E['gate_open'], .4), (E['gate_slam'], .4), (E['gate_slam'] + .3, 0), (E['silence4'] + 4, 0), (E['chase'], 1), (E['last_lamp'], 1.4), (E['last_lamp'] + .02, 0), (E['back_front'], 0), (E['silhouette'], .8), (E['end_black'], 1), (E['end_black'] + .02, 0), (DUR, 0)]), 0, db=-27)
# погоня: пульс на каждой лампе (литавры тихо) + тремоло-райзер, обрыв в тишину на последней лампе
puls = [(lt, 'timp', 38, .4, 52 + i) for i, lt in enumerate(lamp_t[::2])]
put(mus, music(puls, wet=.25), 0, db=-14)
trem = music([(E['lamps_start'], 'ctrem', 50, E['last_lamp'] - E['lamps_start'], 50), (E['lamps_start'] + 6, 'trem', 75, E['last_lamp'] - E['lamps_start'] - 6, 46)], wet=.3)
trem *= env(t, [(0, 0), (E['lamps_start'], 0), (E['last_lamp'] - .5, 1), (E['last_lamp'], 0), (DUR, 0)])[None]
put(mus, trem, 0, db=-16)
# стингер 1: последняя лампа; стингер 2: голос из рации и из-за стекла одновременно
for t0, db in [(E['last_lamp'], -6), (E['radio_echo'], -5)]:
    sh = music([(t0, 'timp', 38, .9, 120), (t0, 'ctrem', 50, 1.2, 120), (t0, 'trem', 75, 1.2, 118), (t0, 'trem', 80, 1.2, 116)], wet=.25)
    n_ = int(1.2 * SR); boom = np.sin(2 * np.pi * np.cumsum(np.linspace(70, 32, n_)) / SR) * np.exp(-np.arange(n_) / (SR * .4)); bb = np.zeros(N); bb[int(t0 * SR):int(t0 * SR) + n_] = boom
    put(mus, sh, 0, db=db); put(mus, bb, 0, db=db - 2)
# мотив мимика во всю силу в перевёртыше
put(mus, music([(E['radio_echo'] + 1.2, 'cellos', 51, 2.0, 90), (E['radio_echo'] + 3.2, 'cellos', 50, 3.0, 84), (E['radio_echo'] + 1.2, 'contrabass', 39, 5, 80)], wet=.35), 0, db=-12)
# выдох: пианино pp, ре мажор
ex = []; b_ = 60 / 66
for i, (root, ch) in enumerate([(50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71]), (50, [62, 66, 69]), (45, [61, 64, 69])]):
    t0 = E['exhale'] + 1 + i * 4 * b_; ex.append((t0, 'piano', root, 4 * b_, 34)); ex += [(t0 + j * .25, 'piano', m, 4 * b_ - j * .25, 30) for j, m in enumerate(ch)]
put(mus, music(ex, wet=.4), 0, db=-20)

# ---------- сведение ----------
cut = np.ones(N); cut[int(E['end_black'] * SR):int(E['choice'] * SR)] = 0; cut[int(E['logo'] * SR) - 1:int(E['logo'] * SR)] = 1
amb *= cut[None]
mix = amb + fx + mus + vox
mix = Pedalboard([Limiter(threshold_db=-1.5, release_ms=120)])(mix, SR)
g = -14 - lufs(mix); mix = Pedalboard([Gain(g), Limiter(threshold_db=-3, release_ms=80)])(mix, SR)
mix = mix * min(1, 10 ** (-1.5 / 20) / np.abs(mix).max()); mix = mix[:, :int(DUR * SR)]
sf.write(os.path.join(HERE, 'out', 'sound.wav'), mix.T, SR, subtype='PCM_24')
print('LUFS', round(lufs(mix), 1), 'peak', round(20 * np.log10(np.abs(mix).max()), 2))
for nm, a, b in [('затишье', E['store'], E['look_lot']), ('угроза', E['alert2'], E['chase']), ('тишина 4с', E['silence4'], E['silence4'] + 4), ('погоня', E['lamps_start'], E['last_lamp']),
                 ('стингер1', E['last_lamp'], E['last_lamp'] + 1), ('морозилка тишина', E['freezer_silence'], E['freezer_silence'] + 6), ('выдох', E['exhale'], E['call']), ('перевёртыш', E['knock1'], E['end_black']), ('выбор', E['choice'], DUR)]:
    seg = mix[:, int(a * SR):int(b * SR)]; print(f'{nm:18s} {20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f} dB RMS')
vid = os.path.join(HERE, 'out', 'video.mp4')
if os.path.exists(vid):
    subprocess.run(['ffmpeg', '-v', '0', '-y', '-i', vid, '-i', os.path.join(HERE, 'out', 'sound.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', os.path.join(HERE, 'out', 'E001_final.mp4')], check=True); print('E001_final.mp4')
