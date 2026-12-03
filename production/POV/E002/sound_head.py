# -*- coding: utf-8 -*-
"""Звук E002 «You're on the 80th Floor. The Fire Is on the 60th.» по timeline.json. Правила те же, что в E001/v3/sound_v3.py:
звук из головы героя (дыхание слышно всегда), события сначала слышно, сильных ударов ≤ 2, музыка ≤ 55 % времени, «почти тишина» 6 с,
короткие звуки выравниваются по громкости (lufs на повторе). Запуск: C:/dev/tools/sound-venv/Scripts/python.exe sound_e002.py"""
import os, sys, json, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Reverb, PitchShift, HighpassFilter, LowpassFilter, Limiter, Gain, Distortion, Compressor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'L007', 'sound'))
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
def breath(d, k=1.0): n = int(d * SR); return (hp(lp(rng.standard_normal(n), 1900), 260) * np.sin(np.linspace(0, np.pi, n)) ** 2 * k).astype(np.float32)
def breaths(a, b, period, lu, d=.42):
    for x in np.arange(a, b, period): put(fx, breath(d * (.9 + .2 * rng.random())), x + rng.random() * .1, lu=lu)
def step(kind='tile'):
    n = int(.13 * SR)
    if kind == 'snow': return (bp(rng.standard_normal(n), 900, 3500) * np.sin(np.linspace(0, np.pi, n)) ** .6 * .9 + lp(rng.standard_normal(n), 300) * np.exp(-np.arange(n) / (SR * .03))).astype(np.float32)   # скрип снега
    if kind == 'ice': return (hp(rng.standard_normal(n), 2200) * np.exp(-np.arange(n) / (SR * .012)) * .8 + lp(rng.standard_normal(n), 500) * np.exp(-np.arange(n) / (SR * .02)) * .5).astype(np.float32)
    return (lp(rng.standard_normal(n), 700) * np.exp(-np.arange(n) / (SR * .02)) + hp(rng.standard_normal(n), 3000) * np.exp(-np.arange(n) / (SR * .004)) * .3).astype(np.float32)
def steps(a, b, period=.56, kind='tile', lu=-36):
    for k, x in enumerate(np.arange(a, b, period)): put(fx, step(kind), x, lu=lu, p=(-.12 if k % 2 else .12))
def cough(): n = int(.22 * SR); return bp(rng.standard_normal(n), 300, 2200) * np.exp(-np.arange(n) / (SR * .05))
def slap(): n = int(.4 * SR); return lp(rng.standard_normal(n), 400) * np.exp(-np.arange(n) / (SR * .035)) * 2 + np.sin(2 * np.pi * 310 * np.arange(n) / SR) * np.exp(-np.arange(n) / (SR * .12)) * .5
def music(events, wet=.35, lpf=None):
    b = np.zeros((2, N), np.float32)
    for (t0, inst, m, d, vel) in events:
        x = live.sample(inst, m, d, vel); i = int(t0 * SR); n = min(x.shape[1], N - i)
        if n > 0 and i >= 0: b[:, i:i + n] += x[:, :n]
    return Pedalboard([HighpassFilter(35)] + ([LowpassFilter(lpf)] if lpf else []) + [Reverb(room_size=.85, wet_level=wet, dry_level=1 - wet * .4, damping=.5)])(b, SR)
THEME = [(86, 1.0), (81, 1.0), (83, 2.2)]                                          # знак канала: три ноты
def theme(t0, vel=40): return [(t0 + sum(d for _, d in THEME[:i]) * .8, 'piano', m, d, vel) for i, (m, d) in enumerate(THEME)]
def chords(t0, seq, b_=1.0, vel=32):
    ev = []
    for i, (root, ch) in enumerate(seq): x = t0 + i * 4 * b_; ev.append((x, 'piano', root, 4 * b_, vel)); ev += [(x + j * .28, 'piano', m, 4 * b_ - j * .28, vel - 3) for j, m in enumerate(ch)]
    return ev
DMAJ = [(50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71])]
