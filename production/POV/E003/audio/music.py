# E003 — музыка живыми сэмплированными инструментами (GeneralUser GS через FluidSynth), как в L006.
# Правила «1917»: музыка не комментирует; низ = угроза; перед событием уходит; после обвала — без мелодии, одна нота-надежда; финал части — пульс.
import os, subprocess, tempfile, json, sys
import numpy as np, soundfile as sf, mido
from pedalboard import Pedalboard, Reverb, HighpassFilter, Compressor
SR = 48000
FS = 'C:/dev/tools/samples/fluidsynth/fluidsynth-v2.6.3-win10-x64-cpp11/bin/fluidsynth.exe'
SF2 = 'C:/dev/tools/samples/generaluser/GeneralUser-GS.sf2'
PROG = {'nylon': 24, 'piano': 0, 'strings': 49, 'cello': 42, 'contrabass': 43, 'timpani': 47, 'celesta': 8, 'tremolo': 44, 'pad': 89}
PAN = {'nylon': 52, 'piano': 70, 'strings': 64, 'cello': 54, 'contrabass': 64, 'timpani': 64, 'celesta': 84, 'tremolo': 64, 'pad': 64}
T = json.load(open('timeline.json', encoding='utf-8')); E, LN, DUR = T['ev'], T['lines'], T['dur']
rng = np.random.default_rng(3); ev = []; chans = {}
def ch(i):
    if i not in chans: chans[i] = [c for c in range(16) if c != 9 and c not in chans.values()][0]
    return chans[i]
def note(i, t, m, d, v, hum=.012):
    c = ch(i); t = max(0, t + rng.normal(0, hum)); v = int(np.clip(v * (1 + rng.normal(0, .1)), 6, 127)); ev.append((t, 'on', c, m, v)); ev.append((t + d, 'off', c, m, 0))
def cc(i, t, ctl, val): ev.append((t, 'cc', ch(i), ctl, int(val)))
def swell(i, t0, t1, a, b, steps=24):  # громкость (CC11) плавно
    for k in range(steps + 1): cc(i, t0 + (t1 - t0) * k / steps, 11, a + (b - a) * k / steps)
# ---- хук: низкие струнные тремоло (ля), высокий одинокий тон челесты, уходит в титр
h0, h1 = 0.0, E['title_end']
for m in (33, 45): note('tremolo', h0 + .3, m, h1 - .5, 58)
swell('tremolo', h0, 1.5, 20, 70); swell('tremolo', E['title'] - .5, h1, 70, 0)
for t in (1.2, 4.0): note('celesta', t, 93, 2.2, 34)
# ---- последняя смена: тёплые струнные (ре мажор) + тема Хэнка на нейлоне (ре-фа#-ля-соль … ре)
s0, s1 = E['cage'] + 1.5, E['dust'] - 3.5
CH = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 55, 59, 62], [45, 52, 57, 61]]   # D  Bm  G  A
bar = 4.4; t = s0; i = 0
while t < s1 - 1:
    for m in CH[i % 4]: note('strings', t, m, bar * .98, 44)
    t += bar; i += 1
swell('strings', s0, s0 + 4, 0, 72); swell('strings', s1 - 3, s1, 72, 0)
THEME = [(62, 1), (66, 1), (69, 1.5), (67, .5), (66, 1), (62, 2)]
for st in np.arange(s0 + 2.2, s1 - 8, 13.2):
    t = st
    for m, d in THEME: note('nylon', t, m, d * .55 * .95, 62, hum=.018); t += d * .55
# ---- после обвала: виолончель и контрабас (ми минор, низ), с «Cal. Cal!» и до конца; одна нота фортепиано — надежда
a0 = E['ring'] + 2.5
Z = E['flicker'] + 2   # низ доигрывает до мигания лампы; темнота — без музыки
note('contrabass', a0, 28, Z - a0, 60, 0); note('cello', a0 + 3, 40, E['go'] + 8 - a0 - 3, 48, 0)
swell('contrabass', E['flicker'] - 1, Z, 80, 0)
note('cello', E['look_up'], 47, E['choice1'] - E['look_up'], 40, 0)                         # квинта добавляется, когда «воздух встал»
note('cello', E['give'], 43, E['choice1'] - E['give'], 42, 0)                                # малая секста на «One to wear» — тяжесть
swell('contrabass', a0, a0 + 6, 0, 80); swell('cello', a0 + 3, a0 + 9, 0, 70)
for t in (E['see_dev'] + 5, E['give'] + 1.2): note('piano', t, 88, 3.5, 30)
# ---- выбор: литавры как сердце, тише к концу
for k, t in enumerate(np.arange(E['choice1'], E['choice1_end'] + 6, .82)): note('timpani', t, 40, .3, min(46, 22 + k * 6), 0); note('timpani', t + .22, 40, .3, min(30, 14 + k * 4), 0)   # вступают с тишины, без испуга
# ===== ЧАСТЬ 2 =====
# уход: тема Хэнка на гитаре — один раз, медленнее, на «Four means bring beer» → последний взгляд
t = E['last_look'] - .6
for m, d in THEME: note('nylon', t, m, d * .8 * .95, 54, hum=.02); t += d * .8
swell('cello', E['go'] + 4, E['go'] + 8, 70, 0)
# трос: тихий пульс альтов на одной ноте (ми) — шаг; после второго завала — пауза, потом снова и глохнет к миганию
swell('strings', E['go'] + 1.4, E['go'] + 2, 0, 80, 4); swell('strings', E['see_mark'], E['see_mark'] + .4, 0, 80, 4)
for t0, t1 in [(E['go'] + 2, E['fall2'] - .3), (E['later1'] + 1.6, E['flicker'] + 1.5)]:
    for t in np.arange(t0, t1, 1.1): note('strings', t, 52, .5, 30 + int(8 * np.sin((t - t0) / 3)), 0)
# темнота — ничего. Химсвет: челеста хука (то же, что в 0:01) — зритель узнаёт кадр
for t in (E['chem2_snap'] + .4, E['chem2_snap'] + 3.2): note('celesta', t, 93, 2.2, 34)   # те же ноты, что в хуке
# выбор 2 — литавры как в выборе 1
for k, t in enumerate(np.arange(E['choice2'], E['choice2'] + 6, .82)): note('timpani', t, 40, .3, min(44, 8 + k * 6), 0); note('timpani', t + .22, 40, .3, min(28, 5 + k * 4), 0)
# «You follow the rope» в памяти: тема на гитаре, тихо
t = E['memory'] + .4
for m, d in THEME[:3]: note('nylon', t, m, d * .7 * .95, 44, hum=.02); t += d * .7
# метка 1991: тема струнными целиком + фортепиано; свет камеры — ре мажор, растёт к концу части
t = E['see_mark'] + .5
for m, d in THEME: note('strings', t, m + 12, d * .9 * .98, 50); t += d * .9
note('piano', E['mark_read'] + .2, 86, 3.5, 34); note('piano', E['chamber_light'] + .3, 90, 3.5, 30)
for m in (50, 57, 62, 66): note('strings', E['chamber_light'], m, E['part2_end'] + 1 - E['chamber_light'], 44)
swell('strings', E['chamber_light'], E['part2_end'], 20, 84)
# ===== давление: низкий гул (контрабас + виолончель тремоло, полутон) там, где молчат и где вот-вот случится =====
def dread(t0, t1, top=70, peak=None):
    for m in (28, 29): note('tremolo', t0, m, t1 - t0, 64, 0)
    swell('tremolo', t0, (peak or t1) - .3, 0, top, 30); swell('tremolo', (peak or t1) - .3, peak or t1, top, 0, 3)
dread(E['look_back'], E['fall2'] + .05, 84)                       # оглянулся — гул растёт — завал обрывает
dread(E['later1'] + 1.8, E['lamp_dies'] + .05, 78)                # вода, мигание: давит до самой темноты
dread(E['lamp_dies'] + 1.5, E['chem2_snap'] + .05, 66)            # темнота: не мелодия — давление
for t in np.arange(E['lamp_dies'] + 3, E['chem2_snap'] - 1, 3.4): note('contrabass', t, 23, 2.6, 34, 0)   # редкий подземный удар смычком
swell('contrabass', E['lamp_dies'] + 2.5, E['lamp_dies'] + 3, 0, 75, 3); swell('contrabass', E['chem2_snap'] - 1, E['chem2_snap'], 75, 0, 3)
dread(E['fork'], E['choice2'] + 6, 70)                            # развилка и выбор
dread(E['diamond'], E['see_mark'] + .4, 60)                       # тишина у склада перед меткой
# ===== ЧАСТЬ 3 =====
# звонок: тремоло нарастает под крик Кэла — и обрывается вместе с линией
dread(LN['l033']['t'] - .5, E['line_dead'] + .05, 80)
# манометр и труба: виолончель одной низкой нотой; выбор — литавры тихо со входа
note('cello', E['see_gauge'], 38, E['choice3'] + 6 - E['see_gauge'], 40, 0); swell('cello', E['see_gauge'], E['see_gauge'] + 1.5, 0, 66); swell('cello', E['choice3'] + 5, E['choice3'] + 6.5, 66, 0)
for k, t in enumerate(np.arange(E['choice3'], E['choice3'] + 6, .82)): note('timpani', t, 38, .3, min(44, 8 + k * 6), 0); note('timpani', t + .22, 38, .3, min(28, 5 + k * 4), 0)
# клапан: струнные поднимаются (ре минор → фа мажор), решение принято
for m, t0 in ((50, 0), (53, .8), (57, 1.6), (62, 2.4)): note('strings', E['valve'] + t0, m, E['knock3'] - E['valve'] - t0, 46)
swell('strings', E['valve'], E['hiss'] + .5, 10, 70, 6); swell('strings', E['hiss'] + 1, E['knock3'], 70, 0, 6)
# ожидание ответа — только низкий гул
dread(E['knock3'] + 1.2, E['answer'] + .1, 34)
# ответ: после четвёртого стука — тема Хэнка на гитаре и тёплый ре мажор
t = E['fourth'] + .5
for m, d in THEME: note('nylon', t, m, d * .7 * .95, 60, hum=.02); t += d * .7
for m in (38, 50, 57, 62, 66): note('strings', E['fourth'] + .6, m, E['part3_end'] + 2 - E['fourth'], 40)
swell('strings', E['fourth'] + .4, E['fourth'] + .8, 0, 30, 3); swell('strings', E['fourth'] + .8, E['part3_end'], 30, 78)
note('piano', E['fourth'] + 2.2, 90, 3.5, 30)
# ===== ЧАСТЬ 4 =====
# дни: виолончель низко (ми минор), фортепиано редкими нотами — время тянется
note('cello', E['day2'] + .5, 40, E['d4_hum'] - E['day2'], 40, 0); swell('cello', E['day2'], E['day2'] + 2, 0, 58); swell('cello', E['d4_hum'], E['d4_hum'] + 2, 58, 0)
for t, m in zip(np.arange(E['day3'] + .6, E['day4'], 2.6), (76, 71, 74, 67, 71)): note('piano', t, m, 2.4, 26)
dread(E['d2_wait'] - .4, E['d2_answer'] + .05, 50)
t = E['d2_answer'] + 1.0
for m, d in THEME[:3]: note('nylon', t, m, d * .7 * .95, 44, hum=.02); t += d * .7                       # ответили — тема Хэнка, обрывком
# бур: тремоло растёт как надежда; проходка — свет, ре мажор; голос сверху — тема струнными
dread(E['d4_hum'] + .5, E['drill_through'] + .05, 70)
for m in (50, 57, 62, 66, 69): note('strings', E['drill_through'] + .2, m, E['up'] - E['drill_through'], 44)
swell('strings', E['drill_through'], E['drill_through'] + .5, 0, 40, 4); swell('strings', E['drill_through'] + .5, E['relief'] + 1, 40, 86); swell('strings', E['relief'] + 1.5, E['up'], 86, 0, 6)
t = E['relief'] - .4
for m, d in THEME: note('strings', t, m + 12, d * .8 * .98, 52); t += d * .8
# наверх: тема Хэнка на гитаре целиком, тёплые струнные, фортепиано
for m in (50, 57, 62, 66): note('strings', E['up_see'], m, E['months'] - E['up_see'], 40)
swell('strings', E['up_see'], E['up_see'] + 2, 0, 60, 6); swell('strings', E['hug'], E['hug'] + 1.5, 60, 84, 6); swell('strings', E['up_end'] + .5, E['months'] + .2, 84, 0, 6)
for st in (E['up_see'] + .8, ls42 if (ls42 := LN['l042']['t']) else 0):
    t = st
    for m, d in THEME: note('nylon', t, m, d * .65 * .95, 56, hum=.02); t += d * .65
note('piano', E['hug'] + .5, 90, 3.5, 32)
# рифма: челеста хука (тот же звон) — круг замкнулся; тема на касании конуса; чернота — тишина; карточка — гитара
for t in (E['cage2'] + .5, E['cage2'] + 3.3): note('celesta', t, 93, 2.2, 32)
for m in (50, 57, 62): note('strings', E['walk_kid'], m, E['final_black'] - E['walk_kid'], 38)
swell('strings', E['walk_kid'], E['walk_kid'] + 2, 0, 56, 6); swell('strings', E['final_black'] - .8, E['final_black'], 56, 0, 4)
t = E['cone_touch'] + .3
for m, d in THEME: note('nylon', t, m, d * .7 * .95, 50, hum=.02); t += d * .7
t = E['end_card'] + .6
for m, d in THEME + THEME: note('nylon', t, m, d * .75 * .95, 46, hum=.02); t += d * .75
for m in (50, 57, 62, 66): note('strings', E['end_card'] + .5, m, DUR - E['end_card'] - .5, 34)
swell('strings', E['end_card'] + .5, E['end_card'] + 2.5, 0, 50, 6); swell('strings', DUR - 2.5, DUR, 50, 0, 6)
# ---- рендер
mid = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=500000))
for i, c in chans.items():
    tr.append(mido.Message('program_change', channel=c, program=PROG[i])); tr.append(mido.Message('control_change', channel=c, control=10, value=PAN[i]))
    tr.append(mido.Message('control_change', channel=c, control=91, value=0)); tr.append(mido.Message('control_change', channel=c, control=7, value=100))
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
y = Pedalboard([HighpassFilter(28), Reverb(room_size=.85, damping=.6, wet_level=.32, dry_level=.8, width=1.0), Compressor(threshold_db=-22, ratio=1.6, attack_ms=40, release_ms=400)])(y, SR)
n = int((DUR + 1) * SR); y = y[:, :n] if y.shape[1] >= n else np.pad(y, ((0, 0), (0, n - y.shape[1])))
sf.write('audio/music.wav', y.T, SR); print('music ok', round(np.abs(y).max(), 2))
