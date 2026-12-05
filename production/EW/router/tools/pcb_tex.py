# Текстура платы роутера (как у Exploded Works): тёмно-зелёная маска, дорожки, площадки, переходы, шелкография.
# Пишет pcb_diff.png, pcb_rough.png, pcb_layout.json (куда ставить 3D-детали).
import random, json, math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 4096, 2816          # пропорции платы 0.38 x 0.26 м
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex")
os.makedirs(OUT, exist_ok=True)
random.seed(11)
img = Image.new("RGB", (W, H), (22, 74, 34))
rough = Image.new("L", (W, H), 110)
d = ImageDraw.Draw(img); r = ImageDraw.Draw(rough)

# зерно маски
noise = Image.effect_noise((W, H), 12).convert("L")
img = Image.composite(Image.new("RGB", (W, H), (26, 82, 38)), img, noise.point(lambda v: 255 if v > 132 else 0))
d = ImageDraw.Draw(img)

TRACE = (34, 104, 46); COPPER = (196, 150, 70); SILK = (222, 226, 214)
# большие чипы (BGA, процессор), разъёмы, экраны — места для 3D
layout = {"bga": [(0.62, 0.30, 0.11), (0.18, 0.28, 0.08)], "cpu": [(0.30, 0.62, 0.09)],
          "jacks": [(0.10 + i * 0.065, 0.06) for i in range(5)], "leds": [(0.18 + i * 0.09, 0.93) for i in range(7)],
          "inductors": [(0.27 + i * 0.045, 0.78) for i in range(4)], "small_ic": [], "smd": []}

def px(u, v): return int(u * W), int(v * H)
def keepout(u, v, m=0.0):
    for (cu, cv, s) in layout["bga"] + layout["cpu"]:
        if abs(u - cu) < s / 2 + 0.02 + m and abs(v - cv) < s * W / H / 2 + 0.02 + m: return True
    return v < 0.13
# дорожки: ортогонально-диагональные пучки
for _ in range(900):
    u, v = random.random(), random.random()
    x, y = px(u, v); w = random.choice((3, 4, 4, 6, 10))
    pts = [(x, y)]
    for _ in range(random.randint(2, 5)):
        L = random.randint(60, 520); a = random.choice((0, 45, 90, 135, 180, 225, 270, 315))
        x += int(L * math.cos(math.radians(a))); y += int(L * math.sin(math.radians(a))); pts.append((x, y))
    d.line(pts, fill=TRACE, width=w, joint="curve")
# переходные отверстия
for _ in range(3500):
    x, y = random.randrange(W), random.randrange(H); rr = random.choice((5, 6, 8))
    d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=COPPER); d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=(30, 30, 25))
# площадки под 3D-детали + шелкография вокруг крупных
for (cu, cv, s) in layout["bga"] + layout["cpu"]:
    x, y = px(cu, cv); hw = int(s * W / 2) + 30
    d.rectangle((x - hw, y - hw, x + hw, y + hw), outline=SILK, width=5)
    d.polygon([(x - hw, y - hw), (x - hw + 40, y - hw), (x - hw, y - hw + 40)], fill=SILK)
n = 0
while n < 1400:
    u, v = random.uniform(0.03, 0.97), random.uniform(0.15, 0.97)
    if keepout(u, v): continue
    kind = random.choices(("r", "c", "sot", "ic"), (50, 30, 12, 3))[0]
    rot = random.choice((0, 90))
    if kind == "ic":
        layout["small_ic"].append((u, v, rot))
    else:
        layout["smd"].append((u, v, rot, kind))
        x, y = px(u, v); a, b = (14, 7) if kind in "rc" else (18, 12)
        if rot: a, b = b, a
        d.rectangle((x - a - 4, y - b - 2, x - a + 6, y + b + 2), fill=COPPER); d.rectangle((x + a - 6, y - b - 2, x + a + 4, y + b + 2), fill=COPPER)
    n += 1
for (u, v, rot) in layout["small_ic"]:
    x, y = px(u, v); d.rectangle((x - 70, y - 70, x + 70, y + 70), outline=SILK, width=3)
# надписи
try:
    f1 = ImageFont.truetype("arialbd.ttf", 64); f2 = ImageFont.truetype("arial.ttf", 34)
except OSError:
    f1 = f2 = ImageFont.load_default()
d.text(px(0.60, 0.86), "W-AXE  MAIN  REV 2.0", font=f1, fill=SILK)
for i, t in enumerate(("LAN1", "LAN2", "LAN3", "LAN4", "WAN")):
    d.text(px(0.085 + i * 0.065, 0.12), t, font=f2, fill=SILK)
for _ in range(160):
    u, v = random.uniform(0.03, 0.95), random.uniform(0.15, 0.97)
    d.text(px(u, v), random.choice("RCLUQD") + str(random.randint(1, 399)), font=f2, fill=SILK)
d.rectangle((6, 6, W - 6, H - 6), outline=COPPER, width=10)
for c in ((60, 60), (W - 60, 60), (60, H - 60), (W - 60, H - 60)):
    d.ellipse((c[0] - 34, c[1] - 34, c[0] + 34, c[1] + 34), fill=COPPER); d.ellipse((c[0] - 18, c[1] - 18, c[0] + 18, c[1] + 18), fill=(10, 10, 10))
img = img.filter(ImageFilter.GaussianBlur(0.6))
img.save(os.path.join(OUT, "pcb_diff.png"))
# шероховатость: медь блестит
rg = img.convert("L").point(lambda v: 40 if v > 120 else 120); rg.save(os.path.join(OUT, "pcb_rough.png"))
json.dump(layout, open(os.path.join(OUT, "pcb_layout.json"), "w"))
print("pcb ok", len(layout["smd"]), "smd")
