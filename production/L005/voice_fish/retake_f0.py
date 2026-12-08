# -*- coding: utf-8 -*-
"""retake_f0.py — передубль строк рассказчика с тяжёлой меткой ([serious]/[shocked]/[sad]/[soft tone]/[mysterious]),
которые Engaging Storyteller прочёл в высоком «вопросительном» регистре (медиана f0 строки > LIMIT Гц при медиане
рассказчика ~140). До N новых дублей; берётся самый низкий по f0 дубль из чистых (whisper base.en, sim ≥ 0.95, без утечки).

  python production/L005/voice_fish/retake_f0.py [LIMIT=175] [N=3]          — найти и передублить
  python production/L005/voice_fish/retake_f0.py --list [LIMIT=175]        — только список
"""
import os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fish_voice as F, liveliness as LV

HEAVY = ('[serious]', '[shocked]', '[sad]', '[soft tone]', '[mysterious]')


def f0(path):
    x = LV.trim_edges(LV.dec16(F.trimmed(path))); v = LV.yin(x); v = v[v > 0]
    return float(np.median(v)) if len(v) >= 15 else 0.0


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    limit = float(a[0]) if a else 175.0; n = int(a[1]) if len(a) > 1 else 3
    rows = F.load('en'); takes = F.load_takes('en')
    todo = [(r, f0(takes[str(r['line'])]['path'])) for r in rows if r['speaker'] == 'NARRATOR' and any(t in r['directed'] for t in HEAVY)]
    todo = [(r, f) for r, f in todo if f > limit]
    print('heavy narrator lines above', limit, 'Hz:', [(r['line'], round(f)) for r, f in todo], flush=True)
    if '--list' in sys.argv: sys.exit(0)
    for r, f in todo:
        t = takes[str(r['line'])]; cands = [(f, t['score'])]
        for k in range(20, 20 + n):
            s = F.check('en', r, F.take_path(r, k)); fk = f0(s['path'])
            print(f"  line {r['line']} take {k}: f0 {fk:.0f} sim {s['sim']} leak {s['leak']} bad {s['bad']}", flush=True)
            if s['sim'] >= 0.95 and not s['leak'] and not s['bad']: cands.append((fk, s))
            if fk and fk <= 150 and s['sim'] >= 0.95 and not s['bad']: break
        fb, sb = min(cands, key=lambda c: c[0] or 1e9)
        t['path'] = sb['path']; t['score'] = sb; F.save_takes('en', takes)
        print(f"line {r['line']}: {f:.0f} -> {fb:.0f} Hz ({os.path.basename(sb['path'])})", flush=True)
