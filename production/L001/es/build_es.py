"""L001 ES: испанская озвучка поверх готовой картинки, без рендера.
  python build_es.py synth   — озвучить все строки (кэш es/tts), отчёт fit.md
  python build_es.py mix     — голос на шкале фильма + перестановка хука + сведение + mp4 + srt
"""
import json, sys, subprocess, numpy as np, soundfile as sf
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from vg import synth
H = Path(__file__).resolve().parent; L = H.parent; SR = 48000; T = 1071.274
MAXT = 1.12; GAP = .05
# новый хук: куски исходного фильма [a,b) в новом порядке
A, B = 28.1333, 39.6667
PIECES = [(A, B), (0.0, A), (B, T)]
def remap(t):
    off = 0.0
    for a, b in PIECES:
        if a <= t + .05 < b: return off + max(0.0, t - a)
        off += b - a
    return t

R = json.load(open(H / 'slots.json', encoding='utf-8'))
ES = {}
for f in ['hook_lines.json', 'tr0.json', 'tr1.json', 'tr2.json', 'tr3.json']:
    for x in json.load(open(H / f, encoding='utf-8')): ES[x['line']] = x['es']
CAST = json.load(open(H / 'cast_es.json', encoding='utf-8'))

def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), 'pipe:1'], capture_output=True, check=True).stdout
    y = np.frombuffer(raw, '<f4').copy()
    fr = 480; n = len(y) // fr; e = np.sqrt((y[:n * fr].reshape(n, fr) ** 2).mean(1)); on = np.where(e > 10 ** (-45 / 20))[0]
    if len(on): y = y[max(0, on[0] - 2) * fr:min(n, on[-1] + 3) * fr]
    return y

def do_synth():
    def one(r):
        c = CAST[r['sp']]; return r['line'], synth(ES[r['line']], c['id'], c['speed'], str(H / 'tts'))
    with ThreadPoolExecutor(8) as ex: P = dict(ex.map(one, R))
    rows = []
    for r in R:
        y = load(P[r['line']]); d = len(y) / SR; need = d / max(.1, r['slot'] - GAP)
        rows.append({**r, 'es': ES[r['line']], 'file': P[r['line']], 'es_dur': round(d, 3), 'tempo': round(need, 3)})
    json.dump(rows, open(H / 'synth.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    bad = [x for x in rows if x['tempo'] > MAXT]
    md = [f'# L001 ES — влезает ли голос', '', f'строк {len(rows)}, ускорение > ×{MAXT}: {len(bad)}', '',
          '| line | sp | слот | ES, с | нужно | текст |', '|---|---|---|---|---|---|']
    md += [f'| {x["line"]} | {x["sp"]} | {x["slot"]} | {x["es_dur"]} | ×{x["tempo"]} | {x["es"]} |' for x in sorted(bad, key=lambda x: -x['tempo'])]
    (H / 'fit.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    print('lines', len(rows), 'over', len(bad), 'max', max(x['tempo'] for x in rows))

def atempo(y, t):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'pipe:0', '-af', f'atempo={t:.4f}', '-f', 'f32le', 'pipe:1'],
                                        input=y.tobytes(), capture_output=True, check=True).stdout, '<f4')

def srt_t(s):
    ms = int(round(s * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'

def do_mix():
    rows = json.load(open(H / 'synth.json', encoding='utf-8')); n = int(T * SR) + SR
    v = np.zeros(n, np.float32); subs = []
    for x in rows:
        y = load(x['file']); t = min(MAXT, max(1.0, x['tempo']))
        if t > 1.001: y = atempo(y, t)
        s = remap(x['start']); i = int(s * SR); v[i:i + len(y)] += y[:n - i]
        subs.append((s, s + len(y) / SR, x['es']))
    # уровень голоса = уровень английского стема
    import pyloudnorm as pyln
    m = pyln.Meter(SR)
    en, _ = sf.read(str(L / 'sound/out/full/voice.wav'), dtype='float32'); en = en if en.ndim == 1 else en.mean(1)
    g = 10 ** ((m.integrated_loudness(en) - m.integrated_loudness(v)) / 20); v *= g; print('voice gain', round(20 * np.log10(g), 2), 'dB')
    sf.write(str(H / 'voice_es.wav'), v[:int(T * SR)], SR, subtype='PCM_24')
    # фон: стемы без голоса, переставленные под новый хук (стыки 20 мс)
    bed = None
    for k in ('music', 'sfx', 'amb'):
        x, sr = sf.read(str(L / f'sound/out/full/{k}.wav'), dtype='float32'); assert sr == SR
        bed = x if bed is None else bed + x
    if bed.ndim == 1: bed = np.stack([bed, bed], 1)
    f = int(.02 * SR); parts = []
    for a, b in PIECES:
        p = bed[int(a * SR):int(b * SR)].copy(); r = np.linspace(0, 1, f)[:, None]; p[:f] *= r; p[-f:] *= r[::-1]; parts.append(p)
    bed = np.concatenate(parts)
    L2 = min(len(bed), int(T * SR)); mix = bed[:L2] + v[:L2, None]
    sf.write(str(H / 'mix_es_pre.wav'), mix, SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(H / 'mix_es_pre.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:linear=true', '-ar', str(SR), '-c:a', 'pcm_s24le', str(H / 'mix_es.wav')], check=True)
    # картинка: те же куски, перекодирование только для склейки
    fc = ''.join(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];' for i, (a, b) in enumerate(PIECES)) + ''.join(f'[v{i}]' for i in range(len(PIECES))) + f'concat=n={len(PIECES)}:v=1:a=0[v]'
    if (H / 'L001_es.mp4').exists():   # картинка уже склеена — меняем только звук
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(H / 'L001_es.mp4'), '-i', str(H / 'mix_es.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', str(H / 'L001_es_tmp.mp4')], check=True)
        (H / 'L001_es_tmp.mp4').replace(H / 'L001_es.mp4')
    else: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(L / 'film/out/full.mp4'), '-i', str(H / 'mix_es.wav'), '-filter_complex', fc, '-map', '[v]', '-map', '1:a',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '320k', '-shortest', str(H / 'L001_es.mp4')], check=True)
    subs.sort()
    with open(H / 'L001_es.srt', 'w', encoding='utf-8') as fo:
        for i, (a, b, t) in enumerate(subs, 1): fo.write(f'{i}\n{srt_t(a)} --> {srt_t(b)}\n{t}\n\n')
    print('->', H / 'L001_es.mp4')

if __name__ == '__main__':
    {'synth': do_synth, 'mix': do_mix}[sys.argv[1]]()
