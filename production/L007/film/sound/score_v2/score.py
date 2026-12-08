"""L007 — цельная партитура v2 (12 пьес) + новый микс. Запуск:
  C:/dev/tools/sound-venv/Scripts/python.exe score.py
Материал — пилот A (production/L007/sound/live.py: VSCO 2 CE, темы Гулда/тени/Фиска). Голос, герои, SFX, часы, морзе,
газ стопов — из готовых стемов (film/sound/stems, scene1/sound/stems) без изменений, кроме общего коэффициента мастера.
Выход: score_full.wav (только музыка), score_preview.mp3 (0–4 мин музыки), L007_full_mix_v2.wav, measure_v2.json.
"""
import os, sys, json, subprocess, re
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from pedalboard import Pedalboard, LowpassFilter, HighpassFilter, Reverb

HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
L7 = os.path.abspath(os.path.join(HERE, '../../..'))
sys.path.insert(0, os.path.join(L7, 'sound')); import live as L
SR = L.SR; METER = pyln.Meter(SR); RNG = np.random.default_rng(11)
OFF = 77.181                                     # начало бита 2 в фильме
N1 = sf.info(f'{L7}/scene1/sound/stems/voice.wav').frames
N2 = sf.info(f'{L7}/film/sound/stems/narrator.flac').frames
N = N1 + N2; T = N / SR

def lufs(x):
    try: return METER.integrated_loudness(x.T.astype(np.float64))
    except Exception: return -70.0

mus = np.zeros((2, N + 8 * SR), np.float32)
def put(x, t0, t1, tgt, a=0.3, r=1.5):
    """Слой пьесы: t0…t1, хвост r (отпуск/реверб уходит, а не режется)."""
    n = int((t1 - t0 + r) * SR); x = x[:, :n].copy()
    l = lufs(x)
    if l > -69: x *= 10 ** ((tgt - l) / 20)
    na = max(1, int(a * SR)); nr = max(1, min(x.shape[1], int(r * SR)))
    x[:, :na] *= np.linspace(0, 1, na)[None]; x[:, -nr:] *= np.linspace(1, 0, nr)[None]
    i = int(t0 * SR); mus[:, i:i + x.shape[1]] += x

def song(): return L.Song(int(RNG.integers(1 << 30)))
def key(k): L.KEY = k

def strings(dur, bpm=60, minor=False, vel=58, meter=3, octv=0, lp=None):
    b = 60 / bpm; bar = meter * b; sg = song(); prog = L.CH_MIN if minor else L.CH_MAJ; sh = L.KEY - 62
    for k in range(int(np.ceil(dur / bar)) + 1):
        root, v = prog[k % 4]; T0 = k * bar
        sg.note('contrabass', T0, root + sh + octv, bar * 1.02, vel - 6, hum=0)
        sg.note('cellos', T0, root + 12 + sh + octv, bar * 1.02, vel, hum=0)
        for m in v: sg.note('violas', T0, m + sh + octv, bar * 1.02, vel - 8, hum=0)
        sg.note('violins', T0, v[-1] + 12 + sh + octv, bar * 1.02, vel - 4, hum=0)
    return sg.render(dur, room=0.75, wet=0.25, lp=lp)

def notes(seq, inst='piano', room=0.7, wet=0.3, dur=None):
    sg = song(); end = 0
    for t, m, d, v in seq: sg.note(inst, t, m, d, v, hum=0); end = max(end, t + d)
    return sg.render((dur or end) + 3, room=room, wet=wet)

def grant(vel=96):
    """Мотив Гранта: дробь малого → большой барабан + медь D–A–G–D (труба в низах + туба)."""
    sg = song()
    for i in range(16): sg.note('drums', i * 0.075, 38, 0.06, 30 + 4 * i, hum=0.002)
    sg.note('drums', 1.2, 36, 0.4, vel, hum=0)
    t = 1.2
    for deg, d in ((0, .6), (7, .6), (5, .6), (0, 1.6)):
        sg.note('trumpet', t, L.KEY + deg, d * 0.95, vel - 20, hum=0); sg.note('tuba', t, L.KEY - 24 + deg, d * 0.95, vel - 16, hum=0); t += d
    return sg.render(6, room=0.8, wet=0.3)

def gdrum(n=3, gap=0.8, vel=80):
    sg = song()
    for i in range(n): sg.note('drums', i * gap, 36, 0.4, vel - 10 * i, hum=0)
    return sg.render(n * gap + 3, room=0.8, wet=0.3)

def pad(dur, nts=(74, 81, 86), vel=40): return L.trem(dur + 2, nts, vel=vel)

def wobble(x, depth=0.006, rate=0.6):
    n = x.shape[1]; t = np.arange(n) / SR; ph = np.cumsum(1 + depth * np.sin(2 * np.pi * rate * t)); ph = ph[ph < n - 1]
    return np.vstack([np.interp(ph, np.arange(n), x[c]) for c in range(2)]).astype(np.float32)

def lowp(x, f): return Pedalboard([LowpassFilter(f), Reverb(room_size=0.9, wet_level=0.35, dry_level=0.6)])(x, SR)

def shepard(dur, semis_per_s=0.35, center=330.0, sigma=1.1):
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for k in range(9):
        f = 27.5 * 2 ** ((k + t * semis_per_s / 12) % 9); ph = 2 * np.pi * np.cumsum(f) / SR
        out += np.exp(-0.5 * (np.log2(f / center) / sigma) ** 2) * np.sin(ph)
    return Pedalboard([Reverb(room_size=0.8, wet_level=0.3, dry_level=0.7)])(np.vstack([out, np.roll(out, 240)]).astype(np.float32), SR)

def rx(x, a, b):  # огибающая подъёма по всей длине слоя (линейно в дБ)
    return x * (10 ** (np.linspace(a, b, x.shape[1]) / 20)).astype(np.float32)[None]

PIECES = []
def piece(n, t0, t1, beats, char, tempo, themes, joint):
    PIECES.append(dict(n=n, t0=round(t0, 2), t1=round(t1, 2), beats=beats, char=char, tempo=tempo, themes=themes, joint=joint))

def compose():
    global mus
    key(62)
    # ---------------- 1. Хук: Gold Room ----------------
    piece(1, 0.0, 77.18, 'сцена 1 (хук)', 'тревожный пульс → стоп → тема Гулда соло → аккорд титра', '120 → 60, ре мажор',
          'пульс, марш Фиска «из зала», тень, мотив Гранта, Гулд соло, медь Фиска', 'общий аккорд D (пианино+тень) тянется в пьесу 2')
    put(L.organ_pedal(36.5, notes=(26,), vel=50), 0.0, 35.9, -30, a=2.5, r=0.02)
    put(L.fisk(36.5, lp=1400, wet=0.35, room=0.85), 0.0, 35.9, -29, a=1.0, r=0.02)
    put(L.beat(31.0, meter=3), 5.42, 35.9, -31, a=2.0, r=0.02)
    put(rx(shepard(26.0), -6, 0), 10.0, 35.9, -34, a=3.0, r=0.02)
    put(L.shadow(9.5), 27.1, 35.9, -27, a=1.5, r=0.02)
    put(grant(), 27.74, 33.0, -23, a=0.01, r=1.0)
    put(pad(8, (50, 57)), 37.4, 44.5, -31, a=1.5, r=1.5)                 # после колокола — тихий низ
    put(L.gould(31.0, bpm=60, seed=31), 41.0, 70.0, -23, a=0.05, r=2.0)
    put(L.fisk(3.2, seed=32), 69.68, 72.5, -24, a=0.02, r=0.5)
    put(notes([(0, 38, 9, 70), (0, 50, 9, 60), (0, 54, 9, 60), (0, 57, 9, 64), (0, 62, 9, 70)]), 72.97, 80.5, -23, a=0.02, r=2.5)
    put(L.shadow(8.5, vel=40), 72.97, 80.0, -30, a=1.0, r=2.5)

    # ---------------- 2. Глава I: Гулд — от фермы до Erie ----------------
    piece(2, 77.18, 171.39, 'бит 2 (глава I. THE MARK)', 'соло → вальс → квартет → «Erie War» → туман; подъём к удару Фиска',
          '60 / 120 (вальс в двойном темпе, одна сетка 3 с), ре мажор с уходом в минор', 'Гулд соло → квартет, тень, корнет Фиска вполголоса',
          'вход Фиска ударом (литавра+туба+барабан) на 2:51')
    put(L.gould(25.0, bpm=60, sparse=True, seed=41, room=0.7, wet=0.28), 78.0, 102.0, -24, a=1.5, r=1.5)
    put(L.gould(10.5, bpm=120, seed=42) + 0.25 * L.beat(10.5, meter=3), 102.0, 111.0, -22, a=0.5, r=1.5)
    put(L.gould(10.0, bpm=120, minor=True, seed=43), 111.0, 120.35, -22, a=0.8, r=0.02)
    put(L.shadow(9.0), 120.85, 129.0, -27, a=1.5, r=1.5)
    key(62); q = L.gould(17, bpm=60, seed=44) ; s = strings(17, bpm=60, vel=50)[:, :q.shape[1]]
    put(q[:, :s.shape[1]] + 0.8 * s[:, :q.shape[1]], 129.0, 144.0, -21, a=1.5, r=1.5)
    put(notes([(0, 38, 2.5, 110)], inst='contrabass'), 134.6, 137.0, -26, a=0.01, r=0.8)
    put(L.gould(8, bpm=120, seed=45) + 0.35 * L.beat(8, meter=3), 137.5, 144.6, -20, a=0.3, r=1.5)
    put(L.organ_pedal(18, notes=(26, 38), vel=52) + 0.6 * L.fisk(18, lp=1800, wet=0.4, room=0.9, snare=False, seed=46), 144.6, 161.02, -26, a=2.0, r=0.02)
    q = L.gould(11, bpm=60, seed=47); s = strings(11, bpm=60, vel=60)
    put(q[:, :s.shape[1]] + s[:, :q.shape[1]], 161.52, 171.39, -20, a=0.4, r=0.6)
    put(rx(shepard(10.0), -8, 0), 161.52, 171.39, -32, a=2.0, r=0.1)

    # ---------------- 3. Фиск, команда, тикер, Казначейство ----------------
    piece(3, 171.39, 298.94, 'биты 2–4 (до титра II)', 'марш Фиска → вальс Джози → команда в одной тональности → механический тикер 120 → Казначейство',
          '120, 2/4 и 3/4, ре мажор', 'марш Фиска, вальс Гулда, тень, мотив Гранта', 'мотив Гранта кадансирует на D, аккорд держится под титр II')
    put(L.hit(4.0), 171.39, 174.5, -20, a=0.001, r=1.0)
    put(L.fisk(11.5, seed=51), 171.84, 182.3, -19, a=0.01, r=1.0)
    put(L.gould(16.5, bpm=120, seed=52, wet=0.3) + 0.5 * L.pizz_bass(16.5), 182.3, 198.0, -23, a=1.0, r=1.0)
    put(wobble(L.gould(6, bpm=120, seed=53), 0.008, 1.2), 198.0, 202.8, -23, a=0.3, r=0.8)
    q = L.gould(10.5, bpm=120, seed=54, vel=82); f = L.fisk(10.5, seed=55)
    put(q[:, :f.shape[1]] + f[:, :q.shape[1]], 202.8, 211.9, -19, a=0.3, r=0.25)
    put(notes([(0, 69, 3, 70)]), 211.9, 214.5, -27, a=0.01, r=1.2)
    tk = L.pizz_bass(42) + 0.6 * L.beat(42, meter=2, toms=True) + 0.3 * L.timp(42, meter=2)
    put(rx(tk, -5, 0), 215.2, 255.9, -24, a=1.5, r=0.02)
    put(L.shadow(7, vel=50), 249.2, 255.9, -28, a=1.0, r=1.0)
    put(L.pizz_bass(15.5) + 0.6 * L.beat(15.5, meter=2), 255.9, 270.2, -25, a=0.02, r=1.5)
    put(notes([(0, 38, 4, 40)], inst='timp'), 257.0, 261.5, -32, a=0.5, r=1.0)
    put(L.gould(10, bpm=120, seed=56) + 0.5 * L.pizz_bass(10), 270.2, 279.2, -22, a=0.4, r=1.5)
    put(L.organ_pedal(17, notes=(26, 38), vel=60), 279.2, 295.4, -24, a=2.0, r=1.5)
    put(L.hit(3.5), 286.34, 289.5, -22, a=0.001, r=1.0)
    put(grant(), 294.2, 299.0, -21, a=0.01, r=0.5)
    put(notes([(0, 38, 6, 60), (0, 50, 6, 56), (0, 57, 6, 56), (0, 62, 6, 60)], inst='organ'), 298.9, 302.0, -26, a=0.3, r=2.5)

    # ---------------- 4. Глава II: салон Корбина ----------------
    piece(4, 298.94, 398.97, 'биты 4–5 (глава II. THE INSIDE MAN)', 'салонный квартет → тень взятки → Гулд один → кривое зеркало What-if #1',
          '60, 3/4, ре мажор; What-if — ре-бемоль (−1 полутон) с воублом', 'квартет Гулда, тень, барабан Гранта издалека', 'две ноты и пианино Гулда растворяются в «вальсе за стеной»')
    q = L.gould(18, bpm=60, seed=61); s = strings(18, bpm=60, vel=48)
    put(q[:, :s.shape[1]] + 0.7 * s[:, :q.shape[1]], 299.0, 315.7, -22, a=1.5, r=1.5)
    put(L.shadow(12, vel=52) + 0.4 * L.organ_pedal(12, notes=(26,), vel=40), 315.7, 327.2, -25, a=1.0, r=0.02)
    put(notes([(0, 57, .15, 70), (.18, 62, .15, 60), (.36, 66, .15, 50)], inst='pizz'), 327.74, 328.9, -26, a=0.01, r=0.5)
    put(L.shadow(6.5, vel=46), 328.0, 333.6, -28, a=0.4, r=1.2)
    put(L.gould(16, bpm=60, melody=False, sparse=True, seed=62), 333.6, 342.0, -25, a=1.0, r=0.02)
    put(gdrum(2, 1.0, 60), 339.3, 341.8, -30, a=0.01, r=0.2)
    put(L.gould(8, bpm=60, sparse=True, seed=63), 342.4, 348.7, -25, a=0.3, r=1.5)
    q = L.gould(13, bpm=60, seed=64, vel=62); s = strings(13, bpm=60, vel=44)
    put(q[:, :s.shape[1]] + 0.6 * s[:, :q.shape[1]], 348.7, 360.8, -24, a=1.0, r=1.0)
    key(61); q = L.gould(16, bpm=60, seed=65); s = strings(16, bpm=60, vel=46); key(62)
    put(wobble(q[:, :s.shape[1]] + 0.6 * s[:, :q.shape[1]], 0.007, 0.5), 360.8, 376.6, -23, a=0.6, r=1.0)
    put(notes([(0, 62, 2, 64), (2.0, 57, 2.4, 58)]), 376.6, 381.0, -26, a=0.01, r=1.0)
    put(L.gould(19, bpm=60, sparse=True, seed=66), 381.0, 398.97, -24, a=0.5, r=2.0)

    # ---------------- 5. «Вальс за стеной» → передышка 1 ----------------
    piece(5, 398.97, 487.47, 'биты 5–6 (до титра III)', 'вальс оркестра за стеной глохнет на «wet blanket» → обратная точка → передышка 1 (полная громкость)',
          '120 вальс → 60, ре мажор', 'вальс Гулда (оркестр), хорал Гранта, тень, Гулд одна рука', 'тихий D-аккорд пианино → вход Шепарда главы III')
    w = lowp(L.gould(37, bpm=120, seed=71) + 0.7 * strings(37, bpm=120, vel=54), 1600)
    def varisp(x, r0, r1):
        n = x.shape[1]; rate = np.linspace(r0, r1, n); ph = np.cumsum(rate); ph = ph[ph < n - 1]
        return np.vstack([np.interp(ph, np.arange(n), x[c]) for c in range(2)]).astype(np.float32)
    w2 = np.hstack([w[:, :int(34.0 * SR)], varisp(w[:, int(34.0 * SR):int(36.5 * SR)], 1.0, 0.45)])
    put(w2, 398.97, 434.5, -24, a=2.0, r=0.03)
    put(grant(80), 427.27, 434.4, -24, a=0.01, r=0.1)
    put(L.gould(9, bpm=60, melody=False, sparse=True, vel=56, seed=72), 435.6, 443.5, -27, a=0.8, r=1.0)
    put(L.shadow(11, vel=50), 443.5, 453.6, -27, a=1.0, r=0.02)
    put(notes([(0, 62, 2, 62), (2.2, 66, 2.4, 56)]), 453.77, 458.5, -27, a=0.01, r=2.0)
    put(L.gould(25, bpm=60, sparse=True, mel_every=2, vel=58, seed=73, room=0.75, wet=0.3), 460.0, 481.6, -21, a=2.5, r=0.02)
    put(L.beat(22, bpm=60, meter=3), 463.04, 481.6, -29, a=2.0, r=0.02)
    put(notes([(0, 62, 1, 66), (1.0, 69, 1, 60), (2.0, 67, 2, 58)]), 477.14, 481.5, -24, a=0.01, r=0.1)
    put(notes([(0, 38, 6, 56), (0.03, 54, 6, 50), (0.06, 57, 6, 50), (0.09, 62, 6, 54)]), 482.1, 487.5, -24, a=0.02, r=2.5)

    # ---------------- 6. Глава III: сжатие ----------------
    piece(6, 487.47, 552.99, 'бит 7 (глава III. THE SQUEEZE)', 'подъём ступенями: вальс+бит → струнные → марш и все струнные → обрыв, барабан Гранта, Гулд тихо',
          '120, ре мажор', 'Гулд, Фиск, Шепард, барабан/медь Гранта', 'три тихих удара барабана → 6 с почти тишины кабинета Гранта (газ)')
    sh = shepard(39.0); put(rx(sh, -6, 0), 487.52, 525.4, -31, a=3.0, r=0.6)
    put(L.gould(21, bpm=120, seed=81) + 0.4 * L.beat(21, meter=3), 487.52, 511.87, -22, a=0.3, r=0.6)
    put(strings(15, bpm=120, vel=56), 497.52, 511.87, -26, a=2.0, r=0.6)
    q = L.fisk(14, seed=82); s = strings(14, bpm=120, meter=2, vel=70)
    put(q[:, :s.shape[1]] + s[:, :q.shape[1]], 511.87, 525.42, -19, a=0.05, r=0.05)
    put(notes([(0, 26, 1.0, 120)], inst='tuba'), 522.22, 523.5, -23, a=0.005, r=0.3)
    put(gdrum(1, 1, 96) , 525.47, 529.0, -24, a=0.005, r=0.8)
    put(grant(84), 528.47, 534.5, -24, a=0.01, r=1.0)
    g4 = L.gould(4.5, bpm=120, seed=83); d4 = gdrum(3, 1.0, 80); put(g4 + 0.5 * d4[:, :g4.shape[1]], 535.92, 539.8, -24, a=0.1, r=0.8)
    put(L.gould(8, bpm=60, sparse=True, vel=54, seed=84), 539.82, 546.7, -27, a=0.6, r=0.8)
    put(gdrum(3, 0.7, 70), 546.72, 549.5, -27, a=0.005, r=2.5)

    # ---------------- 7. Мидпойнт: победа и тень ----------------
    piece(7, 559.0, 655.35, 'биты 8–9 (пик 2)', 'холод → марш-победа (пик середины, медь+все струнные) → обрыв → холодный пэд → Гулд уходит в минор → тень к кулаку',
          '120 → 60, ре мажор → ре минор', 'Фиск (полный оркестр), Гулд мажор/минор, тень, барабан Гранта', 'стоп на висящем кулаке 10:55')
    put(pad(10, (74, 81, 86), 34), 564.22, 573.5, -30, a=2.5, r=1.5)
    put(gdrum(1, 1, 90), 568.42, 571.0, -27, a=0.005, r=1.0)
    put(L.shadow(3.5, vel=48), 573.47, 575.6, -28, a=0.3, r=0.5)
    sh = shepard(28); put(rx(sh, -6, 0), 575.56, 602.33, -31, a=1.5, r=0.05)
    q = L.gould(28, bpm=120, seed=91, vel=84); f = L.fisk(28, seed=92, vel=98); s = strings(28, bpm=120, meter=2, vel=78)
    v = q[:, :s.shape[1]] * 0.7 + f[:, :s.shape[1]] + s + 0.3 * L.timp(28, meter=2)[:, :s.shape[1]]
    put(rx(v, -4, 0), 575.56, 602.33, -17.5, a=0.3, r=0.05)
    put(notes([(0, 57, .15, 70), (.2, 62, .15, 62)], inst='pizz'), 591.0, 592.0, -26, a=0.01, r=0.3)
    put(notes([(0, 74, 3, 60)], inst='violins'), 602.33, 604.5, -24, a=0.01, r=1.5)
    put(pad(16, (74, 81, 86), 40), 603.93, 617.9, -27, a=1.0, r=2.0)
    put(gdrum(2, 0.9, 82), 604.40, 607.0, -27, a=0.005, r=1.0)
    put(L.shadow(7, vel=50), 619.5, 626.95, -27, a=1.5, r=0.02)
    q = L.gould(15, bpm=60, minor=True, seed=93); s = strings(15, bpm=60, minor=True, vel=52)
    put(q[:, :s.shape[1]] + 0.7 * s[:, :q.shape[1]], 628.5, 645.8, -21, a=1.0, r=1.5)
    put(L.shadow(10, vel=56) + 0.5 * L.organ_pedal(10, notes=(26,), vel=50), 645.8, 654.818, -24, a=1.0, r=0.02)

    # ---------------- 8. Расхождение и What-if #2 ----------------
    piece(8, 655.35, 732.5, 'биты 9–10 (до передышки 2)', 'низ «Сицарио» → марш (мажор) против Гулда (минор), ступень → тёплая нота → тень под столом → Грант → кривое зеркало',
          '120 → 60, ре: мажор Фиска против минора Гулда', 'Фиск, Гулд минор, тень, медь Гранта', 'тишина ~2 с: пустой телеграфный стол')
    put(L.organ_pedal(6, notes=(26, 38), vel=60), 655.35, 662.1, -24, a=1.5, r=0.5)
    q = L.gould(19.5, bpm=120, minor=True, seed=101, vel=88); f = L.fisk(19.5, seed=102, vel=96)
    o = L.organ_pedal(19.5, notes=(26, 38), vel=66); bt = L.beat(19.5, meter=2, toms=True)
    v = q + f[:, :q.shape[1]] + 0.6 * o[:, :q.shape[1]] + 0.5 * bt[:, :q.shape[1]]
    put(rx(v, -4, 0), 662.1, 680.416, -19, a=0.05, r=0.02)
    put(notes([(0, 62, 4, 66), (0, 54, 4, 52), (0, 57, 4, 52)], inst='violas'), 680.98, 685.5, -26, a=0.2, r=2.0)
    put(L.shadow(14, vel=52) + 0.6 * L.organ_pedal(14, notes=(26,), vel=50), 689.64, 702.1, -25, a=1.5, r=2.0)
    put(grant(88), 709.1, 713.0, -22, a=0.01, r=1.0)
    put(pad(10, (74, 81, 86), 36), 713.1, 722.2, -29, a=1.0, r=1.0)
    put(wobble(L.gould(11, bpm=120, seed=103), 0.009, 0.6), 722.2, 732.5, -24, a=0.5, r=0.6)

    # ---------------- 9. Передышка 2 → кульминация → ГЛАВНЫЙ СТОП ----------------
    piece(9, 734.9, 831.107, 'биты 10 (передышка 2 + глава IV. THE STING)', 'колыбельная (полная громкость) → четыре ступени: пульс+пиццикато, Шепард, орган и томы, медь Фиска, тремоло → обрыв телеграммой',
          '60 → 120, ре минор (Гулд) против ре мажора (Фиск)', 'Гулд минор, колыбельная корнета из марша, Фиск, Шепард, Грант', 'ГЛАВНЫЙ СТОП 13:51 — 0,84 с тишины (газ)')
    put(L.gould(22, bpm=60, minor=True, sparse=True, mel_every=2, vel=56, seed=111, room=0.75, wet=0.3), 736.5, 758.8, -22, a=2.5, r=0.6)
    put(L.beat(21, bpm=60, meter=3), 738.1, 758.8, -29, a=2.0, r=0.5)
    put(L.fisk(9, bpm=60, snare=False, tuba=False, seed=112, room=0.8, wet=0.35), 749.8, 758.0, -24, a=0.5, r=1.0)
    D = 831.107 - 758.85
    pl = L.pizz_bass(D + 1) + 0.6 * L.beat(D + 1, meter=2); put(rx(pl, -6, 0), 758.85, 831.107, -24, a=0.5, r=0.004)
    sh = shepard(68.5, semis_per_s=0.45); put(rx(sh, -8, 0), 762.85, 831.107, -28, a=3.0, r=0.004)
    put(notes([(0, 26, 1.2, 120)], inst='tuba'), 776.45, 777.9, -22, a=0.005, r=0.3)
    o = L.organ_pedal(35, notes=(26, 38), vel=70) + 0.6 * L.beat(35, meter=2, toms=True)
    put(rx(o, -4, 0), 797.1, 831.107, -24, a=1.0, r=0.004)
    f = L.fisk(32, seed=113, vel=104); put(rx(f, -8, 0), 800.58, 831.107, -21, a=1.0, r=0.004)
    put(L.gould(5, bpm=120, minor=True, seed=114), 804.21, 808.2, -26, a=0.1, r=2.0)
    tr = L.trem(19, (50, 57, 62, 69, 74), vel=70); put(rx(tr, -6, 0), 813.2, 831.107, -23, a=1.5, r=0.004)
    put(grant(100), 818.97, 824.0, -21, a=0.01, r=0.6)

    # ---------------- 10. Обвал и пустой зал ----------------
    piece(10, 831.948, 917.15, 'биты 10–11 (крах)', 'после стопа — низкая педаль, марш распадается (лента вниз) до одной трубы, эхо, долина тишины, одна нота ре, ветер, вход струнных на «paid»',
          'вне темпа → 60, ре минор', 'Фиск (распад), Гулд одна нота', 'струнные Dm на «paid» → каденция на титр V')
    put(L.organ_pedal(9, notes=(26, 38), vel=58), 831.948, 838.4, -23, a=0.3, r=3.0)
    m = varisp(L.fisk(8, seed=121), 1.0, 0.45); put(m, 852.63, 858.6, -25, a=0.3, r=1.5)
    put(L.fisk(9, bpm=60, snare=False, tuba=False, seed=122, room=0.9, wet=0.4), 859.07, 864.55, -26, a=0.2, r=2.0)
    put(lowp(L.fisk(5, bpm=60, snare=False, tuba=False, seed=123), 1500), 864.55, 867.5, -32, a=0.2, r=2.5)
    put(pad(23, (50, 57, 62), 34), 877.0, 901.68, -32, a=4.0, r=0.02)
    put(notes([(0, 50, 6, 62), (0, 62, 6, 58)]), 903.23, 909.0, -26, a=0.01, r=0.6)
    key(62); put(strings(3, bpm=60, minor=True, vel=56), 915.10, 917.5, -24, a=0.6, r=1.8)

    # ---------------- 11. Глава V: развязка ----------------
    piece(11, 917.15, 1009.854, 'биты 11–13 (глава V. THE BLOW-OFF)', 'марш-карикатура → холодная тень → Гулд в миноре → кривое зеркало #3 → марш замедляется → вальс из зала отеля → выстрел',
          '100 → 60, ре мажор / ре минор', 'Фиск (карикатура, похоронный), Гулд минор, тень, медь', 'тишина 2 с после выстрела')
    put(wobble(L.fisk(17, bpm=100, seed=131), 0.006, 1.7), 917.2, 934.13, -20, a=0.05, r=0.8)
    put(L.shadow(19, vel=50), 934.13, 953.17, -26, a=1.0, r=1.0)
    put(notes([(0, 50, 3, 70), (0, 38, 3, 70)], inst='trumpet'), 953.17, 956.5, -26, a=0.2, r=1.0)
    put(notes([(0, 38, 2, 115)], inst='contrabass'), 959.35, 961.4, -24, a=0.005, r=1.0)
    put(L.shadow(10, vel=44), 961.4, 971.33, -29, a=1.0, r=0.6)
    put(L.gould(11, bpm=60, minor=True, seed=132), 971.33, 982.0, -22, a=0.5, r=0.6)
    q = L.gould(9, bpm=120, seed=133); f = L.fisk(9, seed=134)
    put(wobble(q[:, :f.shape[1]] + f[:, :q.shape[1]], 0.008, 0.5), 982.0, 991.72, -22, a=0.4, r=0.5)
    put(varisp(L.fisk(6, seed=135), 1.0, 0.6), 991.72, 995.95, -23, a=0.1, r=0.6)
    put(L.fisk(7, bpm=60, snare=False, cornet=False, seed=136), 995.95, 1002.16, -24, a=0.3, r=0.6)
    put(lowp(L.gould(8.5, bpm=120, lh=False, seed=137) + 0.6 * strings(8.5, bpm=120, vel=44), 2200), 1002.16, 1009.854, -25, a=0.6, r=0.004)

    # ---------------- 12. Наследство и финал ----------------
    piece(12, 1011.854, T, 'бит 13 (финал)', 'похоронный марш Фиска → Гулд соло → тихая тень → марш (D) и пианино (C#m) в разных тональностях → тема Гулда одна → низкое D, морзе GOLD',
          '60, ре мажор / до-диез минор → ре', 'все три темы прощаются; Гулд закрывает', 'конец фильма: стоп после G-O-L-D')
    put(lowp(L.fisk(6.5, bpm=60, seed=141), 2500), 1014.12, 1019.74, -23, a=0.3, r=0.8)
    put(L.gould(11, bpm=60, sparse=True, seed=142), 1019.74, 1029.95, -23, a=0.3, r=1.0)
    put(L.shadow(16.5, vel=42), 1029.95, 1045.98, -27, a=1.5, r=1.0)
    put(L.gould(12, bpm=60, sparse=True, melody=False, vel=52, seed=143), 1034.0, 1045.98, -29, a=1.5, r=1.0)
    key(61); q = L.gould(9, bpm=60, minor=True, seed=144); key(62); f = L.fisk(9, bpm=60, snare=False, seed=145)
    put(q[:, :f.shape[1]] + 0.6 * f[:, :q.shape[1]], 1045.98, 1054.3, -23, a=0.5, r=0.8)
    put(L.gould(13, bpm=60, seed=146, room=0.75, wet=0.3), 1054.3, 1066.59, -22, a=0.2, r=1.5)
    put(notes([(0, 38, 6.2, 70)], inst='contrabass') + notes([(0, 38, 6.2, 60)], inst='timp'), 1066.59, T - 0.09, -25, a=0.3, r=1.2)


import argparse
ap = argparse.ArgumentParser()
ap.add_argument('--voice', default=None, help='дорожка рассказчика: весь фильм или биты 2–13; по умолчанию старые стемы')
ap.add_argument('--mix-only', action='store_true', help='не сочинять заново: взять _score_raw.npy')
ARGS = ap.parse_args()
if ARGS.mix_only and os.path.exists('_score_raw.npy'):
    PIECES = json.load(open('measure_v2.json', encoding='utf8'))['pieces']
else:
    compose()
# ---------------- стопы: музыка молчит ----------------
c2 = json.load(open(f'{L7}/film/sound/cues.json', encoding='utf8')); c1 = json.load(open(f'{L7}/scene1/sound/cues.json', encoding='utf8'))
STOPS = [(s['start'], s['end']) for s in c1['stops']] + [(s['film_start'] + OFF, s['film_end'] + OFF) for s in c2['stops']]
QUIET = [(552.99, 559.0), (732.5, 734.9), (909.62, 914.62)]        # паузы «музыки нет» из постановки
if ARGS.mix_only and os.path.exists('_score_raw.npy'): mus = np.load('_score_raw.npy')
mus = mus[:, :N]
for a0, a1 in STOPS + QUIET:
    i, j = int(a0 * SR), int(a1 * SR); k = int(0.004 * SR)
    mus[:, i - k:i] *= np.linspace(1, 0, k)[None]; mus[:, i:j] = 0
    k2 = min(int(0.02 * SR), N - j); mus[:, j:j + k2] *= np.linspace(0, 1, k2)[None]
np.save('_score_raw.npy', mus)

# ---------------- стемы ----------------
def rd(p): x, _ = sf.read(p, dtype='float32', always_2d=True); return x.T
S1 = f'{L7}/scene1/sound/stems/'; S2 = f'{L7}/film/sound/stems/'
voice = np.hstack([rd(S1 + 'voice.wav'), rd(S2 + 'narrator.flac')])
if ARGS.voice:   # новая озвучка: та же длина и начала строк; общий уровень как у старой
    nv = rd(ARGS.voice)
    if nv.shape[0] == 1: nv = np.vstack([nv[0], nv[0]])
    seg = slice(0, N) if abs(nv.shape[1] - N) < abs(nv.shape[1] - N2) else slice(N1, N)
    n = seg.stop - seg.start; nv = np.pad(nv[:2, :n], ((0, 0), (0, max(0, n - nv.shape[1]))))
    nv *= 10 ** ((lufs(voice[:, seg]) - lufs(nv)) / 20); voice[:, seg] = nv
    print('voice from', ARGS.voice, seg)
chars = np.hstack([rd(S1 + 'chars_dry.wav') + rd(S1 + 'chars_bg.wav'), rd(S2 + 'chars_dry.flac') + rd(S2 + 'chars_bg.flac')])
other = np.hstack([sum(rd(S1 + k + '.wav') for k in ('sfx', 'amb', 'clock', 'morse', 'hall', 'stop_gas')),
                   sum(rd(S2 + k + '.flac') for k in ('sfx', 'amb', 'clock', 'morse', 'stop_gas'))])
assert voice.shape[1] == N and other.shape[1] == N

# окна речи: строки рассказчика + реплики героев
lj = json.load(open(f'{L7}/voice/lines.json', encoding='utf8')); l1 = json.load(open(f'{L7}/scene1/voice/lines.json', encoding='utf8'))
LINES = [(d['line'], d['start'], d['end']) for d in c1['lines']] + [(d['line'], d['film_start'] + OFF, d['film_end'] + OFF) for d in lj['lines']]
CH = [(c['start'], c['end']) for c in c1['chars']] + [(c['film_start'] + OFF, c['film_start'] + OFF + c['end'] - c['start']) for c in c2['chars']]
WIN = sorted([(a, b) for _, a, b in LINES] + CH)
speech = voice + chars

def wl(x, a, b):
    i, j = int(a * SR), int(b * SR)
    if j - i < int(0.45 * SR): c = (i + j) // 2; i, j = c - int(0.225 * SR), c + int(0.225 * SR)
    return lufs(x[:, max(0, i):j])

# дакинг: в окне речи музыка = голос − 12 дБ (не громче, чем была); атака 100 мс, отпуск 550 мс, предупреждение 100 мс
HOP = int(0.01 * SR); NH = N // HOP + 1
def duck_curve(target_gap=12.0):
    tg = np.zeros(NH)
    for a, b in WIN:
        V = wl(speech, a, b); M = wl(mus, a, b)
        if M < -60 or V < -60: continue
        g = min(0.0, (V - target_gap) - M); g = max(g, -20.0)
        i, j = int((a - 0.10) / 0.01), int((b + 0.05) / 0.01)
        tg[max(0, i):j] = np.minimum(tg[max(0, i):j], g)
    y = np.zeros(NH); cur = 0.0; aa = np.exp(-0.01 / 0.10); rr = np.exp(-0.01 / 0.55)
    for n in range(NH):
        c = aa if tg[n] < cur else rr; cur = c * cur + (1 - c) * tg[n]; y[n] = cur
    return y
gdb = duck_curve()
gain = 10 ** (np.interp(np.arange(N), np.arange(NH) * HOP, gdb) / 20).astype(np.float32)
mus_d = mus * gain[None]

# ---------------- мастер ----------------
def limit(x, ceil_db, sr):
    pk = np.abs(x).max(0); tg = np.minimum(1, 10 ** (ceil_db / 20) / np.maximum(pk, 1e-9)); w = int(0.008 * sr)
    gg = uniform_filter1d(minimum_filter1d(tg, 2 * w + 1), w * 2 + 1); return x * np.minimum(gg, tg), np.minimum(gg, tg)
def master(pre, tgt=-14.0, ceil=-1.5):
    G = 10 ** ((tgt - lufs(pre)) / 20)
    for _ in range(5):
        out = np.zeros_like(pre); grmin = 0.0; CH_ = 60 * SR
        for i in range(0, pre.shape[1], CH_):
            seg = pre[:, i:i + CH_] * G; up = resample_poly(seg, 4, 1, axis=1).astype(np.float32); up2, gg = limit(up, ceil, SR * 4)
            out[:, i:i + seg.shape[1]] = resample_poly(up2, 1, 4, axis=1)[:, :seg.shape[1]]; grmin = min(grmin, 20 * np.log10(gg.min()))
        I = lufs(out)
        if abs(I - tgt) < 0.05: break
        G *= 10 ** ((tgt - I) / 20)
    return out, G, grmin

pre = voice + chars + other + mus_d
full, G, grmin = master(pre)
for a0, a1 in STOPS:   # в стопах — только то, что было в стемах (газ / голос), без хвостов лимитера
    i, j = int(a0 * SR), int(a1 * SR); full[:, i:j] = (voice + chars + other)[:, i:j] * G
sf.write('L007_full_mix_v2.wav', full.T, SR, subtype='PCM_24')
score = mus * G
sf.write('score_full.wav', score.T, SR, subtype='PCM_24')
pv = score[:, :240 * SR]; pv, _, _ = master(pv, -14.0, -1.5)
sf.write('_preview.wav', pv.T, SR, subtype='PCM_24')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '_preview.wav', '-codec:a', 'libmp3lame', '-b:a', '256k', 'score_preview.mp3'], check=True); os.remove('_preview.wav')

# ---------------- замеры ----------------
md = mus_d * G; vv = (voice + chars) * G
per = []
for ln, a, b in LINES:
    V = wl(vv, a, b); M = wl(md, a, b); per.append(dict(line=ln, t=round(a, 2), V=round(V, 1), M=round(M, 1), gap=round(V - M, 1)))
gaps = np.array([p['gap'] for p in per if p['M'] > -60])
# музыка в паузах (вне окон речи) против музыки в окнах
inw = np.zeros(N, bool)
for a, b in WIN: inw[int(a * SR):int(b * SR)] = True
stop_rms = []
for a0, a1 in STOPS:
    i, j = int(a0 * SR), int(a1 * SR); seg = full[:, i:j]; stop_rms.append(dict(t=round(a0, 3), dur=round(a1 - a0, 3), rms=round(20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12), 1),
                                                                                 music_peak=round(20 * np.log10(np.abs(md[:, i:j]).max() + 1e-12), 1)))
R = dict(N=N, dur=N / SR, G_db=round(20 * np.log10(G), 2), limiter_max_db=round(grmin, 2),
         lines=len(per), gap_min=float(gaps.min()), gap_median=float(np.median(gaps)), gap_p10=float(np.percentile(gaps, 10)),
         n_below9=int((gaps < 9).sum()), n_10_14=int(((gaps >= 10) & (gaps <= 14)).sum()), n_above14=int((gaps > 14).sum()),
         duck_mean_db_in_speech=round(float(np.mean(gdb[np.interp(np.arange(NH) * HOP, np.arange(N), inw).astype(bool)])), 1),
         stops=stop_rms, per_line=per, pieces=PIECES)
json.dump(R, open('measure_v2.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1, default=float)
print(json.dumps({k: v for k, v in R.items() if k not in ('per_line', 'pieces', 'stops')}, ensure_ascii=False, default=float)); print(R['stops'])
print('below9', [p for p in per if p['gap'] < 9 and p['M'] > -60][:20])

# ---------------- видео: v2, если есть, иначе v1 ----------------
OUT = f'{L7}/out/'
src = OUT + 'L007_full_v2.mp4' if os.path.exists(OUT + 'L007_full_v2.mp4') else OUT + 'L007_full_v1.mp4'
dst = src.replace('.mp4', '_score.mp4')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-i', 'L007_full_mix_v2.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', dst], check=True)
print('video', dst)
