#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
noise_check.py — нет ли в фоне шипения и синтетического шума (замечание Рауана 2026-11-20: «на фоне слышен шум», гл. 0, ~0:09).

  python -X utf8 sound/tools/noise_check.py sound/out/ch0_1 [--ref film/out/ch0_1_tempbed.wav] [--json out.json]
  (питон sound-venv: numpy, scipy, soundfile)

Слушать модель не может, поэтому меряем. Окна 0.5 с, где диктор молчит (report.json → phrases) и нет атаки эффекта (report.json →
placed), — «паузы». В каждой паузе — сумма без голоса (music + sfx + amb) и отдельно подложка (amb):
  верх 6–16 кГц, dBFS — шипение живёт здесь; у тихого фона по записям после среза 7 кГц ниже −70 dBFS;
  плоскость спектра 100 Гц–6 кГц (0 — тон/структура, 1 — белый шум): синтетический шум (anoisesrc pink/brown, room_tone) ≈ 0.3–0.9,
  записи комнаты/зала после фильтра — < 0.2;
  ровность во времени: разброс громкости по окнам 50 мс (у генератора шума — < 1 дБ, у живой записи — больше).
Сводка по планам — по timing.json. --ref — для сравнения прежняя временная подложка фильма (там был синтетический шум).
"""
import argparse, json, sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
HERE = Path(__file__).resolve().parents[1]; L = HERE.parent


def band_db(x, f0, f1):
    sos = signal.butter(6, [f0, min(f1, SR / 2 - 100)], 'band', fs=SR, output='sos')
    y = signal.sosfilt(sos, x); return 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-12)


def flatness(x):
    f, P = signal.welch(x, SR, nperseg=4096); m = (f >= 100) & (f <= 6000); p = P[m] + 1e-30
    return float(np.exp(np.mean(np.log(p))) / np.mean(p))


def wobble(x):
    n = int(.05 * SR); r = np.sqrt(np.mean(x[:len(x) // n * n].reshape(-1, n) ** 2, axis=1)) + 1e-12
    return float(np.std(20 * np.log10(r)))


def windows(n, phrases, onsets, t0, win=.5):
    out = []; busy = [(a - t0 - .05, b - t0 + .1) for a, b in phrases] + [(o - t0 - .03, o - t0 + .3) for o in onsets]
    t = 0.0
    while t + win <= n / SR:
        if not any(a < t + win and b > t for a, b in busy): out.append(t)
        t += win
    return out


def stats(x, ws, win=.5):
    R = []
    for t in ws:
        seg = x[int(t * SR):int((t + win) * SR)]
        if np.sqrt(np.mean(seg ** 2)) < 1e-7: continue
        R.append({'t': round(t, 2), 'rms': round(20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12), 1), 'hi': round(band_db(seg, 6000, 16000), 1),
                  'flat': round(flatness(seg), 3), 'wob': round(wobble(seg), 2)})
    return R


def summ(R):
    if not R: return {}
    a = lambda k, q: round(float(np.percentile([r[k] for r in R], q)), 3)
    return {'windows': len(R), 'rms_med': a('rms', 50), 'hi_med': a('hi', 50), 'hi_p95': a('hi', 95), 'flat_med': a('flat', 50), 'flat_p95': a('flat', 95), 'wob_med': a('wob', 50)}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--ref', default=None); ap.add_argument('--json', default=None)
    ap.add_argument('--hi-max', type=float, default=-66.0); ap.add_argument('--flat-max', type=float, default=.25)
    a = ap.parse_args(); d = Path(a.dir)
    rep = json.load(open(d / 'report.json', encoding='utf-8')); t0 = rep['t0']
    rd = lambda k: sf.read(str(d / f'{k}.wav'), dtype='float64', always_2d=True)[0].mean(1)
    rest = rd('music') + rd('sfx') + rd('amb'); amb = rd('amb'); mix = rd('mix')
    ws = windows(len(rest), rep['phrases'], [], t0)                                   # паузы речи (эффекты в них есть)
    wq = windows(len(rest), rep['phrases'], [p['t'] for p in rep['placed']], t0)       # паузы речи без атак эффектов
    bed = rd('music') + amb
    out = {'pauses_0.5s': len(ws), 'quiet_pauses_0.5s': len(wq), 'bed_music_amb': summ(stats(bed, ws)), 'amb': summ(stats(amb, ws)),
           'rest_all': summ(stats(rest, ws)), 'rest_quiet': summ(stats(rest, wq)), 'mix': summ(stats(mix, ws))}
    # по планам: подложка (amb) целиком в плане — уровень, верх, плоскость
    T = json.load(open(L / 'animatic/timing.json', encoding='utf-8'))
    shots = []
    for s in T['shots']:
        a0, b0 = s['start'] - t0, s['end'] - t0
        if b0 <= 0 or a0 >= len(amb) / SR: continue
        seg = amb[int(max(0, a0) * SR):int(min(len(amb) / SR, b0) * SR)]
        if len(seg) < SR * .3: continue
        shots.append({'n': s['n'], 'loc': s['loc'], 'amb_rms': round(20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12), 1), 'amb_hi': round(band_db(seg, 6000, 16000), 1),
                      'amb_flat': round(flatness(seg), 3)})
    out['shots'] = shots
    # уровни по планам (RMS, dBFS) — голос, музыка, эффекты, подложка; «голос − остальное» по плану
    stem = {k: rd(k) for k in ('voice', 'music', 'sfx')}; stem['amb'] = amb
    lv = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12), 1)
    md = ['# Уровни по планам (RMS за план, dBFS)', '', '| план | место | голос | музыка | эффекты | подложка | голос − остальное |', '|---|---|---|---|---|---|---|']
    for s in T['shots']:
        a0, b0 = s['start'] - t0, s['end'] - t0
        if b0 <= 0 or a0 >= len(amb) / SR: continue
        i0, i1 = int(max(0, a0) * SR), int(min(len(amb) / SR, b0) * SR)
        if i1 - i0 < SR * .3: continue
        v = {k: lv(x[i0:i1]) for k, x in stem.items()}; r = lv(stem['music'][i0:i1] + stem['sfx'][i0:i1] + amb[i0:i1])
        md.append(f"| {s['n']} | {s['loc']} | {v['voice']} | {v['music']} | {v['sfx']} | {v['amb']} | {round(v['voice'] - r, 1) if v['voice'] > -60 else '— (без голоса)'} |")
    (d / 'LEVELS.md').write_text(chr(10).join(md) + chr(10), encoding='utf-8')
    if a.ref:
        x, sr = sf.read(a.ref, dtype='float64', always_2d=True); x = x.mean(1)
        if sr != SR: x = signal.resample_poly(x, SR, sr)
        out['ref'] = {'file': a.ref, **summ(stats(x, ws))}
    r = out['amb']; hi_sh = max((s_['amb_hi'] for s_ in shots), default=-200)
    ok = bool(bool(r) and r['hi_p95'] <= a.hi_max and r['flat_p95'] <= a.flat_max and hi_sh <= a.hi_max)
    out['verdict'] = {'ok': ok, 'rule': f'подложка в паузах речи и по каждому плану: верх 6–16 кГц ≤ {a.hi_max} dBFS, плоскость 100 Гц–6 кГц p95 ≤ {a.flat_max}'}
    print(json.dumps({k: v for k, v in out.items() if k != 'shots'}, ensure_ascii=False))
    worst = sorted(shots, key=lambda s: -s['amb_hi'])[:5]
    print('планы с самым ярким верхом подложки:', ' '.join(f"#{s['n']} {s['loc']} hi {s['amb_hi']} flat {s['amb_flat']}" for s in worst))
    if a.json: json.dump(out, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
