"""L007, сцена 1 (0:00–1:16) — звук, вариант A (эпоха + современный низкий пульс).
Одна команда пересобирает всё:  C:/dev/tools/sound-venv/Scripts/python.exe mix.py   (затем measure.py)
Реплики героев подставляются сами, если есть ../voice/chars/chars.json (формат — в REPORT.md). --no-chars — без них.
Основа — пилот ../../sound/ (live.py: сэмплер VSCO 2 CE; тики, реле, газ, морзе — оттуда же).
Выход: scene1_mix.wav, scene1_music_sfx.wav, stems/*.wav, cues.json.
"""
import sys, os, json, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfilt, lfilter
from scipy.ndimage import minimum_filter1d, uniform_filter1d, maximum_filter1d
from pedalboard import Pedalboard, LowpassFilter, HighpassFilter, Reverb, PeakFilter

HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
sys.path.insert(0, os.path.abspath('../../sound')); import live as L
SR = L.SR; METER = pyln.Meter(SR); RNG = np.random.default_rng(1869)
VOICE_DIR = '../voice'; CHARS_DIR = next((x.split('=', 1)[1] for x in sys.argv if x.startswith('--chars-dir=')), VOICE_DIR + '/chars')
CHARS_JSON = next((p for p in (CHARS_DIR + '/chars.json', VOICE_DIR + '/chars.json') if os.path.exists(p)), None)
USE_CHARS = '--no-chars' not in sys.argv and CHARS_JSON is not None
CHAR_ID = {1: 'crowd1', 2: 'crowd2', 3: 'fisk_buy', 4: 'gould_sell', 5: 'broker_all', 6: 'gould_quietly', 7: 'fisk_bet'}   # n из chars.json
REC = '../../../L003/sound/lib/rec/'; FS7 = 'C:/dev/tools/samples/freesound/l007/'

# ---------- разметка из lines.json / words.json ----------
LINES = json.load(open(VOICE_DIR + '/lines.json', encoding='utf8'))
WORDS = json.load(open(VOICE_DIR + '/words.json', encoding='utf8'))['words']
LN = {x['line']: x for x in LINES if 'line' in x}; WIN = {x['window']: x for x in LINES if 'window' in x}
def word(w, line, k=0):
    c = [x for x in WORDS if x['line'] == line and x['w'].lower().strip('.,?!') == w.lower()]; return c[k]
VOICE_T = json.load(open(VOICE_DIR + '/words.json'))['total']
# ---------- пари Фиска не влезает в окно gap_after_10 → пауза внутри реплики ужимается до 0.3 с, а строки 11–15 сдвигаются ----------
SHIFT = 0.0; BET = None; T_SPLIT = None
if USE_CHARS:
    _cj = json.load(open(CHARS_JSON, encoding='utf8')); _cj = _cj.get('lines') or _cj.get('chars') if isinstance(_cj, dict) else _cj
    _bet = [c for c in _cj if (c.get('id') or CHAR_ID.get(c.get('n'))) == 'fisk_bet']
    if _bet:
        x, sr = sf.read(os.path.join(os.path.dirname(CHARS_JSON), 'chars', _bet[0]['file']) if not os.path.exists(os.path.join(os.path.dirname(CHARS_JSON), _bet[0]['file'])) else os.path.join(os.path.dirname(CHARS_JSON), _bet[0]['file']), dtype='float32', always_2d=True)
        x = x[:, 0]; h = int(0.01 * sr); e = np.array([np.abs(x[i:i + h]).max() for i in range(0, len(x) - h, h)]); q = 20 * np.log10(e + 1e-9) < 20 * np.log10(e.max()) - 40
        best = (0, 0); st0 = None
        for i, v in enumerate(list(q) + [False]):
            if v and st0 is None: st0 = i
            if not v and st0 is not None:
                if i - st0 > best[1] - best[0]: best = (st0, i)
                st0 = None
        a, b = best[0] * h, best[1] * h; keep = int(0.3 * sr)
        if b - a > keep: x = np.concatenate([x[:a + keep // 2], x[b - keep // 2:]])
        anyb = (a + keep // 2) / sr if b - a > keep else b / sr          # где начинается «Anybody?»
        w10 = [w for w in LINES if w.get('window') == 'gap_after_10'][0]
        last10 = max(w['e'] for w in WORDS if w['line'] == 10); t_bet = round(last10 + 0.12, 3); dur_bet = len(x) / sr
        SHIFT = round(max(0.0, t_bet + dur_bet + 0.15 - w10['end']), 3)   # 0.15 с воздуха до строки 11
        BET = dict(audio=x, sr=sr, start=t_bet, dur=dur_bet, anybody=round(t_bet + anyb, 3), pause_trim=round((b - a - keep) / sr, 3) if b - a > keep else 0)
        if SHIFT:
            T_SPLIT = w10['end'] - 0.02
            for w in WORDS:
                if w['line'] >= 11: w['s'] += SHIFT; w['e'] += SHIFT
            for l in LINES:
                if l.get('line', 0) >= 11: l['start'] += SHIFT; l['end'] += SHIFT
                if l.get('window') == 'gap_after_10': l['end'] += SHIFT; l['dur'] = round(l['dur'] + SHIFT, 3)
            VOICE_T = round(VOICE_T + SHIFT, 3)
TAIL = 1.5; T_END = round(VOICE_T + TAIL, 3); N = int(round(T_END * SR))

T_WALL = word('door', 4)['s'] - 0.25                       # «Behind that door» → зал за стену
T_OFFICE = [x for x in WORDS if x['line'] == 4 and x['w'] == 'He'][0]['s'] - 0.2   # план 5: кабинет Гулда
T_SELL = word('sell', 5)['s']; T_PRES = word('President', 6)['s']
STOP1 = (round(LN[7]['end'] + 0.03, 3), round(LN[7]['end'] + 0.03 + 1.5, 3))      # 1.5 с после строки 7
T_BELL = STOP1[1]; T_REW = LN[8]['start']                                         # колокол, потом 0.4 с только колокол
STOP2 = (round(LN[14]['end'], 3), round(LN[15]['start'], 3))                       # 0.8 с перед «Okay.»
T_OKAY_END = word('Okay', 15)['e']; T_CHORD = round(T_OKAY_END + 0.12, 3)
T_FARM = LN[9]['start'] - 0.2; T_HALL10 = LN[10]['start']
W5, W10 = WIN['gap_after_5'], WIN['gap_after_10']
STOPS = [('stop_line7', *STOP1), ('stop_before_okay', *STOP2)]
CUES = []
def cue(t, kind, what, dur=None, **kw):
    d = dict(t=round(float(t), 3), kind=kind, what=what); d.update({'dur': round(float(dur), 3)} if dur else {}); d.update(kw); CUES.append(d)

# ---------- утилиты (как в пилоте) ----------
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
def place(bus, x, t, target=None, peak=None, a=0.02, r=0.05, pan=None):
    if x.ndim == 1: x = np.vstack([x, x])
    if pan is not None: x = x * np.array([[np.cos((pan + 1) * np.pi / 4) * 1.414], [np.sin((pan + 1) * np.pi / 4) * 1.414]])
    if target is not None:
        l = lufs(x); x = x * 10 ** ((target - l) / 20) if l > -69 else x
    if peak is not None: x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak / 20)
    x = fade(x, a, r); i = int(round(t * SR))
    if i < 0: x = x[:, -i:]; i = 0
    if i >= bus.shape[1]: return
    n = min(x.shape[1], bus.shape[1] - i); bus[:, i:i + n] += x[:, :n]
def load_arr(x, sr):
    x = resample_poly(x, SR, sr).astype(np.float32) if sr != SR else x.astype(np.float32); return np.vstack([x, x])
def bus(): return np.zeros((2, N), np.float32)
def loop(x, dur, off=0.0):
    n = int(dur * SR); i0 = int(off * SR) % x.shape[1]; x = np.roll(x, -i0, axis=1)
    return np.tile(x, (1, n // x.shape[1] + 1))[:, :n]
def seg(x, a, b): return x[:, int(a * SR):int(b * SR)]
def env(points):
    """Огибающая громкости по точкам (t, dB) на всю длину сцены."""
    t = np.arange(N) / SR; ts, ds = zip(*points); return (10 ** (np.interp(t, ts, ds) / 20)).astype(np.float32)
def pink(n):
    w = RNG.standard_normal(n); return lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400], w)
def gas(dur):
    n = int(dur * SR); t = np.arange(n) / SR; sos = butter(2, [2000, 6000], 'band', fs=SR, output='sos')
    return (np.vstack([sosfilt(sos, pink(n)), sosfilt(sos, pink(n))]) * 10 ** (np.sin(2 * np.pi * 0.11 * t) / 20)).astype(np.float32)
def wind(dur):
    """Ветер (синтез): розовый шум, полоса 150–900 Гц с медленным «порывом» и плавающей серединой."""
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for c in range(2):
        x = pink(n); lo = butter(2, [150, 900], 'band', fs=SR, output='sos'); x = sosfilt(lo, x)
        g = 0.55 + 0.45 * np.sin(2 * np.pi * (0.07 + 0.02 * c) * t + c) * np.sin(2 * np.pi * 0.023 * t + 1.3)
        out.append(x * np.clip(g, 0.1, 1))
    return np.array(out, np.float32)
def onecut(x, dur):
    m = np.abs(x).max(0); i = int(np.argmax(m)); a = max(0, i - int(0.003 * SR)); return fade(x[:, a:a + int(dur * SR)], 0.001, 0.02)
def varispeed(x, r0, r1):
    n = x.shape[1]; rate = np.linspace(r0, r1, n); ph = np.cumsum(rate); ph = ph[ph < n - 1]
    return np.vstack([np.interp(ph, np.arange(n), x[c]) for c in range(2)]).astype(np.float32)
def pb(x, *fx): return Pedalboard(list(fx))(x.astype(np.float32), SR)

# ---------- материалы (всё уже на диске, CC0 — см. CREDITS.md пилота) ----------
TICKS = []
for f, lim in (('clock_Martineerok_164080.mp3', 10), ('clock_Duasun_323626.mp3', 6)):   # пул тиков, как в пилоте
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
CROWD = load(REC + 'amb/amb_exchange_01.wav'); CROWD2 = load(REC + 'amb/amb_exchange_02.wav')
CHEER = load(REC + 'foley/crowd_cheer_01.wav'); BELL = load(REC + 'foley/bell_strike_02.wav')
TYPE = onecut(load(REC + 'foley/type_key_01.wav'), 0.06)
PEN = load(REC + 'foley/marker_write_02.wav')            # «writing - pen 01» (Anthousai, CC0)
BIRDS = load(REC + 'amb/amb_birds_day_01.wav')           # BurghRecords, CC0
HORN = load(REC + 'foley/ship_horn_02.wav')              # TRP, «harbour Saint John 1910», CC0
GLASS = load(REC + 'foley/glass_clink_03.wav')           # lmr9, CC0
SEAL = load(REC + 'foley/stamp_01.wav')                  # mpuffenbarger «Thump», CC0
TAPE = load(REC + 'foley/scroll_unroll_02.wav')          # spookymodem, CC0
OPERA = load(REC + 'amb/amb_lecture_03.wav')             # cediez «salle spectacle remplie», CC0

hall, amb, mus, sfx, tik, morse, chars_bg, chars_dry = (bus() for _ in range(8))

# ---------- часы 60/мин ----------
def tick(t, pk, office=False, rev=False):
    j = int(RNG.integers(len(TICKS))); x = TICKS[j]; jit = float(RNG.uniform(-0.003, 0.003))
    if rev: x = x[:, ::-1].copy()
    if office: x = pb(x, LowpassFilter(1800), Reverb(room_size=0.3, wet_level=0.2, dry_level=0.8))
    place(tik, x, max(0, t + jit), peak=pk + float(RNG.uniform(-1, 1)), a=0.0005 if not rev else 0.05, r=0.01)
for s in range(0, int(STOP1[0])):
    office = s >= T_OFFICE
    pk = -20 if s < T_OFFICE else -26 if s < LN[7]['start'] else -26 - 3 * (s - LN[7]['start'])   # стихает к концу строки 7
    tick(float(s), pk, office)
cue(0.0, 'clock', 'часы 60/мин, тик каждую целую секунду (±3 мс)', dur=STOP1[0])
cue(T_OFFICE, 'clock', 'тик глуше (кабинет Гулда: срез 1.8 кГц, комната)')
# перемотка: быстрые реверс-тики 1.5 с, ускоряются
t = T_REW; iv = 0.16; k = 0
while t < T_REW + 1.5: tick(t, -22 - 0.2 * k, rev=True); t += iv; iv = max(0.06, iv * 0.9); k += 1
cue(T_REW, 'clock', f'«перемотка»: {k} реверс-тиков, ускоряются', dur=1.5)
for s in np.arange(np.ceil(T_REW + 1.6), T_FARM - 0.3, 1.0): tick(float(s), -24)
cue(np.ceil(T_REW + 1.6), 'clock', 'часы снова 60/мин, тише (зал спокойнее)', dur=T_FARM - np.ceil(T_REW + 1.6))

# ---------- зал (строки 1–4): гул, выкрики, колокол ----------
place(hall, loop(CROWD, T_REW, 3.0), 0.0, target=-34.5, a=0.3, r=0.02)
place(hall, seg(CHEER, 0.0, 4.5), LN[2]['start'] + 0.3, target=-39.5, a=0.5, r=1.2)
place(hall, pb(seg(CHEER, 2.0, 6.0), LowpassFilter(3500)), LN[3]['start'], target=-39.5, a=0.4, r=1.2)
cue(0.0, 'amb', 'гул Gold Room'); cue(LN[2]['start'] + 0.3, 'amb', 'выкрики/волна толпы (план 2)', dur=4.5)
cue(LN[3]['start'], 'amb', 'выкрики (Фиск, план 3a–3b)', dur=4.0)
for tb, what in ((word('screaming', 2)['s'] + 0.1, 'табло 155→156 (план 2)'), (word("He's", 3)['s'] + 0.35, 'табло 156→157 (план 3b)')):
    place(hall, BELL, tb, target=-32, a=0.002, r=0.6); place(sfx, TYPE, tb - 0.08, peak=-24, a=0.0005, r=0.005)
    cue(tb, 'sfx', 'биржевой колокол + щелчок табло: ' + what)
# зал за стену с «Behind that door»: НЧ-фильтр 450 Гц, −10 дБ; в окне реплик — ещё −4 дБ
hall_wall = pb(hall, LowpassFilter(450))
w = np.clip((np.arange(N) / SR - T_WALL) / 0.6, 0, 1).astype(np.float32)
hall = hall * (1 - w) + hall_wall * w * 10 ** (-10 / 20)
hall *= env([(0, 0), (W5['start'], 0), (W5['start'] + 0.2, -4 if USE_CHARS else -2), (W5['end'], -4 if USE_CHARS else -2),
             (W5['end'] + 0.3, 0), (LN[7]['start'], 0), (LN[7]['end'], -18), (LN[7]['end'] + 0.01, -80), (T_END, -80)])
cue(T_WALL, 'amb', 'зал уходит за стену: НЧ 450 Гц, −10 дБ (за 0.6 с); остаётся тик')
# строка 8 — зал спокойнее (меньше людей)
place(amb, loop(CROWD2, T_FARM - T_REW + 0.6, 5.0), T_REW + 0.2, target=-40, a=0.8, r=0.8)
for k in range(10):   # табло щёлкает 155 → 145 на «Gold is at one forty-five»
    tt = word('Gold', 8)['s'] - 0.9 + 0.085 * k
    place(sfx, varispeed(TYPE, 1.2 - 0.03 * k, 1.2 - 0.03 * k), tt, peak=-25, a=0.0005, r=0.005, pan=float(RNG.uniform(-0.3, 0.3)))
cue(word('Gold', 8)['s'] - 0.9, 'sfx', 'табло-щелчки 155→145 (10 щелчков по 85 мс)', dur=0.85)
cue(T_REW + 0.2, 'amb', 'зал спокойнее (другой гул, −7 дБ к хуку)', dur=T_FARM - T_REW)

# ---------- кабинет: газ, перо ----------
place(amb, gas(STOP1[0] - T_OFFICE), T_OFFICE, target=-41, a=0.8, r=0.05)
cue(T_OFFICE, 'amb', 'кабинет: шипение газового рожка', dur=STOP1[0] - T_OFFICE)
for tp, d in ((word('accounts', 5)['s'], 1.4), (W5['start'] + 0.1, 0.9)):
    place(sfx, seg(PEN, 0.2, 0.2 + d), tp, target=-37, a=0.05, r=0.15); cue(tp, 'sfx', 'перо по бумаге (записка)', dur=d)

# ---------- морзе (American, как в пилоте) ----------
UNIT = 0.0625; AM = {'G': '--.', 'O': '. .', 'L': '_', 'D': '-..'}; DUR = {'.': 1, '-': 3, '_': 6}
def morse_events(wd, t0):
    ev = []; t = t0
    for li, ch in enumerate(wd):
        prev = False
        for s in AM[ch]:
            if s == ' ': t += 2 * UNIT; prev = False; continue
            if prev: t += UNIT
            d = DUR[s] * UNIT; ev.append((round(t, 4), round(t + d, 4), s)); t += d; prev = True
        if li < len(wd) - 1: t += 4 * UNIT
    return ev, t
gold1, g1end = morse_events('GOLD', T_SELL); gold2, g2end = morse_events('GOLD', LN[13]['start'])
for evs, pk, lp in ((gold1, -26, 2500), (gold2, -21, None)):
    dn = pb(KEY_DN, LowpassFilter(lp)) if lp else KEY_DN; up = pb(KEY_UP, LowpassFilter(lp)) if lp else KEY_UP
    for a, b, _ in evs: place(morse, dn, a, peak=pk, a=0.0005, r=0.005); place(morse, up, b, peak=pk - 9, a=0.0005, r=0.005)
cue(T_SELL, 'morse', 'морзе G-O-L-D (American), тихо, за стеной — на «sell»', dur=g1end - T_SELL, elements=gold1)
cue(LN[13]['start'], 'morse', 'морзе G-O-L-D (American), ключ близко — строка 13', dur=g2end - LN[13]['start'], elements=gold2)
place(sfx, pb(seg(TAPE, 0.3, 1.8), HighpassFilter(400)), LN[13]['start'] + 0.9, target=-40, a=0.1, r=0.4)
cue(LN[13]['start'] + 0.9, 'sfx', 'телеграфная лента выползает', dur=1.5)

# ---------- музыка A: пульс 120, тень, Грант ----------
pulse = L.beat(STOP1[0] - LN[2]['start'] + 0.5, bpm=120, meter=1)
place(mus, pulse, LN[2]['start'], target=-38, a=2.0, r=0.05)
mus *= env([(0, 0), (T_WALL, 0), (T_WALL + 0.6, -4), (LN[7]['start'], -4), (LN[7]['end'], -16), (T_END, -24)])
cue(LN[2]['start'], 'music', 'низкий пульс 120 BPM (сухой большой барабан, срез 900 Гц) тихо входит, 2 с', dur=STOP1[0] - LN[2]['start'])
shadow = L.shadow(STOP1[0] - LN[6]['start'] + 0.6, vel=44)
place(mus, shadow * env([(0, 0), (LN[7]['start'] - LN[6]['start'], 0), (LN[7]['end'] - LN[6]['start'], -20), (T_END, -20)])[:shadow.shape[1]],
      LN[6]['start'] - 0.2, target=-36, a=1.5, r=0.05)
cue(LN[6]['start'] - 0.2, 'music', '«тень» — низкий диссонанс струнных (альты D, скрипки Eb/G#, виолончели)', dur=STOP1[0] - LN[6]['start'])
def grant(dur=2.8, seed=31):
    """Мотив Гранта: военный малый (дробь → удар) + «валторна» (труба sus в низком регистре через срез 1.2 кГц — валторны в VSCO на диске нет)."""
    sg = L.Song(seed); b = 0.5
    for s in range(12): sg.note('drums', s * 0.06, 38, 0.05, 40 + 4 * s, hum=0.002)
    sg.note('drums', 0.75, 38, 0.1, 100, hum=0); sg.note('drums', 1.25, 38, 0.1, 70, hum=0); sg.note('drums', 1.5, 38, 0.1, 90, hum=0)
    for t0, m, d in ((0.75, 50, 0.7), (1.5, 57, 0.4), (1.9, 55, 0.25), (2.15, 50, 0.6)): sg.note('trumpet', t0, m, d, 70, hum=0.005)
    for t0, m, d in ((0.75, 38, 0.7), (1.5, 45, 0.4), (2.15, 38, 0.6)): sg.note('tuba', t0, m, d, 60, hum=0.005)
    x = sg.render(dur, room=0.7, wet=0.25); return pb(x, LowpassFilter(1800))
place(mus, grant(), T_PRES - 0.75, target=-33, a=0.005, r=0.6)
cue(T_PRES - 0.75, 'music', 'мотив Гранта: дробь малого → удар на «President» (+0.0) + «валторна» D–A–G–D, 2.8 с', dur=2.8, accent_on=round(T_PRES, 3))

# ---------- стоп после строки 7 и колокол ----------
place(sfx, BELL, T_BELL, target=-28, a=0.002, r=1.2)
cue(STOP1[0], 'stop', 'СТОП 1.5 с: остаётся только газ ≈ −55 dBFS', dur=1.5)
cue(T_BELL, 'sfx', 'удар биржевого колокола; 0.4 с только колокол (чёрное)', dur=0.4)

# ---------- ферма + тема Гулда ----------
gould = L.gould(STOP2[0] - T_FARM + 0.4, bpm=60, sparse=True, vel=66, seed=41, room=0.6, wet=0.25)
place(mus, gould, T_FARM, target=-32, a=0.3, r=0.25)
cue(T_FARM, 'music', 'тема Гулда: фортепиано соло, 60 BPM, ре мажор (вальс 3/4, сдержанно)', dur=STOP2[0] - T_FARM)
farm_end = T_HALL10 + 0.4
place(amb, seg(BIRDS, 12.0, 12.0 + farm_end - T_FARM + 0.3), T_FARM - 0.1, target=-41, a=0.6, r=0.8)
place(amb, wind(farm_end - T_FARM + 0.5), T_FARM - 0.2, target=-43, a=0.8, r=0.8)
cue(T_FARM, 'amb', 'ферма, утро: птицы (CC0) + ветер (синтез); коровы нет — CC0-записи на диске нет', dur=farm_end - T_FARM)

# ---------- акценты 10–14 ----------
place(amb, seg(CROWD, 20, 20 + (W10['start'] - T_HALL10) + 0.4), T_HALL10, target=-38, a=0.4, r=0.35)
place(amb, pb(seg(CHEER, 1.0, 3.2), LowpassFilter(3000)), word('fifty-thousand-dollar', 10)['s'] - 0.3, target=-39, a=0.3, r=0.5)
cue(T_HALL10, 'amb', 'строка 10: зал (гул + волна), обрыв в паузу на конце строки', dur=W10['start'] - T_HALL10)
if not USE_CHARS: cue(W10['start'], 'pause', 'окно gap_after_10: зал молчит (пауза), тема дышит', dur=W10['dur'])
tp = LN[11]['start'] + 0.2; place(sfx, seg(PEN, 0.0, 1.6), tp, target=-38, a=0.05, r=0.2); cue(tp, 'sfx', 'перо выводит строку в гроссбухе', dur=1.6)
th = word('dinner', 12)['s']
place(sfx, pb(seg(HORN, 0.0, 2.4), LowpassFilter(900), Reverb(room_size=0.95, wet_level=0.45, dry_level=0.4)), th, target=-40, a=0.25, r=0.8)
cue(th, 'sfx', 'пароходный гудок вдали (срез 900 Гц, большая реверберация)', dur=2.4)
tg = word('steamboat', 12)['e'] - 0.05; place(sfx, GLASS, tg, target=-37, a=0.002, r=0.3); cue(tg, 'sfx', 'бокал (дзынь)')
ts = word('Lady', 12)['e'] + 0.05; place(sfx, pb(SEAL, HighpassFilter(120)), ts, target=-34, a=0.001, r=0.08); cue(ts, 'sfx', 'сургуч-шлепок (печать)')
tf = LN[14]['start']
place(mus, L.fisk(2.0 + 0.4, vel=84, seed=51), tf, target=-35.5, a=0.01, r=0.35)
place(amb, seg(OPERA, 5.0, 5.0 + LN[14]['end'] - tf + 0.6), tf - 0.3, target=-41, a=0.3, r=0.04)
cue(tf, 'music', 'медный мотив Фиска 2 такта (2/4, 120 BPM) + гул оперного театра', dur=LN[14]['end'] - tf)
# аккорд темы Гулда с «тенью» на титр
def chord(dur=4.0):
    sg = L.Song(61)
    for m, v in ((38, 70), (50, 66), (57, 62), (62, 66), (66, 64)): sg.note('piano', 0.0, m, dur - 0.5, v, hum=0.004)
    for inst, m in (('violas', 62), ('violins', 63), ('cellos', 50)): sg.note(inst, 0.05, m, dur - 0.8, 38, hum=0)
    return sg.render(dur, room=0.75, wet=0.3)
place(mus, chord(T_END - T_CHORD), T_CHORD, target=-34.5, a=0.003, r=1.2)
cue(STOP2[0], 'stop', 'СТОП 0.8 с перед «Okay.»: только газ ≈ −55 dBFS; музыка молчит и под «Okay.»', dur=STOP2[1] - STOP2[0])
cue(T_CHORD, 'music', 'один аккорд темы Гулда (ре мажор, фортепиано) + «тень» (струнные D/Eb) — на титр «I. THE MARK»', dur=T_END - T_CHORD)

# ---------- реплики героев (если есть) ----------
CHAR_DEFAULT = {  # id → (окно/строка, смещение, фон/сухо)
    'crowd1': (LN[2]['start'] + 0.2, 'bg'), 'crowd2': (LN[2]['start'] + 1.6, 'bg'), 'fisk_buy': (LN[3]['start'] + 0.3, 'bg'),
    'gould_sell': (W5['start'] + 0.15, 'dry'), 'broker_all': (None, 'dry'), 'gould_quietly': (None, 'dry'), 'fisk_bet': (W10['start'] + 0.05, 'dry')}
char_log = []
if USE_CHARS:
    CJ = _cj; CDIR = os.path.dirname(CHARS_JSON)
    prev_end = None; anybody = None
    for c in CJ:
        cid = c.get('id') or CHAR_ID.get(c.get('n')) or os.path.splitext(c['file'])[0]
        if cid not in CHAR_DEFAULT: print('!! неизвестный id реплики:', cid, '— пропущена'); continue
        fp = os.path.join(CDIR, c['file']); fp = fp if os.path.exists(fp) else os.path.join(CDIR, 'chars', c['file'])
        x = load(fp); t0, kind = CHAR_DEFAULT[cid]
        if cid == 'fisk_bet' and BET:
            a2 = BET['audio']; x = load_arr(a2, BET['sr']); t0 = BET['start']
        t0 = c.get('start', t0 if t0 is not None else (prev_end or W5['start']) + 0.25)
        d = x.shape[1] / SR
        if kind == 'bg':   # фоном под рассказчиком: −13 дБ, зал (реверб), чуть в сторону
            y = pb(x, HighpassFilter(200), Reverb(room_size=0.75, wet_level=0.35, dry_level=0.7))
            place(chars_bg, y, t0, target=-16 - 14.5, a=0.02, r=0.1, pan=float(c.get('pan', -0.25 if cid != 'fisk_buy' else 0.25)))
        else:              # сухо и близко, −3 дБ к рассказчику
            tgt = {'gould_sell': -20.0, 'gould_quietly': -20.0, 'broker_all': -19.0, 'fisk_bet': -16.5}[cid]   # Гулд — тихая речь, но близко
            place(chars_dry, pb(x, HighpassFilter(90)), t0, target=tgt, a=0.005, r=0.05)
            prev_end = t0 + d
        if cid == 'fisk_bet': anybody = c.get('anybody', BET['anybody'] if BET else t0 + d - 0.8)
        # точные границы речи (порог −40 дБ от пика) — для ртов
        m = np.abs(x).max(0); idx = np.where(m > m.max() * 0.01)[0]; s0, s1 = t0 + idx[0] / SR, t0 + idx[-1] / SR
        char_log.append(dict(id=cid, n=c.get('n'), hero=c.get('hero'), text=c.get('text'), file=c['file'], start=round(s0, 3), end=round(s1, 3), kind=kind,
                             **({'anybody_start': round(anybody, 3), 'pause_trimmed_s': BET['pause_trim']} if cid == 'fisk_bet' and BET else {})))
        cue(s0, 'char', f"{cid}: {c.get('text', '')}", dur=s1 - s0)
        win = W5 if cid in ('gould_sell', 'broker_all', 'gould_quietly') else W10 if cid == 'fisk_bet' else None
        if win and t0 + d > win['end'] + 0.05: print(f'!! {cid} вылезает из окна {win["window"]} на {t0 + d - win["end"]:.2f} с')
    if anybody:   # зал затихает после «Anybody?»
        amb *= env([(0, 0), (anybody, 0), (anybody + 0.4, -12), (W10['end'], -12), (W10['end'] + 0.3, 0), (T_END, 0)])
        cue(anybody, 'amb', 'после «Anybody?» зал затихает (−12 дБ за 0.4 с)')

# ---------- голос ----------
vx, vsr = sf.read(VOICE_DIR + '/scene1_voice.wav', dtype='float32', always_2d=True); vx = vx[:, 0]
vx = resample_poly(vx, 160, 147).astype(np.float32)
if SHIFT: k = int(T_SPLIT * SR); vx = np.concatenate([vx[:k], np.zeros(int(round(SHIFT * SR)), np.float32), vx[k:]])
voice = np.zeros((2, N), np.float32); voice[:, :len(vx)] = vx[:N]
voice *= 10 ** ((-16 - lufs(voice)) / 20)
speech = voice + chars_dry

# ---------- дакинг подложки по голосу: упреждение 150 мс, атака 100, отпуск 500, глубина 5 дБ ----------
DUCK_DB = 5.0
lev = maximum_filter1d(np.abs(speech).max(0), int(0.02 * SR)); on = (lev > 10 ** (-40 / 20)).astype(np.float32)
on = maximum_filter1d(on, int(0.25 * SR))                         # заполнить промежутки между словами < 0.25 с
on = np.roll(on, -int(0.15 * SR)); on[-int(0.15 * SR):] = 0        # упреждение
on_ms = on[::48]; a_c, r_c = np.exp(-1 / 100.0), np.exp(-1 / 500.0); g_ms = np.zeros(len(on_ms), np.float32); st = 0.0   # шаг 1 мс
for i in range(len(on_ms)): c = a_c if on_ms[i] > st else r_c; st = c * st + (1 - c) * on_ms[i]; g_ms[i] = st
g = np.interp(np.arange(N), np.arange(len(on_ms)) * 48, g_ms).astype(np.float32)
duck = (10 ** (-DUCK_DB * g / 20)).astype(np.float32)
vcut = lambda x: pb(x, PeakFilter(2500, -4.0, 0.7), HighpassFilter(40))     # вырез 1.5–4 кГц под голос
hall, amb, mus = vcut(hall) * duck, vcut(amb) * duck, vcut(mus) * duck
tik, sfx, morse, chars_bg = tik * duck ** 0.5, sfx * duck ** 0.5, morse * duck ** 0.5, chars_bg * 1.0

# ---------- калибровка: подложка 18 дБ под голосом (медиана по строкам) ----------
bed_parts = dict(hall=hall, amb=amb, music=mus, sfx=sfx, clock=tik, morse=morse)   # реплики героев — не подложка, в калибровку не входят
def bed_sum(): return sum(bed_parts.values())
def per_line():
    out = []
    for n, x in LN.items():
        a, b = int(x['start'] * SR), int(x['end'] * SR); out.append((n, lufs(voice[:, a:b]) - lufs(bed_sum()[:, a:b])))
    return out
for _ in range(3):
    gaps = per_line(); med = float(np.median([d for _, d in gaps])); k = 10 ** ((med - 18.0) / 20)
    for nm in bed_parts: bed_parts[nm] = bed_parts[nm] * k
    if abs(med - 18) < 0.2: break

# ---------- «райдер» по строкам: окно 16.3…19.7 дБ (строка 7 стихает по замыслу — не трогаем; зал за стеной не поднимаем) ----------
RIDE = []
for _ in range(3):
    pts = [(0.0, 0.0)]
    for n, d in per_line():
        x = LN[n]
        if n == 7 or 16.3 <= d <= 19.7: continue
        corr = (d - 16.5) if d < 16.3 else (d - 19.5); pts += [(x['start'] - 0.3, 0.0), (x['start'], corr), (x['end'], corr), (x['end'] + 0.3, 0.0)]
    if len(pts) == 1: break
    pts.append((T_END, 0.0)); e_r = env(sorted(pts)); RIDE.append(pts[1:-1])
    for nm in bed_parts:
        if nm == 'hall' and any(p[1] > 0 for p in pts if 13 < p[0] < 27): continue
        bed_parts[nm] = bed_parts[nm] * e_r
# ---------- стопы: всё, кроме газа, — ноль ----------
for _, a0, a1 in STOPS:
    i, j = int(a0 * SR), int(a1 * SR); kk = int(0.004 * SR)
    for nm, x in bed_parts.items(): x[:, i - kk:i] *= np.linspace(1, 0, kk); x[:, i:j] = 0
# после колокола 0.4 с — только колокол (+ газ)
i, j = int(T_BELL * SR), int((T_BELL + 0.4) * SR)
for nm, x in bed_parts.items():
    if nm != 'sfx': x[:, i:j] = 0
# между «Okay.» и аккордом музыки нет (её и не было), газ — ниже
mix_pre = voice + chars_dry + chars_bg + bed_sum()

# ---------- мастер: −14 LUFS, лимитер с 4× передискретизацией, потолок −1.5 dBFS ----------
def limit(x, ceil_db, sr):
    pk = np.abs(x).max(0); tg = np.minimum(1, 10 ** (ceil_db / 20) / np.maximum(pk, 1e-9)); w = int(0.008 * sr)
    gg = uniform_filter1d(minimum_filter1d(tg, 2 * w + 1), w * 2 + 1); return x * np.minimum(gg, tg), np.minimum(gg, tg)
G = 10 ** ((-14 - lufs(mix_pre)) / 20)
for _ in range(8):
    up = resample_poly(mix_pre * G, 4, 1, axis=1).astype(np.float32); up2, gg = limit(up, -1.5, SR * 4)
    master = resample_poly(up2, 1, 4, axis=1).astype(np.float32)[:, :N]; l2 = lufs(master)
    if abs(l2 + 14) < 0.05: break
    G *= 10 ** ((-14 - l2) / 20)
GR = 20 * np.log10(np.maximum(gg[::4], 1e-9))[:N]
def gas_fill(a0, a1):
    n = int(a1 * SR) - int(a0 * SR); gz = gas(a1 - a0 + 0.2)[:, :n]; gz = gz / np.sqrt(np.mean(gz ** 2)) * 10 ** (-55 / 20)
    kk = int(0.01 * SR); gz[:, :kk] *= np.linspace(0, 1, kk); gz[:, -kk:] *= np.linspace(1, 0, kk); return gz
bed_master = {nm: x * G for nm, x in bed_parts.items()}; gas_bus = bus()
for _, a0, a1 in STOPS:
    i, j = int(a0 * SR), int(a1 * SR); gz = gas_fill(a0, a1); master[:, i:j] = voice[:, i:j] * G + gz; gas_bus[:, i:j] += gz
i, j = int(T_BELL * SR), int((T_BELL + 0.4) * SR)          # под колоколом газ тоже остаётся
master[:, i:j] += gas_fill(T_BELL, T_BELL + 0.4); gas_bus[:, i:j] += gas_fill(T_BELL, T_BELL + 0.4)
bed_master['stop_gas'] = gas_bus
music_sfx = sum(bed_master.values())
# в версии без голоса — та же громкость, что в миксе (не нормирована отдельно); лимитер мастера на неё не действует
lim_gain = np.minimum(1, gg[::4][:N])[None]
music_sfx = music_sfx * lim_gain

os.makedirs('stems', exist_ok=True)
sf.write('scene1_mix.wav', master.T, SR, subtype='PCM_24'); sf.write('scene1_music_sfx.wav', music_sfx.T, SR, subtype='PCM_24')
sf.write('stems/voice.wav', (voice * G * lim_gain).T, SR, subtype='FLOAT')
sf.write('stems/chars_dry.wav', (chars_dry * G * lim_gain).T, SR, subtype='FLOAT'); sf.write('stems/chars_bg.wav', (chars_bg * G * lim_gain).T, SR, subtype='FLOAT')
for nm, x in bed_master.items(): sf.write(f'stems/{nm}.wav', (x * lim_gain).T, SR, subtype='FLOAT')
np.save('stems/_gr_1ms.npy', GR[::48].astype(np.float32))
CUES.sort(key=lambda c: c['t'])
json.dump(dict(scene='L007 scene1', variant='A', duration=T_END, voice_duration=VOICE_T, tail=TAIL, sr=SR, chars_included=USE_CHARS, shift_lines_11_15=SHIFT, lines=[dict(line=n, start=round(x['start'], 3), end=round(x['end'], 3), text=x['text']) for n, x in LN.items()],
               chars=char_log, stops=[dict(name=n, start=a, end=b, dur=round(b - a, 3)) for n, a, b in STOPS],
               bell_after_stop=dict(t=T_BELL, solo=0.4), morse_unit=UNIT, windows=[W5, W10], duck_db=DUCK_DB, cues=CUES),
          open('cues.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1, default=float)
print('chars:', USE_CHARS, '| bed gain vs voice median gap', round(med, 2), '| T_END', T_END, '| GR max', round(float(GR.min()), 2))
