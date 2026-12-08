# tools/stills_b10_14.py — стиллы планов битов 10–14 до рендера: начало, события, середина, конец каждого плана -> лист out/stills_b10_14/<имя>.jpg
#   python -X utf8 production/L006/film/tools/stills_b10_14.py 164,165,166 [--name b10] [--ev]
# --ev: кадры на каждом событии (+0.1 с) вместо середины. Нужна собранная entries/ch10-14/out/film.html.
import json, os, sys, subprocess, glob
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); FILM = os.path.dirname(D); L = os.path.dirname(FILM); ROOT = os.path.dirname(os.path.dirname(L))
TM = json.load(open(os.path.join(L, 'animatic', 'timing.json'), encoding='utf-8')); SH = {s['n']: s for s in TM['shots']}
T0 = SH[164]['start']
ns = [int(x) for x in sys.argv[1].split(',')]; name = sys.argv[sys.argv.index('--name') + 1] if '--name' in sys.argv else 'sheet'; EV = '--ev' in sys.argv
OUT = os.path.join(FILM, 'out', 'stills_b10_14', name); os.makedirs(OUT, exist_ok=True)
for f in glob.glob(os.path.join(OUT, '*.jpg')): os.remove(f)
pts = []
for n in ns:
    s = SH[n]; ts = [s['start'] + .05]
    ts += [e['t'] + .12 for e in s['events'] if s['start'] < e['t'] + .12 < s['end']] if EV else [(s['start'] + s['end']) / 2]
    ts += [s['end'] - .05]
    for t in ts: pts.append((n, t))
frames = sorted(set(round((t - T0) * 30) for _, t in pts))
html = os.path.join(FILM, 'entries', 'ch10-14', 'out', 'film.html')
subprocess.run(['node', os.path.join(ROOT, 'engine', 'tools', 'render.mjs'), html, os.path.join(OUT, 'f'), '--stills', ','.join(map(str, frames))], check=True, cwd=ROOT)
fnt = ImageFont.truetype(r'C:\Windows\Fonts\arialbd.ttf', 20)
cols = 4 if EV else 3; rows = []
for n in ns:
    s = SH[n]; fr = sorted(set(round((t - T0) * 30) for m, t in pts if m == n)); rows.append((n, fr))
cols = max(len(fr) for _, fr in rows); w, h = 480, 270
S = Image.new('RGB', (w * cols, h * len(rows)), (40, 30, 30)); d = ImageDraw.Draw(S)
for r, (n, fr) in enumerate(rows):
    for i, F in enumerate(fr):
        p = os.path.join(OUT, f'f-{F:04d}.jpg')
        if not os.path.exists(p): continue
        S.paste(Image.open(p).convert('RGB').resize((w, h)), (i * w, r * h)); t = T0 + F / 30
        d.rectangle([i * w, r * h, i * w + 210, r * h + 26], fill=(0, 0, 0)); d.text((i * w + 4, r * h + 2), f'#{n} {int(t // 60)}:{t % 60:05.2f}', font=fnt, fill=(255, 233, 184))
S.save(os.path.join(FILM, 'out', 'stills_b10_14', name + '.jpg'), quality=88); print(os.path.join(FILM, 'out', 'stills_b10_14', name + '.jpg'))
