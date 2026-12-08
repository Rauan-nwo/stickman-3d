# sheet.py — лист проверки плейтов L005 (копия L004 + слои параллакса: дальний — синий контур, ближний — оранжевый; кисти на столешнице — зелёные точки): плейт + разметка из plates.json (точки стойки с ростом фигуры, сиденья, маски, кадры).
#   python sheet.py out.jpg [--marks] [имя ...]          — без --marks: чистый лист (contact sheet)
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]; out = args.pop(0); marks = '--marks' in args; args = [a for a in args if a != '--marks']
meta = json.load(open(os.path.join(HERE, 'plates.json'), encoding='utf-8'))
names = args or list(meta)
cols = 3 if len(names) > 4 else min(2, len(names)); tw, th = 640, 360; rows = (len(names) + cols - 1) // cols
S = Image.new('RGB', (cols * tw, rows * (th + 26)), (0, 0, 0)); d = ImageDraw.Draw(S)
f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 18)
for i, n in enumerate(names):
    m = meta[n]; im = Image.open(os.path.join(HERE, m.get('file', f'bg_{n}.png'))).convert('RGB')
    if marks:
        D = ImageDraw.Draw(im); vy = m['vy']
        fs = (lambda y: m['fsK'] * (y - vy)) if m.get('fsK') else (lambda y: 1.75 * m['ppm'] * (y - vy) / (m['by1'] - vy) / 860)
        sf = m.get('spotFs', {})
        for k, (x, y) in m['spots'].items():
            h = 860 * (sf[k] if k in sf else fs(y)); D.rectangle([x - h * .13, y - h, x + h * .13, y], outline=(255, 60, 60), width=4); D.text((x + 8, y - 20), k, fill=(255, 80, 80), font=f)
        for k, s in m['seats'].items():
            x, y = s['at']; h = 560 * s['fs']; D.rectangle([x - h * .2, y - h, x + h * .2, y], outline=(60, 200, 255), width=4); D.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(60, 200, 255))
            if s.get('table'): b, fr = s['table']; D.line([(x - 130, b), (x + 130, b)], fill=(255, 255, 255), width=3); D.line([(x - 130, fr), (x + 130, fr)], fill=(255, 140, 0), width=3)   # задняя (белая) и передняя (оранжевая) кромка столешницы: сиденье — ЗА задней
        for k, g in m['fg'].items(): D.line([tuple(p) for p in g['poly']] + [tuple(g['poly'][0])], fill=(255, 220, 0), width=3)
        for k, v in m.get('views', {}).items():
            w, h = 1920 / v['k'], 1080 / v['k']; D.rectangle([v['cx'] - w / 2, v['cy'] - h / 2, v['cx'] + w / 2, v['cy'] + h / 2], outline=(120, 255, 120), width=3); D.text((v['cx'] - w / 2 + 6, v['cy'] - h / 2 + 4), k, fill=(120, 255, 120), font=f)
        L = m.get('layers') or {}
        for p in L.get('far', []): D.line([tuple(q) for q in p] + [tuple(p[0])], fill=(80, 140, 255), width=5)
        for p in L.get('farCut', []): D.line([tuple(q) for q in p] + [tuple(p[0])], fill=(80, 140, 255), width=2)
        for p in L.get('near', []): D.line([tuple(q) for q in p] + [tuple(p[0])], fill=(255, 150, 40), width=5)
        for k, q in (m.get('quads') or {}).items(): D.line([tuple(z) for z in q] + [tuple(q[0])], fill=(255, 255, 255), width=2)
        for k, hh in (m.get('hands') or {}).items():
            for hx, hy in hh: D.ellipse([hx - 8, hy - 8, hx + 8, hy + 8], fill=(60, 255, 120))
        D.line([(0, vy), (1920, vy)], fill=(255, 0, 255), width=2)
    x, y = (i % cols) * tw, (i // cols) * (th + 26)
    S.paste(im.resize((tw, th), Image.LANCZOS), (x, y + 26)); d.text((x + 6, y + 3), f"{m.get('locId', '')} {n}", fill=(255, 220, 120), font=f)
S.save(out, quality=90); print(out)
