# Board texture + layout for 50_pcb (v3, round 4): a designed-looking board.
# Big parts placed like refs/r_3.5 (mid-left BGA right of the cut, big BGA back-right, CPU front-centre with an
# inductor row under it); ~30 medium ICs of mixed size/type (soic, qfn, qfp); passives clustered in rows round ICs;
# trace bundles between parts; gold vias; silkscreen boxes and labels.
# Writes tex/50_pcb_diff.png, 50_pcb_rough.png, 50_pcb_metal.png, 50_pcb_layout.json, 50_bga.png.
# Layout units: u,v in 0..1 with x = -0.135 + u*0.270, y = 0.095 - v*0.190. Sizes in metres.
import json, math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "tex")
BW, BD = 0.270, 0.190
W = 4096
H = int(round(W * BD / BW))
S = W / BW
random.seed(53)

def U(x): return (x + 0.135) / BW
def V(y): return (0.095 - y) / BD
def P(x, y): return int((x + 0.135) * S), int((0.095 - y) * S)

MASK = (10, 78, 28); MASK2 = (12, 85, 31); TRACE = (34, 136, 52); TRACE2 = (22, 104, 38)
GOLD = (214, 172, 88); SILK = (228, 232, 222)

img = Image.new("RGB", (W, H), MASK)
noise = Image.effect_noise((W, H), 18).convert("L")
img = Image.composite(Image.new("RGB", (W, H), MASK2), img, noise.point(lambda v: 255 if v > 140 else 0))
metal = Image.new("L", (W, H), 0)
d = ImageDraw.Draw(img); dm = ImageDraw.Draw(metal)

# ---------------- big parts (metres)
BGA = [(0.075, 0.040, 0.040), (0.000, 0.042, 0.028)]          # x, y, side
CPU = [(0.012, -0.030, 0.024)]                                   # lid side; substrate 1.25x
INDS = [(0.0045 + 0.0115 * i, -0.0555) for i in range(4)]
JACKS = [(-0.110 + 0.032 * k, 0.090) for k in range(5)]
SHIELDS = [(x, 0.070) for x in (-0.019, -0.0065, 0.0105, 0.023, 0.0355, 0.048)]
LEDS = [(-0.090 + 0.030 * k, -0.088) for k in range(7)]
CABLE_PADS = [(0.002, 0.0705), (0.052, 0.030), (0.110, 0.020)]

KO = []
def ko(x, y, hx, hy, m=0.0): KO.append((x - hx - m, y - hy - m, x + hx + m, y + hy + m))
for (x, y, s) in BGA: ko(x, y, s / 2, s / 2, 0.0025)
for (x, y, s) in CPU: ko(x, y, s * 0.625, s * 0.625, 0.0015)
for (x, y) in INDS: ko(x, y, 0.0045, 0.0045, 0.0008)
for (x, y) in JACKS: ko(x, y, 0.0085, 0.0105, 0.001)
for (x, y) in SHIELDS: ko(x, y, 0.0055, 0.006, 0.001)
for (x, y) in LEDS: ko(x, y, 0.0018, 0.0012, 0.0008)
for (x, y) in CABLE_PADS: ko(x, y, 0.0018, 0.0018, 0.0005)
for sx in (-1, 1):
    for sy in (-1, 1): ko(sx * 0.127, sy * 0.087, 0.005, 0.005)
ko(0.064, -0.0805, 0.034, 0.0035)          # title text
ko(-0.100, -0.081, 0.030, 0.003)

def free(x, y, hx, hy, extra=()):
    if abs(x) + hx > 0.131 or abs(y) + hy > 0.091 or y + hy > 0.077: return False
    for (a, b, c, e) in KO + list(extra):
        if x + hx > a and x - hx < c and y + hy > b and y - hy < e: return False
    return True

# ---------------- medium ICs: kind, size
ICS = []          # (x, y, sx, sy, rot, kind)
TYPES = [("qfn", 0.004, 0.004), ("qfn", 0.005, 0.005), ("soic", 0.005, 0.004), ("soic", 0.0065, 0.004),
         ("soic", 0.009, 0.0045), ("qfp", 0.008, 0.008), ("qfp", 0.010, 0.010), ("qfn", 0.007, 0.007),
         ("qfp", 0.012, 0.012), ("soic", 0.005, 0.0035)]
tries = 0
while len(ICS) < 30 and tries < 20000:
    tries += 1
    kind, sx, sy = random.choice(TYPES)
    rot = random.choice((0, 90))
    if rot: sx, sy = sy, sx
    x, y = random.uniform(-0.125, 0.125), random.uniform(-0.078, 0.072)
    if not free(x, y, sx / 2 + 0.0035, sy / 2 + 0.0035): continue
    ICS.append((x, y, sx, sy, rot, kind)); ko(x, y, sx / 2, sy / 2, 0.0012)

# ---------------- traces: bundles between parts (drawn before pads)
anchors = [(x, y) for (x, y, *_r) in ICS] + [(x, y) for (x, y, s) in BGA] + [(x, y) for (x, y, s) in CPU] + \
          [(x, 0.078) for (x, y) in JACKS] + [(x, y) for (x, y) in INDS]
def route(a, b, n, w, col, pitch):
    (x0, y0), (x1, y1) = P(*a), P(*b)
    dx, dy = x1 - x0, y1 - y0
    for i in range(n):
        o = (i - n / 2) * pitch
        if abs(dx) > abs(dy):           # horizontal then 45 deg then horizontal
            k = abs(dy); sgx = 1 if dx > 0 else -1
            mid = x0 + (dx - sgx * k) / 2
            pts = [(x0, y0 + o), (mid + o * sgx * 0.4, y0 + o), (mid + sgx * k + o * sgx * 0.4, y1 + o), (x1, y1 + o)]
        else:
            k = abs(dx); sgy = 1 if dy > 0 else -1
            mid = y0 + (dy - sgy * k) / 2
            pts = [(x0 + o, y0), (x0 + o, mid + o * sgy * 0.4), (x1 + o, mid + sgy * k + o * sgy * 0.4), (x1 + o, y1)]
        d.line(pts, fill=col, width=w, joint="curve")
for i, a in enumerate(anchors):
    near = sorted(anchors, key=lambda b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)[1:4]
    for b in near[:random.randint(1, 3)]:
        route(a, b, random.randint(3, 9), random.choice((5, 6, 8)), TRACE, random.choice((14, 16, 20)))
# fine background traces
for _ in range(2600):
    x, y = random.randrange(W), random.randrange(H); w = random.choice((3, 4, 4, 5))
    pts = [(x, y)]; a = random.choice((0, 90, 180, 270))
    for _ in range(random.randint(2, 4)):
        L = random.randint(40, 300); a = (a + random.choice((-45, 0, 45))) % 360
        x += int(L * math.cos(math.radians(a))); y += int(L * math.sin(math.radians(a))); pts.append((x, y))
    d.line(pts, fill=TRACE2, width=w, joint="curve")
# a few copper pours
for _ in range(14):
    x, y = random.randrange(W), random.randrange(H)
    d.rectangle((x, y, x + random.randint(150, 450), y + random.randint(80, 300)), fill=(16, 84, 36), outline=TRACE, width=5)

def pad(x0, y0, x1, y1):
    d.rectangle((x0, y0, x1, y1), fill=GOLD); dm.rectangle((x0, y0, x1, y1), fill=255)

# vias, denser along routes is implicit; fewer overall
for _ in range(1500):
    x, y = random.randrange(W), random.randrange(H); rr = random.choice((6, 7, 9))
    d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=GOLD); dm.ellipse((x - rr, y - rr, x + rr, y + rr), fill=255)
    d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=(25, 22, 15)); dm.ellipse((x - 2, y - 2, x + 2, y + 2), fill=0)

# ---------------- passives: rows along IC / BGA / CPU sides, then a sparse fill
K = 1.4
SZ = {"r": (0.0019 * K, 0.0010 * K), "c": (0.0021 * K, 0.0012 * K), "sot": (0.0026 * K, 0.0018 * K), "cl": (0.0032 * K, 0.0016 * K)}
smd = []
grid = {}
def clash(x, y, h):
    gx, gy = int(x / 0.004), int(y / 0.004)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for (a, b, c) in grid.get((gx + i, gy + j), ()):
                if abs(a - x) < c + h + 0.0003 and abs(b - y) < c + h + 0.0003: return True
    return False
def place(x, y, kind, rot):
    sx, sy = SZ[kind]
    hx, hy = (sx / 2, sy / 2) if rot == 0 else (sy / 2, sx / 2)
    if not free(x, y, hx + 0.0003, hy + 0.0003): return False
    hm = max(hx, hy)
    if clash(x, y, hm): return False
    grid.setdefault((int(x / 0.004), int(y / 0.004)), []).append((x, y, hm))
    smd.append((U(x), V(y), rot, kind))
    cx, cy = P(x, y); a, b = int(hx * S) + 3, int(hy * S) + 3
    if rot == 0: pad(cx - a, cy - b, cx - a + 9, cy + b); pad(cx + a - 9, cy - b, cx + a, cy + b)
    else: pad(cx - a, cy - b, cx + a, cy - b + 9); pad(cx - a, cy + b - 9, cx + a, cy + b)
    return True
hosts = [(x, y, sx, sy) for (x, y, sx, sy, r, k) in ICS] + [(x, y, s, s) for (x, y, s) in BGA] + \
        [(x, y, s * 1.25, s * 1.25) for (x, y, s) in CPU]
for (x, y, sx, sy) in hosts:
    big = sx > 0.015
    for side in range(4):
        rows = 2 if big else random.choice((1, 1, 2))
        for r in range(rows):
            off = (0.0032 if big else 0.0028) + r * 0.0026
            kinds = random.choice((("c",), ("r",), ("c", "r"), ("c", "c", "r"), ("cl", "c")))
            L = (sx if side % 2 == 0 else sy) + 0.002
            n = int(L / 0.0021)
            for i in range(n):
                if random.random() < 0.25: continue
                t = -L / 2 + (i + 0.5) * L / n
                kind = kinds[i % len(kinds)]
                if side == 0: place(x + t, y + sy / 2 + off, kind, 90)
                elif side == 1: place(x + t, y - sy / 2 - off, kind, 90)
                elif side == 2: place(x + sx / 2 + off, y + t, kind, 0)
                else: place(x - sx / 2 - off, y + t, kind, 0)
# small groups elsewhere (clusters, not sand)
for _ in range(1600):
    x, y = random.uniform(-0.128, 0.128), random.uniform(-0.085, 0.074)
    rot = random.choice((0, 90)); kind = random.choices(("r", "c", "sot", "cl"), (40, 40, 12, 8))[0]
    for j in range(random.randint(2, 6)):
        dx, dy = (0, j * 0.0024) if rot == 0 else (j * 0.0024, 0)
        place(x + dx, y + dy, kind, rot)

# ---------------- footprints and silkscreen
try:
    f1 = ImageFont.truetype("arialbd.ttf", 84); f2 = ImageFont.truetype("arial.ttf", 30); f3 = ImageFont.truetype("arialbd.ttf", 38)
except OSError:
    f1 = f2 = f3 = ImageFont.load_default()
def silk_box(x, y, hx, hy, w=4, notch=True):
    a, b = P(x - hx, y + hy); c, e = P(x + hx, y - hy)
    d.rectangle((a, b, c, e), outline=SILK, width=w)
    if notch: d.polygon([(a, b), (a + 28, b), (a, b + 28)], fill=SILK)
for (x, y, s) in BGA:
    silk_box(x, y, s / 2 + 0.0016, s / 2 + 0.0016, 6)
    a, b = P(x - s / 2 - 0.0008, y + s / 2 + 0.0008); c, e = P(x + s / 2 + 0.0008, y - s / 2 - 0.0008)
    d.rectangle((a, b, c, e), outline=GOLD, width=6); dm.rectangle((a, b, c, e), outline=255, width=6)
    d.text(P(x - s / 2, y - s / 2 - 0.0022), "U%d  RF-%d" % (random.randint(2, 9), random.randint(10, 99)), font=f2, fill=SILK)
for (x, y, s) in CPU:
    h = s * 0.625
    silk_box(x, y, h + 0.0014, h + 0.0014, 6)
    d.text(P(x - h, y - h - 0.0024), "U1  EW8800", font=f3, fill=SILK)
for (x, y, sx, sy, rot, kind) in ICS:
    silk_box(x, y, sx / 2 + 0.0009, sy / 2 + 0.0009, 3)
    if kind == "qfn":
        for t in range(int(sx / 0.0007)):
            for sgn in (-1, 1):
                cx, cy = P(x - sx / 2 + 0.00035 + t * 0.0007, y + sgn * (sy / 2 + 0.0003)); pad(cx - 3, cy - 4, cx + 3, cy + 4)
    d.text(P(x - sx / 2, y + sy / 2 + 0.0026), "U%d" % random.randint(2, 99), font=f2, fill=SILK)
for (x, y) in JACKS:
    silk_box(x, y, 0.0085, 0.0105, 4, False)
    for i in range(8):
        cx, cy = P(x - 0.0049 + i * 0.0014, 0.0815); d.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), fill=GOLD); dm.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), fill=255)
for k, (x, y) in enumerate(JACKS):
    d.text(P(x - 0.004, 0.0775), ("LAN1", "LAN2", "LAN3", "LAN4", "WAN")[k], font=f2, fill=SILK)
for (x, y) in SHIELDS:
    a, b = P(x - 0.0058, y + 0.0063); c, e = P(x + 0.0058, y - 0.0063)
    d.rectangle((a, b, c, e), outline=GOLD, width=10); dm.rectangle((a, b, c, e), outline=255, width=10)
for i, (x, y) in enumerate(INDS):
    silk_box(x, y, 0.0049, 0.0049, 4, False)
for k, (x, y) in enumerate(LEDS):
    cx, cy = P(x, y)
    pad(cx - 26, cy - 14, cx - 14, cy + 14); pad(cx + 14, cy - 14, cx + 26, cy + 14)
    d.text(P(x - 0.003, -0.0905), ("PWR", "WAN", "2G", "5G", "6G", "LAN", "SYS")[k], font=f2, fill=SILK)
d.line([P(-0.125, -0.0835), P(0.125, -0.0835)], fill=SILK, width=4)
d.text(P(0.031, -0.0775), "W-AXE  MAIN  REV 2.0", font=f1, fill=SILK)
d.text(P(-0.128, -0.0785), "FCC ID 2A-EW88  94V-0", font=f2, fill=SILK)
for _ in range(260):
    x, y = random.uniform(-0.13, 0.12), random.uniform(-0.082, 0.072)
    if free(x, y, 0.0025, 0.0008):
        d.text(P(x, y), random.choice("RCLQDRC") + str(random.randint(1, 499)), font=f2, fill=SILK)
d.rectangle((4, 4, W - 4, H - 4), outline=GOLD, width=12); dm.rectangle((4, 4, W - 4, H - 4), outline=255, width=12)
for sx in (-1, 1):
    for sy in (-1, 1):
        cx, cy = P(sx * 0.127, sy * 0.087)
        for (r, c, m) in ((70, GOLD, 255), (46, (8, 8, 8), 0)):
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=c); dm.ellipse((cx - r, cy - r, cx + r, cy + r), fill=m)
img = img.filter(ImageFilter.GaussianBlur(0.35))
img.save(os.path.join(OUT, "50_pcb_diff.png"))
metal = metal.filter(ImageFilter.GaussianBlur(0.5)); metal.save(os.path.join(OUT, "50_pcb_metal.png"))
lum = img.convert("L")
rough = lum.point(lambda v: 150 if v > 170 else 95)
rough = Image.composite(Image.new("L", (W, H), 60), rough, metal)
rough.save(os.path.join(OUT, "50_pcb_rough.png"))
lay = {"bga": [[U(x), V(y), s / BW] for (x, y, s) in BGA],
       "cpu": [[U(x), V(y), s / BW] for (x, y, s) in CPU],
       "inductors": [[U(x), V(y)] for (x, y) in INDS], "shields": [[x, y] for (x, y) in SHIELDS],
       "ics": [[U(x), V(y), sx, sy, rot, kind] for (x, y, sx, sy, rot, kind) in ICS],
       "small_ic": [[U(x), V(y), rot] for (x, y, sx, sy, rot, kind) in ICS],
       "smd": smd}
json.dump(lay, open(os.path.join(OUT, "50_pcb_layout.json"), "w"))

# light silver BGA lid with a crisp dot grid
B = 1024
bg = Image.effect_noise((B, B), 6).convert("L").point(lambda v: 205 + (v - 128) // 8).convert("RGB")
db = ImageDraw.Draw(bg)
n = 26; m = 60; st = (B - 2 * m) / (n - 1)
for i in range(n):
    for j in range(n):
        cx, cy = m + i * st, m + j * st
        db.ellipse((cx - 9, cy - 9, cx + 9, cy + 9), fill=(70, 72, 76))
db.rectangle((6, 6, B - 6, B - 6), outline=(120, 122, 126), width=8)
db.ellipse((24, 24, 44, 44), fill=(60, 60, 62))
bg.save(os.path.join(OUT, "50_bga.png"))
dk = bg.point(lambda v: int(v * 0.5))
dk.save(os.path.join(OUT, "50_bga_dark.png"))
print("pcb50 v3 ok", W, H, len(smd), "smd", len(ICS), "ics")
