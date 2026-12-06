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
def seg(p, a, d):
    x = load(p); L = len(x) / SR; a = a % max(.1, L - min(d, L * .5)) if a + min(d, L) > L else a   # смещение за концом файла — по кругу
    i = int(a * SR); return x[i:i + int(d * SR)].copy()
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
PIPE = A('pipe_486286')   # настоящий удар по стальной трубе: звон до секунды (было — молоток, щелчок)
def far(x, lp=1300):   # стук издалека, сквозь трубу: глухо, гулко, с повторами внутри трубы
    y = filt(x, 'low', lp); z = y.copy()
    for d, g in [(.023, .55), (.046, .4), (.069, .28), (.092, .18), (.31, .3), (.62, .15)]:
        k = int(d * SR); w = np.zeros_like(y); w[k:] = y[:-k] * g; z += w
    return z
for i in range(3): put(E['knocks'] + i * .62, far(hit(PIPE, i, .02, 1.6), 1400), -38)   # далеко, сквозь трубу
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
# =================== ЧАСТЬ 2 ===================
P2 = E['mask']; GO, LD, CS = E['go'], E['lamp_dies'], E['chem2_snap']
# 4 · уход: возня с маской, мел в ладонь, карман; дыхание через клапан — с этого момента и до конца части
put(E['mask'] + .2, fade(seg(A('plastic_cases'), 0, 1.4), .02, .3), -30)
put(E['mask_on'] - .6, fade(seg(A('clothes_rustling'), 3, 1.6), .1, .4), -32)
bed(E['mask_on'], LD, A('gasmask_breath_Nuclearoid'), 6, -37, lp=1400, fi=.8, fo=.5)
put(E['chalk_give'] + .1, fade(seg(A('chalk_writing_digitale'), .5, .5), .02, .2), -36)
put(E['pocket'] + .2, fade(seg(A('fabric_rustle'), 4, 1.0), .05, .3), -31)
# 5 · трос: шаги по щебню, ладонь скользит по тросу, капли; второй завал — за спиной
def steps(t0, t1, p, db, every=.55):
    for t in np.arange(t0, t1, every): put(t + rng.uniform(-.04, .04), fade(seg(p, rng.uniform(1, 12), .35), .01, .12), db + rng.uniform(-2, 1), pan=rng.uniform(-.15, .15))
steps(GO + .3, E['look_back'], A('boots_gravel_Nox'), -31); steps(E['rope2'] + .4, E['fall2'], A('boots_gravel_Nox'), -31)
steps(E['later1'] + 1.6, E['water_in'], A('boots_gravel_Nox'), -32)
bed(E['water_in'], LD + 1, A('walking_water_rosenberg3'), 2, -29, fi=.3, fo=.6)
f2 = E['fall2']; put(f2 - .25, fade(seg(A('earthquake_cracking'), 1, 1.0), .02, .3), -22)
put(f2, hit(A('rockfall_AlanCat'), 0, .03, 3.5), -13); put(f2 + .5, hit(A('rockfall2_AlanCat'), 0, .03, 2.8), -17, pan=.2)
put(f2 + .3, filt(fade(seg(A('rockfall_AlanCat'), 0, 3.0), .3, 1.2), 'low', 180), -20)
put(f2 + 1.5, fade(seg(A('sandfall'), 0, 5.0), .4, 2), -31)
for k, t in enumerate(np.sort(rng.uniform(f2 + 2, f2 + 9, 5))): put(t, fade(seg(A('stones_debris'), rng.uniform(0, 20), 2.0), .05, .6), -33 - k, pan=rng.uniform(-.6, .6))
put(f2 + 2.0, fade(seg(A('coughing'), 1.0, 2.2), .02, .4), -29)   # пыль в горле, хоть и маска
# мигание лампы: сухие щелчки контакта, потом тишина
for k, t in enumerate(np.arange(E['flicker'] + .2, LD, .7)): put(t + rng.uniform(0, .2), fade(seg(A('toolbox_metal'), rng.uniform(.2, 3), .06), .002, .04), -36 - k * .5, pan=.4)
put(LD - .05, fade(seg(A('toolbox_metal'), .3, .12), .002, .06), -30, pan=.4)
# 6 · темнота: только дыхание (чаще, громче), сердце, капли, вода — без музыки
bed(LD, CS + .6, A('gasmask_breath_Nuclearoid'), 20, -38, lp=900, fi=1.2, fo=.5)   # мягкое ровное дыхание, без шипения клапана
x = np.arange(int(.32 * SR)) / SR; hb = (np.sin(2 * np.pi * 52 * x) * np.exp(-x * 18))[:, None] * np.ones(2); hb = filt(hb, 'low', 120)
t = LD + 2; bpm = 96
while t < CS:
    put(t, hb, -33); put(t + .28, hb * .6, -37); bpm = 96 + 34 * min(1, (t - LD) / (E['dark_walk'] - LD)) - (26 * min(1, max(0, t - E['feel_right']) / 8)); t += 60 / bpm
for t0, t1 in [(E['turn_wrong'] + 1.7, E['feel_wrong']), (E['turn_back'] + 1.5, E['cart']), (E['cart_past'], CS - .3)]: steps(t0, t1, A('boots_water'), -33, .75)
put(E['feel_wrong'] + .2, fade(seg(A('clothes_rustling'), 6, 1.4), .05, .3), -32)
put(E['cart'] + .5, hit(A('toolbox_metal'), 2, .02, 1.0), -27, pan=-.1); put(E['cart'] + 1.3, fade(seg(A('rusty_gate'), 1, 1.2), .05, .5), -33)
bed(LD, CS, DRIP, 12, -38, fi=1, fo=.4)
# химсвет — тот же щелчок, что в хуке: хук «догнали»
put(CS - .02, hit(A('glowsticks'), 0, .03, .9), -23)
bed(CS, E['part2_end'], A('gasmask_breath_Nuclearoid'), 14, -38, lp=1400, fi=.4, fo=1.5)
steps(E['take_rope'] + .1, E['later2'], A('boots_gravel_Nox'), -32, .6); steps(E['later2'] + .6, E['diamond'], A('boots_gravel_Nox'), -32, .6)
put(E['swap'] + .3, hit(A('plastic_cases'), 0, .03, 1.0), -27);  put(E['swap'] + 4.0, hit(A('plastic_cases'), 1, .03, .8), -30)
put(E['see_mark'] + .4, fade(seg(A('fabric_rustle'), 7, 1.0), .05, .3), -33)
bed(E['chamber_light'], E['part2_end'] + 1, A('machinery_rumble'), 5, -42, lp=600, fi=2, fo=.5)   # гул вдали — там есть люди и ток
# =================== ЧАСТЬ 3 ===================
L3 = E['later3']
steps(L3 + .1, E['door'] - .2, A('boots_gravel_Nox'), -32, .55)
put(E['door'] + .25, fade(seg(A('rusty_gate'), 0, 1.6), .02, .4), -27)                    # тяжёлая дверь со скрипом
bed(E['inside'] - .3, E['part3_end'] + 1, A('machinery_rumble'), 2, -41, lp=500, fi=1.2, fo=.8)   # ровный гул камеры: тут есть ток
put(E['door_close'] + .7, hit(A('iron_gate_rattle'), 0, .02, 1.4), -22)                  # дверь встала на место — снаружи всё отрезано
put(E['mask_off'] + .1, fade(seg(A('clothes_rustling'), 2, 1.0), .05, .3), -32)
x = load(A('gasmask_breath2_JoMungus')); put(E['mask_off'] + .6, fade(filt(seg(A('gasmask_breath2_JoMungus'), 1.2, 1.6), 'low', 2500), .05, .6), -27)   # первый вдох без маски
steps(E['see_phone'] + .8, E['handset'] - .1, A('boots_gravel_Nox'), -34, .5)
put(E['handset'] - .1, hit(A('phone_pickup'), 0, .03, 1.0), -24, pan=-.3)
nl = (rng.standard_normal((int((E['line_dead'] - E['handset']) * SR), 2)) * .02); nl = filt(filt(nl, 'high', 900), 'low', 3000); put(E['handset'] + .3, fade(nl, .2, .05), -44, pan=-.4)   # шипение линии
put(E['line_dead'], hit(A('old_handset'), 0, .02, .5), -24, pan=-.3)                     # щелчок — и тишина
put(E['static'] + .2, fade(seg(A('cave_roomtone'), 3, 2.0), .05, .4), -48)
put(E['hang'] + .1, hit(A('old_handset'), 1, .03, .9), -22, pan=-.2)                     # бросил трубку
steps(E['see_gauge'] + .1, E['pipe_look'] - .6, A('boots_gravel_Nox'), -34, .5)
# клапан: скрип маховика, потом шипение воздуха в трубу — оно уходит вдаль
put(E['valve'] + .3, fade(seg(A('rusty_gate'), 2.5, 2.0), .05, .4), -27, pan=.2)
hs = rng.standard_normal((int((E['part3_end'] + 1 - E['hiss']) * SR), 2)) * .05; hs = filt(filt(hs, 'high', 2500), 'low', 9000)
env = np.minimum(1, np.arange(len(hs)) / (.3 * SR))[:, None] * np.exp(-np.arange(len(hs)) / (SR * 9))[:, None]; put(E['hiss'], hs * env, -30, pan=.25)
# три стука по трубе — рядом, звонко; ответ — издалека, сквозь трубу; четвёртый — кривой, с опозданием
for i in range(3): put(E['knock3'] + .18 + i * .55, verb(hit(PIPE, i, .02, 1.3), .2, 1.0), -18, pan=.2)
for i in range(3): put(E['answer'] + .2 + i * .62, far(hit(PIPE, i, .02, 1.6), 1300), -25)
put(E['fourth'] + .15, far(hit(PIPE, 3, .02, 1.6), 1000) * .8, -27)
# =================== ЧАСТЬ 4 ===================
D2 = E['day2']
bed(D2, E['up'], A('machinery_rumble'), 4, -42, lp=500, fi=.5, fo=.5)                    # гул камеры все дни
put(E['d2_water'] - .3, fade(seg(A('water_cave'), 2, 1.6), .1, .5), -32)                 # плеск в кувшине
for t0 in (E['d2_knock'], E['d2_knock2']):
    for i in range(3): put(t0 + .18 + i * .55, verb(hit(PIPE, i, .02, 1.3), .2, 1.0), -19, pan=.2)
for i in range(3): put(E['d2_knock'] + 1.95 + i * .55, far(hit(PIPE, i, .02, 1.4), 1300), -30)    # утром ответили сразу
for i in range(3): put(E['d2_answer'] + .1 + i * .7, far(hit(PIPE, i, .02, 1.4), 850), -36)     # вечером — слабо, медленно
for t0, d in ((E['d3_tally'] + .5, .9), (E['d4_mark'] + .3, .8), (E['d4_mark'] + 1.4, 1.6)): put(t0, fade(seg(A('chalk_writing_digitale'), 20 + t0 % 7, d), .03, .1), -28, pan=.3)   # мел — ровно на чертах и надписи
bed(E['d3_breathe'], E['day4'] - .2, A('gasmask_breath_Nuclearoid'), 30, -40, lp=700, fi=.8, fo=.5)
# бур: далёкий гул растёт → дрожь, сыплется → проходка → тишина и голос сверху
hm = filt(seg(A('machinery_rumble'), 1, E['drill_through'] + .4 - E['d4_hum']), 'low', 260); hm *= np.linspace(.15, 1, len(hm))[:, None]; put(E['d4_hum'], fade(hm, 1.5, .2), -26)
put(E['drill_shake'] + .3, fade(seg(A('rocks_crumbling'), 1, 3.5), .2, .8), -25); put(E['drill_shake'] + 1.0, fade(seg(A('sandfall'), 0, 4.0), .3, 1), -28)
put(E['drill'] + .1, fade(seg(A('earthquake_cracking'), 0, 2.6), .1, .3), -21); put(E['drill'] + .4, fade(seg(A('coal_mine_machinery'), 3, 2.2), .1, .2), -24)
put(E['drill_through'], hit(A('rockfall2_AlanCat'), 0, .02, 1.2), -19)
for k, t in enumerate(np.sort(rng.uniform(E['drill_through'], E['drill_through'] + 4, 4))): put(t, fade(seg(A('stones_debris'), rng.uniform(0, 20), 1.4), .05, .5), -33 - k)
for a, b in ((1.5, 3.0), (3.3, 4.7), (5.0, 6.9), (7.2, 8.4)): put(E['note'] + a, fade(seg(A('pencil_337091'), (a * 1.3) % 4.5, b - a), .03, .08), -29)   # карандаш по бумаге — ровно на строках записки
put(E['tug'] + .1, fade(seg(A('fabric_rustle'), 12, 1.0), .05, .3), -31)
for i in range(3): put(E['tug'] + .45 + i * .3, filt(hit(A('pipe_399247'), 0, .01, .9), 'high', 300), -21, pan=-.15)   # три удара по буровой штанге: «тяните»
put(E['tug'] + 1.0, fade(seg(A('coal_mine_machinery'), 8, 2.4), .3, .8), -30)   # наверху включили лебёдку — штанга пошла вверх
# 12 · наверх: клеть идёт вверх, решётка, на станции — вентилятор снова гонит воздух
put(E['up'] + .3, fade(seg(A('mine_cage_over'), 2, E['up_see'] - E['up']), .4, .4), -27)
put(E['up_see'] - .3, hit(A('iron_gate_rattle'), 0, .02, 1.6), -24)
bed(E['up_see'], E['months'], FAN, 10, -31, fi=1.0, fo=.6); bed(E['up_see'], E['months'], MACH, 6, -38, fo=.6)
put(E['tag'] + .5, fade(seg(A('toolbox_metal'), 1.1, .25), .005, .1), -30, pan=.4)
put(E['hug'] + .4, fade(seg(A('clothes_rustling'), 9, 1.6), .05, .4), -29)
# 13 · рифма
put(E['months'] + .5, fade(seg(A('mine_cage_over'), 6, E['walk_kid'] - E['months'] - .5), .5, .4), -29)
put(E['walk_kid'] - .6, hit(A('iron_gate_rattle'), 1, .02, 1.4), -26)
bed(E['walk_kid'], E['final_black'], FAN, 20, -32, fi=.4, fo=.3); bed(E['walk_kid'], E['final_black'], DRIP, 3, -40, fo=.3)
steps(E['walk_kid'], E['cone_touch'], A('boots_gravel_Nox'), -31, .55)
put(E['cone_touch'] + .1, fade(seg(A('fabric_rustle'), 18, .8), .05, .3), -33)
for i in range(3): put(E['final_knocks'] + .4 + i * .62, far(hit(PIPE, i, .02, 1.6), 1400), -33)   # те же три стука, что в хуке
# ---------- музыка ----------
mu, _ = sf.read('audio/music.wav', always_2d=True); n = min(len(mu), N); mix[:n] += mu[:n] * 10 ** ((-26 - rms_db(mu[int(12 * SR):int(40 * SR)])) / 20)
# ---------- голоса: свой уровень у каждой реплики по эмоциональной шкале; музыка и фон уступают голосу ----------
# база −17 дБ; шёпот −23; крик −9 (крик перекрывает обвал); паника/резко −13; тихая боль/сдача −19 (замечание Рауана 2026-12-05: голоса тихие, эмоции не слышны)
LV = {37: -21, 57: -19, 58: -18, 59: -21, 60: -15, 61: -12, 32: -20, 33: -14, 34: -20, 35: -13, 36: -17, 50: -18, 51: -19, 52: -15, 53: -18, 54: -17, 55: -19, 56: -18, 31: -22, 26: -18, 29: -18, 30: -16, 9: -23, 11: -23, 10: -20, 13: -9, 14: -12, 16: -13, 17: -14, 5: -16, 15: -19, 18: -20, 19: -19, 24: -21, 22: -19}
vox = np.zeros_like(mix)
for k, l in LN.items():
    n = int(k[1:]); v = load(f'voice/l{n:03d}.mp3'); tgt = LV.get(n, -17)
    if 50 <= n <= 56: v = filt(filt(v, 'low', 2300), 'high', 160) * 1.0   # сам с собой — глухо, через мундштук
    if l['who'] == 'RESCUE': v = verb(filt(np.concatenate([v, np.zeros((SR, 2))]), 'low', 3200), .6, 2.2)   # голос сверху, по скважине
    if l['who'] == 'TOPSIDE': v = np.tanh(filt(filt(v, 'high', 380), 'low', 3100) * 3) / 3   # голос сверху — по телефонной линии
    if k[0] == 'm': v = verb(filt(np.concatenate([v, np.zeros((SR, 2))]), 'band' if False else 'low', 2600), .55, 1.8); tgt = -23   # память: дальше, гулко
    g = 10 ** ((tgt - rms_db(v)) / 20)
    if l['who'] != 'YOU': v = verb(np.concatenate([v, np.zeros((SR // 2, 2))]), .14)   # собеседник в выработке; свой голос — сухой, близко
    v = v * g * (np.array([np.sqrt(1 + .12), np.sqrt(1 - .12)]) if l['who'] == 'HANK' else np.array([np.sqrt(1 - .15), np.sqrt(1 + .15)]) if l['who'] == 'DEV' else 1)
    i = int(l['t'] * SR); m = min(len(v), N - i); vox[i:i + m] += v[:m]
def mavg(x, k): c = np.cumsum(np.concatenate([np.zeros(k // 2 + 1), x, np.zeros(k)])); return (c[k:k + len(x)] - c[:len(x)]) / k   # быстрое скользящее среднее
env = mavg(np.abs(vox).max(1), int(.03 * SR)); act = (env > 10 ** (-40 / 20)).astype(float)
k = int(.45 * SR); act = mavg(act, k).clip(0, 1) ** .5   # атака ~.1 с, отпускание ~.45 с
duck = 10 ** (-7 * act / 20); clp = (np.arange(N) / SR > E['crack'] - .1) & (np.arange(N) / SR < E['black']); duck[clp] = 10 ** (-3 * act[clp] / 20)   # в обвале — уступает меньше: крик сквозь грохот
mix = mix * duck[:, None] + vox
sf.write('audio/part1_raw.wav', mix, SR); print('ok')
