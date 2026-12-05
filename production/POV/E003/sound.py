# Звук E003 (часть 1): фон шахты, эффекты, музыка по правилам «1917» + голоса -> out/part1_mix.wav
# Правила: низ = угроза; тишина перед событием; самое громкое — обвал, потом 3 с полной тишины; после обвала вентилятор молчит (воздух встал) — смысл слышен.
import json, numpy as np, subprocess, wave
SR = 48000; T = json.load(open('timeline.json', encoding='utf-8')); E, LN, DUR = T['ev'], T['lines'], T['dur']
N = int((DUR + 1) * SR); mix = np.zeros((N, 2)); rng = np.random.default_rng(7)
ls = lambda n: LN[f'l{n:03d}']['t']; le = lambda n: LN[f'l{n:03d}']['t'] + LN[f'l{n:03d}']['dur']
def idx(t): return int(max(0, t) * SR)
def env(n, a, r): e = np.ones(n); a = min(int(a * SR), n); r = min(int(r * SR), n); e[:a] = np.linspace(0, 1, a) if a else 1; e[n - r:] *= np.linspace(1, 0, r) if r else 1; return e
def lp(x, fc):  # однополюсный ФНЧ
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.
    import scipy.signal as ss; return ss.lfilter([1 - a], [1, -a], x)
def bp(x, lo, hi): import scipy.signal as ss; b, a = ss.butter(2, [lo, hi], btype='band', fs=SR); return ss.lfilter(b, a, x)
def put(t, sig, g=1., pan=0.):
    i = idx(t); sig = np.asarray(sig); n = min(len(sig), N - i)
    if n <= 0: return
    l, r = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2); mix[i:i + n, 0] += sig[:n] * g * l * 1.41; mix[i:i + n, 1] += sig[:n] * g * r * 1.41
def noise(d): return rng.standard_normal(int(d * SR))
def tt(d): return np.arange(int(d * SR)) / SR
def verb(x, d=1.6, mix_=.35):  # простая реверберация шахты: гребёнка задержек
    y = x.copy()
    for dl, g in [(.043, .5), (.071, .42), (.113, .35), (.167, .28), (.241, .22), (.33, .16)]:
        k = int(dl * SR); z = np.zeros_like(x); z[k:] = x[:-k] * g; y += lp(z, 2500) 
    return x * (1 - mix_) + y * mix_
# ---------- хук: дыхание через клапан, вода, щелчок химсвета, три далёких стука ----------
h1 = E['title']
for k in np.arange(0.2, h1 - .3, 2.1):   # вдох-выдох через мундштук
    d = 1.6; put(k, bp(noise(d), 300, 1800) * env(int(d * SR), .5, .9) * .05)
put(0, lp(noise(h1), 300) * (1 + .5 * np.sin(2 * np.pi * .7 * tt(h1))) * .05)           # вода у пояса
cs = E['chem_snap']; put(cs, bp(noise(.04), 1500, 6000) * env(int(.04 * SR), 0, .03) * .5); put(cs + .05, bp(noise(.6), 2000, 7000) * env(int(.6 * SR), .01, .5) * .05)
def knock(t, g=1., far=1.):
    d = .5; x = tt(d); s = (np.sin(2 * np.pi * 180 * x) * .6 + np.sin(2 * np.pi * 410 * x) * .3 + np.sin(2 * np.pi * 930 * x) * .15) * np.exp(-x * 14)
    s += bp(noise(d), 200, 1500) * np.exp(-x * 60) * .5; s = lp(s, 1800 if far else 5000); put(t, verb(np.concatenate([s, np.zeros(SR)]), mix_=.6 if far else .25), g)
for i in range(3): knock(E['knocks'] + i * .6, .35)
put(E['title'], np.sin(2 * np.pi * 36 * tt(3.6)) * env(int(3.6 * SR), .4, 2.5) * .12)        # титр: тихий низ, без удара
# ---------- смена: вентилятор, гул, капли, шаги, клеть, труба, мел ----------
s0, s1 = E['cage'], E['fall']; d = s1 - s0 + .05
fan = lp(noise(d), 180) * .5 + np.sin(2 * np.pi * 50 * tt(d)) * .04 + np.sin(2 * np.pi * 100 * tt(d)) * .015
put(s0, fan * env(len(fan), .6, .02) * .45)
put(s0, bp(noise(d), 600, 2500) * .012)                                                    # воздух в трубе
for k in rng.uniform(s0, s1, 22): x = tt(.25); put(k, np.sin(2 * np.pi * rng.uniform(900, 1700) * x) * np.exp(-x * 30) * .05, pan=rng.uniform(-.8, .8))   # капли
co = E['cage_open']; x = tt(1.6); put(co - .6, (bp(noise(1.6), 400, 3000) * (np.abs(np.sin(x * 37)) ** 4) * .25 + np.sin(2 * np.pi * 220 * x) * np.exp(-x * 3) * .05) * env(len(x), .05, .3))   # решётка клети вверх
put(co + 1.0, verb(np.sin(2 * np.pi * 140 * tt(.8)) * np.exp(-tt(.8) * 6) * .25))           # стоп решётки
def steps(a, b, rate=1.8, g=.12):
    for k in np.arange(a, b, 1 / rate): x = tt(.18); put(k + rng.uniform(-.03, .03), bp(noise(.18), 150, 2200) * np.exp(-x * 30) * g, pan=rng.uniform(-.2, .2))
steps(E['cage_open'] + 1.8, E['walk2'] + .4); steps(le(7) - .6, E['chalk'] - .8)
steps(E['cage_open'] + .4, E['walk2'] - 2.5, 1.9, .06)                                     # шаги Хэнка и Дев впереди
p = E['pipe']; x = tt(1.5); put(p, verb((np.sin(2 * np.pi * 95 * x) * .7 + np.sin(2 * np.pi * 263 * x) * .25 + np.sin(2 * np.pi * 611 * x) * .1) * np.exp(-x * 3.5) * .35), pan=.4)
for k in np.arange(E['chalk'] + .4, le(8) - .1, .35): put(k, bp(noise(.28), 2500, 8000) * env(int(.28 * SR), .05, .1) * .05, pan=.5)
# музыка смены: тёплая тихая педаль (ре мажор), уходит за 4 с до «Hear that?» — тишина перед событием
m0, m1 = E['cage'] + 2, E['dust'] - 1; d = m1 - m0; x = tt(d)
pad = sum(np.sin(2 * np.pi * f * x + np.sin(2 * np.pi * .13 * x) * .3) * g for f, g in [(73.4, .5), (110, .35), (146.8, .3), (185, .18), (220, .12)])
put(m0, lp(pad, 900) * env(len(x), 4, 4) * .06)
# ---------- крыша говорит: скрипы, сыпется порода, низ растёт ----------
a, b = E['dust'], E['crack']
for k in np.sort(rng.uniform(a, b, 14)): dd = rng.uniform(.6, 1.4); x = tt(dd); put(k, lp(noise(dd), 120) * np.sin(np.pi * x / dd) * .25 * (.5 + (k - a) / (b - a)), pan=rng.uniform(-.5, .5))   # стон кровли
for k in np.sort(rng.uniform(a, b, 40)): x = tt(.05); put(k, bp(noise(.05), 2000, 7000) * np.exp(-x * 90) * .06 * (.3 + (k - a) / (b - a)), pan=rng.uniform(-.6, .6))   # песок
x = tt(b - a); put(a, np.sin(2 * np.pi * 31 * x) * (x / x[-1]) ** 2 * .25)                 # низ = угроза
# ---------- обвал: треск, грохот, обрыв в полную тишину ----------
c = E['crack']; x = tt(.3); put(c, bp(noise(.3), 800, 6000) * np.exp(-x * 25) * .7)
f0, bl = E['fall'] - .4, E['black']; dd = bl - f0 + .25; x = tt(dd)
roar = lp(noise(dd), 220) * 1.4 + lp(noise(dd), 900) * .5 + np.sin(2 * np.pi * 28 * x) * .5
for k in rng.uniform(0, dd, 60): i = int(k * SR); y = tt(.12); roar[i:i + len(y)] += (bp(noise(.12), 300, 3000) * np.exp(-y * 40))[:len(roar) - i] * .8
put(f0, roar * env(len(x), .08, .02) * .55)
# ---------- после: звон в ушах, вентилятор молчит, пыль, капли, дыхание ----------
r = E['ring']; x = tt(7); put(r, np.sin(2 * np.pi * 3900 * x) * np.exp(-x * .5) * .025)
put(r, lp(noise(DUR - r), 90) * .05)                                                        # глухая тишина подземья (без вентилятора)
for k in rng.uniform(r, DUR, 26): x = tt(.25); put(k, np.sin(2 * np.pi * rng.uniform(800, 1500) * x) * np.exp(-x * 30) * .035, pan=rng.uniform(-.8, .8))
for k in np.sort(rng.uniform(r, r + 20, 30)): x = tt(.05); put(k, bp(noise(.05), 2000, 7000) * np.exp(-x * 90) * .03, pan=rng.uniform(-.6, .6))   # оседает порода
for k in np.arange(r + 2, DUR, 1.9): x = tt(1.2); put(k, bp(noise(1.2), 200, 900) * np.sin(np.pi * x / 1.2) ** 2 * .02, pan=.4)   # тяжёлое дыхание Дев
# музыка после: низкая педаль-угроза с «Air's not moving», к выбору — пульс как сердце
q0 = E['look_up']; d = DUR - q0; x = tt(d)
drone = (np.sin(2 * np.pi * 41.2 * x) * .6 + np.sin(2 * np.pi * 61.7 * x) * .3 + np.sin(2 * np.pi * 82.4 * x + np.sin(x * .7)) * .15)
put(q0, drone * env(len(x), 5, 2) * .09)
for k in np.arange(E['choice1'], E['choice1_end'] + 6, .82): y = tt(.35); put(k, np.sin(2 * np.pi * 52 * y) * np.exp(-y * 12) * .22); put(k + .22, np.sin(2 * np.pi * 52 * y) * np.exp(-y * 14) * .12)
# ---------- голоса ----------
for k, l in LN.items():
    out = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'voice/{k}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    v = np.frombuffer(out, np.float32).astype(float); who = l['who']
    if who == 'YOU': put(l['t'], v, .95)
    else: put(l['t'], verb(np.concatenate([v, np.zeros(SR // 2)]), mix_=.18), .9, pan=-.15 if who == 'HANK' else .2)
# черно: полная тишина 3 с
mix[idx(E['black']):idx(E['ring'])] *= 0
pk = np.max(np.abs(mix)); mix *= .89 / pk if pk > .89 else 1
w = wave.open('out/part1_mix.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('ok', round(DUR, 1), 'с, пик', round(pk, 2))
