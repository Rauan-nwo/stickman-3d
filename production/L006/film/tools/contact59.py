# tools/contact59.py — лист стиллов (биты 5–9): python contact59.py <папка> <out.jpg> [cols=3] [w=640]
import os, sys
from PIL import Image
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3; w = int(sys.argv[4]) if len(sys.argv) > 4 else 640
fs = sorted([f for f in os.listdir(d) if f.endswith(('.jpg', '.png'))], key=lambda f: int(''.join(c for c in f if c.isdigit()) or 0))
a0 = int(sys.argv[5]) if len(sys.argv) > 5 else 0; fs = fs[a0:a0 + (int(sys.argv[6]) if len(sys.argv) > 6 else 10**6)]
h = w * 9 // 16; rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * h), (20, 20, 20))
for i, f in enumerate(fs):
    im = Image.open(os.path.join(d, f)).convert('RGB').resize((w, h)); S.paste(im, ((i % cols) * w, (i // cols) * h))
S.save(out, quality=85); print(out, len(fs))

