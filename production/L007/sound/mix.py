"""L007 — пилот звука (без голоса). python mix.py A|B
A — эпоха + современный низкий пульс (сухой бит, тон Шепарда). B — только акустика 1860-х (литавры, пиццикато, тремоло).
Пишет out/pilot_A.wav/.mp3 (или B), стемы out/stems/, замеры out/measure_<V>.json.
Запуск: C:/dev/tools/sound-venv/Scripts/python.exe mix.py A
"""
import sys, os, json, re, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from pedalboard import Pedalboard, LowpassFilter, HighpassFilter, Reverb
import live as L
BEAT2, BEAT3, HIT = -30.0, -31.0, -23.0   # уровни низов и удара (LUFS до мастера) — опущены, чтобы лимитер не давил

SR = L.SR; HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
VAR = sys.argv[1] if len(sys.argv) > 1 else 'A'
REC = '../../L003/sound/lib/rec/'
METER = pyln.Meter(SR); RNG = np.random.default_rng(7)

# ---------- разметка пилота (с) ----------
GOLD_T0 = 11.75; SELL_T0 = 146.0
UNIT = 0.0625            # 1/32 при 120 BPM (8 единиц на долю) → 19.2 слов/мин
# American Morse (1869, линии США). Элементы: '.' точка 1 ед., '-' тире 3 ед., '_' длинное тире L 6 ед., ' ' внутрисимвольный
# пробел (O, C, R, Z…) 2 ед.; между элементами 1 ед., между буквами 4 ед. (американская практика: межбуквенная пауза длиннее
# внутрисимвольного пробела, иначе «. .» = O не отличить от «E E»).
AM = {'G': '--.', 'O': '. .', 'L': '_', 'D': '-..', 'S': '...', 'E': '.'}
DUR = {'.': 1, '-': 3, '_': 6}
def morse_events(word, t0):
    ev = []; t = t0
    for li, ch in enumerate(word):
        code = AM[ch]; prev_el = False
        for s in code:
            if s == ' ': t += 2 * UNIT; prev_el = False; continue
            if prev_el: t += UNIT
            d = DUR[s] * UNIT; ev.append((round(t, 4), round(t + d, 4), s)); t += d; prev_el = True
        if li < len(word) - 1: t += 4 * UNIT
    return ev, t
gold_ev, gold_end = morse_events('GOLD', GOLD_T0); sell_ev, sell_end = morse_events('SELL', SELL_T0)
STOP0 = round(sell_end + 0.06, 3); STOP1 = round(STOP0 + 0.8, 3)
C1 = round(STOP1 + 9.0, 2); SIL1 = C1 + 4.0; T_END = SIL1 + 15.5
SEC = [  # (имя, начало, конец, что слушать)
    ('hook', 0.0, 18.0, 'Хук: Gold Room, часы 60/мин, толпа, марш Фиска из зала, морзе G-O-L-D (American), стоп 1.5 с, колокол'),
    ('gould', 18.0, 30.0, 'Тема Гулда: пианино соло, вальс 3/4, ре мажор, газовые рожки'),
    ('shadow', 30.0, 42.0, 'Гулд + «тень»: струнные D–Eb + тритон, виолончели Eb'),
    ('fisk', 42.0, 55.0, 'Тема Фиска: марш 2/4, труба с сурдиной + туба + малый, ре мажор'),
    ('valley', 55.0, 77.0, 'Передышка 22 с: 60 BPM, редкое пианино, газ, часы вдали'),
    ('rise1', 77.0, 95.0, 'Подъём, ступень 1 (18 с): колокол, орган + контрабас ре, Гулд в миноре'),
    ('rise2', 95.0, 114.0, 'Ступень 2 (19 с): вальс Гулда (минор) + низ; Фиск в мажоре «из соседней комнаты»'),
    ('exhale', 114.0, 116.0, 'Микровыдох 2 с: музыка уходит, остаются часы и гул зала'),
    ('rise3', 116.0, 133.0, 'Ступень 3 (17 с), 120 BPM: часы на каждую долю, марш Фиска (мажор) против минорного Гулда'),
    ('rise4', 133.0, STOP0, 'Ступень 4 (15 с): часы ускоряются → телеграфный ключ, морзе SELL (American)'),
    ('stop', STOP0, STOP1, 'СТОП 0.8 с на телеграмме: музыка и часы исчезают, остаётся газ ≈ −55 dBFS'),
    ('crash', STOP1, C1, 'Обвал: удар, толпа, табло щёлкает вниз, марш тонет (замедление ленты)'),
    ('silence', C1, SIL1, 'Тишина после краха: пустой зал, газ'),
    ('finale', SIL1, T_END, 'Финал: тема Гулда одна, медленно (60 BPM, минор), хвост'),
]
S = {k: (a, b) for k, a, b, _ in SEC}
HOOK_STOP = (15.0, 16.5)
N = int(T_END * SR)
# ---------- утилиты ----------
def load(p):
    x, sr = sf.read(p, dtype='float32', always_2d=True); x = x.T
    if sr != SR: x = resample_poly(x, SR, sr, axis=1).astype(np.float32)
    return np.vstack([x[0], x[0]]) if x.shape[0] == 1 else x[:2].copy()

def lufs(x):
    try: return METER.integrated_loudness(x.T.astype(np.float64))
    except Exception: return -70.0

def fade(x, a=0.02, r=0.05):
    x = x.copy(); n = x.shape[1]; na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: x[:, :na] *= np.linspace(0, 1, na)
    if nr: x[:, -nr:] *= np.linspace(1, 0, nr)
    return x

def place(bus, x, t, target=None, peak=None, a=0.02, r=0.05, pan=None):
    if x.ndim == 1: x = np.vstack([x, x])
    if pan is not None:
        x = x * np.array([[np.cos((pan + 1) * np.pi / 4) * 1.414], [np.sin((pan + 1) * np.pi / 4) * 1.414]])
    if target is not None:
        l = lufs(x); x = x * 10 ** ((target - l) / 20) if l > -69 else x
    if peak is not None: x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak / 20)
    x = fade(x, a, r); i = int(round(t * SR))
    if i >= bus.shape[1]: return
    n = min(x.shape[1], bus.shape[1] - i); bus[:, i:i + n] += x[:, :n]

def bus(): return np.zeros((2, N), np.float32)

def loop(x, dur, off=0.0):
    n = int(dur * SR); i0 = int(off * SR) % x.shape[1]; x = np.roll(x, -i0, axis=1)
    return np.tile(x, (1, n // x.shape[1] + 1))[:, :n]

def varispeed(x, r0, r1):
    """Замедление ленты: скорость r0 → r1 по длине; высота падает вместе со скоростью."""
    n = x.shape[1]; rate = np.linspace(r0, r1, n); ph = np.cumsum(rate); ph = ph[ph < n - 1]
    return np.vstack([np.interp(ph, np.arange(n), x[c]) for c in range(2)]).astype(np.float32)

def onecut(x, dur):
    """Один удар из записи: самый громкий пик, −3 мс … +dur."""
    m = np.abs(x).max(0); i = int(np.argmax(m)); a = max(0, i - int(0.003 * SR))
    return fade(x[:, a:a + int(dur * SR)], 0.001, 0.02)

def pink(n):
    w = RNG.standard_normal(n); b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]; a = [1, -2.494956002, 2.017265875, -0.522189400]
    from scipy.signal import lfilter
    return lfilter(b, a, w)

def gas(dur):
    """Шипение газового рожка: розовый шум 2–6 кГц, «дыхание» ±1 дБ."""
    n = int(dur * SR); t = np.arange(n) / SR; sos = butter(2, [2000, 6000], 'band', fs=SR, output='sos')
    x = np.vstack([sosfilt(sos, pink(n)), sosfilt(sos, pink(n))]) * 10 ** ((np.sin(2 * np.pi * 0.11 * t) * 1.0) / 20)
    return x.astype(np.float32)

def shepard(dur, semis_per_s=0.5, center=330.0, sigma=1.1):
    """Тон Шепарда (свой синтез): 9 октавных частичных, огибающая Гаусса по log-частоте, бесконечный подъём."""
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for k in range(9):
        oct_pos = (k + t * semis_per_s / 12) % 9                      # 0..9 октав над 27.5 Гц
        f = 27.5 * 2 ** oct_pos; ph = 2 * np.pi * np.cumsum(f) / SR
        w = np.exp(-0.5 * ((np.log2(f / center)) / sigma) ** 2)
        out += w * np.sin(ph)
    x = np.vstack([out, np.roll(out, 240)]).astype(np.float32)
    return Pedalboard([Reverb(room_size=0.8, wet_level=0.3, dry_level=0.7)])(x, SR)

# ---------- материалы ----------
FS7 = 'C:/dev/tools/samples/freesound/l007/'
def loadmp3(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()
def tick_pool():
    """Пул тиков из двух записей маятниковых часов (CC0): онсеты, −3 мс … +150 мс, только чистые (тишина до удара)."""
    pool = []
    for f, lim in (('clock_Martineerok_164080.mp3', 10), ('clock_Duasun_323626.mp3', 6)):
        x = loadmp3(FS7 + f); m = np.abs(x).max(0); h = 96
        e = np.array([m[i:i + h].max() for i in range(0, len(m) - h, h)]); db = 20 * np.log10(e + 1e-9)
        on = []; i = 10
        while i < len(db) - 80:
            if db[i] > np.median(db[i - 10:i]) + 15: on.append((db[i:i + 5].max(), i * h)); i += 50
            else: i += 1
        on.sort(reverse=True)
        for _, a in on[:lim]:
            a0 = max(0, a - int(0.003 * SR)); seg = x[:, a0:a0 + int(0.15 * SR)]
            pool.append(fade(seg / (np.abs(seg).max() + 1e-9), 0.001, 0.03))
    return pool
TICKS = tick_pool()
RELAY = loadmp3(FS7 + 'relay_bassmosphere_384698.mp3')
RELAY = fade(RELAY[:, int(0.072 * SR):int(0.160 * SR)], 0.0005, 0.02)
KEY_DN = RELAY / np.abs(RELAY).max()
KEY_UP = Pedalboard([HighpassFilter(1500)])(varispeed(KEY_DN, 1.15, 1.15), SR) * 0.35
KEY_UP = KEY_UP / np.abs(KEY_UP).max() * 0.35
CROWD = load(REC + 'amb/amb_exchange_01.wav'); CROWD2 = load(REC + 'amb/amb_exchange_02.wav')
CHEER = load(REC + 'foley/crowd_cheer_01.wav'); GASP = load(REC + 'foley/crowd_react_02.wav')
BELL = load(REC + 'foley/bell_strike_02.wav'); HALL = load(REC + 'amb/amb_hall_01.wav')
TYPE = onecut(load(REC + 'foley/type_key_01.wav'), 0.06)

mus, amb, sfx, tik = bus(), bus(), bus(), bus()

# ---------- часы: случайный тик из пула, ±1 дБ, ±3 мс ----------
ticks = []
ticks += [(float(s), -15) for s in range(0, 15)]
ticks += [(float(s), -27) for s in range(56, 77)]
ticks += [(float(s), -17 + 3 * (s >= 95)) for s in range(77, 116)]
ticks += [(116 + 0.5 * k, -16) for k in range(34)]
t = 133.0; iv = 0.5
while t < SELL_T0 - 0.05:
    ticks.append((round(t, 4), -15)); iv = max(0.125, iv * 0.955); t += iv
t = SELL_T0
while t < STOP0 - 0.01: ticks.append((round(t, 4), -20)); t += 0.25
tick_log = []
for tt, pk in ticks:
    j = int(RNG.integers(len(TICKS))); x = TICKS[j]; jit = float(RNG.uniform(-0.003, 0.003)); g = float(RNG.uniform(-1, 1))
    if 55 < tt < 77: x = Pedalboard([LowpassFilter(2500), Reverb(room_size=0.9, wet_level=0.5, dry_level=0.4)])(x, SR)
    place(tik, x, max(0, tt + jit), peak=pk + g, a=0.0005, r=0.01); tick_log.append((tt, round(jit, 4), j))

# ---------- морзе ----------
for dn, up, _ in gold_ev + sell_ev:
    place(sfx, KEY_DN, dn, peak=-13, a=0.0005, r=0.005); place(sfx, KEY_UP, up, peak=-22, a=0.0005, r=0.005)
assert sell_end < STOP0

# ---------- хук ----------
place(amb, loop(CROWD, 15.0), 0.0, target=-25, a=0.4, r=0.02)
place(amb, CHEER[:, :int(6 * SR)], 2.5, target=-31, a=1.5, r=1.5)
place(mus, L.fisk(15.2, lp=1400, wet=0.35, room=0.85), 0.0, target=-27, a=1.0, r=0.02)
place(mus, L.organ_pedal(15.2, notes=(26,), vel=50), 0.0, target=-33, a=2.0, r=0.02)
place(sfx, BELL, HOOK_STOP[1], target=-22, a=0.002, r=1.0)

# ---------- темы ----------
place(mus, L.gould(25.0, bpm=90, seed=11), 17.9, target=-22, a=0.02, r=1.5)
place(mus, L.shadow(13.0, seed=12), 29.8, target=-28, a=2.5, r=1.2)
place(amb, gas(37.0), 18.0, target=-46, a=1.0, r=0.5)
place(mus, L.fisk(13.6, seed=13), 42.0, target=-19.5, a=0.01, r=1.2)
place(amb, loop(CROWD2, 13.0), 42.0, target=-34, a=0.6, r=0.8)

# ---------- передышка ----------
place(mus, L.gould(22.0, bpm=60, sparse=True, mel_every=2, vel=60, seed=14, room=0.7, wet=0.28), 55.0, target=-29, a=1.2, r=1.5)
place(amb, gas(22.5), 54.8, target=-41, a=1.0, r=0.6)

# ---------- подъём ----------
place(sfx, BELL, 77.0, target=-26, a=0.002, r=1.5)
place(mus, L.organ_pedal(37.5, vel=58), 77.0, target=-29, a=3.0, r=0.4)
place(mus, L.organ_pedal(STOP0 - 115.7 + 0.2, vel=70, notes=(26, 38, 45)), 115.7, target=-30, a=0.3, r=0.01)
place(mus, L.gould(18.1, bpm=120, minor=True, sparse=True, seed=15), 77.0, target=-26, a=0.5, r=0.2)
place(mus, L.gould(19.1, bpm=120, minor=True, seed=16), 95.0, target=-23.5, a=0.05, r=0.3)
place(mus, L.fisk(19.1, lp=2600, room=0.8, wet=0.3, seed=17), 95.0, target=-28, a=1.5, r=0.3)
d3 = STOP0 - 116.0 + 0.2
place(mus, L.gould(d3, bpm=120, minor=True, vel=90, seed=18), 116.0, target=-24, a=0.02, r=0.005)
place(mus, L.fisk(d3, vel=100, seed=19), 116.0, target=-25, a=0.02, r=0.005)
place(mus, L.shadow(d3, vel=56, rise=1, seed=20), 116.0, target=-27, a=0.5, r=0.005)
place(amb, loop(CROWD, STOP0 - 77.0, 10), 77.0, target=-36, a=3.0, r=0.01)
place(amb, CHEER, 124.0, target=-30, a=2.0, r=1.0)
if VAR == 'A':
    sh = shepard(STOP0 - 77.0 + 0.2)
    env = np.interp(np.arange(sh.shape[1]) / SR, [0, 18, 37, 39, 56, 72], [0.25, 0.45, 0.6, 0.8, 0.9, 1.0])
    place(mus, sh * env, 77.0, target=-31, a=3.0, r=0.005)
    place(mus, L.beat(19.1, meter=3), 95.0, target=BEAT2, a=0.01, r=0.2)
    place(mus, L.beat(d3, meter=3, toms=True, seed=21), 116.0, target=BEAT3, a=0.01, r=0.005)
else:
    for (a0, a1, notes, tg) in ((77.0, 95.0, (50, 57), -31), (95.0, 114.0, (51, 58), -28), (116.0, 133.0, (52, 59), -27), (133.0, STOP0, (53, 60, 65), -25)):
        place(mus, L.trem(a1 - a0 + 0.2, notes), a0, target=tg, a=0.4 if a0 == 77 else 0.05, r=0.005)
    place(mus, L.pizz_bass(19.1), 95.0, target=-27, a=0.01, r=0.2)
    place(mus, L.timp(19.1), 95.0, target=BEAT2 - 2, a=0.01, r=0.2)
    place(mus, L.pizz_bass(d3, seed=22), 116.0, target=-27, a=0.01, r=0.005)
    place(mus, L.timp(17.0, seed=23), 116.0, target=BEAT3 - 2, a=0.01, r=0.005)
    place(mus, L.timp(STOP0 - 133.0 + 0.2, roll=True, seed=24), 133.0, target=BEAT3 - 3, a=0.01, r=0.005)
g = np.ones(N, np.float32); i0, i1 = int(133 * SR), int(STOP0 * SR)
g[i0:i1] = np.linspace(1, 10 ** (0.5 / 20), i1 - i0); mus *= g
e = np.ones(N, np.float32); a, b = int(113.6 * SR), int(114.2 * SR); e[a:b] = np.linspace(1, 0, b - a); e[b:int(115.7 * SR)] = 0
mus *= e

# ---------- обвал ----------
c0 = STOP1
place(sfx, L.hit(5.0), c0, target=HIT, a=0.001, r=1.0)
place(sfx, GASP, c0 + 0.05, target=-21, a=0.002, r=0.2)
roar = Pedalboard([LowpassFilter(3000)])(varispeed(CHEER, 0.8, 0.8), SR)
place(amb, roar, c0 + 0.2, target=-20, a=0.3, r=2.0)
place(amb, loop(CROWD2, 8.5), c0, target=-26, a=0.05, r=2.5)
tt = c0 + 0.6; k = 0
while tt < c0 + 4.2:
    x = varispeed(TYPE, 1.25 - 0.04 * k, 1.25 - 0.04 * k); place(sfx, x, tt, peak=-16 - 0.3 * k, a=0.0005, r=0.005, pan=RNG.uniform(-0.4, 0.4))
    tt += 0.09 + 0.012 * k; k += 1
m_slow = varispeed(L.fisk(8.0, seed=25), 1.0, 0.45)[:, :int((C1 - 0.3 - c0 - 3.4) * SR)]
place(mus, m_slow, c0 + 3.4, target=-24, a=0.3, r=1.5)

# ---------- тишина и финал ----------
place(amb, loop(HALL, 4.4), C1 - 0.2, target=-50, a=0.8, r=0.8)
place(amb, gas(4.4), C1 - 0.2, target=-52, a=0.8, r=0.8)
place(mus, L.gould(T_END - SIL1, bpm=60, minor=True, sparse=True, seed=26, room=0.75, wet=0.3), SIL1, target=-23, a=0.3, r=3.0)
place(amb, gas(T_END - SIL1), SIL1, target=-50, a=2.0, r=3.0)

# ---------- стопы: всё исчезает (газ добавляется после мастера) ----------
for (a0, a1) in (HOOK_STOP, (STOP0, STOP1)):
    i, j = int(a0 * SR), int(a1 * SR); k = int(0.004 * SR)
    for x in (mus, amb, sfx, tik):
        x[:, i - k:i] *= np.linspace(1, 0, k); x[:, i:j] = 0
mix = mus + amb + sfx + tik

# ---------- мастер ----------
def limit(x, ceil_db, sr):
    pk = np.abs(x).max(0); tg = np.minimum(1, 10 ** (ceil_db / 20) / np.maximum(pk, 1e-9)); w = int(0.008 * sr)
    gg = uniform_filter1d(minimum_filter1d(tg, 2 * w + 1), w * 2 + 1); gg = np.minimum(gg, tg)
    return x * gg, gg
gain = -14 - lufs(mix); up = resample_poly(mix * 10 ** (gain / 20), 4, 1, axis=1).astype(np.float32)
for _ in range(8):
    up2, gg = limit(up, -1.6, SR * 4); l2 = lufs(resample_poly(up2, 1, 4, axis=1))
    if abs(l2 + 14) < 0.1: break
    up *= 10 ** ((-14 - l2) / 20)
master = resample_poly(up2, 1, 4, axis=1).astype(np.float32)
GR = 20 * np.log10(np.maximum(gg[::4], 1e-9))[:N]
for (a0, a1) in (HOOK_STOP, (STOP0, STOP1)):
    i, j = int(a0 * SR), int(a1 * SR); master[:, i:j] = 0
    gz = gas(a1 - a0 + 0.2)[:, :j - i]; gz = gz / np.sqrt(np.mean(gz ** 2)) * 10 ** (-55 / 20)   # RMS −55 dBFS
    k = int(0.01 * SR); gz[:, :k] *= np.linspace(0, 1, k); gz[:, -k:] *= np.linspace(1, 0, k)
    master[:, i:j] += gz
os.makedirs('out/stems', exist_ok=True)
wav = f'out/pilot_{VAR}.wav'; mp3 = f'out/pilot_{VAR}.mp3'
sf.write(wav, master.T, SR, subtype='PCM_24')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '256k', mp3], check=True)
for nm, x in (('music', mus), ('amb', amb), ('sfx', sfx), ('clock', tik)): sf.write(f'out/stems/{VAR}_{nm}.wav', x.T, SR, subtype='FLOAT')
np.save(f'out/gr_{VAR}.npy', GR[::48].astype(np.float32))   # редукция лимитера, шаг 1 мс
json.dump({'gold': gold_ev, 'sell': sell_ev, 'ticks': tick_log, 'unit': UNIT, 'pool': len(TICKS), 'sec': SEC, 'hook_stop': HOOK_STOP, 'stop': (STOP0, STOP1)}, open(f'out/events_{VAR}.json', 'w'))
for k, a, b, _ in SEC:
    seg = GR[int(a * SR):int(b * SR)]
    print('%-8s GR max %.1f dB, >1 dB %.1f%%' % (k, seg.min(), 100 * (seg < -1).mean()))
print('written', wav, mp3, 'T_END', T_END, 'stop', STOP0, STOP1)
