#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check_classes.py — все ли классы звука листа (cues.json) есть в палитре записей или в синтезе. --list — напечатать доступные классы.
  C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/check_classes.py [--list] [--cues sound/cues.json]   (из production/L004)"""
import argparse, json, sys, collections
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(HERE))
import synth  # noqa: E402
ap = argparse.ArgumentParser(); ap.add_argument('--list', action='store_true'); ap.add_argument('--cues', default=str(HERE / 'cues.json')); a = ap.parse_args()
rec = json.load(open(HERE / 'palette_rec.json', encoding='utf-8'))
have = set(rec) | set(synth.GEN) | {'type.run', 'keyboard'}
if a.list: print(' '.join(sorted(k for k in have if not k.startswith('amb.')))); sys.exit(0)
C = json.load(open(a.cues, encoding='utf-8'))['cues']; cnt = collections.Counter(c['snd'] for c in C)
bad = {k: v for k, v in cnt.items() if k not in have}
print(f'классов в листе: {len(cnt)}, звуков: {len(C)}; нет ни записи, ни синтеза: {bad or "—"}')
sys.exit(1 if bad else 0)
