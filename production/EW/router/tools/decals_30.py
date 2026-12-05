# Front status icons for 30_cover: tex/30_front.png covers root x -0.06..0.10, z 0.040..0.049 at 25 px/mm.
import os
from PIL import Image, ImageDraw, ImageFont
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tex")
PX = 25000.0
X0, X1, Z0, Z1 = -0.06, 0.10, 0.040, 0.049
W, H = int((X1 - X0) * PX), int((Z1 - Z0) * PX)
S = 2  # supersample
im = Image.new("L", (W * S, H * S), 0); d = ImageDraw.Draw(im)
def px(x): return (x - X0) * PX * S
cy = (Z1 - 0.0445) * PX * S
h = 0.0065 * PX * S          # icon height
lw = int(0.00035 * PX * S)   # stroke
r = h / 2
xs = [px(-0.046 + 0.027 * k) for k in range(6)]
x = xs[0]; d.arc((x - r*0.85, cy - r*0.85, x + r*0.85, cy + r*0.85), 300, 240, fill=255, width=lw)
d.line((x, cy - r, x, cy - r*0.05), fill=255, width=lw)
x = xs[1]; d.ellipse((x - r, cy - r, x + r, cy + r), outline=255, width=lw)
d.line((x - r, cy, x + r, cy), fill=255, width=int(lw*0.8)); d.line((x, cy - r, x, cy + r), fill=255, width=int(lw*0.8))
d.ellipse((x - r*0.42, cy - r, x + r*0.42, cy + r), outline=255, width=int(lw*0.8))
try: F = lambda s: ImageFont.truetype("arialbd.ttf", s)
except OSError: F = None
for i, t in enumerate(("2.4G", "5G", "6G")):
    size = int(h * 0.95)
    while True:
        f = F(size); bb = d.textbbox((0, 0), t, font=f)
        if bb[2] - bb[0] <= 0.0115 * PX * S and bb[3] - bb[1] <= h * 0.78: break
        size -= 2
    d.text((xs[2 + i], cy), t, font=f, fill=255, anchor="mm")
x = xs[5]; q = r * 0.8
d.rectangle((x - q, cy - q, x + q, cy + q), outline=255, width=lw)
d.rectangle((x - q*0.35, cy - q*0.1, x + q*0.5, cy + q*0.5), fill=255)
im = im.resize((W, H), Image.LANCZOS)
im.save(os.path.join(OUT, "30_front.png")); print("wrote", W, H)
