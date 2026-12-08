# fit.py — GPT-оригиналы gpt/raw/<имя>.png -> plates/bg_<имя>.png 1920x1080 (обрезка по центру до 16:9, LANCZOS).
#   python fit.py [имя ...]
import os, sys
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
names = sys.argv[1:] or [f[:-4] for f in os.listdir(os.path.join(D, 'raw')) if f.endswith('.png')]
for n in names:
    im = Image.open(os.path.join(D, 'raw', n + '.png')).convert('RGB'); w, h = im.size
    if w / h > 16 / 9: nw = round(h * 16 / 9); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = round(w * 9 / 16); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im.resize((1920, 1080), Image.LANCZOS).save(os.path.join(D, '..', f'bg_{n}.png')); print('ok', n, w, h)
