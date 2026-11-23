# paint.py — кодовый рисовальщик плейтов L003 («Стикман Нуар», без ИИ-генерации).
# Cel-shaded: плоские заливки 2–3 тона, тёмный контур, тёплые лампы и холодные тени, дымка, виньетка.
# Всё в пикселях плейта 1920×1080; внутри — суперсэмплинг ×SS и уменьшение в конце (гладкие контуры).
# Перспектива — одна точка схода: точка комнаты задаётся на плоскости задней стены (x, y) и глубиной s
# (s = 1 — задняя стена, s > 1 — ближе к камере): экран = VP + (p − VP)·s. Пол у задней стены — y = BY1.
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont

SS = 2
W, H = 1920, 1080
INK = (18, 12, 20)
FONTS = 'C:/Windows/Fonts/'


def rgb(c):
    if isinstance(c, str):
        c = c.lstrip('#'); c = ''.join(ch * 2 for ch in c) if len(c) == 3 else c; return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
    return tuple(int(v) for v in c[:3])


def mix(a, b, t):
    a, b = rgb(a), rgb(b); return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def shade(c, k):  # k<1 темнее, k>1 светлее (к белому)
    c = rgb(c)
    if k <= 1: return tuple(int(v * k) for v in c)
    return mix(c, (255, 255, 255), min(1, k - 1))


class Plate:
    def __init__(self, name, vp=(960, 440), by1=700, ppm=120, bg=(10, 10, 16)):
        self.name, self.VP, self.BY1, self.ppm = name, vp, by1, ppm
        self.im = Image.new('RGB', (W * SS, H * SS), rgb(bg)); self.d = ImageDraw.Draw(self.im)
        self.meta = {'name': name, 'vy': vp[1], 'vx': vp[0], 'by1': by1, 'ppm': ppm, 'spots': {}, 'seats': {}, 'fg': {}, 'quads': {}, 'notes': []}
        self._stack = []

    # ---------- перспектива ----------
    def pt(self, x, y, s=1.0):
        vx, vy = self.VP; return (vx + (x - vx) * s, vy + (y - vy) * s)

    def sAtY(self, yfloor):  # глубина точки пола по экранному y
        return (yfloor - self.VP[1]) / (self.BY1 - self.VP[1])

    def fsAt(self, yfloor):  # пикселей плейта на единицу фигуры (рост 1.75 м ≈ 860 ед.)
        return 1.75 * self.ppm * self.sAtY(yfloor) / 860

    # ---------- примитивы ----------
    def _s(self, pts): return [(x * SS, y * SS) for x, y in pts]

    def _grad(self, size, c0, c1, vec):
        w, h = size; c0, c1 = np.array(rgb(c0), float), np.array(rgb(c1), float)
        yy, xx = np.mgrid[0:h, 0:w].astype(float)
        dx, dy = vec; L = abs(dx) * w + abs(dy) * h or 1
        t = ((xx if dx >= 0 else (w - xx)) * abs(dx) + (yy if dy >= 0 else (h - yy)) * abs(dy)) / L
        a = c0[None, None] + (c1 - c0)[None, None] * np.clip(t, 0, 1)[..., None]
        return Image.fromarray(a.astype(np.uint8), 'RGB')

    def poly(self, pts, fill=None, ol=INK, w=3, grad=None):
        """fill — цвет; grad=(c0, c1, (dx, dy)) — линейный градиент по рамке; ol=None — без контура."""
        sp = self._s(pts)
        if grad:
            xs, ys = [p[0] for p in sp], [p[1] for p in sp]
            x0, y0, x1, y1 = int(min(xs)), int(min(ys)), int(math.ceil(max(xs))) + 1, int(math.ceil(max(ys))) + 1
            m = Image.new('L', (x1 - x0, y1 - y0), 0); ImageDraw.Draw(m).polygon([(x - x0, y - y0) for x, y in sp], fill=255)
            g = self._grad((x1 - x0, y1 - y0), grad[0], grad[1], grad[2] if len(grad) > 2 else (0, 1))
            self.im.paste(g, (x0, y0), m)
        elif fill is not None:
            self.d.polygon(sp, fill=rgb(fill))
        if ol is not None and w:
            self.d.line(sp + [sp[0]], fill=rgb(ol), width=max(1, int(w * SS)), joint='curve')
        return pts

    def rect(self, x0, y0, x1, y1, fill=None, ol=INK, w=3, grad=None):
        return self.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], fill, ol, w, grad)

    def line(self, pts, col=INK, w=3):
        self.d.line(self._s(pts), fill=rgb(col), width=max(1, int(w * SS)), joint='curve')

    def ellipse(self, cx, cy, rx, ry, fill=None, ol=INK, w=3):
        self.d.ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=rgb(fill) if fill else None,
                       outline=rgb(ol) if ol else None, width=max(1, int(w * SS)) if ol else 0)

    def arcband(self, cx, cy, rx, ry, a0, a1, col, w):
        self.d.arc([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], a0, a1, fill=rgb(col), width=int(w * SS))

    # ---------- свет ----------
    def _screen_layer(self, layer, mask=None):
        sc = ImageChops.screen(self.im, layer)
        self.im = Image.composite(sc, self.im, mask) if mask else sc; self.d = ImageDraw.Draw(self.im)

    def glow(self, x, y, r, col, a=.6, ry=None):
        ry = ry or r; c = np.array(rgb(col), float)
        x0, y0, x1, y1 = int((x - r) * SS), int((y - ry) * SS), int((x + r) * SS), int((y + ry) * SS)
        x0c, y0c, x1c, y1c = max(0, x0), max(0, y0), min(W * SS, x1), min(H * SS, y1)
        if x1c <= x0c or y1c <= y0c: return
        yy, xx = np.mgrid[y0c:y1c, x0c:x1c].astype(float)
        d = np.sqrt(((xx / SS - x) / r) ** 2 + ((yy / SS - y) / ry) ** 2)
        k = np.clip(1 - d, 0, 1) ** 2 * a
        base = np.asarray(self.im.crop((x0c, y0c, x1c, y1c)), float) / 255
        add = (c / 255)[None, None] * k[..., None]
        out = 1 - (1 - base) * (1 - add)
        self.im.paste(Image.fromarray((out * 255).astype(np.uint8), 'RGB'), (x0c, y0c)); self.d = ImageDraw.Draw(self.im)

    def beam(self, pts, col, a=.35, blur=18, fade=(1, .1)):
        """луч света (полигон), яркость спадает сверху вниз."""
        sp = self._s(pts); ys = [p[1] for p in sp]; y0, y1 = min(ys), max(ys)
        m = Image.new('L', self.im.size, 0); ImageDraw.Draw(m).polygon(sp, fill=255)
        g = np.zeros((H * SS,), float); yy = np.arange(H * SS)
        t = np.clip((yy - y0) / max(1, y1 - y0), 0, 1); g = (fade[0] + (fade[1] - fade[0]) * t) * a
        gm = Image.fromarray((np.repeat(g[:, None], W * SS, 1) * 255).astype(np.uint8), 'L')
        m = ImageChops.multiply(m, gm).filter(ImageFilter.GaussianBlur(blur * SS))
        self._screen_layer(Image.new('RGB', self.im.size, rgb(col)), m)

    def darken(self, pts, a=.4, blur=10, col=(6, 4, 12)):
        m = Image.new('L', self.im.size, 0); ImageDraw.Draw(m).polygon(self._s(pts), fill=int(255 * a))
        if blur: m = m.filter(ImageFilter.GaussianBlur(blur * SS))
        self.im = Image.composite(Image.new('RGB', self.im.size, rgb(col)), self.im, m); self.d = ImageDraw.Draw(self.im)

    def vignette(self, a=.55, haze=None):
        yy, xx = np.mgrid[0:H, 0:W].astype(float)
        d = np.sqrt(((xx - W / 2) / (W * .62)) ** 2 + ((yy - H / 2) / (H * .7)) ** 2)
        k = np.clip((d - .55) / .6, 0, 1) ** 1.6 * a
        m = Image.fromarray((k * 255).astype(np.uint8), 'L').resize(self.im.size)
        self.im = Image.composite(Image.new('RGB', self.im.size, (4, 3, 10)), self.im, m); self.d = ImageDraw.Draw(self.im)
        if haze:  # дымка: лёгкий подъём теней цветом
            self._screen_layer(Image.new('RGB', self.im.size, rgb(haze)))

    def grain(self, a=6, seed=1):
        """лёгкая «бумажная» фактура (одинаковая на кадрах: плейт статичен)."""
        r = np.random.default_rng(seed).normal(0, a, (H, W)).astype(np.float32)
        r = np.asarray(Image.fromarray(np.clip(r + 128, 0, 255).astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(.8)), np.float32) - 128
        big = np.asarray(Image.fromarray(np.clip(r + 128, 0, 255).astype(np.uint8), 'L').resize(self.im.size), np.float32) - 128
        a0 = np.asarray(self.im, np.float32) + big[..., None]
        self.im = Image.fromarray(np.clip(a0, 0, 255).astype(np.uint8), 'RGB'); self.d = ImageDraw.Draw(self.im)

    # ---------- клип: рисовать только внутри полигона ----------
    def clip_begin(self):
        self._stack.append(self.im.copy())

    def clip_end(self, pts):
        inner = self.im; self.im = self._stack.pop()
        m = Image.new('L', self.im.size, 0); ImageDraw.Draw(m).polygon(self._s(pts), fill=255)
        self.im.paste(inner, (0, 0), m); self.d = ImageDraw.Draw(self.im)

    # ---------- текст ----------
    def font(self, name, size):
        return ImageFont.truetype(FONTS + name, int(size * SS))

    def text(self, x, y, s, size, col, font='arialbd.ttf', anchor='mm', glow=None, ol=None, spacing=0):
        f = self.font(font, size)
        if glow:
            L = Image.new('RGB', self.im.size, (0, 0, 0)); ImageDraw.Draw(L).text((x * SS, y * SS), s, font=f, fill=rgb(glow), anchor=anchor)
            self._screen_layer(L.filter(ImageFilter.GaussianBlur(size * .35 * SS)))
            self._screen_layer(L.filter(ImageFilter.GaussianBlur(size * .12 * SS)))
        if ol: self.d.text((x * SS, y * SS), s, font=f, fill=rgb(col), anchor=anchor, stroke_width=int(ol[1] * SS), stroke_fill=rgb(ol[0]))
        else: self.d.text((x * SS, y * SS), s, font=f, fill=rgb(col), anchor=anchor)

    # ---------- метаданные для постановки ----------
    def spot(self, name, x, y): self.meta['spots'][name] = [round(x), round(y)]

    def seat(self, name, x, y, yfloor):  # сиденье (pin 'seat') и масштаб по полу под ним
        self.meta['seats'][name] = {'at': [round(x), round(y)], 'fs': round(self.fsAt(yfloor), 3)}

    def fg(self, name, pts, depth):  # передний план: маска (полигон) + глубина (y передней кромки)
        self.meta['fg'][name] = {'y': round(depth), 'poly': [[round(x), round(y)] for x, y in pts]}

    def quad(self, name, pts): self.meta['quads'][name] = [[round(x), round(y)] for x, y in pts]

    def note(self, s): self.meta['notes'].append(s)

    def save(self, path, grain=True):
        if grain: self.grain(5)
        out = self.im.resize((W, H), Image.LANCZOS); out.save(path, optimize=True); return out


# =================== строительные блоки ===================

def room(P, back, wall, floor, ceil=None, side=None, sideR=None, floor_lines=None, base=True):
    """комната с одной точкой схода: back=(x0, y0, x1, y1) — задняя стена; wall/floor/ceil/side — пары цветов (свет, тень)."""
    x0, y0, x1, y1 = back; vx, vy = P.VP
    far = 6.0
    fl = lambda x, y: P.pt(x, y, far)
    # пол
    P.poly([(x0, y1), (x1, y1), fl(x1, y1), fl(x0, y1)], grad=(floor[1], floor[0], (0, 1)), ol=None)
    if ceil: P.poly([(x0, y0), (x1, y0), fl(x1, y0), fl(x0, y0)], grad=(ceil[0], ceil[1], (0, -1)), ol=None)
    if side: P.poly([(x0, y0), (x0, y1), fl(x0, y1), fl(x0, y0)], grad=(side[1], side[0], (-1, 0)), ol=None)
    sR = sideR or side
    if sR: P.poly([(x1, y0), (x1, y1), fl(x1, y1), fl(x1, y0)], grad=(sR[1], sR[0], (1, 0)), ol=None)
    P.rect(x0, y0, x1, y1, grad=(wall[0], wall[1], (0, 1)), ol=None)
    if floor_lines:  # доски/плитка — линии к точке схода
        n, col = floor_lines
        for i in range(n + 1):
            xb = x0 + (x1 - x0) * i / n; P.line([(xb, y1), fl(xb, y1)], col, 1.5)
    if base:  # плинтус и углы
        P.line([(x0, y1), (x1, y1)], INK, 3); P.line([(x0, y1), fl(x0, y1)], INK, 3); P.line([(x1, y1), fl(x1, y1)], INK, 3)
        P.line([(x0, y0), (x0, y1)], INK, 3); P.line([(x1, y0), (x1, y1)], INK, 3)
        if ceil: P.line([(x0, y0), (x1, y0)], INK, 3); P.line([(x0, y0), fl(x0, y0)], INK, 3); P.line([(x1, y0), fl(x1, y0)], INK, 3)


def box(P, x0, x1, yt, yb, s0, s1, top, front, side, w=3, ol=INK):
    """прямоугольный объём: на плоскости задней стены x0..x1, верх yt, низ yb (низ на полу = BY1), глубина s0 (дальняя грань) .. s1 (ближняя).
    Цвета: top/front/side — (свет, тень). Возвращает контур (для маски) и экранный y передней нижней кромки."""
    F = [P.pt(x0, yt, s1), P.pt(x1, yt, s1), P.pt(x1, yb, s1), P.pt(x0, yb, s1)]
    B = [P.pt(x0, yt, s0), P.pt(x1, yt, s0), P.pt(x1, yb, s0), P.pt(x0, yb, s0)]
    vx, vy = P.VP
    if yt > vy:  # верх ниже горизонта — видна крышка
        P.poly([B[0], B[1], F[1], F[0]], grad=(top[1], top[0], (0, 1)), ol=ol, w=w)
    elif yb < vy:  # низ выше горизонта — видно дно
        P.poly([F[3], F[2], B[2], B[3]], grad=(top[0], top[1], (0, 1)), ol=ol, w=w)
    if x1 < vx: P.poly([F[1], B[1], B[2], F[2]], grad=(side[0], side[1], (0, 1)), ol=ol, w=w)
    elif x0 > vx: P.poly([B[0], F[0], F[3], B[3]], grad=(side[0], side[1], (0, 1)), ol=ol, w=w)
    P.poly(F, grad=(front[0], front[1], (0, 1)), ol=ol, w=w)
    if yt > vy: P.line([(F[0][0] + 3, F[0][1] + 2), (F[1][0] - 3, F[1][1] + 2)], shade(top[0], 1.15), 2)   # блик на кромке
    hull = hull_of(F + B)
    return hull, F


def hull_of(pts):
    pts = sorted(set((round(x, 2), round(y, 2)) for x, y in pts))
    if len(pts) < 3: return pts
    cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cr(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]


def skyline(P, rect, sky=('#0b1430', '#1d3a63'), cols=('#0d1626', '#152238'), lit='#ffc96a', seed=1, hmin=.15, hmax=.65, n=26, water=None, hills=None, stars=True, glow_city=True):
    """ночной город в прямоугольнике окна (рисует внутри клипа)."""
    x0, y0, x1, y1 = rect; R = random.Random(seed)
    P.clip_begin()
    P.rect(x0, y0, x1, y1, grad=(sky[0], sky[1], (0, 1)), ol=None)
    if stars:
        for _ in range(int((x1 - x0) / 25)):
            x, y = R.uniform(x0, x1), R.uniform(y0, y0 + (y1 - y0) * .4); P.ellipse(x, y, 1.2, 1.2, fill='#cfe0ff', ol=None)
    hb = y1 - (y1 - y0) * (.12 if water else 0)
    if hills:
        pts = [(x0, hb)]
        for i in range(9): pts.append((x0 + (x1 - x0) * i / 8, hb - (y1 - y0) * hills * (.5 + .5 * math.sin(i * 1.7 + seed))))
        pts.append((x1, hb)); P.poly(pts, fill='#0e1a2c', ol=None)
    if glow_city: P.glow((x0 + x1) / 2, hb, (x1 - x0) * .6, '#3a5a9a', .35, ry=(y1 - y0) * .35)
    for layer in range(2):
        x = x0 - 10
        while x < x1:
            bw = R.uniform(30, 90) * (1 + layer * .3); bh = (y1 - y0) * R.uniform(hmin, hmax) * (.75 if layer == 0 else 1)
            c = cols[layer]; P.rect(x, hb - bh, x + bw, hb, fill=c, ol=INK if layer else None, w=1.5)
            if layer:
                for wy in np.arange(hb - bh + 10, hb - 6, 14):
                    for wx in np.arange(x + 6, x + bw - 8, 12):
                        if R.random() < .33: P.rect(wx, wy, wx + 5, wy + 6, fill=lit if R.random() < .85 else '#9fd8ff', ol=None)
            x += bw + R.uniform(-4, 10)
    if water:
        P.rect(x0, hb, x1, y1, grad=(water[0], water[1], (0, 1)), ol=None)
        for _ in range(60):
            x, y = R.uniform(x0, x1), R.uniform(hb + 4, y1); P.line([(x, y), (x + R.uniform(8, 30), y)], lit if R.random() < .5 else '#6a8ac0', 1.2)
    P.clip_end([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def window(P, rect, nx=2, ny=1, frame='#2a1e1c', fw=10, sill=True, content=None):
    x0, y0, x1, y1 = rect
    if content: content(P, rect)
    for i in range(nx + 1):
        x = x0 + (x1 - x0) * i / nx; P.rect(x - fw / 2, y0, x + fw / 2, y1, fill=frame, w=2)
    for j in range(ny + 1):
        y = y0 + (y1 - y0) * j / ny; P.rect(x0 - fw / 2, y - fw / 2, x1 + fw / 2, y + fw / 2, fill=frame, w=2)
    if sill: P.rect(x0 - fw * 2, y1 + fw / 2, x1 + fw * 2, y1 + fw * 2.2, grad=(shade(frame, 1.5), frame), w=2)


def sconce(P, x, y, s=1.0, col='#ffcf80'):
    P.glow(x, y, 160 * s, '#ff9a40', .45); P.glow(x, y, 60 * s, col, .55)
    P.rect(x - 6 * s, y + 18 * s, x + 6 * s, y + 40 * s, fill='#3a2614', w=2)
    P.poly([(x - 16 * s, y - 24 * s), (x + 16 * s, y - 24 * s), (x + 20 * s, y + 20 * s), (x - 20 * s, y + 20 * s)], grad=('#fff0c0', '#ffb050', (0, 1)), w=2.5)


def pendant(P, x, y, s=1.0, col='#ffd08a', cord_top=0, shade_col='#3a2a1e', cone=None):
    P.line([(x, cord_top), (x, y - 30 * s)], '#120c10', 2.5)
    P.poly([(x - 18 * s, y - 34 * s), (x + 18 * s, y - 34 * s), (x + 60 * s, y), (x - 60 * s, y)], grad=(shade(shade_col, 1.4), shade_col, (0, 1)), w=3)
    P.ellipse(x, y + 2 * s, 30 * s, 8 * s, fill='#fff3cf', ol=None)
    P.glow(x, y + 6 * s, 90 * s, col, .6, ry=40 * s)
    if cone: P.beam([(x - 50 * s, y), (x + 50 * s, y), (x + cone[0] / 2, cone[1]), (x - cone[0] / 2, cone[1])], col, .22, 20)


def desk_lamp(P, x, y, s=1.0, facing=1, col='#ffd08a'):
    P.ellipse(x, y, 26 * s, 7 * s, fill='#2a2018', w=2)
    j = (x + facing * 10 * s, y - 70 * s); h = (x + facing * 60 * s, y - 110 * s)
    P.line([(x, y - 4), j, h], '#2a2018', 6 * s)
    P.line([(x, y - 4), j, h], '#7a5a30', 2.5 * s)
    P.poly([(h[0] - 22 * s * facing, h[1] - 14 * s), (h[0] + 8 * s * facing, h[1] - 18 * s), (h[0] + 40 * s * facing, h[1] + 18 * s), (h[0] - 4 * s * facing, h[1] + 30 * s)], grad=('#3a6a40', '#1a3420', (0, 1)), w=2.5)
    P.glow(h[0] + 18 * s * facing, h[1] + 30 * s, 170 * s, '#ff9a40', .4); P.glow(h[0] + 18 * s * facing, h[1] + 26 * s, 60 * s, col, .6)


def plant(P, x, y, s=1.0, pot='#7a4a2a', seed=3):
    R = random.Random(seed)
    for i in range(9):
        a = -math.pi / 2 + R.uniform(-1.1, 1.1); L = R.uniform(90, 160) * s
        tip = (x + math.cos(a) * L, y - 70 * s + math.sin(a) * L); mid = (x + math.cos(a) * L * .5 + 14 * s, y - 70 * s + math.sin(a) * L * .5)
        P.poly([(x, y - 70 * s), mid, tip, (mid[0] - 22 * s, mid[1] + 6 * s)], grad=('#3e7a3e', '#163a22', (0, 1)), w=2)
    P.poly([(x - 34 * s, y - 72 * s), (x + 34 * s, y - 72 * s), (x + 26 * s, y), (x - 26 * s, y)], grad=(shade(pot, 1.3), shade(pot, .6), (1, 0)), w=3)


def chair_back(P, x, y_seat, s=1.0, col='#3a2a24', tall=1.0):
    """офисное кресло спинкой/лицом к камере (силуэт спинки, подлокотники, сиденье). y_seat — сиденье на плейте."""
    w = 70 * s; hb = 150 * s * tall
    P.rect(x - 6 * s, y_seat + 10 * s, x + 6 * s, y_seat + 60 * s, fill='#151015', w=2)
    P.line([(x - 40 * s, y_seat + 70 * s), (x + 40 * s, y_seat + 70 * s)], '#151015', 6 * s)
    P.poly([(x - w, y_seat - 6 * s), (x + w, y_seat - 6 * s), (x + w * .9, y_seat + 16 * s), (x - w * .9, y_seat + 16 * s)], grad=(shade(col, 1.3), shade(col, .7), (0, 1)), w=3)
    P.poly([(x - w * .85, y_seat - hb), (x + w * .85, y_seat - hb), (x + w * .95, y_seat - 4 * s), (x - w * .95, y_seat - 4 * s)], grad=(shade(col, 1.35), shade(col, .6), (1, 0)), w=3)
    for k in (-.35, 0, .35): P.line([(x + w * k, y_seat - hb + 12 * s), (x + w * k, y_seat - 14 * s)], shade(col, .55), 2)


def rrect(x0, y0, x1, y1, r, n=6, top_only=False):
    """точки скруглённого прямоугольника."""
    pts = []
    for cx, cy, a0 in ((x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)):
        if top_only and cy == y1 - r: pts.append((x1 if cx > x0 + r else x0, y1)); continue
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def exec_chair(P, x, y_seat, s=1.0, col='#3a2224', facing='front'):
    """кресло руководителя лицом к камере (пустое): высокая скруглённая спинка со стёжкой, подлокотники, сиденье, крестовина.
    y_seat — сиденье на плейте; s — масштаб (s = 1: спинка ~190 px)."""
    w, hb = 78 * s, 190 * s
    # крестовина и газлифт
    P.rect(x - 7 * s, y_seat + 18 * s, x + 7 * s, y_seat + 70 * s, fill='#141016', w=2)
    for dx in (-1, 0, 1): P.line([(x, y_seat + 72 * s), (x + dx * 62 * s, y_seat + 84 * s - abs(dx) * 4 * s)], '#141016', 6 * s)
    for dx in (-1, 0, 1): P.ellipse(x + dx * 62 * s, y_seat + 88 * s, 8 * s, 6 * s, fill='#0c0a0e', ol=None)
    # спинка
    back = rrect(x - w, y_seat - hb, x + w, y_seat + 4 * s, 34 * s)
    P.poly(back, grad=(shade(col, 1.45), shade(col, .55), (1, 0)), w=3.5)
    inner = rrect(x - w * .72, y_seat - hb + 22 * s, x + w * .72, y_seat - 30 * s, 24 * s)
    P.poly(inner, grad=(shade(col, 1.25), shade(col, .7), (1, 1)), ol=shade(col, .4), w=2)
    for k in (-.36, 0, .36): P.line([(x + w * k, y_seat - hb + 30 * s), (x + w * k, y_seat - 36 * s)], shade(col, .45), 2)
    for yk in (.33, .62): P.line([(x - w * .66, y_seat - hb + hb * yk), (x + w * .66, y_seat - hb + hb * yk)], shade(col, .5), 1.5)
    # сиденье
    P.poly(rrect(x - w * 1.02, y_seat - 12 * s, x + w * 1.02, y_seat + 22 * s, 12 * s), grad=(shade(col, 1.3), shade(col, .5), (0, 1)), w=3)
    # подлокотники
    for sx in (-1, 1):
        ax = x + sx * w * 1.02
        P.rect(min(ax, ax + sx * 18 * s), y_seat - 64 * s, max(ax, ax + sx * 18 * s), y_seat + 4 * s, grad=(shade(col, 1.1), shade(col, .45), (0, 1)), w=2.5)
        P.poly(rrect(min(ax - sx * 14 * s, ax + sx * 26 * s), y_seat - 76 * s, max(ax - sx * 14 * s, ax + sx * 26 * s), y_seat - 60 * s, 7 * s), grad=(shade(col, 1.5), shade(col, .8), (0, 1)), w=2.5)


def chair_side(P, x, y_seat, s=1.0, facing=1, col='#3a2224'):
    """кресло в профиль (у длинного стола): facing — куда смотрит сидящий (+1 вправо); спинка с противоположной стороны."""
    b = x - facing * 40 * s
    P.rect(x - 5 * s, y_seat + 10 * s, x + 5 * s, y_seat + 62 * s, fill='#141016', w=2)
    P.line([(x - 36 * s, y_seat + 66 * s), (x + 36 * s, y_seat + 66 * s)], '#141016', 6 * s)
    P.poly(rrect(min(b, x + facing * 44 * s), y_seat - 10 * s, max(b, x + facing * 44 * s), y_seat + 14 * s, 8 * s), grad=(shade(col, 1.3), shade(col, .55), (0, 1)), w=2.5)
    P.poly(rrect(b - 14 * s, y_seat - 150 * s, b + 14 * s, y_seat + 6 * s, 12 * s), grad=(shade(col, 1.4), shade(col, .55), (facing, 0)), w=2.5)


def spot_fixture(P, x, y, s=1.0, aim=0.0, on=True, col='#ffe8b8'):
    """прожектор на ферме: корпус-цилиндр, линза; aim — наклон (рад)."""
    c, sn = math.cos(aim), math.sin(aim)
    R = lambda dx, dy: (x + dx * c - dy * sn, y + dx * sn + dy * c)
    P.line([(x, y - 30 * s), (x, y)], '#101014', 4 * s)
    P.poly([R(-20 * s, -10 * s), R(20 * s, -10 * s), R(26 * s, 34 * s), R(-26 * s, 34 * s)], grad=('#4a4a54', '#16161c', (1, 0)), w=2.5)
    P.ellipse(*R(0, 34 * s), 24 * s, 8 * s, fill='#fff6dc' if on else '#2a2a30', w=2)
    if on: P.glow(*R(0, 38 * s), 70 * s, col, .6)


def truss(P, y, x0=0, x1=W, h=26, col='#2a2a34'):
    P.rect(x0, y, x1, y + 5, fill=col, w=2); P.rect(x0, y + h - 5, x1, y + h, fill=col, w=2)
    x = x0
    while x < x1: P.line([(x, y + 4), (x + h, y + h - 4)], col, 3); P.line([(x + h, y + 4), (x + 2 * h, y + h - 4)], col, 3); x += 2 * h


def tripod_cam(P, x, y, s=1.0, facing=1, col='#0e0c12'):
    """силуэт телекамеры на штативе (передний план), y — пол."""
    top = (x, y - 300 * s)
    for dx in (-70, 0, 70): P.line([top, (x + dx * s, y)], col, 7 * s)
    P.poly([(x - 60 * s * facing, top[1] - 70 * s), (x + 90 * s * facing, top[1] - 80 * s), (x + 110 * s * facing, top[1] - 20 * s), (x - 60 * s * facing, top[1] + 4 * s)], fill=col, ol=None)
    P.rect(min(x + 100 * s * facing, x + 150 * s * facing), top[1] - 70 * s, max(x + 100 * s * facing, x + 150 * s * facing), top[1] - 26 * s, fill=col, ol=None)
    P.ellipse(x - 40 * s * facing, top[1] - 34 * s, 5 * s, 5 * s, fill='#ff3a3a', ol=None); P.glow(x - 40 * s * facing, top[1] - 34 * s, 22 * s, '#ff3a3a', .6)


def shelf(P, rect, rows=4, seed=5, col='#3a2418', books=True, objs=False):
    x0, y0, x1, y1 = rect; R = random.Random(seed)
    P.rect(x0, y0, x1, y1, grad=(shade(col, 1.2), shade(col, .55), (0, 1)), w=3)
    for r in range(rows):
        ya = y0 + (y1 - y0) * r / rows + 8; yb = y0 + (y1 - y0) * (r + 1) / rows
        P.rect(x0 + 8, ya, x1 - 8, yb - 6, fill=shade(col, .4), ol=None)
        P.rect(x0 + 4, yb - 8, x1 - 4, yb, fill=shade(col, 1.3), w=2)
        if books:
            x = x0 + 12
            while x < x1 - 22:
                bw = R.uniform(9, 18); bh = (yb - ya) * R.uniform(.6, .9)
                c = R.choice(['#7a2a24', '#2a4a6a', '#6a5a2a', '#3a5a3a', '#5a3a5a', '#8a6a3a'])
                if R.random() < .12: x += bw; continue
                P.rect(x, yb - 8 - bh, x + bw, yb - 8, grad=(shade(c, 1.25), shade(c, .7), (1, 0)), w=1.5); x += bw + 1


def picture(P, rect, inner='#2a3a4a', frame='#6a4a22', art=None):
    x0, y0, x1, y1 = rect
    P.rect(x0, y0, x1, y1, grad=(shade(frame, 1.4), shade(frame, .7), (1, 1)), w=3)
    P.rect(x0 + 10, y0 + 10, x1 - 10, y1 - 10, fill=inner, w=2)
    if art: art(P, (x0 + 10, y0 + 10, x1 - 10, y1 - 10))


def door(P, rect, col='#3a2418', knob=True, glass=False):
    x0, y0, x1, y1 = rect
    P.rect(x0 - 10, y0 - 10, x1 + 10, y1, fill=shade(col, .7), w=3)
    P.rect(x0, y0, x1, y1, grad=(shade(col, 1.3), shade(col, .7), (1, 0)), w=3)
    if glass: P.rect(x0 + 16, y0 + 16, x1 - 16, y0 + (y1 - y0) * .45, grad=('#8ab0c8', '#3a5a74', (0, 1)), w=2)
    else:
        P.rect(x0 + 16, y0 + 16, x1 - 16, y0 + (y1 - y0) * .45, fill=shade(col, .85), w=2)
        P.rect(x0 + 16, y0 + (y1 - y0) * .5, x1 - 16, y1 - 16, fill=shade(col, .85), w=2)
    if knob: P.ellipse(x1 - 20, (y0 + y1) / 2, 6, 6, fill='#d8a848', w=1.5)


def monitor(P, x, y, w, h, scr=('#6ad0ff', '#1a5a8a'), crt=False):
    """монитор на столе: x, y — середина низа подставки."""
    if crt:
        P.rect(x - w / 2, y - h, x + w / 2, y - 6, grad=('#d8d0b8', '#8a8470', (0, 1)), w=3)
        P.rect(x - w / 2 + 10, y - h + 10, x + w / 2 - 10, y - 22, grad=(scr[0], scr[1], (0, 1)), w=2)
        P.glow(x, y - h / 2, w * .9, scr[0], .2)
    else:
        P.rect(x - 6, y - 26, x + 6, y, fill='#1a1a20', w=2); P.rect(x - 30, y - 6, x + 30, y, fill='#1a1a20', w=2)
        P.rect(x - w / 2, y - h - 20, x + w / 2, y - 20, fill='#121218', w=3)
        P.rect(x - w / 2 + 6, y - h - 14, x + w / 2 - 6, y - 26, grad=(scr[0], scr[1], (0, 1)), ol=None)
        P.glow(x, y - h / 2 - 20, w * .9, scr[0], .18)


def drapes(P, x0, x1, y0, y1, col='#7a1a1a', folds=5, side='L'):
    w = x1 - x0
    P.poly([(x0, y0), (x1, y0), (x1 - (w * .25 if side == 'L' else -w * .1), y1), (x0, y1)] if side == 'L' else [(x0, y0), (x1, y0), (x1, y1), (x0 + w * .25, y1)],
           grad=(shade(col, 1.3), shade(col, .5), (1 if side == 'L' else -1, 0)), w=3)
    for i in range(1, folds):
        x = x0 + w * i / folds; P.line([(x, y0 + 6), (x + (-1 if side == 'L' else 1) * w * .05 * i / folds, y1 - 6)], shade(col, .45), 2.5)


def rain(P, a=.25, n=900, seed=7, rect=(0, 0, W, H), ang=.18, col='#9ab8e0'):
    R = random.Random(seed); x0, y0, x1, y1 = rect
    L = Image.new('RGB', P.im.size, (0, 0, 0)); d = ImageDraw.Draw(L)
    for _ in range(n):
        x, y, l = R.uniform(x0, x1), R.uniform(y0, y1), R.uniform(18, 46)
        c = tuple(int(v * R.uniform(.4, 1) * a) for v in rgb(col))
        d.line([(x * SS, y * SS), ((x + l * ang) * SS, (y + l) * SS)], fill=c, width=SS)
    P._screen_layer(L)


def sign(P, x, y, s, size, col='#e8f0ff', bg=None, font='bahnschrift.ttf', glow=None, pad=(26, 14), ol=INK, bgcol2=None):
    if bg:
        f = P.font(font, size); bb = f.getbbox(s); tw, th = (bb[2] - bb[0]) / SS, (bb[3] - bb[1]) / SS
        P.rect(x - tw / 2 - pad[0], y - th / 2 - pad[1], x + tw / 2 + pad[0], y + th / 2 + pad[1], grad=(bg, bgcol2 or shade(bg, .6), (0, 1)), ol=ol, w=3)
    P.text(x, y, s, size, col, font, glow=glow)
