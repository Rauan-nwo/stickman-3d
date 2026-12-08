"""Замеры бит 2–13: python measure.py → measure.json + печать сводки.
LUFS / true peak (ffmpeg ebur128) по битам, по фильму 2–13 и полному L007; длины; клиппинг; стопы; голос над подложкой
по строкам и окнам 3 с; реплики героев (кратковременный максимум 400 мс); морзе — расшифровка (American) и попадание
в нажатия картинки STAGE_C (±2 кадра при 30 fps); стык со сценой 1; редукция лимитера.
"""
import os, re, json, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000; M = pyln.Meter(SR); C = json.load(open('cues.json', encoding='utf8')); LJ = json.load(open('../../voice/lines.json', encoding='utf8'))
FR = 1 / 30
def ff(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return dict(I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), LRA=float(re.findall(r'LRA:\s+(-?[\d.]+) LU', e)[-1]), TP=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1]))
def rd(p, a=None, b=None):
    x, _ = sf.read(p, dtype='float32', always_2d=True, start=None if a is None else int(round(a * SR)), stop=None if b is None else int(round(b * SR))); return x.T
def lu(x):
    try: v = M.integrated_loudness(x.T.astype(np.float64)); return round(float(v), 1) if np.isfinite(v) else None
    except Exception: return None
def rms(x): return round(float(20 * np.log10(np.sqrt(np.mean(x.astype(np.float64) ** 2)) + 1e-12)), 1)
def pk(x): return round(float(20 * np.log10(np.abs(x).max() + 1e-12)), 1)
R = {}
R['film_2_13'] = ff('film_2_13_mix.wav'); R['music_sfx'] = ff('film_2_13_music_sfx.wav'); R['full_L007'] = ff('L007_full_mix.wav')
R['beats'] = []
for bi in C['beats']:
    b = bi['beat']; p = f'beat{b:02d}_mix.wav'; x = rd(p); v = sf.info(f'../../voice/beat{b:02d}.wav').duration
    R['beats'].append(dict(beat=b, **ff(p), dur=round(x.shape[1] / SR, 4), voice_dur=round(v, 4), diff=round(x.shape[1] / SR - v, 4), clip=int((np.abs(x) >= 0.9999).sum())))
f = rd('film_2_13_mix.wav'); R['film_len'] = dict(mix=round(f.shape[1] / SR, 3), voice=round(sf.info('../../voice/film_voice_2_13.wav').duration, 3)); R['clip_film'] = int((np.abs(f) >= 0.9999).sum())
gr = np.load('stems/_gr_1ms.npy'); R['limiter'] = dict(gr_max_dB=round(float(gr.min()), 2), over1dB_s=round(float((gr < -1).sum()) / 1000, 2))
# стопы
R['stops'] = []
for s in C['stops']:
    a, b = s['film_start'], s['film_end']; p = min(0.015, (b - a) / 4); x = f[:, int((a + p) * SR):int((b - p) * SR)]
    R['stops'].append(dict(beat=s['beat'], t=f"{s['start']:.3f}–{s['end']:.3f}", dur=s['dur'], what=s['what'], voice_inside=s['voice_inside'],
                           mix_rms=rms(x) if not s['voice_inside'] else None, mix_peak=pk(x) if not s['voice_inside'] else None,
                           bed_rms=rms(rd('film_2_13_music_sfx.wav', a + p, b - p))))
# голос над подложкой
nar = rd('stems/narrator.flac'); bed = rd('film_2_13_music_sfx.wav'); dry = rd('stems/chars_dry.flac')
rows = []
for x in LJ['lines']:
    a, b2 = int(x['film_start'] * SR), int(x['film_end'] * SR); v, bd = lu(nar[:, a:b2]), lu(bed[:, a:b2])
    rows.append(dict(line=x['line'], beat=x['beat'], t=f"{x['film_start']:.2f}", voice=v, bed=bd, gap=round(v - bd, 1) if v and bd else None))
g = [r['gap'] for r in rows if r['gap'] is not None]
quiet = {q for bi in C['beats'] for q in bi['quiet_lines']}
R['voice_vs_bed'] = dict(n=len(g), median=float(np.median(g)), min=min(g), max=max(g), below_14=[r['line'] for r in rows if r['gap'] is not None and r['gap'] < 14], below_16=[r['line'] for r in rows if r['gap'] is not None and r['gap'] < 16],
                         above_20=[r['line'] for r in rows if r['gap'] is not None and r['gap'] > 20], above_20_quiet_by_design=[r['line'] for r in rows if r['gap'] is not None and r['gap'] > 20 and r['line'] in quiet])
sw = []
for t in np.arange(0, f.shape[1] / SR - 3, 1.0):
    a, b2 = int(t * SR), int((t + 3) * SR); vv = nar[:, a:b2]
    if (np.abs(vv).max(0) > 1e-3).mean() < 0.3: continue
    v, bd = lu(vv), lu(bed[:, a:b2])
    if v and bd: sw.append((float(t), round(v - bd, 1)))
R['voice_vs_bed_3s'] = dict(n=len(sw), min=min(z for _, z in sw), worst=sorted(sw, key=lambda z: z[1])[:5], below_14=sum(1 for _, z in sw if z < 14))
# реплики героев
R['chars'] = []
for c in C['chars']:
    a = c['film_start']; b2 = a + (c['end'] - c['start']); i, j = int(a * SR), int(b2 * SR)
    mom = [lu(f[:, k:k + int(0.4 * SR)]) for k in range(i, max(i + 1, j - int(0.4 * SR)), int(0.05 * SR))]; mom = [m for m in mom if m is not None]
    R['chars'].append(dict(n=c['n'], role=c['role'], kind=c['kind'], t=round(a, 2), mix_momentary_max=max(mom) if mom else None, bed=lu(bed[:, i:j]),
                           char_vs_bed=round(max(mom) - (lu(bed[:, i:j]) or -70), 1) if mom else None))
R['chars_dry_below_-22'] = [c['n'] for c in R['chars'] if c['kind'] in ('dry', 'what_if') and (c['mix_momentary_max'] or -99) < -22]
# морзе
mo = rd('stems/morse.flac').max(0) if False else np.abs(rd('stems/morse.flac')).max(0)
AMR = {'--.': 'G', '. .': 'O', '_': 'L', '-..': 'D', '...': 'S', '.': 'E'}
def decode(t0, t1, U):
    s = mo[int(t0 * SR):int(t1 * SR)]; hop = int(0.002 * SR)
    e = np.array([s[k:k + hop].max() for k in range(0, len(s) - hop, hop)]); thr = e.max() * 10 ** (-30 / 20); on = []; k = 0
    while k < len(e):
        if k >= 3 and e[k] > thr and e[k] > 4 * e[k - 3:k].min(): on.append((t0 + k * 0.002, 20 * np.log10(e[k:k + 5].max()))); k += 10
        else: k += 1
    top = max(p for _, p in on); dn = [t for t, p in on if p > top - 5]; up = [t for t, p in on if p <= top - 5]
    els = [(d, min([q for q in up if q > d])) for d in dn]; w = ''; cur = ''
    for n, (d, u) in enumerate(els):
        du = (u - d) / U; cur += '.' if du < 2 else '-' if du < 4.5 else '_'; gap = (els[n + 1][0] - u) / U if n + 1 < len(els) else 99
        if gap > 3: w += AMR.get(cur, '?'); cur = ''
        elif gap > 1.5: cur += ' '
    return w, els
R['morse'] = []
for m in C['morse']:
    off = m['film_start'] - m['start']; w, els = decode(m['film_start'] - 0.1, off + m['end'] + 0.15, m['unit'])
    d = dict(beat=m['beat'], word=m['word'], decoded=w, film_t=round(m['film_start'], 3), unit=m['unit'])
    if m.get('picture'):
        P = m['picture']; first = els[0][0] - off; last = els[-1][1] - off
        d.update(picture_first_press=P['t0'], sound_first=round(first, 4), err_first_frames=round((first - P['t0']) / FR, 2),
                 picture_last_release=P['last_release'], sound_last=round(last, 4), err_last_frames=round((last - P['last_release']) / FR, 2),
                 picture_code_note='в film.js морзе по международной азбуке (' + P['code'] + '); звук — American; совпадают первое нажатие и конец последнего')
    R['morse'].append(d)
# стык со сценой 1
s1 = rd('../../scene1/sound/scene1_mix.wav'); n1 = s1.shape[1]
R['junction'] = dict(scene1_last3s=lu(s1[:, -3 * SR:]), film_first3s=lu(f[:, :3 * SR]), scene1_last1s=lu(s1[:, -SR:]), film_first1s=lu(f[:, :SR]),
                     scene1_last400ms=lu(s1[:, -int(0.4 * SR):]), film_first400ms=lu(f[:, :int(0.4 * SR)]))
R['junction'].update(scene1_last10s=lu(s1[:, -10 * SR:]), film_first10s=lu(f[:, :10 * SR]), scene1_I=ff('../../scene1/sound/scene1_mix.wav')['I'])
R['junction']['diff_10s'] = round(R['junction']['film_first10s'] - R['junction']['scene1_last10s'], 1)
R['junction']['diff_3s'] = round(R['junction']['film_first3s'] - R['junction']['scene1_last3s'], 1)
R['junction']['diff_1s'] = round(R['junction']['film_first1s'] - R['junction']['scene1_last1s'], 1)
R['full_len'] = dict(full=round(sf.info('L007_full_mix.wav').duration, 3), sum=round(n1 / SR + f.shape[1] / SR, 3))
R['voice_lines'] = rows
json.dump(R, open('measure.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in R.items() if k not in ('voice_lines', 'chars')}, ensure_ascii=False, indent=1))
print('chars:'); [print(c) for c in R['chars']]
