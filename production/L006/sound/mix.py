"""L006 — сведение отрезка фильма. Пилот: python mix.py A|B [t_end]
A — своя тема (synth.py), B — подложка Kevin MacLeod (incompetech, CC BY 4.0). Пишет out/pilot_*.wav/.mp4 и out/measure_*.json.
"""
import sys, os, json, re, glob, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfilt
from pedalboard import Pedalboard, PeakFilter, HighpassFilter, LowpassFilter, Limiter, Reverb, Compressor
import synth as S
from cues import MUSIC, AMB, SFX, STOPS, TAPESTOP, DUCK_UNDER_LIST, FADE_IN_AFTER_STOP

SR = S.SR; HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
VAR = sys.argv[1] if len(sys.argv) > 1 else 'A'; T = float(sys.argv[2]) if len(sys.argv) > 2 else 158.0
N = int(T * SR); METER = pyln.Meter(SR)
VOICE_LUFS = -16.0
rng = np.random.default_rng(3)

def load(p):
    if p.endswith('.mp3'):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
        return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()
    x, sr = sf.read(p, dtype='float32', always_2d=True); x = x.T
    if sr != SR: x = resample_poly(x, SR, sr, axis=1).astype(np.float32)
    return np.vstack([x[0], x[0]]) if x.shape[0] == 1 else x[:2]

def lufs(x):
    try: return METER.integrated_loudness(x.T.astype(np.float64))
    except Exception: return -70

def set_lufs(x, target):
    l = lufs(x); return x * 10 ** ((target - l) / 20) if l > -69 else x

def fades(x, a=0.03, r=0.03):
    n = x.shape[1]; na, nr = int(a * SR), int(r * SR)
    if na: x[:, :na] *= np.linspace(0, 1, na)
    if nr: x[:, -nr:] *= np.linspace(1, 0, nr)
    return x

# ---------- голос ----------
v = load('../out/voice_vg_en.wav')[:, :N]
v = Pedalboard([HighpassFilter(80), Compressor(threshold_db=-22, ratio=2.5, attack_ms=8, release_ms=120)])(v, SR)
v = set_lufs(v, VOICE_LUFS)
words = json.load(open('../out/words.json', encoding='utf8'))['words']
speech = np.zeros(N, bool)
for w in words:
    if w['s'] < T: speech[int(w['s'] * SR):int(min(w['e'], T) * SR)] = True
# склеить зазоры < 0.5 с — это не паузы
idx = np.flatnonzero(np.diff(speech.astype(int)))
segs = []; on = None
for i in range(N):
    break
sp = speech.copy(); edges = np.flatnonzero(np.diff(np.r_[0, sp.astype(int), 0]))
runs = list(zip(edges[::2], edges[1::2]))
for (a0, a1), (b0, b1) in zip(runs, runs[1:]):
    if (b0 - a1) < 0.5 * SR: sp[a1:b0] = True

def env_follow(target, att=0.1, rel=0.5, look=0.15):
    """target — дБ-кривая; упреждение look, атака на спад att, отпуск rel (сглаживание по 1 мс)."""
    hop = SR // 1000; t = target[::hop]; sh = int(look * 1000); t = np.r_[t[sh:], np.full(sh, t[-1])]
    out = np.empty_like(t); g = t[0]; ka, kr = 1 - np.exp(-1 / (att * 1000)), 1 - np.exp(-1 / (rel * 1000))
    for i, x in enumerate(t):
        g += (x - g) * (ka if x < g else kr); out[i] = g
    return np.interp(np.arange(N), np.arange(len(out)) * hop, out)

duck_db = env_follow(np.where(sp, -2.0, 3.0))  # музыка: под речью −2, в паузах +3 (размах 5 дБ)
amb_db = env_follow(np.where(sp, -1.0, 2.0))

# ---------- музыка ----------
VOICE_EQ = Pedalboard([PeakFilter(2600, -4.0, 0.8), HighpassFilter(40)])
mus = np.zeros((2, N), np.float32); music_log = []
for (t0, t1, kind, th, lvl, mac) in MUSIC:
    if t0 >= T: continue
    t1 = min(t1, T); d = t1 - t0
    if VAR == 'A':
        y, bpm = S.piece(kind, d, theme_at=[(a - t0, n) for a, n in th], seed=int(t0 * 10))
    else:
        y = load(f"../../L004/sound/music/candidates/{mac[0]}"); off = int(mac[1] * SR); y = y[:, off:off + int(d * SR) + 1]; bpm = None
    y = y[:, :int(d * SR)].copy()
    if t1 in TAPESTOP:  # остановка плёнки: скорость 1 → 0
        ts = TAPESTOP[t1]; n = int(ts * SR); seg = y[:, -n:]
        pos = np.cumsum(np.linspace(1, 0, n)); pos = np.clip(pos, 0, n - 1)
        y[:, -n:] = np.vstack([np.interp(pos, np.arange(n), seg[c]) for c in range(2)]) * np.linspace(1, 0.2, n)
    y = VOICE_EQ(y.astype(np.float32), SR)
    y = set_lufs(y, VOICE_LUFS + lvl)
    y = fades(y, FADE_IN_AFTER_STOP if any(abs(t0 - b) < 0.05 for _, b, _ in STOPS) else 0.02, 0.03)
    i0 = int(t0 * SR); mus[:, i0:i0 + y.shape[1]] += y[:, :N - i0]
    music_log.append(dict(t0=t0, t1=t1, kind=kind if VAR == 'A' else mac[0], level=lvl, bpm=bpm))
mus *= 10 ** (duck_db / 20)

# ---------- фоны ----------
def synth_bed(name, d):
    n = int(d * SR); t = np.arange(n) / SR
    if name == 'camhiss':
        x = sosfilt(butter(2, [2000, 7500], 'band', fs=SR, output='sos'), rng.normal(0, 1, (2, n))) + 0.05 * np.sin(2 * np.pi * 15.0 * t)
    elif name == 'neon':
        x = sum(np.sin(2 * np.pi * 60 * k * t) / k for k in (1, 2, 3, 5)) * (1 + 0.1 * np.sin(2 * np.pi * 0.3 * t)); x = np.vstack([x, x])
    return x.astype(np.float32)

AMB_EQ = Pedalboard([HighpassFilter(60), LowpassFilter(8000), PeakFilter(2600, -3.0, 0.8)])
amb = np.zeros((2, N), np.float32)
for (src, t0, t1, lvl, note) in AMB:
    if t0 >= T: continue
    t1 = min(t1, T); d = t1 - t0 + 0.5  # хвост 0.5 с (L-cut)
    if src.startswith('synth:'): y = synth_bed(src[6:], d)
    else:
        y = load(src)
        while y.shape[1] < d * SR: y = np.hstack([y, y])
        o = rng.integers(0, max(1, y.shape[1] - int(d * SR))); y = y[:, o:o + int(d * SR)]
    y = AMB_EQ(y.astype(np.float32), SR); y = set_lufs(y, VOICE_LUFS + lvl)
    y = fades(y.copy(), 0.6 if t0 > 0 else 0.0, 0.5)
    if note.startswith('зоопарк') or note.startswith('шипение'):
        y[:, int((t1 - t0) * SR):] = 0; y[:, int((t1 - t0) * SR) - 240:int((t1 - t0) * SR)] *= np.linspace(1, 0, 240)  # обрыв на стоп-кадре
    i0 = int(t0 * SR); n = min(y.shape[1], N - i0); amb[:, i0:i0 + n] += y[:, :n]
a0, a1, g = DUCK_UNDER_LIST; k = np.ones(N); k[int(a0 * SR):int(min(a1, T) * SR)] = 10 ** (g / 20)
amb *= k * 10 ** (amb_db / 20)

# ---------- SFX ----------
vr = np.sqrt(np.convolve(v[0] ** 2, np.ones(2400) / 2400, 'same'))
V_PEAK50 = 20 * np.log10(np.percentile(vr[sp], 95) + 1e-9)

def synth_sfx(name):
    def n_(s): return np.arange(int(s * SR)) / SR
    if name == 'ui': return S.tick(0.8, 2349)
    if name == 'ui_low':
        t = n_(0.12); x = np.sin(2 * np.pi * 587 * t) * np.exp(-t / 0.04) * 0.6; tk = S.tick(0.5, 1175); x[:len(tk)] += tk
        return x.astype(np.float32)
    if name == 'ui_stop': return np.r_[S.tick(0.7, 2349), S.tick(0.6, 1760)].astype(np.float32)
    if name == 'ui_slide': t = n_(0.18); return (np.sin(2 * np.pi * np.cumsum(1760 + 1200 * t / 0.18) / SR) * np.sin(np.pi * t / 0.18) ** 2 * 0.3).astype(np.float32)
    if name == 'rec':
        t = n_(0.5); m = sosfilt(butter(2, [300, 1200], 'band', fs=SR, output='sos'), rng.normal(0, 1, len(t))) * np.exp(-t / 0.25) * 0.3
        m[:int(0.012 * SR)] += S.tick(1.0, 1500)[:int(0.012 * SR)]; return m.astype(np.float32)
    if name == 'impact':
        t = n_(1.8); f = 40 + 40 * np.exp(-t / 0.05)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5) + sosfilt(butter(2, 900, 'low', fs=SR, output='sos'), rng.normal(0, 1, len(t))) * np.exp(-t / 0.06) * 0.6
        return Pedalboard([Reverb(room_size=0.7, wet_level=0.25)])(np.vstack([x, x]).astype(np.float32), SR)
    if name == 'drop':
        t = n_(1.6); x = np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t / 0.6) + 35) / SR) * np.minimum(1, t / 0.01) * np.exp(-t / 0.5)
        return x.astype(np.float32)
    if name in ('whoosh', 'air', 'flash'):
        d = {'whoosh': 0.6, 'air': 0.45, 'flash': 0.7}[name]; t = n_(d); nz = rng.normal(0, 1, len(t))
        lo = {'whoosh': 500, 'air': 1500, 'flash': 300}[name]
        x = sosfilt(butter(2, [lo, lo * 6], 'band', fs=SR, output='sos'), nz) * np.sin(np.pi * t / d) ** 2
        return x.astype(np.float32)
    if name == 'rewind':
        t = n_(1.0); f = 700 + 1800 * t; x = (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + sosfilt(butter(2, [800, 4000], 'band', fs=SR, output='sos'), rng.normal(0, 1, len(t)))) * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 24 * t))) * np.sin(np.pi * t) ** 0.5
        return x.astype(np.float32)
    if name == 'crt':
        t = n_(3.4); x = np.sin(2 * np.pi * 11200 * t) * np.minimum(1, t / 0.3) * np.minimum(1, (3.4 - t) / 0.4)
        return sosfilt(butter(4, 12000, 'low', fs=SR, output='sos'), x).astype(np.float32)
    raise KeyError(name)

LOGOS = {k: S.logo(k) for k in ('full', 'short', 'tick')}
sfx = np.zeros((2, N), np.float32); sfx_log = []
for (t, src, lvl, pan, what) in SFX:
    if t >= T: continue
    if src.startswith('logo:'):
        y, _ = LOGOS[src[5:]]; y = y.copy()
    elif src.startswith('synth:'): y = synth_sfx(src[6:])
    else:
        y = load(src); y = Pedalboard([Reverb(room_size=0.3, wet_level=0.08)])(y, SR) if t > 81 else y
    y = np.atleast_2d(y)
    mono = y if y.ndim == 1 or y.shape[0] == 1 else y.mean(0)
    mono = np.atleast_1d(np.squeeze(mono))
    on = int(np.argmax(np.abs(mono) > 0.15 * np.abs(mono).max()))  # обрезка до атаки: удар ровно на событии
    on = max(0, on - int(0.004 * SR)); y = y[..., on:]
    if y.ndim == 2 and y.shape[0] == 1: y = y[0]
    nxt = min([e[0] for e in SFX if e[0] > t + 0.01] + [t + 9]); cap = max(0.25, min(0.9, nxt - t - 0.12))
    if not src.startswith(('logo:', 'synth:')) and y.shape[-1] > int(cap * SR):  # фоли — короткий жест, без длинных хвостов
        y = y[..., :int(cap * SR)].copy(); y[..., -int(0.15 * SR):] *= np.linspace(1, 0, int(0.15 * SR))
    mono = y if y.ndim == 1 else y.mean(0)
    r = np.sqrt(np.convolve(mono ** 2, np.ones(2400) / 2400, 'same')); pk = 20 * np.log10(r.max() + 1e-9)
    y = y * 10 ** ((V_PEAK50 + lvl - pk) / 20)
    swell = src in ('synth:whoosh', 'synth:air', 'synth:flash')
    # «атака» клипа: первый момент, где огибающая 5 мс ≥ 30 % максимума; у свиста — его пик. Её и ставим на событие.
    r5 = np.sqrt(np.convolve((y if y.ndim == 1 else y.mean(0)) ** 2, np.ones(240) / 240, 'same'))
    att = (np.argmax(r5) if swell else np.argmax(r5 > 0.3 * r5.max())) / SR
    tp = t - att
    if y.ndim == 1: S.add(sfx, y.astype(np.float32), tp, pan)
    else: S.add(sfx, (y * np.array([[1 - max(0, pan)], [1 + min(0, pan)]])).astype(np.float32), tp)
    # проверка по готовой дорожке: атака в окне ±0.3 с вокруг события, измеренная заново на сведённом SFX-клипе
    sfx_log.append(dict(t=t, ev=round(tp + att, 4), what=what, src=os.path.basename(src) if '/' in src else src, level=lvl))

# ---------- мастер ----------
mix = v + mus + amb + sfx
pre = lufs(mix); g = -14.0 - pre
up = resample_poly(mix * 10 ** (g / 20), 4, 1, axis=1).astype(np.float32)
from scipy.ndimage import minimum_filter1d, uniform_filter1d
def limit(x, ceil_db, sr):  # пиковый лимитер с упреждением по 4× передискретизации (true peak)
    pk = np.abs(x).max(0); tg = np.minimum(1, 10 ** (ceil_db / 20) / np.maximum(pk, 1e-9)); w = int(0.008 * sr)
    gg = uniform_filter1d(minimum_filter1d(tg, 2 * w + 1), w * 2 + 1); gg = np.minimum(gg, tg)
    return x * gg
for _ in range(3):
    up2 = limit(up, -1.3, SR * 4); l2 = lufs(resample_poly(up2, 1, 4, axis=1))
    if abs(l2 + 14) < 0.15: break
    up *= 10 ** ((-14 - l2) / 20)
master = resample_poly(up2, 1, 4, axis=1).astype(np.float32)
os.makedirs('out', exist_ok=True)
tag = {'A': 'A_own', 'B': 'B_macleod'}[VAR]
wav = f'out/pilot_{tag}.wav'; sf.write(wav, master.T, SR, subtype='PCM_24')
for nm, x in (('voice', v), ('music', mus), ('amb', amb), ('sfx', sfx)): sf.write(f'out/stems/{tag}_{nm}.wav', x.T, SR, subtype='FLOAT')

# ---------- замеры ----------
def ff_loud(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]); LRA = float(re.findall(r'LRA:\s+(-?[\d.]+) LU', e)[-1]); TP = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1])
    return I, TP, LRA
I, TP, LRA = ff_loud(wav)

def win_lufs(x, a, b):
    seg = x[:, a:b]
    if seg.shape[1] < int(0.4 * SR): return None
    try: return METER.integrated_loudness(seg.T.astype(np.float64))
    except Exception: return None
# запас голоса над музыкой по окнам речи (строки ≥ 1 с, окна 1 с внутри речи)
hd = []
for i in range(0, N - SR, SR // 2):
    if sp[i:i + SR].mean() > 0.8:
        lv, lm = win_lufs(v, i, i + SR), win_lufs(mus, i, i + SR)
        if lv and lv > -60: hd.append((i / SR, lv - (lm if lm and lm > -70 else -70)))
hv = np.array([h for _, h in hd if h < 60]) if hd else np.array([])
mus_speech = [(t, h) for t, h in hd if h < 60]
# фон в паузах ≥ 1 с
pa = []
pe = np.flatnonzero(np.diff(np.r_[1, sp.astype(int), 1]))
for a, b in zip(pe[::2], pe[1::2]):
    if (b - a) >= SR:
        l = win_lufs(amb, a, b); pa.append((a / SR, b / SR, l))
amb_speech = [(t, win_lufs(v, int(t * SR), int(t * SR) + SR) - (win_lufs(amb, int(t * SR), int(t * SR) + SR) or -70)) for t, _ in hd[::4]]
# SFX: совпадение атаки с событием
sync = []  # независимо: атака на готовом SFX-стеме в окне [событие −0.3; +0.3] с
env5 = np.sqrt(np.maximum(0, uniform_filter1d(np.abs(sfx).max(0).astype(np.float64) ** 2, 240)))
for e in sfx_log:
    a_, b_ = int((e['t'] - 0.3) * SR), int((e['t'] + 0.3) * SR); seg = env5[max(0, a_):b_]
    sw = e['src'] in ('synth:whoosh', 'synth:air', 'synth:flash')
    on = (np.argmax(seg) if sw else np.argmax(seg > 0.3 * seg.max())) + max(0, a_)  # первый выход огибающей 5 мс на 30 % от максимума окна
    sync.append(dict(e, off_frames=round((on / SR - e['t']) * 30, 2)))
# скачок на склейках: краткосрочная громкость 0.4 с после vs 2 с до (музыка+фон+sfx)
bed = mus + amb  # непрерывность подложки; SFX на склейке — само событие, меряется отдельно
shots = json.load(open('../animatic/timing.json', encoding='utf8'))['shots']
jumps = []
for s in shots:
    t = s['start']
    if 1 < t < T - 1:
        b4 = win_lufs(bed, int((t - 4) * SR), int(t * SR)); af = win_lufs(bed, int(t * SR), int((t + 0.4) * SR))
        st = [a for a, b, _ in STOPS if abs(b - t) < 0.3]
        if st: b4 = win_lufs(bed, int((st[0] - 2) * SR), int(st[0] * SR))  # возврат после стопа — к уровню до стопа
        if b4 and af and b4 > -70: jumps.append((round(t, 2), round(af - b4, 1)))
res = dict(variant=tag, I=I, TP=TP, LRA=LRA, voice_lufs_premaster=VOICE_LUFS, master_gain_db=round(g, 2),
           headroom_min=round(float(hv.min()), 1) if len(hv) else None, headroom_median=round(float(np.median(hv)), 1) if len(hv) else None,
           headroom_p10=round(float(np.percentile(hv, 10)), 1) if len(hv) else None, n_windows=len(hv),
           worst_windows=sorted(mus_speech, key=lambda x: x[1])[:5],
           amb_pause=[(round(a, 1), round(b, 1), round(l, 1) if l else None) for a, b, l in pa],
           amb_rel_voice_median=round(float(np.median([x[1] for x in amb_speech])), 1),
           sfx_sync=sync, max_cut_jump=max(jumps, key=lambda x: x[1]) if jumps else None, cut_jumps_over6=[j for j in jumps if j[1] > 6],
           music=music_log)
json.dump(res, open(f'out/measure_{tag}.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(json.dumps({k: res[k] for k in ('I', 'TP', 'LRA', 'headroom_min', 'headroom_p10', 'headroom_median', 'amb_rel_voice_median', 'max_cut_jump', 'cut_jumps_over6', 'worst_windows')}, ensure_ascii=False))
print('sync worst', max(abs(s['off_frames']) for s in sync))

# ---------- видео ----------
mp4 = f'out/pilot_{tag}.mp4'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-t', str(T), '-i', '../film/out/final/L006_picture_voice.mp4', '-i', wav,
                '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', str(T), '-shortest', mp4], check=True)
print('wrote', wav, mp4)
