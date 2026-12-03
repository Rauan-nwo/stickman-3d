# Открытость рта по кадрам для каждого героя в кадре (RAY), из огибающих реплик по timeline.json
import json, subprocess, numpy as np
TL = json.load(open('timeline.json', encoding='utf-8')); FPS = 30; N = int(TL['dur'] * FPS) + 2
out = {}
for who in ['RAY']:
    tr = np.zeros(N)
    for lid, l in TL['lines'].items():
        if l['who'] != who: continue
        raw = subprocess.run(['ffmpeg', '-v', '0', '-i', f'voice/{lid}.mp3', '-f', 's16le', '-ac', '1', '-ar', '24000', '-'], capture_output=True).stdout
        x = np.frombuffer(raw, np.int16) / 32768.0; hop = 24000 // FPS
        e = np.array([np.sqrt((x[i:i + hop] ** 2).mean()) for i in range(0, len(x) - hop, hop)])
        k = np.clip((20 * np.log10(e + 1e-6) + 42) / 26, 0, 1); k = np.convolve(k, [.25, .5, .25], 'same')
        i = int(round(l['t'] * FPS)); tr[i:i + len(k)] = np.maximum(tr[i:i + len(k)], k[:N - i])
    out[who] = np.round(tr, 2).tolist()
json.dump(out, open('lips.json', 'w')); print('ok', {k: int((np.array(v) > .06).sum()) for k, v in out.items()})
