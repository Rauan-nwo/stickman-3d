# -*- coding: utf-8 -*-
"""Звук пробной сцены POV «Две Айви» (20 с). Правила — raw/research/2026-12-03-horror-sound-study.md:
тишина перед ударом, один стингер, мотив мимика Eb→D (виолончели), «шкатулка» с расстроенной нотой, голос-копия.
Инструменты — сэмплы VSCO2 CE через production/L007/sound/live.py. Выход: out/sound.wav, out/final.mp4"""
import os, sys, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
from pedalboard import Pedalboard, Reverb, PitchShift, HighpassFilter, LowpassFilter, Limiter, Gain
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'L007', 'sound'))
import live
SR = 48000; DUR = 20.0; N = int(DUR * SR); METER = pyln.Meter(SR)
T = dict(click=.5, line1=2.8, whisper=7.6, line2=11.6, flick=13.9, dark=14.1, on=15.0, black=15.9, card=16.3)
rng = np.random.default_rng(7)

def bus(): return np.zeros((2, N), np.float32)
def st(x): return np.vstack([x, x]) if x.ndim == 1 else x
def lufs(x):
    try: return METER.integrated_loudness(st(x).T.astype(np.float64))
    except Exception: return -70
def pan(x, p): x = st(x); return x * np.array([[np.cos((p + 1) * np.pi / 4) * 1.414], [np.sin((p + 1) * np.pi / 4) * 1.414]], np.float32)
def put(b, x, t, db=None, lu=None, p=0.0):
    x = pan(x, p)
    if lu is not None: l = lufs(x); x = x * 10 ** ((lu - l) / 20) if l > -60 else x
    if db is not None: x = x * 10 ** (db / 20)
    i = int(t * SR); n = min(x.shape[1], N - i)
    if n > 0: b[:, i:i + n] += x[:, :n]
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def env(n, a, r): e = np.ones(n); na, nr = int(a * SR), int(r * SR); e[:na] = np.linspace(0, 1, na); e[n - nr:] = np.linspace(1, 0, nr); return e
def voice(name):
    x, sr = sf.read(os.path.join(HERE, 'voice', name + '.wav'), dtype='float32', always_2d=True)
    return resample_poly(x[:, 0], SR, sr).astype(np.float32)
for nm in ('ivy_mimic', 'ivy_real'):
    if not os.path.exists(os.path.join(HERE, 'voice', nm + '.wav')):
        subprocess.run(['ffmpeg', '-v', '0', '-y', '-i', os.path.join(HERE, 'voice', nm + '.mp3'), '-ar', '48000', os.path.join(HERE, 'voice', nm + '.wav')], check=True)

amb, fx, mus, vox = bus(), bus(), bus(), bus()
# --- room tone: розовый шум + гул ламп 120 Гц; в темноте почти пропадает, на карточке — тише
w = rng.standard_normal(N); pink = lp(np.cumsum(w) * .02 - lp(np.cumsum(w) * .02, 8), 900); pink /= np.abs(pink).max()
t = np.arange(N) / SR; hum = np.sin(2 * np.pi * 120 * t) * .25 + np.sin(2 * np.pi * 240 * t) * .08
room = (pink + hum * .3) * np.interp(t, [0, T['dark'], T['dark'] + .05, T['on'], T['black'], T['black'] + .02, DUR], [1, 1, .35, .35, 1, .5, .5])
put(amb, room, 0, lu=-44)
# --- дыхание Рори (POV): ровное, после повтора — частое, в темноте — задержка
def breath(d, k=1.0):
    n = int(d * SR); x = hp(lp(rng.standard_normal(n), 1800), 250) * np.sin(np.linspace(0, np.pi, n)) ** 2 * k; return x.astype(np.float32)
bt = [1.2, 4.6, 7.0, 10.0]; bt += list(np.arange(12.2, 13.9, .55)); bt += [15.05]
for i, b0 in enumerate(bt): put(fx, breath(.45 if b0 < 12 else .3, 1.0), b0, lu=-40 if b0 < 12 else -36)
# --- шаги по плитке, пока идём вперёд 2.5–7.0
def step():
    n = int(.12 * SR); x = lp(rng.standard_normal(n), 700) * np.exp(-np.arange(n) / (SR * .018)); c = hp(rng.standard_normal(n), 3000) * np.exp(-np.arange(n) / (SR * .004)) * .3
    return (x + c).astype(np.float32)
for i, s0 in enumerate(np.arange(2.6, 6.9, .62)): put(fx, step(), s0, lu=-38, p=(-.15 if i % 2 else .15))
# --- щелчки фонарика
def click():
    n = int(.03 * SR); return (hp(rng.standard_normal(n), 2500) * np.exp(-np.arange(n) / (SR * .003)) + np.sin(2 * np.pi * 900 * np.arange(n) / SR) * np.exp(-np.arange(n) / (SR * .006)) * .5).astype(np.float32)
for c0 in [T['click'], T['flick'], T['flick'] + .06, T['flick'] + .12, T['dark'], T['on']]: put(fx, click(), c0, db=-24, p=.35)
# подпись мимика: сухие щелчки в темноте
for c0 in [14.38, 14.52, 14.61]: put(fx, lp(click(), 1600) * 1.0, c0, db=-20, p=-.1)
# --- голоса
v1 = voice('ivy_mimic')                                        # уровень 1: почти правильный, далеко
v1 = Pedalboard([PitchShift(-.35), LowpassFilter(5200), Reverb(room_size=.75, wet_level=.32, dry_level=.75, damping=.4)])(st(v1), SR)
put(vox, v1, T['line1'], lu=-20, p=.05)
v2 = voice('ivy_real')                                         # шёпот рядом, слева, сухо
put(vox, Pedalboard([HighpassFilter(140), Reverb(room_size=.2, wet_level=.08, dry_level=1)])(st(v2), SR), T['whisper'], lu=-21, p=-.55)
raw = voice('ivy_mimic')[:int(2.12 * SR)]                      # уровень 3: тот же дубль, ниже, удвоение, реверс-подход
lo = Pedalboard([PitchShift(-1.3)])(st(raw), SR); dbl = Pedalboard([PitchShift(.7)])(st(raw), SR)
rev = Pedalboard([Reverb(room_size=.9, wet_level=1, dry_level=0)])(st(raw[:int(.5 * SR)]), SR)[:, ::-1][:, -int(.9 * SR):]
put(vox, rev, T['line2'] - .9, lu=-30)
put(vox, lo, T['line2'], lu=-18)
put(vox, dbl, T['line2'] + .028, lu=-27, p=.4)
# --- музыка: «шкатулка» (высокое пианино, мягко) + мотив мимика Eb→D (виолончели)
def note(inst, m, d, vel): return live.sample(inst, m, d, vel)
def music(events, wet=.35, lpf=None):
    b = np.zeros((2, N), np.float32)
    for (t0, inst, m, d, vel) in events:
        x = note(inst, m, d, vel); i = int(t0 * SR); n = min(x.shape[1], N - i)
        if n > 0: b[:, i:i + n] += x[:, :n]
    fxs = [HighpassFilter(35)] + ([LowpassFilter(lpf)] if lpf else []) + [Reverb(room_size=.85, wet_level=wet, dry_level=1 - wet * .4, damping=.5)]
    return Pedalboard(fxs)(b, SR)
box = music([(2.75, 'piano', 86, 1.2, 38), (3.95, 'piano', 81, 1.0, 34), (5.1, 'piano', 87 - .42, 2.4, 36),     # D, A, Eb(−42 ц)
             (16.35, 'piano', 86 - .42, 3.2, 34)], wet=.45, lpf=6500)
put(mus, box, 0, db=-17)
motif = music([(3.4, 'cellos', 51, 2.0, 40), (5.4, 'cellos', 50, 2.4, 36),                                   # до раскрытия −22..−26
               (11.4, 'cellos', 51, 1.2, 60), (12.6, 'cellos', 50, 1.3, 64), (11.4, 'contrabass', 39, 2.5, 60)], wet=.3)
put(mus, motif, 0, db=-21)
# суб-дрон 48 Гц от повтора до темноты
dr = np.sin(2 * np.pi * 48 * t) * np.interp(t, [0, 11.2, 12.4, T['flick'], T['flick'] + .02, DUR], [0, 0, 1, 1, 0, 0]); put(mus, dr + .3 * np.sin(2 * np.pi * 96 * t) * (dr != 0), 0, db=-26)
# райзер под мерцание: шум 500→6000 Гц, 1.6 с, обрывается в темноту
n = int(1.6 * SR); rz = rng.standard_normal(n); rz = np.concatenate([lp(hp(rz[i:i + 4800], 400 + 5000 * i / n), 600 + 6000 * i / n) for i in range(0, n, 4800)]) * np.linspace(0, 1, n) ** 2
put(mus, rz, T['dark'] - 1.6, lu=-30)
# --- стингер (единственный): литавры + тремоло кластер D-Eb-G# + низкий удар; обрыв в чёрное
sting = music([(T['on'], 'timp', 38, .9, 120), (T['on'], 'ctrem', 50, .9, 120), (T['on'], 'trem', 75, .9, 118), (T['on'], 'trem', 74, .9, 118), (T['on'], 'trem', 80, .9, 118)], wet=.2)
sting[:, int(T['black'] * SR):] = 0
n = int(.9 * SR); boom = np.sin(2 * np.pi * np.cumsum(np.linspace(70, 32, n)) / SR) * np.exp(-np.arange(n) / (SR * .35)); bb = np.zeros(N); bb[int(T['on'] * SR):int(T['on'] * SR) + n] = boom; bb[int(T['black'] * SR):] = 0
put(mus, sting, 0, db=-3); put(mus, bb, 0, db=-6)
# --- карточка выбора: часы 60 BPM
for k in range(4):
    n = int(.04 * SR); tk = hp(rng.standard_normal(n), 2000) * np.exp(-np.arange(n) / (SR * .005)); put(fx, tk, T['card'] + .2 + k, db=-26, p=.2)

mix = amb + fx + mus + vox
mix = Pedalboard([Limiter(threshold_db=-1.5, release_ms=120)])(mix, SR)
g = -14 - lufs(mix); mix = Pedalboard([Gain(g), Limiter(threshold_db=-3, release_ms=80)])(mix, SR)
pk = np.abs(mix).max(); mix = mix * min(1, 10 ** (-1.5 / 20) / pk)
for nm, a0, b0 in [('мимик 1', 2.8, 7.1), ('шёпот', 7.6, 10.6), ('мимик 2', 11.6, 13.7), ('темнота', 14.2, 14.95), ('стингер', 15.0, 15.9), ('карточка', 16.3, 20)]:
    seg = mix[:, int(a0 * SR):int(b0 * SR)]; print(nm, round(20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9), 1), 'dB RMS')
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'sound.wav'), mix.T, SR, subtype='PCM_24')
print('LUFS', round(lufs(mix), 1), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 2))
vid = os.path.join(HERE, 'out', 'video.mp4')
if os.path.exists(vid):
    subprocess.run(['ffmpeg', '-v', '0', '-y', '-i', vid, '-i', os.path.join(HERE, 'out', 'sound.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', os.path.join(HERE, 'out', 'final.mp4')], check=True)
    print('final.mp4')
