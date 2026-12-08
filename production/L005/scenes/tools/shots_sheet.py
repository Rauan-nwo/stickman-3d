# -*- coding: utf-8 -*-
"""Лист планов: по каждому mp4 в папке — кадры 0, +3, середина, события (--ev n:кадр,…) и последний, строкой с подписью.
  python shots_sheet.py <папка shots> <out.jpg> [--only 9,13,15] [--w 300]"""
import glob, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]
only = set(sys.argv[sys.argv.index('--only') + 1].split(',')) if '--only' in sys.argv else None
w = int(sys.argv[sys.argv.index('--w') + 1]) if '--w' in sys.argv else 300; h = w * 9 // 16
try: font = ImageFont.truetype('C:/Windows/Fonts/bahnschrift.ttf', 15)
except Exception: font = ImageFont.load_default()
rows = []
for f in sorted(glob.glob(os.path.join(d, '*.mp4')), key=lambda p: int(os.path.basename(p).split('.')[0])):
    n = os.path.basename(f).split('.')[0]
    if only and n not in only: continue
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3); N = len(F)
    idx = sorted(set([0, min(3, N - 1), N // 3, N // 2, 2 * N // 3, N - 1]))
    rows.append((n, N, [(i, Image.fromarray(F[i])) for i in idx]))
cols = max(len(r[2]) for r in rows)
S = Image.new('RGB', (60 + cols * (w + 4), len(rows) * (h + 20) + 4), (18, 18, 22)); D = ImageDraw.Draw(S)
for r, (n, N, ims) in enumerate(rows):
    y = 4 + r * (h + 20); D.text((4, y + h // 2), f'#{n}', fill=(255, 230, 170), font=font)
    for c, (i, im) in enumerate(ims):
        x = 60 + c * (w + 4); S.paste(im, (x, y + 18)); D.text((x + 2, y + 1), f'f{i}/{N}', fill=(200, 200, 200), font=font)
S.save(out, quality=88); print(out, S.size)
