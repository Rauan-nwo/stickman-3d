# T001 — сведение: голос + музыка (с приглушением под речь) + CC0-звуки по events.json; итог -14 LUFS -> mix.wav
import json, os, glob
import numpy as np, soundfile as sf, pyloudnorm as pyln, subprocess
from scipy.signal import resample_poly
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000
A = lambda p: glob.glob(os.path.join(H, 'assets', p))[0]

def load(p):
    if p.endswith('.mp3'):
        w = os.path.join(H, '_voice.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-ar', str(SR), '-ac', '2', w], check=True); p = w
    y, sr = sf.read(p, dtype='float32', always_2d=True)
    if y.shape[1] == 1: y = np.repeat(y, 2, 1)
    if sr != SR: y = resample_poly(y, SR, sr, axis=0).astype('float32')
    return y

# звук: (файл, громкость дБ, макс. длина с, сдвиг с — onset ставится на событие)
SND = {
 'lever': ('toaster/lever_down_jawbutch*', -8, 1.0), 'lever_soft': ('toaster/lever_down3*', -12, .5),
 'pop': ('toaster/pop_MTJohnson*', -7, .8), 'pop_slow': ('toaster/pop2_*', -6, 1.2), 'pop_short': ('toaster/pop_MTJohnson*', -13, .4),
 'ding': ('ding/thin_bell*', -14, 2.0), 'whoosh': ('whoosh/little_whoosh*', -12, 2.0), 'whoosh_soft': ('whoosh/quick_woosh*', -18, 1.2),
 'ignite': ('fire/gas_light*', -10, 1.5), 'blowout': ('fire/blow_out_Reitanna*', -10, .8),
 'spark': ('electric/sparks_Qvantor*', -9, 1.2), 'spark_small': ('electric/spark1_*', -12, .3),
 'zap': ('electric/oven_spark*', -10, .8), 'zap_small': ('electric/spark2_*', -12, .3),
 'metal_tick': ('foley/button_click2*', -14, .3), 'magnet': ('foley/magnet_whiteboard*', -10, .5),
 'tick': ('foley/clock_tick*', -14, .4), 'relay': ('foley/button_click_rydra*', -12, .5), 'button': ('foley/button_click_rydra*', -9, .5),
 'plug': ('foley/plug_out__MC5*', -9, .7), 'plug_in': ('foley/plug_out2*', -10, .7),
 'crumbs': ('foley/sugar_bowl*', -14, 1.1), 'sizzle': ('electric/spark2_*', -16, .3), 'slide': ('foley/salt_pour*', -24, .8),
}
def onset(y):
    e = np.abs(y).max(1); return int(np.argmax(e > .2 * e.max()))
cache = {}
def clip(k):
    if k not in cache:
        f, db, ln = SND[k]; y = load(A(f + '.ogg')); o = onset(y); y = y[max(0, o - int(.005 * SR)):][:int(ln * SR)].copy()
        fo = min(len(y) // 3, int(.08 * SR)); y[-fo:] *= np.linspace(1, 0, fo)[:, None]
        cache[k] = y / (np.abs(y).max() + 1e-9) * 10 ** (db / 20)
    return cache[k]

v = load(os.path.join(H, '..', 'voice', 'full_v5.mp3')); N = len(v) + int(.5 * SR)
pad = lambda y: np.pad(y, ((0, max(0, N - len(y))), (0, 0)))[:N]
v = pad(v); m = pad(load(os.path.join(H, 'music.wav'))); fx = np.zeros((N, 2), 'float32')
E = json.load(open(os.path.join(H, 'events.json')))
for ev in E['events']:
    y = clip(ev['sound']); i = int(ev['t'] * SR); j = min(N, i + len(y)); fx[i:j] += y[:j - i]

def bed(path, spans, db):
    src = load(A(path)); src = src / (np.abs(src).max() + 1e-9) * 10 ** (db / 20)
    for a, b in spans:
        i, j = int(a * SR), min(N, int(b * SR)); n = j - i
        if n <= 0: continue
        y = np.tile(src, (n // len(src) + 1, 1))[:n].copy(); f = min(n // 2, int(.25 * SR))
        y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f:] *= np.linspace(1, 0, f)[:, None]; fx[i:j] += y
bed('toaster/operating_hum*.ogg', E['hum'], -30)
bed('fire/fire_crackle*.ogg', E['crackle'], -22)

# приглушение музыки под голос (огибающая 300 мс)
env = np.abs(v).max(1); w = int(.3 * SR); sm = lambda x: np.convolve(np.cumsum(np.r_[0, x])[w:] - np.cumsum(np.r_[0, x])[:-w], [1], 'full') / w
env = np.pad(sm(env), (w // 2, N - len(sm(env)) - w // 2), 'edge')
duck = np.where(env > .01, 10 ** (-7 / 20), 1.0); duck = np.pad(sm(duck), (w // 2, N - len(sm(duck)) - w // 2), 'edge')[:, None]
out = v + m * 10 ** (-9 / 20) * duck + fx
meter = pyln.Meter(SR); out = pyln.normalize.loudness(out, meter.integrated_loudness(out), -14.0)
from pedalboard import Pedalboard, Limiter
out = Pedalboard([Limiter(threshold_db=-1.5, release_ms=80)])(out.T.astype('float32'), SR).T
out = pyln.normalize.loudness(out, meter.integrated_loudness(out), -14.0)
sf.write(os.path.join(H, 'mix.wav'), out, SR)
print('mix ok', round(len(out) / SR, 1), 's  LUFS', round(meter.integrated_loudness(out), 1), 'peak', round(float(np.abs(out).max()), 2))
