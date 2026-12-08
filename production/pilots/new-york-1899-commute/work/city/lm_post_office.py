"""Почтамт и суд у City Hall (City Hall Post Office and Courthouse, «Mullett's Monstrosity»), 1869–1880, арх. Alfred B. Mullett,
снесён в 1939. Стоял на южной вершине City Hall Park между Broadway и Park Row.

Из источника (Википедия, статья о здании): стиль Второй империи; пять этажей, пятый — в мансарде; железный каркас,
облицовка светло-серым гранитом с острова Dix Island (Мэн); треугольный участок, погрузка со стороны City Hall (север).
По общеизвестным фотографиям и заданию (без обмеров, ПРИБЛИЗИТЕЛЬНО): на каждом этаже свой ордер (руст цоколя с арками,
ионический, коринфский, композитный), парные колонны на павильонах и пилястры на рядовых стенах, раскрепованные
антаблементы; наличники с сандриками (треугольные и лучковые), карниз с модульонами; высокая мансарда с люкарнами,
овальными окнами, трубами и чугунной решёткой по коньку; угловые павильоны с квадратными куполами; на южном (главном)
торце — центральный павильон с большим куполом, часами и скульптурными группами у его основания; на длинных фасадах и
северном — ризалиты-портики. Число осей окон, размеры деталей, скульптура (сюжет, авторы) — по общему виду, не по чертежам.
Пятно и высота (22 м до карниза + мансарда и купола) — как во встроенной модели landmarks.post_office."""
import math
import numpy as np
import landmarks as LM
import dhouse as DH
from dkit import Fr, prism, inset, inside
from bridge import tube

V = DH.V

# ярусы: на каждом свой ордер
ST = [dict(z0=0.0, z1=6.6, kind='arch', ww=2.0, wh=3.4, sill=1.2, rust=True, order='pier', eh=0.8, ped=None),
      dict(z0=6.6, z1=11.9, kind='rect', ww=1.5, wh=2.6, sill=0.9, order='ionic', eh=0.8, ped='tri'),
      dict(z0=11.9, z1=17.2, kind='arch', ww=1.5, wh=2.2, sill=0.9, order='cor', eh=0.8, ped=None),
      dict(z0=17.2, z1=22.0, kind='rect', ww=1.4, wh=2.2, sill=0.9, order='comp', eh=1.1, ped='hood')]
ZT = 22.0          # верх стен
ZC = 23.0          # верх главного карниза
BW = 3.5           # шаг осей окон


# ---------------------------------------------------------------- помощники с правильной ориентацией граней
def wq(M, P, want, mat, col=None):
    """Четырёхугольники в мире; грани, смотрящие против want, переворачиваются."""
    P = np.asarray(P, dtype=np.float64).reshape(-1, 4, 3)
    nrm = np.cross(P[:, 2] - P[:, 0], P[:, 3] - P[:, 1])
    w = np.broadcast_to(np.asarray(want, dtype=np.float64), nrm.shape)
    f = (nrm * w).sum(1) < 0
    P[f] = P[f][:, ::-1]
    M.quads(P, P[..., :2] * 0.5 + P[..., 2:3] * np.array([0.3, 0.5]), mat, col)


def wn(M, pts, want, mat, col=None):
    pts = np.asarray(pts, dtype=np.float64)
    nrm = np.zeros(3)
    for i in range(len(pts)):
        nrm += np.cross(pts[i], pts[(i + 1) % len(pts)])
    if nrm @ np.asarray(want) < 0:
        pts = pts[::-1]
    M.ngon(pts, pts[:, :2] * 0.5 + pts[:, 2:3] * 0.4, mat, col)


def lw(fr, v):
    """Местное направление (u, y, z) → мировое."""
    return np.array([fr.u[0] * v[0] + fr.n[0] * v[1], fr.u[1] * v[0] + fr.n[1] * v[1], v[2]])


def fq(fr, c, want, mat, col=None):
    c = np.asarray(c, dtype=np.float64).reshape(-1, 4, 3)
    wq(fr.M, fr.W(c[..., 0], c[..., 1], c[..., 2]), lw(fr, want), mat, col)


def fn(fr, c, want, mat, col=None):
    c = np.asarray(c, dtype=np.float64)
    wn(fr.M, fr.W(c[:, 0], c[:, 1], c[:, 2]), lw(fr, want), mat, col)


def shift(fr, y):
    """Та же стена, сдвинутая наружу на y."""
    return Fr(fr.M, fr.o + fr.n * y, fr.u, fr.z, fr.uo)


# ---------------------------------------------------------------- ордер
def column(fr, u, y, z0, z1, r, order, T):
    """Колонна с базой и капителью; u, y — центр в местной системе стены."""
    M = fr.M
    x, yy = fr.W(u, y, 0.0)[:2]
    rot = math.atan2(fr.u[1], fr.u[0]) + math.pi / 4
    s2 = math.sqrt(2.0)
    prism(M, x, yy, r * 1.4 * s2, z0, z0 + 0.22, 4, *T, rot=rot)                 # плинт
    prism(M, x, yy, r * 1.25, z0 + 0.22, z0 + 0.32, 14, *T, r1=r * 1.12)          # торус
    ch = {'pier': 0.3, 'doric': 0.3, 'ionic': 0.42, 'cor': r * 2.3, 'comp': r * 2.3}[order]
    zc = z1 - ch
    prism(M, x, yy, r * 1.05, z0 + 0.32, z0 + 0.4, 14, *T, cap=False)
    prism(M, x, yy, r, z0 + 0.4, zc - 0.08, 14, *T, r1=r * 0.86, cap=False)       # ствол с утонением
    prism(M, x, yy, r * 0.95, zc - 0.08, zc, 14, *T, cap=False)                    # астрагал
    if order in ('cor', 'comp'):
        h = ch - 0.14
        prism(M, x, yy, r * 0.88, zc, zc + h * 0.35, 12, *T, r1=r * 1.05, cap=False)   # нижний ряд листьев
        prism(M, x, yy, r * 0.95, zc + h * 0.35, zc + h * 0.7, 12, *T, r1=r * 1.18, cap=False)
        prism(M, x, yy, r * 1.0, zc + h * 0.7, zc + h, 8, *T, r1=r * 1.32, cap=False)   # завитки по углам
        prism(M, x, yy, r * 1.35 * s2, zc + h, z1, 4, *T, rot=rot)                     # абака
        if order == 'comp':
            a, b = fr.W(u - r * 1.25, y, zc + h * 0.78), fr.W(u + r * 1.25, y, zc + h * 0.78)
            tube(M, [a, b], 0.11, 8, *T)
    else:
        prism(M, x, yy, r * 0.92, zc, zc + ch * 0.45, 14, *T, r1=r * 1.18)
        if order == 'ionic':
            a, b = fr.W(u - r * 1.35, y + 0.02, zc + ch * 0.4), fr.W(u + r * 1.35, y + 0.02, zc + ch * 0.4)
            tube(M, [a, b], 0.13, 10, *T)                                                # волюты
        prism(M, x, yy, r * 1.3 * s2, zc + ch * 0.6, z1, 4, *T, rot=rot)


def pilaster(fr, u, w, z0, z1, d, order, T):
    fr.box(u - w / 2, u + w / 2, -0.1, d, z0 + 0.32, z1 - 0.35, *T, 'flr')
    fr.box(u - w / 2 - 0.08, u + w / 2 + 0.08, -0.1, d + 0.08, z0, z0 + 0.32, *T, 'ftlr')
    fr.box(u - w / 2 - 0.05, u + w / 2 + 0.05, -0.1, d + 0.05, z1 - 0.35, z1 - 0.2, *T, 'ftblr')
    fr.box(u - w / 2 - 0.12, u + w / 2 + 0.12, -0.1, d + 0.12, z1 - 0.2, z1, *T, 'ftblr')
    if order in ('ionic', 'comp'):
        fr.box(u - w / 2 - 0.1, u - w / 2 + 0.08, -0.1, d + 0.1, z1 - 0.42, z1 - 0.22, *T, 'flr')
        fr.box(u + w / 2 - 0.08, u + w / 2 + 0.1, -0.1, d + 0.1, z1 - 0.42, z1 - 0.22, *T, 'flr')


def rust_pier(fr, u, w, z0, z1, d, W):
    """Рустованный простенок: камни с тёмными швами."""
    zs = np.arange(z0, z1 - 0.2, 0.55)
    fr.box(u - w / 2, u + w / 2, -0.1, d - 0.06, z0, z1, W[0], W[1] * 0.55, 'flr')
    fr.box(u - w / 2 + 0.02, u + w / 2 - 0.02, -0.1, np.full(len(zs), d), zs + 0.05, np.minimum(zs + 0.55, z1), *W, 'ftblr')


def entab(fr, u0, u1, z, h, prj, T, rs=()):
    """Антаблемент: архитрав, фриз, карниз; rs — раскреповки [(u0, u1, вынос)]."""
    parts = [(u0, u1, 0.0)] + list(rs)
    for a, b, e in parts:
        fr.box(a, b, -0.1, e + prj * 0.35, z, z + h * 0.3, *T, 'ftblr')
        fr.box(a, b, -0.1, e + prj * 0.25, z + h * 0.3, z + h * 0.62, *T, 'ftlr')
        fr.box(a - 0.05, b + 0.05, -0.1, e + prj * 0.6, z + h * 0.62, z + h * 0.78, *T, 'ftblr')
        fr.box(a - 0.1, b + 0.1, -0.1, e + prj, z + h * 0.78, z + h, *T, 'ftblr')


def modillions(fr, u0, u1, z, prj, T, step=0.6):
    ub = np.arange(u0 + 0.3, u1 - 0.1, step)
    fr.box(ub - 0.09, ub + 0.09, 0.15, prj * 0.85, z - 0.24, z, *T, 'fblr')
    ud = np.arange(u0 + 0.1, u1 - 0.05, 0.22)                                         # зубчики
    fr.box(ud - 0.06, ud + 0.06, 0.05, 0.2, z - 0.42, z - 0.28, *T, 'fblr')


def pediment(fr, uc, w, zb, h, y1, kind, T, y0=-0.1):
    """Сандрик / фронтон: tri — треугольный, seg — лучковый, hood — карниз на кронштейнах."""
    fr.box(uc - w / 2, uc + w / 2, y0, y1, zb, zb + 0.16, *T, 'ftblr')
    zb += 0.16
    if kind == 'hood':
        fr.box(uc - w / 2 + 0.05, uc - w / 2 + 0.22, y0, y1 * 0.9, zb - 0.75, zb - 0.16, *T, 'flrb')
        fr.box(uc + w / 2 - 0.22, uc + w / 2 - 0.05, y0, y1 * 0.9, zb - 0.75, zb - 0.16, *T, 'flrb')
        fr.box(uc - w / 2 - 0.06, uc + w / 2 + 0.06, y0, y1 + 0.06, zb, zb + 0.12, *T, 'ftblr')
        return
    if kind == 'tri':
        us = np.array([uc - w / 2, uc, uc + w / 2])
        zs = np.array([zb, zb + h, zb])
    else:
        th = np.linspace(math.pi * 0.85, math.pi * 0.15, 9)
        R = (w / 2) / math.sin(math.pi * 0.35) if False else (w / 2) / math.cos(math.pi * 0.15)
        us = uc + R * np.cos(th)
        zs = zb + (R * np.sin(th) - R * math.sin(math.pi * 0.15)) * h / (R - R * math.sin(math.pi * 0.15))
        us[0], us[-1], zs[0], zs[-1] = uc - w / 2, uc + w / 2, zb, zb
    fn(fr, np.column_stack([us, np.full(len(us), y1), zs]), (0, 1, 0), *T)
    for i in range(len(us) - 1):
        du, dz = us[i + 1] - us[i], zs[i + 1] - zs[i]
        q = [(us[i], y0, zs[i]), (us[i + 1], y0, zs[i + 1]), (us[i + 1], y1 + 0.05, zs[i + 1]), (us[i], y1 + 0.05, zs[i])]
        fq(fr, [q], (-dz, 0, du), *T)
        q2 = [(us[i], y1, zs[i] - 0.0), (us[i + 1], y1, zs[i + 1]), (us[i + 1], y1 + 0.05, zs[i + 1]), (us[i], y1 + 0.05, zs[i])]


def balcony(fr, u0, u1, z, h, d, T):
    """Балкон с балюстрадой: плита, точёные балясины, поручень, тумбы."""
    fr.box(u0, u1, -0.1, d, z - 0.18, z, *T, 'ftblr')
    fr.box(u0 + 0.05, u1 - 0.05, d - 0.3, d - 0.08, z, z + 0.12, *T, 'ftlr')
    fr.box(u0, u1, d - 0.34, d - 0.04, z + h - 0.12, z + h, *T, 'ftblr')
    ub = np.arange(u0 + 0.3, u1 - 0.2, 0.26)
    fr.box(ub - 0.065, ub + 0.065, d - 0.25, d - 0.13, z + 0.12, z + h * 0.45, *T, 'flr')
    fr.box(ub - 0.04, ub + 0.04, d - 0.23, d - 0.15, z + h * 0.45, z + h - 0.12, *T, 'flr')
    for q in (u0 + 0.2, u1 - 0.2):
        fr.box(q - 0.2, q + 0.2, -0.1, d - 0.02, z, z + h + 0.08, *T, 'ftlr')


def balustrade(fr, u0, u1, z, h, d0, T):
    """Балюстрада на парапете (по кромке d0 от стены)."""
    fr.box(u0, u1, d0 - 0.4, d0, z, z + 0.16, *T, 'ftlr')
    fr.box(u0, u1, d0 - 0.42, d0 + 0.02, z + h - 0.14, z + h, *T, 'ftblr')
    ub = np.arange(u0 + 0.25, u1 - 0.1, 0.28)
    fr.box(ub - 0.07, ub + 0.07, d0 - 0.28, d0 - 0.12, z + 0.16, z + h * 0.5, *T, 'fklr')
    fr.box(ub - 0.045, ub + 0.045, d0 - 0.25, d0 - 0.15, z + h * 0.5, z + h - 0.14, *T, 'fklr')
    up = np.linspace(u0 + 0.25, u1 - 0.25, max(2, int((u1 - u0) / 3.5) + 1))
    fr.box(up - 0.25, up + 0.25, d0 - 0.48, d0 + 0.06, z, z + h + 0.1, *T, 'fklrt')


# ---------------------------------------------------------------- фасадная стена (ярусы)
def facade(m, fr, L, W, T, sash, rich, doors=(), storeys=ST):
    """Стена длиной L: окна ярусов, ордер (rich — парные колонны, иначе пилястры), антаблементы с раскреповкой,
    сандрики, балконы (на rich), главный карниз с модульонами. doors — номера осей с дверями на цоколе."""
    nb = max(1, int(round(L / BW)))
    bw = L / nb
    ub = np.arange(nb + 1) * bw
    uc = (np.arange(nb) + 0.5) * bw
    for k, s in enumerate(storeys):
        LM.band(fr, L, s['z0'], s['z1'], nb, W, T, m['glass'], s['kind'], s['ww'], s['wh'], s['sill'], 0.0, 0.0, sash, rust=s.get('rust', False))
        zt = s['z0'] + s['sill'] + s['wh']
        ze = s['z1'] - s['eh']
        rs = []
        if s['order'] == 'pier':
            for q in ub:
                q = min(max(q, 0.55), L - 0.55)
                rust_pier(fr, q, 1.0 if rich else 0.8, s['z0'], ze, 0.34, W)
                rs.append((q - 0.6, q + 0.6, 0.3))
            fr.box(0.0, L, -0.1, 0.42, 0.0, 0.7, *T, 'ftlr')                        # цокольный выступ
            fr.box(0.0, L, -0.1, 0.36, 0.7, 0.85, *T, 'ftblr')
        elif rich:
            for i, q in enumerate(ub):
                ps = [q - 0.42, q + 0.42]
                if i == 0:
                    ps = [0.45]
                if i == nb:
                    ps = [L - 0.45]
                for p in ps:
                    column(fr, p, 0.2, s['z0'], ze, 0.27, s['order'], T)
                    fr.box(p - 0.36, p + 0.36, -0.1, 0.05, s['z0'], ze, *T, 'flr')  # пилястра-задник
                a, b = min(ps) - 0.42, max(ps) + 0.42
                rs.append((a, b, 0.42))
        else:
            for q in ub:
                q = min(max(q, 0.35), L - 0.35)
                pilaster(fr, q, 0.55, s['z0'], ze, 0.16, s['order'], T)
                rs.append((q - 0.38, q + 0.38, 0.16))
        if k < 3:
            entab(fr, 0.0, L, ze, s['eh'], 0.5, T, rs)
        # сандрики над окнами
        if s['ped'] == 'tri':
            for i, c in enumerate(uc):
                kind = ('tri' if i % 2 == 0 else 'seg') if rich else 'tri'
                pediment(fr, c, s['ww'] + 0.5, zt + 0.3, 0.5, 0.3, kind, T)
        elif s['ped'] == 'hood':
            for c in uc:
                pediment(fr, c, s['ww'] + 0.4, zt + 0.3, 0.0, 0.32, 'hood', T)
        # балконы перед окнами второго яруса на павильонах
        if rich and k == 1:
            for c in uc:
                balcony(fr, c - s['ww'] / 2 - 0.35, c + s['ww'] / 2 + 0.35, s['z0'] + s['sill'] - 0.02, 0.85, 0.55, T)
        if k == 0:
            for i in doors:
                c = uc[i]
                fr.box(c - 0.95, c + 0.95, -0.02, 0.02, 0.85, s['z0'] + s['sill'] + 0.05, m['paint'], V(0.16, 0.11, 0.07), 'f')
                fr.box(c - 0.03, c + 0.03, 0.02, 0.04, 0.85, s['z0'] + s['sill'], m['paint'], V(0.08, 0.06, 0.04), 'f')
    # главный антаблемент и карниз с модульонами
    s = storeys[-1]
    rs = []
    for i, q in enumerate(ub):
        q = min(max(q, 0.45), L - 0.45)
        rs.append((q - (0.85 if rich else 0.4), q + (0.85 if rich else 0.4), 0.42 if rich else 0.16))
    ze = s['z1'] - s['eh']
    fr.box(0.0, L, -0.1, 0.22, ze, ze + 0.35, *T, 'ftblr')
    fr.box(0.0, L, -0.1, 0.14, ze + 0.35, ZT, *T, 'ftlr')
    for a, b, e in rs:
        fr.box(a, b, -0.1, e + 0.22, ze, ZT, *T, 'ftblr')
    fr.box(-0.1, L + 0.1, -0.1, 0.4, ZT, ZT + 0.45, *T, 'ftblr')
    modillions(fr, 0.0, L, ZT + 0.45, 1.2, T)
    fr.box(-0.2, L + 0.2, -0.1, 1.2, ZT + 0.45, ZT + 0.75, *T, 'ftblr')
    fr.box(-0.25, L + 0.25, -0.1, 1.3, ZT + 0.75, ZC, *T, 'ftblr')
    return nb, uc


# ---------------------------------------------------------------- кровли
def prof_ring(ring, pr, z0):
    """Кольца по профилю [(вынос внутрь, высота)]."""
    return [(inset(ring, d) if d else np.asarray(ring, dtype=np.float64), z0 + h) for d, h in pr]


def roof_stack(M, rings, mat, col):
    for (r0, z0), (r1, z1) in zip(rings, rings[1:]):
        LM.frustum(M, r0, z0, r1, z1, mat, col)


def ins_at(pr, h):
    hs = [p[1] for p in pr]
    ds = [p[0] for p in pr]
    return float(np.interp(h, hs, ds))


def dormer(m, fr, uc, z0, pr, hb, hd, wd, kind, SL, T):
    """Люкарна на скате: hb — высота низа над началом ската, pr — профиль ската."""
    yf = -ins_at(pr, hb) + 0.25
    yb = -ins_at(pr, hb + hd + 0.6) - 0.5
    za, zb = z0 + hb, z0 + hb + hd
    fr.box(uc - wd / 2, uc + wd / 2, yb, yf, za, zb, *T, 'ftlr')
    fr.box(uc - wd / 2 - 0.12, uc - wd / 2 + 0.12, yb, yf + 0.1, za, zb, *T, 'flr')   # боковые пилястры
    fr.box(uc + wd / 2 - 0.12, uc + wd / 2 + 0.12, yb, yf + 0.1, za, zb, *T, 'flr')
    if kind == 'oval':
        th = np.linspace(0, 2 * math.pi, 21)[:-1]
        rx, rz, zc = wd * 0.28, hd * 0.32, za + hd * 0.5
        fn(fr, np.column_stack([uc + rx * np.cos(th), np.full(20, yf + 0.01), zc + rz * np.sin(th)]), (0, 1, 0), m['glass'], V(0.5, 0.5, 0.5))
        th2 = np.linspace(0, 2 * math.pi, 21)
        i_ = np.column_stack([uc + rx * np.cos(th2), np.full(21, yf + 0.06), zc + rz * np.sin(th2)])
        o_ = np.column_stack([uc + (rx + 0.16) * np.cos(th2), np.full(21, yf + 0.06), zc + (rz + 0.16) * np.sin(th2)])
        fq(fr, np.stack([i_[:-1], i_[1:], o_[1:], o_[:-1]], 1), (0, 1, 0), *T)
    else:
        fr.box(uc - wd * 0.32, uc + wd * 0.32, yf, yf + 0.01, za + 0.25, zb - 0.15, m['glass'], V(0.5, 0.5, 0.5), 'f')
        fr.box(uc - 0.03, uc + 0.03, yf + 0.01, yf + 0.03, za + 0.25, zb - 0.15, m['paint'], V(0.15, 0.15, 0.14), 'f')
        fr.box(uc - wd * 0.32, uc + wd * 0.32, yf + 0.01, yf + 0.03, za + hd * 0.55, za + hd * 0.55 + 0.05, m['paint'], V(0.15, 0.15, 0.14), 'f')
    pediment(fr, uc, wd + 0.35, zb, wd * 0.32, yf + 0.12, 'tri' if kind != 'seg' else 'seg', T, y0=yb)
    # кровля люкарны за фронтоном
    fr.box(uc - wd / 2 - 0.15, uc + wd / 2 + 0.15, yb, yf - 0.1, zb + 0.16, zb + 0.3, *SL, 't')


def crest(fr, L, z, h=0.75):
    """Чугунная решётка по коньку."""
    ub = np.arange(0.1, L, 0.28)
    fr.box(ub - 0.018, ub + 0.018, -0.03, 0.0, z, z + h, fr_iron(), None, 'fklr')
    fr.box(0.0, L, -0.035, 0.0, z + h * 0.55, z + h * 0.6, fr_iron(), None, 'fktb')
    fr.box(0.0, L, -0.035, 0.0, z + h - 0.05, z + h, fr_iron(), None, 'fktb')
    up = np.arange(0.6, L - 0.3, 1.4)
    fr.box(up - 0.05, up + 0.05, -0.05, 0.02, z, z + h + 0.3, fr_iron(), None, 'fklr')
    for q in up:
        x, y = fr.W(q, -0.015, 0)[:2]
        prism(fr.M, x, y, 0.09, z + h + 0.3, z + h + 0.5, 6, fr_iron(), None, r1=0.0)


_M = {}


def fr_iron():
    return _M['iron']


def chimney(M, m, x, y, ang, z0, z1):
    u = np.array((math.cos(ang), math.sin(ang)))
    c = np.array((x, y))
    f = Fr(M, c - u * 0.75 + np.array((u[1], -u[0])) * 0.4, u)
    BR = (m['brick'][1], V(0.72, 0.62, 0.56))
    f.box(0.0, 1.5, -0.8, 0.0, z0, z1, *BR, 'fktblr')
    f.box(-0.12, 1.62, -0.92, 0.12, z1 - 0.6, z1 - 0.45, *T_[0], 'ftblr')
    f.box(-0.08, 1.58, -0.88, 0.08, z1, z1 + 0.18, *T_[0], 'ftblr')
    for q in (0.4, 1.1):
        xx, yy = f.W(q, -0.4, 0)[:2]
        prism(M, xx, yy, 0.16, z1 + 0.18, z1 + 0.7, 8, m['tin'], V(0.3, 0.26, 0.22))


T_ = [None]


def dome(m, M, Q, z0, pr, SL, T, nl=1, oval_low=True, rib=True):
    """Квадратный купол по контуру Q: ярусы профиля, рёбра на углах, люкарны на гранях, решётка по верху.
    Возвращает (верхнее кольцо, высоту)."""
    rings = prof_ring(Q, pr, z0)
    roof_stack(M, rings, *SL)
    top, zt = rings[-1]
    LM.roof_cap(M, m, top, zt, SL[0], SL[1])
    if rib:
        for k in range(len(Q)):
            pts = [np.array((r[k][0], r[k][1], z)) for r, z in rings]
            tube(M, pts, 0.14, 6, m['tin'], V(0.32, 0.33, 0.32))
    for j, o, u, L in LM.edges(Q):
        fr = Fr(M, o, u)
        n_ = nl if L > 9 else 1
        H = pr[-1][1]
        for i in range(n_):
            uc = (i + 0.5) * L / n_
            dormer(m, fr, uc, z0, pr, H * 0.08, min(2.6, H * 0.24), 1.7, 'oval' if oval_low else 'rect', SL, T)
            if H > 9:                                                              # второй ряд — малые овалы
                dormer(m, fr, uc, z0, pr, H * 0.5, 1.4, 1.0, 'oval', SL, T)
    for j, o, u, L in LM.edges(top):
        crest(Fr(M, o, u), L, zt)
    return top, zt


def lantern(m, M, c, z, R, H, SL, T, flag=8.0):
    """Фонарь купола: барабан с арочками и колонками, шлем, шпиль-флагшток."""
    cx, cy = c
    prism(M, cx, cy, R * 1.25, z, z + 0.35, 16, *T)
    prism(M, cx, cy, R, z + 0.35, z + H * 0.6, 8, m['glass'], V(0.4, 0.4, 0.4), cap=False)
    for k in range(8):
        a = (k + 0.5) * math.pi / 4
        prism(M, cx + R * 1.08 * math.cos(a), cy + R * 1.08 * math.sin(a), 0.11, z + 0.35, z + H * 0.6, 8, *T)
    prism(M, cx, cy, R * 1.25, z + H * 0.6, z + H * 0.6 + 0.3, 16, *T)
    LM.lathe(M, cx, cy, [(R * 1.1, z + H * 0.6 + 0.3), (R * 0.95, z + H * 0.75), (R * 0.6, z + H * 0.9), (0.15, z + H)], 12, *SL)
    prism(M, cx, cy, 0.18, z + H, z + H + 0.6, 8, m['gilt'], V(0.9, 0.75, 0.45))
    if flag:
        prism(M, cx, cy, 0.07, z + H + 0.6, z + H + 0.6 + flag, 6, m['paint'], V(0.85, 0.83, 0.78), r1=0.04)
        prism(M, cx, cy, 0.14, z + H + 0.6 + flag, z + H + 0.85 + flag, 8, m['gilt'], V(0.9, 0.75, 0.45))


def flag(M, m, x, y, z, h, ang):
    """Флагшток с полотнищем."""
    prism(M, x, y, 0.08, z, z + h, 6, m['paint'], V(0.85, 0.83, 0.78), r1=0.05)
    prism(M, x, y, 0.13, z + h, z + h + 0.25, 8, m['gilt'], V(0.9, 0.75, 0.45))
    u = np.array((math.cos(ang), math.sin(ang)))
    f = Fr(M, np.array((x, y)) + u * 0.06, u)
    for i in range(7):                                                              # 13 полос упрощённо — 7
        c = V(0.62, 0.12, 0.12) if i % 2 == 0 else V(0.9, 0.88, 0.84)
        f.box(0.0, 3.6, -0.01, 0.01, z + h - 0.3 - (i + 1) * 0.3, z + h - 0.3 - i * 0.3, m['paint'], c, 'fk')
    f.box(0.0, 1.5, -0.012, 0.012, z + h - 0.3 - 1.2, z + h - 0.3, m['paint'], V(0.12, 0.16, 0.38), 'fk')


# ---------------------------------------------------------------- скульптура (обобщённые фигуры)
def figure(M, x, y, z, h, ang, T, seated=False, arm=0.0):
    u = np.array((math.cos(ang), math.sin(ang)))
    n = np.array((u[1], -u[0]))
    p = np.array((x, y))
    if seated:
        f = Fr(M, p - u * 0.3 * h - n * 0.2 * h, u)
        f.box(0.0, 0.6 * h, 0.0, 0.42 * h, z, z + 0.28 * h, *T, 'ftblr')             # сиденье
        f.box(0.08 * h, 0.52 * h, 0.2 * h, 0.62 * h, z + 0.28 * h, z + 0.36 * h, *T, 'ftblr')  # колени
        f.box(0.06 * h, 0.54 * h, 0.5 * h, 0.66 * h, z, z + 0.36 * h, *T, 'ftlr')      # голени в драпировке
        LM.lathe(M, x, y, [(0.2 * h, z + 0.28 * h), (0.17 * h, z + 0.5 * h), (0.13 * h, z + 0.64 * h), (0.06 * h, z + 0.7 * h)], 10, *T)
        hz = z + 0.7 * h
    else:
        LM.lathe(M, x, y, [(0.17 * h, z), (0.14 * h, z + 0.3 * h), (0.11 * h, z + 0.55 * h), (0.13 * h, z + 0.72 * h),
                           (0.1 * h, z + 0.8 * h), (0.05 * h, z + 0.84 * h)], 10, *T)
        hz = z + 0.84 * h
    LM.lathe(M, x, y, [(0.03 * h, hz), (0.065 * h, hz + 0.03 * h), (0.07 * h, hz + 0.08 * h), (0.05 * h, hz + 0.13 * h), (0.01 * h, hz + 0.15 * h)], 8, *T)
    s = hz - 0.08 * h
    a = np.array((x, y, s)) + np.append(u * 0.13 * h, 0)
    b = a + np.array((u[0] * 0.08 * h + n[0] * 0.15 * h, u[1] * 0.08 * h + n[1] * 0.15 * h, (arm - 0.25) * h))
    tube(M, [a, b], 0.035 * h, 6, *T)
    a2 = np.array((x, y, s)) - np.append(u * 0.13 * h, 0)
    b2 = a2 + np.array((-u[0] * 0.05 * h + n[0] * 0.12 * h, -u[1] * 0.05 * h + n[1] * 0.12 * h, -0.25 * h))
    tube(M, [a2, b2], 0.035 * h, 6, *T)


def group(M, m, c, ang, z, T, w=4.0):
    """Скульптурная группа на постаменте: стоящая фигура и две сидящие по сторонам."""
    u = np.array((math.cos(ang), math.sin(ang)))
    f = Fr(M, c - u * w / 2 + np.array((u[1], -u[0])) * 1.0, u)
    f.box(0.0, w, -2.0, 0.0, z, z + 0.9, *T, 'ftblr')
    f.box(-0.1, w + 0.1, -2.1, 0.1, z + 0.75, z + 0.95, *T, 'ftblr')
    zz = z + 0.95
    figure(M, *c, zz, 2.9, ang, T, arm=0.9)
    for s in (-1, 1):
        q = c + u * s * w * 0.32 + np.array((u[1], -u[0])) * 0.1
        figure(M, *q, zz, 2.4, ang, T, seated=True, arm=0.3)


def lamp(M, m, x, y, z):
    """Чугунный фонарь у входа."""
    prism(M, x, y, 0.22, z, z + 0.5, 8, m['iron'], None)
    prism(M, x, y, 0.08, z + 0.5, z + 3.4, 8, m['iron'], None, r1=0.06)
    prism(M, x, y, 0.16, z + 3.4, z + 3.5, 8, m['iron'], None)
    prism(M, x, y, 0.22, z + 3.5, z + 4.1, 4, m['paint'], V(0.95, 0.85, 0.55), r1=0.28, rot=math.pi / 4)
    prism(M, x, y, 0.3, z + 4.1, z + 4.35, 4, m['iron'], None, r1=0.05, rot=math.pi / 4)


def steps(fr, u0, u1, zt, n, T, m, lamps=True):
    """Лестница входа: n ступеней до высоты zt, щёки с фонарями."""
    rise, run = zt / n, 0.38
    k = np.arange(n)
    fr.box(u0, u1, -0.1, (n - k) * run, k * rise, (k + 1) * rise, m['granite'], V(0.82, 0.82, 0.8), 'ftlr')
    for q in (u0 - 0.6, u1):
        fr.box(q, q + 0.6, -0.1, n * run + 0.2, 0.0, zt + 0.5, *T, 'ftlr')
        if lamps:
            x, y = fr.W(q + 0.3, n * run - 0.1, 0)[:2]
            lamp(fr.M, m, x, y, zt + 0.5)


# ---------------------------------------------------------------- павильоны
def pavilion(m, M, r, Q, W, T, sash, SL, za, pr, nl=1, top=None, door_edges=(), flagstaff=0.0, dins=-0.2):
    """Павильон по контуру Q: фасады ярусов на внешних сторонах, аттик, купол."""
    Q = LM.ccw(Q)
    for j, o, u, L in LM.edges(Q):
        fr = Fr(M, o, u, uo=j * 5.1)
        mid = o + u * L / 2 - fr.n * 0.3
        ext = not inside(r, mid[0], mid[1])
        if ext:
            nb, uc = facade(m, fr, L, W, T, sash, True, doors=door_edges if False else ())
            if j in [d[0] for d in door_edges]:
                pass
        else:
            fr.box(0.0, L, -0.1, 0.0, ZC - 0.1, ZC, *W, 'f')
        # аттик
        fr.box(-0.2, L + 0.2, -0.1, 0.35, ZC, ZC + 0.4, *T, 'ftblr')
        LM.band(fr, L, ZC + 0.4, za - 0.9, max(1, int(round(L / 3.6))), W, T, m['glass'], 'arch', 1.2, max(0.8, za - ZC - 3.3), 0.5,
                0.55, 0.0, sash)
        entab(fr, -0.1, L + 0.1, za - 0.9, 0.9, 0.7, T)
    Qx = inset(Q, dins)
    if dins > 0:                                                               # терраса вокруг купола с балюстрадой
        LM.roof_cap(M, m, Q, za, m['tin'], V(0.4, 0.4, 0.39))
        for j, o, u, L in LM.edges(Q):
            balustrade(Fr(M, o, u), 0.3, L - 0.3, za, 0.95, -0.1, T)
    return dome(m, M, Qx, za, pr, SL, T, nl=nl)


def build(M, m, park):
    _M['iron'] = m['iron']
    pk = LM.ccw(park)
    a = np.array((0.787, 0.617))
    tip = pk[np.argmin(pk @ a)]
    r = LM.clip(pk, tip + a * 104.0, a)
    r = LM.clip(r, tip + a * 18.0, -a)
    r = LM.ccw(inset(LM.ccw(r), 6.0))
    keep = []
    for i in range(len(r)):                                            # убрать вершины почти на прямой
        e0, e1 = r[i] - r[i - 1], r[(i + 1) % len(r)] - r[i]
        cr = abs(e0[0] * e1[1] - e0[1] * e1[0]) / max(1e-6, np.hypot(*e0) * np.hypot(*e1))
        if cr > 0.2 and np.hypot(*e0) > 1.5:
            keep.append(i)
    r = r[keep]
    n = len(r)
    W, T = (m['granite'], V(0.90, 0.90, 0.87)), (m['granite'], V(0.98, 0.98, 0.95))
    T_[0] = T
    sash = (m['paint'], V(0.12, 0.12, 0.11))
    SL = (m['slate'], V(0.56, 0.58, 0.63))
    E = list(LM.edges(r))
    # торцы: южный — ближайший к вершине вдоль a, северный — дальний
    mids = [float(((o + u * L / 2) @ a)) for j, o, u, L in E]
    js = int(np.argmin(mids))
    jn = int(np.argmax(mids))
    longs = [e[0] for e in E if e[0] not in (js, jn)]

    spans = {e[0]: [] for e in E}                                       # занятые павильонами участки рёбер
    pavs = []
    # угловые павильоны (параллелограммы по сторонам)
    for v in range(n):
        jp = (v - 1) % n
        Lp, Lv = E[jp][3], E[v][3]
        w = 10.0 if (jp == js or v == js) else 13.0
        up, un = E[jp][2], E[v][2]
        P = r[v]
        A, B = P - up * w, P + un * w
        Q = np.array([A, P, B, A + B - P])
        Q = inset(Q, -0.8)
        spans[jp].append((Lp - w - 0.8, Lp))
        spans[v].append((0.0, w + 0.8))
        pavs.append(('corner', Q, v))
    # центральные павильоны-ризалиты
    cen = []
    for j, o, u, L in E:
        nrm = np.array((u[1], -u[0]))
        if j == js:
            w, d, p = 18.0, 16.0, 1.5
        elif j == jn:
            w, d, p = 22.0, 10.0, 1.0
        else:
            w, d, p = 24.0, 10.0, 1.2
        s = (L - w) / 2
        Q = np.array([o + u * s + nrm * p, o + u * (s + w) + nrm * p, o + u * (s + w) - nrm * d, o + u * s - nrm * d])
        spans[j].append((s - 0.2, s + w + 0.2))
        cen.append((j, Q, o, u, L, s, w, p))

    # ---- основной объём: фасады рядовых стен
    for j, o, u, L in E:
        fr = Fr(M, o, u, uo=j * 3.7)
        facade(m, fr, L, W, T, sash, False)
    # ---- мансарда основного объёма
    prm = [(0.25, 0.0), (0.55, 2.4), (1.15, 4.6), (1.7, 5.6), (3.6, 6.2)]
    rings = prof_ring(r, prm, ZC)
    roof_stack(M, rings, *SL)
    top, ztop = rings[-1]
    hip = inset(top, 9.0)                                                      # пологая жестяная кровля с фонарями
    LM.frustum(M, top, ztop, hip, ztop + 2.2, m['tin'], V(0.36, 0.36, 0.35))
    LM.roof_cap(M, m, hip, ztop + 2.2, m['tin'], V(0.33, 0.33, 0.32))
    for j, o, u, L in LM.edges(hip):                                          # верхний свет — застеклённые фонари
        f2 = Fr(M, o, u)
        for q in np.arange(4.0, L - 4.0, 7.0):
            f2.box(q - 2.2, q + 2.2, -5.0, -1.0, ztop + 2.2, ztop + 2.6, m['paint'], V(0.3, 0.3, 0.3), 'ftblr')
            fq(f2, [[(q - 2.2, -1.0, ztop + 2.6), (q + 2.2, -1.0, ztop + 2.6), (q + 2.2, -3.0, ztop + 3.5), (q - 2.2, -3.0, ztop + 3.5)]], (0, 1, 1), m['skyglass'], None)
            fq(f2, [[(q - 2.2, -5.0, ztop + 2.6), (q + 2.2, -5.0, ztop + 2.6), (q + 2.2, -3.0, ztop + 3.5), (q - 2.2, -3.0, ztop + 3.5)]], (0, -1, 1), m['skyglass'], None)
    for j, o, u, L in E:
        fr = Fr(M, o, u)
        nb = max(1, int(round(L / BW)))
        uc = (np.arange(nb) + 0.5) * L / nb
        for i, c in enumerate(uc):
            if any(a0 - 1.2 < c < a1 + 1.2 for a0, a1 in spans[j]):
                continue
            if i % 2 == 0:
                dormer(m, fr, c, ZC, prm, 0.35, 2.5, 1.6, 'rect' if i % 4 == 0 else 'seg', SL, T)
            else:
                dormer(m, fr, c, ZC, prm, 1.2, 1.3, 1.0, 'oval', SL, T)
    for j, o, u, L in LM.edges(top):
        crest(Fr(M, o, u), L, ztop)
    # дымовые трубы по верхней площадке
    for j, o, u, L in LM.edges(inset(top, 1.2)):
        for q in np.arange(6.0, L - 4.0, 9.0):
            p = o + u * q
            chimney(M, m, p[0], p[1], math.atan2(u[1], u[0]), ztop - 0.5, ztop + 2.8)

    # ---- угловые павильоны
    prc = [(0.0, 0.0), (0.25, 1.6), (0.7, 3.4), (1.4, 5.2), (2.4, 6.8), (3.4, 7.8)]
    for kind, Q, v in pavs:
        tp, zt2 = pavilion(m, M, r, Q, W, T, sash, SL, ZC + 2.6, prc, nl=2)
        c = tp.mean(axis=0)
        if v in (E[jn][0], (E[jn][0] + 1) % n):                     # северные — с флагштоками
            flag(M, m, c[0], c[1], zt2, 9.0, 0.3)
        else:
            lantern(m, M, c, zt2, 0.9, 3.2, SL, T, flag=0.0)

    # ---- центральные павильоны
    for j, Q, o, u, L, s, w, p in cen:
        nrm = np.array((u[1], -u[0]))
        if j == js:
            za = ZC + 5.5
            prd = [(0.0, 0.0), (0.3, 2.4), (0.9, 4.8), (1.9, 7.2), (3.3, 9.6), (4.9, 11.6), (6.2, 12.6)]
        elif j == jn:
            za = ZC + 3.0
            prd = [(0.0, 0.0), (0.3, 1.8), (0.9, 3.8), (1.9, 5.8), (3.2, 7.4), (4.4, 8.2)]
        else:
            za = ZC + 3.0
            prd = [(0.0, 0.0), (0.3, 1.8), (0.9, 3.6), (1.8, 5.4), (3.0, 6.9), (4.0, 7.6)]
        tp, zt2 = pavilion(m, M, r, Q, W, T, sash, SL, za, prd, nl=2, dins=2.6 if j == js else -0.2)
        c = tp.mean(axis=0)
        fr = Fr(M, o + u * s + nrm * p, u)                                    # фасад ризалита
        nb = max(1, int(round(w / BW)))
        bw = w / nb
        uc = (np.arange(nb) + 0.5) * bw
        mid = nb // 2
        di = [mid] if nb % 2 else [mid - 1, mid]
        if j == js:
            di = [mid - 1, mid, mid + 1] if nb % 2 else [mid - 1, mid]
        for i in di:                                                           # двери и лестницы
            ce = uc[i]
            st0 = ST[0]
            zd = st0['z0'] + st0['sill'] + st0['wh']
            fr.box(ce - 1.0, ce + 1.0, -0.33, -0.31, 1.2, zd, m['paint'], V(0.2, 0.13, 0.08), 'f')     # двустворчатая дверь
            fr.box(ce - 0.03, ce + 0.03, -0.31, -0.29, 1.2, zd, m['paint'], V(0.08, 0.05, 0.03), 'f')
            fr.box(ce - 0.85, ce + 0.85, -0.31, -0.29, np.array([1.6, 3.0]), np.array([2.6, 4.2]), m['paint'], V(0.13, 0.08, 0.05), 'f')
            fr.box(ce - 1.0, ce + 1.0, -0.31, -0.28, zd - 0.12, zd, m['paint'], V(0.1, 0.07, 0.04), 'f')
        steps(fr, uc[di[0]] - 1.4, uc[di[-1]] + 1.4, 1.2, 6, T, m)
        # фронтон над ризалитом (на длинных и северном), часы и группы — на южном
        ft = shift(fr, 0.0)
        if j == js:
            LM.clock(Fr(M, o + u * s + nrm * (p + 0.4), u), w / 2, ZC + 2.8, 1.3, y=0.1)
            for ss in (-1, 1):                                                 # группы у основания купола
                q = o + u * (s + w / 2 + ss * (w / 2 - 2.4)) + nrm * (p - 1.3)
                group(M, m, q, math.atan2(u[1], u[0]), za, T, w=3.6)
            q = o + u * (s + w / 2) + nrm * (p - 1.3)
            group(M, m, q, math.atan2(u[1], u[0]), za, T, w=5.0)
            lantern(m, M, c, zt2, 1.6, 5.0, SL, T, flag=9.0)
        else:
            pediment(ft, w / 2, w * 0.55, ZC, 2.2, 1.0, 'tri', T, y0=-1.0)
            balustrade(ft, 0.6, w * 0.2, ZC, 1.0, 0.9, T)
            balustrade(ft, w * 0.8, w - 0.6, ZC, 1.0, 0.9, T)
            lantern(m, M, c, zt2, 1.0, 3.4, SL, T, flag=7.0 if j == jn else 0.0)
    print('[lm_post_office] edges', [(e[0], round(e[3], 1)) for e in E], 'south', js, 'north', jn)
