# -*- coding: utf-8 -*-
"""finish.py — (1) перенормировка сэмплов в −16 LUFS (усиление + лимитер −1.5 dBFS; loudnorm на 1–3 с не добирает), клиппинг сырья;
(2) cast_reel.mp3 + cast_reel.txt по cast.json; (3) реплики сцены 1 рекомендованными голосами -> ../scene1/voice/chars/*.wav + chars.json"""
import json, os, re, subprocess, sys
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import vglib as G
V = G.V; SR = V.SR
C = json.load(open(os.path.join(D, 'candidates.json'), encoding='utf-8'))
CAST = json.load(open(os.path.join(D, 'cast.json'), encoding='utf-8'))
S = os.path.join(D, 'samples'); CHK = json.load(open(os.path.join(S, 'check.json'), encoding='utf-8'))

def to_lufs(x, target):
    tmp = os.path.join(V.OUT, '_t.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', tmp], input=x.astype(np.float32).tobytes(), check=True)
    I, _ = G.loud(tmp); os.remove(tmp)
    return f'volume={target - I:.2f}dB,alimiter=limit={10 ** (-1.5 / 20):.4f}:attack=2:release=50:level=disabled'

def write(x, af, out, codec):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', af, *codec, out], input=x.astype(np.float32).tobytes(), check=True)

def cut(raw):
    x = V.dec(raw); a, b, _, _ = V.trim_bounds(x); y = x[a:b].copy(); f = int(.008 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return x, y

# (1) сэмплы
for fn, r in CHK.items():
    h = C[r['hero']]; raw = G.synth(h['text'], r['id']); x, y = cut(raw)
    r['raw_clip_samples'] = int((np.abs(x) >= 0.999).sum())
    write(y, to_lufs(y, -16), os.path.join(S, fn), ['-b:a', '192k'])
    r['lufs'], r['peak'] = G.loud(os.path.join(S, fn))
json.dump(CHK, open(os.path.join(S, 'check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for fn, r in CHK.items(): print(f"{fn:28} {r['lufs']:6.1f} LUFS pk {r['peak']:5.1f} clip={r['raw_clip_samples']}")

# (2) ролик каста
parts, t, rows = [], 0.0, []
for hero in CAST['order']:
    c = CAST[hero]; p = os.path.join(S, c['sample']); y = V.dec(p)
    parts.append(np.zeros(int(.7 * SR))); t += .7
    rows.append(f"{t:6.2f}–{t + len(y) / SR:6.2f}  {C[hero]['label']} — {c['name']}  ({c['sample']})"); parts.append(y); t += len(y) / SR
parts.append(np.zeros(int(.5 * SR)))
write(np.concatenate(parts), 'anull', os.path.join(D, 'cast_reel.mp3'), ['-b:a', '192k'])
open(os.path.join(D, 'cast_reel.txt'), 'w', encoding='utf-8').write('cast_reel.mp3 — перед каждым героем 0,7 с тишины (имя не звучит)\n' + '\n'.join(rows) + '\n')
print('\n'.join(rows))

# (3) реплики сцены 1
LINES = [  # герой, текст с метками, целевой LUFS (крик −16, тихое ниже — чтобы в миксе шёпот оставался шёпотом)
    ('CROWD1', '<emotion value="excited"/><volume ratio="1.6"/>One fifty-five! Who\'s selling?', -16),
    ('CROWD2', '<emotion value="excited"/><volume ratio="1.6"/>Fifty-six! I\'ll take fifty-six!', -16),
    ('FISK', '<emotion value="excited"/><volume ratio="1.6"/>Buy! Take all of it! She\'s going to two hundred!', -16),
    ('GOULD', '<emotion value="calm"/><volume ratio="0.55"/><speed ratio="0.9"/>Sell.', -23),
    ('BROKER_GOULD', '<emotion value="anxious"/><volume ratio="0.7"/>...All of it, sir?', -20),
    ('GOULD', '<emotion value="calm"/><volume ratio="0.55"/><speed ratio="0.9"/>Quietly.', -23),
    ('FISK', C['FISK']['text'], -16),
]
CH = os.path.normpath(os.path.join(D, '..', 'scene1', 'voice', 'chars')); os.makedirs(CH, exist_ok=True)
out = []
for i, (hero, text, tgt) in enumerate(LINES, 1):
    c = CAST[hero]; best = None
    for take in ('', '2', '3'):
        raw = G.synth(text, c['id'], 100, take); x, y = cut(raw)
        heard = ' '.join(w for w, _, _ in V.asr(raw)); d = V.diff_of(G.clean(text), heard)
        if best is None or len(d) < len(best[3]): best = (take, x, y, d, heard)
        if not d: break
    take, x, y, d, heard = best
    fn = f'{i:02d}_{hero.lower()}.wav'; p = os.path.join(CH, fn)
    write(y, to_lufs(y, tgt), p, ['-c:a', 'pcm_s16le']); I, pk = G.loud(p)
    out.append(dict(n=i, file=fn, hero=hero, voice=c['name'], voice_id=c['id'], text=G.clean(text), tagged=text, take=take or '1',
                    dur=round(len(y) / SR, 3), lufs=I, peak=pk, raw_clip_samples=int((np.abs(x) >= 0.999).sum()), asr=heard, asr_diff=d))
    print(fn, out[-1]['dur'], I, pk, heard, d)
json.dump({'_note': 'Реплики героев сцены 1 (scene1/dialogue.md), голоса — voice_cast/cast.json, VoiceGen Cartesia sonic-3.6. WAV 44.1 кГц моно, обрезаны по краям (порог −42 дБ от пика, поля 30/70 мс). Уровни: крики −16 LUFS, брокер −20, шёпот Гулда −23 (относительная громкость для микса). asr_diff — числа whisper пишет цифрами, это не ошибка.', 'lines': out},
          open(os.path.join(CH, '..', 'chars.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(V.balance())
