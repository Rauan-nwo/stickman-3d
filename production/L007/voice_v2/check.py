# -*- coding: utf-8 -*-
"""check.py — проверка v2: длины против старых, начала строк, пики, whisper по готовым lines/NNN.wav и по film_voice_v2.wav -> out/check.json"""
import json, os, sys, subprocess
import numpy as np
import v2_voice as W
V = W.V; D = W.D; L7 = W.L7
dur = lambda p: len(W.wav_read(p)) / W.SR
res = {'lengths': {}, 'lines': {}}
pairs = [('scene1_voice.wav', 'scene1/voice/scene1_voice.wav')] + [(f'beat{b:02d}.wav', f'voice/beat{b:02d}.wav') for b in range(2, 14)]
for new, old in pairs:
    a, b = dur(os.path.join(D, new)), dur(os.path.join(L7, old)); res['lengths'][new] = {'new': round(a, 3), 'old': round(b, 3), 'diff': round(a - b, 4)}
fv = dur(os.path.join(D, 'film_voice_v2.wav')); res['film_voice_v2'] = {'dur': round(fv, 3), 'old_sum': round(dur(os.path.join(L7, 'scene1/voice/scene1_voice.wav')) + dur(os.path.join(L7, 'voice/film_voice_2_13.wav')), 3)}
for f in ['scene1_voice.wav', 'film_voice_v2.wav'] + [f'beat{b:02d}.wav' for b in range(2, 14)]:
    I, P = V.loud(os.path.join(D, f)); res.setdefault('loud', {})[f] = {'lufs': I, 'peak_dbtp': P}
OL, _ = W.old_lines(); M = {m['n']: m for m in W.load_marks()}
s1 = [x for x in json.load(open(os.path.join(D, 'scene1_lines.json'), encoding='utf-8')) if 'line' in x]
nl = {x['line']: x for x in s1 + json.load(open(os.path.join(D, 'lines.json'), encoding='utf-8'))['lines']}
for n in range(1, 193):
    p = os.path.join(D, 'lines', f'{n:03d}.wav'); hyp = ' '.join(w for w, _, _ in V.asr(p, W.PROMPT))
    res['lines'][n] = {'start_diff': round(nl[n]['start'] - OL[n]['start'], 3), 'end_over_old': round(nl[n]['end'] - OL[n]['end'], 3),
                       'diff': V.diff_of(W.ref(M[n]['text']), hyp), 'asr': hyp}
    if res['lines'][n]['diff']: print(n, res['lines'][n]['diff'], '|', hyp, flush=True)
hyp = ' '.join(w for w, _, _ in V.asr(os.path.join(D, 'film_voice_v2.wav'), W.PROMPT))
res['film_diff'] = V.diff_of(' '.join(W.ref(M[n]['text']) for n in range(1, 193)), hyp)
json.dump(res, open(os.path.join(D, 'out', 'check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps({k: res[k] for k in ('lengths', 'film_voice_v2', 'loud')}, indent=0))
print('max |start diff|', max(abs(x['start_diff']) for x in res['lines'].values()), 'max over', max(x['end_over_old'] for x in res['lines'].values()))
print('film diff', len(res['film_diff']), res['film_diff'][:30])
