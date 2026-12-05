# E003 часть 1 — звук из настоящих записей (CC0, audio/assets/manifest.json) + музыка (audio/music.wav, живые инструменты) + голоса.
# Правила «1917»: каждый звук от причины в кадре; тишина перед событием; обвал — самое громкое, затем «звук тишины» (глухой тон пещеры, не ноль);
# после обвала вентилятор молчит — воздух встал; синтез только там, где записи нет (звон в ушах — синус).
import json, subprocess, glob, numpy as np, soundfile as sf, scipy.signal as ss
SR = 48000; T = json.load(open('timeline.json', encoding='utf-8')); E, LN, DUR = T['ev'], T['lines'], T['dur']
N = int((DUR + 1) * SR); mix = np.zeros((N, 2)); rng = np.random.default_rng(11)
ls = lambda n: LN[f'l{n:03d}']['t']; le = lambda n: LN[f'l{n:03d}']['t'] + LN[f'l{n:03d}']['dur']
A = lambda pat: glob.glob(f'audio/assets/*/{pat}*')[0]
_c = {}
def load(p):
    if p not in _c: out = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout; _c[p] = np.frombuffer(out, np.float32).reshape(-1, 2).astype(float)
    return _c[p]
def seg(p, a, d): x = load(p); i = int(a * SR); return x[i:i + int(d * SR)].copy()
def fade(x, a=.05, r=.1): n = len(x); a, r = min(int(a * SR), n // 2), min(int(r * SR), n // 2); x[:a] *= np.linspace(0, 1, a)[:, None]; x[n - r:] *= np.linspace(1, 0, r)[:, None]; return x
def rms_db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
def filt(x, kind, f): b, a = ss.butter(2, f, btype=kind, fs=SR); return ss.lfilter(b, a, x, axis=0)
def put(t, x, db=None, gain=1., pan=0.):
    if db is not None: gain *= 10 ** ((db - rms_db(x)) / 20)
    i = int(max(0, t) * SR); n = min(len(x), N - i)
    if n <= 0: return
    y = x[:n] * gain
    if pan: y = y * np.array([np.sqrt(1 - pan) , np.sqrt(1 + pan)]) / np.sqrt(1)
    mix[i:i + n] += y
def peaks(p, k=8, mind=.25):  # самые громкие удары файла: секунды
    x = np.abs(load(p)).max(1); e = np.convolve(x, np.ones(480) / 480, 'same'); pk, _ = ss.find_peaks(e, distance=int(mind * SR)); pk = pk[np.argsort(e[pk])[::-1][:k]]; return sorted(pk / SR)
def hit(p, n=0, pre=.04, d=.8): pk = peaks(p)[n] if isinstance(n, int) else n; return fade(seg(p, max(0, pk - pre), d), .005, .15)
def verb(x, wet=.35, size=1.):  # отражения выработки
    y = x.copy()
    for dl, g in [(.051, .5), (.083, .42), (.127, .34), (.191, .26), (.283, .2), (.41, .13)]:
        k = int(dl * size * SR); z = np.zeros_like(x); z[k:] = x[:-k] * g; y += filt(z, 'low', 3000)
    return x * (1 - wet) + y * wet
def bed(t0, t1, p, a, db, lp=None, fi=1.5, fo=1.5):
    d = t1 - t0; x = seg(p, a, d)
    while len(x) < int(d * SR): x = np.concatenate([x, seg(p, a, d)])
    x = x[:int(d * SR)]; x = filt(x, 'low', lp) if lp else x; put(t0, fade(x, fi, fo), db)
FAN, DRIP, DRIP2, CAVE, MACH = A('mining_ventilator'), A('cave_drips'), A('cave_droplets'), A('cave_roomtone'), A('coal_mine_machinery')
# ---------- 0 · хук: дыхание в маске, вода у пояса, щелчок химсвета, три далёких стука ----------
h1 = E['title']
bed(0, h1, A('gasmask_breath_Nuclearoid'), 2, -30, fi=.6, fo=.8)
bed(0, h1, A('wading_shallow'), 3, -36, lp=1800, fi=.8, fo=.6)
bed(0, h1 + 1, CAVE, 10, -46, fo=1.2)
put(E['chem_snap'] - .02, hit(A('glowsticks'), 0, .03, .9), -24)
PIPE = A('pipe_hammer')
for i in range(3): put(E['knocks'] + i * .62, verb(filt(hit(PIPE, i, .02, 1.2), 'low', 1400), .7, 1.6), -38)   # далеко, сквозь трубу
# ---------- 1 · смена: вентилятор, капли, дальняя техника, клеть, шаги, труба, мел ----------
s0, s1 = E['cage'], E['fall']
bed(s0, s1 + .05, FAN, 20, -27, fi=1.2, fo=.02)
bed(s0, s1 + .05, MACH, 30, -40, lp=900, fo=.02)
bed(s0, s1, DRIP, 5, -38)
CAGE = A('mine_cage'); cg = peaks(CAGE, 12, .5)
put(E['cage_open'] - .7, verb(fade(seg(CAGE, max(0, cg[0] - .6), 2.6), .05, .4), .25), -22)      # решётка клети вверх
put(E['cage_open'] + 1.0, verb(hit(A('iron_gate_rattle'), 0, .02, 1.2), .3), -26)               # стоп решётки
GRAV = A('mountain_boots_gravel')
def steps(a, b, db=-27, off=3): bed(a, b, GRAV, off, db, fi=.15, fo=.25)
steps(E['cage_open'] + 1.8, E['walk2'] + .4); steps(le(7) - .6, E['chalk'] - .8, -27, 14)
bed(E['cage_open'] + .4, E['walk2'] - 2.5, A('boots_gravel_Nox'), 1, -34, lp=2500)              # шаги Хэнка и Дев впереди
put(E['pipe'], verb(filt(hit(PIPE, 3, .02, 1.4), 'low', 2200), .35), -22, pan=.3)                # ладонь по трубе — гул металла
bed(E['chalk'] + .4, le(8) - .1, A('chalk_writing_digitale'), 6, -31, fi=.05, fo=.1)
for t in (ls(1) - .2, ls(6) - .3, E['pipe'] - .3, E['chalk'] - .4): put(t, fade(seg(A('fabric_rustle'), rng.uniform(2, 30), .8), .05, .3), -36)   # одежда на жестах
# ---------- 2 · крыша говорит: скрип крепи, треск, сыплется песок ----------
a, b = E['dust'], E['crack']
put(a + .3, verb(fade(seg(A('wood_creak'), 0, 5.5), .3, 1), .3), -30)
put(a + 4.0, verb(fade(seg(A('earthquake_cracking'), 1, 2.5), .2, .8), .3), -32)
for k, t in enumerate(np.linspace(a + 1, b - .2, 5)): put(t, fade(seg(A('sandfall'), .3, 3.5), .1, .6), -40 + k * 2.5, pan=rng.uniform(-.6, .6))
# ---------- обвал: треск -> лавина породы -> обрыв ----------
c, bl = E['crack'], E['black']
put(c - .05, hit(A('earthquake_cracking'), 0, .05, 1.5), -16)
d = bl - (c + .6) + .02
for p, off, db, pn in [(A('rockfall_AlanCat'), 0, -10, -.2), (A('rockfall2'), 0, -12, .25), (A('rocks_crumbling_cave'), 2, -14, 0)]:
    pk = peaks(p, 1)[0]; x = seg(p, max(0, pk - .6), d); put(c + .6, fade(x, .08, .015), db, pan=pn)
put(c + .6, fade(filt(seg(A('rockfall_AlanCat'), max(0, peaks(A('rockfall_AlanCat'), 1)[0] - .6), d), 'low', 120), .2, .015), -12)   # низ, грудью
# ---------- «звук тишины»: в темноте — глухой тон пещеры, почти ничего ----------
bed(bl, E['ring'] + .5, CAVE, 40, -58, lp=300, fi=.4, fo=.3)
# ---------- 3 · после: звон в ушах, глухо → тише вентилятора нет, пыль оседает, капли, кашель, телефон, коробки ----------
r = E['ring']; x = np.arange(int(7 * SR)) / SR; tin = (np.sin(2 * np.pi * 3900 * x) * np.exp(-x * .45))[:, None] * np.ones(2); put(r, tin, -40)
mu = seg(CAVE, 5, DUR - r); mu = np.concatenate([filt(mu[:int(6 * SR)], 'low', 350), mu[int(6 * SR):]])   # первые секунды глухо, как после взрыва
put(r, fade(mu, 1.5, 1), -42)
bed(r + 2, DUR, DRIP2, 3, -40)
for k, t in enumerate(np.sort(rng.uniform(r + .5, r + 18, 6))): put(t, fade(seg(A('stones_debris'), rng.uniform(0, 20), 2.5), .05, .8), -34 - k * 1.5, pan=rng.uniform(-.7, .7))
put(E['crawl'] + .3, fade(seg(A('coughing'), .2, 3.2), .02, .4), -27, pan=.15)
put(E['crawl'], fade(seg(A('fabric_rustle'), 10, 2.0), .1, .4), -32)
put(E['see_dev'] + .2, fade(seg(A('boots_gravel_Nox'), 2, 1.2), .05, .3), -32)
HS = A('old_handset'); put(E['phone'] - .1, hit(HS, 0, .05, 1.2), -24, pan=-.3); put(le(18) + .1, hit(HS, 1, .05, 1.0), -26, pan=-.3)
put(E['give'] - .2, hit(A('plastic_cases'), 0, .03, 1.0), -27); put(E['give'] + .5, hit(A('plastic_cases'), 1, .03, .8), -29)
# ---------- музыка ----------
mu, _ = sf.read('audio/music.wav', always_2d=True); n = min(len(mu), N); mix[:n] += mu[:n] * 10 ** ((-26 - rms_db(mu[int(12 * SR):int(40 * SR)])) / 20)
# ---------- голоса: свой уровень у каждой реплики по эмоциональной шкале; музыка и фон уступают голосу ----------
# база −17 дБ; шёпот −23; крик −9 (крик перекрывает обвал); паника/резко −13; тихая боль/сдача −19 (замечание Рауана 2026-12-05: голоса тихие, эмоции не слышны)
LV = {9: -23, 11: -23, 10: -20, 13: -9, 14: -12, 16: -13, 17: -14, 5: -16, 15: -19, 18: -20, 19: -19, 24: -21, 22: -19}
vox = np.zeros_like(mix)
for k, l in LN.items():
    n = int(k[1:]); v = load(f'voice/{k}.mp3'); tgt = LV.get(n, -17)
    g = 10 ** ((tgt - rms_db(v)) / 20)
    if l['who'] != 'YOU': v = verb(np.concatenate([v, np.zeros((SR // 2, 2))]), .14)   # собеседник в выработке; свой голос — сухой, близко
    v = v * g * (np.array([np.sqrt(1 + .12), np.sqrt(1 - .12)]) if l['who'] == 'HANK' else np.array([np.sqrt(1 - .15), np.sqrt(1 + .15)]) if l['who'] == 'DEV' else 1)
    i = int(l['t'] * SR); m = min(len(v), N - i); vox[i:i + m] += v[:m]
env = np.convolve(np.abs(vox).max(1), np.ones(int(.03 * SR)) / int(.03 * SR), 'same'); act = (env > 10 ** (-40 / 20)).astype(float)
k = int(.45 * SR); act = np.convolve(act, np.ones(k) / k, 'same').clip(0, 1) ** .5   # атака ~.1 с, отпускание ~.45 с
duck = 10 ** (-7 * act / 20); clp = (np.arange(N) / SR > E['crack'] - .1) & (np.arange(N) / SR < E['black']); duck[clp] = 10 ** (-3 * act[clp] / 20)   # в обвале — уступает меньше: крик сквозь грохот
mix = mix * duck[:, None] + vox
sf.write('audio/part1_raw.wav', mix, SR); print('ok')
