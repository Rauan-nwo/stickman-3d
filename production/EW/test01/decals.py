# Декали роутера: верх (прорези вентиляции, шов панели), перед (светящиеся иконки), чип CPU, BGA-сетка.
import os
from PIL import Image, ImageDraw, ImageFont
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex"); os.makedirs(OUT, exist_ok=True)
try:
    FB = lambda s: ImageFont.truetype("arialbd.ttf", s); FR = lambda s: ImageFont.truetype("arial.ttf", s)
except OSError:
    FB = FR = lambda s: ImageFont.load_default()

# верх 300x220 мм -> 3000x2200
W, H = 3000, 2200
top = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(top)
slot = (28, 28, 30, 255)
# сетка коротких прорезей справа сзади: 7 рядов x 9 колонок
for r in range(7):
    for c in range(9):
        x = 1380 + c * 170; y = 120 + r * 70
        d.rounded_rectangle((x, y, x + 150, y + 40), 16, fill=slot)
# длинные прорези слева сзади
for c in range(5):
    x = 260 + c * 210; d.rounded_rectangle((x, 140, x + 180, 178), 16, fill=slot)
# шов вдавленной панели
d.rounded_rectangle((90, 300, W - 90, H - 90), 60, outline=(150, 148, 140, 200), width=8)
top.save(os.path.join(OUT, "router_top.png"))

# перед: иконки и подписи, белые (цвет даёт эмиссия)
W, H = 3000, 300
fr = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(fr)
c = (255, 255, 255, 255); cx = 1500
# раскладка как у эталона: ⏻  глобус  2.4G  5G  6G  квадрат — с равным шагом по всей ширине
xs = [150 + i * 540 for i in range(6)]; y = 150
x = xs[0]; d.arc((x - 70, y - 70, x + 70, y + 70), 300, 240, fill=c, width=16); d.line((x, y - 92, x, y - 4), fill=c, width=16)
x = xs[1]; d.ellipse((x - 70, y - 70, x + 70, y + 70), outline=c, width=13); d.line((x - 70, y, x + 70, y), fill=c, width=10)
d.ellipse((x - 28, y - 70, x + 28, y + 70), outline=c, width=10)
for i, t in enumerate(("2.4G", "5G", "6G")):
    d.text((xs[2 + i], y), t, font=FB(110), fill=c, anchor="mm")
x = xs[5]; d.rectangle((x - 55, y - 55, x + 55, y + 55), outline=c, width=12); d.rectangle((x - 20, y - 8, x + 32, y + 32), fill=c)
fr.save(os.path.join(OUT, "router_front.png"))

# CPU: серебристая крышка с маркировкой
cpu = Image.new("RGB", (1024, 1024), (150, 152, 150)); d = ImageDraw.Draw(cpu)
d.rectangle((30, 30, 994, 994), outline=(120, 120, 118), width=14)
d.text((90, 140), "EW8800", font=FB(150), fill=(40, 40, 40))
d.text((90, 330), "QUAD-CORE  6.0 GHz", font=FR(78), fill=(55, 55, 55))
d.text((90, 440), "2601  TW  46", font=FR(78), fill=(55, 55, 55))
d.ellipse((90, 860, 140, 910), fill=(80, 80, 80))
cpu.save(os.path.join(OUT, "cpu.png"))

# BGA/радиочип: тёмно-серый с сеткой точек
bga = Image.new("RGB", (1024, 1024), (70, 72, 74)); d = ImageDraw.Draw(bga)
for i in range(24):
    for j in range(24):
        x, y = 60 + i * 38, 60 + j * 38; d.ellipse((x, y, x + 14, y + 14), fill=(38, 39, 40))
bga.save(os.path.join(OUT, "bga.png"))
print("decals ok")
