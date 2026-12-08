"""L006 — живые (сэмплированные) инструменты: аранжировки темы → MIDI → FluidSynth + GeneralUser GS → numpy.

Сэмплы лежат вне репо: C:/dev/tools/samples/ (лицензии — sound/CREDITS.md).
Гуманизация: тайминг ±10–18 мс, динамика ±12 %, свинг 8-х у джаза (≈ 62 %), слайды гитары питч-бендом,
приглушения (короткие ноты с низкой силой), «призрачные» ноты баса.
"""
import os, subprocess, tempfile
import numpy as np, soundfile as sf, mido
from pedalboard import Pedalboard, Reverb, HighpassFilter, LowpassFilter, Compressor
import synth as S

SR = S.SR
FS = 'C:/dev/tools/samples/fluidsynth/fluidsynth-v2.6.3-win10-x64-cpp11/bin/fluidsynth.exe'
SF2 = 'C:/dev/tools/samples/generaluser/GeneralUser-GS.sf2'
PROG = {'jazzgtr': 26, 'nylon': 24, 'steel': 25, 'upright': 32, 'fingerbass': 33, 'ep': 4, 'strings': 48, 'slowstr': 49,
        'pizz': 45, 'clarinet': 71, 'celesta': 8, 'vibes': 11, 'flute': 73, 'horn': 60}
KEY = 62
THEME = S.THEME
# аккорды D: Dmaj9, Bm9, Gmaj7#11, A13sus — джазовые расширения; минор: Bm9, Gmaj7, Em9, F#7b9
CH = [dict(root=50, v=[54, 57, 61, 64]), dict(root=47, v=[54, 57, 61, 62]), dict(root=43, v=[54, 57, 59, 62]), dict(root=45, v=[55, 59, 62, 66])]
CHM = [dict(root=47, v=[54, 57, 61, 62]), dict(root=43, v=[54, 57, 59, 62]), dict(root=40, v=[54, 55, 59, 62]), dict(root=42, v=[52, 55, 58, 61])]

class Song:
    def __init__(self, bpm, seed=0):
        self.bpm = bpm; self.ev = []; self.ch = {}; self.rng = np.random.default_rng(seed); self.bend = []
    def chan(self, inst):
        if inst == 'drums': return 9
        if inst not in self.ch: self.ch[inst] = [c for c in range(16) if c != 9 and c not in self.ch.values()][0]
        return self.ch[inst]
    def note(self, inst, t, m, d, vel, hum=0.012, slide=False):
        r = self.rng; c = self.chan(inst)
        t = max(0, t + r.normal(0, hum)); vel = int(np.clip(vel * (1 + r.normal(0, 0.12)), 8, 127))
        if slide:  # слайд снизу на полтона: бенд −1 полутон → 0 за 70 мс
            self.bend.append((t - 0.005, c, -4096)); self.bend.append((t + 0.07, c, 0))
        self.ev.append((t, 'on', c, int(m), vel)); self.ev.append((t + max(0.03, d), 'off', c, int(m), 0))
    def render(self, dur, room=0.35, wet=0.18):
        mid = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); mid.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo', tempo=500000))  # 120 bpm: 1 с = 2 доли = 1920 тиков
        for inst, c in self.ch.items():
            tr.append(mido.Message('program_change', channel=c, program=PROG[inst]))
            tr.append(mido.Message('control_change', channel=c, control=91, value=0))
            tr.append(mido.Message('control_change', channel=c, control=93, value=0))
            pan = {'jazzgtr': 48, 'nylon': 56, 'upright': 64, 'fingerbass': 64, 'ep': 76, 'strings': 64, 'slowstr': 64, 'pizz': 44, 'clarinet': 84, 'celesta': 80, 'vibes': 74, 'flute': 70, 'horn': 60}.get(inst, 64)
            tr.append(mido.Message('control_change', channel=c, control=10, value=pan))
        if 'drums' in self.ch or any(e[2] == 9 for e in self.ev):
            tr.append(mido.Message('program_change', channel=9, program=40))  # Brush kit
            tr.append(mido.Message('control_change', channel=9, control=91, value=0))
        evs = [(t, 'b', c, v, 0) for t, c, v in self.bend] + self.ev
        evs.sort(key=lambda e: (e[0], 0 if e[1] == 'off' else 1))
        last = 0
        for t, k, c, m, v in evs:
            tick = int(round(t * 1920)); dt = max(0, tick - last); last = max(last, tick)
            if k == 'on': tr.append(mido.Message('note_on', channel=c, note=m, velocity=v, time=dt))
            elif k == 'off': tr.append(mido.Message('note_off', channel=c, note=m, velocity=0, time=dt))
            else: tr.append(mido.Message('pitchwheel', channel=c, pitch=int(m), time=dt))
        tr.append(mido.MetaMessage('end_of_track', time=int(3 * 1920)))
        td = tempfile.mkdtemp(); mp = os.path.join(td, 'x.mid'); wp = os.path.join(td, 'x.wav'); mid.save(mp)
        subprocess.run([FS, '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.6', '-r', str(SR), '-F', wp, SF2, mp], check=True, capture_output=True)
        y, _ = sf.read(wp, dtype='float32', always_2d=True); y = y.T
        y = Pedalboard([HighpassFilter(40), Reverb(room_size=room, damping=0.55, wet_level=wet, dry_level=1 - wet * 0.5, width=0.9),
                        Compressor(threshold_db=-20, ratio=1.8, attack_ms=25, release_ms=250)])(y, SR)
        n = int(dur * SR); y = y[:, :n] if y.shape[1] >= n else np.pad(y, ((0, 0), (0, n - y.shape[1])))
        return y

def theme(sg, inst, t0, b, notes=5, minor=False, transpose=0, vel=80, swing=False, slide=True, octave=12):
    t = t0
    for i, (deg, d) in enumerate(THEME[:notes]):
        if minor and deg == 4: deg = 3
        sg.note(inst, t, KEY + octave + deg + transpose, d * b * 0.92, vel - 4 * i, hum=0.015, slide=slide and i == 2)
        t += d * b
    return t

def swing8(s, b, amt=0.62):  # позиция s-й восьмой с свингом
    return (s // 2) * b + (amt * b if s % 2 else 0)

def arrange(kind, dur, theme_at=(), seed=0, density=None):
    """Живые вариации темы. Возвращает (стерео, bpm)."""
    bpm = {'lounge': 92, 'deal': 96, 'nylon': 84, 'hope': 80, 'breath': 72, 'quartet': 104, 'takeoff': 112, 'gloom': 66,
           'lost': 60, 'press': 96, 'memory': 80, 'comic': 108, 'win': 104}[kind]
    b = 60 / bpm; bar = 4 * b; sg = Song(bpm, seed); nb = int(np.ceil(dur / bar)) + 1; r = sg.rng
    minor = kind in ('gloom', 'lost', 'press')
    prog = CHM if minor else CH
    for k in range(nb):
        T = k * bar; c = prog[k % 4]; ph = k // 4; dens = (min(3, ph) if density is None else density)
        if kind in ('lounge', 'deal', 'quartet', 'takeoff', 'win'):
            jazz = kind in ('lounge', 'deal')
            # гитара: комп на 2 и «4-и», приглушённые аккорды; в лаунже — мягче
            for pos, ln in ((1 * b, 0.35 * b), (swing8(5, b), 0.25 * b)) if r.random() > 0.25 else ((1.5 * b, 0.6 * b),):
                for j, m in enumerate(c['v']): sg.note('jazzgtr', T + pos + j * 0.008, m, ln, 52 if jazz else 58, hum=0.01)
            # контрабас / бас: шаг по четвертям с хроматическим подходом к следующему корню
            nxt = prog[(k + 1) % 4]['root']; root = c['root'] - 12 + (12 if c['root'] < 45 else 0)
            walk = [root, root + 7, root + 4 if not minor else root + 3, (nxt - 12 + (12 if nxt < 45 else 0)) - 1]
            if kind == 'deal' and ph == 0: walk = [root, None, root + 7, None]
            for s, m in enumerate(walk):
                if m is not None: sg.note('upright', T + s * b, m, b * 0.85, 78 if s == 0 else 66, hum=0.008)
            if r.random() < 0.3: sg.note('upright', T + swing8(7, b), walk[3] + 1, b * 0.2, 35)  # призрачная нота
            # щётки: свип (38 snare brush) на 2 и 4, хай-хэт педаль (44), райд-тап (51) свингом
            if dens >= (1 if kind != 'deal' else 2) or kind == 'lounge':
                for s in range(4):
                    if s % 2: sg.note('drums', T + s * b, 40, 0.2, 42 + 6 * dens, hum=0.006)
                    sg.note('drums', T + s * b, 44, 0.1, 30, hum=0.006)
                for s in range(8):
                    if s in (0, 2, 3, 4, 6, 7): sg.note('drums', T + swing8(s, b), 51, 0.2, 30 + (8 if s % 2 else 0), hum=0.006)
            if kind in ('quartet', 'takeoff', 'win') and dens >= 1:  # Rhodes: аккорд на «раз» каждого второго такта, верхние голоса
                if k % 2 == 0:
                    for j, m in enumerate(c['v']): sg.note('ep', T + j * 0.012, m + 12, bar * 1.6, 50, hum=0.008)
            if kind in ('takeoff', 'win') and dens >= 2:  # плотнее: кик-подобный удар на 1 и 3 (бочка в щёточном ките)
                for s in (0, 2): sg.note('drums', T + s * b, 36, 0.2, 55, hum=0.005)
            if kind == 'win' and dens >= 2:
                for m in c['v'][:3]: sg.note('strings', T, m, bar * 0.98, 48)
        elif kind in ('nylon', 'hope', 'breath', 'memory'):
            # перебор нейлона: бас на 1 и 3, голоса 8-ми, рубато ±18 мс
            pat = [c['root'], c['v'][1], c['v'][3], c['v'][2], c['root'] + 7, c['v'][1], c['v'][3], c['v'][2]]
            step = 1 if kind != 'breath' else 2
            for s in range(0, 8, step):
                sg.note('nylon', T + s * b / 2, pat[s] + (12 if s and pat[s] < 52 else 0), b * 1.5, (64 if s % 4 == 0 else 48), hum=0.018)
            if kind in ('hope', 'memory') and k >= 1:
                for j, m in enumerate(c['v'][:3]): sg.note('ep', T + 0.02 * j, m + 12, bar * 0.95, 40, hum=0.01)
            if kind == 'memory':
                for m in c['v'][:3]: sg.note('slowstr', T, m, bar * 1.02, 44 + 6 * min(ph, 3))
                if ph >= 2: sg.note('upright', T, c['root'] - 12 + (12 if c['root'] < 45 else 0), bar * 0.9, 60)
        elif kind in ('gloom', 'lost'):
            for m in c['v'][:3]: sg.note('slowstr', T, m, bar * 1.02, 46 if kind == 'gloom' else 40 + 4 * ph)
            sg.note('nylon', T, c['root'] + 12, bar, 50, hum=0.02)
            if kind == 'gloom': sg.note('ep', T + 2 * b, c['v'][2] + 12, b * 1.8, 38)
            sg.note('upright', T, c['root'] - 12 + (12 if c['root'] < 45 else 0), bar * 0.95, 50)
        elif kind == 'press':  # живой бас под синтетическим тиком (тик — synth.piece 'press')
            sub = 2 if dens < 2 else 4
            for s in range(4 * sub // 2):
                sg.note('fingerbass', T + s * b * 2 / sub, c['root'] - 12 + (12 if c['root'] < 45 else 0), b * 2 / sub * 0.7, 70 if s % 2 == 0 else 52, hum=0.006)
            if dens >= 2: sg.note('slowstr', T, c['v'][0] - 12, bar * 1.02, 40)
        elif kind == 'comic':  # пиццикато + кларнет «на цыпочках», 2 раза за фильм
            for s in range(8):
                if s in (0, 2, 3, 5, 6): sg.note('pizz', T + s * b / 2, [c['root'] + 12, c['v'][1], c['v'][3]][s % 3], b * 0.3, 62)
            if k % 2 == 1: theme(sg, 'clarinet', T, b / 2, 4, octave=12, vel=58, slide=False)
    for ta, nn in theme_at:
        inst = {'lounge': 'jazzgtr', 'deal': 'jazzgtr', 'quartet': 'ep', 'takeoff': 'ep', 'win': 'strings', 'nylon': 'nylon', 'hope': 'nylon',
                'breath': 'celesta', 'memory': 'nylon', 'gloom': 'ep', 'lost': 'slowstr', 'press': 'fingerbass', 'comic': 'clarinet'}[kind]
        theme(sg, inst, ta, b, nn, minor=minor, vel=86, octave=12 if inst not in ('fingerbass',) else -12)
        if kind in ('memory', 'win'): theme(sg, 'ep', ta, b, nn, vel=60, octave=24, slide=False)
    room = {'lounge': 0.45, 'deal': 0.45, 'gloom': 0.7, 'lost': 0.75, 'memory': 0.7, 'hope': 0.55, 'breath': 0.65}.get(kind, 0.4)
    y = sg.render(dur + 0.05, room=room, wet=0.2)
    if kind in ('hope', 'gloom', 'memory', 'breath'): y = S.wow(y, 0.6)
    return y, bpm

if __name__ == '__main__':
    os.makedirs('out/stems', exist_ok=True)
    for k in ('lounge', 'quartet', 'nylon', 'gloom', 'press', 'memory', 'comic', 'takeoff'):
        y, _ = arrange(k, 20, theme_at=[(2.0, 5)]); sf.write(f'out/stems/live_{k}.wav', y.T, SR); print(k, float(np.abs(y).max()))
