# tools/strips59.py — ленты движения правленых планов (биты 5–9) из видео главы: по N кадров на план в ряд + кадр на ключевом слове
#   python strips59.py <video> <out.jpg> <№,№,…> [N=8] [--at t1,t2,…]  (времена фильма; кадр 0 видео = 6:34.9)
import sys, re, subprocess, os, tempfile
from PIL import Image, ImageDraw, ImageFont
T0 = 394.9
V, OUT, sel = sys.argv[1], sys.argv[2], [int(s) for s in sys.argv[3].split(',') if s]
N = int(sys.argv[4]) if len(sys.argv) > 4 and not sys.argv[4].startswith('--') else 8
ats = [float(s) for s in sys.argv[sys.argv.index('--at') + 1].split(',')] if '--at' in sys.argv else []
src = open(os.path.join(os.path.dirname(__file__), '..', '..', 'animatic', 'shotlist.md'), encoding='utf-8').read()
rows = {int(n): (int(a) * 60 + float(b), int(c) * 60 + float(d)) for n, a, b, c, d in re.findall(r'^\| (\d+) \| (\d+):([\d.]+)–(\d+):([\d.]+) \|', src, re.M)}
w, h = 320, 180; F = ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf', 14)
def grab(t):
    f = tempfile.mktemp(suffix='.jpg'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t - T0:.3f}', '-i', V, '-frames:v', '1', '-vf', f'scale={w}:{h}', f], check=True)
    im = Image.open(f).convert('RGB'); os.remove(f); d = ImageDraw.Draw(im); d.rectangle([0, 0, 70, 16], fill=(0, 0, 0)); d.text((2, 1), f'{int(t // 60)}:{t % 60:04.1f}', font=F, fill=(255, 230, 180)); return im
lines = [[grab(a + (b - a) * (i + .5) / N) for i in range(N)] for n in sel for a, b in [rows[n]]]
if ats: lines += [[grab(t) for t in ats[i:i + N]] for i in range(0, len(ats), N)]
S = Image.new('RGB', (N * w, len(lines) * h), (20, 20, 20))
for r, L in enumerate(lines):
    for c, im in enumerate(L): S.paste(im, (c * w, r * h))
S.save(OUT, quality=85); print(OUT, len(lines))
