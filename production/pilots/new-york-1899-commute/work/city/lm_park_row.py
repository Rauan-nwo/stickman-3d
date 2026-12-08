"""Park Row Building (15 Park Row), 1896–1899, архитектор R. H. Robertson — в 1899 году самое высокое конторское здание мира.

Из источника (Википедия «Park Row Building», общеизвестные фото эпохи):
- около 30 этажей: 26 в основном объёме и по 4 в двух круглых башенках над главным фасадом; высота 391 фут (~119 м, совпадает с данными);
- узкий главный фасад (~104 фута) на Park Row: низ — серый гранит, выше известняк и светлый кирпич; фасад делится по вертикали
  на середину и две боковые «башни»-павильоны, которые наверху переходят в круглые башенки с медными куполами и фонарями;
- несколько ярусов балконов на консолях, колонны и пилястры в средних и верхних этажах, сильные карнизы;
- четыре женские фигуры (кариатиды) работы J. Massey Rhind на уровне четвёртого этажа; фигуры на башенках;
- боковые стены в 1899 году поднимались над соседями глухими кирпичными плоскостями, световой двор с запада, задний фасад на Theatre Alley.
ПРИБЛИЗИТЕЛЬНО (по общему виду, без обмеров): число осей окон, высоты ярусов и места балконов, рисунок колоннад, ордер, форма фигур,
этапы башенок (подиум, колоннада, аттик с круглыми окнами, купол с рёбрами, фонарь), состав крыши (машинная, баки, трубы, флагшток),
расположение окон на боковых и задней стенах. Медь куполов — свежая, коричневая (позеленела позже).

СВЕРКА 2026-12-08 (Википедия «Park Row Building», один проход; строитель модели писал по памяти):
подтверждено — 391 фут (119 м), 1896–1899, R. H. Robertson; фасад из двух крайних павильонов и середины в пять осей, западающей
выше 5-го этажа; четыре женские фигуры Rhind на 4-м этаже на консолях 3-го; две круглые четырёхэтажные башенки (этажи 28–31)
с медными куполами и круглыми окнами; боковые и задняя стены — простой красный кирпич, изначально выкрашенный в кремовый
(поэтому стены здесь кремовые). Этажность в статье расходится: 31 (NPS) или 29 (LPC).
НЕ СОВПАДАЕТ с моделью (оставлено приблизительным): по статье балконы павильонов — на 10, 18 и 27-м этажах, колонны
(терракота, дорические) — на 24–26-м; в модели колоннада на 20–22-м и балконы на других ярусах; на башенках в статье
8 кариатид и 16 фигур из листовой меди, в модели — по фигуре на углах подиума.
"""
import math
import numpy as np
from dkit import Fr, prism, inside
import dhouse as DH
import landmarks as LM

V = DH.V
ZB = 13.2          # верх гранитного низа (три этажа)
Z4 = 17.4          # верх 4-го этажа (кариатиды), балкон
ZR = 92.0          # главный карниз
NF = 22            # этажи 5–26
FH = (ZR - Z4) / NF


# ---------------------------------------------------------------- помощники
def sub(F, u0, y=0.0):
    """Местная система, сдвинутая вдоль стены на u0 и наружу на y."""
    p = F.o + F.u * u0 + F.n * y
    return Fr(F.M, p, F.u, uo=F.uo + u0)


def prof(F, u0, u1, pr, mat, col=None, caps=True):
    """Профиль [(y, z)…] против часовой в плоскости (y, z): от стены снизу наружу, вверх и обратно к стене; вытянут вдоль u."""
    p = np.asarray(pr, dtype=np.float64)
    q = np.roll(p, -1, 0)
    n = len(p)
    u0, u1 = np.atleast_1d(np.asarray(u0, dtype=np.float64)), np.atleast_1d(np.asarray(u1, dtype=np.float64))
    for a, b in zip(u0, u1):
        c = lambda uu, s: np.column_stack([np.full(n, uu), s[:, 0], s[:, 1]])
        F.quad(np.stack([c(a, p), c(b, p), c(b, q), c(a, q)], 1), mat, col)
        if caps:
            F.M.ngon(F.W(np.full(n, a), p[:, 0], p[:, 1]), p, mat, col)
            F.M.ngon(F.W(np.full(n, b), p[::-1, 0], p[::-1, 1]), p[::-1], mat, col)


def cornice(F, u0, u1, z, s, T, modil=True, dent=True):
    """Карниз: полочка, зубчики, модульоны (кронштейны-завитки) под венчающей плитой."""
    pr = [(0, 0), (0.16, 0), (0.16, 0.12), (0.30, 0.22), (0.30, 0.42), (0.42, 0.45), (0.42, 0.56), (1.10, 0.60), (1.10, 0.86),
          (1.22, 0.90), (1.30, 1.02), (1.30, 1.14), (0, 1.14)]
    prof(F, u0, u1, [(y * s, z + h * s) for y, h in pr], *T)
    if dent:
        ud = np.arange(u0 + 0.12 * s, u1 - 0.1 * s, 0.22 * s)
        F.box(ud, ud + 0.12 * s, 0.30 * s, 0.38 * s, z + 0.26 * s, z + 0.40 * s, *T, 'ftblr')
    if modil:
        um = np.arange(u0 + 0.35 * s, u1 - 0.3 * s, 0.62 * s)
        mp = [(0.42, 0.45), (0.48, 0.47), (0.86, 0.50), (1.02, 0.46), (1.08, 0.52), (1.06, 0.60), (0.42, 0.60)]
        prof(F, um, um + 0.17 * s, [(y * s, z + h * s) for y, h in mp], *T)


def column(M, F, u, y, z0, z1, r, T, ang):
    """Колонна: квадратный плинт, база, ствол с утонением, капитель с абакой."""
    x, yy = F.W(u, y, 0.0)[:2]
    rq = ang + math.pi / 4
    prism(M, x, yy, r * 1.75, z0, z0 + 0.22, 4, *T, rot=rq)
    LM.lathe(M, x, yy, [(r * 1.3, z0 + 0.22), (r * 1.3, z0 + 0.34), (r * 1.1, z0 + 0.42), (r * 1.15, z0 + 0.5), (r, z0 + 0.56)], 12, *T)
    prism(M, x, yy, r, z0 + 0.56, z1 - 0.6, 12, T[0], T[1] * 0.97, r1=r * 0.86, cap=False)
    LM.lathe(M, x, yy, [(r * 0.86, z1 - 0.6), (r * 0.95, z1 - 0.52), (r * 0.95, z1 - 0.46), (r * 1.3, z1 - 0.24)], 12, *T)
    prism(M, x, yy, r * 1.9, z1 - 0.24, z1, 4, *T, rot=rq)


def statue(M, x, y, z0, h, T, arms_up=True, ang=0.0):
    """Женская фигура в драпировке (кариатида): тело вращения + руки трубками."""
    pr = [(0.0, 0.0), (0.17, 0.0), (0.18, 0.06), (0.15, 0.30), (0.13, 0.46), (0.11, 0.56), (0.125, 0.66), (0.12, 0.72), (0.09, 0.79),
          (0.045, 0.81), (0.045, 0.84), (0.07, 0.87), (0.075, 0.92), (0.06, 0.97), (0.02, 1.0)]
    LM.lathe(M, x, y, [(a * h, z0 + b * h) for a, b in pr], 10, *T, rot=ang)
    c, s = math.cos(ang), math.sin(ang)
    for sg in (-1, 1):
        sx, sy = -s * sg, c * sg                                            # вбок от лица
        sh = np.array((x + sx * 0.12 * h, y + sy * 0.12 * h, z0 + 0.76 * h))
        if arms_up:
            el = sh + np.array((sx * 0.08 * h, sy * 0.08 * h, 0.13 * h))
            hd = np.array((x + sx * 0.07 * h, y + sy * 0.07 * h, z0 + 1.03 * h))
        else:
            el = sh + np.array((sx * 0.03 * h, sy * 0.03 * h, -0.22 * h))
            hd = el + np.array((c * 0.06 * h, s * 0.06 * h, -0.2 * h))
        for a, b in ((sh, el), (el, hd)):
            _rod(M, a, b, 0.032 * h, T)


def _rod(M, a, b, r, T, n=6):
    """Стержень из a в b (прямая призма)."""
    a, b = np.asarray(a, dtype=np.float64), np.asarray(b, dtype=np.float64)
    d = b - a
    L = float(np.linalg.norm(d))
    if L < 1e-4:
        return
    d /= L
    s = np.cross(d, (0.0, 0.0, 1.0)) if abs(d[2]) < 0.95 else np.cross(d, (1.0, 0.0, 0.0))
    s /= np.linalg.norm(s)
    t = np.cross(s, d)
    th = np.arange(n + 1) * 2 * math.pi / n
    ring = r * (np.cos(th)[:, None] * s + np.sin(th)[:, None] * t)
    A_, B_ = a + ring, b + ring
    P = np.stack([A_[:-1], A_[1:], B_[1:], B_[:-1]], 1)
    M.quads(P, np.zeros((n, 4, 2)), *T)


def balcony(F, u0, u1, z, dep, T, cons=1.15, h=1.0):
    """Балкон: плита на консолях-завитках и балюстрада по трём сторонам."""
    F.box(u0, u1, 0.0, dep, z, z + 0.28, *T, 'ftblr')
    F.box(u0 - 0.05, u1 + 0.05, 0.0, dep + 0.06, z + 0.22, z + 0.32, *T, 'ftblr')
    uc = np.arange(u0 + cons / 2, u1 - 0.2, cons)
    cp = [(0.0, -1.0), (0.14, -1.0), (0.2, -0.82), (0.34, -0.55), (dep * 0.6, -0.28), (dep - 0.12, -0.12), (dep - 0.1, 0.0), (0.0, 0.0)]
    prof(F, uc - 0.13, uc + 0.13, [(y, z + q) for y, q in cp], *T)
    LM.balustrade(sub(F, u0, dep - 0.05), u1 - u0, z + 0.32, T, h)
    fl = Fr(F.M, F.W(u0, 0.0, 0.0)[:2], F.n)
    LM.balustrade(sub(fl, 0.0, -0.02), dep - 0.4, z + 0.32, T, h)
    fr_ = Fr(F.M, F.W(u1, dep - 0.4, 0.0)[:2], -F.n)
    LM.balustrade(sub(fr_, 0.0, -0.02), dep - 0.4, z + 0.32, T, h)


def quoins(F, u, side, z0, z1, T, w=(1.1, 0.7), hh=0.62):
    """Рустованные углы: блоки через один длинный/короткий. side=+1 — блок вправо от u, −1 — влево."""
    zz = np.arange(z0, z1 - hh + 0.01, hh + 0.06)
    wl = np.where(np.arange(len(zz)) % 2 == 0, w[0], w[1])
    a = np.where(side > 0, u, u - wl)
    b = np.where(side > 0, u + wl, u)
    F.box(a, b, 0.0, 0.07, zz, zz + hh, *T, 'ftblr')


def oculus(M, cx, cy, zc, R, a, rad, T, G):
    """Круглое окно в цилиндре радиуса R, по направлению a: стекло и обрамление-кольцо."""
    th = np.linspace(0, 2 * math.pi, 17)
    t = np.array((-math.sin(a), math.cos(a)))
    nr = np.array((math.cos(a), math.sin(a)))
    def ring(rr, off):
        p = np.array((cx, cy)) + nr * (R + off)
        return np.column_stack([p[0] + t[0] * rr * np.cos(th), p[1] + t[1] * rr * np.cos(th), zc + rr * np.sin(th)])
    g = ring(rad, 0.02)[:-1]
    M.ngon(g[::-1], g[:, [0, 2]], G, V(0.4, 0.4, 0.4))
    i, o = ring(rad, 0.08), ring(rad + 0.24, 0.08)
    M.quads(np.stack([i[:-1], i[1:], o[1:], o[:-1]], 1)[:, ::-1], np.zeros((16, 4, 2)), *T)
    i2, o2 = ring(rad + 0.24, 0.08), ring(rad + 0.24, -0.02)
    M.quads(np.stack([i2[:-1], i2[1:], o2[1:], o2[:-1]], 1), np.zeros((16, 4, 2)), *T)


# ---------------------------------------------------------------- здание
def build(X, hs, rs):
    M, m = X.M, X.m
    if not LM.fr_mats:
        LM.fr_mats.update(m)
    nq0 = M.nq
    r = LM.ccw(np.asarray(hs['r'], dtype=np.float64))
    Htop = float(hs['h'])
    GR = (m['granite'], V(0.84, 0.83, 0.80))
    GRT = (m['granite'], V(0.93, 0.92, 0.88))
    LS = (m['ashlar'], V(0.93, 0.90, 0.83))
    LST = (m['ashlar'], V(1.0, 0.97, 0.90))
    BF = (m['ashlar'], V(0.90, 0.87, 0.80))
    SB = (m['plaster'], V(0.90, 0.85, 0.74))          # боковые и задняя стены: кирпич, в 1899 году выкрашенный в кремовый (Википедия)
    SBT = (m['stone'], V(0.85, 0.82, 0.76))
    CU = (m['tin'], V(0.50, 0.33, 0.22))
    CUD = (m['tin'], V(0.38, 0.25, 0.17))
    SASH = (m['paint'], V(0.14, 0.12, 0.10))
    WOOD = (m['paint'], V(0.20, 0.12, 0.07))
    G = m['glass']

    # главный фасад — ребро с нормалью к Park Row
    best, bd = None, -9.0
    for j, o, u, L in LM.edges(r):
        d = float(np.array((u[1], -u[0])) @ np.array((-0.54, 0.84))) + L / 200.0
        if L > 12.0 and d > bd:
            best, bd = (j, o, u, L), d
    jf, of, uf, LF = best
    F = Fr(M, of, uf, uo=0.0)
    ang = math.atan2(uf[1], uf[0])
    PW = 9.0                                                              # ширина павильона-«башни»
    RC = 0.6                                                              # западание середины выше гранитного низа

    # ---------- уровни этажей
    up = [(Z4 + k * FH, Z4 + (k + 1) * FH) for k in range(NF)]
    zb5 = up[3][0]       # балкон над 7-м этажом
    zcol0 = up[15][0]    # колоннада 20–22-го этажей
    zcol1 = up[18][0]
    zatt = up[20][0]     # аттик 25–26

    def upper_floors(Fs, L, nb, center):
        """Этажи 5–26 одного участка главного фасада."""
        for k, (z0, z1) in enumerate(up):
            if k < 3:
                W, T, kind, pil = LS, LST, 'rect', 0.5
            elif k < 15:
                W, T, kind, pil = BF, LST, 'rect', (0.0 if center else 0.0)
            elif k < 18:
                W, T, kind, pil = LS, LST, ('arch' if k == 17 else 'rect'), 0.0
            elif k < 20:
                W, T, kind, pil = BF, LST, 'rect', 0.55
            else:
                W, T, kind, pil = LS, LST, ('arch' if k == 21 else 'rect'), 0.5
            ww = 2.3 if center else 1.4
            wh = FH * (0.52 if kind == 'arch' else 0.6)
            LM.band(Fs, L, z0, z1, nb, W, T, G, kind, ww=ww, wh=wh, sill=0.8, pil=pil, ent=(0.25 if k in (2, 14, 19) else 0.0), sash=SASH)

    # ---------- гранитный низ (этажи 1–3), руст
    for (u0, u1, nb) in ((0.0, PW, 2), (LF - PW, LF, 2)):
        Fs = sub(F, u0)
        LM.band(Fs, u1 - u0, 0.0, 5.4, nb, GR, GRT, G, 'arch', ww=2.7, wh=2.9, sill=0.5, rust=True, sash=SASH, d=0.35)
        LM.band(Fs, u1 - u0, 5.4, 9.3, nb, GR, GRT, G, 'rect', ww=1.6, wh=2.4, sill=0.8, rust=True, sash=SASH)
        LM.band(Fs, u1 - u0, 9.3, ZB, nb, GR, GRT, G, 'rect', ww=1.6, wh=2.3, sill=0.8, rust=True, sash=SASH)
    cw = (LF - 2 * PW) / 3.0
    for i in range(3):
        Fs = sub(F, PW + i * cw)
        if i == 1:                                                       # главный вход: арка в два этажа
            LM.band(Fs, cw, 0.0, 9.3, 1, GR, GRT, G, 'arch', ww=3.6, wh=5.0, sill=0.0, rust=True, sash=None, d=0.9)
        else:
            LM.band(Fs, cw, 0.0, 5.4, 1, GR, GRT, G, 'arch', ww=2.8, wh=2.9, sill=0.5, rust=True, sash=SASH, d=0.35)
            LM.band(Fs, cw, 5.4, 9.3, 1, GR, GRT, G, 'rect', ww=2.4, wh=2.4, sill=0.8, rust=True, sash=SASH)
        LM.band(Fs, cw, 9.3, ZB, 1, GR, GRT, G, 'rect', ww=2.4, wh=2.3, sill=0.8, rust=True, sash=SASH)
    # вход: двери, фрамуга, ступени, фонари
    uc = PW + 1.5 * cw
    F.box(uc - 1.75, uc + 1.75, -0.9, -0.84, 0.0, 3.9, *WOOD, 'f')
    F.box(uc - 0.04, uc + 0.04, -0.84, -0.8, 0.0, 3.9, *WOOD, 'f')
    for sg in (-1, 1):
        F.box(uc + sg * 0.9 - 0.5, uc + sg * 0.9 + 0.5, -0.84, -0.82, 0.5, 3.5, G, V(0.35, 0.35, 0.35), 'f')
    F.box(uc - 1.8, uc + 1.8, -0.84, -0.6, 3.9, 4.15, *GRT, 'ftb')
    F.box(uc - 2.3, uc + 2.3, 0.0, 0.25, 0.0, 9.3, *GRT, 'f') if False else None
    st = np.arange(3)
    F.box(uc - 2.6 + st * 0.0, uc + 2.6, 0.0, 0.9 - st * 0.3, st * 0.16, (st + 1) * 0.16, *GRT, 'ftlr')
    th = np.linspace(math.pi, 0, 13)                                       # клинчатые камни арки
    R0, R1 = 1.8, 2.55
    for a0, a1 in zip(th[:-1], th[1:]):
        P = [(uc + R0 * math.cos(a0), 0.06, 5.0 + R0 * math.sin(a0)), (uc + R0 * math.cos(a1), 0.06, 5.0 + R0 * math.sin(a1)),
             (uc + R1 * math.cos(a1), 0.06, 5.0 + R1 * math.sin(a1)), (uc + R1 * math.cos(a0), 0.06, 5.0 + R1 * math.sin(a0))]
        F.quad([P[1], P[0], P[3], P[2]], *GRT)
    F.box(uc - 0.35, uc + 0.35, -0.1, 0.3, 6.6, 7.9, *GRT, 'ftblr')         # замковый камень
    for sg in (-1, 1):                                                     # фонари на кронштейнах
        p = F.W(uc + sg * 2.9, 0.0, 0.0)
        q = F.W(uc + sg * 2.9, 0.9, 0.0)
        _rod(M, (p[0], p[1], 3.6), (q[0], q[1], 3.6), 0.04, (m['iron'], None))
        _rod(M, (q[0], q[1], 3.6), (q[0], q[1], 3.35), 0.03, (m['iron'], None))
        LM.lathe(M, q[0], q[1], [(0.04, 2.95), (0.2, 3.05), (0.22, 3.2), (0.14, 3.35), (0.04, 3.4)], 10, m['paint'], V(0.95, 0.92, 0.8))
    # пояс над гранитом
    prof(F, -0.1, LF + 0.1, [(0, ZB - 0.25), (0.2, ZB - 0.25), (0.35, ZB - 0.05), (0.5, ZB), (0.5, ZB + 0.25), (0, ZB + 0.25)], *GRT)

    # ---------- 4-й этаж с кариатидами
    for (u0, u1, nb) in ((0.0, PW, 2), (LF - PW, LF, 2)):
        LM.band(sub(F, u0), u1 - u0, ZB + 0.25, Z4, nb, LS, LST, G, 'rect', ww=1.4, wh=2.4, sill=0.9, sash=SASH)
    LM.band(sub(F, PW, -RC), LF - 2 * PW, ZB + 0.25, Z4, 3, LS, LST, G, 'rect', ww=2.3, wh=2.4, sill=0.9, sash=SASH)
    for i in range(4):
        uq = PW + i * cw
        F.box(uq - 0.5, uq + 0.5, -RC, 0.75, ZB + 0.25, ZB + 1.0, *LST, 'ftblr')      # пьедестал
        x, y = F.W(uq, 0.25, 0.0)[:2]
        statue(M, x, y, ZB + 1.0, 3.0, LST, True, ang - math.pi / 2)
        F.box(uq - 0.42, uq + 0.42, -RC, 0.62, ZB + 4.05, Z4 - 0.02, *LST, 'ftblr')    # капитель-подушка над головой
    balcony(F, PW - 0.2, LF - PW + 0.2, Z4, 1.3, LST)
    for u0 in (0.0, LF - PW):
        balcony(F, u0 + 1.0, u0 + PW - 1.0, Z4, 0.9, LST, h=0.9)

    # ---------- ствол: павильоны и западающая середина
    for u0 in (0.0, LF - PW):
        Fs = sub(F, u0)
        upper_floors(Fs, PW, 2, False)
        quoins(Fs, 0.0, 1, Z4, zcol0, LST)
        quoins(Fs, PW, -1, Z4, zcol0, LST)
    Fc = sub(F, PW, -RC)
    upper_floors(Fc, LF - 2 * PW, 3, True)
    F.box(PW - 0.01, PW, -RC, 0.0, ZB, ZR, *BF, 'r')                     # торцы западания
    F.box(LF - PW, LF - PW + 0.01, -RC, 0.0, ZB, ZR, *BF, 'l')
    # пояса-карнизы между частями
    for z in (zb5, zcol1, zatt):
        prof(F, -0.1, LF + 0.1, [(0, z - 0.3), (0.15, z - 0.3), (0.3, z - 0.1), (0.45, z), (0.45, z + 0.2), (0, z + 0.2)], *LST)
    # балконы ярусами
    balcony(F, PW - 0.3, LF - PW + 0.3, zb5 + 0.2, 1.1, LST)
    for z in (up[9][0], ):
        for u0 in (0.0, LF - PW):
            balcony(F, u0 + 1.2, u0 + PW - 1.2, z, 0.8, LST, h=0.9)
    balcony(F, -0.2, LF + 0.2, zcol0, 1.5, LST)
    balcony(F, PW - 0.3, LF - PW + 0.3, zcol1 + 0.2, 1.0, LST)
    # колоннада 20–22-го этажей: середина — свободные колонны, павильоны — парные
    zc0, zc1 = zcol0 + 0.32, zcol1 - 0.05
    for i in range(4):
        column(M, F, PW + i * cw, 0.55 - RC + 0.4, zc0, zc1, 0.42, LST, ang)
    for u0 in (0.0, LF - PW):
        for uq in (u0 + 0.75, u0 + 1.9, u0 + PW - 1.9, u0 + PW - 0.75):
            column(M, F, uq, 0.6, zc0, zc1, 0.36, LST, ang)
    F.box(-0.1, LF + 0.1, -RC, 1.25, zc1, zc1 + 0.25, *LST, 'ftblr')        # архитрав над колоннадой
    # пилястры 23–24-го этажа на павильонах
    for u0 in (0.0, LF - PW):
        F.box(np.array([u0 + 0.2, u0 + PW - 0.8]), np.array([u0 + 0.8, u0 + PW - 0.2]), 0.0, 0.25, zcol1 + 0.4, zatt - 0.3, *LST, 'flr')
    # главный карниз и балюстрада парапета
    cornice(F, -0.3, LF + 0.3, ZR - 1.6, 1.45, LST)
    LM.balustrade(sub(F, PW, -0.3), LF - 2 * PW, ZR, LST, 1.1)
    F.box(PW - 0.3, LF - PW + 0.3, -0.7, 0.0, ZR - 0.05, ZR + 0.12, *LST, 'tf')

    # ---------- боковые и задняя стены (кирпич, ряды окон, глухие плоскости)
    zs_side = [(0.0, 5.4), (5.4, 9.3), (9.3, ZB), (ZB, Z4)] + up
    for j, o, u, L in LM.edges(r):
        if j == jf:
            continue
        Fs = Fr(M, o, u, uo=j * 3.7)
        if L < 3.0:
            Fs.box(0.0, L, -0.4, 0.0, 0.0, ZR, *SB, 'f')
        else:
            # участки с окнами: у длинной стены — только у переднего и заднего края, середина глухая (над соседями)
            if L > 20.0:
                segs = [(0.0, 5.2, True), (5.2, L - 7.8, False), (L - 7.8, L, True)]
            else:
                segs = [(0.0, L, True)]
            for a, b, win in segs:
                Fw = sub(Fs, a)
                if win:
                    nb = max(1, int(round((b - a) / 2.6)))
                    for k, (z0, z1) in enumerate(zs_side):
                        LM.band(Fw, b - a, z0, z1, nb, SB, SBT, G, 'arch' if k in (0, 25) else 'rect', ww=1.15, wh=min(2.0, (z1 - z0) * 0.58),
                                sill=0.8, sash=SASH)
                else:
                    Fw.box(0.0, b - a, -0.4, 0.0, 0.0, ZR, *SB, 'f')
                    zz = np.array([ZB, zb5, zcol1, zatt])                  # кирпичные пояса на глухой стене
                    Fw.box(0.0, b - a, 0.0, 0.05, zz, zz + 0.35, *SB, 'ftb')
        # парапет с покрытием
        Fs.box(0.0, L, -0.4, 0.0, ZR, ZR + 1.0, *SB, 'fk')
        Fs.box(-0.05, L + 0.05, -0.45, 0.06, ZR + 1.0, ZR + 1.15, *SBT, 'ftbk')
        if L > 6.0 and j != jf:                                            # простой карниз на боковых стенах
            prof(Fs, 0.0, L, [(0, ZR - 0.5), (0.2, ZR - 0.5), (0.5, ZR - 0.1), (0.5, ZR), (0, ZR)], *SB)
    # водопроводные/пожарные лестницы на задней стене не моделируем

    # ---------- крыша
    M.ngon(np.column_stack([r, np.full(len(r), ZR)]), r, m['tar'], V(0.8, 0.8, 0.8))
    def P(u, dpt):
        return F.W(u, -dpt, 0.0)[:2]
    def ok(u, dpt, w, d):
        pts = np.array([P(u + a, dpt + b) for a in (-w / 2, w / 2) for b in (-d / 2, d / 2)])
        return bool(inside(r, pts[:, 0], pts[:, 1]).all())
    # машинное отделение лифтов: кирпичная надстройка с окнами
    for (u_, d_, w_, dd, hh) in ((LF / 2, 15.0, 9.0, 6.0, 5.6), (LF / 2 - 3.0, 24.0, 5.0, 4.0, 3.6)):
        if not ok(u_, d_, w_, dd):
            continue
        sq = LM.square(P(u_, d_), uf, w_, dd)
        for jj, o, u, L in LM.edges(sq):
            fq = Fr(M, o, u, uo=jj * 2.1)
            LM.band(fq, L, ZR, ZR + hh, max(1, int(L / 2.8)), SB, SBT, G, 'rect', ww=1.0, wh=1.4, sill=1.2, sash=SASH)
            fq.box(-0.1, L + 0.1, -0.4, 0.2, ZR + hh, ZR + hh + 0.3, *SBT, 'ftblr')
        M.ngon(np.column_stack([sq, np.full(4, ZR + hh + 0.3)]), sq, m['tar'], V(0.7, 0.7, 0.7))
    # водяные баки на железных опорах
    for (u_, d_) in ((LF / 2 - 4.5, 31.0), (LF / 2 + 4.0, 31.0), (LF / 2 + 6.0, 22.0)):
        if not ok(u_, d_, 5.0, 5.0):
            continue
        x, y = P(u_, d_)
        for a in np.arange(4) * math.pi / 2 + math.pi / 4:
            _rod(M, (x + 1.7 * math.cos(a), y + 1.7 * math.sin(a), ZR), (x + 1.5 * math.cos(a), y + 1.5 * math.sin(a), ZR + 3.2), 0.1, (m['iron'], None))
        prism(M, x, y, 2.1, ZR + 3.0, ZR + 3.2, 4, m['iron'], None, rot=math.pi / 4)
        prism(M, x, y, 1.9, ZR + 3.2, ZR + 7.2, 16, m['tankwood'], V(0.72, 0.66, 0.58), cap=False)
        for zh in (3.6, 4.6, 5.6, 6.6):
            prism(M, x, y, 1.93, ZR + zh, ZR + zh + 0.06, 16, m['iron'], None, cap=False)
        prism(M, x, y, 2.05, ZR + 7.2, ZR + 8.4, 16, m['tankwood'], V(0.6, 0.56, 0.5), r1=0.15)
    # трубы
    for (u_, d_) in ((1.0, 34.0), (1.0, 20.0), (LF - 2.5, 12.0), (LF / 2, 40.0)):
        if not ok(u_, d_, 1.6, 1.2):
            continue
        sq = LM.square(P(u_, d_), uf, 1.4, 1.0)
        for jj, o, u, L in LM.edges(sq):
            fq = Fr(M, o, u)
            fq.box(0.0, L, -0.01, 0.0, ZR, ZR + 4.2, *SB, 'f')
            fq.box(-0.12, L + 0.12, -0.12, 0.12, ZR + 4.2, ZR + 4.55, *SBT, 'ftb')
        M.ngon(np.column_stack([sq, np.full(4, ZR + 4.55)]), sq, m['tar'], V(0.3, 0.3, 0.3))
    # флагшток над серединой фасада
    fx, fy = P(LF / 2, 0.4)
    prism(M, fx, fy, 0.5, ZR + 1.25, ZR + 1.8, 8, *LST)
    prism(M, fx, fy, 0.1, ZR + 1.8, ZR + 16.0, 8, m['paint'], V(0.85, 0.83, 0.78), r1=0.05)
    LM.lathe(M, fx, fy, [(0.02, ZR + 16.0), (0.16, ZR + 16.15), (0.02, ZR + 16.3)], 8, m['gilt'], V(1.0, 0.85, 0.5))

    # ---------- башенки над павильонами
    zp1 = ZR + 3.6
    for u0 in (0.0, LF - PW):
        uc = u0 + PW / 2
        cx, cy = P(uc, 4.6)
        sq = LM.square((cx, cy), uf, PW - 0.2, 8.8)
        sq = sq if LM.area(sq) > 0 else sq[::-1]
        # подиум (квадратный ярус) с окнами, углами-лопатками и карнизом
        for jj, o, u, L in LM.edges(sq):
            fq = Fr(M, o, u, uo=jj * 2.3)
            LM.band(fq, L, ZR, zp1, 2, LS, LST, G, 'rect', ww=1.2, wh=1.9, sill=0.9, pil=0.7, sash=SASH)
            prof(fq, -0.15, L + 0.15, [(0, zp1 - 0.4), (0.15, zp1 - 0.4), (0.3, zp1 - 0.15), (0.45, zp1), (0.45, zp1 + 0.3), (0, zp1 + 0.3)], *LST)
        M.ngon(np.column_stack([sq, np.full(4, zp1 + 0.3)]), sq, m['tar'], V(0.6, 0.6, 0.6))
        for p in sq:                                                       # фигуры на углах подиума
            d = np.array((cx, cy)) - p
            d /= np.linalg.norm(d)
            q = p + d * 0.75
            prism(M, q[0], q[1], 0.5, zp1 + 0.3, zp1 + 0.9, 4, *LST, rot=ang + math.pi / 4)
            statue(M, q[0], q[1], zp1 + 0.9, 2.3, LST, False, math.atan2(-d[1], -d[0]))
        z = zp1 + 0.3
        # цоколь круглой части
        LM.lathe(M, cx, cy, [(4.25, z), (4.25, z + 0.5), (4.05, z + 0.7), (3.75, z + 0.8)], 24, *LST)
        z += 0.8
        # барабан с колоннадой (два этажа)
        zd1 = z + 7.4
        prism(M, cx, cy, 3.45, z, zd1, 24, *LS, cap=False)
        for k in range(12):
            a = k * math.pi / 6
            column(M, Fr(M, (cx, cy), (1.0, 0.0)), 3.85 * math.cos(a), -3.85 * math.sin(a), z, zd1, 0.25, LST, a)
            for (za, zb_) in ((z + 0.8, z + 3.2), (z + 4.3, z + 6.6)):     # окна между колоннами
                a0, a1 = a + 0.13, a + math.pi / 6 - 0.13
                p0 = np.array((cx + 3.46 * math.cos(a0), cy + 3.46 * math.sin(a0)))
                p1 = np.array((cx + 3.46 * math.cos(a1), cy + 3.46 * math.sin(a1)))
                e = p1 - p0
                Le = float(np.hypot(*e))
                fw = Fr(M, p0, e / Le)
                fw.box(0.12, Le - 0.12, 0.0, 0.03, za, zb_, G, V(0.4, 0.4, 0.4), 'f')
                fw.box(0.0, Le, 0.0, 0.1, za - 0.2, za, *LST, 'ftblr')
                fw.box(Le / 2 - 0.03, Le / 2 + 0.03, 0.03, 0.05, za, zb_, *SASH, 'f')
                fw.box(0.12, Le - 0.12, 0.03, 0.05, (za + zb_) / 2 - 0.03, (za + zb_) / 2 + 0.03, *SASH, 'f')
            # балкончик-перила между ярусами окон
            prism(M, cx, cy, 3.62, z + 3.6, z + 3.8, 24, *LST, cap=False)
        # антаблемент
        LM.lathe(M, cx, cy, [(3.45, zd1), (4.3, zd1), (4.3, zd1 + 0.55), (4.5, zd1 + 0.7), (4.6, zd1 + 0.95), (3.4, zd1 + 0.95)], 24, *LST)
        z = zd1 + 0.95
        # аттик с круглыми окнами
        za1 = z + 2.4
        prism(M, cx, cy, 3.35, z, za1, 24, *LS, cap=False)
        for k in range(12):
            a = (k + 0.5) * math.pi / 6
            oculus(M, cx, cy, z + 1.2, 3.35, a, 0.55, LST, G)
        for k in range(12):                                                 # лопатки аттика
            a = k * math.pi / 6
            prism(M, cx + 3.42 * math.cos(a), cy + 3.42 * math.sin(a), 0.22, z, za1, 4, *LST, rot=a + math.pi / 4)
        LM.lathe(M, cx, cy, [(3.35, za1), (3.75, za1 + 0.25), (3.9, za1 + 0.5), (3.3, za1 + 0.5)], 24, *LST)
        z = za1 + 0.5
        # купол с рёбрами (медь)
        zl = Htop - 5.6
        hd = zl - z
        tt = np.radians(np.linspace(0, 76, 10))
        pr = [(float(3.3 * math.cos(q)), float(z + hd * math.sin(q) / math.sin(math.radians(76)))) for q in tt]
        LM.lathe(M, cx, cy, pr, 24, *CU)
        for k in range(12):
            a = k * math.pi / 6
            for q0, q1 in zip(pr, pr[1:]):
                p0 = np.array((cx + (q0[0] + 0.06) * math.cos(a), cy + (q0[0] + 0.06) * math.sin(a), q0[1]))
                p1 = np.array((cx + (q1[0] + 0.06) * math.cos(a), cy + (q1[0] + 0.06) * math.sin(a), q1[1]))
                _rod(M, p0, p1, 0.1, CUD, n=4)
        for k in range(4):                                                  # слуховые окошки в куполе
            a = k * math.pi / 2 + ang + math.pi / 12
            q = pr[3]
            oculus(M, cx, cy, q[1] + 0.2, q[0] - 0.25, a, 0.32, CU, G)
        # фонарь
        prism(M, cx, cy, 1.25, zl, zl + 0.35, 16, *CU)
        z = zl + 0.35
        prism(M, cx, cy, 0.75, z, z + 1.9, 12, G, V(0.35, 0.35, 0.35), cap=False)
        for k in range(8):
            a = k * math.pi / 4
            prism(M, cx + 1.0 * math.cos(a), cy + 1.0 * math.sin(a), 0.09, z, z + 1.9, 8, *CU)
        prism(M, cx, cy, 1.2, z + 1.9, z + 2.2, 16, *CU)
        z += 2.2
        LM.lathe(M, cx, cy, [(1.05, z), (0.95, z + 0.45), (0.6, z + 0.85), (0.18, z + 1.05)], 12, *CU)
        z += 1.05
        LM.lathe(M, cx, cy, [(0.08, z), (0.22, z + 0.15), (0.22, z + 0.35), (0.08, z + 0.5)], 10, m['gilt'], V(1.0, 0.85, 0.5))
        prism(M, cx, cy, 0.05, z + 0.5, Htop, 6, m['gilt'], V(1.0, 0.85, 0.5), r1=0.015)
    print(f'[lm_park_row] {M.nq - nq0} quads (front edge {jf}, L={LF:.1f})')
