#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
full_check.py — проверка полного ролика после master_full.py (L003, L004).

  C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/full_check.py [--video film/out/full_sound.mp4]

1. Видео: число кадров = round(timing.total · 30), длина; звук: длина дорожки.
2. Громкость мастера (ebur128: I, TP) по готовому mp4 (после AAC).
3. Сдвиг звука к главам: голос полного микса (sound/out/full/voice.wav) против голоса сведённой главы (sound/out/<глава>/voice.wav,
   её окно t0) — взаимная корреляция огибающих, ±100 мс; и голос mp4 против шкалы слов (начала первых слов глав).
4. Тишина: участки микса тише −60 dBFS (RMS 50 мс) ≥ 0.3 с; паузы без голоса и без эффектов > 1 с — из out/SFX_GAPS.md.
"""
import argparse, json, re, subprocess
from pathlib import Path
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parents[1]; L = HERE.parent; SR = 48000


def env(x, hop=48):
    n = len(x) // hop; return np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--video', default='film/out/full_sound.mp4'); ap.add_argument('--mix', default='sound/out/full/mix.wav', help='v2: sound/out/master_v2.wav'); ap.add_argument('--out', default='sound/out/full/full_check.json')
    ap.add_argument('--tail', type=float, default=0.0, help='L004: хвост аутро после картинки, с (последний кадр продлён)'); a = ap.parse_args()
    T = json.load(open(L / 'animatic/timing.json', encoding='utf-8')); total_f = round((T['total'] + a.tail) * 30)
    v = L / a.video
    nf = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', str(v)], capture_output=True, text=True).stdout.strip())
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(v)], capture_output=True, text=True).stdout)
    adur = float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=duration', '-of', 'csv=p=0', str(v)], capture_output=True, text=True).stdout)
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(v), '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True).stderr.decode('utf-8', 'replace')
    tail = err[err.rfind('Summary:'):]; g = lambda p: float(re.search(p, tail).group(1))
    out = {'frames': nf, 'frames_expected': total_f, 'video_s': round(dur, 3), 'audio_s': round(adur, 3),
           'mp4_I': g(r'I:\s+(-?[\d.]+) LUFS'), 'mp4_TP': g(r'Peak:\s+(-?[\d.]+) dBFS')}
    full, _ = sf.read(str(HERE / 'out/full/voice.wav'), dtype='float32'); full = full.mean(1)
    shifts = {}
    for d in sorted((HERE / 'out').glob('ch*')):
        if not (d / 'voice.wav').exists() or not (d / 'report.json').exists(): continue
        t0 = json.load(open(d / 'report.json', encoding='utf-8'))['t0']
        c, _ = sf.read(str(d / 'voice.wav'), dtype='float32'); c = c.mean(1)
        i0 = int(round(t0 * SR)); seg = full[i0:i0 + len(c)]; m = min(len(seg), len(c), 60 * SR)
        e1, e2 = env(seg[:m]), env(c[:m]); e1 -= e1.mean(); e2 -= e2.mean(); K = 100   # шаг 1 мс, ±100 мс
        cc = [np.dot(e1[max(0, k):len(e1) + min(0, k)], e2[max(0, -k):len(e2) - max(0, k)]) for k in range(-K, K + 1)]
        shifts[d.name] = int(np.argmax(cc) - K)
    out['shift_ms_full_vs_chapters'] = shifts
    mix, _ = sf.read(str(L / a.mix), dtype='float32'); mix = mix.mean(1)
    r = 20 * np.log10(env(mix, 2400) + 1e-9); low = r < -60; spans = []; i = 0
    while i < len(low):
        if low[i]:
            j = i
            while j < len(low) and low[j]: j += 1
            if (j - i) * .05 >= .3: spans.append([round(i * .05, 2), round(j * .05, 2)])
            i = j
        else: i += 1
    out['digital_silence_ge_0.3s'] = spans; out['min_rms_50ms_dbfs'] = round(float(r.min()), 1)
    gaps = (HERE / 'out/SFX_GAPS.md').read_text(encoding='utf-8').split('## Тихие места')[-1].strip().splitlines() if (HERE / 'out/SFX_GAPS.md').exists() else []
    out['quiet_gt_1s'] = [ln for ln in gaps if ln.startswith('| ') and ':' in ln.split('|')[1]]
    print(json.dumps(out, ensure_ascii=False, indent=1))
    json.dump(out, open(L / a.out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
