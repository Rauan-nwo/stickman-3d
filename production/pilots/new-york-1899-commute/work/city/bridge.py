"""Бруклинский мост (1883) в виде 1899 года: башни, тросы, подвески и ванты, фермы настила, променад, анкерные массивы,
каменный подход и станция у Park Row; эстакада City Hall branch над Park Row и Third Avenue El над Bowery.

Из источников (Википедия «Brooklyn Bridge» и общеизвестные данные):
- главный пролёт 486 м (1595,5 фута), боковые ~284 м; настил шириной ~26 м (85 футов); просвет под настилом ~41 м в середине;
- башни из гранита и известняка, ~84 м над водой (276,5 фута), над настилом — три устоя и две стрельчатые (готические)
  арки, проёмы ~10,3 м шириной и ~35,7 м высотой над проезжей частью; в плане верх ~41,5 × 16 м;
- четыре главных троса диаметром ~0,4 м, вертикальные подвески и наклонные ванты-оттяжки от верха башен;
- шесть продольных ферм; по краям проезжие части, ближе к середине два пути канатной дороги (с 1883, вагоны на тросе),
  посередине приподнятый деревянный променад для пешеходов;
- анкерные массивы из гранита, ~39 × 36 м, проезд идёт поверх, с боков массив поднимается стенами выше настила;
- манхэттенский подход — каменные арки над улицами, под ними склады (сдавались городом в аренду);
- станция у Park Row (1883, перестроена 1890-е) — железный остеклённый павильон над каменным низом.
ПРИБЛИЗИТЕЛЬНО, по общему виду фотографий эпохи: число и вид пилястр-контрфорсов, профили откосов арок, карниз с поребриком
на кронштейнах, вид сёдел наверху, шаг подвесок и вант, фонари и скамьи на променаде, вид станции у Park Row (часы, вывеска,
лестницы, фермы), станционные домики эстакады. Обмеров не было. Ось и места — work/city/sites.py.

СВЕРКА 2026-12-08 (Википедия «Brooklyn Bridge», один проход; строитель модели писал по памяти):
подтверждено — главный пролёт 1595,5 фута (486,3 м), боковые по 930 футов, ширина 85 футов, просвет 127 футов над водой;
башни неоготические с парой стрельчатых арок; шесть ферм; променад выше проезжих частей; подходы на каменных арках;
канатная дорога с 25 сентября 1883 года. Расходится: высота башен в карточке статьи — 272 фута (в пересказе 278), а не 276,5;
анкерные массивы в пересказе — известняковые. В 1898 году на проезжие части моста пустили трамваи — в модели трамваев на мосту нет.
Вид станции у Park Row 1890-х в статье не описан — он по общему виду фотографий.
"""
import math
import numpy as np
from dkit import Mesh, Fr, prism
import dhouse as DH
import sites as S
import landmarks as LM

V = DH.V
ZP = [(S.BR_T_TERM, 8.0), (S.BR_T_ANCH, 26.0), (S.BR_T_TOW1, 35.0), ((S.BR_T_TOW1 + S.BR_T_TOW2) / 2, 40.0), (S.BR_T_TOW2, 35.0),
      (S.BR_T_ANCH2, 26.0), (S.BR_T_ANCH2 + 420.0, 6.0)]


def zd(t):
    return np.interp(t, [p[0] for p in ZP], [p[1] for p in ZP])


def tube(M, pts, r, n, mat, col=None):
    pts = np.asarray(pts, dtype=np.float64)
    d = np.gradient(pts, axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None]
    side = np.cross(d, np.array([0.0, 0.0, 1.0]))
    bad = np.linalg.norm(side, axis=1) < 1e-6                              # вертикальный отрезок: бок — по оси x
    side[bad] = np.array([1.0, 0.0, 0.0])
    side /= np.maximum(np.linalg.norm(side, axis=1), 1e-6)[:, None]
    up = np.cross(side, d)
    th = np.arange(n + 1) * 2 * math.pi / n
    ring = pts[:, None, :] + r * (np.cos(th)[None, :, None] * side[:, None, :] + np.sin(th)[None, :, None] * up[:, None, :])
    P = np.stack([ring[:-1, :-1], ring[1:, :-1], ring[1:, 1:], ring[:-1, 1:]], 2).reshape(-1, 4, 3)
    M.quads(P, np.zeros((len(P), 4, 2)), mat, col)


def rect(t0, t1, w):
    return np.array([S.br(t0, w), S.br(t1, w), S.br(t1, -w), S.br(t0, -w)])


# ---------------------------------------------------------------- помощники
def BP(t, s, z):
    x, y = S.br(t, s)
    return (x, y, z)


def bars(M, P0, P1, r, mat, col=None):
    """Пачка квадратных стержней между точками P0[i] и P1[i] (мир), по 4 грани."""
    P0, P1 = np.asarray(P0, np.float64).reshape(-1, 3), np.asarray(P1, np.float64).reshape(-1, 3)
    d = P1 - P0
    L = np.maximum(np.linalg.norm(d, axis=1), 1e-6)
    d = d / L[:, None]
    a = np.where(np.abs(d[:, 2:3]) > 0.9, np.array([[1.0, 0.0, 0.0]]), np.array([[0.0, 0.0, 1.0]]))
    s1 = np.cross(d, a)
    s1 /= np.linalg.norm(s1, axis=1)[:, None]
    s2 = np.cross(d, s1)
    c = [(s1 + s2), (-s1 + s2), (-s1 - s2), (s1 - s2)]
    Q = []
    for k in range(4):
        e0, e1 = c[k] * r, c[(k + 1) % 4] * r
        Q.append(np.stack([P0 + e0, P0 + e1, P1 + e1, P1 + e0], 1))
    Q = np.concatenate(Q)
    M.quads(Q, np.zeros((len(Q), 4, 2)), mat, col)


def wq(fr, c, ref, mat, col=None):
    """Четырёхугольники в местных координатах fr; обход сам разворачивается лицом к точке ref (местной, одна или на каждый)."""
    c = np.asarray(c, np.float64).reshape(-1, 4, 3)
    if len(c) == 0:
        return
    ref = np.broadcast_to(np.asarray(ref, np.float64), (len(c), 3))
    P = fr.W(c[..., 0], c[..., 1], c[..., 2])
    R = fr.W(ref[:, 0], ref[:, 1], ref[:, 2])
    n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]) + np.cross(P[:, 2] - P[:, 0], P[:, 3] - P[:, 0])
    fl = ((R - P.mean(1)) * n).sum(1) < 0
    uv = np.stack([c[..., 0] + c[..., 1] + fr.uo, c[..., 2]], -1)
    P[fl], uv[fl] = P[fl][:, ::-1], uv[fl][:, ::-1]
    fr.M.quads(P, uv, mat, col)


def wng(fr, pts, ref, mat, col=None):
    """Многоугольник в местных координатах, лицом к ref."""
    p = np.asarray(pts, np.float64)
    W = fr.W(p[:, 0], p[:, 1], p[:, 2])
    n = np.zeros(3)
    for i in range(len(W)):
        a, b = W[i], W[(i + 1) % len(W)]
        n += ((a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1]))
    R = fr.W(*np.asarray(ref, np.float64))
    uv = np.column_stack([p[:, 0] + p[:, 1] + fr.uo, p[:, 2]])
    if np.dot(R - W.mean(0), n) < 0:
        W, uv = W[::-1], uv[::-1]
    fr.M.ngon(W, uv, mat, col)


def lamp(M, m, x, y, z, h=3.6, arm=0.0, ang=0.0):
    """Уличный фонарь: тумба, столб, четырёхгранный фонарь с колпаком; arm — вынос на кронштейне."""
    IC = (m['paint'], V(0.15, 0.16, 0.14))
    prism(M, x, y, 0.17, z, z + 0.55, 8, *IC, r1=0.1)
    prism(M, x, y, 0.075, z + 0.55, z + h, 8, *IC, r1=0.055, cap=False)
    if arm:
        x1, y1 = x + arm * math.cos(ang), y + arm * math.sin(ang)
        bars(M, [(x, y, z + h - 0.1)], [(x1, y1, z + h - 0.1)], 0.035, *IC)
        x, y = x1, y1
    prism(M, x, y, 0.06, z + h - 0.1, z + h + 0.05, 4, *IC, rot=math.pi / 4)
    prism(M, x, y, 0.17, z + h + 0.05, z + h + 0.6, 4, m['glass'], V(0.95, 0.88, 0.66), r1=0.25, rot=math.pi / 4)
    prism(M, x, y, 0.32, z + h + 0.6, z + h + 0.85, 4, *IC, r1=0.04, rot=math.pi / 4)


M_GL = [None, V(0.95, 0.88, 0.66)]

# пиксельный шрифт 5 × 7 для вывески станции
GLYPH = {
    'B': ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
    'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    'K': ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
    'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    'Y': ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
    'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    'I': ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
    'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    'G': ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
    'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    'S': ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    'C': ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
    'H': ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    'W': ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
}


def letters(fr, text, uc, z0, px, y, mat, col):
    """Надпись пиксельными квадратиками по центру uc; низ строки z0; px — размер точки."""
    n = len(text)
    w = (n * 6 - 1) * px
    u0 = uc - w / 2
    U, Z = [], []
    for i, ch in enumerate(text):
        g = GLYPH.get(ch)
        if g is None:
            continue
        for r_, row in enumerate(g):
            for c_, b in enumerate(row):
                if b == '1':
                    U.append(u0 + (i * 6 + c_) * px)
                    Z.append(z0 + (6 - r_) * px)
    U, Z = np.array(U), np.array(Z)
    fr.box(U, U + px, y, y + 0.03, Z, Z + px, mat, col, 'f')


def outline(a, b, e, zb, zs, n=8):
    """Контур стрельчатого проёма (u, z): вверх по левому откосу, по двум дугам через острие, вниз по правому. e — расширение."""
    A, B = a - e, b + e
    R = B - A
    ph = np.radians(np.linspace(0.0, 60.0, n + 1))
    left = np.column_stack([B - R * np.cos(ph), zs + R * np.sin(ph)])
    right = np.column_stack([A + R * np.cos(ph[::-1]), zs + R * np.sin(ph[::-1])])
    return np.vstack([[A, zb], left, right[1:], [B, zb]])


def ribbon(fr, p0, p1, y0, y1, ref, mat, col=None):
    """Полоса между линиями p0 и p1 (u, z): p0 на плоскости y0, p1 на y1 (одинаковое число точек)."""
    q = lambda p, y: np.column_stack([p[:, 0], np.full(len(p), y), p[:, 1]])
    a0, a1 = q(p0, y0), q(p1, y1)
    c = np.stack([a0[:-1], a0[1:], a1[1:], a1[:-1]], 1)
    wq(fr, c, ref(c) if callable(ref) else ref, mat, col)


def slope_ring(fr, b0, z0, b1, z1, mat, col=None):
    """Скос (откос-«отлив») между прямоугольниками b0 = (u0, u1, y0, y1) на z0 и b1 на z1 — лицом наружу."""
    def ring(b, z):
        u0, u1, y0, y1 = b
        return np.array([(u0, y0, z), (u1, y0, z), (u1, y1, z), (u0, y1, z)])
    r0, r1 = ring(b0, z0), ring(b1, z1)
    c = np.stack([r0, np.roll(r0, -1, 0), np.roll(r1, -1, 0), r1], 1)
    cu, cy = (b0[0] + b0[1]) / 2, (b0[2] + b0[3]) / 2
    ce = c.mean(1)
    ref = ce + np.column_stack([ce[:, 0] - cu, ce[:, 1] - cy, np.full(4, 2.0)])
    wq(fr, c, ref, mat, col)


def routline(uc, r, zb, zs, n=12):
    """Контур полуциркульного проёма (u, z): вверх по левому откосу, по дуге, вниз по правому."""
    th = np.linspace(0.0, math.pi, n + 1)
    return np.vstack([[uc - r, zb], np.column_stack([uc - r * np.cos(th), zs + r * np.sin(th)]), [uc + r, zb]])


def vault_wall(M, m, ring, z1, bw, ww, zsp, ST, TR, kind='door', z0=0.0, minL=6.0):
    """Каменные стены по контуру ring (против часовой) с полуциркульными арками складов: откосы, архивольт, замковый камень,
    заполнение — воротами (kind='door') или витриной с дверьми и веерным окном (kind='shop'); руст горизонтальными швами."""
    WD = (m['tankwood'], V(0.42, 0.34, 0.26))
    FR = (m['paint'], V(0.24, 0.22, 0.18))
    for j, o, u, L in LM.edges(ring):
        fr = Fr(M, o, u, uo=j * 3.7)
        nb = int(round(L / bw)) if L >= minL else 0
        if nb == 0:
            fr.box(0.0, L, -0.4, 0.0, z0, z1, *ST, 'f')
            continue
        b_ = L / nb
        uc = (np.arange(nb) + 0.5) * b_
        r = min(ww, b_ - 1.6) / 2
        zs = min(zsp, z1 - r - 1.2)
        if zs < z0 + 1.0:
            fr.box(0.0, L, -0.4, 0.0, z0, z1, *ST, 'f')
            continue
        p0, p1 = np.concatenate([[0.0], uc + r]), np.concatenate([uc - r, [L]])
        fr.box(p0, p1, -0.4, 0.0, z0, z1, *ST, 'f')
        zg = np.arange(z0 + 0.6, min(zs, z1 - 0.3), 0.6)                     # руст до пят арок
        U0, ZG = [q.ravel() for q in np.meshgrid(p0, zg)]
        U1 = np.meshgrid(p1, zg)[0].ravel()
        fr.box(U0, U1, 0.0, 0.004, ZG, ZG + 0.05, ST[0], ST[1] * 0.55, 'f')
        for c_ in uc:
            O = routline(c_, r, z0, zs)
            n = len(O) - 2
            arc = O[1:-1]
            h = n // 2
            pl = np.vstack([arc[:h + 1], [(c_, z1), (c_ - r, z1)]])
            pr = np.vstack([arc[h:], [(c_ + r, z1), (c_, z1)]])
            for pp in (pl, pr):
                wng(fr, np.column_stack([pp[:, 0], np.zeros(len(pp)), pp[:, 1]]), (c_, 10.0, zs), *ST)
            ribbon(fr, O, O, 0.0, -0.7, lambda c, c_=c_: np.column_stack([np.full(len(c), c_), np.full(len(c), -0.35), np.full(len(c), zs)]), *ST)
            Oo = routline(c_, r + 0.45, z0, zs)[1:-1]
            ribbon(fr, arc, Oo, 0.07, 0.07, (c_, 10.0, zs), *TR)                          # архивольт
            ribbon(fr, Oo, Oo, 0.0, 0.07, lambda c, c_=c_: np.column_stack([c[:, :, 0].mean(1) * 2 - c_, np.full(len(c), 0.03),
                                                                            c[:, :, 2].mean(1) * 2 - zs]), *TR)
            fr.box(c_ - 0.3, c_ + 0.3, -0.05, 0.14, zs + r - 0.1, zs + r + 0.7, *TR, 'ftlr')   # замковый камень
            fr.box(c_ - r - 0.25, c_ - r + 0.1, -0.05, 0.1, zs - 0.3, zs, *TR, 'ftblr')        # импосты
            fr.box(c_ + r - 0.1, c_ + r + 0.25, -0.05, 0.1, zs - 0.3, zs, *TR, 'ftblr')
            # заполнение проёма
            yi = -0.7
            if kind == 'door':
                wng(fr, np.column_stack([O[:, 0], np.full(len(O), yi), O[:, 1]]), (c_, 10.0, zs), *WD)
                up = np.arange(c_ - r + 0.25, c_ + r - 0.1, 0.25)
                ht = zs + np.sqrt(np.maximum(r * r - (up - c_) ** 2, 0.0)) - 0.05
                fr.box(up - 0.015, up + 0.015, yi, yi + 0.02, z0, ht, *FR, 'f')
                fr.box(c_ - 0.04, c_ + 0.04, yi, yi + 0.04, z0, zs + r - 0.05, *FR, 'f')
                for zb_ in (z0 + 1.0, zs - 0.6):
                    fr.box(c_ - r, c_ + r, yi, yi + 0.04, zb_, zb_ + 0.12, *FR, 'ft')
            else:
                zdoor = min(z0 + 3.2, zs)
                fr.box(c_ - r, c_ + r, yi, yi + 0.02, z0, zdoor, *WD, 'f')
                ud = np.linspace(c_ - r, c_ + r, 5)
                fr.box(ud - 0.06, ud + 0.06, yi, yi + 0.05, z0, zdoor, *FR, 'f')
                fr.box(c_ - r, c_ + r, yi, yi + 0.06, zdoor, zdoor + 0.18, *FR, 'ft')
                G = O.copy()
                G[0, 1] = G[-1, 1] = zdoor + 0.18
                wng(fr, np.column_stack([G[:, 0], np.full(len(G), yi), G[:, 1]]), (c_, 10.0, zs), m['glass'], V(0.5, 0.5, 0.5))
                um = np.linspace(c_ - r, c_ + r, 7)[1:-1]
                ht = zs + np.sqrt(np.maximum(r * r - (um - c_) ** 2, 0.0)) - 0.05
                fr.box(um - 0.04, um + 0.04, yi, yi + 0.04, zdoor + 0.18, ht, *FR, 'f')
                fr.box(c_ - r, c_ + r, yi, yi + 0.04, zs - 0.04, zs + 0.04, *FR, 'ft')
                fr.box(c_ - r, c_ + r, yi, yi + 0.04, (zdoor + zs) / 2 - 0.03, (zdoor + zs) / 2 + 0.03, *FR, 'f')


# ---------------------------------------------------------------- башня
TOWER_LEGS = [(0.0, 6.5), (16.85, 23.15), (33.5, 40.0)]
TOWER_OPEN = [(6.5, 16.85), (23.15, 33.5)]


def tower(M, m, tt):
    """Башня: цоколь у воды, тело ниже настила с контрфорсами, три устоя и две стрельчатые арки со ступенчатыми откосами,
    пояса, карниз на кронштейнах, парапет, сёдла тросов, флагшток. Возвращает высоту верха тросов."""
    FT = Fr(M, S.br(tt, -20.0), S.BR_N, uo=3.0)                           # u поперёк моста (s = u − 20), y вдоль оси
    ST = (m['granite'], V(0.70, 0.67, 0.60))
    TR = (m['granite'], V(0.78, 0.75, 0.68))                               # тёсаные пояса светлее
    DK = (m['granite'], V(0.46, 0.45, 0.42))                               # мокрый низ у воды
    z_d = float(zd(tt))
    Y = 8.0
    # --- цоколь (кессон под водой, ступени над водой)
    FT.box(-4.0, 44.0, -12.0, 12.0, -3.0, 1.2, *DK, 'fklrt')
    FT.box(-3.0, 43.0, -11.0, 11.0, 1.2, 2.4, *DK, 'fklr')
    slope_ring(FT, (-3.0, 43.0, -11.0, 11.0), 2.4, (-1.6, 41.6, -9.6, 9.6), 3.2, *ST)
    # --- тело ниже настила, по устоям контрфорсы с уступом посередине
    zb1 = z_d - 3.0
    FT.box(-1.6, 41.6, -9.6, 9.6, 3.2, zb1, *ST, 'fklr')
    zh = 3.2 + (zb1 - 3.2) * 0.55
    for sy in (1.0, -1.0):
        for l0, l1 in TOWER_LEGS:
            u0, u1 = l0 + 0.6, l1 - 0.6
            y0, y1, y2 = sy * 9.6, sy * 10.5, sy * 10.05
            FT.box(u0, u1, min(y0, y1), max(y0, y1), 3.2, zh, *ST, 'fklr')
            FT.box(u0, u1, min(y0, y2), max(y0, y2), zh + 0.45, zb1, *ST, 'fklr')
            c = np.array([[(u0, y1, zh), (u1, y1, zh), (u1, y2, zh + 0.45), (u0, y2, zh + 0.45)]])
            wq(FT, c, (0.5 * (u0 + u1), sy * 30.0, zh + 5.0), *TR)
            for uq in (u0, u1):                                            # щёчки уступа
                wq(FT, np.array([[(uq, y0, zh), (uq, y1, zh), (uq, y2, zh + 0.45), (uq, y0, zh + 0.45)]]),
                   (uq + (-5.0 if uq == u0 else 5.0), sy * 10.0, zh), *ST)
    for ux, sg in ((-1.6, -1.0), (41.6, 1.0)):                             # контрфорсы на торцах
        for y0, y1 in ((-7.5, -3.0), (3.0, 7.5)):
            a, b = (ux - 0.8, ux) if sg < 0 else (ux, ux + 0.8)
            FT.box(a, b, y0, y1, 3.2, zh, *ST, 'ftlr' if False else ('ktf' + ('l' if sg < 0 else 'r')))
            a2, b2 = (ux - 0.4, ux) if sg < 0 else (ux, ux + 0.4)
            FT.box(a2, b2, y0, y1, zh, zb1, *ST, 'kft' + ('l' if sg < 0 else 'r'))
    # пояс под настилом и карниз на уровне проезда
    FT.box(-2.1, 42.1, -10.1, 10.1, zb1, zb1 + 0.8, *TR, 'fklrtb')
    FT.box(-1.0, 41.0, -9.0, 9.0, zb1 + 0.8, z_d - 0.6, *ST, 'fklr')
    FT.box(-1.4, 41.4, -9.4, 9.4, z_d - 0.6, z_d - 0.15, *TR, 'fklrtb')
    # --- арки над настилом
    w = 10.35
    zs = z_d + 26.0                                                         # пята арки; острие ~ z_d + 35
    E = [0.75, 0.38, 0.0]                                                    # уступы откоса
    YS = [Y, Y - 0.45, Y - 0.9]
    apex0 = zs + (w + 2 * E[0]) * math.sin(math.radians(60))
    zt = apex0 + 2.2                                                         # верх арочного яруса
    zb = z_d - 0.15
    # лицевые полосы устоев (с учётом уступов), торцы
    ext = []
    for l0, l1 in TOWER_LEGS:
        u0 = l0 + (E[0] if l0 > 0 else 0.0)
        u1 = l1 - (E[0] if l1 < 40 else 0.0)
        ext.append((u0, u1))
        FT.box(u0, u1, -Y, Y, zb, zt, *ST, 'fk')
    FT.box(0.0, 40.0, -Y, Y, zb, zt, *ST, 'lr')
    # откосы и пазухи
    for a, b in TOWER_OPEN:
        mid = (a + b) / 2
        O = [outline(a, b, e, zb, zs) for e in E]
        for sy in (1.0, -1.0):
            ref_in = lambda c, sy=sy: np.column_stack([np.full(len(c), mid), c[:, :, 1].mean(1), np.full(len(c), zs)])
            ribbon(FT, O[0], O[0], sy * YS[0], sy * YS[1], ref_in, *ST)                    # первый откос
            ribbon(FT, O[0], O[1], sy * YS[1], sy * YS[1], (mid, sy * 40.0, zs), *TR)       # уступ
            ribbon(FT, O[1], O[1], sy * YS[1], sy * YS[2], ref_in, *ST)
            ribbon(FT, O[1], O[2], sy * YS[2], sy * YS[2], (mid, sy * 40.0, zs), *TR)
            # пазухи над аркой на лицевой плоскости
            n = (len(O[0]) - 3) // 2
            arcL = O[0][1:n + 2]
            arcR = O[0][n + 1:-1]
            A, B = a - E[0], b + E[0]
            pl = np.vstack([arcL, [(mid, zt), (A, zt)]])
            pr = np.vstack([arcR, [(B, zt), (mid, zt)]])
            for pp in (pl, pr):
                wng(FT, np.column_stack([pp[:, 0], np.full(len(pp), sy * Y), pp[:, 1]]), (mid, sy * 40.0, zs), *ST)
            # бровка (сандрик) по дуге и пятки
            Oh = outline(a, b, E[0] + 0.5, zb, zs)[1:-1]
            Oi = O[0][1:-1]
            ribbon(FT, Oi, Oh, sy * (Y + 0.32), sy * (Y + 0.32), (mid, sy * 40.0, zs), *TR)
            ribbon(FT, Oh, Oh, sy * Y, sy * (Y + 0.32), lambda c: np.column_stack([c[:, :, 0].mean(1) + (c[:, :, 0].mean(1) - mid),
                                                                                   np.full(len(c), sy * 9.0), c[:, :, 2].mean(1) + 30.0]), *TR)
            ribbon(FT, Oi, Oi, sy * Y, sy * (Y + 0.32), lambda c: np.column_stack([np.full(len(c), mid), np.full(len(c), sy * 9.0),
                                                                                   np.full(len(c), zs)]), *TR)
        ribbon(FT, O[2], O[2], YS[2], -YS[2], lambda c: np.column_stack([np.full(len(c), mid), np.zeros(len(c)), np.full(len(c), zs)]), *ST)
    # контрфорсы-уступы на устоях над настилом (лицо и тыл) и на торцах
    for sy in (1.0, -1.0):
        for (l0, l1) in TOWER_LEGS:
            u0, u1 = l0 + 1.0, l1 - 1.0
            for (zz0, zz1, d) in ((zb, z_d + 9.0, 0.75), (z_d + 9.0, zs - 1.0, 0.4)):
                y0, y1 = sy * Y, sy * (Y + d)
                FT.box(u0, u1, min(y0, y1), max(y0, y1), zz0, zz1, *ST, 'fklr')
                yn = sy * (Y + (0.4 if d > 0.5 else 0.0))
                c = np.array([[(u0, y1, zz1), (u1, y1, zz1), (u1, yn, zz1 + 0.5), (u0, yn, zz1 + 0.5)]])
                wq(FT, c, ((u0 + u1) / 2, sy * 40.0, zz1 + 5.0), *TR)
                if d < 0.5:
                    continue
                for uq in (u0, u1):
                    wq(FT, np.array([[(uq, y0, zz1), (uq, y1, zz1), (uq, yn, zz1 + 0.5), (uq, y0, zz1 + 0.5)]]),
                       (uq + (-5.0 if uq == u0 else 5.0), sy * Y, zz1), *ST)
    for ux, sg in ((0.0, -1.0), (40.0, 1.0)):
        for y0, y1 in ((-6.8, -2.2), (2.2, 6.8)):
            for (zz0, zz1, d) in ((zb, z_d + 9.0, 0.7), (z_d + 9.0, zs - 1.0, 0.35)):
                a, b = (ux - d, ux) if sg < 0 else (ux, ux + d)
                FT.box(a, b, y0, y1, zz0, zz1, *ST, 'fkt' + ('l' if sg < 0 else 'r'))
    # пояс-импост на пяте арок (по устоям и торцам)
    for (u0, u1) in ext:
        FT.box(u0, u1, -Y - 0.5, Y + 0.5, zs - 1.0, zs - 0.4, *TR, 'fktb')
        FT.box(u0, u1, -Y - 0.3, Y + 0.3, zs - 0.4, zs, *TR, 'fkt')
    FT.box(-0.5, 0.0, -Y - 0.5, Y + 0.5, zs - 1.0, zs - 0.4, *TR, 'ltb')
    FT.box(40.0, 40.5, -Y - 0.5, Y + 0.5, zs - 1.0, zs - 0.4, *TR, 'rtb')
    # --- верх: пояс, гладкий ярус, карниз на кронштейнах, парапет
    FT.box(-0.35, 40.35, -Y - 0.35, Y + 0.35, zt, zt + 0.55, *TR, 'fklrtb')
    zc = zt + 0.55 + 5.2
    FT.box(0.0, 40.0, -Y, Y, zt + 0.55, zc, *ST, 'fklr')
    for sy in (1.0, -1.0):                                                   # ниши-филёнки над устоями
        for (l0, l1) in TOWER_LEGS:
            u0, u1 = l0 + 1.2, l1 - 1.2
            FT.box(u0, u1, sy * Y - 0.004 * sy if False else min(sy * Y, sy * (Y + 0.01)), max(sy * Y, sy * (Y + 0.01)),
                   zt + 1.4, zc - 1.6, m['granite'], V(0.60, 0.58, 0.52), 'f' if sy > 0 else 'k')
            FT.box(u0 - 0.25, u1 + 0.25, min(sy * Y, sy * (Y + 0.15)), max(sy * Y, sy * (Y + 0.15)), zt + 1.2, zt + 1.4, *TR, 'ftlr' if sy > 0 else 'ktlr')
    uk = np.arange(0.6, 40.0, 1.25)
    for sy in (1.0, -1.0):
        FT.box(uk - 0.22, uk + 0.22, min(sy * Y, sy * (Y + 0.6)), max(sy * Y, sy * (Y + 0.6)), zc - 1.0, zc - 0.25, *TR, 'fkblr')
    yk = np.arange(-Y + 0.6, Y, 1.25)
    FT.box(-0.6, 0.0, yk - 0.22, yk + 0.22, zc - 1.0, zc - 0.25, *TR, 'lbfk')
    FT.box(40.0, 40.6, yk - 0.22, yk + 0.22, zc - 1.0, zc - 0.25, *TR, 'rbfk')
    FT.box(-0.7, 40.7, -Y - 0.7, Y + 0.7, zc - 0.25, zc + 0.3, *TR, 'fklrb')
    slope_ring(FT, (-0.7, 40.7, -Y - 0.7, Y + 0.7), zc + 0.3, (-1.1, 41.1, -Y - 1.1, Y + 1.1), zc + 0.75, *TR)
    FT.box(-1.1, 41.1, -Y - 1.1, Y + 1.1, zc + 0.75, zc + 1.0, *TR, 'fklrtb')
    zr = zc + 1.0
    FT.box(-0.2, 40.2, -Y - 0.2, Y + 0.2, zr - 0.02, zr, m['tar'], V(0.4, 0.4, 0.4), 't')
    # парапет — кольцо стенок со сливом
    zp = zr + 1.3
    for (u0, u1, y0, y1) in ((-0.6, 40.6, Y - 0.2, Y + 0.6), (-0.6, 40.6, -Y - 0.6, -Y + 0.2), (-0.6, 0.2, -Y + 0.2, Y - 0.2),
                             (39.8, 40.6, -Y + 0.2, Y - 0.2)):
        FT.box(u0, u1, y0, y1, zr, zp, *ST, 'fklr')
        FT.box(u0 - 0.1, u1 + 0.1, y0 - 0.1, y1 + 0.1, zp, zp + 0.25, *TR, 'fklrtb')
    # сёдла тросов: чугунные коробки на катках под каждым тросом
    IC = (m['paint'], V(0.20, 0.21, 0.19))
    zsd = zp + 0.9
    for s_ in CABLE_S:
        u = s_ + 20.0
        FT.box(u - 0.75, u + 0.75, -3.2, 3.2, zr, zr + 0.5, *IC, 'fklrt')
        FT.box(u - 0.55, u + 0.55, -2.6, 2.6, zr + 0.5, zsd, *IC, 'fklrt')
        for yy in (-2.6, 2.6):                                             # проём в парапете не нужен: трос идёт выше
            pass
    # флагшток посередине с флагом
    c = FT.W(20.0, 0.0, 0.0)
    prism(M, c[0], c[1], 0.35, zr, zr + 0.6, 8, *TR, r1=0.25)
    prism(M, c[0], c[1], 0.14, zr + 0.6, zr + 15.0, 8, m['paint'], V(0.82, 0.80, 0.74), r1=0.06)
    prism(M, c[0], c[1], 0.16, zr + 15.0, zr + 15.3, 8, m['gilt'], V(0.85, 0.7, 0.35))
    zf = zr + 14.6
    FF = Fr(M, (c[0], c[1]), S.BR_N)
    wq(FF, np.array([[(0.15, 0.0, zf - 2.6), (4.4, 0.0, zf - 2.75), (4.4, 0.0, zf - 0.15), (0.15, 0.0, zf)]]), (2.0, 5.0, zf), m['paint'], V(0.85, 0.83, 0.78))
    for k in range(7):
        z0 = zf - 2.6 + k * 2.6 / 6.5
        dz = 2.6 / 13
        wq(FF, np.array([[(0.15, 0.01, z0), (4.4, 0.01, z0 - 0.15 + k * 0.02), (4.4, 0.01, z0 - 0.15 + k * 0.02 + dz), (0.15, 0.01, z0 + dz)]]),
           (2.0, 5.0, zf), m['paint'], V(0.62, 0.12, 0.12))
    wq(FF, np.array([[(0.15, 0.02, zf - 1.4), (1.9, 0.02, zf - 1.45), (1.9, 0.02, zf - 0.06), (0.15, 0.02, zf)]]), (1.0, 5.0, zf), m['paint'], V(0.12, 0.15, 0.36))
    return zsd + 0.2


CABLE_S = (-12.9, -4.0, 4.0, 12.9)


# ---------------------------------------------------------------- мост целиком
def bridge(M, m):
    global M_GL
    M_GL = [m['glass'], V(0.95, 0.88, 0.66)]
    F = Fr(M, S.BR_O, S.BR_D)
    ST = (m['granite'], V(0.70, 0.67, 0.60))
    TR = (m['granite'], V(0.78, 0.75, 0.68))
    IR = (m['paint'], V(0.30, 0.30, 0.28))
    IRd = (m['paint'], V(0.22, 0.22, 0.21))
    WD = (m['tankwood'], V(0.75, 0.72, 0.68))
    ta, t1, t2, tb = S.BR_T_ANCH, S.BR_T_TOW1, S.BR_T_TOW2, S.BR_T_ANCH2
    tA, tB = ta + 20.0, tb - 20.0                                            # речные грани анкерных массивов
    # --- настил и шесть ферм между анкерными массивами
    ts = np.arange(tA, tB, 6.0)
    zc = zd(ts + 3.0)
    F.box(ts, ts + 6.0, -13.0, 13.0, zc - 1.1, zc, *WD, 't')
    F.box(ts, ts + 6.0, -13.0, 13.0, zc - 1.1, zc - 0.9, *IRd, 'b')
    F.box(ts, ts + 6.0, -13.0, 13.0, zc - 1.1, zc, *IR, 'fk')
    F.box(ts, ts + 6.0, -2.3, 2.3, zc + 3.4, zc + 3.6, *WD, 'ftbk')        # приподнятый променад
    for s_ in (-7.6, 7.6):                                                   # бордюр между проездом и путями
        F.box(ts, ts + 6.0, s_ - 0.15, s_ + 0.15, zc, zc + 0.2, *WD, 'ftk')
    TRS = ((-12.9, 2.4), (-7.6, 2.4), (-2.6, 4.8), (2.6, 4.8), (7.6, 2.4), (12.9, 2.4))
    for s_, h in TRS:
        F.box(ts, ts + 6.0, s_ - 0.14, s_ + 0.14, zc + h - 0.28, zc + h, *IR, 'ftbk')           # верхний пояс
        F.box(ts, ts + 6.0, s_ - 0.14, s_ + 0.14, zc - 2.6, zc - 2.3, *IR, 'ftbk')               # нижний пояс под настилом
        tv = np.arange(tA, tB, 4.6)
        z0, z1 = zd(tv), zd(tv + 4.6)
        F.box(tv - 0.08, tv + 0.08, s_ - 0.08, s_ + 0.08, z0 - 2.6, z0 + h, *IR, 'fklr')
        q = lambda a, b: np.column_stack([a, np.full(len(tv), s_), b])
        F.quad(np.stack([q(tv, z0), q(tv + 4.6, z1 + h - 0.12), q(tv + 4.6, z1 + h), q(tv, z0 + 0.12)], 1), *IR)
        F.quad(np.stack([q(tv, z0 + h - 0.12), q(tv + 4.6, z1), q(tv + 4.6, z1 + 0.12), q(tv, z0 + h)], 1), *IR)
        F.quad(np.stack([q(tv, z0 - 2.6), q(tv + 4.6, z1 - 1.15), q(tv + 4.6, z1 - 1.0), q(tv, z0 - 2.45)], 1), *IR)   # раскосы под настилом
        F.quad(np.stack([q(tv, z0 - 1.15), q(tv + 4.6, z1 - 2.6), q(tv + 4.6, z1 - 2.45), q(tv, z0 - 1.0)], 1), *IR)
    # поперечные балки и связи снизу — видны с воды
    tv = np.arange(tA, tB, 4.6)
    z0 = zd(tv)
    F.box(tv - 0.18, tv + 0.18, -13.0, 13.0, z0 - 2.3, z0 - 1.1, *IRd, 'fkb')
    tb_ = tv[:-1]
    zz0, zz1 = zd(tb_), zd(tb_ + 4.6)
    for (sa, sb) in ((-12.9, 12.9), (12.9, -12.9)):
        c = np.stack([np.column_stack([tb_, np.full(len(tb_), sa - 0.1), zz0 - 2.35]), np.column_stack([tb_ + 4.6, np.full(len(tb_), sb - 0.1), zz1 - 2.35]),
                      np.column_stack([tb_ + 4.6, np.full(len(tb_), sb + 0.1), zz1 - 2.35]), np.column_stack([tb_, np.full(len(tb_), sa + 0.1), zz0 - 2.35])], 1)
        wq(F, c, (0.0, 0.0, -100.0), *IRd)
    # перила и фонари на проезжих частях — по краю ферм
    for s_ in (-12.9, 12.9):
        up = np.arange(tA, tB, 1.6)
        zu = zd(up)
        F.box(up - 0.03, up + 0.03, s_ - 0.03, s_ + 0.03, zu + 2.4, zu + 3.3, *IR, 'fklr')
        F.box(ts, ts + 6.0, s_ - 0.035, s_ + 0.035, zc + 3.25, zc + 3.32, *IR, 'ftbk')
    # --- рельсы канатной дороги по всей длине, шпалы
    t0r = S.BR_T_TERM + 92.0
    tsr = np.arange(t0r, tb + 400.0, 6.0)
    zr_ = zd(tsr + 3.0)
    for s_ in (-5.92, -4.48, 4.48, 5.92):
        F.box(tsr, tsr + 6.0, s_ - 0.04, s_ + 0.04, zr_ + 0.02, zr_ + 0.14, m['tin'], V(0.35, 0.35, 0.36), 'ftk')
    for s_ in (-5.2, 5.2):
        F.box(tsr, tsr + 6.0, s_ - 0.12, s_ + 0.12, zr_ + 0.0, zr_ + 0.05, m['tar'], V(0.5, 0.5, 0.5), 't')   # прорезь троса тяги
        tsl = np.arange(t0r, tb + 400.0, 0.75)
        zl = zd(tsl)
        F.box(tsl - 0.1, tsl + 0.1, s_ - 1.25, s_ + 1.25, zl, zl + 0.02, *WD, 't')
    for s_ in (-7.4, 7.4):
        F.box(tsr, tsr + 6.0, s_ - 0.12, s_ + 0.12, zr_, zr_ + 0.22, *WD, 'ftk')
    # --- променад на пролётах: перила, фонари, скамьи
    for s_ in (-2.3, 2.3):
        F.box(ts, ts + 6.0, s_ - 0.04, s_ + 0.04, zc + 4.62, zc + 4.7, *IR, 'ftbk')
        F.box(ts, ts + 6.0, s_ - 0.03, s_ + 0.03, zc + 4.0, zc + 4.05, *IR, 'ftbk')
        up = np.arange(tA, tB, 2.0)
        zu = zd(up)
        F.box(up - 0.035, up + 0.035, s_ - 0.035, s_ + 0.035, zu + 3.6, zu + 4.7, *IR, 'fklr')
    tl = np.arange(tA + 15.0, tB, 30.0)
    for i, t_ in enumerate(tl):
        if abs(t_ - t1) < 12 or abs(t_ - t2) < 12:
            continue
        for s_ in (-2.05, 2.05):
            x, y = S.br(t_, s_)
            lamp(M, m, x, y, float(zd(t_)) + 3.6, h=3.2)
    tbn = np.arange(tA + 7.5, tB, 15.0)
    tbn = tbn[(np.abs(tbn - t1) > 12) & (np.abs(tbn - t2) > 12)]
    zb_ = zd(tbn) + 3.6
    for sg in (-1.0, 1.0):
        y0, y1 = sorted((sg * 1.55, sg * 2.05))
        F.box(tbn - 1.0, tbn + 1.0, y0, y1, zb_ + 0.42, zb_ + 0.48, *WD, 'ftblr')                 # сиденье
        yb0, yb1 = sorted((sg * 2.0, sg * 2.06))
        F.box(tbn - 1.0, tbn + 1.0, yb0, yb1, zb_ + 0.5, zb_ + 0.9, *WD, 'fk')                     # спинка
        for dt in (-0.85, 0.85):
            F.box(tbn + dt - 0.03, tbn + dt + 0.03, y0, y1, zb_, zb_ + 0.42, *IR, 'fklr')
    # --- променад и перила на подходах (там он почти на уровне путей)
    for a_, b_ in ((t0r, ta - 20.0), (tb + 20.0, tb + 400.0)):
        tp = np.arange(a_, b_, 6.0)
        zp = zd(tp + 3.0)
        F.box(tp, tp + 6.0, -2.3, 2.3, zp, zp + 0.45, *WD, 'ftk')
        for s_ in (-2.3, 2.3):
            F.box(tp, tp + 6.0, s_ - 0.03, s_ + 0.03, zp + 1.4, zp + 1.46, *IR, 'ftkb')
            F.box(tp - 0.04, tp + 0.04, s_ - 0.04, s_ + 0.04, zp + 0.45, zp + 1.46, *IR, 'fklr')
    # --- башни
    ztop_cable = 0.0
    for tt in (t1, t2):
        ztop_cable = tower(M, m, tt)
    # --- тросы, подвески, ванты
    CB = (m['paint'], V(0.62, 0.60, 0.54))
    tc, Lm = (t1 + t2) / 2, t2 - t1
    zmid = float(zd(tc)) + 4.9                                                # в середине трос ложится чуть выше ферм
    za_, zb_e = float(zd(tA)) + 1.2, float(zd(tB)) + 1.2

    def zcab(t):
        t = np.asarray(t, dtype=np.float64)
        z = zmid + (ztop_cable - zmid) * ((t - tc) / (Lm / 2)) ** 2
        # боковые пролёты: тоже парабола (провис меньше), касательная к хорде от массива до башни
        f1 = np.clip((t - tA) / (t1 - tA), 0, 1)
        z = np.where(t < t1, za_ + (ztop_cable - za_) * f1 - 14.0 * 4 * f1 * (1 - f1), z)
        f2 = np.clip((tB - t) / (tB - t2), 0, 1)
        z = np.where(t > t2, zb_e + (ztop_cable - zb_e) * f2 - 14.0 * 4 * f2 * (1 - f2), z)
        return z

    tt_ = np.unique(np.concatenate([np.arange(tA, tB, 4.0), [t1, t2, tB]]))
    tsu = np.arange(tA + 4.6, tB, 4.6)
    tsu = tsu[(np.abs(tsu - t1) > 9.0) & (np.abs(tsu - t2) > 9.0)]
    for s_ in CABLE_S:
        tube(M, F.W(tt_, s_, zcab(tt_)), 0.21, 10, *CB)
        zc2, zd2 = zcab(tsu), zd(tsu)
        top = zd2 + (4.8 if abs(s_) < 6 else 2.4)
        ok = zc2 > top + 0.3
        F.box(tsu[ok] - 0.03, tsu[ok] + 0.03, s_ - 0.03, s_ + 0.03, top[ok], zc2[ok], *CB, 'fklr')
        F.box(tsu[ok] - 0.07, tsu[ok] + 0.07, s_ - 0.07, s_ + 0.07, zc2[ok] - 0.35, zc2[ok] + 0.1, *CB, 'fklr')    # хомуты
        # ванты: веером от седла до ~четверти пролёта; на конце — к верхнему поясу фермы
        for tw in (t1, t2):
            for sg in (-1.0, 1.0):
                lim = Lm * 0.27 if (tw == t1 and sg > 0) or (tw == t2 and sg < 0) else (t1 - tA) * 0.42
                k = np.arange(1, int(lim / 7.6) + 1) * 7.6
                te = tw + sg * (k + 8.0)
                ze = zd(te) + (4.8 if abs(s_) < 6 else 2.4)
                z0 = ztop_cable - 0.8 - 0.06 * np.arange(len(k))
                t0 = np.full(len(k), tw + sg * 1.5)
                sv = np.full(len(k), s_)
                P0 = F.W(t0, sv, z0)
                P1 = F.W(te, sv, ze)
                bars(M, P0, P1, 0.045, *CB)
    # --- анкерные массивы: гранит, арки складов внизу, карниз, стены выше настила по сторонам
    for t_, sg in ((ta, 1.0), (tb, -1.0)):
        ztop = float(zd(t_)) - 0.35
        r = LM.ccw(rect(t_ - 20.0, t_ + 20.0, 19.5))
        vault_wall(M, m, r, ztop - 2.2, 13.0, 6.5, 7.5, ST, TR, 'door')
        for j, o, u, L in LM.edges(r):                                        # гладкий фриз над поясом
            Fr(M, o, u, uo=j * 3.7).box(0.0, L, -0.4, 0.0, ztop - 2.2, ztop, *ST, 'f')
        LM.roof_cap(M, m, r, ztop, m['tankwood'], V(0.6, 0.58, 0.55))
        # цоколь
        F.box(t_ - 20.6, t_ + 20.6, -20.1, 20.1, 0.0, 1.4, *ST, 'fklrt')
        # пилястры по углам и посередине длинных сторон
        for s0 in (-19.5, 19.5):
            sgs = 1.0 if s0 > 0 else -1.0
            for tq in (t_ - 20.0, t_ - 8.17, t_ + 5.17, t_ + 17.0):
                y0, y1 = sorted((s0, s0 + sgs * 0.6))
                F.box(tq, tq + 3.0, y0, y1, 1.4, ztop - 2.2, *TR, 'fklr' if sgs > 0 else 'kflr')
        # боковые стены над настилом — по краям массива (13.3 … 19.5), с нишами и карнизом
        zw = ztop + 5.5
        for s0, s1 in ((13.6, 19.5), (-19.5, -13.6)):
            F.box(t_ - 20.0, t_ + 20.0, s0, s1, ztop, zw, *ST, 'fklrt')
            out = s1 if s0 > 0 else s0
            sgs = 1.0 if s0 > 0 else -1.0
            tn = np.arange(t_ - 17.5, t_ + 17.6, 5.0)
            y0, y1 = sorted((out, out + sgs * 0.02))
            F.box(tn - 1.3, tn + 1.3, y0, y1, ztop + 1.0, zw - 1.4, m['granite'], V(0.60, 0.58, 0.52), 'f' if sgs > 0 else 'k')
            y0, y1 = sorted((out - sgs * 0.2, out + sgs * 0.55))
            F.box(t_ - 20.4, t_ + 20.4, y0, y1, zw - 0.9, zw - 0.4, *TR, 'fktb')
            F.box(t_ - 20.6, t_ + 20.6, min(s0, s1) - 0.3, max(s0, s1) + 0.3, zw - 0.4, zw, *TR, 'fklrtb')
            tq = np.arange(t_ - 19.4, t_ + 19.5, 1.2)
            y0, y1 = sorted((out, out + sgs * 0.45))
            F.box(tq - 0.18, tq + 0.18, y0, y1, zw - 1.4, zw - 0.9, *TR, 'fkblr')
        # пояс-карниз на уровне настила
        F.box(t_ - 20.5, t_ + 20.5, -20.0, 20.0, ztop - 2.9, ztop - 2.2, *TR, 'fklrb')
        for s_ in (-11.5, 11.5):
            x, y = S.br(t_ - 18.0, s_)
            lamp(M, m, x, y, ztop + 0.35, h=3.6)
            x, y = S.br(t_ + 18.0, s_)
            lamp(M, m, x, y, ztop + 0.35, h=3.6)
    # --- каменный подход: арки со складами, пилоны, карниз, парапет с фонарями
    for t0_, t1_ in ((S.BR_T_TERM + 92.0, ta - 20.0), (tb + 20.0, tb + 400.0)):
        n = max(1, int(round((t1_ - t0_) / 26.0)))
        e = np.linspace(t0_, t1_, n + 1)
        for a, b in zip(e[:-1], e[1:]):
            zz = float(zd((a + b) / 2))
            if zz < 3.0:
                continue
            r = LM.ccw(rect(a, b, 13.0))
            zw = zz - 0.8
            ww = min(10.0, zw - 2.0, (b - a) * 0.42)
            vault_wall(M, m, r, zw, max(13.0, (b - a) / 2), ww, max(2.0, zw - ww / 2 - 1.4), ST, TR, 'shop', minL=8.0)
            for j, o, u, L in LM.edges(r):                                    # пояс-карниз под парапетом
                fq = Fr(M, o, u, uo=j * 3.7)
                fq.box(0.0, L, -0.4, 0.0, zw, zz, *ST, 'f')
                fq.box(0.0, L, -0.4, 0.3, zw - 0.25, zw, *TR, 'ftb')
                uk = np.arange(0.5, L, 1.0)
                fq.box(uk - 0.12, uk + 0.12, -0.4, 0.22, zz - 0.45, zz - 0.15, *TR, 'fblr')
            LM.roof_cap(M, m, r, zz, m['tankwood'], V(0.6, 0.58, 0.55))
            for s0 in (13.0, -13.0):
                sgs = 1.0 if s0 > 0 else -1.0
                for tq in (a, b):                                            # пилоны на стыках пролётов
                    y0, y1 = sorted((s0, s0 + sgs * 0.9))
                    F.box(tq - 1.3, tq + 1.3, y0, y1, 0.0, zz + 1.6, *TR, 'fklrt' if sgs > 0 else 'kflrt')
                    y0, y1 = sorted((s0, s0 + sgs * 1.2))
                    F.box(tq - 1.5, tq + 1.5, y0, y1, 0.0, 1.2, *ST, 'fklrt' if sgs > 0 else 'kflrt')
                y0, y1 = sorted((s0 - sgs * 0.45, s0 + sgs * 0.12))
                F.box(a, b, y0, y1, zz, zz + 1.0, *ST, 'fktlr' if sgs > 0 else 'kftlr')          # парапет
                y0, y1 = sorted((s0 - sgs * 0.55, s0 + sgs * 0.22))
                F.box(a, b, y0, y1, zz + 1.0, zz + 1.2, *TR, 'fktblr')                             # слив
            for s_ in (-12.6, 12.6):
                x, y = S.br(a, s_)
                lamp(M, m, x, y, zz + 1.2, h=2.8)
    # --- станция у Park Row
    station(M, m, F)


def station(M, m, F):
    """Станция Manhattan terminal: каменный низ с арками, железный остеклённый зал, двускатная крыша с фонарём по коньку,
    остеклённые щипцы с часами и вывеской, фермы, лестницы с перилами и навесами, фонари."""
    ST = (m['granite'], V(0.70, 0.67, 0.60))
    a, b = S.BR_T_TERM, S.BR_T_TERM + 92.0
    zz = float(zd((a + b) / 2)) + 0.5
    r = LM.ccw(rect(a, b, 15.0))
    OL = (m['paint'], V(0.36, 0.38, 0.30))
    OD = (m['paint'], V(0.26, 0.28, 0.22))
    TN = (m['tin'], V(0.40, 0.41, 0.40))
    LM.monument(M, m, r, [dict(z0=0.0, z1=zz, kind='arch', ww=3.2, wh=max(1.0, zz - 4.0), sill=0.4, bw=5.2, rust=True, ent=0.5, W=ST, T=ST),
                          dict(z0=zz, z1=zz + 7.2, kind='rect', ww=2.5, wh=4.6, sill=1.0, bw=3.25, pil=0.3, ent=0.55)],
                OL, OD, sash=(m['paint'], V(0.2, 0.2, 0.17)))
    zr0, zr1 = zz + 7.2, zz + 12.0
    F.quad([[(a - 0.6, 15.5, zr0), (b + 0.6, 15.5, zr0), (b + 0.6, 2.2, zr1), (a - 0.6, 2.2, zr1)],
            [(b + 0.6, -15.5, zr0), (a - 0.6, -15.5, zr0), (a - 0.6, -2.2, zr1), (b + 0.6, -2.2, zr1)]], *TN)
    # фальцы кровли (рёбра по скату)
    tf = np.arange(a, b + 0.1, 1.2)
    for sg in (1.0, -1.0):
        c = np.stack([np.column_stack([tf - 0.03, np.full(len(tf), sg * 15.5), np.full(len(tf), zr0 + 0.02)]),
                      np.column_stack([tf + 0.03, np.full(len(tf), sg * 15.5), np.full(len(tf), zr0 + 0.02)]),
                      np.column_stack([tf + 0.03, np.full(len(tf), sg * 2.2), np.full(len(tf), zr1 + 0.02)]),
                      np.column_stack([tf - 0.03, np.full(len(tf), sg * 2.2), np.full(len(tf), zr1 + 0.02)])], 1)
        wq(F, c, (0.0, 0.0, 200.0), *OD)
    tg = np.arange(a + 3.0, b - 3.0, 6.5)
    for sg in (1.0, -1.0):
        c = np.stack([np.column_stack([tg, np.full(len(tg), sg * 12.5), np.full(len(tg), zr0 + 1.1)]),
                      np.column_stack([tg + 3.4, np.full(len(tg), sg * 12.5), np.full(len(tg), zr0 + 1.1)]),
                      np.column_stack([tg + 3.4, np.full(len(tg), sg * 5.0), np.full(len(tg), zr0 + 3.83)]),
                      np.column_stack([tg, np.full(len(tg), sg * 5.0), np.full(len(tg), zr0 + 3.83)])], 1)
        wq(F, c, (0.0, 0.0, 200.0), m['skyglass'])
    # фонарь-надстройка по коньку: остеклённые бока, стойки, своя кровля, гребень
    F.box(a + 2.0, b - 2.0, -2.2, 2.2, zr1, zr1 + 1.6, *OD, 'fklr')
    F.box(a + 2.4, b - 2.4, -2.25, 2.25, zr1 + 0.3, zr1 + 1.3, m['skyglass'], None, 'fk')
    tm = np.arange(a + 2.4, b - 2.4, 1.0)
    F.box(tm - 0.04, tm + 0.04, -2.3, 2.3, zr1 + 0.3, zr1 + 1.3, *OD, 'fk')
    F.quad([[(a + 1.4, 2.8, zr1 + 1.5), (b - 1.4, 2.8, zr1 + 1.5), (b - 1.4, 0.0, zr1 + 2.4), (a + 1.4, 0.0, zr1 + 2.4)],
            [(b - 1.4, -2.8, zr1 + 1.5), (a + 1.4, -2.8, zr1 + 1.5), (a + 1.4, 0.0, zr1 + 2.4), (b - 1.4, 0.0, zr1 + 2.4)]], *TN)
    for tq in (a + 1.4, b - 1.4):
        wng(F, [(tq, 2.8, zr1 + 1.5), (tq, -2.8, zr1 + 1.5), (tq, 0.0, zr1 + 2.4)], (tq + (-10 if tq < 0 else 10), 0.0, zr1), *OD)
    tc_ = np.arange(a + 1.6, b - 1.4, 0.4)
    F.box(tc_ - 0.015, tc_ + 0.015, -0.015, 0.015, zr1 + 2.4, zr1 + 2.85, m['iron'], None, 'fklr')
    F.box(a + 1.5, b - 1.5, -0.03, 0.03, zr1 + 2.8, zr1 + 2.88, m['iron'], None, 'ftbk')
    for tq in (a + 1.6, b - 1.6):                                              # шпили-навершия
        x, y = S.br(tq, 0.0)
        prism(M, x, y, 0.08, zr1 + 2.4, zr1 + 4.2, 6, m['iron'], None, r1=0.01)
        prism(M, x, y, 0.16, zr1 + 3.0, zr1 + 3.3, 8, m['gilt'], V(0.8, 0.65, 0.3))
    # фермы зала (видны сквозь стекло щипцов и кровли)
    P0, P1 = [], []
    for tq in np.arange(a + 6.5, b - 3.0, 6.5):
        top = lambda s_: zr0 + (zr1 - zr0) * (15.0 - abs(s_)) / 12.8 - 0.35
        nodes = np.linspace(-15.0, 15.0, 11)
        for s0, s1 in zip(nodes[:-1], nodes[1:]):
            P0 += [BP(tq, s0, top(s0)), BP(tq, s0, zr0 - 0.3)]
            P1 += [BP(tq, s1, top(s1)), BP(tq, s1, zr0 - 0.3)]
            P0 += [BP(tq, s0, zr0 - 0.3)]
            P1 += [BP(tq, s1, top(s1))] if abs(s1) < abs(s0) else [BP(tq, s0, top(s0))]
        for s0 in nodes[1:-1]:
            P0 += [BP(tq, s0, zr0 - 0.3)]
            P1 += [BP(tq, s0, top(s0))]
    bars(M, P0, P1, 0.07, *OD)
    # остеклённые щипцы с переплётом, часы и вывеска со стороны Park Row
    for tq, sg in ((a, -1.0), (b, 1.0)):
        FG = Fr(M, S.br(tq, -15.0 * -sg), (S.BR_N[0] * -sg, S.BR_N[1] * -sg))  # y наружу (к Park Row у a, к реке у b)
        out = (15.0, 30.0, zr0)
        wng(FG, [(0.0, -0.06, zr0), (30.0, -0.06, zr0), (17.2, -0.06, zr1), (12.8, -0.06, zr1)], out, m['skyglass'])
        um = np.arange(1.5, 29.0, 1.5)
        ht = zr0 + (zr1 - zr0) * np.minimum(um, 30.0 - um) / 12.8
        ht = np.minimum(ht, zr1)
        FG.box(um - 0.05, um + 0.05, -0.04, 0.06, zr0, ht, *OD, 'flr')
        zm = zr0 + 2.2
        if True:
            ul = (zm - zr0) / (zr1 - zr0) * 12.8
            FG.box(ul, 30.0 - ul, -0.04, 0.06, zm - 0.05, zm + 0.05, *OD, 'ftb')
        # рама по скатам
        for (u0, u1) in ((0.0, 12.8), (30.0, 17.2)):
            c = np.array([[(u0, 0.0, zr0 - 0.1), (u1, 0.0, zr1 - 0.1), (u1, 0.0, zr1 + 0.25), (u0, 0.0, zr0 + 0.25)]])
            wq(FG, c + np.array([0, 0.12, 0]), (15.0, 30.0, zr0), *OD)
            wq(FG, np.array([[(u0, 0.0, zr0 + 0.25), (u1, 0.0, zr1 + 0.25), (u1, 0.12, zr1 + 0.25), (u0, 0.12, zr0 + 0.25)]]), (15.0, 0.0, zr1 + 20), *OD)
        FG.box(-0.2, 30.2, -0.05, 0.18, zr0 - 0.2, zr0 + 0.1, *OD, 'ftb')
        if tq == a:
            # часы в круглой раме посередине щипца
            LM.clock(FG, 15.0, zr0 + 2.0, 0.95, y=0.1)
            th = np.linspace(0, 2 * math.pi, 25)
            q = lambda rr, yy: np.column_stack([15.0 + rr * np.cos(th), np.full(25, yy), zr0 + 2.0 + rr * np.sin(th)])
            i_, o_ = q(1.2, 0.08), q(1.45, 0.08)
            wq(FG, np.stack([i_[:-1], i_[1:], o_[1:], o_[:-1]], 1), (15.0, 30.0, zr0 + 2.0), m['gilt'], V(0.75, 0.6, 0.3))
            # вывеска над входом
            FG.box(7.6, 22.4, 0.0, 0.18, zz + 5.75, zz + 7.0, *OD, 'ftblr')
            FG.box(7.75, 22.25, 0.18, 0.2, zz + 5.85, zz + 6.9, m['paint'], V(0.10, 0.12, 0.10), 'f')
            letters(FG, 'BROOKLYN BRIDGE', 15.0, zz + 5.95, 0.12, 0.2, m['gilt'], V(0.85, 0.7, 0.35))
    # --- лестницы и навес входа со стороны Park Row
    WD = (m['tankwood'], V(0.75, 0.72, 0.68))
    F.box(a - 9.0, a, -11.0, 11.0, zz - 0.3, zz, *WD, 'ftblr')
    ns = int(round(zz / 0.17))
    st = np.arange(ns)
    zt_ = zz - (st + 1) * zz / ns
    run = 0.29
    for sg in (1.0, -1.0):
        ya, yb = sg * (11.0 + st * run), sg * (11.0 + (st + 1) * run)
        y0, y1 = np.minimum(ya, yb), np.maximum(ya, yb)
        F.box(a - 7.2, a - 4.0, y0, y1, zt_ - 0.04, zt_, *WD, 'ftlr')                          # проступи
        yr = sg * (11.0 + st * run)
        F.box(a - 7.2, a - 4.0, yr - 0.02, yr + 0.02, zt_, zt_ + zz / ns, *OD, 'fk')            # подступёнки
        yE = 11.0 + ns * run
        for ue in (a - 7.3, a - 3.9):                                                # косоуры
            c = np.array([[(ue, sg * 11.0, zz + 0.05), (ue, sg * yE, 0.05), (ue, sg * yE, -0.45), (ue, sg * 11.0, zz - 0.45)]])
            wq(F, c, (ue + (-5.0 if ue < a - 5 else 5.0), sg * 15.0, zz / 2), *OD)
            # поручень и балясины
            c = np.array([[(ue, sg * 11.0, zz + 0.95), (ue, sg * yE, 0.95), (ue, sg * yE, 1.02), (ue, sg * 11.0, zz + 1.02)]])
            wq(F, c, (ue + (-5.0 if ue < a - 5 else 5.0), sg * 15.0, zz), *OD)
            kb = np.arange(0, ns, 2)
            yb_ = sg * (11.0 + (kb + 0.5) * run)
            zb0 = zz - (kb + 1) * zz / ns
            F.box(ue - 0.02, ue + 0.02, yb_ - 0.02, yb_ + 0.02, zb0, zb0 + 0.98, *OD, 'fklr')
        kk = np.arange(8, ns - 4, 12)
        yc = sg * (11.0 + kk * run)
        for ue in (a - 7.0, a - 4.2):
            F.box(ue - 0.09, ue + 0.09, yc - 0.09, yc + 0.09, 0.0, zz - (kk + 1) * zz / ns - 0.45, *OD, 'fklr')
        # навес над маршем: скат по уклону лестницы на стойках
        hz = 2.6
        c = np.array([[(a - 7.6, sg * 11.0, zz + hz), (a - 3.6, sg * 11.0, zz + hz), (a - 3.6, sg * yE, hz), (a - 7.6, sg * yE, hz)]])
        wq(F, c, (a - 5.6, sg * 11.0, 100.0), *(m['tin'], V(0.36, 0.38, 0.33)))
        wq(F, c - np.array([0, 0, 0.08]), (a - 5.6, sg * 11.0, -100.0), *OD)
        kp = np.arange(0, ns, 10)
        yp = sg * (11.0 + kp * run)
        zp0 = zz - kp * zz / ns
        for ue in (a - 7.25, a - 3.95):
            F.box(ue - 0.05, ue + 0.05, yp - 0.05, yp + 0.05, zp0, zp0 + hz - 0.05, *OD, 'fklr')
        # фонари у подножия
        for ue in (a - 7.6, a - 3.6):
            x, y = S.br(ue, sg * (yE + 0.3))
            lamp(M, m, x, y, 0.0, h=3.4)
    pc = np.array([-10.5, -3.5, 3.5, 10.5])
    for ue in (a - 8.6, a - 0.6):
        F.box(ue - 0.14, ue + 0.14, pc - 0.14, pc + 0.14, 0.0, zz - 0.3, *OD, 'fklr')
    # ограждение площадки
    F.box(a - 9.0, a - 8.92, -11.0, 11.0, zz + 0.95, zz + 1.05, *OD, 'fktlr')
    F.box(a - 9.0, a - 8.92, -11.0, 11.0, zz, zz + 0.1, *OD, 'fktlr')
    yb_ = np.arange(-10.9, 11.0, 0.25)
    F.box(a - 9.0, a - 8.94, yb_ - 0.015, yb_ + 0.015, zz, zz + 1.0, *OD, 'fklr')
    # навес площадки: кровля, подзор, стойки с кронштейнами
    F.box(a - 9.5, a, -11.5, 11.5, zz + 4.0, zz + 4.2, *TN, 'ftblr')
    F.box(a - 9.55, a - 9.45, -11.5, 11.5, zz + 3.75, zz + 4.0, *OD, 'fkb')
    yv = np.arange(-11.4, 11.5, 0.3)
    F.box(a - 9.56, a - 9.5, yv - 0.08, yv + 0.08, zz + 3.6, zz + 3.75, *OD, 'k')
    px = np.array([a - 9.0, a - 4.5])
    for sy in (-11.0, -4.0, 4.0, 11.0):
        F.box(px - 0.08, px + 0.08, sy - 0.08, sy + 0.08, zz, zz + 4.0, *OD, 'fklr')
        for p_ in px:
            P0 = [BP(p_, sy, zz + 3.2)]
            bars(M, P0, [BP(p_ - 0.7, sy, zz + 3.95)], 0.03, *OD)
            bars(M, P0, [BP(p_ + 0.7, sy, zz + 3.95)], 0.03, *OD)
    for sy in (-10.6, 10.6):
        x, y = S.br(a - 8.8, sy)
        lamp(M, m, x, y, zz, h=2.4)


def resample(pts, step):
    pts = np.asarray(pts, dtype=np.float64)
    seg = np.hypot(*np.diff(pts, axis=0).T)
    cu = np.concatenate([[0.0], np.cumsum(seg)])
    s = np.arange(0.0, cu[-1], step)
    return np.column_stack([np.interp(s, cu, pts[:, 0]), np.interp(s, cu, pts[:, 1])])


def el(M, m, path=None, zr=7.2):
    """Эстакада: клёпаные стойки парами через 12 м с подкосами, ригели, решётчатые продольные фермы, шпалы, рельсы,
    мостки с перилами; на основной оси — станция City Hall: платформы, навесы, станционные домики, лестницы на улицу."""
    main = path is None
    P = resample(path or S.EL_PATH, 12.0)
    IR = (m['paint'], V(0.24, 0.26, 0.21))
    WD = (m['tankwood'], V(0.6, 0.56, 0.5))
    for i in range(len(P) - 1):
        e = P[i + 1] - P[i]
        L = float(np.hypot(*e))
        fr = Fr(M, P[i], e / L)
        for y in (-3.7, 3.7):
            fr.box(-0.2, 0.2, y - 0.2, y + 0.2, 0.0, zr - 1.0, *IR, 'fklr')
            fr.box(-0.32, 0.32, y - 0.32, y + 0.32, 0.0, 0.5, *IR, 'fklrt')
            zq = np.arange(0.9, zr - 1.3, 0.75)                                 # заклёпочные накладки
            fr.box(-0.23, 0.23, y - 0.23, y + 0.23, zq, zq + 0.08, *IR, 'fklrt')
            fr.box(-0.26, 0.26, y - 0.26, y + 0.26, zr - 1.35, zr - 1.0, *IR, 'fklrb')     # капитель
            s = 1.0 if y < 0 else -1.0
            fr.quad([[(0.0, y, zr - 2.6), (0.0, y + s * 1.6, zr - 1.0), (0.0, y + s * 1.9, zr - 1.0), (0.0, y, zr - 2.9)]], *IR)
            for du in (-1.0, 1.0):                                              # продольные подкосы к фермам
                c = np.array([[(0.0, y, zr - 2.5), (du * 1.6, y, zr - 1.05), (du * 1.9, y, zr - 1.05), (0.0, y, zr - 2.8)]])
                wq(fr, c, (0.0, y + 5.0, zr), *IR)
        fr.box(-0.2, 0.2, -4.3, 4.3, zr - 1.0, zr - 0.25, *IR, 'fklrtb')
        for y in (-1.15, 1.15):
            fr.box(0.0, L, y - 0.1, y + 0.1, zr - 1.05, zr - 0.15, *IR, 'fkb')
        for y in (-2.65, 2.65):                                                 # решётчатые фермы: пояса и раскосы
            fr.box(0.0, L, y - 0.12, y + 0.12, zr - 0.35, zr - 0.15, *IR, 'fkbt')
            fr.box(0.0, L, y - 0.12, y + 0.12, zr - 1.05, zr - 0.85, *IR, 'fkbt')
            ud = np.arange(0.0, L - 0.05, 0.7)
            for sgn in (1.0, -1.0):
                ua, ub = (ud, ud + 0.7) if sgn > 0 else (ud + 0.7, ud)
                c = np.stack([np.column_stack([ua, np.full(len(ud), y), np.full(len(ud), zr - 0.85)]),
                              np.column_stack([ub - 0.06 * sgn, np.full(len(ud), y), np.full(len(ud), zr - 0.35)]),
                              np.column_stack([ub + 0.06 * sgn, np.full(len(ud), y), np.full(len(ud), zr - 0.35)]),
                              np.column_stack([ua + 0.12 * sgn, np.full(len(ud), y), np.full(len(ud), zr - 0.85)])], 1)
                wq(fr, c, (0.0, y * 10.0, zr), *IR)
        ut = np.arange(0.3, L, 0.6)
        for yc in (-1.9, 1.9):
            fr.box(ut - 0.1, ut + 0.1, yc - 1.3, yc + 1.3, zr - 0.15, zr, *WD, 'ftblr')
            for q in (-0.72, 0.72):
                fr.box(0.0, L, yc + q - 0.035, yc + q + 0.035, zr, zr + 0.13, m['tin'], V(0.4, 0.4, 0.4), 'ftk')
        fr.box(0.0, L, -0.45, 0.45, zr - 0.1, zr - 0.04, *WD, 'ftk')
        for y in (-4.2, 4.2):
            fr.box(0.0, L, y - 0.4, y + 0.4, zr - 0.15, zr - 0.08, *WD, 'ftkb')
            ye = y + (0.4 if y > 0 else -0.4)
            fr.box(0.0, L, ye - 0.02, ye + 0.02, zr + 0.95, zr + 1.0, *IR, 'fktb')
            fr.box(0.0, L, ye - 0.02, ye + 0.02, zr + 0.45, zr + 0.5, *IR, 'fktb')
            up = np.arange(0.0, L, 1.5)
            fr.box(up - 0.025, up + 0.025, ye - 0.025, ye + 0.025, zr - 0.1, zr + 1.0, *IR, 'fklr')
        if main and i < 5:                                                     # станция City Hall
            _el_station(M, m, fr, i, L, zr, IR, WD)


def _el_station(M, m, fr, i, L, zr, IR, WD):
    TN = (m['tin'], V(0.33, 0.34, 0.33))
    zp = zr + 1.05
    for y in (-4.6, 4.6):
        s = 1.0 if y > 0 else -1.0
        y0, y1 = sorted((y, y + s * 2.6))
        fr.box(0.0, L, y0, y1, zr + 0.9, zp, *WD, 'ftkblr')
        fr.box(0.0, L, min(y + s * 2.55, y + s * 2.6), max(y + s * 2.55, y + s * 2.6), zp, zp + 1.05, *IR, 'fk')   # ограда платформы
        # стойки платформы до земли
        up = np.arange(1.0, L, 6.0)
        yy = y + s * 2.3
        fr.box(up - 0.1, up + 0.1, yy - 0.1, yy + 0.1, 0.0, zr + 0.9, *IR, 'fklr')
        if i == 2:
            # станционный домик: каркас, окна, дверь, двускатная крыша, труба
            hy0, hy1 = sorted((y + s * 0.4, y + s * 2.5))
            u0, u1 = 1.5, 10.5
            fr.box(u0, u1, hy0, hy1, zp, zp + 3.0, m['paint'], V(0.42, 0.38, 0.30), 'fklr')
            fr.box(u0 - 0.05, u1 + 0.05, hy0 - 0.05, hy1 + 0.05, zp, zp + 0.9, m['paint'], V(0.30, 0.28, 0.22), 'fklr')
            yi = hy0 if s > 0 else hy1                                     # окна на стороне путей
            uw = np.arange(u0 + 1.0, u1 - 1.0, 1.6)
            yw0, yw1 = sorted((yi, yi - s * 0.03))
            fr.box(uw, uw + 0.9, yw0, yw1, zp + 1.0, zp + 2.4, m['glass'], V(0.55, 0.55, 0.5), 'fk')
            fr.box(uw - 0.08, uw + 0.98, yw0 - 0.01, yw1 + 0.01, zp + 2.4, zp + 2.55, m['paint'], V(0.28, 0.26, 0.2), 'fktb')
            yo = hy1 if s > 0 else hy0
            yo0, yo1 = sorted((yo, yo + s * 0.03))
            fr.box(uw, uw + 0.9, yo0, yo1, zp + 1.0, zp + 2.4, m['glass'], V(0.55, 0.55, 0.5), 'fk')
            fr.box(u1, u1 + 0.03, hy0 + 0.6, hy1 - 0.6, zp, zp + 2.2, m['paint'], V(0.2, 0.15, 0.1), 'r')   # дверь в торце
            zr_ = zp + 3.0
            yc_ = (hy0 + hy1) / 2
            for ya, yb in ((hy0 - 0.4, yc_), (hy1 + 0.4, yc_)):
                c = np.array([[(u0 - 0.4, ya, zr_ - 0.1), (u1 + 0.4, ya, zr_ - 0.1), (u1 + 0.4, yb, zr_ + 1.4), (u0 - 0.4, yb, zr_ + 1.4)]])
                wq(fr, c, ((u0 + u1) / 2, yc_, 100.0), m['slate'], V(0.6, 0.6, 0.62))
            for uq in (u0, u1):
                wng(fr, [(uq, hy0, zr_), (uq, hy1, zr_), (uq, yc_, zr_ + 1.3)], (uq + (-9 if uq == u0 else 9), yc_, zr_), m['paint'], V(0.42, 0.38, 0.30))
            fr.box(u0 - 0.4, u1 + 0.4, yc_ - 0.05, yc_ + 0.05, zr_ + 1.4, zr_ + 1.5, m['iron'], None, 'fktlr')
            c = fr.W(u0 + 2.0, yc_ + s * 0.4, 0.0)
            prism(M, c[0], c[1], 0.28, zr_ + 0.6, zr_ + 2.4, 4, m['brick'][1], V(0.8, 0.7, 0.65), rot=math.pi / 4)
            prism(M, c[0], c[1], 0.36, zr_ + 2.4, zr_ + 2.55, 4, m['brick'][1], V(0.7, 0.6, 0.55), rot=math.pi / 4)
        else:
            # навес на столбах с кронштейнами и подзором
            y0, y1 = sorted((y - s * 0.2, y + s * 3.0))
            fr.box(0.0, L, y0, y1, zr + 4.2, zr + 4.35, *TN, 'ftkblr')
            up = np.arange(0.5, L, 4.0)
            yy = y + s * 1.3
            fr.box(up - 0.06, up + 0.06, yy - 0.06, yy + 0.06, zp, zr + 4.2, *IR, 'fklr')
            for d in (-1.0, 1.0):
                for u_ in up:
                    P0 = fr.W(u_, yy, zr + 3.5)
                    bars(M, [P0], [fr.W(u_, yy + d * 1.2, zr + 4.18)], 0.025, *IR)
            yv0, yv1 = sorted((y + s * 3.0, y + s * 3.04))
            fr.box(0.0, L, yv0, yv1, zr + 3.95, zr + 4.2, *IR, 'fk')
        if i == 3:
            # лестница на улицу: вдоль эстакады, снаружи платформы
            ys0, ys1 = sorted((y + s * 2.8, y + s * 4.2))
            n = int(zp / 0.18)
            k = np.arange(n)
            uu = 2.0 + k * 0.27
            zz_ = zp - (k + 1) * zp / n
            fr.box(0.0, 2.0, ys0, ys1, zp - 0.15, zp, *WD, 'ftblr')
            fr.box(uu, uu + 0.27, ys0, ys1, zz_ - 0.05, zz_, *WD, 'ftlr')
            fr.box(uu - 0.02, uu + 0.02, ys0, ys1, zz_, zz_ + zp / n, *IR, 'l')
            uE = 2.0 + n * 0.27
            for yq in (ys0, ys1):
                c = np.array([[(2.0, yq, zp + 0.05), (uE, yq, 0.05), (uE, yq, -0.4), (2.0, yq, zp - 0.4)]])
                wq(fr, c, (uE / 2, yq + (5 if yq == max(ys0, ys1) else -5), zp / 2), *IR)
                c = np.array([[(2.0, yq, zp + 0.95), (uE, yq, 0.95), (uE, yq, 1.02), (2.0, yq, zp + 1.02)]])
                wq(fr, c, (uE / 2, yq + (5 if yq == max(ys0, ys1) else -5), zp / 2), *IR)
                kb = np.arange(0, n, 3)
                ub = 2.0 + (kb + 0.5) * 0.27
                zb = zp - (kb + 1) * zp / n
                fr.box(ub - 0.02, ub + 0.02, yq - 0.02, yq + 0.02, zb, zb + 0.98, *IR, 'fklr')
            ku = np.arange(6, n - 2, 12)
            fr.box(2.0 + ku * 0.27 - 0.08, 2.0 + ku * 0.27 + 0.08, (ys0 + ys1) / 2 - 0.08, (ys0 + ys1) / 2 + 0.08, 0.0,
                   zp - (ku + 1) * zp / n - 0.4, *IR, 'fklr')
            c = fr.W(uE + 0.3, ys1 + 0.3 if s > 0 else ys0 - 0.3, 0.0)
            lamp(M, m, c[0], c[1], 0.0, h=3.2)


def car(M, m, P, i0, zr=7.2, n=4, loco=True):
    """Состав: паровоз с бункером и n вагонов вдоль оси P (точки через 1 м), голова в точке i0."""
    RD = (m['paint'], V(0.34, 0.20, 0.16))
    DK = (m['paint'], V(0.13, 0.13, 0.12))
    RF = (m['paint'], V(0.25, 0.25, 0.24))
    k = i0
    zr0 = zr
    for j in range(0 if loco else 1, n + 1):
        Lc = 8.0 if j == 0 else 14.2
        zr = zr0(k + Lc / 2) if callable(zr0) else zr0
        a, b = P[k], P[min(k + int(Lc), len(P) - 1)]
        e = b - a
        fr = Fr(M, a, e / float(np.hypot(*e)))
        z = zr + 0.55
        if j == 0:
            fr.box(0.2, 7.8, -1.25, 1.25, z, z + 0.5, *DK, 'fklrtb')
            w = fr.W(0.0, 0.0, 0.0)
            pts = [fr.W(1.0, 0.0, z + 1.45), fr.W(4.6, 0.0, z + 1.45)]
            tube(M, np.array(pts), 0.95, 12, *DK)
            fr.box(4.6, 7.7, -1.3, 1.3, z + 0.5, z + 3.0, *DK, 'fklrt')
            fr.box(5.0, 6.2, -1.31, 1.31, z + 1.7, z + 2.6, m['glass'], V(0.5, 0.5, 0.5), 'fk')
            c = fr.W(1.5, 0.0, 0.0)
            prism(M, c[0], c[1], 0.22, z + 2.3, z + 3.5, 10, *DK, r1=0.3)
            c = fr.W(3.0, 0.0, 0.0)
            prism(M, c[0], c[1], 0.3, z + 2.3, z + 2.8, 10, *DK, r1=0.2)
        else:
            fr.box(0.3, Lc - 0.3, -1.33, 1.33, z, z + 2.45, *RD, 'fklrb')
            uw = np.arange(1.3, Lc - 1.6, 0.92)
            fr.box(uw, uw + 0.62, -1.345, 1.345, z + 1.1, z + 1.95, m['glass'], V(0.45, 0.45, 0.45), 'fk')
            fr.box(0.1, Lc - 0.1, -1.45, 1.45, z + 2.45, z + 2.6, *RF, 'fklrtb')
            fr.box(1.0, Lc - 1.0, -0.75, 0.75, z + 2.6, z + 2.95, *RF, 'fklrt')
            fr.box(0.0, 0.3, -1.1, 1.1, z, z + 0.15, *DK, 'fklrt')
            fr.box(Lc - 0.3, Lc, -1.1, 1.1, z, z + 0.15, *DK, 'fklrt')
        for q in (1.5, Lc - 1.5):
            fr.box(q - 0.9, q + 0.9, -0.85, 0.85, zr + 0.13, z, *DK, 'fklr')
        k += int(Lc) + 1


def build_all(m, J, G):
    M = Mesh('bridge_el')
    bridge(M, m)
    el(M, m)
    P = resample(S.EL_PATH, 1.0)
    d = np.gradient(P, axis=0)
    d /= np.hypot(*d.T)[:, None]
    nr = np.column_stack([d[:, 1], -d[:, 0]])
    # крытый переход от станции эстакады к станции моста
    p0, p1 = np.array(S.br(S.BR_T_TERM - 4.5, 13.0)), P[4] + nr[4] * 6.0
    e = p1 - p0
    L = float(np.hypot(*e))
    fb = Fr(M, p0, e / L)
    OD = (m['paint'], V(0.26, 0.28, 0.22))
    zf = 8.2
    fb.box(0.0, L, -1.6, 1.6, zf - 0.25, zf, m['tankwood'], V(0.6, 0.58, 0.55), 'fktblr')
    fb.box(0.0, L, -1.9, 1.9, zf + 3.0, zf + 3.12, m['tin'], V(0.36, 0.37, 0.36), 'fktblr')
    up = np.arange(0.2, L, 3.0)
    for sy in (-1.55, 1.55):
        fb.box(up - 0.06, up + 0.06, sy - 0.06, sy + 0.06, zf, zf + 3.0, *OD, 'fklr')
        fb.box(up - 0.1, up + 0.1, sy - 0.1, sy + 0.1, 0.0, zf - 0.25, *OD, 'fklr')
        fb.box(0.0, L, sy - 0.03, sy + 0.03, zf, zf + 1.05, *OD, 'fk')
    M.build()
