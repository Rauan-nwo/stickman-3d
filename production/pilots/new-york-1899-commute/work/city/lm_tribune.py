"""New York Tribune Building (Ричард Моррис Хант, 1873–1875, снесено в 1966) — облик 1899 года, до надстройки 1905 года.

Из источников (Википедия «New York Tribune Building», фотографии 1880–1900-х):
- девять этажей и мансарда, часовая башня со шпилем около 260 футов (≈79 м) над фасадом к Printing House Square;
- красный кирпич с поясами светлого гранита и узорами из чёрного кирпича, гранитный цоколь, арочные и прямые окна;
- мансарда с люкарнами, решётки по коньку, трубы; башня с часами на четыре стороны, балкон на консолях, высокий
  пирамидальный шпиль с люкарнами и шпицем;
- перед зданием — бронзовые статуи: сидящий Horace Greeley (J. Q. A. Ward, 1890, у входа в Tribune; в 1916 году перенесена)
  и стоящий Benjamin Franklin (Ernst Plassmann, 1872, Printing House Square) — обе стояли здесь в 1899 году.
ПРИБЛИЗИТЕЛЬНО (по общему виду, без обмеров): число осей окон, рисунок чёрного кирпича (ромбы в простенках), форма портала,
люкарны, консоли, угловые башенки шпиля, позы и размеры статуй. Высота и пятно — как в основе landmarks.tribune.

СВЕРКА 2026-12-08 (Википедия «New York Tribune Building», один проход; строитель модели писал по памяти):
подтверждено — «десять этажей вместе с мансардой», 260 футов (79 м) до шпица, крыша 155 футов; Hunt; кирпич на чёрном растворе,
гранитная отделка, геометрические узоры из белого, чёрного и красного кирпича; башня 17 футов в плане с четырьмя циферблатами,
гранитный балкон на 150 футах, пирамидальная крыша с железным шпицем; надстройка до 19 этажей 1905–1907, снос 1966.
Статуя Greeley (J. Q. A. Ward, открыта в 1890 у окна первого этажа, в 1916 перенесена в City Hall Park) — по пересказу
конца статьи. Статуя Franklin (Plassmann, 1872, Printing House Square) — ПО ПАМЯТИ, не сверено.
"""
import math
import numpy as np
from dkit import Fr, prism, inset
import landmarks as LM
import dhouse as DH

V = DH.V


def _bronze(m):
    return (m['tin'], V(0.20, 0.22, 0.17))


def tri(fr, c, mat, col=None):
    """Треугольник в местных (u, y, z) с UV по стене (u, z) — у fr.tri UV берётся (y, z), и фактура ложится полосами."""
    c = np.asarray(c, dtype=np.float64).reshape(3, 3)
    fr.M.ngon(fr.W(c[:, 0], c[:, 1], c[:, 2]), np.stack([c[:, 0] + fr.uo, c[:, 2]], -1), mat, col)


# ---------------------------------------------------------------- помощники
def belt(fr, L, z, h, T, out=0.12):
    """Гранитный пояс по всей стене."""
    fr.box(-out, L + out, -0.4, out, z, z + h, *T, 'ftblr')


def diamonds(fr, uc, zc, s, mat, col, y=0.012):
    """Ромбы чёрного кирпича (векторно): центры uc, zc, полуразмер s."""
    uc, zc = np.broadcast_arrays(np.atleast_1d(uc).astype(float), np.atleast_1d(zc).astype(float))
    n = uc.size
    q = lambda du, dz: np.column_stack([uc.ravel() + du, np.full(n, y), zc.ravel() + dz])
    fr.quad(np.stack([q(0, -s), q(s * 1.4, 0), q(0, s), q(-s * 1.4, 0)], 1), mat, col)


def modillions(fr, L, z, T, step=0.6, d=0.45):
    """Карниз: полка с модульонами снизу."""
    ub = np.arange(0.3, L - 0.1, step)
    fr.box(ub - 0.09, ub + 0.09, 0.0, d, z - 0.22, z, *T, 'ftblr')
    fr.box(-0.2, L + 0.2, -0.4, d + 0.15, z, z + 0.28, *T, 'ftblr')
    fr.box(-0.25, L + 0.25, -0.4, d + 0.25, z + 0.28, z + 0.42, *T, 'ftblr')


def corbels(fr, L, z, mat, col, step=0.55):
    """Кирпичный поясок на ступенчатых кронштейнах (аркатура под карнизом)."""
    ub = np.arange(0.25, L - 0.1, step)
    for k in range(3):
        fr.box(ub - 0.12, ub + 0.12, 0.0, 0.08 * (k + 1), z - 0.6 + 0.2 * k, z - 0.4 + 0.2 * k, mat, col, 'ftblr')
    fr.box(-0.1, L + 0.1, -0.4, 0.3, z, z + 0.25, mat, col, 'ftblr')


def gable_dormer(M, m, fr, uc, yb, z0, w, h, sl):
    """Люкарна со щипцом: стенки, окно, двускатная крышка, шпиль-навершие."""
    P = (m['paint'], V(0.30, 0.28, 0.26))
    fr.box(uc - w / 2, uc + w / 2, yb, 0.05, z0, z0 + h, *P, 'flr')
    fr.box(uc - w / 2 + 0.18, uc + w / 2 - 0.18, 0.05, 0.06, z0 + 0.25, z0 + h - 0.1, m['glass'], V(0.5, 0.5, 0.5), 'f')
    fr.box(uc - 0.03, uc + 0.03, 0.06, 0.08, z0 + 0.25, z0 + h - 0.1, *P, 'f')
    fr.box(uc - w / 2 - 0.08, uc + w / 2 + 0.08, -0.02, 0.14, z0 - 0.1, z0 + 0.12, *P, 'ftblr')
    hg = w * 0.55
    for u in np.atleast_1d(uc):                                       # щипец: лицевой треугольник и два ската
        zt = z0 + h
        tri(fr, [(u - w / 2 - 0.12, 0.10, zt), (u + w / 2 + 0.12, 0.10, zt), (u, 0.10, zt + hg)], P[0], P[1])
        for sgn in (-1, 1):
            a = (u + sgn * (w / 2 + 0.15), zt - 0.05)
            c = np.array([[a[0], 0.16, a[1]], [u, 0.16, zt + hg + 0.06], [u, yb, zt + hg + 0.06], [a[0], yb, a[1]]])
            if sgn > 0:
                c = c[[1, 0, 3, 2]]
            fr.quad(c[None], *sl)
        w0 = fr.W(u, 0.1, zt + hg)
        prism(fr.M, w0[0], w0[1], 0.05, zt + hg, zt + hg + 0.9, 6, m['iron'], None, r1=0.01)


def chimney(M, m, x, y, z0, z1, w, d, rot, BR, GR):
    u = np.array((math.cos(rot), math.sin(rot)))
    sq = LM.square((x, y), u, w, d)
    for j, o, uu, L in LM.edges(sq):
        f = Fr(M, o, uu, uo=j * 1.3)
        f.box(0.0, L, -0.3, 0.0, z0, z1, *BR, 'f')
        f.box(-0.12, L + 0.12, -0.3, 0.12, z1 - 0.9, z1 - 0.7, *GR, 'ftb')
        f.box(-0.18, L + 0.18, -0.3, 0.18, z1, z1 + 0.25, *GR, 'ftblr')
        f.box(L * 0.2, L * 0.8, -0.3, -0.05, z1 - 0.5, z1 - 0.2, m['tar'], V(0.1, 0.1, 0.1), 'f')
    LM.roof_cap(M, m, sq, z1 + 0.25, m['tar'], V(0.12, 0.11, 0.1))
    for k in (-1, 1):                                                      # глиняные колпаки дымоходов
        p = np.array((x, y)) + u * (w * 0.25 * k)
        prism(M, p[0], p[1], 0.16, z1 + 0.25, z1 + 0.85, 8, m['brick'][0], V(0.7, 0.45, 0.35), r1=0.12, cap=False)


def railing(M, m, ring, z, h=1.0, step=0.18):
    """Кованая решётка по контуру: стойки, поручень, нижняя тяга."""
    for j, o, u, L in LM.edges(ring):
        f = Fr(M, o, u)
        ub = np.arange(0.05, L, step)
        f.box(ub - 0.012, ub + 0.012, -0.024, 0.0, z, z + h, m['iron'], None, 'fklr')
        f.box(0.0, L, -0.04, 0.0, z + h - 0.05, z + h, m['iron'], None, 'fktb')
        f.box(0.0, L, -0.03, 0.0, z + 0.08, z + 0.12, m['iron'], None, 'fktb')
        f.box(ub[::4] - 0.03, ub[::4] + 0.03, -0.03, 0.0, z + h, z + h + 0.12, m['iron'], None, 'fklrt')


def console(fr, uc, z, d, h, T):
    """Каменная консоль-кронштейн (ступенчатая) под балконом: снизу узко, вверху на всю глубину."""
    for k in range(4):
        fr.box(uc - 0.16, uc + 0.16, 0.0, d * (k + 1) / 4, z - h + h * k / 4, z - h + h * (k + 1) / 4, *T, 'ftblr')


# ---------------------------------------------------------------- статуи
def figure_standing(M, m, x, y, z, ang, s=1.0):
    """Стоящая фигура (Франклин): ноги, кафтан, голова, рука со шляпой; ang — куда смотрит."""
    B = _bronze(m)
    f = np.array((math.cos(ang), math.sin(ang)))
    sd = np.array((-f[1], f[0]))
    for k in (-1, 1):
        p = np.array((x, y)) + sd * 0.14 * s * k
        prism(M, p[0], p[1], 0.10 * s, z, z + 0.95 * s, 8, *B, r1=0.09 * s)
        q = p + f * 0.08 * s
        prism(M, q[0], q[1], 0.08 * s, z, z + 0.1 * s, 6, *B)
    LM.lathe(M, x, y, [(0.30 * s, z + 0.55 * s), (0.27 * s, z + 1.0 * s), (0.22 * s, z + 1.35 * s), (0.24 * s, z + 1.5 * s),
                       (0.10 * s, z + 1.58 * s)], 16, *B, rot=ang)
    prism(M, x, y, 0.07 * s, z + 1.55 * s, z + 1.66 * s, 8, *B)
    LM.lathe(M, x, y, [(0.06 * s, z + 1.64 * s), (0.12 * s, z + 1.72 * s), (0.12 * s, z + 1.86 * s), (0.05 * s, z + 1.94 * s)], 16, *B)
    import bridge as BRG
    p0 = np.array((x, y))
    sh = lambda k: np.array([*(p0 + sd * 0.25 * s * k), z + 1.45 * s])
    BRG.tube(M, [sh(1), sh(1) + np.array([*(sd * 0.05 + f * 0.1) * s, -0.35 * s]), sh(1) + np.array([*(sd * 0.04 + f * 0.25) * s, -0.6 * s])],
             0.06 * s, 10, *B)
    BRG.tube(M, [sh(-1), sh(-1) + np.array([*(-sd * 0.08) * s, -0.4 * s]), sh(-1) + np.array([*(-sd * 0.06 + f * 0.05) * s, -0.72 * s])],
             0.06 * s, 10, *B)
    h = sh(-1) + np.array([*(-sd * 0.06 + f * 0.05) * s, -0.78 * s])                 # треуголка в руке
    prism(M, h[0], h[1], 0.16 * s, h[2] - 0.05 * s, h[2] + 0.05 * s, 3, *B, rot=ang)


def figure_seated(M, m, x, y, z, ang, s=1.0):
    """Сидящий в кресле (Грили): кресло, колени вперёд, торс, голова."""
    B = _bronze(m)
    f = np.array((math.cos(ang), math.sin(ang)))
    sd = np.array((-f[1], f[0]))
    fr = Fr(M, np.array((x, y)) - sd * 0.45 * s - f * 0.35 * s, sd)          # местная: u вбок, y вперёд
    fr.box(0.0, 0.9 * s, 0.0, 0.7 * s, z, z + 0.5 * s, *B, 'ftblr')                # сиденье
    fr.box(0.0, 0.9 * s, -0.08 * s, 0.05 * s, z, z + 1.35 * s, *B, 'ftblr')       # спинка
    fr.box(-0.06 * s, 0.06 * s, 0.0, 0.7 * s, z + 0.5 * s, z + 0.78 * s, *B, 'ftblr')
    fr.box(0.84 * s, 0.96 * s, 0.0, 0.7 * s, z + 0.5 * s, z + 0.78 * s, *B, 'ftblr')
    for k in (0.27, 0.63):
        fr.box((k - 0.11) * s, (k + 0.11) * s, 0.3 * s, 1.05 * s, z + 0.5 * s, z + 0.72 * s, *B, 'ftblr')   # бёдра
        fr.box((k - 0.09) * s, (k + 0.09) * s, 0.86 * s, 1.04 * s, z, z + 0.55 * s, *B, 'ftblr')          # голени
    c = fr.W(0.45 * s, 0.3 * s, 0.0)
    LM.lathe(M, c[0], c[1], [(0.3 * s, z + 0.55 * s), (0.27 * s, z + 0.95 * s), (0.24 * s, z + 1.25 * s), (0.1 * s, z + 1.33 * s)], 16, *B)
    LM.lathe(M, c[0], c[1], [(0.06 * s, z + 1.3 * s), (0.12 * s, z + 1.4 * s), (0.12 * s, z + 1.55 * s), (0.05 * s, z + 1.62 * s)], 16, *B)
    fr.box(0.1 * s, 0.8 * s, 0.6 * s, 0.75 * s, z + 0.72 * s, z + 0.8 * s, *B, 'ftblr')   # газета на коленях


def pedestal(M, m, x, y, ang, w, d, h):
    """Гранитный постамент: цоколь, тело, карниз."""
    G = (m['granite'], V(0.80, 0.80, 0.78))
    u = np.array((math.cos(ang + math.pi / 2), math.sin(ang + math.pi / 2)))
    for (ww, dd, z0, z1) in ((w + 0.6, d + 0.6, 0.0, 0.35), (w + 0.3, d + 0.3, 0.35, 0.6), (w, d, 0.6, h - 0.35), (w + 0.25, d + 0.25, h - 0.35, h)):
        sq = LM.square((x, y), u, ww, dd)
        for j, o, uu, L in LM.edges(sq):
            Fr(M, o, uu, uo=j * 1.1).box(0.0, L, -0.2, 0.0, z0, z1, *G, 'f')
        LM.roof_cap(M, m, sq, z1, *G)


# ---------------------------------------------------------------- здание
def build(M, m, ring):
    r = LM.ccw(ring)
    BR = (m['brick'][0], V(0.95, 0.74, 0.70))
    BK = (m['brick'][0], V(0.22, 0.18, 0.17))                         # чёрный кирпич узора
    GR = (m['granite'], V(0.97, 0.96, 0.92))
    GB = (m['granite'], V(0.85, 0.85, 0.83))
    sash = (m['paint'], V(0.07, 0.07, 0.06))
    SL = (m['slate'], V(0.62, 0.62, 0.68))

    z_base, fh, nfl = 5.6, 3.75, 8
    z_top = z_base + fh * nfl                                          # 35.6: верх кирпичных стен
    # ---- стены по контуру
    for j, o, u, L in LM.edges(r):
        fr = Fr(M, o, u, uo=j * 3.7)
        nb = max(1, int(round(L / 3.5)))
        LM.band(fr, L, 0.0, z_base, nb, GB, GR, m['glass'], 'arch', ww=2.1, wh=2.7, sill=0.9, pil=0.75, ent=0.35, sash=sash, rust=True)
        fr.box(-0.1, L + 0.1, -0.4, 0.25, 0.0, 0.6, *GB, 'ftlr')        # гранитный плинтус
        nb = max(1, int(round(L / 2.5)))
        for k in range(nfl):
            z0 = z_base + fh * k
            arch = k in (3, 7)
            LM.band(fr, L, z0, z0 + fh, nb, BR, GR, m['glass'], 'arch' if arch else 'rect', ww=1.25, wh=1.75 if arch else 2.2, sill=0.85,
                    sash=sash)
            belt(fr, L, z0, 0.32 if k % 2 == 0 else 0.2, GR, out=0.10)
            # узор чёрного кирпича: полоса над окнами и ромбы в простенках
            bw = L / nb
            fr.box(0.0, L, 0.0, 0.01, z0 + fh - 0.42, z0 + fh - 0.3, *BK, 'f')
            uc = np.arange(1, nb) * bw
            diamonds(fr, uc, z0 + 0.85 + 1.1, 0.3, *BK)
        # кирпичные лопатки через две оси
        ub = np.arange(0, nb + 1, 2) * (L / nb)
        ub = np.clip(ub, 0.3, L - 0.3)
        fr.box(ub - 0.3, ub + 0.3, -0.4, 0.14, z_base, z_top - 0.6, *BR, 'flr')
        for k in range(nfl):                                           # гранитные камни-«вставки» по лопаткам
            z0 = z_base + fh * k
            fr.box(ub - 0.34, ub + 0.34, -0.4, 0.17, z0 + 1.6, z0 + 1.9, *GR, 'ftblr')
        corbels(fr, L, z_top - 0.6, *BR)
        modillions(fr, L, z_top - 0.35, GR)
        # гранитные угловые русты на всю высоту
        zq = np.arange(z_base, z_top - 0.6, 0.6)
        lng = (np.arange(len(zq)) % 2 == 0)
        fr.box(0.0, np.where(lng, 0.9, 0.55), 0.0, 0.05, zq, zq + 0.55, *GR, 'ftb')
        fr.box(L - np.where(lng, 0.55, 0.9), L, 0.0, 0.05, zq, zq + 0.55, *GR, 'ftb')
    # ---- мансарда со щипцовыми люкарнами
    zm, hm, ins = z_top + 0.07, 7.2, 2.6
    r1 = inset(r, ins)
    LM.frustum(M, r, zm, r1, zm + hm, *SL)
    LM.roof_cap(M, m, r1, zm + hm, m['tin'], V(0.32, 0.32, 0.33))
    for j, o, u, L in LM.edges(r):
        fr = Fr(M, o, u)
        nd = max(1, int(round(L / 2.5)))
        uc = (np.arange(nd) + 0.5) * L / nd
        k = (np.arange(nd) % 2 == 0)
        h0 = 2.3
        yb = -ins * (0.4 + h0) / hm
        gable_dormer(M, m, fr, uc[k], yb, zm + 0.4, 1.3, h0, SL)
        # маленькие люкарны второго яруса в промежутках
        if (~k).any():
            y2 = -ins * (3.6 + 1.2) / hm
            fr.box(uc[~k] - 0.4, uc[~k] + 0.4, y2, -ins * 3.6 / hm + 0.05, zm + 3.6, zm + 4.8, m['paint'], V(0.3, 0.28, 0.26), 'ftlr')
            fr.box(uc[~k] - 0.26, uc[~k] + 0.26, -ins * 3.6 / hm + 0.05, -ins * 3.6 / hm + 0.06, zm + 3.75, zm + 4.6, m['glass'], V(0.5, 0.5, 0.5), 'f')
        fr.box(-0.1, L + 0.1, -0.5, 0.2, zm - 0.05, zm + 0.15, m['tin'], V(0.28, 0.28, 0.29), 'ftlr')
    railing(M, m, r1, zm + hm, 0.75, 0.2)
    c = r.mean(axis=0)

    # ---- башня: фасад к Printing House Square (ребро r3 -> r0)
    p3, p0 = r[3], r[0]
    e = p0 - p3
    L = float(np.hypot(*e))
    u = e / L
    nrm = np.array((u[1], -u[0]))
    TW = 8.4
    tc = p3 + u * (L / 2) + nrm * (1.2 - TW / 2)
    sq = LM.square(tc, u, TW, TW)
    ang_face = math.atan2(nrm[1], nrm[0])
    zz = z_top
    for j, o, uu, LL in LM.edges(sq):
        fr = Fr(M, o, uu, uo=j * 2.1)
        front = float(np.dot(np.array((uu[1], -uu[0])), nrm)) > 0.9
        # низ: гранит с порталом на фасаде
        LM.band(fr, LL, 0.0, z_base, 1, GB, GR, m['glass'], 'arch', ww=3.4 if front else 2.4, wh=3.0, sill=0.3 if front else 0.9,
                pil=0.8, ent=0.35, sash=None if front else sash, rust=True)
        for k in range(nfl):
            z0 = z_base + fh * k
            arch = k in (3, 7)
            LM.band(fr, LL, z0, z0 + fh, 2, BR, GR, m['glass'], 'arch' if arch else 'rect', ww=1.2, wh=1.75 if arch else 2.2, sill=0.85, sash=sash)
            belt(fr, LL, z0, 0.32, GR, out=0.14)
            fr.box(0.0, LL, 0.0, 0.01, z0 + fh - 0.42, z0 + fh - 0.3, *BK, 'f')
            diamonds(fr, LL / 2, z0 + 1.95, 0.32, *BK)
        # над крышей: три яруса с парными арками
        for k in range(3):
            z0 = z_top + 5.0 * k
            LM.band(fr, LL, z0, z0 + 5.0, 2, BR, GR, m['glass'], 'arch', ww=1.4, wh=2.6, sill=1.0, sash=sash)
            belt(fr, LL, z0, 0.35, GR, out=0.16)
            fr.box(0.0, LL, 0.0, 0.01, z0 + 4.4, z0 + 4.55, *BK, 'f')
            diamonds(fr, LL / 2, z0 + 2.3, 0.35, *BK)
        # угловые лопатки-контрфорсы на всю высоту
        fr.box(-0.1, 0.6, -0.4, 0.3, z_base, z_top + 15.0, *BR, 'flrt')
        fr.box(LL - 0.6, LL + 0.1, -0.4, 0.3, z_base, z_top + 15.0, *BR, 'flrt')
        zq = np.arange(z_base, z_top + 15.0, 0.7)
        fr.box(-0.12, 0.62, 0.3, 0.34, zq, zq + 0.35, *GR, 'ftb')
        fr.box(LL - 0.62, LL + 0.12, 0.3, 0.34, zq, zq + 0.35, *GR, 'ftb')
        corbels(fr, LL, z_top + 15.0, *BR, step=0.5)
        # балкон на консолях под часовым ярусом
        zb = z_top + 15.4
        console(fr, np.linspace(0.6, LL - 0.6, 5), zb, 1.0, 1.3, GR)
        fr.box(-1.0, LL + 1.0, -0.4, 1.05, zb, zb + 0.3, *GR, 'ftblr')
    zz = z_top + 15.7
    railing(M, m, LM.square(tc, u, TW + 1.9, TW + 1.9), zz, 1.05, 0.15)
    # часовой ярус: чуть уже, щипцы над циферблатами
    sq2 = LM.square(tc, u, TW - 0.4, TW - 0.4)
    hc = 7.0
    for j, o, uu, LL in LM.edges(sq2):
        fr = Fr(M, o, uu, uo=j * 2.3)
        fr.box(0.0, LL, -0.4, 0.0, zz, zz + hc, *BR, 'f')
        fr.box(-0.05, 0.7, -0.4, 0.25, zz, zz + hc, *GR, 'flr')
        fr.box(LL - 0.7, LL + 0.05, -0.4, 0.25, zz, zz + hc, *GR, 'flr')
        fr.box(0.7, LL - 0.7, -0.4, 0.08, zz + 0.5, zz + 0.8, *GR, 'ftb')
        # каменное кольцо-обрамление и сам циферблат
        th = np.linspace(0, 2 * math.pi, 33)
        q = lambda rr, yy: np.column_stack([LL / 2 + rr * np.cos(th), np.full(33, yy), zz + 3.4 + rr * np.sin(th)])
        i_, o_ = q(2.35, 0.1), q(2.85, 0.1)
        fr.quad(np.stack([i_[:-1], i_[1:], o_[1:], o_[:-1]], 1), *GR)
        o0 = q(2.85, 0.0)
        fr.quad(np.stack([o0[1:], o0[:-1], o_[:-1], o_[1:]], 1), *GR)
        LM.clock(fr, LL / 2, zz + 3.4, 2.1, y=0.12)
        # щипец над циферблатом
        zg = zz + hc
        fr.box(-0.2, LL + 0.2, -0.4, 0.3, zg - 0.4, zg, *GR, 'ftblr')
        tri(fr, [(0.4, 0.05, zg), (LL - 0.4, 0.05, zg), (LL / 2, 0.05, zg + 2.6)], *BR)
        fr.box(LL / 2 - 0.4, LL / 2 + 0.4, 0.05, 0.1, zg + 0.4, zg + 1.6, m['glass'], V(0.4, 0.4, 0.4), 'f')
        for sgn in (-1, 1):
            a = (LL / 2 + sgn * (LL / 2 - 0.2), zg - 0.05)
            cc = np.array([[a[0], 0.35, a[1]], [LL / 2, 0.35, zg + 2.8], [LL / 2, -0.4, zg + 2.8], [a[0], -0.4, a[1]]])
            if sgn > 0:
                cc = cc[[1, 0, 3, 2]]
            fr.quad(cc[None], *GR)
    zz += hc
    # шпиль: пирамида, люкарны, угловые башенки, шпиц с флюгером
    sq3 = LM.square(tc, u, TW - 0.4, TW - 0.4)
    r1 = inset(LM.ccw(sq3), 0.9)
    LM.frustum(M, sq3, zz, r1, zz + 1.6, *SL)
    r2 = inset(LM.ccw(sq3), 3.85)
    hs = 15.5
    LM.frustum(M, r1, zz + 1.6, r2, zz + hs, *SL)
    ct = tc
    for j, o, uu, LL in LM.edges(r1):                                  # высокие люкарны на четыре стороны
        fr = Fr(M, o, uu)
        gable_dormer(M, m, fr, np.array([LL / 2]), -1.0, zz + 2.2, 1.4, 2.6, SL)
        fr2 = Fr(M, o, uu)
    for j, o, uu, LL in LM.edges(inset(LM.ccw(sq3), 2.5)):
        fr = Fr(M, o, uu)
        fr.box(LL / 2 - 0.3, LL / 2 + 0.3, -0.5, 0.0, zz + 7.6, zz + 8.6, m['paint'], V(0.3, 0.28, 0.26), 'ftlr')
        fr.box(LL / 2 - 0.2, LL / 2 + 0.2, 0.0, 0.01, zz + 7.75, zz + 8.45, m['glass'], V(0.5, 0.5, 0.5), 'f')
    for p in LM.ccw(sq3):                                              # угловые башенки
        prism(M, p[0], p[1], 0.38, zz, zz + 1.8, 8, *GR)
        prism(M, p[0], p[1], 0.48, zz + 1.8, zz + 2.0, 8, *GR)
        prism(M, p[0], p[1], 0.42, zz + 2.0, zz + 4.6, 8, *SL, r1=0.02)
        prism(M, p[0], p[1], 0.02, zz + 4.6, zz + 5.4, 4, m['iron'], None)
    zs = zz + hs
    prism(M, ct[0], ct[1], 0.55, zs - 0.05, zs + 0.4, 8, m['tin'], V(0.3, 0.3, 0.3))
    LM.lathe(M, ct[0], ct[1], [(0.32, zs + 0.4), (0.4, zs + 0.9), (0.18, zs + 1.4), (0.26, zs + 1.8), (0.08, zs + 2.4)], 10, m['iron'], None)
    prism(M, ct[0], ct[1], 0.05, zs + 2.4, zs + 6.5, 6, m['iron'], None, r1=0.03)
    LM.lathe(M, ct[0], ct[1], [(0.01, zs + 5.0), (0.16, zs + 5.15), (0.01, zs + 5.3)], 10, m['gilt'], V(1.0, 0.86, 0.55))
    fv = Fr(M, ct, u)
    fv.box(-1.0, 0.9, -0.01, 0.01, zs + 5.9, zs + 6.2, m['iron'], None, 'fk')               # флюгер-стрела
    tri(fv, [(0.9, 0.0, zs + 5.85), (1.3, 0.0, zs + 6.05), (0.9, 0.0, zs + 6.25)], m['iron'])
    fv.box(-1.0, -0.6, -0.01, 0.01, zs + 5.75, zs + 6.35, m['iron'], None, 'fk')
    # дымовые трубы по краям мансарды
    for f_ in (0.1, 0.37, 0.63, 0.9):
        for g_ in (0.12, 0.88):
            p = r[0] + (r[1] - r[0]) * f_ + (r[3] - r[0]) * g_
            p = c + (p - c) * 0.82
            if np.hypot(*(p - tc)) < 7.5:
                continue
            chimney(M, m, p[0], p[1], zm + 3.0, zm + hm + 2.4, 1.6, 0.8, math.atan2(u[1], u[0]), BR, GR)

    # ---- портал главного входа под башней: колонны, фронтон, ступени, фонари
    f0 = Fr(M, tc + nrm * (TW / 2) - u * (TW / 2), u)
    uc = TW / 2
    for sgn in (-1, 1):
        q = f0.W(uc + sgn * 2.4, 0.75, 0.0)
        prism(M, q[0], q[1], 0.6, 0.0, 0.9, 4, *GB, rot=ang_face + math.pi / 4)
        prism(M, q[0], q[1], 0.34, 0.9, 4.4, 14, *GR, r1=0.3)
        prism(M, q[0], q[1], 0.5, 4.4, 4.75, 4, *GR, rot=ang_face + math.pi / 4)
        lp = f0.W(uc + sgn * 3.6, 0.55, 0.0)                         # фонари у входа
        prism(M, lp[0], lp[1], 0.08, 0.0, 3.0, 8, m['iron'], None)
        LM.lathe(M, lp[0], lp[1], [(0.15, 3.0), (0.25, 3.25), (0.25, 3.75), (0.3, 3.85), (0.05, 4.1)], 6, m['iron'], None)
        prism(M, lp[0], lp[1], 0.21, 3.27, 3.73, 6, m['paint'], V(1.0, 0.92, 0.7))
    f0.box(uc - 3.1, uc + 3.1, 0.0, 1.3, 4.75, 5.4, *GR, 'ftblr')
    tri(f0, [(uc - 3.0, 1.31, 5.4), (uc + 3.0, 1.31, 5.4), (uc, 1.31, 6.7)], *GR)
    tri(f0, [(uc + 3.0, 0.0, 5.4), (uc - 3.0, 0.0, 5.4), (uc, 0.0, 6.7)], *GR)
    for sgn in (-1, 1):
        cc = np.array([[uc + sgn * 3.2, 1.45, 5.35], [uc, 1.45, 6.8], [uc, -0.1, 6.8], [uc + sgn * 3.2, -0.1, 5.35]])
        if sgn > 0:
            cc = cc[[1, 0, 3, 2]]
        f0.quad(cc[None], *GR)
    f0.box(uc - 1.6, uc + 1.6, -0.31, -0.29, 0.3, 3.3, m['paint'], V(0.16, 0.11, 0.07), 'f')     # двери
    f0.box(uc - 0.03, uc + 0.03, -0.29, -0.27, 0.3, 3.3, m['paint'], V(0.05, 0.04, 0.03), 'f')
    st = np.arange(3)
    f0.box(uc - 3.0 - st * 0.0, uc + 3.0, 0.0 + st * 0.0, 1.5 - st * 0.35, 0.1 * st, 0.1 * (st + 1), *GB, 'ftlr')
    # вывеска TRIBUNE над входом (тёмная доска)
    f0.box(uc - 2.6, uc + 2.6, 0.0, 0.06, 5.9 + 0.0, 5.9, *GR, 'f')

    # ---- статуи перед зданием
    gp = tc + nrm * (TW / 2 + 1.2 + 3.2) + u * 6.2                    # Грили — у входа, сбоку от портала
    pedestal(M, m, gp[0], gp[1], ang_face, 1.5, 1.9, 1.6)
    figure_seated(M, m, gp[0], gp[1], 1.6, ang_face, s=1.35)
    fp = p3 + u * (L / 2) + nrm * 15.0 - u * 3.0                      # Франклин — на островке Printing House Square
    pedestal(M, m, fp[0], fp[1], ang_face, 1.4, 1.4, 3.0)
    prism(M, fp[0], fp[1], 0.62, 0.0, 0.12, 24, m['granite'], V(0.7, 0.7, 0.68))
    figure_standing(M, m, fp[0], fp[1], 3.0, ang_face, s=1.75)
    print('[lm_tribune] tower centre', np.round(tc, 1), 'spire top', round(zs + 6.5, 1), 'Franklin', np.round(fp, 1), 'Greeley', np.round(gp, 1))
