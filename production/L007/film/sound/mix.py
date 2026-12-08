"""L007, биты 2–13 (995,7 с) — звук, вариант A. Основа — конвейер сцены 1 (../../scene1/sound/mix.py) и пилот (../../sound/live.py).
Пересборка:  C:/dev/tools/sound-venv/Scripts/python.exe mix.py   затем  measure.py
Входы: ../../voice/beatNN.wav, beatNN_chars.wav, lines.json, words.json; таймкоды картинки — ../STAGE_A/B/C.md (вписаны ниже по планам).
Выход: beatNN_mix.wav, film_2_13_mix.wav, film_2_13_music_sfx.wav, L007_full_mix.wav, stems/*.flac, cues.json.
Всё CC0 (см. ../../sound/CREDITS.md и production/L003/sound/LICENSES.md); VoiceGen-SFX (vg_*) не используются.
"""
import sys, os, json, subprocess, re
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfilt, lfilter
from scipy.ndimage import minimum_filter1d, uniform_filter1d, maximum_filter1d
from pedalboard import Pedalboard, LowpassFilter, HighpassFilter, Reverb, PeakFilter, Distortion

HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
sys.path.insert(0, os.path.abspath('../../sound')); import live as L
SR = L.SR; METER = pyln.Meter(SR); RNG = np.random.default_rng(1869)
VOICE = '../../voice'; REC = '../../../L003/sound/lib/rec/'; FS7 = 'C:/dev/tools/samples/freesound/l007/'
TMP = os.environ.get('L007_TMP', os.path.join(HERE, '_tmp')); os.makedirs(TMP, exist_ok=True); os.makedirs('stems', exist_ok=True)
LJ = json.load(open(VOICE + '/lines.json', encoding='utf8')); WJ = json.load(open(VOICE + '/words.json', encoding='utf8'))
BEATS = {int(k): v for k, v in LJ['beats'].items()}
FPS = 30

# ---------- утилиты (как в сцене 1) ----------
def load(p):
    x, sr = sf.read(p, dtype='float32', always_2d=True); x = x.T
    if sr != SR: x = resample_poly(x, SR, sr, axis=1).astype(np.float32)
    return np.vstack([x[0], x[0]]) if x.shape[0] == 1 else x[:2].copy()
def loadmp3(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()
def lufs(x):
    try: v = METER.integrated_loudness(x.T.astype(np.float64)); return v if np.isfinite(v) else -70.0
    except Exception: return -70.0
def fade(x, a=0.02, r=0.05):
    x = x.copy(); n = x.shape[1]; na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: x[:, :na] *= np.linspace(0, 1, na)
    if nr: x[:, -nr:] *= np.linspace(1, 0, nr)
    return x
def pb(x, *fx): return Pedalboard(list(fx))(x.astype(np.float32), SR)
def seg(x, a, b): return x[:, int(a * SR):int(b * SR)]
def loop(x, dur, off=0.0):
    n = int(dur * SR); i0 = int(off * SR) % x.shape[1]; x = np.roll(x, -i0, axis=1)
    return np.tile(x, (1, n // x.shape[1] + 1))[:, :n]
def pink(n):
    w = RNG.standard_normal(n); return lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400], w)
def gas(dur):
    n = int(dur * SR); t = np.arange(n) / SR; sos = butter(2, [2000, 6000], 'band', fs=SR, output='sos')
    return (np.vstack([sosfilt(sos, pink(n)), sosfilt(sos, pink(n))]) * 10 ** (np.sin(2 * np.pi * 0.11 * t) / 20)).astype(np.float32)
def wind(dur, lo=150, hi=900):
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for c in range(2):
        x = sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), pink(n))
        g = 0.55 + 0.45 * np.sin(2 * np.pi * (0.07 + 0.02 * c) * t + c) * np.sin(2 * np.pi * 0.023 * t + 1.3)
        out.append(x * np.clip(g, 0.1, 1))
    return np.array(out, np.float32)
def rumble(dur, f=1.4):
    """Машина/колесо парохода (синтез): НЧ-шум 40–220 Гц, пульс колеса f Гц."""
    n = int(dur * SR); t = np.arange(n) / SR; x = sosfilt(butter(2, [40, 220], 'band', fs=SR, output='sos'), pink(n))
    g = 0.6 + 0.4 * np.clip(np.sin(2 * np.pi * f * t), 0, 1) ** 2; return np.vstack([x * g, np.roll(x * g, 300)]).astype(np.float32)
def varispeed(x, r0, r1):
    n = x.shape[1]; rate = np.linspace(r0, r1, n); ph = np.cumsum(rate); ph = ph[ph < n - 1]
    return np.vstack([np.interp(ph, np.arange(n), x[c]) for c in range(2)]).astype(np.float32)
def wow(x, depth=0.006, f=0.55, ratio=1.0):
    """«Кривое зеркало» what-if: плавающая высота (воубл ленты) ± depth, общий сдвиг ratio."""
    n = x.shape[1]; t = np.arange(n) / SR; rate = ratio * (1 + depth * np.sin(2 * np.pi * f * t)); ph = np.cumsum(rate); ph = ph[ph < n - 1]
    return np.vstack([np.interp(ph, np.arange(n), x[c]) for c in range(2)]).astype(np.float32)
def oldtone(x):
    """Лёгкая «старая» окраска (гравюра / what-if): полоса 280–4200 Гц, мягкая сатурация."""
    return pb(x, HighpassFilter(280), LowpassFilter(4200), Distortion(4.0)) * 0.8
def shepard(dur, semis_per_s=0.5, center=330.0, sigma=1.1):
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for k in range(9):
        f = 27.5 * 2 ** ((k + t * semis_per_s / 12) % 9); ph = 2 * np.pi * np.cumsum(f) / SR
        out += np.exp(-0.5 * ((np.log2(f / center)) / sigma) ** 2) * np.sin(ph)
    return pb(np.vstack([out, np.roll(out, 240)]), Reverb(room_size=0.8, wet_level=0.3, dry_level=0.7))
def trim(x, dur=None, pre=0.004, thr=0.1):
    m = np.abs(x).max(0); i = int(np.argmax(m > m.max() * thr)); a = max(0, i - int(pre * SR)); y = x[:, a:]
    return fade(y[:, :int(dur * SR)] if dur else y, 0.001, 0.03)
CACHE = {}
def rec(name):
    if name not in CACHE:
        p = REC + ('amb/' if name.startswith('amb_') else 'foley/') + name + '.wav'; CACHE[name] = load(p)
    return CACHE[name]

# ---------- общие материалы ----------
TICKS = []
for f, lim in (('clock_Martineerok_164080.mp3', 10), ('clock_Duasun_323626.mp3', 6)):
    x = loadmp3(FS7 + f); m = np.abs(x).max(0); h = 96
    e = np.array([m[i:i + h].max() for i in range(0, len(m) - h, h)]); db = 20 * np.log10(e + 1e-9); on = []; i = 10
    while i < len(db) - 80:
        if db[i] > np.median(db[i - 10:i]) + 15: on.append((db[i:i + 5].max(), i * h)); i += 50
        else: i += 1
    on.sort(reverse=True)
    for _, a in on[:lim]:
        a0 = max(0, a - int(0.003 * SR)); s = x[:, a0:a0 + int(0.15 * SR)]; TICKS.append(fade(s / (np.abs(s).max() + 1e-9), 0.001, 0.03))
RELAY = loadmp3(FS7 + 'relay_bassmosphere_384698.mp3'); RELAY = fade(RELAY[:, int(0.072 * SR):int(0.160 * SR)], 0.0005, 0.02)
KEY_DN = RELAY / np.abs(RELAY).max(); KEY_UP = pb(varispeed(KEY_DN, 1.15, 1.15), HighpassFilter(1500)); KEY_UP = KEY_UP / np.abs(KEY_UP).max() * 0.35
TYPE = trim(rec('type_key_01'), 0.06); BELL = rec('bell_strike_02')

# ---------- музыкальные блоки (VSCO через live.py) ----------
def grant(dur=2.8, seed=31):
    sg = L.Song(seed)
    for s in range(12): sg.note('drums', s * 0.06, 38, 0.05, 40 + 4 * s, hum=0.002)
    sg.note('drums', 0.75, 38, 0.1, 100, hum=0); sg.note('drums', 1.25, 38, 0.1, 70, hum=0); sg.note('drums', 1.5, 38, 0.1, 90, hum=0)
    for t0, m, d in ((0.75, 50, 0.7), (1.5, 57, 0.4), (1.9, 55, 0.25), (2.15, 50, 0.6)): sg.note('trumpet', t0, m, d, 70, hum=0.005)
    for t0, m, d in ((0.75, 38, 0.7), (1.5, 45, 0.4), (2.15, 38, 0.6)): sg.note('tuba', t0, m, d, 60, hum=0.005)
    return pb(sg.render(dur, room=0.7, wet=0.25), LowpassFilter(1800))
def grant_drum(dur, hits=(0.0,), vel=90, seed=32):
    sg = L.Song(seed)
    for h in hits: sg.note('drums', h, 38, 0.1, vel, hum=0)
    return pb(sg.render(dur, room=0.6, wet=0.2), LowpassFilter(2500))
def chord(dur=4.0, seed=61, strings_only=False, a=0.0):
    sg = L.Song(seed)
    if not strings_only:
        for m, v in ((38, 70), (50, 66), (57, 62), (62, 66), (66, 64)): sg.note('piano', 0.0, m, dur - 0.5, v, hum=0.004)
    for inst, m in (('violas', 62), ('violins', 63), ('cellos', 50)): sg.note(inst, 0.05, m, dur - 0.8, 38, hum=0)
    return sg.render(dur, room=0.75, wet=0.3)
def quartet(dur, bpm=60, minor=False, full=False, seed=11, vel=62, melody=True, strings=True, piano=True):
    b = 60 / bpm; bar = 3 * b; sg = L.Song(seed); prog = L.CH_MIN if minor else L.CH_MAJ; nb = int(np.ceil(dur / bar)) + 1
    for k in range(nb):
        root, v = prog[k % 4]; T = k * bar
        sg.note('cellos', T, root + 12, bar * 0.98, vel - 14, hum=0); sg.note('violas', T, v[1], bar * 0.98, vel - 18, hum=0)
        if full:
            sg.note('violins', T, v[2] + 12, bar * 0.98, vel - 18, hum=0); sg.note('contrabass', T, root, bar * 0.98, vel - 16, hum=0)
            if k % 4 in (0, 2): L.phrase(sg, 'violins', T, b, L.THEME if k % 4 == 0 else L.ANSWER, minor=minor, vel=vel - 10, hum=0.004)
    out = np.zeros((2, int(dur * SR)), np.float32)
    if strings: out += sg.render(dur, room=0.6, wet=0.22) * 0.6
    if piano: out += L.gould(dur, bpm=bpm, minor=minor, sparse=True, vel=vel, seed=seed + 1, melody=melody, room=0.55, wet=0.22)[:, :out.shape[1]]
    return out
def notes(inst, seq, dur, room=0.55, wet=0.25, seed=71):
    """seq: [(t, midi, d, vel)]"""
    sg = L.Song(seed)
    for t, m, d, v in seq: sg.note(inst, t, m, d, v, hum=0.003)
    return sg.render(dur, room=room, wet=wet)
def harm(dur, ms=(74, 81, 86), vel=34, seed=72):
    sg = L.Song(seed)
    for m in ms: sg.note('trem', 0.0, m, dur - 0.3, vel, hum=0)
    return pb(sg.render(dur, room=0.8, wet=0.35), HighpassFilter(500))
def low(dur, toms=True, bpm=120, vel=58, seed=73):
    x = L.organ_pedal(dur, notes=(26, 38), vel=vel, seed=seed)[:, :int(dur * SR)]
    if toms: x = x + L.beat(dur, bpm=bpm, meter=2, toms=True, seed=seed + 1)[:, :x.shape[1]] * 0.7
    return x
def tuning(dur, seed=74):
    r = np.random.default_rng(seed); sg = L.Song(seed)
    for k in range(14):
        inst = ['violins', 'violas', 'cellos', 'trumpet'][k % 4]; m = {'violins': 69, 'violas': 62, 'cellos': 45, 'trumpet': 64}[inst] + int(r.integers(-2, 3)) * (0 if k < 4 else 1)
        sg.note(inst, float(r.uniform(0, dur - 1.0)), m, float(r.uniform(0.6, 1.6)), int(r.integers(30, 55)), hum=0)
    return sg.render(dur, room=0.85, wet=0.35)
def fisk_lull(dur, bpm=60, vel=52, seed=75):
    """Колыбельная из марша: один корнет, медленно, без малого и тубы."""
    return L.fisk(dur, bpm=bpm, vel=vel, seed=seed, snare=False, tuba=False, room=0.75, wet=0.3, lp=2500)
def fisk_funeral(dur, bpm=58, seed=76, cornet=True):
    b = 60 / bpm; bar = 2 * b; sg = L.Song(seed); nb = int(np.ceil(dur / bar)) + 1
    for k in range(nb):
        T = k * bar; sg.note('tuba', T, 26, b * 0.9, 70, hum=0.006); sg.note('tuba', T + b, 33, b * 0.8, 58, hum=0.006)
        sg.note('drums', T, 38, 0.1, 45, hum=0.004)
    x = sg.render(dur, room=0.8, wet=0.3)
    if cornet: x = x + L.fisk(dur, bpm=bpm, vel=62, seed=seed + 1, snare=False, tuba=False, room=0.85, wet=0.35, lp=1800)[:, :x.shape[1]] * 0.9
    return pb(x, LowpassFilter(2400))

# ---------- морзе (American) ----------
AM = {'G': '--.', 'O': '. .', 'L': '_', 'D': '-..', 'S': '...', 'E': '.'}; DUR = {'.': 1, '-': 3, '_': 6}
def morse_events(wd, t0, u):
    ev = []; t = t0
    for li, ch in enumerate(wd):
        prev = False
        for s in AM[ch]:
            if s == ' ': t += 2 * u; prev = False; continue
            if prev: t += u
            d = DUR[s] * u; ev.append((round(t, 4), round(t + d, 4), s)); t += d; prev = True
        if li < len(wd) - 1: t += 4 * u
    return ev, t
def morse_fit(wd, t0, t_last):
    """Единица подбирается так, чтобы первое нажатие = t0, конец последнего = t_last (по картинке)."""
    _, end1 = morse_events(wd, 0.0, 1.0); u = (t_last - t0) / end1; ev, _ = morse_events(wd, t0, u); return ev, u
def picture_morse(code, t0, u):   # копия morse() из ../stage_C/film.js — где ключ нажат в кадре
    P = []; t = t0
    for ch in code:
        if ch == ' ': t += 2 * u; continue
        d = 3 * u if ch == '-' else u; P.append((t, d)); t += d + u
    return P, t

# ================= сборка бита =================
class Beat:
    def __init__(s, b):
        s.b = b; s.info = BEATS[b]; s.dur = s.info['dur']; s.off = s.info['film_start']; s.N = int(round(s.dur * SR))
        s.TAIL = 4.0; s.NT = s.N + int(s.TAIL * SR)
        s.lines = {x['line']: x for x in LJ['lines'] if x['beat'] == b}
        s.words = [dict(w, s=w['s'] - s.off, e=w['e'] - s.off) for w in WJ['words'] if w.get('beat') == b and w.get('sp', 'NARRATOR') == 'NARRATOR']
        s.chars = [c for c in LJ['chars'] if c['beat'] == b]
        s.bus = {k: np.zeros((2, s.NT), np.float32) for k in ('amb', 'mus', 'sfx', 'clock', 'morse', 'chars_bg', 'chars_dry')}
        s.cues = []; s.stops = []; s.quiet = set(); s.morse_meta = []; s.bedstops = []
    # время
    def S(s, n): return s.lines[n]['start']
    def E(s, n): return s.lines[n]['end']
    def W(s, line, w, k=0, end=False):
        c = [x for x in s.words if x['line'] == line and x['w'].lower().strip('.,?!…"—:;') == w.lower()]
        if not c: raise KeyError(f'бит {s.b}: нет слова {w!r} в строке {line}')
        return c[k]['e' if end else 's']
    def Wd(s, line, w, default, end=False):
        try: return s.W(line, w, end=end)
        except KeyError: return default
    def cue(s, t, kind, what, dur=None, **kw):
        d = dict(beat=s.b, t=round(float(t), 3), film_t=round(float(t + s.off), 3), kind=kind, what=what)
        if dur: d['dur'] = round(float(dur), 3)
        d.update(kw); s.cues.append(d)
    # размещение
    def place(s, busname, x, t, target=None, peak=None, a=0.02, r=0.05, pan=None):
        bus = s.bus[busname]
        if x.ndim == 1: x = np.vstack([x, x])
        if pan is not None: x = x * np.array([[np.cos((pan + 1) * np.pi / 4) * 1.414], [np.sin((pan + 1) * np.pi / 4) * 1.414]], np.float32)
        if target is not None:
            if x.shape[1] >= int(0.5 * SR):
                l = lufs(x); x = x * 10 ** ((target - l) / 20) if l > -69 else x
            else: peak = target + 12          # короткий звук: пик ≈ цель + 12 дБ
        if peak is not None: x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak / 20)
        x = fade(x, a, r); i = int(round(t * SR))
        if i < 0: x = x[:, -i:]; i = 0
        if i >= bus.shape[1]: return
        n = min(x.shape[1], bus.shape[1] - i); bus[:, i:i + n] += x[:, :n]
    def mus(s, t0, t1, x, tgt, what, a=0.05, r=0.08, pan=None):
        x = x[:, :int((t1 - t0) * SR)]; s.place('mus', x, t0, target=tgt, a=a, r=r, pan=pan); s.cue(t0, 'music', what, dur=t1 - t0)
    def amb(s, t0, t1, src, tgt, what, off=0.0, fx=(), a=0.4, r=0.4):
        x = loop(src if isinstance(src, np.ndarray) else rec(src), t1 - t0, off)
        if fx: x = pb(x, *fx)
        s.place('amb', x, t0, target=tgt, a=a, r=r); s.cue(t0, 'amb', what, dur=t1 - t0)
    def gasr(s, t0, t1, tgt=-44, what='газовые рожки шипят'):
        s.place('amb', gas(t1 - t0), t0, target=tgt, a=0.5, r=0.3); s.cue(t0, 'amb', what, dur=t1 - t0)
    def sx(s, t, name, tgt, what, dur=None, fx=(), pan=None, a=0.002, r=0.05, cut=None, raw=False, busname='sfx'):
        x = rec(name) if isinstance(name, str) else name
        if cut: x = seg(x, *cut)
        elif not raw: x = trim(x, dur)
        if dur and cut is None and raw: x = x[:, :int(dur * SR)]
        if fx: x = pb(x, *fx)
        s.place(busname, x, t, target=tgt, a=a, r=r, pan=pan); s.cue(t, 'sfx', what, dur=x.shape[1] / SR if x.shape[1] > 0.3 * SR else None)
    def tick(s, t, pk, office=False, rev=False, far=False):
        x = TICKS[int(RNG.integers(len(TICKS)))]; jit = float(RNG.uniform(-0.003, 0.003))
        if rev: x = x[:, ::-1].copy()
        if office: x = pb(x, LowpassFilter(1800), Reverb(room_size=0.3, wet_level=0.2, dry_level=0.8))
        if far: x = pb(x, LowpassFilter(1200), Reverb(room_size=0.8, wet_level=0.4, dry_level=0.5))
        s.place('clock', x, max(0, t + jit), peak=pk + float(RNG.uniform(-1, 1)), a=0.0005 if not rev else 0.05, r=0.01)
    def ticks(s, t0, t1, pk, step=1.0, **kw):
        t = t0; k = 0
        while t < t1 - 1e-6: s.tick(t, pk, **kw); t += step; k += 1
        s.cue(t0, 'clock', f'часы, тик каждые {step:g} с ({k} тиков)', dur=t1 - t0)
    def bell(s, t, tgt=-30, far=False, what='биржевой колокол'):
        x = pb(BELL, LowpassFilter(1500), Reverb(room_size=0.9, wet_level=0.5, dry_level=0.4)) if far else BELL
        s.place('sfx', x, t, target=tgt, a=0.002, r=0.8); s.cue(t, 'sfx', what + (' (далеко)' if far else ''))
    def board(s, t, n=3, step=0.085, pk=-25, what='табло-щелчки'):
        for k in range(n):
            s.place('sfx', varispeed(TYPE, 1.2 - 0.02 * (k % 8), 1.2 - 0.02 * (k % 8)), t + step * k, peak=pk, a=0.0005, r=0.005, pan=float(RNG.uniform(-0.3, 0.3)))
        s.cue(t, 'sfx', f'{what} ({n} щелчков)', dur=step * n)
    def stop(s, t0, t1, what, voice_ok=False):
        s.stops.append(dict(beat=s.b, start=round(t0, 3), end=round(t1, 3), dur=round(t1 - t0, 3), what=what, voice_inside=voice_ok))
        s.cue(t0, 'stop', what + ' — подложка молчит, газ/комнатный тон ≈ −55 dBFS', dur=t1 - t0)
    def gap_after(s, n, dur, lead=0.05):
        """Стоп в паузе после строки n (обрезается по началу следующей строки/окна)."""
        a = s.E(n) + lead; nxt = min([x['start'] for x in s.lines.values() if x['start'] > s.E(n) - 0.01] + [c['window'][0] for c in s.chars if c['window'][0] > s.E(n) - 0.01] + [s.dur])
        return a, min(a + dur, nxt - 0.03)
    def morse(s, wd, t0, t_last, pk, lp=None, what='', pic=None):
        ev, u = morse_fit(wd, t0, t_last)
        dn = pb(KEY_DN, LowpassFilter(lp)) if lp else KEY_DN; up = pb(KEY_UP, LowpassFilter(lp)) if lp else KEY_UP
        for a, b, _ in ev: s.place('morse', dn, a, peak=pk, a=0.0005, r=0.005); s.place('morse', up, b, peak=pk - 9, a=0.0005, r=0.005)
        s.morse_meta.append(dict(word=wd, start=t0, end=t_last, unit=round(u, 4), elements=ev, picture=pic))
        s.cue(t0, 'morse', f'морзе {"-".join(wd)} (American), {what}', dur=t_last - t0, unit=round(u, 4))

# ---------- голоса героев ----------
GOLD_ROOM = {9: lambda t: 34.0 < t < 75.0, 10: lambda t: True}
def char_fx(B, c, x):
    n = c['n']; t = c['start']
    if c.get('through_door'):
        y = pb(x, LowpassFilter(650), HighpassFilter(120), Reverb(room_size=0.35, wet_level=0.25, dry_level=0.8)); return 'chars_bg', y, -27.0, 'door'
    if c.get('what_if'):
        return 'chars_dry', oldtone(x), -19.5, 'what_if'
    if c.get('lufs', -20) >= -17.5:   # крик: фоном, с реверберацией места
        if B.b in GOLD_ROOM and GOLD_ROOM[B.b](t):
            y = pb(x, HighpassFilter(180), Reverb(room_size=0.85, damping=0.4, wet_level=0.4, dry_level=0.65)); return 'chars_bg', y, -19.0, 'shout_hall'
        y = pb(x, HighpassFilter(120), Reverb(room_size=0.5, wet_level=0.22, dry_level=0.85)); return 'chars_bg', y, -18.0, 'shout_room'
    tgt = -20.0 if c['role'] in ('GOULD',) else -19.5
    return 'chars_dry', pb(x, HighpassFilter(90)), tgt, 'dry'

# ================= карта по битам =================
def beat2(B):
    S, E, W = B.S, B.E, B.W
    # стык со сценой 1: аккорд титра «I. THE MARK» тянется струнными и гаснет под фермой
    B.mus(0.0, 4.5, fade(chord(4.5, strings_only=True), 0.002, 3.0), -36, 'аккорд титра I. THE MARK (струнные D/Eb) — продолжение из сцены 1, гаснет 3 с', a=0.15, r=0.05)
    # ферма 2.01–2.07
    B.amb(0.0, 25.4, 'amb_birds_day_01', -42, 'ферма: птицы', off=4.0); B.place('amb', wind(25.4), 0.0, target=-43, a=0.5, r=0.6); B.cue(0, 'amb', 'ферма: ветер (синтез); коровы нет — CC0-записи на диске нет', dur=25.4)
    B.mus(0.8, 21.9, L.gould(21.1, bpm=60, sparse=True, vel=64, seed=201, room=0.6, wet=0.25), -31, 'тема Гулда: фортепиано соло 60, ре мажор (ферма)', a=0.6, r=0.6)
    B.sx(6.75, 'hinge_creak_01', -40, 'ворота хлева (свет в проёме)', dur=1.0, fx=(LowpassFilter(3000),))
    B.sx(10.1, 'eraser_01', -40, 'рука стирает «SON» на дощечке', dur=0.5); B.sx(10.85, 'marker_write_01', -41, 'мел дописывает «Y»', dur=0.3)
    for k, t in enumerate(np.arange(12.4, 16.6, 1.0)):   # кузница: молот в такт 60
        B.sx(float(t), 'metal_clunk_01', -34 - (k % 2) * 3, 'молот по наковальне (в такт 60)' if k == 0 else 'молот', dur=0.35, fx=(HighpassFilter(300), Reverb(room_size=0.4, wet_level=0.2)))
    B.sx(12.6, 'marker_write_02', -41, 'перо в гроссбухе', cut=(0.2, 3.0), raw=True)
    B.sx(18.25, 'coins_pour_01', -36, 'три монеты высыпаны', dur=0.6); B.sx(19.2, 'paper_slide_01', -42, 'перо отодвигает монету', dur=0.3)
    B.mus(22.25, 25.3, notes('piano', [(0, 62, 2.6, 60)], 3.0), -33, 'одна нота фортепиано на «remember»', a=0.003, r=0.5)
    # кожевня 2.08–2.11
    B.amb(25.2, 43.9, 'steam_puff_01', -42, 'кожевня: пар из чанов', fx=(LowpassFilter(3000),)); B.sx(26.0, 'hinge_creak_02', -40, 'скрип ворота', dur=1.2)
    B.mus(25.2, 34.6, L.gould(9.6, bpm=120, vel=62, seed=202, room=0.45) + L.beat(9.6, bpm=120, meter=3)[:, :int(9.6 * SR)] * 0.8, -31, 'салонный вальс Гулда 120 (3/4) + сухой бит (вариант A)', a=0.1, r=0.05)
    B.sx(30.2, 'tag_flip_02', -36, 'табличка PARTNER снята', dur=0.3); B.sx(33.0, 'tag_flip_03', -36, 'табличка LEUPP', dur=0.3)
    B.place('amb', wind(9.5), 34.6, target=-40, a=0.4, r=0.6); B.cue(34.6, 'amb', 'паника 1857: ветер, листы летят', dur=9.3)
    B.sx(34.8, 'paper_flap_02', -38, 'листы по двору', dur=2.0)
    B.mus(34.6, S(24) + 3.4, L.gould(S(24) + 3.4 - 34.6, bpm=60, minor=True, sparse=True, vel=58, seed=203), -32, 'фортепиано Гулда в минор (паника)', a=0.03, r=0.05)
    B.sx(42.0, 'key_jingle_01', -38, 'ключи в руку Гулда ("Cheap")', dur=0.8)
    a, b = B.gap_after(24, 0.5); B.stop(a, b, 'стоп 0,5 с (2.11, после «Cheap.»)')
    # доска 2.12–2.13
    B.sx(44.2, 'marker_write_01', -42, 'мел', dur=0.8); B.sx(46.5, 'tag_slap_01', -36, 'щелчок латуни: партнёр падает', dur=0.3); B.sx(48.4, 'tag_flip_04', -37, 'дом едет к Гулду', dur=0.3)
    B.mus(49.4, 51.9, L.shadow(2.5, vel=44), -34, '«тень» — низкий диссонанс струнных (2.13)', a=0.4, r=0.3)
    # Уолл-стрит, кабинет 2.14–2.19
    B.gasr(51.8, 67.4)
    B.mus(51.8, 60.3, quartet(8.5, bpm=60, seed=204), -31, 'квартет вступает: фортепиано Гулда + альты/виолончели 60, ре мажор', a=0.3, r=0.08)
    B.sx(54.5, 'paper_slide_02', -40, 'сертификат ERIE под лампу', dur=0.6)
    B.mus(57.4, 60.2, notes('contrabass', [(0, 38, 1.5, 100)], 2.8), -33, 'удар контрабаса (Вандербильт)', a=0.003, r=0.4)
    B.mus(60.3, 65.8, L.gould(5.5, bpm=120, vel=64, seed=205) + L.beat(5.5, bpm=120, meter=1)[:, :int(5.5 * SR)], -30, 'Erie War: вальс + сухой бит 120 громче', a=0.02, r=0.05)
    B.sx(60.6, 'chair_creak_02', -38, 'пресс: скрип ворота', dur=0.9); B.sx(61.7, 'stamp_02', -33, 'пресс: шлепок', dur=0.3)
    for t in (64.0, 64.5, 65.0): B.sx(t, 'stamp_01', -37, 'пресс в ритм', dur=0.25, fx=(HighpassFilter(150),))
    B.sx(65.95, 'knock_01', -33, 'стук в дверь (ордер)', dur=1.0); B.sx(66.6, 'paper_slide_03', -40, 'WARRANT под дверь', dur=0.6)
    # Гудзон ночью 2.20–2.22
    B.amb(67.4, 77.6, 'amb_river_01', -41, 'Гудзон ночью: вода', fx=(LowpassFilter(1500),))
    for t in np.arange(67.8, 77.0, 1.6): B.sx(float(t), 'water_splash_02', -41, 'вёсла', dur=0.7, fx=(LowpassFilter(2500),))
    B.mus(67.4, 77.4, L.organ_pedal(10.0, notes=(26,), vel=46)[:, :int(10 * SR)] * 0.6 + L.fisk(10.0, vel=60, seed=206, snare=False, tuba=False, lp=1400, wet=0.35, room=0.8)[:, :int(10 * SR)], -33,
          'только низ + корнет Фиска вполголоса (туман)', a=0.3, r=0.2)
    B.sx(70.0, pb(seg(rec('ship_horn_02'), 0, 2.4), LowpassFilter(800), Reverb(room_size=0.95, wet_level=0.5, dry_level=0.35)), -42, 'туманный гудок вдали', raw=True)
    B.sx(73.2, 'tag_flip_02', -37, 'плашка $6,000,000 ↔ $7,000,000', dur=0.3); B.sx(74.0, 'tag_flip_03', -37, 'щелчок плашки', dur=0.3)
    # Олбани 2.23–2.26
    B.amb(77.4, 91.9, 'amb_court_01', -42, 'Олбани: большой зал, комнатный тон')
    for t in np.arange(77.6, 80.8, 0.55): B.sx(float(t), 'steps_03', -39, 'гулкие шаги по проходу', cut=(0.0, 0.4), fx=(Reverb(room_size=0.85, wet_level=0.45, dry_level=0.6),))
    B.sx(81.6, 'safe_handle_01', -37, 'замок саквояжа', dur=0.5)
    a, b = B.gap_after(32, 0.5); B.stop(a, b, 'стоп 0,5 с (2.25, перед «And the legislature…»)')
    B.amb(84.4, 88.6, 'amb_lecture_01', -41, 'законодатели — гул зала, лес рук', fx=(LowpassFilter(2500),))
    B.sx(87.35, 'stamp_03', -31, 'штамп LEGAL', dur=0.3)
    B.mus(84.7, S(35), quartet(S(35) - 84.7, bpm=60, seed=207, full=False), -31, 'квартет: полная фраза темы (2.26)', a=0.3, r=0.04)
    # Фиск 2.27–2.37
    t_loud = W(35, 'loud', end=True)
    B.sx(t_loud - 0.05, 'door_slam_02', -30, 'дверь распахивается на «loud»', dur=1.0)
    B.mus(t_loud - 0.05, t_loud + 3.5, L.hit(3.6), -29, 'удар (литавра+туба+большой барабан) — Фиск врывается', a=0.002, r=0.8)
    B.gasr(S(35), 117.2, -45, 'офис Erie в опере: газ')
    B.mus(t_loud + 0.4, 105.1, L.fisk(105.1 - t_loud - 0.4, vel=84, seed=208), -30, 'марш Фиска: корнет (труба с сурдиной), туба, малый — 120, ре мажор', a=0.01, r=0.1)
    B.sx(99.6, 'glass_clink_01', -38, 'блик бриллианта (дзынь)', dur=0.4); B.sx(100.6, 'key_jingle_02', -37, 'звяк медали', dur=0.6)
    B.mus(102.2, 103.6, notes('drums', [(k * 0.07, 38, 0.05, 40 + 5 * k) for k in range(12)] + [(0.9, 38, 0.1, 110)], 1.4), -31, 'барабанная дробь-шутка', a=0.002, r=0.1)
    B.amb(105.1, 117.2, 'amb_lecture_03', -42, 'опера: гул зала', off=3.0)
    B.mus(105.1, 107.6, tuning(2.5), -33, 'оркестр настраивается', a=0.1, r=0.1)
    B.sx(108.0, 'string_pull_01', -42, 'отвёртка крепит табличку', dur=0.8)
    B.mus(107.6, 114.4, L.gould(6.8, bpm=150, vel=60, seed=209, room=0.75, wet=0.35), -33, 'вальс (Джози, соседний дом)', a=0.4, r=0.3)
    B.sx(114.6, 'marker_write_01', -42, 'мел: крытый переход', dur=1.5)
    B.sx(119.25, 'door_slam_01', -32, 'хлопок двери (Фиск ушёл)', dur=1.2); B.sx(120.0, 'sand_pour_01', -44, 'песочные часы', dur=1.0, fx=(HighpassFilter(1500),))
    B.mus(120.85, 125.6, wow(L.gould(4.9, bpm=150, vel=62, seed=210), depth=0.012, f=0.8), -32, 'вальс фальшивит (высший свет)', a=0.05, r=0.1)
    B.sx(W(40, 'love'), 'crowd_cheer_02', -36, '«ура» рабочих, кепки', dur=2.5, fx=(LowpassFilter(4000),))
    B.mus(W(40, 'love'), 125.6, L.fisk(125.6 - W(40, 'love'), vel=80, seed=211, snare=False), -32, 'медь Фиска (рабочие)', a=0.05, r=0.1)
    B.mus(125.6, S(43), L.fisk(S(43) - 125.6, vel=72, seed=212, snare=False)[:, :int((S(43) - 125.6) * SR)] * 0.7 + L.gould(S(43) - 125.6, bpm=120, vel=66, seed=213)[:, :int((S(43) - 125.6) * SR)], -31,
          'марш и фортепиано в одной тональности (ре) — команда', a=0.05, r=0.05)
    B.sx(130.9, 'tag_slap_02', -40, 'табличка к краю', dur=0.3); B.sx(132.0, 'coins_pour_02', -40, 'монета на ребро', dur=0.4)
    B.mus(S(43), 137.0, notes('piano', [(0, 62, 2.0, 58)], 2.4), -33, 'на вопросе «But what\'s bigger…?» музыка обрывается — одна нота', a=0.003, r=0.3)
    B.sx(134.6, 'glass_clink_02', -38, 'монета крутится, звон', dur=1.5, fx=(HighpassFilter(800),))
    B.bell(E(43) + 0.2, -31, what='биржевой колокол (2.39, переход в бит 3)')
    B.quiet |= {16, 17}

def beat3(B):
    S, E, W = B.S, B.E, B.W
    B.amb(0, 41.6, 'amb_exchange_02', -46, 'пустой Gold Room: эхо зала', fx=(LowpassFilter(2500), Reverb(room_size=0.9, wet_level=0.4)))
    B.ticks(1.0, 41.6, -27, far=True)
    B.mus(1.0, 41.6, L.pizz_bass(40.6, bpm=120, meter=2) + L.beat(40.6, bpm=120, meter=2)[:, :int(40.6 * SR)] * 0.5, -32, 'тикерный пульс 120: пиццикато + сухой бит (механика)', a=1.0, r=0.05)
    B.sx(6.0, 'paper_handle_01', -40, 'шорох купюры', dur=0.6); B.sx(11.0, 'metal_clunk_02', -34, 'заслонка кассы — лязг', dur=0.5)
    B.sx(14.0, 'marker_write_01', -42, 'мел', dur=1.0)
    t = W(47, 'thirty-two') if any(x['w'].lower().startswith('thirty-two') for x in B.words if x['line'] == 47) else 21.89
    B.board(t - 0.25, 3); B.bell(t + 0.1, -32, what='биржевой колокол (табло 132)')
    B.sx(26.76, 'glass_clink_03', -38, 'весы выровнялись, «=» — звон', dur=0.4)
    for tt in np.arange(28.6, 32.2, 0.6): B.sx(float(tt), 'steps_01', -41, 'шаги брокера по кругу', cut=(0.0, 0.35))
    B.sx(32.6, pb(notes('violins', [(0, 81, 0.5, 70)], 1.0), HighpassFilter(800)), -38, 'струна «дзынь» (нитка)', raw=True)
    B.sx(35.0, 'paper_slide_01', -40, 'расписки кладут', dur=1.5)
    B.mus(35.0, 39.0, L.shadow(4.0, vel=40), -36, '«тень» струнных под CLAIMS', a=0.4, r=0.4)
    B.bell(42.03, -30, what='колокол: табло CORNER')
    B.amb(42.85, 47.4, 'amb_rain_street_01', -40, '«Imagine»: дождь (зонты)', fx=(LowpassFilter(5000),))
    B.mus(42.85, 47.4, notes('timp', [(0.5, 33, 2.5, 40)], 4.5), -40, 'далёкий гром — литавра pp (записи грома нет)', a=0.3, r=0.6)
    B.mus(41.7, 56.0, L.pizz_bass(14.3, bpm=120, meter=2, seed=31) + L.beat(14.3, bpm=120, meter=2, seed=32)[:, :int(14.3 * SR)] * 0.6, -32, 'пульс 120 продолжается', a=0.05, r=0.3)
    for k in range(6): B.board(47.6 + 0.45 * k, 3, pk=-28, what='счётчик-трещотка')
    B.sx(51.5, 'coins_pour_03', -38, 'монета падает и катится', dur=1.2)
    B.amb(56.0, 60.8, 'amb_exchange_01', -38, 'гул толпы поднимается (зал полон)', a=1.5, r=0.4)
    B.mus(56.0, 60.8, L.gould(4.8, bpm=120, vel=60, seed=33, melody=True), -33, 'тема Гулда, «I. THE MARK» подчёркивается', a=0.5, r=0.2)
    # казначейство 3.16–3.21
    B.amb(60.8, 81.2, 'amb_court_01', -42, 'Sub-Treasury: каменный зал')
    for tt in np.arange(61.0, 64.8, 0.7): B.sx(float(tt), 'steps_03', -40, 'шаги часового по камню, эхо', cut=(0.0, 0.4), fx=(Reverb(room_size=0.9, wet_level=0.5),))
    B.sx(65.0, 'tag_flip_02', -36, 'бирка $100,000,000', dur=0.3)
    B.mus(65.0, 72.2, L.organ_pedal(7.2, notes=(26, 38), vel=56), -33, 'низкий орган (сейф Казначейства)', a=0.5, r=0.1)
    B.sx(69.0, 'key_jingle_03', -38, 'ключ', dur=0.6); B.sx(70.0, 'metal_clunk_03', -40, 'колёса тележки', dur=1.0, fx=(LowpassFilter(2000),))
    B.mus(72.15, 76.0, L.hit(3.8), -29, 'один низкий удар: блок TREASURY (Казначейство)', a=0.002, r=0.8); B.sx(72.15, 'safe_close_01', -32, 'тяжёлая дверь сейфа', dur=1.5)
    B.sx(72.9, 'marker_write_03', -41, 'мел зачёркивает CORNER', dur=0.6)
    B.ticks(76.0, 81.0, -26, office=True); B.cue(75.8, 'pause', 'музыки нет: тик таймера, ключ замирает', dur=5.4)
    B.mus(81.2, 84.5, grant(3.3), -32, 'мотив Гранта: дробь → удар, «валторна» (труба sus в низах)', a=0.005, r=0.4)
    B.quiet |= {56}

def beat4(B):
    S, E, W = B.S, B.E, B.W
    B.gasr(0, 17.0); B.amb(0, 17.0, pb(loop(rec('amb_court_01'), 17.0), LowpassFilter(1500)), -48, 'гостиная Корбина: комнатный тон')
    B.sx(0.25, 'flash_pop_01', -40, 'засвет титра II. THE INSIDE MAN', dur=0.3, fx=(LowpassFilter(3000),))
    B.mus(0.3, S(60) - 0.3, quartet(S(60) - 0.6, bpm=60, seed=401, vel=60), -32, 'салонный квартет 60, ре мажор (Корбин)', a=0.3, r=0.3)
    B.sx(0.6, 'cloth_rustle_01', -42, 'платок смахивает пыль', dur=1.0)
    B.sx(11.6, 'tag_slap_01', -38, 'щелчок латуни: кольцо', dur=0.3)
    B.sx(12.75, 'glass_clink_01', -38, 'херес: звон графина', dur=0.6); B.sx(14.3, 'glass_lift_01', -42, 'бокал поставлен', dur=0.4)
    # Sub-Treasury NY 4.06–4.10: тень
    B.amb(17.0, 37.5, 'amb_office_tone_01', -46, 'Sub-Treasury NY: контора', fx=(LowpassFilter(2000),))
    B.mus(17.0, S(63), L.shadow(S(63) - 17.0, vel=42), -34, '«тень» Гулда: кластер струнных (взятка Баттерфилду)', a=0.8, r=0.05)
    for tt in (17.2, 17.8, 18.4): B.sx(tt, 'steps_03', -41, 'шаги', cut=(0.0, 0.35))
    B.sx(18.9, 'chair_scrape_01', -39, 'стул', dur=0.6); B.sx(21.0, 'tag_slap_02', -38, 'табличка ASST. TREASURER', dur=0.3)
    B.sx(24.0, 'page_tear_01', -39, 'нож вскрывает конверт', dur=0.8)
    a, b = B.gap_after(61, 0.5); B.stop(a, b, 'стоп 0,5 с (4.08, перед «His salary?»)')
    B.mus(b + 0.02, b + 1.2, notes('pizz', [(0, 69, 0.15, 60), (0.22, 74, 0.2, 70)], 1.2), -38, '«смешок» пиццикато (кларнета в VSCO нет)', a=0.002, r=0.2)
    B.sx(33.5, 'paper_fold_01', -40, 'чек сложен к груди', dur=0.8)
    B.sx(35.2, 'marker_write_01', -42, 'мел: пунктир к Гранту', dur=1.0)
    # 4.11–4.14: Портер
    B.mus(S(63), 43.3, L.gould(43.3 - S(63), bpm=60, sparse=True, vel=56, seed=402, melody=False), -33, 'на «But Gould wants someone closer» — Гулд один, без мелодии', a=0.03, r=0.1)
    B.sx(37.7, 'marker_write_02', -41, 'перо: «Gen. H. Porter — $500,000.»', cut=(0.3, 2.3), raw=True)
    B.gasr(40.6, 51.0, -47, 'кабинет Гранта: газ тихо'); B.mus(40.6, 43.3, grant_drum(2.7, hits=(0.0, 1.0), vel=50), -38, 'барабан Гранта издалека (первый намёк)', a=0.002, r=0.3)
    a, b = B.gap_after(64, 0.4); B.stop(a, b, 'стоп 0,4 с (4.13, перед «And Porter says no»)')
    B.sx(44.82 - 0.25, 'marker_write_03', -38, 'перо выводит «No.»', dur=0.8)
    B.sx(49.75, 'folder_close_01', -32, 'книга захлопывается', dur=0.6)
    B.mus(50.0, 61.9, quartet(11.9, bpm=60, seed=403, vel=56, melody=False), -34, 'квартет тише (Корбин у Джулии)', a=0.6, r=0.05)
    B.sx(51.2, 'door_open_01', -40, 'Корбин входит', dur=1.0); B.sx(54.0, 'paper_slide_02', -40, 'облигации', dur=0.8); B.sx(57.5, 'paper_slide_03', -40, 'пачку отодвигают', dur=0.6)
    # what-if #1 4.18–4.22
    B.sx(61.95, 'paper_flap_03', -38, 'шорох газетного листа (рамка гравюры)', dur=0.8)
    wi = wow(quartet(16.0, bpm=60, seed=404, vel=58), depth=0.008, f=0.5, ratio=2 ** (-1 / 12))
    B.mus(S(69), S(72), pb(wi, LowpassFilter(4500)), -33, 'WHAT IF #1: тот же квартет −1 полутон, воубл (кривое зеркало)', a=0.05, r=0.04)
    for k, tt in enumerate(np.arange(65.0, 68.4, 0.18)):
        if RNG.random() < 0.7: B.place('morse', pb(KEY_DN, LowpassFilter(1500)), float(tt), peak=-36)
    B.cue(65.0, 'sfx', 'телеграф вдалеке (случайные щелчки, не слово)', dur=3.4)
    B.sx(69.4, 'coins_pour_01', -38, 'монеты в ящик — звон', dur=0.8)
    B.sx(71.6, 'marker_write_01', -42, 'мел: толстая линия', dur=1.0); B.sx(74.3, 'crumble_02', -40, 'CORBIN падает', dur=0.6)
    B.sx(75.9, 'paper_handle_02', -37, 'газетный лист переворачивается — выход из what-if', dur=0.6)
    B.mus(77.9, 82.3, notes('piano', [(0.2, 62, 1.5, 50), (2.2, 57, 1.5, 46)], 4.4), -36, 'реальность: две тихие ноты', a=0.05, r=0.3)
    B.sx(78.2, 'marker_write_02', -42, 'два пера (Портер, Джулия)', cut=(0.0, 3.5), raw=True)
    B.gasr(82.3, 84.9, -45, 'кабинет Гулда: газ')
    B.mus(82.3, 87.375, L.gould(5.1, bpm=60, sparse=True, vel=60, seed=405), -32, 'фортепиано Гулда', a=0.2, r=0.3)
    B.sx(83.0, 'coins_pour_02', -42, 'монета по столу', dur=0.4)
    B.sx(85.5, pb(seg(rec('ship_horn_02'), 0, 2.0), LowpassFilter(900), Reverb(room_size=0.95, wet_level=0.5, dry_level=0.35)), -42, 'пароходный гудок издалека (L-cut в бит 5)', raw=True)

def beat5(B):
    S, E, W = B.S, B.E, B.W
    B.sx(0.1, pb(seg(rec('ship_horn_02'), 0, 2.5), LowpassFilter(1500), Reverb(room_size=0.9, wet_level=0.4)), -34, 'гудок парохода', raw=True)
    B.amb(0.0, 12.9, 'amb_sea_02', -42, 'вода у борта')
    B.amb(2.6, 8.6, pb(loop(rec('amb_lecture_03'), 6.0), LowpassFilter(1200)), -42, 'опера: зал за портьерой')
    B.mus(2.6, 8.6, pb(L.gould(6.0, bpm=150, vel=66, seed=501), LowpassFilter(1500), Reverb(room_size=0.9, wet_level=0.4)), -35, 'оркестр за портьерой (вальс)', a=0.4, r=0.3)
    B.sx(5.0, 'applause_01', -38, 'аплодисменты за портьерой', dur=3.0, fx=(LowpassFilter(1800),))
    for tt in np.arange(9.0, 12.6, 0.6): B.sx(float(tt), 'steps_01', -42, 'сходни', cut=(0.0, 0.35), fx=(LowpassFilter(3000),))
    B.sx(9.5, 'water_splash_03', -42, 'вода у сходней', dur=1.0)
    # салон
    B.place('amb', rumble(64.1), 12.9, target=-44, a=1.0, r=0.6); B.cue(12.9, 'amb', 'салон: машина/колесо парохода (синтез, НЧ)', dur=64.1)
    B.amb(12.9, 77.0, 'amb_sea_03', -47, 'вода за бортом', fx=(LowpassFilter(1200),)); B.gasr(12.9, 77.0, -47, 'салон: газ')
    B.sx(13.1, 'type_bell_01', -38, 'колокольчик стюарда', dur=0.8)
    t_bl = W(82, 'blanket', end=True)
    waltz = pb(L.gould(t_bl - 12.9 + 1.0, bpm=150, vel=62, seed=502, room=0.6, wet=0.3), LowpassFilter(2200))
    nb = int((t_bl - 1.5 - 12.9) * SR); waltz = np.hstack([waltz[:, :nb], varispeed(waltz[:, nb:nb + int(2.5 * SR)], 1.0, 0.35)[:, :int(1.5 * SR)]])
    B.mus(12.9, t_bl, waltz, -33, 'вальс салонного оркестра «через стену», 3/4; на «wet blanket» глохнет (замедление ленты 1,5 с)', a=0.5, r=0.05)
    B.sx(16.5, 'paper_flap_03', -42, 'газетная полоса', dur=0.6)
    B.sx(21.4, 'glass_clink_03', -37, 'монета на перевёрнутый бокал', dur=0.5); B.sx(25.0, 'paper_slide_01', -42, 'солонка с крошками', dur=0.6)
    B.sx(32.4, 'glass_lift_03', -39, 'бокалом накрывает монету', dur=0.5)
    B.mus(B.Wd(81, 'tapped', 43.4) - 1.0, 45.1, grant(2.8), -31, 'хорал Гранта (барабан+«валторна») на «tapped»', a=0.005, r=0.4)
    for tt in (45.2, 45.5, 45.8): B.sx(tt, 'glass_clink_02', -40, 'сигара стучит по стеклу', dur=0.12)
    a, b = B.gap_after(82, 0.6); B.stop(a, b, 'стоп 0,6 с (5.13, после «wet blanket»)')
    B.sx(49.4, 'paper_handle_03', -40, 'газетная полоса: переезд', dur=0.6)
    B.mus(S(83), S(85) - 0.3, L.gould(S(85) - 0.3 - S(83), bpm=60, sparse=True, vel=56, seed=503, melody=False), -35, 'обратная точка: Гулд тихо', a=0.2, r=0.2)
    B.sx(52.8, 'chair_scrape_02', -38, 'стулья по паркету', dur=0.8)
    B.mus(S(85) - 0.3, 67.3, L.shadow(67.3 - S(85) + 0.3, vel=44), -33, '«тень» струнных: придвигаются', a=0.6, r=0.05)
    B.sx(59.8, 'cork_pop_01', -33, 'хлопок пробки', dur=0.6); B.sx(60.3, 'glass_lift_04', -40, 'шампанское через край', dur=1.0)
    a, b = B.gap_after(86 - 1, 0.6) if False else (round(B.chars[-1]['window'][1] + 0.02 if B.chars else 67.3, 3), round(S(86) - 0.03, 3))
    B.stop(a, b, 'стоп после «No.» (5.19): окно озвучки 0,17 с — меньше нужных 0,6 с')
    B.mus(67.7, E(86), notes('piano', [(0.5, 62, 2.0, 50), (2.6, 66, 1.6, 48)], E(86) - 67.7), -36, 'две ноты: одна версия, две памяти', a=0.2, r=0.1)
    B.ticks(74.0, 77.0, -28, far=True); B.cue(73.0, 'clock', 'тик часов Gold Room возвращается (5.21)')
    B.quiet |= {87}

def beat6(B):
    S, E, W = B.S, B.E, B.W
    B.amb(0, 24.18, 'amb_exchange_02', -42, 'Gold Room вполсилы', off=8.0)
    B.ticks(0.5, 24.0, -26, step=1.0)
    B.mus(0.0, 24.18, L.beat(24.2, bpm=60, meter=1, seed=601), -36, 'передышка 1: пульс 60 BPM (сухой большой барабан)', a=1.0, r=0.3)
    B.sx(1.3, 'tag_flip_02', -36, 'табло 150: перекидка', dur=0.3)
    B.sx(7.2, 'crowd_cheer_01', -38, 'крик Фиска «как из-под воды»', cut=(1.0, 2.8), raw=True, fx=(LowpassFilter(500), Reverb(room_size=0.9, wet_level=0.5)))
    B.mus(14.1, 19.9, notes('piano', [(0.3, 62, 1.0, 62), (1.3, 69, 1.0, 60), (2.3, 67, 2.5, 58)], 5.8), -33, '3 ноты Гулда, одна рука', a=0.003, r=0.4)
    a, b = B.gap_after(90, 0.5); B.stop(a, b, 'стоп 0,5 с на вопросе «would you stop?»')
    B.ticks(21.0, 24.0, -25, step=0.75); B.cue(21.0, 'clock', 'тик чуть быстрее («kept buying»)')
    B.bell(23.4, -34, far=True, what='колокол — начинает бит 7')
    B.quiet |= {88, 89, 90, 91}

def beat7(B):
    S, E, W = B.S, B.E, B.W
    B.sx(0.25, 'flash_pop_02', -40, 'засвет титра III. THE SQUEEZE', dur=0.3, fx=(LowpassFilter(3000),))
    B.place('mus', shepard(38.2), 0.3, target=-41, a=3.0, r=0.05); B.cue(0.3, 'music', 'тон Шепарда тихим слоем (рост цены)', dur=37.9)
    B.gasr(0, 20.7, -46)
    B.mus(0.3, 20.7, L.gould(20.4, bpm=120, vel=64, seed=701) + L.beat(20.4, bpm=120, meter=3, seed=702)[:, :int(20.4 * SR)] * 0.8, -31, 'взлёт 120, ре мажор: вальс Гулда + сухой бит', a=0.5, r=0.08)
    for tt in (6.3, 7.4, 8.6): B.sx(tt, 'pin_push_01', -37, 'булавка на карте', dur=0.25)
    for k in range(5): B.board(10.4 + 0.5 * k, 3, pk=-30, what='трещотка счётчика $10M→$18M')
    B.mus(10.3, 20.7, quartet(10.4, bpm=120, seed=703, strings=True, piano=False), -36, '+ струнные (ступень 1)', a=0.5, r=0.08)
    B.mus(15.05, 16.3, notes('piano', [(0, 63.4, 0.8, 70)], 1.2), -33, 'фальшивая нота (счётчик краснеет)', a=0.002, r=0.2)
    B.sx(16.5, 'door_open_02', -38, 'дверь, брокер со сводкой', dur=1.0)
    B.mus(20.7, 24.65, L.shadow(4.0, vel=40), -37, 'реплики брокера/«Buy.» — под ними только «тень»', a=0.1, r=0.05)
    B.mus(24.65, 38.2, L.fisk(13.6, vel=84, seed=704) + quartet(13.6, bpm=120, seed=705, piano=False, full=True)[:, :int(13.6 * SR)] * 0.6, -30,
          'марш Фиска + все струнные (ступень 2): партнёры в одной тональности', a=0.01, r=0.03)
    for tt in (27.0, 28.1, 29.2, 30.3): B.sx(tt, 'tag_slap_01' if tt < 28.5 else 'tag_slap_02', -35, 'шлепок пачки на конторку', dur=0.3)
    B.sx(32.0, 'laugh_group_01', -40, 'смех клерков', dur=2.5); B.mus(35.0, 36.2, notes('tuba', [(0, 26, 0.6, 115)], 1.2), -30, 'удар тубы («sink a ship»)', a=0.002, r=0.3)
    B.sx(35.4, 'metal_clunk_01', -38, 'удар по столу, кораблик падает', dur=0.4)
    B.mus(38.2, 38.9, notes('piano', [(0, 62, 0.5, 70)], 0.7), -32, 'фортепиано обрывается на ноте (склейка рифмой)', a=0.002, r=0.05)
    B.mus(38.25, 42.45, grant_drum(4.2, hits=(0.0, 1.5, 3.0), vel=70), -34, 'барабан Гранта подхватывает ту же ноту', a=0.002, r=0.2)
    B.gasr(38.2, 52.6, -47, 'кабинет Гранта: утро, газ почти не слышен')
    B.mus(42.45, 45.3, grant(2.8), -31, 'валторна Гранта (Бутвелл)', a=0.005, r=0.4)
    B.sx(43.0, 'folder_close_02', -39, 'папка GOLD SALES', dur=0.5)
    B.mus(48.7, 52.6, L.gould(3.9, bpm=60, vel=60, seed=706, sparse=True) + grant_drum(3.9, hits=(0.0, 2.0), vel=55)[:, :int(3.9 * SR)], -33, 'фортепиано и барабан вместе (полиэкран)', a=0.05, r=0.1)
    B.gasr(52.6, 63.5, -45, 'гостиная Корбина: газ')
    B.sx(52.8, 'glass_clink_01', -42, 'перо мимо чернильницы', dur=0.2); B.sx(54.4, 'marker_write_02', -38, 'перо скрипит: «Dear General»', cut=(0.0, 4.5), raw=True)
    B.mus(52.6, 63.5, L.gould(10.9, bpm=60, sparse=True, vel=56, seed=707), -34, 'Гулд тихо (письмо Корбина)', a=0.3, r=1.2)
    B.mus(59.5, 61.4, grant_drum(1.9, hits=(0.0, 0.5, 1.0), vel=45), -37, 'барабан: три тихих удара (палец Гранта)', a=0.002, r=0.2)
    B.gasr(63.5, 82.5, -44, 'кабинет Гранта: газ (почти тишина)')
    B.sx(66.1, 'paper_handle_01', -42, 'Джулия берёт лист', dur=0.5)
    B.sx(70.4, 'marker_write_02', -37, 'только перо (ГРАНТ 2)', cut=(0.0, 6.4), raw=True)
    B.cue(65.772, 'pause', 'ГРАНТ 2: 6 с почти тишины — газ, перо, реплика Гранта; музыки нет', dur=6.0)
    B.mus(77.0, 82.5, L.shadow(5.5, vel=38), -38, 'холодный пэд (смазанные строки)', a=0.6, r=0.1)
    try: tr = W(104, 'rebuke')
    except KeyError: tr = 80.5
    B.mus(tr, tr + 1.5, grant_drum(1.5, hits=(0.0,), vel=100), -32, 'удар барабана на «rebuke»', a=0.002, r=0.3)
    B.sx(83.0, 'stamp_01', -33, 'шлепок печатки (сургуч)', dur=0.3, fx=(HighpassFilter(120),))
    B.mus(86.25, S(106), L.shadow(S(106) - 86.25 + 0.1, vel=44), -35, '«тень» струнных (Гулд пишет)', a=0.3, r=0.03)
    B.place('mus', shepard(4.5, center=380), S(106), target=-40, a=0.3, r=0.2); B.cue(S(106), 'music', 'Шепард возвращается', dur=4.4)
    B.mus(S(106), 92.687, L.fisk(92.687 - S(106) + 0.2, vel=86, seed=708) + L.gould(92.687 - S(106) + 0.2, bpm=120, vel=60, seed=709)[:, :int((92.687 - S(106) + 0.2) * SR)] * 0.7, -30,
          'на «But in New York…» — марш в мажоре + Гулд (ре)', a=0.01, r=0.1)
    B.amb(S(106), 92.687, 'crowd_cheer_01', -38, 'зал ликует', a=0.5, r=0.3)
    B.bell(W(106, 'beautiful'), -30, what='колокол на «beautiful»')
    B.quiet |= {103}

def beat8(B):
    S, E, W = B.S, B.E, B.W
    B.amb(0, 5.7, 'amb_exchange_01', -38, 'Gold Room: гул', off=10)
    B.bell(1.0, -29, what='колокол: табло 141'); B.board(W(107, 'forty-one') - 0.3 if any(x['w'].lower().startswith('forty-one') for x in B.words) else 4.0, 4)
    B.mus(0.0, S(111), L.fisk(S(111) + 0.5, vel=88, seed=801) + quartet(S(111) + 0.5, bpm=120, seed=802, piano=False, full=True)[:, :int((S(111) + 0.5) * SR)] * 0.55, -30,
          'полный марш-победа: медь + все струнные, ре мажор', a=0.2, r=0.02)
    B.gasr(5.7, 47.6, -45, 'офис Erie / гостиная: газ')
    for k in range(4): B.board(6.0 + 0.6 * k, 4, pk=-29, what='трещотка счётчиков')
    B.sx(9.0, 'paper_flap_04', -40, 'слетает листок', dur=0.6)
    B.mus(11.1, 12.3, notes('pizz', [(0, 74, 0.15, 64), (0.2, 79, 0.15, 70), (0.42, 74, 0.2, 60)], 1.2), -36, '«смешок» пиццикато', a=0.002, r=0.2)
    B.sx(14.95, 'cork_pop_03', -32, 'хлопок пробки', dur=0.5); B.sx(15.1, 'crowd_cheer_02', -38, '«ура»', dur=2.0)
    B.amb(15.0, 22.4, 'laugh_group_02', -42, 'вечеринка (глуше на «Not yet»)', fx=(LowpassFilter(2500),))
    B.mus(S(111), S(111) + 2.0, notes('violins', [(0, 86, 1.8, 40)], 2.0), -36, 'на «But you know…» марш обрывается на сильной доле — одна струнная', a=0.002, r=0.4)
    B.mus(S(111) + 1.6, 37.95, harm(37.95 - S(111) - 1.6), -38, 'холодный пэд струнных (флажолеты, тремоло)', a=0.8, r=0.05)
    B.mus(24.5, 26.6, grant_drum(2.1, hits=(0.0, 1.0), vel=80), -32, 'Грант: барабан, 2 удара', a=0.002, r=0.3)
    B.sx(25.3, 'paper_slide_02', -40, 'конверт на поднос', dur=0.5)
    B.sx(27.4, 'crumble_01', -36, 'хруст сургуча (нож)', dur=0.4, fx=(HighpassFilter(400),)); B.sx(28.0, 'paper_handle_02', -40, 'лист', dur=0.5)
    B.sx(35.6, 'door_open_03', -40, 'Гулд входит', dur=0.9); B.sx(36.6, 'paper_handle_03', -40, 'берёт лист', dur=0.5)
    B.cue(37.97, 'pause', 'Гулд читает: 3,5 с без слов и музыки — только газовый рожок', dur=3.5)
    B.place('amb', gas(3.6), 37.95, target=-38, a=0.3, r=0.3)
    B.sx(41.2, 'paper_fold_02', -40, 'складывает лист', dur=0.6)
    B.mus(41.5, 45.2, L.shadow(3.7, vel=40), -36, '«тень» Гулда (шестой рукав)', a=0.4, r=0.4)
    B.sx(45.3, 'cloth_rustle_02', -41, 'лист во внутренний карман', dur=0.8)
    a, b = B.gap_after(114, 0.6); B.stop(a, b, 'стоп 0,6 с (8.14, после «Right?»)')
    B.quiet |= {113}

def beat9(B):
    S, E, W = B.S, B.E, B.W
    B.amb(0, 4.8, 'amb_exchange_01', -37, 'Gold Room: 155, гул', off=30); B.ticks(0.3, 4.8, -22, step=1.0)
    B.bell(0.4, -31, what='колокол: табло 155')
    t = 4.8; iv = 0.16; k = 0
    while t < 6.3: B.tick(t, -24, rev=True); t += iv; iv = max(0.06, iv * 0.9); k += 1
    B.cue(4.8, 'clock', f'перемотка-тик ({k} реверс-тиков)', dur=1.5)
    B.gasr(8.9, 18.3, -44, 'гостиная Корбина: газ')
    B.mus(5.0, 18.3, quartet(13.3, bpm=60, minor=True, seed=901, vel=58), -32, 'Гулд уходит в минор: квартет Dm–A7–Gm–Dm, 60', a=0.5, r=0.3)
    B.sx(9.5, 'paper_slide_01', -40, 'чек $100,000 поверх письма', dur=0.6)
    # коридор (гравюра) 9.06–9.09
    for tt in np.arange(18.6, 25.0, 0.62): B.sx(float(tt), 'steps_02', -44, 'шаги по ковру', cut=(0.0, 0.3), fx=(LowpassFilter(1200),))
    B.amb(18.3, 26.0, 'laugh_group_03', -44, 'за дверью смех', fx=(LowpassFilter(700), Reverb(room_size=0.4, wet_level=0.3)))
    B.mus(18.3, S(119), oldtone(L.shadow(S(119) - 18.3, vel=40)) * 1.0, -36, '«тень» (гравюра) — музыка уходит к кулаку', a=0.3, r=0.5)
    a, b = B.gap_after(119, 1.2); B.stop(a, b, 'стоп на висящем кулаке (9.08)')
    for tt in np.arange(28.9, 30.5, 0.62): B.sx(float(tt), 'steps_02', -46, 'шаги удаляются', cut=(0.0, 0.3), fx=(LowpassFilter(900),))
    B.sx(30.2, 'paper_slide_02', -41, 'шёпот бумаги: три записки', dur=1.0)
    B.mus(29.9, 34.6, low(4.7, toms=False, vel=50), -35, 'низ «Сицарио»: орган + контрабас ре', a=0.4, r=0.1)
    # четверг, Gold Room 9.11–9.15
    B.amb(34.6, 53.4, 'amb_exchange_01', -38, 'Gold Room, четверг', off=50); B.ticks(35.0, 53.0, -24)
    B.mus(34.6, 46.6, L.fisk(12.0, vel=80, seed=902) * 0.8 + L.gould(12.0, bpm=120, minor=True, vel=60, seed=903)[:, :int(12 * SR)], -31,
          'марш Фиска (мажор) + фортепиано Гулда уже в миноре — гармонии расходятся', a=0.1, r=0.1)
    B.mus(34.6, 46.6, low(12.0, toms=True, vel=48), -38, 'давим снизу: орган, низкие томы на 2 и 4', a=1.0, r=0.1)
    B.bell(S(122), -31, what='колокол: 144½'); B.board(S(122) + 0.2, 3)
    B.amb(46.6, 52.0, pb(loop(rec('amb_exchange_02'), 5.4), LowpassFilter(2000)), -44, 'толпа стихает (пари)', a=0.2, r=0.6)
    a, b = B.gap_after(124, 0.5); B.stop(a, b, 'стоп-пауза 0,5 с (9.15, «Nobody takes it»)')
    B.mus(S(125), 57.7, notes('cellos', [(0, 50, 3.2, 60)], 4.2), -34, 'одна тёплая нота (кивок партнёров)', a=0.3, r=0.6)
    t = E(126) + 0.05; iv = 0.15
    while t < 62.0: B.tick(t, -26, rev=True); t += iv; iv = max(0.06, iv * 0.9)
    B.cue(E(126), 'clock', 'перемотка-тик («watch it again»)', dur=62.0 - E(126))
    B.amb(61.0, 74.6, pb(loop(rec('amb_exchange_01'), 13.6, 50), LowpassFilter(900)), -44, 'повтор: тот же звук, глуше')
    B.mus(S(127), 74.6, L.shadow(74.6 - S(127), vel=46) + low(74.6 - S(127), toms=False, vel=44)[:, :int((74.6 - S(127)) * SR)], -33, 'на «But look under the table» — «тень» + низ', a=0.05, r=0.3)
    B.sx(66.3, 'paper_slide_03', -40, 'записка в руку брокера', dur=0.6)
    B.sx(75.0, 'marker_write_01', -42, 'мел: доска двух мнений', dur=1.5)
    B.sx(80.5, 'cloth_rustle_03', -42, 'Фиск прячет пачку', dur=0.8)
    B.gasr(82.8, 93.6, -46, 'кабинет Гранта: газ')
    B.mus(82.8, 85.6, grant(2.8), -31, 'Грант: барабан + «валторна» (решение)', a=0.005, r=0.4)
    B.mus(85.6, S(132), L.shadow(S(132) - 85.6, vel=36), -38, 'холодный пэд', a=0.6, r=0.04)
    B.sx(93.2, 'finger_tap_01', -38, 'стук пальцем по бланку', dur=0.3)
    # what-if #2 9.27–9.31
    B.sx(S(132) + 0.0, 'paper_flap_03', -40, 'рамка гравюры', dur=0.5)
    B.sx(95.6, 'knock_02', -34, 'тук-тук (what-if)', dur=0.8, fx=(LowpassFilter(3500),)); B.sx(96.4, 'hinge_creak_04', -40, 'дверь открывается', dur=1.0)
    B.mus(S(132), 105.0, oldtone(wow(L.gould(11.0, bpm=150, vel=60, seed=904), depth=0.007)) , -34, 'WHAT IF #2: кривое зеркало — вальс вместо марша, воубл', a=0.05, r=0.6)
    B.sx(101.5, 'paper_slide_01', -42, 'оба раздают записки', dur=1.0)
    B.cue(105.0, 'pause', 'тишина ~2 с: пустой телеграфный стол (музыки нет)', dur=2.4)
    B.sx(107.4, 'paper_handle_02', -37, 'газетный лист переворачивается', dur=0.6)
    # передышка 2: ночь 9.33–9.36
    B.amb(110.6, 131.044, 'amb_court_01', -44, 'ночной пустой Gold Room: комнатный тон')
    B.ticks(111.0, 126.5, -25)
    for tt in np.arange(111.5, 116.0, 1.3): B.sx(float(tt), 'sand_pour_02', -44, 'шорох метлы', dur=0.8, fx=(LowpassFilter(3000),))
    B.mus(110.6, 131.044, L.beat(20.5, bpm=60, meter=1, seed=905) * 0.8, -38, 'передышка 2: пульс 60', a=1.5, r=0.3)
    B.mus(116.4, 122.3, L.gould(5.9, bpm=60, minor=True, sparse=True, vel=56, seed=906), -34, 'фортепиано Гулда (минор), пауза', a=0.2, r=0.4)
    B.mus(122.3, 126.6, fisk_lull(4.3), -35, 'корнет: колыбельная из марша (Фиск спит)', a=0.3, r=0.4)
    t = 126.5; iv = 1.0
    while t < 131.0: B.tick(t, -23); t += iv; iv = max(0.25, iv * 0.82)
    B.cue(126.5, 'clock', 'тик ускоряется 60 → 240/мин (часовщик заводит MINUTES)', dur=4.5)
    B.quiet |= {119, 120, 135}

def beat10(B):
    S, E, W = B.S, B.E, B.W
    SELLP, _ = picture_morse('... . .-.. .-..', 70.62, .058); t_last = SELLP[-1][0] + SELLP[-1][1]; T_STOP1 = 73.40
    B.sx(0.25, 'flash_pop_03', -40, 'засвет титра IV. THE STING', dur=0.3, fx=(LowpassFilter(3000),))
    B.ticks(0.0, 69.0, -22); B.cue(0, 'clock', 'тиканье непрерывно (11:30 → 11:40 → …) до телеграммы')
    for k, tt in enumerate(np.arange(69.0, 70.5, 0.5)):   # три часа сливаются
        for d in (0.33, 0.66): B.tick(float(tt) + d * (1 - k / 3), -26)
    B.tick(70.0, -21); B.cue(69.0, 'clock', 'тик трёх часов сливается в один (10.24)', dur=1.45)
    B.amb(0, 81.74, 'amb_exchange_01', -37, 'Gold Room полон: гул нарастает', a=1.0, r=0.05)
    B.amb(11.7, 38.5, 'amb_exchange_02', -40, '+ второй слой толпы (топот, гул)', off=3.0)
    B.mus(0.3, 70.62, L.beat(70.4, bpm=120, meter=1, seed=1001) + L.pizz_bass(70.4, bpm=120, meter=2, seed=1002)[:, :int(70.4 * SR)] * 0.8, -32, 'кульминация: пульс 120 + пиццикато баса', a=1.0, r=0.01)
    B.place('mus', shepard(70.62 - 4.3, semis_per_s=0.6), 4.3, target=-38, a=3.0, r=0.01); B.cue(4.3, 'music', 'тон Шепарда под ростом цены — обрывается телеграммой', dur=70.62 - 4.3)
    B.sx(10.2, 'paper_handle_01', -40, 'страница', dur=0.5); B.mus(17.9, 19.3, notes('tuba', [(0, 26, 0.7, 110)], 1.4), -31, 'удар тубы (записка BUY)', a=0.002, r=0.3)
    B.board(24.4, 3); B.bell(25.5, -31); B.board(W(142, 'fifty') - 0.25 if True else 27.0, 3)
    B.sx(29.0, 'crowd_react_01', -38, 'толпа: угрозы, визг', dur=1.5)
    for k in range(3): B.board(W(144, 'fifty-one' if k == 0 else 'fifty-two' if k == 1 else 'fifty-four') - 0.25, 3, pk=-24)
    B.mus(38.55, 70.62, low(32.07, toms=True, vel=60), -34, 'давим снизу: орган ре + контрабас + низкие томы', a=1.5, r=0.01)
    B.bell(38.6, -29, what='колокол хука (155)')
    B.mus(42.03, 70.62, L.fisk(28.6, vel=86, seed=1003), -33, 'медь входит слоями (марш Фиска, мажор)', a=0.5, r=0.01)
    for k in range(6): B.board(45.8 + 0.4 * k, 4, pk=-27, what='барабаны-счётчики')
    B.mus(45.66, 49.6, L.gould(3.9, bpm=120, minor=True, vel=56, seed=1004, melody=False), -36, 'фортепиано Гулда в миноре гаснет (счётчик тёмный)', a=0.2, r=0.4)
    B.cue(48.68, 'amb', 'шипение газа обрывается (10.16)'); B.place('amb', gas(0.9), 47.8, target=-42, a=0.2, r=0.005)
    B.cue(49.6, 'amb', '10.17: пустой кабинет — зал глухо за дверью (НЧ 450 Гц)', dur=1.4)
    B.mus(54.65, 70.62, L.trem(16.0, notes=(50, 57, 62, 69)), -36, 'струнные тремоло (все струнные)', a=1.5, r=0.01)
    B.sx(51.0, 'crowd_cheer_01', -33, 'рёв толпы (160)', dur=3.5)
    B.sx(57.0, 'marker_write_01', -42, 'карандаш: пометки «160»', dur=1.5)
    B.mus(61.62, 64.5, grant(2.8), -30, 'Грант: барабан + «валторна» (24 сентября)', a=0.005, r=0.4)
    B.sx(66.75, 'marker_write_02', -36, 'перо Бутвелла: SELL $4,000,000 GOLD', cut=(0.0, 1.8), raw=True)
    B.morse('SELL', 70.62, t_last, -16, what='ключ близко; по нажатиям 10.25 (первое и последнее)', pic=dict(code='... . .-.. .-..', t0=70.62, u=0.058, last_release=round(t_last, 3)))
    B.stop(t_last + 0.025, T_STOP1, 'ГЛАВНЫЙ СТОП фильма: 0,8 с полной тишины после S-E-L-L (тик оборван)')
    B.tick(T_STOP1, -18, far=True); B.cue(T_STOP1, 'clock', 'один удар часов (10.26)')
    B.mus(T_STOP1, 79.8, L.organ_pedal(6.4, notes=(26,), vel=40), -40, 'низкая педаль под «Months. Days. Minutes.»', a=1.0, r=0.3)
    for tt in np.arange(80.0, 81.7, 0.18): B.sx(float(tt), 'steps_01', -38, 'рассыльный бежит (топот)', cut=(0.0, 0.25))
    # обвал: 3–4 с без музыки — только табло и толпа
    B.amb(81.74, 116.374, 'amb_exchange_01', -37, 'обвал: зал', off=60, a=0.1, r=0.6)
    B.sx(82.2, 'crowd_react_02', -34, 'вздох толпы', dur=1.5)
    B.cue(81.74, 'pause', 'обвал: 3,4 с без музыки — табло и толпа', dur=3.37)
    for k in range(14): B.board(85.11 + 0.38 * k, 4, pk=-23, what='табло щёлкает вниз 160→133 очередью')
    for tt in (85.2, 85.9, 86.5, 87.3, 88.1): B.bell(tt, -31, what='колокол без остановки')
    B.sx(86.5, 'crowd_cheer_03', -32, 'грохот/рёв (тряска 10.29)', dur=3.0)
    B.sx(88.9, 'hinge_creak_01', -38, 'скрип петли', dur=1.2); B.sx(90.8, 'paper_flap_02', -37, 'бумага сыплется', dur=2.5)
    m = L.fisk(4.5, vel=80, seed=1005); B.mus(94.08, 97.3, varispeed(m, 1.0, 0.82), -32, 'марш распадается: ре-питч вниз до одной трубы', a=0.02, r=0.3)
    B.sx(97.5, 'coins_pour_02', -38, 'монета, бумага', dur=0.8)
    B.mus(100.52, 106.0, notes('trumpet', [(0.3, 62, 0.9, 52), (1.4, 69, 0.9, 50), (2.5, 67, 0.5, 46), (3.1, 66, 0.5, 44), (3.7, 64, 1.5, 40)], 5.5, room=0.9, wet=0.4), -35,
          'тишина зала, одна труба — тема медленно', a=0.05, r=0.4)
    B.mus(106.0, 108.95, pb(L.fisk(3.0, vel=70, seed=1006), LowpassFilter(1200), Reverb(room_size=0.98, wet_level=0.7, dry_level=0.2)), -37, 'эхо марша', a=0.3, r=0.6)
    a, b = 115.85, 116.374; B.stop(a, b, 'стоп 0,5 с (10.37)')
    B.amb(108.95, 115.85, pb(loop(rec('amb_exchange_02'), 6.9), LowpassFilter(1500)), -46, 'зал редеет', r=0.05)
    B.quiet |= {151}

def beat11(B):
    S, E, W = B.S, B.E, B.W
    B.amb(0, 14.2, 'amb_court_01', -43, 'Gold Room после обвала: пустой зал')
    B.ticks(0.5, 14.2, -26); B.cue(0, 'clock', 'тик вернулся, 60 в минуту')
    B.sx(2.0, 'paper_flap_04', -42, 'листы по полу', dur=1.5, fx=(LowpassFilter(4000),))
    B.sx(7.45, 'stamp_02', -32, 'штамп', dur=0.3); B.sx(10.0, 'marker_write_01', -42, 'мел', dur=1.2)
    B.place('amb', wind(41.98 - 14.19), 14.19, target=-40, a=1.5, r=0.05); B.cue(14.19, 'amb', 'ветер (синтез) — «leaves Wall Street» → поле', dur=27.8)
    B.amb(16.69, 34.7, 'amb_birds_day_01', -48, 'ферма: редкие птицы', off=20)
    B.sx(20.2, 'crate_set_01', -36, 'мешок о доски', dur=0.6, fx=(LowpassFilter(1800),))
    B.sx(25.1, 'marker_write_03', -40, 'мел: 77¢', dur=0.6)
    a, b = B.gap_after(164, 0.4); B.stop(a, b, 'стоп 0,4 с (11.07, после «seventy-seven cents»)')
    B.mus(S(165), 34.6, notes('piano', [(0.0, 50, 4.0, 52)], 6.3), -34, 'одна нота пиано (ре)', a=0.003, r=0.5)
    B.cue(34.696, 'pause', '5 с тишины: только ветер (окно wind)', dur=5.0)
    B.sx(39.9, 'sand_pour_03', -40, 'зерно', dur=1.5, fx=(LowpassFilter(5000),))
    try: tp = W(167, 'paid')
    except KeyError: tp = 40.5
    B.mus(tp, 41.982, harm(41.982 - tp + 0.1, ms=(62, 65, 69), vel=40), -34, 'струнные входят на «paid» (ре минор)', a=0.15, r=0.02)
    B.quiet |= {166, 167}

def beat12(B):
    S, E, W = B.S, B.E, B.W
    B.sx(0.25, 'flash_pop_01', -40, 'засвет титра V. THE BLOW-OFF', dur=0.3, fx=(LowpassFilter(3000),))
    car = wow(L.fisk(12.5, bpm=100, vel=74, seed=1201), depth=0.004, ratio=0.985)
    B.mus(0.3, S(170), car, -32, 'марш Фиска как карикатура: 100 BPM, корнет чуть фальшивит', a=0.05, r=0.05)
    B.amb(5.95, 12.1, pb(loop(rec('amb_lecture_03'), 6.2), LowpassFilter(900)), -42, 'опера: толпа за дверями', a=0.3)
    for tt in (6.4, 6.9, 7.6, 8.1): B.sx(tt, 'knock_03', -38, 'стук в стекло', dur=0.25, fx=(HighpassFilter(800),))
    for tt in (9.6, 10.4, 11.2): B.sx(tt, 'steps_03', -40, 'шаги громил', cut=(0.0, 0.4), fx=(LowpassFilter(2500),))
    B.mus(S(170), 17.23, L.fisk(17.23 - S(170), vel=78, seed=1202, snare=False, tuba=False), -33, '«And now, the third turn» — корнет бодро', a=0.02, r=0.1)
    B.gasr(17.23, 29.94, -45, 'офис Erie: газ')
    B.sx(17.6, 'page_tear_02', -34, 'бумага рвётся (приказы «off»)', dur=1.0)
    B.mus(17.23, 22.43, L.shadow(5.2, vel=36), -38, 'холодно: «тень»', a=0.3, r=0.1)
    B.sx(27.5, 'key_jingle_01', -38, 'ключ (собирает долги)', dur=0.6)
    B.amb(29.94, 36.27, 'amb_court_01', -44, 'зал суда')
    B.sx(W(173, 'block') if any(x['w'].lower() == 'block' for x in B.words) else 34.0, 'gavel_01', -30, 'молоток ×1', dur=0.6)
    B.mus(36.27, 39.6, pb(notes('trumpet', [(0, 50, 2.5, 55), (0, 57, 2.5, 50)], 3.3) + notes('tuba', [(0, 38, 2.5, 50)], 3.3), LowpassFilter(1500)), -34, 'холодная «валторна» (Гарфилд, без мотива)', a=0.3, r=0.5)
    B.amb(36.27, 54.43, 'amb_lecture_01', -45, 'зал комитета: гул', fx=(LowpassFilter(2500),))
    B.mus(42.45, 44.5, notes('contrabass', [(0, 38, 1.5, 100)], 2.0), -33, 'удар контрабаса (схема краснеет)', a=0.003, r=0.4)
    for tt in (48.0, 48.5, 49.0): B.sx(tt, 'steps_03', -41, 'шаги клерка', cut=(0.0, 0.35))
    B.sx(50.1, 'folder_close_03', -33, 'книга о дерево', dur=0.6)
    B.mus(54.43, 64.6, L.gould(10.2, bpm=60, minor=True, sparse=True, vel=56, seed=1203), -34, 'фортепиано Гулда, минор (Did Gould get rich?)', a=0.2, r=0.05)
    for tt in (59.4, 60.6): B.place('sfx', TYPE * 0.5, tt, peak=-34); B.cue(59.4, 'sfx', 'два слабых щелчка счётчиков')
    B.sx(64.85, 'paper_flap_03', -40, 'рамка гравюры (WHAT IF #3)', dur=0.5)
    B.place('morse', KEY_DN, 65.2, peak=-26); B.place('morse', KEY_UP, 65.2 + 0.06, peak=-35); B.cue(65.2, 'sfx', 'одна точка морзе (what-if #3)')
    B.mus(S(178) + 0.3, S(180), oldtone(wow(L.fisk(S(180) - S(178), vel=70, seed=1204) * 0.7 + L.gould(S(180) - S(178), bpm=120, vel=58, seed=1205)[:, :int((S(180) - S(178)) * SR)], depth=0.008)), -34,
          'WHAT IF #3: марш и фортепиано снова вместе — кривое зеркало', a=0.2, r=0.04)
    B.sx(68.0, 'coins_pour_01', -36, 'звон монет', dur=1.5)
    B.sx(73.15, 'paper_handle_01', -37, 'перелистывание — выход', dur=0.6)
    m = L.fisk(5.5, vel=76, seed=1206); B.mus(74.82, 79.05, varispeed(m, 1.0, 0.62), -33, 'марш замедляется (вопрос «what did happen…?»)', a=0.05, r=0.3)
    B.quiet |= {180}

def beat13(B):
    S, E, W = B.S, B.E, B.W
    GP, _ = picture_morse('--. --- .-.. -..', 74.9, .042); t_last = GP[-1][0] + GP[-1][1]
    B.mus(0.0, 6.21, fisk_funeral(6.3, cornet=False), -33, 'марш Фиска медленно, одна туба', a=0.3, r=0.1)
    B.amb(0, 18.17, 'amb_court_01', -45, 'Grand Central Hotel: коридор, зима')
    B.place('amb', wind(18.2, 200, 1200), 0.0, target=-46, a=0.5, r=0.5); B.cue(0, 'amb', 'зимний ветер за окнами', dur=18.2)
    B.mus(6.21, 11.04, pb(L.gould(4.9, bpm=150, vel=56, seed=1301, lh=False), LowpassFilter(1500), Reverb(room_size=0.85, wet_level=0.4)), -36, 'вальс без баса (из зала отеля)', a=0.3, r=0.2)
    for tt in np.arange(11.1, 12.5, 0.45): B.sx(float(tt), 'steps_03', -39, 'шаги по лестнице', cut=(0.0, 0.4), fx=(Reverb(room_size=0.7, wet_level=0.35),))
    for tt in (12.6, 13.3):   # выстрел приглушённо, без натурализма (синтез: НЧ-толчок + хвост)
        n = int(0.25 * SR); sh = np.vstack([pink(n), pink(n)]).astype(np.float32) * np.exp(-np.arange(n) / (0.03 * SR))
        sh = pb(sh, LowpassFilter(500), Reverb(room_size=0.9, wet_level=0.55, dry_level=0.5)); B.sx(tt, np.hstack([sh, np.zeros((2, int(1.5 * SR)), np.float32)]), -30, 'выстрел — глухой толчок с эхом коридора (без натурализма)', raw=True)
    B.stop(13.9, 15.9, 'тишина 2 с после выстрела (голос продолжается, подложка молчит)', voice_ok=True)
    B.ticks(16.0, 18.1, -28, office=True); B.cue(14.6, 'clock', 'тишина, часы (13.05)')
    B.mus(18.17, S(186), fisk_funeral(S(186) - 18.17), -31, 'похоронный марш Фиска (медленно, туба + приглушённый малый + корнет)', a=0.4, r=0.05)
    B.amb(18.17, 23.79, pb(loop(rec('amb_lecture_01'), 5.6), LowpassFilter(1200)), -44, 'толпа у гроба: шёпот-гул')
    B.gasr(23.79, 40.34, -45, 'кабинет Гулда: одна лампа')
    B.mus(S(186), 33.9, L.gould(33.9 - S(186), bpm=60, sparse=True, minor=True, vel=58, seed=1302), -33, '«And the quiet one?» — фортепиано Гулда соло', a=0.03, r=1.0)
    B.sx(24.5, 'tag_slap_01', -38, 'табличка WESTERN UNION', dur=0.3); B.sx(26.0, 'tag_slap_02', -38, 'UNION PACIFIC', dur=0.3)
    B.cue(28.41, 'sfx', 'кашля нет (CC0-записи на диске нет) — тишина, лампа слабеет')
    B.sx(33.95, 'switch_click_01', -36, 'один чистый щелчок (GOULD загорается)', dur=0.2)
    B.mus(34.0, 40.34, L.shadow(6.3, vel=34), -40, 'тихая «тень» (наследство)', a=0.6, r=0.3)
    # хук с другой точки 13.11–13.15
    B.amb(40.34, 43.13, 'amb_exchange_01', -37, 'гул — как в хуке')
    B.ticks(40.5, 50.0, -23); B.bell(40.5, -31, what='колокол (155)')
    B.amb(43.13, 50.03, pb(loop(rec('amb_exchange_01'), 6.9, 20), LowpassFilter(450)), -43, 'гул глохнет: зал за дверью (НЧ 450 Гц)')
    B.gasr(43.13, 50.03, -44, 'кабинет хука: газ')
    B.sx(47.2, 'marker_write_02', -38, 'перо', cut=(0.2, 1.4), raw=True)
    B.morse('GOLD', 48.9, 50.2, -32, lp=2500, what='тихо, за стеной (эхо хука, 13.15)')
    B.mus(50.03, 58.35, L.fisk(8.3, vel=64, seed=1303) * 0.6 + wow(L.gould(8.3, bpm=120, minor=True, vel=58, seed=1304), depth=0.0, ratio=2 ** (-1 / 12))[:, :int(8.3 * SR)], -33,
          'марш (ре мажор) и фортепиано (до-диез минор) в разных тональностях', a=0.1, r=0.05)
    B.mus(58.35, 70.64, L.gould(12.3, bpm=60, sparse=True, vel=62, seed=1305), -32, 'финал: тема Гулда одна (фортепиано соло)', a=0.03, r=0.6)
    B.mus(62.23, 67.6, notes('piano', [(0.0, 62, 1.0, 66), (1.0, 69, 1.0, 64), (2.0, 67, 0.5, 62), (2.5, 66, 0.5, 60), (3.0, 62, 2.2, 58)], 5.4), -34, 'последняя фраза темы (ответ на D)', a=0.01, r=0.4)
    B.sx(67.7, 'glass_clink_02', -38, 'монета звенит', dur=1.5, fx=(HighpassFilter(900),))
    B.mus(70.64, 74.8, notes('contrabass', [(0.0, 38, 3.5, 70)], 4.16) + notes('timp', [(0.0, 38, 2.5, 40)], 4.16), -35, 'низкая нота (мост к L005 — своей темы L005 в коде нет: контрабас+литавра D)', a=0.01, r=0.3)
    B.bell(71.0, -38, far=True, what='«серебряный» колокольчик — мост к Хантам (тот же колокол, далеко)')
    B.morse('GOLD', 74.9, t_last, -16, what='ключ близко; по нажатиям 13.21 (первое и последнее)', pic=dict(code='--. --- .-.. -..', t0=74.9, u=0.042, last_release=round(t_last, 3)))
    B.stop(t_last + 0.025, 76.904, 'стоп после G-O-L-D (конец фильма)')
    B.quiet |= {187}

BUILD = {2: beat2, 3: beat3, 4: beat4, 5: beat5, 6: beat6, 7: beat7, 8: beat8, 9: beat9, 10: beat10, 11: beat11, 12: beat12, 13: beat13}

# ================= обработка бита: голоса, дакинг, калибровка, стопы =================
def env(points, n):
    t = np.arange(n) / SR; ts, ds = zip(*points); return (10 ** (np.interp(t, ts, ds) / 20)).astype(np.float32)
def build(b):
    B = Beat(b); BUILD[b](B)
    # рассказчик
    vx = load(f'{VOICE}/beat{b:02d}.wav'); voice = np.zeros((2, B.NT), np.float32); n = min(vx.shape[1], B.N); voice[:, :n] = vx[:, :n]
    # герои: из beatNN_chars.wav по окнам
    cx = load(f'{VOICE}/beat{b:02d}_chars.wav'); chlog = []
    for c in B.chars:
        a, e = c['window']; x = cx[:, int(a * SR):int(e * SR)]
        if np.abs(x).max() < 1e-4: continue
        busname, y, tgt, kind = char_fx(B, c, x)
        pan = 0.2 if kind.startswith('shout') and c['role'] != 'FISK' else -0.15 if kind.startswith('shout') else None
        B.place(busname, y, a, target=tgt, a=0.005, r=0.08, pan=pan)
        chlog.append(dict(n=c['n'], role=c['role'], text=c['text'], start=round(c['start'], 3), end=round(c['end'], 3), kind=kind, target_LUFS=tgt,
                          film_start=round(c['start'] + B.off, 3)))
        B.cue(c['start'], 'char', f"{c['n']:03d} {c['role']}: {c['text']} [{kind}]", dur=c['end'] - c['start'])
    VG = 10 ** (VOICE_GAIN_DB / 20); voice *= VG
    for k in ('chars_dry', 'chars_bg'): B.bus[k] *= 10 ** ((-16 - (-16)) / 20)
    speech = voice + B.bus['chars_dry']
    # дакинг (как в сцене 1)
    lev = maximum_filter1d(np.abs(speech).max(0), int(0.02 * SR)); on = (lev > 10 ** (-40 / 20)).astype(np.float32)
    on = maximum_filter1d(on, int(0.25 * SR)); on = np.roll(on, -int(0.15 * SR)); on[-int(0.15 * SR):] = 0
    on_ms = on[::48]; a_c, r_c = np.exp(-1 / 100.0), np.exp(-1 / 500.0); g_ms = np.zeros(len(on_ms), np.float32); st = 0.0
    for i in range(len(on_ms)): c_ = a_c if on_ms[i] > st else r_c; st = c_ * st + (1 - c_) * on_ms[i]; g_ms[i] = st
    g = np.interp(np.arange(B.NT), np.arange(len(on_ms)) * 48, g_ms).astype(np.float32); duck = (10 ** (-5.0 * g / 20)).astype(np.float32)
    vcut = lambda x: pb(x, PeakFilter(2500, -4.0, 0.7), HighpassFilter(40))
    bed = dict(amb=vcut(B.bus['amb']) * duck, music=vcut(B.bus['mus']) * duck, sfx=B.bus['sfx'] * duck ** 0.5, clock=B.bus['clock'] * duck ** 0.5, morse=B.bus['morse'] * 1.0)
    def bedsum(): return sum(bed.values())
    LN = B.lines
    def per_line():
        bs = bedsum(); return [(k, lufs(voice[:, int(x['start'] * SR):int(x['end'] * SR)]) - lufs(bs[:, int(x['start'] * SR):int(x['end'] * SR)])) for k, x in LN.items()]
    for _ in range(4):
        gaps = per_line(); _g = [d for k, d in gaps if k not in B.quiet] or [d for k, d in gaps]; med = float(np.median(_g)); kk = 10 ** ((med - 18.0) / 20)
        for nm in bed: bed[nm] = bed[nm] * kk
        if abs(med - 18) < 0.2: break
    for _ in range(3):   # райдер по строкам: окно 16.3…19.7 (тихие по замыслу строки не поднимаем)
        pts = [(0.0, 0.0)]
        for k, d in per_line():
            x = LN[k]
            if 16.3 <= d <= 19.7 or (k in B.quiet and d > 19.7): continue
            corr = float(np.clip((d - 16.5) if d < 16.3 else (d - 19.5), -10, 6)); pts += [(x['start'] - 0.3, 0.0), (x['start'], corr), (x['end'], corr), (x['end'] + 0.3, 0.0)]
        if len(pts) == 1: break
        pts.append((B.NT / SR, 0.0)); pts = sorted(pts); e_r = env(pts, B.NT)
        for nm in bed:
            if nm != 'morse': bed[nm] = bed[nm] * e_r
    # стопы: подложка = 0 (газ дописывается после мастера)
    for s_ in B.stops:
        i, j = int(s_['start'] * SR), int(s_['end'] * SR); kk = int(0.004 * SR)
        for nm, x in bed.items(): x[:, i - kk:i] *= np.linspace(1, 0, kk); x[:, i:j] = 0
    return B, voice, bed, chlog

# ================= мастер =================
def ffmeasure(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1])
def limit(x, ceil_db, sr):
    pk = np.abs(x).max(0); tg = np.minimum(1, 10 ** (ceil_db / 20) / np.maximum(pk, 1e-9)); w = int(0.008 * sr)
    gg = uniform_filter1d(minimum_filter1d(tg, 2 * w + 1), w * 2 + 1); return x * np.minimum(gg, tg), np.minimum(gg, tg)
def gas_fill(dur):
    n = int(round(dur * SR)); gz = gas(dur + 0.2)[:, :n]; gz = gz / np.sqrt(np.mean(gz ** 2)) * 10 ** (-55 / 20)
    kk = min(int(0.01 * SR), n // 3); gz[:, :kk] *= np.linspace(0, 1, kk); gz[:, -kk:] *= np.linspace(1, 0, kk); return gz.astype(np.float32)

if __name__ == '__main__':
    # общий уровень рассказчика: весь фильм −16 LUFS (как film_voice_2_13 и сцена 1)
    allv = np.concatenate([load(f'{VOICE}/beat{b:02d}.wav')[0] for b in range(2, 14)]); VOICE_GAIN_DB = -16 - lufs(np.vstack([allv, allv])); del allv
    print('voice gain', round(VOICE_GAIN_DB, 2))
    order = list(range(2, 14)); carry_mix = carry_bed = None; carry_st = None
    meta = dict(beats=[], stops=[], chars=[], cues=[], morse=[])
    STEMS = ('narrator', 'chars_dry', 'chars_bg', 'music', 'amb', 'sfx', 'clock', 'morse')
    for b in order:
        print('beat', b, flush=True)
        B, voice, bed, chlog = build(b)
        st = dict(narrator=voice, chars_dry=B.bus['chars_dry'], chars_bg=B.bus['chars_bg'], **bed)
        if carry_st is not None:   # хвосты прошлого бита (реверб, отпуск) — в начало этого
            for k, v in carry_st.items():
                n = min(v.shape[1], B.NT); st[k][:, :n] += v[:, :n]
            for s_ in B.stops:
                i, j = int(s_['start'] * SR), int(s_['end'] * SR)
                for k in ('music', 'amb', 'sfx', 'clock', 'morse'): st[k][:, i:j] = 0
        carry_st = {k: v[:, B.N:].copy() for k, v in st.items() if k not in ('narrator',)}
        for k in carry_st: carry_st[k][:, :] *= np.linspace(1, 0, carry_st[k].shape[1])[None]
        np.savez(os.path.join(TMP, f'b{b:02d}.npz'), **{k: v[:, :B.N] for k, v in st.items()})
        meta['beats'].append(dict(beat=b, dur=B.dur, film_start=B.off, samples=B.N, quiet_lines=sorted(B.quiet)))
        meta['stops'] += [dict(s_, film_start=round(s_['start'] + B.off, 3), film_end=round(s_['end'] + B.off, 3)) for s_ in B.stops]
        meta['chars'] += [dict(c, beat=b) for c in chlog]; meta['cues'] += B.cues
        meta['morse'] += [dict(m, beat=b, film_start=round(m['start'] + B.off, 3)) for m in B.morse_meta]
    # мастер: общий коэффициент G → −14 LUFS по всему фильму, лимитер 4× (потолок −1,5 dBFS)
    G = 10 ** ((-14 - (-14.0)) / 20); first = True
    pre_loud = None
    for it in range(4):
        with sf.SoundFile('film_2_13_mix.wav', 'w', SR, 2, 'PCM_24') as fm:
            for b in order:
                z = np.load(os.path.join(TMP, f'b{b:02d}.npz')); pre = sum(z[k] for k in STEMS)
                up = resample_poly(pre * G, 4, 1, axis=1).astype(np.float32); up2, gg = limit(up, -1.5, SR * 4)
                m = resample_poly(up2, 1, 4, axis=1).astype(np.float32)[:, :pre.shape[1]]
                fm.write(m.T)
        I, TP = ffmeasure('film_2_13_mix.wav'); print('iter', it, 'I', I, 'TP', TP, flush=True)
        if abs(I + 14) < 0.05: break
        G *= 10 ** ((-14 - I) / 20)
    # финальный проход: газ в стопы, версии, стемы, по битам
    files = {k: sf.SoundFile(f'stems/{k}.flac', 'w', SR, 2, 'PCM_24') for k in STEMS + ('stop_gas',)}
    fm = sf.SoundFile('film_2_13_mix.wav', 'w', SR, 2, 'PCM_24'); fms = sf.SoundFile('film_2_13_music_sfx.wav', 'w', SR, 2, 'PCM_24')
    GR = []
    for b in order:
        z = np.load(os.path.join(TMP, f'b{b:02d}.npz')); pre = sum(z[k] for k in STEMS); Nb = pre.shape[1]
        up = resample_poly(pre * G, 4, 1, axis=1).astype(np.float32); up2, gg = limit(up, -1.5, SR * 4)
        m = resample_poly(up2, 1, 4, axis=1).astype(np.float32)[:, :Nb]; lg = np.minimum(1, gg[::4][:Nb])[None]; GR.append(20 * np.log10(np.maximum(gg[::4][:Nb], 1e-9))[::48])
        gasb = np.zeros_like(m)
        for s_ in [x for x in meta['stops'] if x['beat'] == b]:
            i, j = int(round(s_['start'] * SR)), int(round(s_['end'] * SR)); gz = gas_fill((j - i) / SR)[:, :j - i]
            if s_['voice_inside']: m[:, i:j] = (z['narrator'][:, i:j] + z['chars_dry'][:, i:j] + z['chars_bg'][:, i:j]) * G * lg[:, i:j] + gz
            else: m[:, i:j] = gz
            gasb[:, i:j] += gz
        ms = sum(z[k] for k in ('music', 'amb', 'sfx', 'clock', 'morse')) * G * lg + gasb
        sf.write(f'beat{b:02d}_mix.wav', m.T, SR, subtype='PCM_24'); fm.write(m.T); fms.write(ms.T)
        for k in STEMS: files[k].write((z[k] * G * lg).T)
        files['stop_gas'].write(gasb.T)
    for f in list(files.values()) + [fm, fms]: f.close()
    np.save('stems/_gr_1ms.npy', np.concatenate(GR).astype(np.float32))
    # полный звук фильма: сцена 1 + биты 2–13 (стык — аккорд титра тянется струнными в начале бита 2)
    s1, _ = sf.read('../../scene1/sound/scene1_mix.wav', dtype='float32', always_2d=True); f2, _ = sf.read('film_2_13_mix.wav', dtype='float32', always_2d=True)
    sf.write('L007_full_mix.wav', np.vstack([s1, f2]), SR, subtype='PCM_24')
    meta.update(variant='A', sr=SR, master_gain_db=round(20 * np.log10(G), 2), voice_gain_db=round(VOICE_GAIN_DB, 2), scene1_dur=round(s1.shape[0] / SR, 3),
                total_2_13=round(f2.shape[0] / SR, 3))
    meta['cues'].sort(key=lambda c: c['film_t'])
    json.dump(meta, open('cues.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1, default=float)
    print('done; G dB', meta['master_gain_db'])
