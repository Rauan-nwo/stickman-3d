"""Замеры пилота L007: python measure.py A|B → out/measure_<V>.json + печать.
Громкость (ffmpeg ebur128 + pyloudnorm), участки, стопы (газ ≈ −55 dBFS, музыка и часы — ноль), клиппинг,
редукция лимитера, расшифровка морзе из стема по американской таблице.
"""
import sys, os, re, json, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
os.chdir(os.path.dirname(os.path.abspath(__file__)))
V = sys.argv[1]; SR = 48000; M = pyln.Meter(SR)
ev = json.load(open(f'out/events_{V}.json')); U = ev['unit']; SEC = ev['sec']
HOOK_STOP = tuple(ev['hook_stop']); STOP = tuple(ev['stop'])

def ff(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return dict(I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), LRA=float(re.findall(r'LRA:\s+(-?[\d.]+) LU', e)[-1]),
                TP=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1]))
def dec(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T
def lu(x):
    try:
        v = M.integrated_loudness(x.T.astype(np.float64)); return round(float(v), 1) if np.isfinite(v) else None
    except Exception: return None
def st(x, a, b, w=3.0):
    out = []; t = a
    while t + w <= b + 1e-6: out.append(lu(x[:, int(t * SR):int((t + w) * SR)])); t += 1.0
    return [v for v in out if v is not None and v > -70]
def dbfs(x): return round(float(20 * np.log10(np.abs(x).max() + 1e-12)), 1)
def rms(x): return round(float(20 * np.log10(np.sqrt(np.mean(x.astype(np.float64) ** 2)) + 1e-12)), 1)
def mmss(t): return f'{int(t // 60)}:{t % 60:05.2f}'

R = {'wav': ff(f'out/pilot_{V}.wav'), 'mp3': ff(f'out/pilot_{V}.mp3')}
x, _ = sf.read(f'out/pilot_{V}.wav', dtype='float32', always_2d=True); x = x.T; xm = dec(f'out/pilot_{V}.mp3')
R['duration'] = round(x.shape[1] / SR, 2)
R['clip_samples_wav'] = int((np.abs(x) >= 0.9999).sum()); R['sample_peak_wav_dBFS'] = dbfs(x)
gr = np.load(f'out/gr_{V}.npy')
R['sections'] = []
for k, a, b, what in SEC:
    seg = x[:, int(a * SR):int(b * SR)]; s = st(x, a, b) if b - a >= 3 else []; g = gr[int(a * 1000):int(b * 1000)]
    R['sections'].append(dict(name=k, t=f'{mmss(a)}–{mmss(b)}', dur=round(b - a, 2), I=lu(seg) if b - a >= 0.4 else None,
                              st_min=min(s) if s else None, st_max=max(s) if s else None, peak=dbfs(seg),
                              gr_max=round(float(g.min()), 1), gr_over1_pct=round(float(100 * (g < -1).mean()), 1)))
R['limiter'] = dict(gr_max_dB=round(float(gr.min()), 1), time_over_1dB_pct=round(float(100 * (gr < -1).mean()), 2))
R['curve_1s'] = [lu(x[:, int(t * SR):int((t + 1) * SR)]) for t in range(int(x.shape[1] / SR))]
# стопы: в мастере остаётся только газ (RMS, пик); в стемах музыки и часов — ноль
stems = {n: sf.read(f'out/stems/{V}_{n}.wav', dtype='float32', always_2d=True)[0].T for n in ('music', 'clock', 'sfx', 'amb')}
R['stops'] = []
for a, b in (HOOK_STOP, STOP):
    i, j = int(a * SR), int(b * SR); p = int(0.015 * SR)
    R['stops'].append(dict(t=f'{mmss(a)}–{mmss(b)}', dur=round(b - a, 3), master_rms=rms(x[:, i + p:j - p]), master_peak=dbfs(x[:, i + p:j - p]),
                           mp3_rms=rms(xm[:, i + p:j - p]), music_peak=dbfs(stems['music'][:, i:j]), clock_peak=dbfs(stems['clock'][:, i:j]),
                           sfx_peak=dbfs(stems['sfx'][:, i:j]), amb_peak=dbfs(stems['amb'][:, i:j]),
                           before_LUFS_1s=lu(x[:, i - SR:i]), after_peak_200ms=dbfs(x[:, j:j + int(0.2 * SR)])))
# морзе: декод по американской таблице (клик «вниз» ≈ −13 dBFS до мастера, «вверх» ≈ −22)
sfxs = np.abs(stems['sfx']).max(0)
AM = {'--.': 'G', '. .': 'O', '_': 'L', '-..': 'D', '...': 'S', '.': 'E'}
def decode(t0, t1):
    seg = sfxs[int(t0 * SR):int(t1 * SR)]; hop = int(0.002 * SR)
    env = np.array([seg[i:i + hop].max() for i in range(0, len(seg) - hop, hop)]); thr = 10 ** (-30 / 20)
    on = []; i = 0
    while i < len(env):
        if i >= 3 and env[i] > thr and env[i] > 4 * env[i - 3:i].min():   # фронт: рост ×4 (+12 дБ) за 6 мс
            pk = env[i:i + 5].max(); on.append((t0 + i * 0.002, 20 * np.log10(pk))); i += 10
        else: i += 1
    top = max(p for _, p in on); downs = [t for t, p in on if p > top - 5]; ups = [t for t, p in on if p <= top - 5]
    els = []
    for d in downs:
        u = min([q for q in ups if q > d], default=None); els.append((round(d, 3), round(u, 3), round((u - d) / U, 2)))
    word = ''; cur = ''
    for n, (d, u, du) in enumerate(els):
        cur += '.' if du < 2 else '-' if du < 4.5 else '_'
        gap = (els[n + 1][0] - u) / U if n + 1 < len(els) else 99
        if gap > 3.0: word += AM.get(cur, '?'); cur = ''
        elif gap > 1.5: cur += ' '
    return word, els
R['morse'] = {}
for name, evs in (('GOLD', ev['gold']), ('SELL', ev['sell'])):
    w, els = decode(evs[0][0] - 0.1, evs[-1][1] + 0.1)
    R['morse'][name] = dict(decoded=w, ok=(w == name), table='American Morse', unit_ms=U * 1000, start=evs[0][0], end=evs[-1][1],
                            elements=[f'{d:.3f}–{u:.3f} ({du}u)' for d, u, du in els])
t = [a for a, _, _ in ev['ticks']]; jit = [j for _, j, _ in ev['ticks']]
R['clock'] = dict(pool=ev['pool'], variants_used=len(set(k for _, _, k in ev['ticks'])), jitter_ms=[round(min(jit) * 1000, 1), round(max(jit) * 1000, 1)],
                  grid_hook=sorted(set(np.round(np.diff([a for a in t if a < 15]), 3))), grid_climax=sorted(set(np.round(np.diff([a for a in t if 116 <= a < 133]), 3))),
                  last_tick=max(t), stop_start=STOP[0])
json.dump(R, open(f'out/measure_{V}.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1, default=float)
print(json.dumps({k: v for k, v in R.items() if k != 'curve_1s'}, ensure_ascii=False, indent=1, default=float))
