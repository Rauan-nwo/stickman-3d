"""L006 — полное сведение фильма: python mix_full.py
Голос −16 LUFS; музыка (живые сэмплы live.py + синтез synth.py) по cues_full.MUSIC; фоны по локациям шотлиста; SFX по событиям.
Пишет out/master.wav, out/stems/full_*.wav, out/measure_full.json и ../film/out/final/L006_full_sound.mp4.
"""
import os, re, json, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from pedalboard import Pedalboard, PeakFilter, HighpassFilter, LowpassFilter, Reverb, Compressor
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
import synth as S, live as LV
import cues_full as C, time, faulthandler, sys
faulthandler.enable(file=sys.stderr)
_T0 = time.time()
def log(*a): print(f'[{time.time() - _T0:6.0f} s]', *a, flush=True)

SR = S.SR; T = C.T_END; N = int(T * SR); METER = pyln.Meter(SR); VOICE_LUFS = -16.0
rng = np.random.default_rng(3)

def load(p):
    if not p.endswith('.wav'):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
        return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()
    x, sr = sf.read(p, dtype='float32', always_2d=True); x = x.T
    if sr != SR: x = resample_poly(x, SR, sr, axis=1).astype(np.float32)
    return np.vstack([x[0], x[0]]) if x.shape[0] == 1 else x[:2].copy()
def lufs(x):
    try: return METER.integrated_loudness(x.T.astype(np.float64))
    except Exception: return -70
def set_lufs(x, target):
    l = lufs(x); return x * 10 ** ((target - l) / 20) if l > -69 else x
def fades(x, a=0.03, r=0.03):
    na, nr = int(a * SR), int(r * SR)
    if na: x[:, :na] *= np.linspace(0, 1, na)
    if nr: x[:, -nr:] *= np.linspace(1, 0, nr)
    return x

# ---------- голос ----------
v = np.zeros((2, N), np.float32); vv = load('../out/voice_vg_en.wav'); v[:, :vv.shape[1]] = vv[:, :N]; del vv
v = Pedalboard([HighpassFilter(80), Compressor(threshold_db=-22, ratio=2.5, attack_ms=8, release_ms=120)])(v, SR)
v = set_lufs(v, VOICE_LUFS)
words = json.load(open('../out/words.json', encoding='utf8'))['words']
sp = np.zeros(N, bool)
for w in words: sp[int(w['s'] * SR):int(min(w['e'], T) * SR)] = True
edges = np.flatnonzero(np.diff(np.r_[0, sp.astype(np.int8), 0])); runs = list(zip(edges[::2], edges[1::2]))
for (a0, a1), (b0, b1) in zip(runs, runs[1:]):
    if (b0 - a1) < 0.5 * SR: sp[a1:b0] = True

def env_follow(target, att=0.1, rel=0.5, look=0.15):
    hop = SR // 1000; t = target[::hop]; sh = int(look * 1000); t = np.r_[t[sh:], np.full(sh, t[-1])]
    out = np.empty_like(t); g = t[0]; ka, kr = 1 - np.exp(-1 / (att * 1000)), 1 - np.exp(-1 / (rel * 1000))
    for i, x in enumerate(t):
        g += (x - g) * (ka if x < g else kr); out[i] = g
    return np.interp(np.arange(N), np.arange(len(out)) * hop, out).astype(np.float32)
duck_db = env_follow(np.where(sp, -2.0, 3.0)); amb_db = env_follow(np.where(sp, -1.0, 2.0))

# ---------- музыка ----------
VOICE_EQ = Pedalboard([PeakFilter(2600, -4.0, 0.8), HighpassFilter(40)])
CACHE = 'out/stems/_cache_music.npy'
mus = np.zeros((2, N), np.float32); music_log = []
MLIST = [] if os.path.exists(CACHE) else C.MUSIC
if MLIST == []: mus = np.load(CACHE); music_log = json.load(open(CACHE + '.json', encoding='utf8'))
for (t0, t1, layers, th, lvl, opt) in MLIST:
    t1 = min(t1, T); d = t1 - t0; ys = []
    for src, kind in layers:
        tha = [(a - t0, n) for a, n in th] if src == 'live' or len(layers) == 1 else []
        if src == 'live': y, bpm = LV.arrange(kind, d, theme_at=tha, seed=int(t0 * 10), density=opt.get('density'))
        else: y, bpm = S.piece(kind, d, theme_at=tha, seed=int(t0 * 10))
        y = y[:, :int(d * SR)]; y = np.pad(y, ((0, 0), (0, int(d * SR) - y.shape[1])))
        ys.append(set_lufs(y, -20) * (0.6 if (src == 'synth' and len(layers) > 1) else 1.0))
    y = sum(ys).astype(np.float32)
    if opt.get('warp'):  # кривое зеркало: −1 полутон + сильная «плёнка»
        y = resample_poly(y, 1060, 1000, axis=1)[:, :y.shape[1]].astype(np.float32); y = S.wow(y, 2.5, 0.8, 0.4)
    if t1 in C.TAPESTOP:
        ts = C.TAPESTOP[t1]; n = int(ts * SR); seg = y[:, -n:]; pos = np.clip(np.cumsum(np.linspace(1, 0, n)), 0, n - 1)
        y[:, -n:] = np.vstack([np.interp(pos, np.arange(n), seg[c]) for c in range(2)]) * np.linspace(1, 0.2, n)
    y = VOICE_EQ(y, SR); y = set_lufs(y, VOICE_LUFS + lvl)
    after_stop = any(abs(t0 - b) < 0.05 for _, b, _ in C.STOPS)
    y = fades(y, 0.35 if after_stop else 0.02, opt.get('fade_out', 0.03))
    if 'forward_from' in opt:  # после последней фразы — тема вперёд на +12 дБ (≈ −6 к голосу)
        k = np.ones(y.shape[1], np.float32); i = int((opt['forward_from'] - t0) * SR); k[i:] = 10 ** (12 / 20)
        k[i:i + SR] = np.linspace(1, 10 ** (12 / 20), min(SR, len(k) - i)); y *= k
    i0 = int(t0 * SR); n = min(y.shape[1], N - i0); mus[:, i0:i0 + n] += y[:, :n]
    music_log.append(dict(t0=t0, t1=t1, layers=[f'{a}:{b}' for a, b in layers], level=lvl, theme=[a for a, _ in th], **{k: v_ for k, v_ in opt.items() if k != 'forward_from'}))
    print('music', t0, layers, flush=True)
if MLIST: np.save(CACHE, mus); json.dump(music_log, open(CACHE + '.json', 'w', encoding='utf8'))
mus *= (10 ** (duck_db / 20)).astype(np.float32)

log('музыка готова')
# ---------- фоны ----------
def synth_bed(name, d):
    n = int(d * SR); t = np.arange(n) / SR
    if name == 'camhiss':
        x = sosfilt(butter(2, [2000, 7500], 'band', fs=SR, output='sos'), rng.normal(0, 1, (2, n)))
    elif name == 'neon':
        x = sum(np.sin(2 * np.pi * 60 * k * t) / k for k in (1, 2, 3, 5)) * (1 + 0.1 * np.sin(2 * np.pi * 0.3 * t)); x = np.vstack([x, x])
    elif name == 'crickets':  # сверчки синтезом: трели 4.4–4.9 кГц, у каждого свой темп, далеко
        x = np.zeros((2, n))
        for j in range(5):
            f = 4400 + 120 * j; rate = 2.2 + 0.5 * j; ph = rng.random()
            gate = (np.sin(2 * np.pi * rate * t + ph * 6) > 0.6) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * t) > 0.3)
            s = np.sin(2 * np.pi * f * t) * uniform_filter1d(gate.astype(float), 96)
            x[j % 2] += s * (0.6 + 0.4 * rng.random()); x[1 - j % 2] += s * 0.3
        x += sosfilt(butter(2, [200, 2000], 'band', fs=SR, output='sos'), rng.normal(0, 0.02, (2, n)))
    return x.astype(np.float32)
AMB_EQ = Pedalboard([HighpassFilter(60), LowpassFilter(8000), PeakFilter(2600, -3.0, 0.8)])
amb = np.zeros((2, N), np.float32); cache = {}
for ai, (src, t0, t1, lvl, note) in enumerate(C.AMB):
    if ai % 20 == 0: log('фон', ai, '/', len(C.AMB))
    d = t1 - t0 + 0.5
    if src.startswith('synth:'): y = synth_bed(src[6:], d)
    else:
        if src not in cache: cache[src] = AMB_EQ(load(src), SR); cache[src] = set_lufs(cache[src], -30)
        y = cache[src]
        while y.shape[1] < d * SR: y = np.hstack([y, y])
        o = rng.integers(0, max(1, y.shape[1] - int(d * SR))); y = y[:, o:o + int(d * SR)].copy()
    if src.startswith('synth:'): y = AMB_EQ(y, SR); y = set_lufs(y, VOICE_LUFS + lvl)
    else: y *= 10 ** ((VOICE_LUFS + lvl + 30) / 20)
    y = fades(y, 0.6 if t0 > 0 else 0.0, 0.5)
    if note.startswith('zoo') and t0 < 13:
        e = int((t1 - t0) * SR); y[:, e:] = 0; y[:, e - 240:e] *= np.linspace(1, 0, 240)
    i0 = int(t0 * SR); n = min(y.shape[1], N - i0); amb[:, i0:i0 + n] += y[:, :n]
a0, a1, g = C.DUCK_UNDER_LIST; k = np.ones(N, np.float32); k[int(a0 * SR):int(a1 * SR)] = 10 ** (g / 20)
ts0, ts1 = C.TRUE_SILENCE; i0, i1, i2 = int(720.0 * SR), int(ts0 * SR), int(726.5 * SR)
k[i1:i2] = np.linspace(1, 0, i2 - i1); k[i2:int(ts1 * SR)] = 0
k[int(ts1 * SR):int(ts1 * SR) + SR // 2] = np.linspace(0, 1, SR // 2)
amb *= k; amb *= (10 ** (amb_db / 20)).astype(np.float32)
rt = sosfilt(butter(2, [80, 3000], 'band', fs=SR, output='sos'), rng.normal(0, 1, (2, int((ts1 - 726.5) * SR))))
rt = rt / np.sqrt(np.mean(rt ** 2)) * 10 ** (-64 / 20); amb[:, i2:i2 + rt.shape[1]] += rt.astype(np.float32)  # room tone −60 dBFS
# фон над музыкой в честной тишине: серверы 720–724.97 остаются (амбиенс −40 → выключение)

log('фоны готовы')
# ---------- SFX ----------
vr = np.sqrt(np.maximum(0, uniform_filter1d(v[0].astype(np.float64) ** 2, 2400)))
V_PEAK50 = 20 * np.log10(np.percentile(vr[sp], 95) + 1e-9)
def nn(s): return np.arange(int(s * SR)) / SR
def synth_sfx(name):
    if name == 'ui': return S.tick(0.8, 2349)
    if name == 'ui_low':
        t = nn(0.12); x = np.sin(2 * np.pi * 587 * t) * np.exp(-t / 0.04) * 0.6; tk = S.tick(0.5, 1175); x[:len(tk)] += tk; return x.astype(np.float32)
    if name == 'ui_stop': return np.r_[S.tick(0.7, 2349), S.tick(0.6, 1760)].astype(np.float32)
    if name == 'ui_slide': t = nn(0.18); return (np.sin(2 * np.pi * np.cumsum(1760 + 1200 * t / 0.18) / SR) * np.sin(np.pi * t / 0.18) ** 2 * 0.3).astype(np.float32)
    if name == 'counter':  # счётчик: ускоряющиеся тики в ладу (D/A)
        x = np.zeros(int(0.9 * SR), np.float32); tt = 0.0; gap = 0.12; i = 0
        while tt < 0.8: tk = S.tick(0.6, 2349 if i % 2 else 1760); j = int(tt * SR); x[j:j + len(tk)] += tk[:len(x) - j]; tt += gap; gap = max(0.035, gap * 0.8); i += 1
        return x
    if name == 'mail':  # свой «вы получили письмо»: две мягкие ноты D6–A6 (не AIM/Outlook)
        x = np.zeros(int(0.5 * SR), np.float32); a = S.celesta(86, 0.2, 0.6)[:int(0.4 * SR)]; b = S.celesta(93, 0.2, 0.5)[:int(0.38 * SR)]
        x[:len(a)] += a; x[int(0.11 * SR):int(0.11 * SR) + len(b)] += b; return x
    if name == 'decline':
        t = nn(0.35); return (np.sign(np.sin(2 * np.pi * 440 * t)) * 0.2 * (t < 0.3)).astype(np.float32) * np.exp(-t / 0.4).astype(np.float32)
    if name == 'squeak':
        t = nn(0.12); f = 3200 + 900 * np.sin(np.pi * t / 0.12); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.12) * 0.3).astype(np.float32)
    if name == 'neon_on':
        t = nn(0.8); x = sum(np.sin(2 * np.pi * 60 * k_ * t) / k_ for k_ in (1, 2, 3)) * np.minimum(1, t / 0.05) * 0.3
        x[:int(0.01 * SR)] += S.tick(0.8, 1500)[:int(0.01 * SR)]; return x.astype(np.float32)
    if name == 'thump':
        t = nn(0.6); return (np.sin(2 * np.pi * np.cumsum(50 + 60 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.15)).astype(np.float32)
    if name == 'rec':
        t = nn(0.5); m = sosfilt(butter(2, [300, 1200], 'band', fs=SR, output='sos'), rng.normal(0, 1, len(t))) * np.exp(-t / 0.25) * 0.3
        m[:int(0.012 * SR)] += S.tick(1.0, 1500)[:int(0.012 * SR)]; return m.astype(np.float32)
    if name == 'impact':
        t = nn(1.8); f = 40 + 40 * np.exp(-t / 0.05)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5) + sosfilt(butter(2, 900, 'low', fs=SR, output='sos'), rng.normal(0, 1, len(t))) * np.exp(-t / 0.06) * 0.6
        return Pedalboard([Reverb(room_size=0.7, wet_level=0.25)])(np.vstack([x, x]).astype(np.float32), SR)
    if name == 'drop':
        t = nn(1.6); return (np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t / 0.6) + 35) / SR) * np.minimum(1, t / 0.01) * np.exp(-t / 0.5)).astype(np.float32)
    if name in ('whoosh', 'air', 'flash'):
        d = {'whoosh': 0.6, 'air': 0.45, 'flash': 0.7}[name]; t = nn(d); lo = {'whoosh': 500, 'air': 1500, 'flash': 300}[name]
        return (sosfilt(butter(2, [lo, lo * 6], 'band', fs=SR, output='sos'), rng.normal(0, 1, len(t))) * np.sin(np.pi * t / d) ** 2).astype(np.float32)
    if name == 'riser_end':  # райзер 2.4 с, полоса 400 Гц → 7 кГц, обрыв на событии (событие = конец)
        t = nn(2.4); x = rng.normal(0, 1, len(t)); out = np.zeros_like(x)
        for j in range(12):
            a, b = int(j * len(t) / 12), int((j + 1) * len(t) / 12); f = 400 * (17.5 ** (j / 11))
            out[a:b] = sosfilt(butter(2, [f, min(f * 2, 20000)], 'band', fs=SR, output='sos'), x)[a:b]
        return (out * (t / 2.4) ** 2).astype(np.float32)
    if name == 'rewind':
        t = nn(1.0); f = 700 + 1800 * t
        return ((np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + sosfilt(butter(2, [800, 4000], 'band', fs=SR, output='sos'), rng.normal(0, 1, len(t)))) * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 24 * t))) * np.sin(np.pi * t) ** 0.5).astype(np.float32)
    if name == 'crt':
        t = nn(3.4); x = np.sin(2 * np.pi * 11200 * t) * np.minimum(1, t / 0.3) * np.minimum(1, (3.4 - t) / 0.4)
        return sosfilt(butter(4, 12000, 'low', fs=SR, output='sos'), x).astype(np.float32)
    raise KeyError(name)
LOGOS = {k: S.logo(k) for k in ('full', 'short', 'tick')}
sfx = np.zeros((2, N), np.float32); sfx_log = []
times = [e[0] for e in C.SFX]
for si, (t, src, lvl, pan, what) in enumerate(C.SFX):
    log('sfx', si, t, src)
    if src.startswith('logo:'): y = LOGOS[src[5:]][0].copy()
    elif src.startswith('synth:'): y = synth_sfx(src[6:])
    elif src.startswith('free:'): y = load(C.FREE[src[5:]])
    else:
        y = load(src)
        if t > 81: y = Pedalboard([Reverb(room_size=0.3, wet_level=0.08)])(y, SR)
    y = np.atleast_2d(y)
    if y.shape[0] == 1: y = y[0]
    mono = y if y.ndim == 1 else y.mean(0)
    on = max(0, int(np.argmax(np.abs(mono) > 0.15 * np.abs(mono).max())) - int(0.004 * SR)); y = y[..., on:]
    nxt = min([x for x in times if x > t + 0.01] + [t + 9]); cap = max(0.25, min(0.9 if not src.startswith('free:') else 2.0, nxt - t - 0.12))
    if not src.startswith(('logo:', 'synth:')) and y.shape[-1] > int(cap * SR):
        y = y[..., :int(cap * SR)].copy(); y[..., -int(0.15 * SR):] *= np.linspace(1, 0, int(0.15 * SR))
    mono = y if y.ndim == 1 else y.mean(0)
    r = np.sqrt(np.maximum(0, uniform_filter1d(mono.astype(np.float64) ** 2, 2400))); pk = 20 * np.log10(r.max() + 1e-9)
    y = y * 10 ** ((V_PEAK50 + lvl - pk) / 20)
    swell = src in ('synth:whoosh', 'synth:air', 'synth:flash'); endev = src == 'synth:riser_end'
    r5 = np.sqrt(np.maximum(0, uniform_filter1d((y if y.ndim == 1 else y.mean(0)).astype(np.float64) ** 2, 240)))
    att = (np.argmax(r5) if swell else (y.shape[-1] if endev else np.argmax(r5 > 0.3 * r5.max()))) / SR
    tp = t - att
    if y.ndim == 1: S.add(sfx, y.astype(np.float32), tp, pan)
    else: S.add(sfx, (y * np.array([[1 - max(0, pan)], [1 + min(0, pan)]])).astype(np.float32), tp)
    sfx_log.append(dict(t=t, what=what, src=os.path.basename(src) if '/' in src else src, level=lvl, kind='end' if endev else ('peak' if swell else 'attack')))

log('SFX готовы')
# ---------- мастер ----------
mix = v + mus + amb + sfx
def limit(x, ceil_db, sr):
    pk = np.abs(x).max(0); tg = np.minimum(1, 10 ** (ceil_db / 20) / np.maximum(pk, 1e-9)); w = int(0.008 * sr)
    gg = np.minimum(uniform_filter1d(minimum_filter1d(tg, 2 * w + 1), 2 * w + 1), tg); return x * gg
def master_of(gain_db):  # 4× передискретизация кусками по 20 с с запасом 0.2 с
    out = np.zeros_like(mix); step = 20 * SR; pad = int(0.2 * SR)
    for a in range(0, N, step):
        a0, b0 = max(0, a - pad), min(N, a + step + pad)
        up = resample_poly(mix[:, a0:b0].astype(np.float64) * 10 ** (gain_db / 20), 4, 1, axis=1)
        y = resample_poly(limit(up, -1.3, SR * 4), 1, 4, axis=1)
        out[:, a:min(N, a + step)] = y[:, a - a0:a - a0 + min(step, N - a)]
    return out
g = -14.0 - lufs(mix)
for _ in range(4):
    master = master_of(g); l2 = lufs(master)
    if abs(l2 + 14) < 0.1: break
    g += -14 - l2
master = master.astype(np.float32)
os.makedirs('out/stems', exist_ok=True)
sf.write('out/master.wav', master.T, SR, subtype='PCM_24')
for nm, x in (('voice', v), ('music', mus), ('amb', amb), ('sfx', sfx)): sf.write(f'out/stems/full_{nm}.wav', x.T, SR, subtype='FLOAT')

log('мастер записан')
# ---------- замеры ----------
def ff_loud(p, ss=None, tt=None):
    cmd = ['ffmpeg', '-hide_banner', '-nostats'] + (['-ss', str(ss), '-t', str(tt)] if ss is not None else []) + ['-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-']
    e = subprocess.run(cmd, capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1]), float(re.findall(r'LRA:\s+(-?[\d.]+) LU', e)[-1])
I, TP, LRA = ff_loud('out/master.wav')
def wl(x, a, b):
    if b - a < int(0.4 * SR): return None
    try: return METER.integrated_loudness(x[:, a:b].T.astype(np.float64))
    except Exception: return None
hd = []
for i in range(0, N - SR, SR // 2):
    if sp[i:i + SR].mean() > 0.8:
        lv, lm = wl(v, i, i + SR), wl(mus, i, i + SR); la = wl(amb, i, i + SR)
        if lv and lv > -60: hd.append((i / SR, lv - (lm if lm and lm > -70 else -70), lv - (la if la and la > -70 else -70)))
pa = []; pe = np.flatnonzero(np.diff(np.r_[1, sp.astype(np.int8), 1]))
for a, b in zip(pe[::2], pe[1::2]):
    if (b - a) >= SR: pa.append((a / SR, b / SR, wl(amb, a, b)))
env5 = np.sqrt(np.maximum(0, uniform_filter1d(np.abs(sfx).max(0).astype(np.float64) ** 2, 240))); sync = []
for e in sfx_log:
    a_, b_ = int((e['t'] - 0.3) * SR), int((e['t'] + 0.3) * SR); seg = env5[max(0, a_):b_]
    if e['kind'] == 'peak': on = np.argmax(seg)
    elif e['kind'] == 'end': on = int(np.argmax(-np.diff(seg)))  # обрыв райзера — самый крутой спад
    else: on = np.argmax(seg > 0.3 * seg.max())
    sync.append(dict(e, off_frames=round(((on + max(0, a_)) / SR - e['t']) * 30, 2)))
bed = mus + amb; jumps = []
for s in C.TM['shots']:
    t = s['start']
    if 1 < t < T - 1:
        st = [a for a, b, _ in C.STOPS if abs(b - t) < 0.3]
        b4 = wl(bed, int(((st[0] if st else t) - (2 if st else 4)) * SR), int((st[0] if st else t) * SR)); af = wl(bed, int(t * SR), int((t + 0.4) * SR))
        if b4 and af and b4 > -70: jumps.append((round(t, 2), round(af - b4, 1)))
beats = []
for b in C.TM['beats']:
    a, e = b['cut_in'], b['cut_out']; hh = np.array([h for t, h, _ in hd if a <= t < e and h < 60]); aa = np.array([x for t, _, x in hd if a <= t < e and x < 60])
    Ib, TPb, LRAb = ff_loud('out/master.wav', a, e - a)
    beats.append(dict(beat=b['beat'], t0=a, t1=e, I=Ib, TP=TPb, LRA=LRAb, head_min=round(float(hh.min()), 1) if len(hh) else None,
                      head_med=round(float(np.median(hh)), 1) if len(hh) else None, amb_med=round(float(np.median(aa)), 1) if len(aa) else None,
                      music=[m['layers'] for m in music_log if m['t0'] < e and m['t1'] > a]))
hv = np.array([h for _, h, _ in hd if h < 60])
res = dict(I=I, TP=TP, LRA=LRA, head_min=round(float(hv.min()), 1), head_p10=round(float(np.percentile(hv, 10)), 1), head_med=round(float(np.median(hv)), 1),
           worst=sorted([(t, round(h, 1)) for t, h, _ in hd if h < 60], key=lambda x: x[1])[:8], n_windows=len(hv),
           amb_med=round(float(np.median([x for _, _, x in hd if x < 60])), 1), amb_pause=[(round(a, 1), round(b, 1), round(l, 1) if l else None) for a, b, l in pa],
           max_jump=max(jumps, key=lambda x: x[1]), jumps_over6=[j for j in jumps if j[1] > 6], beats=beats, sfx_sync=sync, music=music_log,
           silence_dbfs=round(20 * np.log10(np.sqrt(np.mean(master[:, int(727 * SR):int(729.5 * SR)] ** 2)) + 1e-12), 1))
json.dump(res, open('out/measure_full.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1, default=float)
print(json.dumps({k: res[k] for k in ('I', 'TP', 'LRA', 'head_min', 'head_p10', 'head_med', 'amb_med', 'max_jump', 'jumps_over6', 'worst', 'silence_dbfs')}, default=float))
print('sync >2:', [(s['t'], s['src'], s['off_frames']) for s in sync if abs(s['off_frames']) > 2])

log('замеры готовы')
# ---------- видео: картинка + мастер; последний кадр держим на хвост темы ----------
out = '../film/out/final/L006_full_sound.mp4'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '../film/out/final/L006_picture_voice.mp4', '-i', 'out/master.wav', '-map', '0:v', '-map', '1:a',
                '-vf', f'tpad=stop_mode=clone:stop_duration={C.OUTRO}', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '256k', '-t', f'{T:.3f}', out], check=True)
print('wrote', out)
