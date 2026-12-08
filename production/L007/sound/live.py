"""L007 — живые сэмплированные инструменты: VSCO 2 CE (CC0, Versilian Studios; фортепиано и орган — Simon Dalzell / Ivy Audio).
Сэмплер свой: ближайший по высоте сэмпл нужного слоя силы → транспонирование ресемплингом (≤ 2 полутонов почти везде),
обрезка по длительности с отпуском, петля середины для длинных нот. Индекс высот — out/vsco_index.json (vsco_index.py, f0-калибровка).

ТЕМА (5 нот, ре): D–A–G–F#–E (ступени 0, 7, 5, 4, 2); ответ кончается на D.
  Гулд — салонный вальс 3/4, пианино (Upright Piano). Минор: F# → F, гармония Dm–A7–Gm–Dm.
  Тень — струнные D–Eb + тритон G#, виолончели Eb.
  Фиск — те же 5 нот пунктиром, марш 2/4: труба с сурдиной straight (вместо корнета — корнета в VSCO нет) + туба + малый. Всегда ре мажор.
"""
import os, json, functools
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from pedalboard import Pedalboard, Reverb, HighpassFilter, LowpassFilter

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
IDX = json.load(open(os.path.join(HERE, 'out', 'vsco_index.json')))
VS = 'C:/dev/tools/samples/vsco2ce/'
INST = {  # имя в аранжировке → (набор VSCO, отпуск с, панорама −1…1, громкость)
    'piano': ('piano', 0.35, -0.1, 1.0), 'cornet': ('cornet', 0.12, 0.35, 1.0), 'trumpet': ('trumpet', 0.12, 0.35, 1.0),
    'tuba': ('tuba', 0.10, -0.15, 1.0), 'violins': ('violins', 0.5, -0.35, 1.0), 'violas': ('violas', 0.5, 0.2, 1.0),
    'cellos': ('cellos', 0.5, 0.35, 1.0), 'trem': ('vtrem', 0.3, -0.2, 1.0), 'ctrem': ('ctrem', 0.3, 0.3, 1.0),
    'contrabass': ('bass', 0.4, 0.1, 1.0), 'pizz': ('pizz', 0.3, 0.1, 1.0), 'organ': ('organ', 0.6, 0.0, 1.0),
    'organped': ('organped', 0.6, 0.0, 1.0), 'timp': ('timp', 1.5, 0.0, 1.0),
}
KEY = 62
THEME = [(0, 1.0), (7, 1.0), (5, 0.5), (4, 0.5), (2, 3.0)]
ANSWER = [(0, 1.0), (7, 1.0), (5, 0.5), (4, 0.5), (0, 3.0)]
CH_MAJ = [(38, [54, 57, 62]), (45, [55, 57, 61]), (43, [55, 59, 62]), (38, [54, 57, 62])]   # D  A7  G  D
CH_MIN = [(38, [53, 57, 62]), (45, [55, 57, 61]), (43, [55, 58, 62]), (38, [53, 57, 62])]   # Dm A7 Gm Dm


@functools.lru_cache(maxsize=512)
def _load(path):
    x, sr = sf.read(path, dtype='float32', always_2d=True); x = x.T
    if x.shape[0] == 1: x = np.vstack([x[0], x[0]])
    if sr != SR: x = resample_poly(x, SR, sr, axis=1).astype(np.float32)
    x = x[:2]; return x / (np.abs(x).max() + 1e-9)


@functools.lru_cache(maxsize=4096)
def _pitched(path, ratio_key):
    x = _load(path); r = ratio_key / 10000.0
    if abs(r - 1) < 1e-4: return x
    n = x.shape[1]; ph = np.arange(0, n - 1, r)
    return np.vstack([np.interp(ph, np.arange(n), x[c]) for c in range(2)]).astype(np.float32)


def sample(inst, m, d, vel, rr=0):
    name, rel, _, _ = INST[inst]; rows = IDX[name]['rows']
    layers = sorted(set(r['vel'] for r in rows))
    want = layers[min(len(layers) - 1, int(vel / 128 * len(layers)))]
    cand = [r for r in rows if r['vel'] == want] or rows
    best = min(cand, key=lambda r: (abs(r['midi'] - m), r['path']))
    same = [r for r in cand if abs(r['midi'] - best['midi']) < 0.01]; best = same[rr % len(same)]
    ratio = 2 ** ((m - best['midi']) / 12); x = _pitched(best['path'], int(round(ratio * 10000)))
    need = int((d + rel) * SR)
    if x.shape[1] < need:  # петля середины с перекрёстной склейкой 50 мс
        a, b = int(x.shape[1] * 0.4), int(x.shape[1] * 0.9); seg = x[:, a:b]; xf = int(0.05 * SR)
        out = x[:, :b].copy()
        while out.shape[1] < need:
            w = np.linspace(0, 1, xf); out[:, -xf:] = out[:, -xf:] * (1 - w) + seg[:, :xf] * w; out = np.hstack([out, seg[:, xf:]])
        x = out
    y = x[:, :need].copy(); nd = int(d * SR)
    if need > nd: y[:, nd:] *= np.exp(-np.arange(need - nd) / (rel * SR / 4))[None]
    y[:, :int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR))[None]
    return y * (0.15 + 0.85 * (vel / 127) ** 1.6)


class Song:
    def __init__(self, seed=0, kit=0):
        self.ev = []; self.rng = np.random.default_rng(seed); self.rr = 0
    def note(self, inst, t, m, d, vel, hum=0.012):
        r = self.rng; t = max(0.0, t + r.normal(0, hum)); vel = int(np.clip(vel * (1 + r.normal(0, 0.08)), 8, 127))
        if inst == 'drums': inst = 'snare' if m in (38, 40) else 'bdrum'
        if inst == 'organ' and m < 36: inst = 'organped'
        self.rr += 1; self.ev.append((t, inst, m, d, vel, self.rr))
    def render(self, dur, room=0.4, wet=0.18, lp=None):
        n = int(dur * SR); out = np.zeros((2, n + SR * 4), np.float32)
        for t, inst, m, d, vel, rr in self.ev:
            if inst in ('snare', 'bdrum'): x = perc(inst, vel, rr); pan = 0.0
            else: x = sample(inst, m, d, vel, rr); pan = INST[inst][2]
            x = x * np.array([[np.cos((pan + 1) * np.pi / 4) * 1.414], [np.sin((pan + 1) * np.pi / 4) * 1.414]], np.float32)
            i = int(t * SR); k = min(x.shape[1], out.shape[1] - i)
            if k > 0: out[:, i:i + k] += x[:, :k]
        fx = [HighpassFilter(30)]
        if lp: fx.append(LowpassFilter(lp))
        if wet > 0: fx.append(Reverb(room_size=room, damping=0.55, wet_level=wet, dry_level=1 - wet * 0.5, width=0.9))
        return Pedalboard(fx)(out, SR)[:, :n]


def perc(kind, vel, rr):
    import glob
    if kind == 'snare':
        v = 1 if vel < 50 else 3 if vel < 70 else 5 if vel < 95 else 9
        fs = sorted(glob.glob(VS + f'Percussion/Snare2-HitSN_v{v}_rr*_Sum.wav'))
    else:
        v = max(1, min(7, int(vel / 127 * 7)))
        fs = sorted(glob.glob(VS + f'Percussion/BDrumNewhit_v{v}_rr*_Sum.wav'))
    return _load(fs[rr % len(fs)]) * (0.2 + 0.8 * (vel / 127))


def phrase(sg, inst, t, b, notes, minor=False, octave=12, vel=80, hum=0.015, legato=0.92):
    for deg, d in notes:
        if minor and deg == 4: deg = 3
        sg.note(inst, t, KEY + octave + deg, d * b * legato, vel, hum=hum); t += d * b
    return t


def gould(dur, bpm=90, minor=False, melody=True, lh=True, vel=72, seed=1, sparse=False, mel_every=1, room=0.45, wet=0.2, lp=None):
    b = 60 / bpm; bar = 3 * b; sg = Song(seed); nb = int(np.ceil(dur / bar)) + 1
    prog = CH_MIN if minor else CH_MAJ
    for k in range(nb):
        T = k * bar; root, v = prog[k % 4]
        if lh:
            sg.note('piano', T, root, b * 0.9, vel - 6, hum=0.01)
            if not sparse:
                for s in (1, 2):
                    for j, m in enumerate(v): sg.note('piano', T + s * b + j * 0.006, m, b * 0.55, vel - 22, hum=0.008)
            else:
                for j, m in enumerate(v): sg.note('piano', T + b + j * 0.02, m, 2 * b, vel - 26, hum=0.01)
        if melody and k % (4 * mel_every) in (0, 2):
            phrase(sg, 'piano', T, b, THEME if k % 4 == 0 else ANSWER, minor=minor, vel=vel + 6)
    return sg.render(dur, room=room, wet=wet, lp=lp)


def shadow(dur, vel=46, seed=2, rise=0):
    sg = Song(seed); n = int(np.ceil(dur / 4)) + 1
    for k in range(n):
        T = k * 4.0
        sg.note('violas', T, 62 + rise, 4.2, vel + (8 if k % 2 else 0), hum=0)
        sg.note('violins', T, 63 + rise, 4.2, vel + (8 if k % 2 else 0), hum=0)
        sg.note('violins', T, 68 + rise, 4.2, vel - 6, hum=0)
        sg.note('cellos', T, 50 + rise if k % 2 == 0 else 39 + rise, 4.2, vel, hum=0)
    return sg.render(dur, room=0.7, wet=0.25)


def fisk(dur, bpm=120, vel=86, seed=3, snare=True, tuba=True, cornet=True, room=0.5, wet=0.18, lp=None, every=1):
    b = 60 / bpm; bar = 2 * b; sg = Song(seed); nb = int(np.ceil(dur / bar)) + 1
    mel = [(0, .75), (0, .25), (7, 1), (5, .5), (4, .5), (2, 1), (2, .75), (4, .25), (5, .5), (7, .5), (0, 2)]
    bass = [(38, 45), (45, 40), (45, 40), (38, 45)]
    for k in range(nb):
        T = k * bar
        if tuba:
            r1, r2 = bass[k % 4]; sg.note('tuba', T, r1 - 12, b * 0.6, vel - 4, hum=0.008); sg.note('tuba', T + b, r2 - 12, b * 0.5, vel - 14, hum=0.008)
        if snare:
            for s, v in ((0, 70), (0.5, 40), (1, 58), (1.5, 44), (1.75, 40)): sg.note('drums', T + s * b, 38, 0.1, v, hum=0.006)
        if cornet and k % (4 * every) == 0:
            phrase(sg, 'cornet', T, b, mel, octave=0, vel=vel, hum=0.01, legato=0.85)
    return sg.render(dur, room=room, wet=wet, lp=lp)


def organ_pedal(dur, notes=(26, 38), vel=60, seed=4):
    sg = Song(seed)
    for m in notes: sg.note('organ', 0.0, m, dur - 0.6, vel, hum=0)
    sg.note('contrabass', 0.0, 38, dur - 0.6, vel, hum=0)
    return sg.render(dur, room=0.8, wet=0.25)


def trem(dur, notes, vel=54, seed=5):
    sg = Song(seed)
    for m in notes: sg.note('trem' if m >= 55 else 'ctrem', 0.0, m, dur - 0.3, vel, hum=0)
    return sg.render(dur, room=0.6, wet=0.2)


def beat(dur, bpm=120, meter=3, toms=False, seed=6):
    """Вариант A: сухой низкий бит — концертный большой барабан VSCO, близко, без реверба, срез ВЧ (пульс «человека будущего»)."""
    b = 60 / bpm; bar = meter * b; sg = Song(seed); nb = int(np.ceil(dur / bar)) + 1
    for k in range(nb):
        T = k * bar; sg.note('drums', T, 36, 0.2, 110, hum=0.003)
        if meter == 3: sg.note('drums', T + 2 * b, 36, 0.2, 70, hum=0.003)
        if toms: sg.note('drums', T + b, 36, 0.2, 60, hum=0.003)
    return sg.render(dur, wet=0, lp=900)


def timp(dur, bpm=120, meter=3, roll=False, seed=7, note=38):
    b = 60 / bpm; bar = meter * b; sg = Song(seed); nb = int(np.ceil(dur / bar)) + 1
    for k in range(nb):
        T = k * bar
        if roll:
            for s in range(int(meter * 4)): sg.note('timp', T + s * b / 4, note, b / 4, 50 + (4 * s) % 30, hum=0.003)
        else:
            sg.note('timp', T, note, b, 92, hum=0.003); sg.note('timp', T + 2 * b, note - 5, b, 64, hum=0.003)
    return sg.render(dur, room=0.6, wet=0.2)


def pizz_bass(dur, bpm=120, meter=3, seed=8):
    b = 60 / bpm; sg = Song(seed); n = int(dur / b) + 1
    for s in range(n): sg.note('pizz', s * b, 38 if s % meter == 0 else 45, b * 0.5, 84 if s % meter == 0 else 60, hum=0.006)
    return sg.render(dur, room=0.5, wet=0.15)


def hit(dur=4.0, seed=9):
    sg = Song(seed)
    sg.note('timp', 0, 38, 2.5, 120, hum=0); sg.note('contrabass', 0, 38, 1.5, 120, hum=0); sg.note('tuba', 0, 26 + 12, 1.2, 110, hum=0)
    sg.note('drums', 0, 35, 0.5, 120, hum=0)
    return sg.render(dur, room=0.8, wet=0.3)
