"""Лист контрольных кадров макета: python work/city/sheet.py <tag> [cols]"""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
tag = sys.argv[1]; cols = int(sys.argv[2]) if len(sys.argv) > 2 else 3
fs = sorted(glob.glob(f'renders/city/{tag}/y*.png'))
W, H = 800, 450
rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (W * cols, H * rows))
f = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 30)
for i, p in enumerate(fs):
    im = Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS)
    d = ImageDraw.Draw(im); d.rectangle((0, 0, 104, 42), fill=(0, 0, 0)); d.text((8, 4), os.path.basename(p)[1:5], fill='white', font=f)
    S.paste(im, ((i % cols) * W, (i // cols) * H))
S.save(f'renders/city/{tag}/sheet.jpg', quality=88)
print(f'renders/city/{tag}/sheet.jpg', S.size)
