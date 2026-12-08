"""Замеры сцены 1: python measure.py → measure.json + печать.
LUFS / true peak (ffmpeg ebur128), длина, клиппинг, стопы (длительность, RMS/пик в миксе и без голоса),
запас голоса над подложкой по строкам и участкам, расшифровка морзе (American) из стема, редукция лимитера.
"""
import os, re, json, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000; M = pyln.Meter(SR); C = json.load(open('cues.json', encoding='utf8'))
LN = {x['line']: x for x in C['lines']}   # таймкоды строк в миксе (с учётом сдвига строк 11–15)
def ff(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return dict(I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), LRA=float(re.findall(r'LRA:\s+(-?[\d.]+) LU', e)[-1]),
                TP=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1]))
def rd(p): x, _ = sf.read(p, dtype='float32', always_2d=True); return x.T
def lu(x):
    try: v = M.integrated_loudness(x.T.astype(np.float64)); return round(float(v), 1) if np.isfinite(v) else None
    except Exception: return None
def rms(x): return round(float(20 * np.log10(np.sqrt(np.mean(x.astype(np.float64) ** 2)) + 1e-12)), 1)
def pk(x): return round(float(20 * np.log10(np.abs(x).max() + 1e-12)), 1)
mix, ms = rd('scene1_mix.wav'), rd('scene1_music_sfx.wav'); voice = rd('stems/voice.wav') + rd('stems/chars_dry.wav'); bed = ms
R = dict(mix=ff('scene1_mix.wav'), music_sfx=ff('scene1_music_sfx.wav'))
R['duration'] = round(mix.shape[1] / SR, 3); R['expected'] = round(C['voice_duration'] + 1.5, 3); R['shift_lines_11_15'] = C['shift_lines_11_15']
R['clip_samples'] = dict(mix=int((np.abs(mix) >= 0.9999).sum()), music_sfx=int((np.abs(ms) >= 0.9999).sum()))
gr = np.load('stems/_gr_1ms.npy'); R['limiter'] = dict(gr_max_dB=round(float(gr.min()), 2), over1dB_pct=round(float(100 * (gr < -1).mean()), 2))
R['stops'] = []
for s in C['stops']:
    i, j = int(s['start'] * SR), int(s['end'] * SR); p = int(0.015 * SR)
    R['stops'].append(dict(name=s['name'], t=f"{s['start']:.3f}–{s['end']:.3f}", dur=s['dur'], mix_rms=rms(mix[:, i + p:j - p]), mix_peak=pk(mix[:, i + p:j - p]),
                           music_sfx_rms=rms(ms[:, i + p:j - p]), voice_peak=pk(voice[:, i:j]),
                           stems_peak_except_gas={n: pk(rd(f'stems/{n}.wav')[:, i + p:j - p]) for n in ('music', 'hall', 'amb', 'sfx', 'clock', 'morse')},
                           before_1s_LUFS=lu(mix[:, i - SR:i]), after_200ms_peak=pk(mix[:, j:j + int(0.2 * SR)])))
b = C['bell_after_stop']; i, j = int(b['t'] * SR), int((b['t'] + b['solo']) * SR)
R['bell_solo'] = dict(t=b['t'], other_stems_peak={n: pk(rd(f'stems/{n}.wav')[:, i:j]) for n in ('music', 'hall', 'amb', 'clock', 'morse')})
# голос vs подложка: по строкам и по участкам
rows = []
for n, x in LN.items():
    a, b2 = int(x['start'] * SR), int(x['end'] * SR); v, bd = lu(voice[:, a:b2]), lu(bed[:, a:b2])
    rows.append(dict(line=n, t=f"{x['start']:.2f}–{x['end']:.2f}", voice=v, bed=bd, gap=round(v - bd, 1) if v and bd else None))
R['voice_vs_bed_lines'] = rows; gaps = [r['gap'] for r in rows if r['gap'] is not None]
R['voice_vs_bed_summary'] = dict(median=float(np.median(gaps)), min=min(gaps), max=max(gaps), lines_below_16=[r['line'] for r in rows if r['gap'] < 16],
                                 lines_above_20=[r['line'] for r in rows if r['gap'] > 20])
sw = []   # окна речи по 3 с (только там, где голос звучит ≥ 50 %)
for t in np.arange(0, R['duration'] - 3, 1.0):
    a, b2 = int(t * SR), int((t + 3) * SR); vv = voice[:, a:b2]
    if (np.abs(vv).max(0) > 1e-3).mean() < 0.3: continue
    v, bd = lu(vv), lu(bed[:, a:b2])
    if v and bd: sw.append((float(t), round(v - bd, 1)))
R['voice_vs_bed_3s_windows'] = dict(n=len(sw), min=min(g for _, g in sw), worst=sorted(sw, key=lambda z: z[1])[:3])
R['sections_LUFS'] = {nm: dict(mix=lu(mix[:, int(a * SR):int(b2 * SR)]), bed=lu(bed[:, int(a * SR):int(b2 * SR)])) for nm, a, b2 in (
    ('hall 1–3', 0, LN[4]['start']), ('wall+office 4–5', LN[4]['start'], LN[6]['start']), ('6–7', LN[6]['start'], C['stops'][0]['start']),
    ('rewind 8', LN[8]['start'], LN[9]['start']), ('farm 9', LN[9]['start'], LN[10]['start']), ('list 10–14', LN[10]['start'], LN[14]['end']),
    ('title chord', C['stops'][1]['end'], R['duration']))}
# морзе
mo = np.abs(rd('stems/morse.wav')).max(0); U = C['morse_unit']
AM = {'--.': 'G', '. .': 'O', '_': 'L', '-..': 'D', '...': 'S', '.': 'E'}
def decode(t0, t1):
    s = mo[int(t0 * SR):int(t1 * SR)]; hop = int(0.002 * SR)
    e = np.array([s[k:k + hop].max() for k in range(0, len(s) - hop, hop)]); thr = e.max() * 10 ** (-30 / 20); on = []; k = 0
    while k < len(e):
        if k >= 3 and e[k] > thr and e[k] > 4 * e[k - 3:k].min(): on.append((t0 + k * 0.002, 20 * np.log10(e[k:k + 5].max()))); k += 10
        else: k += 1
    top = max(p for _, p in on); dn = [t for t, p in on if p > top - 5]; up = [t for t, p in on if p <= top - 5]
    els = [(d, min([q for q in up if q > d]), 0) for d in dn]; els = [(d, u, (u - d) / U) for d, u, _ in els]; w = ''; cur = ''
    for n, (d, u, du) in enumerate(els):
        cur += '.' if du < 2 else '-' if du < 4.5 else '_'; gap = (els[n + 1][0] - u) / U if n + 1 < len(els) else 99
        if gap > 3: w += AM.get(cur, '?'); cur = ''
        elif gap > 1.5: cur += ' '
    return w
R['morse'] = [dict(t=c['t'], decoded=decode(c['t'] - 0.1, c['t'] + c['dur'] + 0.1)) for c in C['cues'] if c['kind'] == 'morse']
json.dump(R, open('measure.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
# реплики героев: кратковременный уровень (400 мс, максимум) в миксе и запас над подложкой
dry = rd('stems/chars_dry.wav'); R['chars'] = []
for c in C['chars']:
    a, b2 = int(c['start'] * SR), int(c['end'] * SR)
    srt = [lu(mix[:, k:k + int(0.4 * SR)]) for k in range(a, max(a + 1, b2 - int(0.4 * SR)), int(0.1 * SR))]
    src = dry if c['kind'] == 'dry' else rd('stems/chars_bg.wav')
    R['chars'].append(dict(id=c['id'], t=f"{c['start']:.3f}-{c['end']:.3f}", kind=c['kind'], char_LUFS=lu(src[:, a:b2]),
                           mix_momentary_max=max([v for v in srt if v] or [None]) if c['kind'] == 'dry' else None,
                           bed_LUFS=lu(bed[:, a:b2]) if c['kind'] == 'dry' else None, narrator_LUFS=lu(rd('stems/voice.wav')[:, a:b2]) if c['kind'] == 'bg' else None))
print(json.dumps({k: v for k, v in R.items() if k != 'voice_vs_bed_lines'}, ensure_ascii=False, indent=1))
for r in rows: print(r)
json.dump(R, open('measure.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
