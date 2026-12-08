# -*- coding: utf-8 -*-
"""Листы проверки 3D-сцен L005.
  python sheet.py contact <video.mp4> <out.jpg> [--every 5] [--w 384] [--cols 6]
      каждый N-й кадр + первый и последний, подпись «кадр / секунда» (покадровая проверка по QA_CHECKLIST).
  python sheet.py pair <out.jpg> <plate.png> <img1> [<img2> ...] [--w 640] [--cols 3]
      рисованный плейт рядом с кадрами 3D (сверка грейда, тёплого света, дымки — QA D20).
"""
import subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def font(sz):
    for f in ['C:/Windows/Fonts/bahnschrift.ttf', 'C:/Windows/Fonts/arial.ttf']:
        try: return ImageFont.truetype(f, sz)
        except Exception: pass
    return ImageFont.load_default()

def arg(name, d):
    return type(d)(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else d

def frames(path, w):
    h = w * 9 // 16
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.uint8).reshape(-1, h, w, 3)

def grid(tiles, labels, cols, w, out):
    h = tiles[0].height; rows = (len(tiles) + cols - 1) // cols
    S = Image.new('RGB', (cols * w + (cols + 1) * 4, rows * (h + 22) + 4), (18, 18, 22)); d = ImageDraw.Draw(S); f = font(16)
    for i, (t, lab) in enumerate(zip(tiles, labels)):
        x = 4 + (i % cols) * (w + 4); y = 4 + (i // cols) * (h + 22)
        S.paste(t, (x, y + 20)); d.text((x + 2, y + 1), lab, fill=(255, 230, 170), font=f)
    S.save(out, quality=90); print(out, S.size)

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'contact':
        v, out = sys.argv[2], sys.argv[3]; every, w, cols = arg('--every', 5), arg('--w', 384), arg('--cols', 6)
        F = frames(v, w); idx = sorted(set(list(range(0, len(F), every)) + [len(F) - 1]))
        grid([Image.fromarray(F[i]) for i in idx], [f'f{i}  {i / 30:.2f}s' for i in idx], cols, w, out)
    elif mode == 'pair':
        out = sys.argv[2]; files = [a for a in sys.argv[3:] if not a.startswith('--') and not a.replace('.', '').isdigit()]
        w, cols = arg('--w', 640), arg('--cols', 3)
        tiles = [Image.open(f).convert('RGB').resize((w, w * 9 // 16), Image.LANCZOS) for f in files]
        grid(tiles, ['ПЛЕЙТ ' + files[0].split('/')[-1]] + [f.split('/')[-1] for f in files[1:]], cols, w, out)
