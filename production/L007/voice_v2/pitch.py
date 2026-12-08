# -*- coding: utf-8 -*-
"""pitch.py — тон рассказчика по битам, старая и новая озвучка (pyin). Запуск: C:/dev/tools/sound-venv/Scripts/python.exe pitch.py
Пишет out/pitch.json: бит -> {old/new: медиана Гц, разброс 10–90 % в полутонах, sd полутонов}."""
import json, os
import numpy as np, librosa
D = os.path.dirname(os.path.abspath(__file__)); L7 = os.path.normpath(os.path.join(D, '..'))
SR = 16000


def f0_stats(y):
    f0, vf, _ = librosa.pyin(y, fmin=60, fmax=300, sr=SR, frame_length=1024, hop_length=256)
    f = f0[vf & ~np.isnan(f0)]
    if len(f) < 20: return None
    st = 12 * np.log2(f / np.median(f))
    return {'median_hz': round(float(np.median(f)), 1), 'range_st_10_90': round(float(np.percentile(st, 90) - np.percentile(st, 10)), 2),
            'sd_st': round(float(st.std()), 2)}


def seg(path, spans):
    y, _ = librosa.load(path, sr=SR, mono=True)
    return np.concatenate([y[int(a * SR):int(b * SR)] for a, b in spans if b > a])


res = {}
s1o = [x for x in json.load(open(os.path.join(L7, 'scene1/voice/lines.json'), encoding='utf-8')) if 'line' in x]
s1n = [x for x in json.load(open(os.path.join(D, 'scene1_lines.json'), encoding='utf-8')) if 'line' in x]
for b in (0, 1):
    res[b] = {'old': f0_stats(seg(os.path.join(L7, 'scene1/voice/scene1_voice.wav'), [(x['start'], x['end']) for x in s1o if x['beat'] == b])),
              'new': f0_stats(seg(os.path.join(D, 'scene1_voice.wav'), [(x['start'], x['end']) for x in s1n if x['beat'] == b]))}
vo = json.load(open(os.path.join(L7, 'voice/lines.json'), encoding='utf-8'))['lines']
vn = json.load(open(os.path.join(D, 'lines.json'), encoding='utf-8'))['lines']
for b in range(2, 14):
    res[b] = {'old': f0_stats(seg(os.path.join(L7, f'voice/beat{b:02d}.wav'), [(x['start'], x['end']) for x in vo if x['beat'] == b])),
              'new': f0_stats(seg(os.path.join(D, f'beat{b:02d}.wav'), [(x['start'], x['end']) for x in vn if x['beat'] == b]))}
    print(b, res[b], flush=True)
json.dump(res, open(os.path.join(D, 'out', 'pitch.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
