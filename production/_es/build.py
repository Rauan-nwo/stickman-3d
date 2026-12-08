"""Испанская версия лонга без рендера.  python build.py <L-dir> synth|mix
config: <L>/es/config.json {"video": "...", "stems": "sound/out/full", "pieces": [[a,b],...] (опц.), "name": "L002"}
synth: тексты tr*.json (+hook_lines.json) -> VoiceGen -> synth.json, fit.md
mix: голос на шкалу фильма, стемы без голоса, -14 LUFS, картинка: перестановка (опц.) + цвет + зум 4% -> <name>_es.mp4 + .srt"""
import json, sys, subprocess, numpy as np, soundfile as sf
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, str(Path(__file__).resolve().parent)); from vg import synth
L = Path(sys.argv[1]).resolve(); O = L / 'es'; SR = 48000; MAXT = 1.12; GAP = .05
CFG = json.load(open(O / 'config.json', encoding='utf-8'))
R = json.load(open(O / 'slots.json', encoding='utf-8')); T = CFG.get('total') or json.load(open(L / 'animatic/words.json', encoding='utf-8'))['total']
PIECES = CFG.get('pieces') or [[0.0, T]]
ES = {}
for f in ['hook_lines.json', 'tr0.json', 'tr1.json', 'tr2.json', 'tr3.json']:
    if (O / f).exists():
        for x in json.load(open(O / f, encoding='utf-8')): ES.setdefault(x['line'], x['es'])
CAST = json.load(open(O / 'cast_es.json', encoding='utf-8'))

def remap(t):
    off = 0.0
    for a, b in PIECES:
        if a <= t + .05 < b: return off + max(0.0, t - a)
        off += b - a
    return t

def load(p):
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), 'pipe:1'], capture_output=True, check=True).stdout, '<f4').copy()
    fr = 480; n = len(y) // fr; e = np.sqrt((y[:n * fr].reshape(n, fr) ** 2).mean(1)); on = np.where(e > 10 ** (-45 / 20))[0]
    return y[max(0, on[0] - 2) * fr:min(n, on[-1] + 3) * fr] if len(on) else y

def do_synth():
    miss = [r['line'] for r in R if r['line'] not in ES]
    if miss: raise SystemExit(f'нет перевода строк: {miss[:20]}')
    (O / 'tts').mkdir(exist_ok=True)
    def one(r):
        c = CAST[r['sp']]; return r['line'], synth(ES[r['line']], c['id'], c['speed'], str(O / 'tts'))
    with ThreadPoolExecutor(8) as ex: P = dict(ex.map(one, R))
    rows = []
    for r in R:
        d = len(load(P[r['line']])) / SR
        rows.append({**r, 'es': ES[r['line']], 'file': P[r['line']], 'es_dur': round(d, 3), 'tempo': round(d / max(.1, r['slot'] - GAP), 3)})
    json.dump(rows, open(O / 'synth.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    bad = sorted([x for x in rows if x['tempo'] > MAXT], key=lambda x: -x['tempo'])
    md = ['# ES fit', '', f'строк {len(rows)}, ускорение > ×{MAXT}: {len(bad)}', '', '| line | sp | слот | ES, с | нужно | en | es |', '|---|---|---|---|---|---|---|']
    md += [f'| {x["line"]} | {x["sp"]} | {x["slot"]} | {x["es_dur"]} | ×{x["tempo"]} | {x["en"]} | {x["es"]} |' for x in bad]
    (O / 'fit.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    print('lines', len(rows), 'over', len(bad), 'max', max(x['tempo'] for x in rows))

def atempo(y, t):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'pipe:0', '-af', f'atempo={t:.4f}', '-f', 'f32le', 'pipe:1'],
                                        input=y.tobytes(), capture_output=True, check=True).stdout, '<f4')

def ts(s):
    ms = int(round(s * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'

def do_mix():
    rows = json.load(open(O / 'synth.json', encoding='utf-8')); n = int(T * SR) + SR; v = np.zeros(n, np.float32); subs = []
    for x in rows:
        y = load(x['file']); t = min(MAXT, max(1.0, x['tempo']))
        if t > 1.001: y = atempo(y, t)
        s = remap(x['start']); i = int(s * SR); v[i:i + len(y)] += y[:n - i]; subs.append((s, s + len(y) / SR, x['es']))
    import pyloudnorm as pyln
    m = pyln.Meter(SR); v *= 10 ** ((-16 - m.integrated_loudness(v)) / 20)   # голос -16 LUFS, как в проекте
    bed = None
    if CFG.get('bed'):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(L / CFG['bed']), '-f', 'f32le', '-ac', '2', '-ar', str(SR), 'pipe:1'], capture_output=True, check=True).stdout
        bed = np.frombuffer(raw, '<f4').reshape(-1, 2).copy()
    for k in (() if bed is not None else ('music', 'sfx', 'amb')):
        p = L / CFG.get('stems', 'sound/out/full') / f'{k}.wav'
        if not p.exists(): continue
        x, sr = sf.read(str(p), dtype='float32'); assert sr == SR, (p, sr)
        if x.ndim == 1: x = np.stack([x, x], 1)
        if bed is None: bed = x
        else: k2 = min(len(bed), len(x)); bed = bed[:k2] + x[:k2]
    f = int(.02 * SR); parts = []
    for a, b in PIECES:
        p = bed[int(a * SR):int(b * SR)].copy(); r = np.linspace(0, 1, f)[:, None]; p[:f] *= r; p[-f:] *= r[::-1]; parts.append(p)
    bed = np.concatenate(parts); k2 = min(len(bed), int(T * SR))
    bed_g = CFG.get('bed_gain_db', 0.0); mix = bed[:k2] * 10 ** (bed_g / 20) + v[:k2, None]
    sf.write(str(O / 'mix_pre.wav'), mix, SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(O / 'mix_pre.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:linear=true', '-ar', str(SR), '-c:a', 'pcm_s24le', str(O / 'mix_es.wav')], check=True)
    (O / 'mix_pre.wav').unlink()
    nm = CFG.get('name', L.name); out = O / f'{nm}_es.mp4'
    look = 'crop=iw*0.96:ih*0.96,scale=1920:1080:flags=lanczos,eq=saturation=1.08:contrast=1.03:gamma=0.98,colorbalance=rs=0.03:bs=-0.03:rm=0.02:bm=-0.02'
    if out.exists() and CFG.get('reuse_video', True):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out), '-i', str(O / 'mix_es.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', str(O / 'tmp.mp4')], check=True)
        (O / 'tmp.mp4').replace(out)
    else:
        fc = ''.join(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];' for i, (a, b) in enumerate(PIECES)) + ''.join(f'[v{i}]' for i in range(len(PIECES))) + f'concat=n={len(PIECES)}:v=1:a=0,{look}[v]'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(L / CFG['video']), '-i', str(O / 'mix_es.wav'), '-filter_complex', fc, '-map', '[v]', '-map', '1:a',
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '320k', '-shortest', str(out)], check=True)
    subs.sort()
    with open(O / f'{nm}_es.srt', 'w', encoding='utf-8') as fo:
        for i, (a, b, t) in enumerate(subs, 1): fo.write(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n')
    print('->', out)

if __name__ == '__main__':
    {'synth': do_synth, 'mix': do_mix}[sys.argv[2]]()
