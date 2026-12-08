"""Индекс сэмплов VSCO 2 CE (CC0) для пилота L007: инструмент → [(midi, слой силы, путь)].
Октава в именах файлов у разных инструментов разная, поэтому высота калибруется замером f0 (автокорреляция)."""
import os, re, json, glob
import numpy as np, soundfile as sf
ROOT = 'C:/dev/tools/samples/vsco2ce'
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
SETS = {
    'piano': ('Keys/Upright Piano/Player_dyn*_rr1_*.wav', r'dyn(\d)_rr1_(\d+)'),
    'organ': ('Keys/Organ/Loud/Rode_Man3Open_*.wav', r'Open_(\d+)'),
    'organped': ('Keys/Organ/Loud/Rode_Pedal_*.wav', r'Pedal_(\d+)'),
    'cornet': ('Brass/Trumpet/straightM-sus/*.wav', None),   # труба с сурдиной straight
    'trumpet': ('Brass/Trumpet/sus/*.wav', None),
    'tuba': ('Brass/Tuba/sus/*.wav', None),
    'violins': ('Strings/Violin Section/susVib/*.wav', None),
    'vtrem': ('Strings/Violin Section/Trem/*.wav', None),
    'violas': ('Strings/Viola Section/susvib/*.wav', None),
    'cellos': ('Strings/Cello Section/susvib/*.wav', None),
    'ctrem': ('Strings/Cello Section/trem/*.wav', None),
    'bass': ('Strings/Solo Contrabass/SusNV/*.wav', None),
    'pizz': ('Strings/Solo Contrabass/Pizz/*.wav', None),
    'timp': ('Percussion/Timpani/Timpani*_Hit_*.wav', None),
}
def f0(path):
    x, sr = sf.read(path, dtype='float32', always_2d=True); x = x.mean(1)
    a = int(0.15 * sr); seg = x[a:a + int(0.5 * sr)]
    if len(seg) < 2048: seg = x[:int(0.5 * sr)]
    seg = seg - seg.mean(); n = len(seg)
    sp = np.fft.rfft(seg * np.hanning(n), 4 * n); ac = np.fft.irfft(np.abs(sp) ** 2)[:n]
    lo, hi = int(sr / 1500), int(sr / 25)
    lag = lo + int(np.argmax(ac[lo:hi])); 
    # не уходить в субгармонику: взять наименьший лаг с ac ≥ 0.85 максимума
    pk = ac[lag]
    for L in range(lo, lag):
        if ac[L] > 0.85 * pk and ac[L] >= ac[L - 1] and ac[L] >= ac[L + 1]: lag = L; break
    return 69 + 12 * np.log2(sr / lag / 440)
def build():
    idx = {}
    for inst, (pat, rx) in SETS.items():
        rows = []
        for p in sorted(glob.glob(os.path.join(ROOT, pat))):
            b = os.path.basename(p); vel = 1
            m = re.search(r'_([A-G]#?)(-?\d)_v(\d)', b)
            if m: named = NOTE[m.group(1)] + 12 * (int(m.group(2)) + 1); vel = int(m.group(3))
            else:
                named = None
                if rx:
                    g = re.search(rx, b).groups()
                    if inst == 'piano':   # MappingChart.txt: файл NNN → клавиша 21 + 2·NNN (044 → 108)
                        vel = int(g[0]); named = min(108, 21 + 2 * int(g[1]))
                    elif inst == 'organ': named = 35 + int(g[0])      # 01 → C2 (проверено f0: 01=36.0, 04=39.0, 10=45.0)
                    elif inst == 'organped': named = 23 + int(g[0])   # 01 → C1
            est = f0(p); rows.append(dict(path=p, named=named, est=round(float(est), 2), vel=vel))
        offs = [round((r['est'] - r['named']) / 12) * 12 for r in rows if r['named'] is not None]
        if inst in ('piano', 'organ', 'organped'): offs = [0]
        off = max(set(offs), key=offs.count) if offs else None
        for r in rows: r['midi'] = (r['named'] + off) if off is not None else r['est']
        if inst == 'timp':  # высота литавры — медиана f0 по всем ударам одного барабана (выбросы — субгармоники)
            for k in set(re.search(r'Timpani(\d)', r['path']).group(1) for r in rows):
                g = [r for r in rows if f'Timpani{k}_' in r['path']]; med = float(np.median([r['est'] for r in g]))
                for r in g: r['midi'] = med
        idx[inst] = dict(offset=off, rows=rows)
        print(inst, 'offset', off, 'n', len(rows), 'midi', sorted(set(r['midi'] for r in rows))[:3], '…', sorted(set(r['midi'] for r in rows))[-2:],
              'mismatch>1', sum(abs(r['est'] - r['midi']) > 1 and abs(r['est'] - r['midi'] - 12) > 1 and abs(r['est'] - r['midi'] + 12) > 1 for r in rows))
    json.dump(idx, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'vsco_index.json'), 'w'), indent=0)
if __name__ == '__main__': build()
