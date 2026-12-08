# -*- coding: utf-8 -*-
"""f0_pyin.py <mp3 …> — высота тона через librosa.pyin (запускать из C:/dev/tools/sound-venv). Печатает JSON {путь: статистика}.
Разброс в полутонах от медианы: sd и размах 5–95 перцентиль. Вызывается из vg_test.py."""
import json, sys, warnings
import numpy as np, librosa
warnings.filterwarnings('ignore')
res = {}
for p in sys.argv[1:]:
    y, sr = librosa.load(p, sr=16000, mono=True)
    f0, vf, vp = librosa.pyin(y, fmin=55, fmax=400, sr=sr, frame_length=1024, hop_length=160)
    f = f0[vf & ~np.isnan(f0)]; f = f[f < 370]                      # у потолка — шипящие, не голос
    if len(f) < 20: res[p] = None; continue
    st = 12 * np.log2(f / np.median(f)); p5, p95 = np.percentile(st, [5, 95])
    res[p] = {'f0_median_hz': round(float(np.median(f)), 1), 'f0_sd_st': round(float(st.std()), 2), 'f0_range_st': round(float(p95 - p5), 2),
              'voiced_s': round(len(f) * 0.01, 2)}
print(json.dumps(res))
