# T001 — своя фоновая музыка: живые сэмплированные инструменты (GeneralUser GS через FluidSynth), как E003/L006.
# Светло, дружелюбно, «любопытно»: пиццикато, маримба, мягкое фортепиано, глокеншпиль, лёгкая перкуссия; до мажор, 104 bpm.
# Пики: вопрос «So how does it know?» (стоп грува, подвешенный аккорд + глок вверх), разгадка «It just counts» (сброс, подъём пэда),
# финал «out they come golden» (каденция до мажор), затухание 3:55 -> 3:56.
import os, subprocess, tempfile, json, sys
import numpy as np, soundfile as sf, mido
from pedalboard import Pedalboard, Reverb, HighpassFilter, Compressor
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "model", "tools"))
from anchor import at
SR = 48000; DUR = 236.25
FS = 'C:/dev/tools/samples/fluidsynth/fluidsynth-v2.6.3-win10-x64-cpp11/bin/fluidsynth.exe'
SF2 = 'C:/dev/tools/samples/generaluser/GeneralUser-GS.sf2'
PROG = {'pizz': 45, 'marimba': 12, 'piano': 0, 'glock': 9, 'pad': 49, 'bass': 32}
PAN = {'pizz': 50, 'marimba': 76, 'piano': 58, 'glock': 84, 'pad': 64, 'bass': 64}
BPM = 104; B = 60 / BPM
rng = np.random.default_rng(7); ev = []; chans = {}
def ch(i):
    if i == 'drums': return 9
    if i not in chans: chans[i] = [c for c in range(16) if c != 9 and c not in chans.values()][0]
    return chans[i]
def note(i, t, m, d, v, hum=.008):
    c = ch(i); t = max(0, t + rng.normal(0, hum)); v = int(np.clip(v * (1 + rng.normal(0, .07)), 5, 127))
    ev.append((t, 'on', c, m, v)); ev.append((t + d, 'off', c, m, 0))
def cc(i, t, ctl, val): ev.append((t, 'cc', ch(i), ctl, int(val)))
def swell(i, t0, t1, a, b, steps=24):
    for k in range(steps + 1): cc(i, t0 + (t1 - t0) * k / steps, 11, a + (b - a) * k / steps)

# аккорды: корень (midi) и ступени
CH = {'C': (48, [0, 4, 7]), 'Am': (45, [0, 3, 7]), 'F': (41, [0, 4, 7]), 'G': (43, [0, 4, 7]), 'Em': (40, [0, 3, 7]),
      'Dm': (38, [0, 3, 7])}
PROGS = {'A': ['C', 'Am', 'F', 'G'], 'B': ['F', 'G', 'C', 'Am'], 'C': ['Am', 'F', 'C', 'G'], 'D': ['C', 'Em', 'F', 'G']}
# тема (бит, midi, длит. в битах) на C-Am-F-G, 4 такта
THEME = [(0, 72, 1), (1, 76, .5), (1.5, 79, .5), (2, 81, 1), (3, 79, 1), (4, 76, 1.5), (5.5, 72, .5), (6, 74, 1), (7, 76, 1),
         (8, 77, 1), (9, 81, .5), (9.5, 79, .5), (10, 77, 1), (11, 76, 1), (12, 74, 1.5), (13.5, 76, .5), (14, 79, 1.5)]
THEME_B = [(0, 77, 1.5), (1.5, 76, .5), (2, 74, 1), (3, 72, 1), (4, 74, 1), (5, 76, 1), (6, 79, 2),
           (8, 76, 1), (9, 72, .5), (9.5, 74, .5), (10, 76, 1), (11, 79, 1), (12, 81, 1.5), (13.5, 79, .5), (14, 76, 2)]

def groove(t0, t1, prog, tex, vel=1.0):
    """Грув с собственной сеткой от t0. tex: set из 'arp','bass','pizz','shaker','stick','piano','theme','theme_b','glock'."""
    bar = 4 * B; nbar = int(np.floor((t1 - t0) / bar + 1e-6)); P = PROGS[prog]
    for k in range(nbar + 1):
        tb = t0 + k * bar
        if tb >= t1 - .05: break
        root, iv = CH[P[k % 4]]
        tones = [root + 12 + x for x in iv] + [root + 24 + iv[0]]
        lim = lambda t: t < t1 - .02
        if 'bass' in tex:
            for bt, m in ((0, root), (2, root + 7)):
                if lim(tb + bt * B): note('pizz', tb + bt * B, m, B * .9, 62 * vel)
        if 'arp' in tex:   # маримба восьмыми, с паузами
            pat = [0, 2, 1, 3, 2, 1, 3, 2] if k % 2 == 0 else [0, 1, 2, 3, 1, 2, None, 3]
            for j, idx in enumerate(pat):
                if idx is None: continue
                t = tb + j * B / 2
                if lim(t): note('marimba', t, tones[idx] + 12, B * .45, (50 if j % 2 == 0 else 40) * vel)
        if 'pizz' in tex:  # высокое пиццикато на 2-й и 4-й + «и»
            for bt in (1, 2.5, 3):
                if lim(tb + bt * B): note('pizz', tb + bt * B, tones[(int(bt * 2) + k) % 3] + 12, B * .4, 44 * vel)
        if 'piano' in tex:
            for bt in (0, 2):
                if lim(tb + bt * B):
                    for m in tones[:3]: note('piano', tb + bt * B + .01, m + 12, B * 1.6, 30 * vel)
        if 'shaker' in tex:
            for j in range(8):
                t = tb + j * B / 2
                if lim(t): note('drums', t, 70, .1, (34 if j % 2 else 24) * vel, hum=.004)
        if 'stick' in tex:
            for bt in (1, 3):
                if lim(tb + bt * B): note('drums', tb + bt * B, 37, .1, 30 * vel, hum=.004)
        if 'kick' in tex:
            for bt in (0, 2.5):
                if lim(tb + bt * B): note('drums', tb + bt * B, 36, .1, 34 * vel, hum=.003)
        if 'glock' in tex and k % 4 == 3 and lim(tb + 3 * B):
            note('glock', tb + 3 * B, tones[2] + 24, B, 38 * vel)
    for key, th, inst, v in (('theme', THEME, 'marimba', 58), ('theme_b', THEME_B, 'piano', 44), ('theme_g', THEME, 'glock', 40),
                             ('theme_p', THEME, 'pizz', 56)):
        if key in tex:
            phrase = 16 * B; n = int((t1 - t0) // phrase)
            for p in range(n):
                if p % 2 == 1 and 'theme_all' not in tex: continue   # тема через фразу — воздух
                for bt, m, d in th:
                    t = t0 + p * phrase + bt * B
                    if t < t1 - .05: note(inst, t, m + (12 if inst == 'glock' else 0), d * B * .92, v * vel)

A_ = lambda p, n=1: at(p, n)[0]
t_how, t_inv, t_elec = A_("so how does it know"), A_("you're going to invent it"), A_("so you try electricity")
t_C, t_D, t_counts = A_("now the toast is done"), A_("today's toaster does it differently"), A_("it just counts")
t_try, t_out = A_("now try it"), A_("out they come golden")

# 1. хук: маримба + пицц.-бас, без ударных, тихий вход
groove(0.0, t_how - .2, 'A', {'arp', 'bass'}, .85)
swell('marimba', 0, 1.5, 60, 100, 8)
# 2. вопрос: подвешенный аккорд (Fadd9/G) пэдом, глок вверх — «?»
q0 = t_how - .2
for m in (55, 60, 65, 69, 74): note('pad', q0, m, t_inv - q0 + .3, 46)
swell('pad', q0, q0 + .6, 0, 80, 8); swell('pad', t_inv - .3, t_inv + .3, 80, 0, 6)
for k, m in enumerate((79, 83, 86, 88)): note('glock', q0 + .15 + k * B / 2, m, B, 40 - k * 2)
note('piano', q0, 43, 1.8, 30)
# 3. сегмент A: грув
groove(t_inv, t_elec, 'A', {'arp', 'bass', 'shaker', 'theme'}, .9)
# 4. сегмент B: + фортепиано, тема B (через фразу), стик
groove(t_elec, t_C, 'B', {'arp', 'bass', 'shaker', 'stick', 'theme_b', 'glock'}, .9)
# 5. сегмент C: пиццикато сверху, тема на пиццикато
groove(t_C, t_D, 'C', {'bass', 'pizz', 'shaker', 'stick', 'arp', 'theme_p'}, .9)
# 6. сегмент D: полный, тема маримбой + глок-акценты
r0 = t_counts - 1.6
groove(t_D, r0, 'D', {'arp', 'bass', 'shaker', 'stick', 'kick', 'theme', 'glock'}, .92)
# 7. разгадка «It just counts»: сброс до фортепиано, подъём пэда в до мажор, глок 3-2-1 (соль-ми-до)
for m in (48, 55, 60, 64, 67, 72): note('pad', r0, m, t_try - r0 - .2, 50)
swell('pad', r0, t_counts, 10, 92, 12); swell('pad', t_counts + 1.5, t_try - .3, 92, 40, 10)
for k, m in enumerate((91, 88, 84)): note('glock', t_counts + .05 + k * .5, m, .8, 44)
groove(t_counts + 1.6, t_try, 'A', {'piano', 'bass'}, .8)
# 8. финал: полный грув с темой глоком и маримбой
groove(t_try, t_out - .05, 'A', {'arp', 'bass', 'shaker', 'stick', 'kick', 'theme', 'theme_g', 'theme_all'}, .95)
# 9. каденция на «out they come golden»: до мажор всем, глок арпеджио, звенит до конца
for m in (36, 48): note('pizz', t_out, m, 1.0, 70)
for m in (48, 55, 60, 64, 67, 72): note('pad', t_out, m, DUR - t_out, 54)
swell('pad', t_out, t_out + .4, 40, 96, 6); swell('pad', 235.0, DUR, 96, 0, 10)
for m in (60, 64, 67, 72): note('piano', t_out + .02, m, 3.5, 46)
for k, m in enumerate((84, 88, 91, 96, 91, 96)): note('glock', t_out + .1 + k * B / 2, m, 1.0, 46 - k * 2)
for k, m in enumerate((72, 76, 79, 84)): note('marimba', t_out + 1.2 + k * B / 2, m, B, 48)
note('marimba', t_out + 3.6, 84, 2.0, 40); note('glock', t_out + 3.6, 96, 2.5, 34)

# ---- рендер
mid = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=500000))
for i, c in chans.items():
    tr.append(mido.Message('program_change', channel=c, program=PROG[i])); tr.append(mido.Message('control_change', channel=c, control=10, value=PAN[i]))
    tr.append(mido.Message('control_change', channel=c, control=91, value=0)); tr.append(mido.Message('control_change', channel=c, control=7, value=100))
tr.append(mido.Message('control_change', channel=9, control=91, value=0)); tr.append(mido.Message('control_change', channel=9, control=7, value=80))
ev.sort(key=lambda e: (e[0], 0 if e[1] == 'off' else 1)); last = 0
for t, k, c, m, v in ev:
    tick = int(round(t * 1920)); dt = max(0, tick - last); last = max(last, tick)
    if k == 'on': tr.append(mido.Message('note_on', channel=c, note=m, velocity=v, time=dt))
    elif k == 'off': tr.append(mido.Message('note_off', channel=c, note=m, velocity=0, time=dt))
    else: tr.append(mido.Message('control_change', channel=c, control=m, value=v, time=dt))
tr.append(mido.MetaMessage('end_of_track', time=3 * 1920))
td = tempfile.mkdtemp(); mp, wp = os.path.join(td, 'm.mid'), os.path.join(td, 'm.wav'); mid.save(mp)
subprocess.run([FS, '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.6', '-r', str(SR), '-F', wp, SF2, mp], check=True, capture_output=True)
y, _ = sf.read(wp, dtype='float32', always_2d=True); y = y.T
y = Pedalboard([HighpassFilter(40), Reverb(room_size=.45, damping=.5, wet_level=.18, dry_level=.9, width=.9),
                Compressor(threshold_db=-20, ratio=2, attack_ms=20, release_ms=250)])(y, SR)
n = int(DUR * SR); y = y[:, :n] if y.shape[1] >= n else np.pad(y, ((0, 0), (0, n - y.shape[1])))
fo = int(.6 * SR); y[:, -fo:] *= np.linspace(1, 0, fo) ** 2
sf.write(os.path.join(HERE, 'music.wav'), y.T, SR); print('music ok', round(float(np.abs(y).max()), 2), 'notes', sum(1 for e in ev if e[1] == 'on'))
