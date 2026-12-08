# -*- coding: utf-8 -*-
# tools/sheets25.py — листы 2,5D-тестов L005: (1) кадрирование D2 — начало/конец каждого движения плейта (--ends), (2) ленты тестовых роликов
#   python -X utf8 production/L005/film/tools/sheets25.py --ends [плейт ...]     -> out/test25d/<плейт>_ends.jpg  (4×4: движение — пара начало|конец)
#   python -X utf8 production/L005/film/tools/sheets25.py --mp4 [плейт ...]      -> out/test25d/<плейт>.mp4 + <плейт>_sheet.jpg (кадры 0, 15, 45, 75, 89 каждого движения)
import os, sys, subprocess, glob
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(D, '../../../..')); OUT = os.path.join(D, '../out/test25d')
HTML = os.path.join(D, '../entries/test25d/out/film.html'); SLOT = ['node', os.path.join(ROOT, 'production/L001/film/slots.mjs'), '--', 'node', os.path.join(ROOT, 'engine/tools/render.mjs')]
PLATES = ['hunt_office', 'bache', 'comex_board', 'boca', 'town80', 'smelter', 'living71', 'congress']
NSC = {'hunt_office': 3}
args = [a for a in sys.argv[1:] if not a.startswith('--')] or PLATES
f = ImageFont.truetype('arial.ttf', 22)
os.makedirs(os.path.join(OUT, 'ends'), exist_ok=True); os.makedirs(os.path.join(OUT, 'frames'), exist_ok=True)
for p in args:
    if '--ends' in sys.argv:
        pre = os.path.join(OUT, 'ends', p)
        subprocess.run(SLOT + [HTML, pre, '--stills', ','.join(map(str, range(16))), '--set', 'ends=1', '--set', 'only=' + p], check=True, capture_output=True)
        sh = Image.new('RGB', (1920, 1080))
        for i in range(16):
            im = Image.open(f'{pre}-{i:04d}.jpg').resize((480, 270), Image.LANCZOS); sh.paste(im, ((i % 4) * 480, (i // 4) * 270))
        sh.save(os.path.join(OUT, f'{p}_ends.jpg'), quality=88); print(p, 'ends')
    if '--mp4' in sys.argv:
        mp4 = os.path.join(OUT, p + '.mp4')
        subprocess.run(SLOT + [HTML, mp4, '--set', 'only=' + p], check=True, capture_output=True)
        n = NSC.get(p, 2); fr = [s * 90 + k for s in range(n) for k in (0, 15, 45, 75, 89)]
        pre = os.path.join(OUT, 'frames', p)
        subprocess.run(SLOT + [HTML, pre, '--stills', ','.join(map(str, fr)), '--set', 'only=' + p], check=True, capture_output=True)
        cols = 5; sh = Image.new('RGB', (cols * 384, n * 216 + n * 26), (20, 20, 20)); d = ImageDraw.Draw(sh)
        for i, F in enumerate(fr):
            im = Image.open(f'{pre}-{F:04d}.jpg').resize((384, 216), Image.LANCZOS); x, y = (i % cols) * 384, (i // cols) * 242
            sh.paste(im, (x, y + 26)); d.text((x + 6, y + 2), f'f{F} ({F / 30:.2f}s)', fill=(255, 230, 150), font=f)
        sh.save(os.path.join(OUT, f'{p}_sheet.jpg'), quality=88); print(p, 'mp4 + sheet')
