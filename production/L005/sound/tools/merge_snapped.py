#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
merge_snapped.py — L003: лист звука всего фильма из листов частей, подогнанных к картинке (do_chapter -> snap_cues -> out/<часть>/cues_chapter.json).
Звук в окне части [F0, F1) берётся из листа этой части (сдвиги snap_cues), остальное — из cues.json. Результат — out/cues_snapped.json
для master_full.py --cues (иначе мастер сводит по несдвинутому листу).

  python -X utf8 sound/tools/merge_snapped.py [--parts stage_ch0_4,ch5_9,ch10_14]     (из production/L005)
"""
import argparse, json
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]; L = HERE.parent
ap = argparse.ArgumentParser(); ap.add_argument('--parts', default='stage_ch0_4,ch5_9,ch10_14'); a = ap.parse_args()
C = json.load(open(HERE / 'cues.json', encoding='utf-8')); win = []
for p in a.parts.split(','):
    F = json.load(open(L / 'film/out' / f'{p}.frames.json')); P = json.load(open(HERE / 'out' / p / 'cues_chapter.json', encoding='utf-8'))
    win.append((F['F0'] / 30, F['F1'] / 30, {c['id']: c for c in P['cues']}))
moved = 0; out = []
for c in C['cues']:
    for t0, t1, m in win:
        if t0 <= c['t'] < t1 and c['id'] in m:
            if m[c['id']]['t'] != c['t']: moved += 1
            c = m[c['id']]; break
    out.append(c)
C['cues'] = sorted(out, key=lambda c: c['t'])
json.dump(C, open(HERE / 'out' / 'cues_snapped.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(f'звуков {len(out)}, сдвинуто по картинке {moved} -> sound/out/cues_snapped.json')
