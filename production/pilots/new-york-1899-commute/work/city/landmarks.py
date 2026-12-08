"""Вехи квартала Park Row 1899 года — подробные модели: City Hall, суд (Tweed Courthouse), почтамт (City Hall Post Office),
The World (Pulitzer) Building, Tribune Building. Места — work/city/sites.py и настоящие контуры из данных города.
Облик — по общеизвестным фотографиям эпохи (этажность, материалы, купола, башни); обмеров нет, детали ПРИБЛИЗИТЕЛЬНЫ."""
import importlib, math, os
import numpy as np
from dkit import Mesh, Fr, prism, inset, inside, flat
import dhouse as DH
import sites as S

V = DH.V


def area(r):
    r = np.asarray(r)
    return 0.5 * float(np.sum(r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1]))


def ccw(r):
    r = np.asarray(r, dtype=np.float64)
    return r if area(r) > 0 else r[::-1].copy()


def clip(r, p, n):
    """Часть многоугольника, где (q − p)·n <= 0."""
    p, n = np.asarray(p, dtype=np.float64), np.asarray(n, dtype=np.float64)
    out = []
    for i in range(len(r)):
        a, b = np.asarray(r[i], dtype=np.float64), np.asarray(r[(i + 1) % len(r)], dtype=np.float64)
        da, db = (a - p) @ n, (b - p) @ n
        if da <= 0:
            out.append(a)
        if (da < 0) != (db < 0) and da != db:
            out.append(a + (b - a) * (da / (da - db)))
    return np.array(out)


def lathe(M, cx, cy, prof, n, mat, col=None, rot=0.0):
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
        prism(M, cx, cy, r0, z0, z1, n, mat, col, r1=r1, cap=False, rot=rot)


def frustum(M, r0, z0, r1, z1, mat, col=None):
    r0, r1 = np.asarray(r0, dtype=np.float64), np.asarray(r1, dtype=np.float64)
    n = len(r0)
    b0, b1 = np.roll(r0, -1, 0), np.roll(r1, -1, 0)
    z = lambda p, h: np.column_stack([p, np.full(n, h)])
    L = np.hypot(*(b0 - r0).T)
    cu = np.cumsum(L) - L
    hs = math.hypot(z1 - z0, float(np.hypot(*(r1 - r0).T).mean()))
    c = lambda a, b: np.column_stack([a, np.full(n, b)])
    M.quads(np.stack([z(r0, z0), z(b0, z0), z(b1, z1), z(r1, z1)], 1), np.stack([c(cu, 0), c(cu + L, 0), c(cu + L, hs), c(cu, hs)], 1), mat, col)


def edges(r):
    r = np.asarray(r, dtype=np.float64)
    for j in range(len(r)):
        e = r[(j + 1) % len(r)] - r[j]
        L = float(np.hypot(*e))
        if L > 0.05:
            yield j, r[j], e / L, L


def square(c, u, w, d):
    """Прямоугольник w × d с центром c, сторона w вдоль u (против часовой)."""
    c, u = np.asarray(c, dtype=np.float64), np.asarray(u, dtype=np.float64)
    v = np.array((-u[1], u[0]))
    return np.array([c - u * w / 2 - v * d / 2, c + u * w / 2 - v * d / 2, c + u * w / 2 + v * d / 2, c - u * w / 2 + v * d / 2])


def band(fr, L, z0, z1, nb, W, T, G, kind='rect', ww=1.3, wh=2.2, sill=0.9, pil=0.0, ent=0.0, sash=None, d=0.3, rust=False):
    """Ярус фасада: nb осей окон (прямых или арочных), пилястры, антаблемент с зубчиками, руст."""
    M = fr.M
    bw = L / nb
    uc = (np.arange(nb) + 0.5) * bw
    ww = min(ww, bw - 0.5)
    a, b = uc - ww / 2, uc + ww / 2
    zs, zt, r = z0 + sill, z0 + sill + wh, ww / 2
    top = zt + (r if kind == 'arch' else 0.0)
    p0, p1 = np.concatenate([[0.0], b]), np.concatenate([a, [L]])
    fr.box(p0, p1, -0.4, 0.0, z0, z1, *W, 'f')
    fr.box(a, b, -0.4, 0.0, z0, zs, *W, 'f')
    fr.box(a, b, -0.4, 0.0, top, z1, *W, 'f')
    W2 = (W[0], W[1] * 0.8)
    fr.box(a - 0.3, a, -d, 0.0, zs, zt, *W2, 'r')
    fr.box(b, b + 0.3, -d, 0.0, zs, zt, *W2, 'l')
    fr.box(a, b, -d, 0.0, zs - 0.3, zs, *T, 't')
    fr.box(a, b, -d - 0.06, -d - 0.04, zs, top, G, V(0.5, 0.5, 0.5), 'f')
    rb = np.random.default_rng(int(abs(fr.uo * 977.0 + z0 * 131.0 + L * 17.0)) % 2147483647)            # шторы: у каждого окна своя
    hs_ = np.where(rb.random(nb) < 0.72, rb.uniform(0.15, 0.8, nb), 0.0) * wh
    sc = np.array(DH.SHADE)[rb.integers(len(DH.SHADE), size=nb)] * rb.uniform(0.7, 1.0, (nb, 1))
    ok = hs_ > 0.05
    if ok.any():
        fr.box(a[ok] + 0.06, b[ok] - 0.06, -d - 0.035, -d - 0.03, zt - hs_[ok], zt, fr_mats.get('paint', G), sc[ok], 'f')
    if sash is not None:
        y0, y1 = -d - 0.04, -d
        fr.box(a, a + 0.08, y0, y1, zs, zt, *sash, 'f')
        fr.box(b - 0.08, b, y0, y1, zs, zt, *sash, 'f')
        fr.box(a, b, y0, y1, zs, zs + 0.1, *sash, 'f')
        fr.box(a, b, y0, y1, zt - 0.05, zt + 0.05, *sash, 'f')
        fr.box(a, b, y0, y1, zs + wh * 0.5 - 0.03, zs + wh * 0.5 + 0.03, *sash, 'f')
        if ww > 1.6:
            fr.box(uc - 0.035, uc + 0.035, y0, y1, zs, top, *sash, 'f')
    if kind == 'arch':
        th = np.linspace(math.pi, math.pi / 2, 7)
        for i in range(nb):
            xl, zl = uc[i] + r * np.cos(th), zt + r * np.sin(th)
            xr, zr = 2 * uc[i] - xl[::-1], zl[::-1]
            pl = np.column_stack([np.concatenate([[a[i]], xl]), np.concatenate([[top], zl])])
            pr = np.column_stack([np.concatenate([xr, [b[i]]]), np.concatenate([zr, [top]])])
            for pp in (pl, pr):
                M.ngon(fr.W(pp[:, 0], 0.0, pp[:, 1]), np.column_stack([pp[:, 0] + fr.uo, pp[:, 1]]), *W)
            xs, zz = np.concatenate([xl, xr[1:]]), np.concatenate([zl, zr[1:]])
            k = len(xs) - 1
            q = lambda x, y, z_: np.column_stack([x, np.full(len(x), y), z_])
            fr.quad(np.stack([q(xs[:-1], 0.0, zz[:-1]), q(xs[1:], 0.0, zz[1:]), q(xs[1:], -d, zz[1:]), q(xs[:-1], -d, zz[:-1])], 1), *W2)
            f = (r + 0.22) / r
            xo, zo = uc[i] + (xs - uc[i]) * f, zt + (zz - zt) * f
            fr.quad(np.stack([q(xs[:-1], 0.06, zz[:-1]), q(xs[1:], 0.06, zz[1:]), q(xo[1:], 0.06, zo[1:]), q(xo[:-1], 0.06, zo[:-1])], 1), *T)
            fr.quad(np.stack([q(xo[:-1], 0.0, zo[:-1]), q(xo[1:], 0.0, zo[1:]), q(xo[1:], 0.06, zo[1:]), q(xo[:-1], 0.06, zo[:-1])], 1), *T)
        fr.box(uc - 0.14, uc + 0.14, -0.4, 0.13, top - 0.06, top + 0.42, *T, 'ftblr')
        for q0 in (a - 0.28, b - 0.02):
            fr.box(q0, q0 + 0.3, -0.4, 0.1, zt - 0.14, zt + 0.06, *T, 'ftblr')
    else:
        fr.box(a, b, -d, 0.0, zt, zt + 0.3, *W2, 'b')
        fr.box(a - 0.16, b + 0.16, -0.4, 0.06, zt, zt + 0.3, *T, 'ftblr')
    fr.box(a - 0.12, b + 0.12, -0.4, 0.10, zs - 0.14, zs, *T, 'ftblr')
    if rust:
        zg = np.arange(z0 + 0.45, z1 - 0.15, 0.5)
        U0, ZG = [q.ravel() for q in np.meshgrid(p0, zg)]
        U1 = np.meshgrid(p1, zg)[0].ravel()
        fr.box(U0, U1, 0.0, 0.004, ZG, ZG + 0.05, W[0], W[1] * 0.4, 'f')
    if pil:
        ub = np.clip(np.arange(nb + 1) * bw, pil / 2, L - pil / 2)
        zc = z1 - (0.9 if ent else 0.0)
        fr.box(ub - pil / 2, ub + pil / 2, -0.4, 0.14, z0, zc, *T, 'flr')
        fr.box(ub - pil / 2 - 0.06, ub + pil / 2 + 0.06, -0.4, 0.2, z0, z0 + 0.35, *T, 'ftlr')
        fr.box(ub - pil / 2 - 0.07, ub + pil / 2 + 0.07, -0.4, 0.21, zc - 0.3, zc, *T, 'ftblr')
    if ent:
        fr.box(0.0, L, -0.4, 0.08, z1 - 0.9, z1 - 0.42, *T, 'fb')
        kd = max(2, int(L / 0.45))
        ud = (np.arange(kd) + 0.5) * L / kd
        fr.box(ud - 0.09, ud + 0.09, -0.4, 0.08 + ent * 0.45, z1 - 0.56, z1 - 0.42, *T, 'fblr')
        fr.box(-0.1, L + 0.1, -0.4, ent, z1 - 0.42, z1 - 0.25, *T, 'ftblr')
        fr.box(-0.14, L + 0.14, -0.4, ent + 0.12, z1 - 0.25, z1 - 0.12, *T, 'ftblr')
        fr.box(0.0, L, -0.4, 0.06, z1 - 0.12, z1, *T, 'ft')


def balustrade(fr, L, z, T, h=1.0):
    fr.box(0.0, L, -0.36, 0.04, z, z + 0.15, *T, 'fktlr')
    fr.box(0.0, L, -0.33, 0.01, z + h - 0.14, z + h, *T, 'fktblr')
    ub = np.arange(0.25, L - 0.1, 0.3)
    fr.box(ub - 0.06, ub + 0.06, -0.22, -0.10, z + 0.15, z + h - 0.14, *T, 'fklr')
    up = np.linspace(0.0, L, max(2, int(L / 3.4) + 1))
    fr.box(up - 0.26, up + 0.26, -0.42, 0.1, z, z + h + 0.12, *T, 'fklrt')


def monument(M, m, ring, floors, W, T, bw=3.3, sash=None, minL=3.2, bal=0.0):
    """Стены по контуру: ярусы floors = [dict(z0, z1, kind, ww, wh, sill, pil, ent, rust, W, bw)]."""
    ztop = floors[-1]['z1']
    for j, o, u, L in edges(ring):
        fr = Fr(M, o, u, uo=j * 3.7)
        if L < minL:
            fr.box(0.0, L, -0.4, 0.0, floors[0]['z0'], ztop, *W, 'f')
            continue
        for f in floors:
            nb = max(1, int(round(L / f.get('bw', bw))))
            band(fr, L, f['z0'], f['z1'], nb, f.get('W', W), f.get('T', T), m['glass'], f.get('kind', 'rect'), f.get('ww', 1.3),
                 f.get('wh', 2.2), f.get('sill', 0.9), f.get('pil', 0.0), f.get('ent', 0.0), sash, rust=f.get('rust', False))
        if bal:
            balustrade(fr, L, ztop, T, bal)
    return ztop


def roof_cap(M, m, ring, z, mat=None, col=None):
    ring = np.asarray(ring)
    M.ngon(np.column_stack([ring, np.full(len(ring), z)]), ring, mat or m['tar'], col)


def mansard(M, m, ring, z0, h, ins, bw=3.3, col=None, dorm=True, crest=True):
    ring = np.asarray(ring, dtype=np.float64)
    r1 = inset(ring, ins)
    sc = V(0.8, 0.8, 0.85) if col is None else col
    frustum(M, ring, z0, r1, z0 + h, m['slate'], sc)
    roof_cap(M, m, r1, z0 + h)
    for j, o, u, L in edges(ring):
        fr = Fr(M, o, u)
        fr.box(-0.1, L + 0.1, -0.5, 0.12, z0 - 0.02, z0 + 0.12, m['tin'], V(0.3, 0.3, 0.3), 'ftlr')
        if dorm and L > 4.0:
            nd = max(1, int(round(L / bw)))
            uc = (np.arange(nd) + 0.5) * L / nd
            hd = min(h * 0.62, 2.6)
            yb = -ins * (0.35 + hd) / h
            fr.box(uc - 0.62, uc + 0.62, yb, -0.12, z0 + 0.35, z0 + 0.35 + hd, m['paint'], V(0.30, 0.30, 0.31), 'ftlr')
            fr.box(uc - 0.42, uc + 0.42, -0.12, -0.11, z0 + 0.6, z0 + 0.2 + hd, m['glass'], V(0.5, 0.5, 0.5), 'f')
            fr.box(uc - 0.75, uc + 0.75, yb, -0.02, z0 + 0.35 + hd, z0 + 0.5 + hd, m['paint'], V(0.25, 0.25, 0.26), 'ftblr')
    if crest:
        for j, o, u, L in edges(r1):
            fr = Fr(M, o, u)
            fr.box(0.0, L, -0.03, 0.0, z0 + h + 0.45, z0 + h + 0.5, m['iron'], None, 'fktb')
            ub = np.arange(0.1, L, 0.35)
            fr.box(ub - 0.015, ub + 0.015, -0.03, 0.0, z0 + h, z0 + h + 0.62, m['iron'], None, 'fk')
    return r1


def clock(fr, uc, zc, rad, y=0.08):
    M = fr.M
    th = np.linspace(0, 2 * math.pi, 25)[:-1]
    M.ngon(fr.W(uc + rad * np.cos(th), y, zc + rad * np.sin(th)), np.column_stack([np.cos(th), np.sin(th)]), fr_mats['paint'], V(0.85, 0.83, 0.74))
    th2 = np.linspace(0, 2 * math.pi, 25)
    q = lambda rr, yy: np.column_stack([uc + rr * np.cos(th2), np.full(25, yy), zc + rr * np.sin(th2)])
    i, o = q(rad, y + 0.02), q(rad + 0.25, y + 0.02)
    fr.quad(np.stack([i[:-1], i[1:], o[1:], o[:-1]], 1), fr_mats['paint'], V(0.06, 0.05, 0.04))
    fr.box(uc - 0.05, uc + 0.05, y + 0.02, y + 0.04, zc, zc + rad * 0.8, fr_mats['iron'], None, 'f')
    fr.box(uc, uc + rad * 0.55, y + 0.02, y + 0.04, zc - 0.05, zc + 0.05, fr_mats['iron'], None, 'f')


fr_mats = {}


# ---------------------------------------------------------------- City Hall, 1812
def city_hall(M, m, civ):
    r = ccw(civ['r'])
    W, T = (m['lime'], V(1.0, 0.98, 0.92)), (m['lime'], V(1.0, 1.0, 0.96))
    BW = (m['brown'], V(0.9, 0.85, 0.8))
    sash = (m['paint'], V(0.75, 0.73, 0.66))
    floors = [dict(z0=0.0, z1=2.4, kind='rect', ww=1.1, wh=1.0, sill=0.8, rust=True, W=BW),
              dict(z0=2.4, z1=8.6, kind='arch', ww=1.55, wh=2.9, sill=1.0, pil=0.5, ent=0.35),
              dict(z0=8.6, z1=14.8, kind='arch', ww=1.55, wh=2.7, sill=1.0, pil=0.5, ent=0.6)]
    zt = monument(M, m, r, floors, W, T, bw=3.1, sash=sash, bal=1.0)
    roof_cap(M, m, inset(r, 0.5), zt, m['tin'], V(0.33, 0.36, 0.35))
    c = r.mean(axis=0)
    u = np.array((0.834, -0.552))
    nf = np.array((u[1], -u[0]))
    # аттик над серединой и купол
    att = square(c + nf * 1.0, u, 20.0, 14.0)
    monument(M, m, att, [dict(z0=zt, z1=zt + 4.2, kind='rect', ww=1.3, wh=1.8, sill=1.0, pil=0.45, ent=0.45)], W, T, bw=3.3, sash=sash, bal=0.9)
    roof_cap(M, m, att, zt + 4.2, m['tin'], V(0.33, 0.36, 0.35))
    z = zt + 4.2
    cx, cy = c + nf * 1.0
    pod = square((cx, cy), u, 8.4, 8.4)
    monument(M, m, pod, [dict(z0=z, z1=z + 3.4, kind='rect', ww=1.2, wh=1.4, sill=0.9, ent=0.4)], W, T, bw=4.2, sash=sash)
    roof_cap(M, m, pod, z + 3.4, m['tin'], V(0.33, 0.36, 0.35))
    z += 3.4
    rot = math.atan2(u[1], u[0]) + math.pi / 8
    prism(M, cx, cy, 3.5, z, z + 5.6, 8, *W, rot=rot)
    for k in range(8):
        a = rot + (k + 0.5) * math.pi / 4
        prism(M, cx + 3.75 * math.cos(a), cy + 3.75 * math.sin(a), 0.26, z, z + 4.9, 10, *T)
        a0, a1 = rot + k * math.pi / 4, rot + (k + 1) * math.pi / 4
        p0 = np.array((cx + 3.52 * math.cos(a0), cy + 3.52 * math.sin(a0)))
        p1 = np.array((cx + 3.52 * math.cos(a1), cy + 3.52 * math.sin(a1)))
        e = p1 - p0
        L = float(np.hypot(*e))
        fr = Fr(M, p0, e / L)
        if k % 2 == 0:
            clock(fr, L / 2, z + 3.4, 0.95, y=0.03)
        else:
            fr.box(L / 2 - 0.5, L / 2 + 0.5, 0.0, 0.03, z + 1.4, z + 4.2, m['glass'], V(0.4, 0.4, 0.4), 'f')
    prism(M, cx, cy, 4.3, z + 4.9, z + 5.6, 16, *T, rot=rot)
    z += 5.6
    prism(M, cx, cy, 2.9, z, z + 3.6, 8, *W, rot=rot)
    prism(M, cx, cy, 3.3, z + 3.6, z + 4.0, 16, *T, rot=rot)
    z += 4.0
    lathe(M, cx, cy, [(3.0, z), (2.9, z + 0.9), (2.5, z + 1.9), (1.8, z + 2.7), (0.9, z + 3.2), (0.35, z + 3.4)], 16,
          m['tin'], V(0.55, 0.57, 0.55), rot=rot)
    prism(M, cx, cy, 0.45, z + 3.4, z + 4.0, 8, *T)
    prism(M, cx, cy, 0.32, z + 4.0, z + 6.4, 8, m['tin'], V(0.75, 0.74, 0.7), r1=0.16)
    # портик с колоннами и лестницей
    pr = (r - c) @ nf
    al = (r - c) @ u
    pc = float(pr[np.abs(al) < 9.0].max())
    fp = Fr(M, c + nf * pc - u * 11.0, u)
    fp.box(0.0, 22.0, 0.0, 4.6, 2.0, 2.4, *T, 'ftlr')
    cu_ = np.linspace(1.0, 21.0, 8)
    for q in cu_:
        w = fp.W(q, 4.0, 0.0)
        prism(M, w[0], w[1], 0.36, 2.4, 7.6, 14, *T, r1=0.31)
        prism(M, w[0], w[1], 0.5, 7.6, 7.9, 4, *T, rot=math.atan2(u[1], u[0]) + math.pi / 4)
    fp.box(-0.3, 22.3, 0.0, 4.7, 7.9, 8.6, *T, 'ftblr')
    fb = Fr(M, c + nf * (pc + 4.7) - u * 11.0, u)
    balustrade(fb, 22.0, 8.6, T, 0.9)
    st = np.arange(8)
    fp.box(2.0 - st * 0.25, 20.0 + st * 0.25, 4.6 + st * 0.34, 4.6 + (st + 1) * 0.34, 0.0, 2.4 - (st + 1) * 0.28, m['stone'], V(0.8, 0.8, 0.76), 'ftlr')


# ---------------------------------------------------------------- суд (Tweed Courthouse), 1881
def tweed(M, m, civ):
    r = ccw(civ['r'])
    W, T = (m['lime'], V(0.80, 0.80, 0.78)), (m['lime'], V(0.88, 0.88, 0.85))
    sash = (m['paint'], V(0.2, 0.2, 0.18))
    floors = [dict(z0=0.0, z1=4.4, kind='rect', ww=1.2, wh=2.0, sill=1.2, rust=True),
              dict(z0=4.4, z1=10.6, kind='arch', ww=1.5, wh=3.0, sill=1.0, pil=0.55, ent=0.4),
              dict(z0=10.6, z1=16.6, kind='arch', ww=1.5, wh=2.8, sill=1.0, pil=0.55, ent=0.4),
              dict(z0=16.6, z1=21.4, kind='rect', ww=1.3, wh=2.2, sill=0.9, pil=0.55, ent=0.8)]
    zt = monument(M, m, r, floors, W, T, bw=3.2, sash=sash, minL=4.0)
    r1 = inset(r, 1.2)
    if area(r1) > 0.5 * area(r):
        frustum(M, r, zt, r1, zt + 1.4, m['tin'], V(0.3, 0.3, 0.3))
        roof_cap(M, m, r1, zt + 1.4, m['tin'], V(0.3, 0.3, 0.3))
    else:
        roof_cap(M, m, r, zt)
    c = r.mean(axis=0)
    prism(M, c[0], c[1], 7.0, zt + 1.0, zt + 4.0, 8, m['skyglass'], None, cap=False)
    prism(M, c[0], c[1], 7.4, zt + 4.0, zt + 7.5, 8, m['skyglass'], None, r1=0.3, cap=False)


# ---------------------------------------------------------------- почтамт (City Hall Post Office), 1880–1939
def post_office(M, m, park):
    pk = ccw(park)
    a = np.array((0.787, 0.617))
    tip = pk[np.argmin(pk @ a)]
    r = clip(pk, tip + a * 104.0, a)
    r = clip(r, tip + a * 18.0, -a)
    r = ccw(inset(ccw(r), 6.0))
    keep = []
    for i in range(len(r)):                                            # убрать вершины почти на прямой
        e0, e1 = r[i] - r[i - 1], r[(i + 1) % len(r)] - r[i]
        cr = abs(e0[0] * e1[1] - e0[1] * e1[0]) / max(1e-6, np.hypot(*e0) * np.hypot(*e1))
        if cr > 0.2 and np.hypot(*e0) > 1.5:
            keep.append(i)
    r = r[keep]
    W, T = (m['granite'], V(0.93, 0.93, 0.90)), (m['granite'], V(1.0, 1.0, 0.97))
    sash = (m['paint'], V(0.12, 0.12, 0.11))
    floors = [dict(z0=0.0, z1=6.6, kind='arch', ww=2.0, wh=3.4, sill=1.2, rust=True, pil=0.7, ent=0.4),
              dict(z0=6.6, z1=11.9, kind='arch', ww=1.6, wh=2.5, sill=0.9, pil=0.6, ent=0.35),
              dict(z0=11.9, z1=17.2, kind='arch', ww=1.6, wh=2.5, sill=0.9, pil=0.6, ent=0.35),
              dict(z0=17.2, z1=22.0, kind='rect', ww=1.5, wh=2.4, sill=0.9, pil=0.6, ent=0.85)]
    zt = monument(M, m, r, floors, W, T, bw=3.6, sash=sash)
    mansard(M, m, r, zt, 6.2, 2.8, bw=3.6)
    n = len(r)
    el = [float(np.hypot(*(r[(i + 1) % n] - r[i])) ) for i in range(n)]
    cen = r.mean(axis=0)

    def pavilion(c, u, w, zcap, hcap, top=None):
        sq = square(c, u, w, w)
        fl = [dict(f) for f in floors] + [dict(z0=zt, z1=zcap, kind='arch', ww=1.5, wh=max(1.5, zcap - zt - 3.2), sill=0.9, pil=0.6, ent=0.7)]
        monument(M, m, sq, fl, W, T, bw=w / 3.0, sash=sash)
        sc = V(0.78, 0.78, 0.84)
        r1, r2, r3 = inset(sq, w * 0.10), inset(sq, w * 0.24), inset(sq, w * 0.36)
        frustum(M, sq, zcap, r1, zcap + hcap * 0.45, m['slate'], sc)
        frustum(M, r1, zcap + hcap * 0.45, r2, zcap + hcap * 0.8, m['slate'], sc)
        frustum(M, r2, zcap + hcap * 0.8, r3, zcap + hcap, m['slate'], sc)
        roof_cap(M, m, r3, zcap + hcap, m['tin'], V(0.3, 0.3, 0.3))
        for j, o, uu, L in edges(r3):
            f2 = Fr(M, o, uu)
            ub = np.arange(0.1, L, 0.3)
            f2.box(ub - 0.015, ub + 0.015, -0.03, 0.0, zcap + hcap, zcap + hcap + 0.7, m['iron'], None, 'fk')
            f2.box(0.0, L, -0.03, 0.0, zcap + hcap + 0.5, zcap + hcap + 0.55, m['iron'], None, 'fktb')
        for j, o, uu, L in edges(sq):                                   # круглые окна в шатре
            f2 = Fr(M, o, uu)
            f2.box(L / 2 - 0.9, L / 2 + 0.9, -w * 0.07, -w * 0.07 + 0.3, zcap + hcap * 0.12, zcap + hcap * 0.12 + 2.0, m['paint'], V(0.3, 0.3, 0.31), 'ftlr')
            f2.box(L / 2 - 0.6, L / 2 + 0.6, -w * 0.07 + 0.3, -w * 0.07 + 0.31, zcap + hcap * 0.12 + 0.3, zcap + hcap * 0.12 + 1.7, m['glass'], V(0.5, 0.5, 0.5), 'f')
        if top:
            cc = sq.mean(axis=0)
            prism(M, cc[0], cc[1], w * 0.11, zcap + hcap, zcap + hcap + top * 0.5, 8, m['paint'], V(0.3, 0.3, 0.31))
            lathe(M, cc[0], cc[1], [(w * 0.13, zcap + hcap + top * 0.5), (w * 0.10, zcap + hcap + top * 0.75), (0.1, zcap + hcap + top)], 8,
                  m['slate'], sc)
            prism(M, cc[0], cc[1], 0.07, zcap + hcap + top, zcap + hcap + top + 7.0, 6, m['paint'], V(0.6, 0.58, 0.5), r1=0.04)

    for i in range(n):
        e0, e1 = r[i] - r[i - 1], r[(i + 1) % n] - r[i]
        l0, l1 = float(np.hypot(*e0)), float(np.hypot(*e1))
        if l0 < 11 or l1 < 11:
            continue
        u = e1 / l1
        to_c = cen - r[i]
        to_c /= np.hypot(*to_c)
        pavilion(r[i] + to_c * 5.0, u, 13.0, zt + 5.0, 8.5)
    # главный купол над южным фасадом (к вершине треугольника)
    j = int(np.argmin([((r[i] + r[(i + 1) % n]) / 2) @ a for i in range(n)]))
    mid = (r[j] + r[(j + 1) % n]) / 2
    u = (r[(j + 1) % n] - r[j]) / el[j]
    pavilion(mid + a * 7.5, u, min(19.0, el[j] + 1.5), zt + 8.0, 15.0, top=8.0)


# ---------------------------------------------------------------- The World (Pulitzer) Building, 1890–1955
def world(M, m, ring):
    r = ccw(ring)
    RS = (m['brown'], V(0.85, 0.62, 0.55))
    BF = (m['buff'], V(0.98, 0.92, 0.84))
    TB = (m['ashlar'], V(1.0, 0.90, 0.74))
    sash = (m['paint'], V(0.10, 0.08, 0.06))
    fl = [dict(z0=0.0, z1=13.4, kind='arch', ww=3.4, wh=8.0, sill=1.2, pil=1.0, ent=0.55, bw=5.6, W=RS, T=RS, rust=True)]
    z = 13.4
    for k in range(7):
        fl.append(dict(z0=z, z1=z + 4.0, kind='rect', ww=1.5, wh=2.4, sill=0.9, pil=0.5 if k % 2 == 0 else 0.0, ent=0.18 if k in (1, 6) else 0.0, bw=2.8, W=BF, T=TB))
        z += 4.0
    fl.append(dict(z0=z, z1=z + 8.6, kind='arch', ww=1.7, wh=5.4, sill=1.0, pil=0.6, ent=0.5, bw=2.8, W=BF, T=TB))
    z += 8.6
    fl.append(dict(z0=z, z1=z + 6.2, kind='rect', ww=1.5, wh=2.6, sill=0.9, pil=0.6, ent=1.1, bw=2.8, W=BF, T=TB))
    z += 6.2
    monument(M, m, r, fl, BF, TB, sash=sash, bal=1.0)
    roof_cap(M, m, inset(r, 0.5), z)
    r2 = inset(r, 3.2)
    monument(M, m, r2, [dict(z0=z, z1=z + 5.0, kind='rect', ww=1.4, wh=2.2, sill=1.0, pil=0.5, ent=0.5, bw=2.9)], BF, TB, sash=sash, bal=0.9)
    roof_cap(M, m, r2, z + 5.0)
    z += 5.0
    c = r.mean(axis=0)
    GL = V(1.0, 0.86, 0.55)
    R = 8.6
    prism(M, c[0], c[1], R + 0.6, z, z + 3.0, 24, *TB)
    z += 3.0
    prism(M, c[0], c[1], R, z, z + 9.0, 24, *BF, cap=False)
    for k in range(24):
        a0, a1 = k * math.pi / 12, (k + 1) * math.pi / 12
        w = (c[0] + (R + 0.45) * math.cos(a0), c[1] + (R + 0.45) * math.sin(a0))
        prism(M, w[0], w[1], 0.33, z, z + 8.2, 10, *TB)
        if k % 2 == 0:
            p0 = np.array((c[0] + R * math.cos(a0), c[1] + R * math.sin(a0)))
            p1 = np.array((c[0] + R * math.cos(a1), c[1] + R * math.sin(a1)))
            e = p1 - p0
            L = float(np.hypot(*e))
            f2 = Fr(M, p0, e / L)
            f2.box(0.45, L - 0.45, 0.0, 0.04, z + 1.2, z + 4.0, m['glass'], V(0.4, 0.4, 0.4), 'f')
            f2.box(0.45, L - 0.45, 0.0, 0.04, z + 5.0, z + 7.6, m['glass'], V(0.4, 0.4, 0.4), 'f')
    prism(M, c[0], c[1], R + 1.0, z + 8.2, z + 9.4, 24, *TB)
    z += 9.4
    t = np.radians(np.linspace(0, 79, 9))
    prof = [(float((R + 0.3) * math.cos(q)), float(z + 11.5 * math.sin(q))) for q in t]
    lathe(M, c[0], c[1], prof, 24, m['gilt'], GL)
    for k in range(12):                                                    # люкарны и рёбра
        a0 = k * math.pi / 6
        for q0, q1 in zip(prof, prof[1:]):
            p0 = (c[0] + (q0[0] + 0.05) * math.cos(a0), c[1] + (q0[0] + 0.05) * math.sin(a0))
            p1 = (c[0] + (q1[0] + 0.05) * math.cos(a0), c[1] + (q1[0] + 0.05) * math.sin(a0))
            e = np.array((-math.sin(a0), math.cos(a0)))
            P = [(p0[0] - e[0] * 0.14, p0[1] - e[1] * 0.14, q0[1]), (p0[0] + e[0] * 0.14, p0[1] + e[1] * 0.14, q0[1]),
                 (p1[0] + e[0] * 0.14, p1[1] + e[1] * 0.14, q1[1] + 0.02), (p1[0] - e[0] * 0.14, p1[1] - e[1] * 0.14, q1[1] + 0.02)]
            M.quads([P], [[(0, 0), (0.3, 0), (0.3, 1), (0, 1)]], m['gilt'], GL * 0.8)
    zl = prof[-1][1]
    prism(M, c[0], c[1], 1.9, zl, zl + 4.6, 12, m['gilt'], GL * 0.9)
    for k in range(12):
        a0 = k * math.pi / 6
        prism(M, c[0] + 2.0 * math.cos(a0), c[1] + 2.0 * math.sin(a0), 0.14, zl, zl + 4.2, 8, m['gilt'], GL)
    prism(M, c[0], c[1], 2.3, zl + 4.2, zl + 4.6, 12, m['gilt'], GL)
    lathe(M, c[0], c[1], [(2.0, zl + 4.6), (1.6, zl + 5.6), (0.8, zl + 6.4), (0.15, zl + 6.8)], 12, m['gilt'], GL)
    prism(M, c[0], c[1], 0.09, zl + 6.8, zl + 10.0, 6, m['gilt'], GL, r1=0.04)


# ---------------------------------------------------------------- Tribune Building, 1875–1966
def tribune(M, m, ring):
    r = ccw(ring)
    BR = (m['brick'][0], V(0.95, 0.80, 0.78))
    GR = (m['granite'], V(0.95, 0.95, 0.92))
    sash = (m['paint'], V(0.07, 0.07, 0.06))
    fl = [dict(z0=0.0, z1=5.6, kind='arch', ww=2.0, wh=2.9, sill=1.0, rust=True, pil=0.7, ent=0.35, W=GR, T=GR, bw=3.5)]
    z = 5.6
    for k in range(8):
        fl.append(dict(z0=z, z1=z + 3.75, kind='arch' if k in (3, 7) else 'rect', ww=1.25, wh=1.75 if k in (3, 7) else 2.2, sill=0.85,
                       ent=0.16 if k < 7 else 0.85, bw=2.5, W=BR, T=GR))
        z += 3.75
    monument(M, m, r, fl, BR, GR, sash=sash)
    mansard(M, m, r, z, 7.2, 2.6, bw=2.5)
    # башня с часами на фасаде к Printing House Square (ребро 3 прямоугольника: от угла Frankfort к углу Spruce)
    p3, p0 = r[3], r[0]
    e = p0 - p3
    L = float(np.hypot(*e))
    u = e / L
    nrm = np.array((u[1], -u[0]))
    tc = p3 + u * (L / 2) + nrm * (1.2 - 4.2)
    sq = square(tc, u, 8.4, 8.4)
    ft = [dict(f) for f in fl]
    for f in ft:
        f['bw'] = 4.2
    zz = z
    for k in range(3):
        ft.append(dict(z0=zz, z1=zz + 5.0, kind='arch', ww=1.5, wh=2.6, sill=1.0, pil=0.6, ent=0.3, bw=4.2, W=BR, T=GR))
        zz += 5.0
    ft.append(dict(z0=zz, z1=zz + 7.4, kind='rect', ww=0.6, wh=0.6, sill=0.3, pil=0.7, ent=0.9, bw=8.4, W=BR, T=GR))
    monument(M, m, sq, ft, BR, GR, sash=sash)
    for j, o, uu, LL in edges(sq):
        clock(Fr(M, o, uu), LL / 2, zz + 3.6, 2.3, y=0.1)
    zz += 7.4
    r1 = inset(sq, 1.0)
    frustum(M, sq, zz, r1, zz + 2.0, m['slate'], V(0.75, 0.75, 0.8))
    r2 = inset(sq, 4.05)
    frustum(M, r1, zz + 2.0, r2, zz + 17.0, m['slate'], V(0.75, 0.75, 0.8))
    c = sq.mean(axis=0)
    prism(M, c[0], c[1], 0.22, zz + 17.0, zz + 19.0, 8, m['tin'], V(0.3, 0.3, 0.3), r1=0.1)
    prism(M, c[0], c[1], 0.06, zz + 19.0, zz + 23.0, 6, m['paint'], V(0.6, 0.58, 0.5), r1=0.03)


# ---------------------------------------------------------------- высотки 1890-х: цоколь, ствол с лопатками, аркада, карниз
def tower(X, hs, rs):
    """Конторский дом 1880–1890-х по настоящему пятну и высоте; облик фасада — ИЛЛЮСТРАТИВНО (трёхчастная схема эпохи)."""
    M, m = X.M, X.m
    r = ccw(np.asarray(hs['r'], dtype=np.float64))
    H = float(hs['h'])
    c = r.mean(axis=0)
    prb = H > 105.0                                                        # Park Row Building: два купола над фасадом
    if prb:
        H -= 17.0
    pal = [((m['ashlar'], V(0.92, 0.90, 0.85)), (m['ashlar'], V(1.0, 0.98, 0.93))),
           ((m['buff'], V(0.95, 0.90, 0.82)), (m['ashlar'], V(1.0, 0.92, 0.78))),
           ((m['brick'][0], V(0.95, 0.85, 0.80)), (m['ashlar'], V(0.95, 0.90, 0.80))),
           ((m['ashlar'], V(0.80, 0.80, 0.82)), (m['ashlar'], V(0.95, 0.95, 0.96))),
           ((m['buff'], V(0.80, 0.70, 0.62)), (m['ashlar'], V(0.95, 0.88, 0.78)))]
    W, T = pal[0] if prb else pal[int(rs.integers(len(pal)))]
    BASE = (m['granite'], V(0.84, 0.84, 0.84))
    sash = (m['paint'], V(0.12, 0.11, 0.10))
    zb, zt = (9.6, 9.0) if H > 44 else (5.6, 7.6)
    nfl = max(3, int(round((H - zb - zt) / 3.8)))
    fh = (H - zb - zt) / nfl
    fl = [dict(z0=0.0, z1=zb, kind='arch', ww=2.6, wh=zb * 0.64, sill=0.9, pil=0.8, ent=0.55, bw=4.6, rust=True, W=BASE, T=BASE)]
    z = zb
    grp = int(rs.integers(3, 6))
    for k in range(nfl):
        fl.append(dict(z0=z, z1=z + fh, kind='rect', ww=1.25, wh=fh * 0.6, sill=0.85, pil=0.45,
                       ent=0.3 if (k % grp == grp - 1 and k < nfl - 1) else 0.0, bw=2.3))
        z += fh
    fl.append(dict(z0=z, z1=z + zt * 0.6, kind='arch', ww=1.3, wh=zt * 0.6 - 2.0, sill=0.8, pil=0.5, ent=0.35, bw=2.3))
    z += zt * 0.6
    fl.append(dict(z0=z, z1=H, kind='rect', ww=1.2, wh=(H - z) * 0.48, sill=0.7, pil=0.5, ent=1.3, bw=2.3))
    monument(M, m, r, fl, W, T, sash=sash)
    try:
        DH.roof_flat(X, hs, r, H, DH.style(hs, rs, m), rs, nfl + 3)
    except Exception as e:
        roof_cap(M, m, r, H)
        if not tower.warned:
            print('[landmarks] tower roof fallback:', repr(e))
            tower.warned = True
    if prb:
        CU = (m['tin'], V(0.42, 0.30, 0.22))
        best, bd = None, -9.0
        for j, o, u, L in edges(r):
            d = float(np.array((u[1], -u[0])) @ np.array((-0.54, 0.84))) + L / 200.0
            if L > 12.0 and d > bd:
                best, bd = (o, u, L), d
        o, u, L = best
        nin = np.array((-u[1], u[0]))
        for f in (0.2, 0.8):
            q = o + u * (L * f) + nin * 5.0
            prism(M, q[0], q[1], 4.6, H, H + 1.0, 12, *T)
            prism(M, q[0], q[1], 3.9, H + 1.0, H + 8.6, 12, *W, cap=False)
            for k in range(12):
                a = k * math.pi / 6
                prism(M, q[0] + 4.25 * math.cos(a), q[1] + 4.25 * math.sin(a), 0.26, H + 1.0, H + 8.0, 8, *T)
                p0 = q + 3.92 * np.array((math.cos(a + 0.12), math.sin(a + 0.12)))
                p1 = q + 3.92 * np.array((math.cos(a + 0.40), math.sin(a + 0.40)))
                e = p1 - p0
                Le = float(np.hypot(*e))
                Fr(M, p0, e / Le).box(0.0, Le, 0.0, 0.04, H + 2.2, H + 6.8, m['glass'], V(0.4, 0.4, 0.4), 'f')
            prism(M, q[0], q[1], 4.8, H + 8.0, H + 9.0, 12, *T)
            t = np.radians(np.linspace(0, 82, 8))
            prof = [(float(4.3 * math.cos(a)), float(H + 9.0 + 5.2 * math.sin(a))) for a in t]
            lathe(M, q[0], q[1], prof, 16, *CU)
            zl = prof[-1][1]
            prism(M, q[0], q[1], 0.9, zl, zl + 2.4, 8, *CU)
            lathe(M, q[0], q[1], [(1.1, zl + 2.4), (0.6, zl + 3.2), (0.08, zl + 3.6), (0.03, zl + 5.6)], 8, *CU)


tower.warned = False


def chapel(X, hs, rs):
    """St. Paul's Chapel (1766, шпиль 1794): зал с двумя ярусами арочных окон, башня и шпиль на западном конце."""
    M, m = X.M, X.m
    r = ccw(np.asarray(hs['r'], dtype=np.float64))
    H = float(hs['h'])
    ST = (m['brown'], V(0.78, 0.72, 0.66))
    TR = (m['brown'], V(0.92, 0.86, 0.78))
    fl = [dict(z0=0.0, z1=6.8, kind='arch', ww=1.6, wh=3.4, sill=1.8, pil=0.5, ent=0.3, bw=4.3),
          dict(z0=6.8, z1=13.6, kind='arch', ww=1.6, wh=4.0, sill=1.2, pil=0.5, ent=0.8, bw=4.3)]
    monument(M, m, r, fl, ST, TR, sash=(m['paint'], V(0.75, 0.73, 0.68)))
    r1 = inset(r, 5.2)
    frustum(M, r, 13.6, r1, 17.6, m['slate'], V(0.7, 0.7, 0.75))
    roof_cap(M, m, r1, 17.6, m['slate'], V(0.7, 0.7, 0.75))
    c = r.mean(axis=0)
    d = r - c
    w, v = np.linalg.eigh(d.T @ d)
    ax = v[:, 1] * (1.0 if v[0, 1] < 0 else -1.0)                          # длинная ось, к западу
    tc = c + ax * (float(np.abs(d @ ax).max()) - 5.0)
    sq = square(tc, ax, 8.0, 8.0)
    ft = [dict(z0=0.0, z1=13.6, kind='arch', ww=1.8, wh=5.0, sill=3.0, pil=0.6, ent=0.5, bw=8.0),
          dict(z0=13.6, z1=22.0, kind='arch', ww=1.6, wh=3.6, sill=2.0, pil=0.6, ent=0.5, bw=8.0),
          dict(z0=22.0, z1=29.0, kind='rect', ww=0.6, wh=0.6, sill=0.4, pil=0.6, ent=0.9, bw=8.0)]
    monument(M, m, sq, ft, ST, TR, bal=0.8)
    roof_cap(M, m, sq, 29.0)
    for j, o, u, L in edges(sq):
        clock(Fr(M, o, u), L / 2, 25.6, 1.7, y=0.1)
    PW = (m['brown'], V(0.86, 0.80, 0.72))
    z = 29.0
    for rad, hh in ((3.3, 7.5), (2.6, 6.5)):
        prism(M, tc[0], tc[1], rad, z, z + hh, 8, *PW, rot=math.pi / 8)
        for k in range(8):
            a = k * math.pi / 4
            prism(M, tc[0] + (rad + 0.25) * math.cos(a), tc[1] + (rad + 0.25) * math.sin(a), 0.2, z, z + hh - 0.5, 8, *TR)
        prism(M, tc[0], tc[1], rad + 0.6, z + hh - 0.5, z + hh, 8, *TR, rot=math.pi / 8)
        z += hh
    prism(M, tc[0], tc[1], 2.1, z, max(z + 6.0, H - 2.0), 8, *PW, r1=0.12, rot=math.pi / 8)
    prism(M, tc[0], tc[1], 0.05, max(z + 6.0, H - 2.0), max(z + 8.0, H), 6, m['gilt'], V(1.0, 0.86, 0.55), r1=0.02)


def _ovr(name):
    """Подробная модель вехи из своего файла lm_<name>.py, если он есть (NY_LM_ONLY=<name> — брать только её)."""
    only = os.environ.get('NY_LM_ONLY')
    if os.environ.get('NY_LM_OFF') == '1' or (only and only != name):
        return None
    try:
        return importlib.import_module('lm_' + name)
    except ModuleNotFoundError as e:
        if e.name != 'lm_' + name:
            raise
        return None


def specials(X, hs, rs):
    c = np.asarray(hs['r'], dtype=np.float64).mean(axis=0)
    if hs['y'] < 1800 and abs(c[0] + 275) < 40 and abs(c[1] + 163) < 40:
        o = _ovr('chapel')
        o.build(X, hs, rs) if o else chapel(X, hs, rs)
    elif float(hs['h']) > 105.0:
        o = _ovr('park_row')
        o.build(X, hs, rs) if o else tower(X, hs, rs)
    else:
        tower(X, hs, rs)


def build_all(m, J, G):
    fr_mats.update(m)
    if 'gilt' not in m:
        m['gilt'] = flat('gilt', rough=0.32, metal=1.0)
    M = Mesh('landmarks')
    civ = sorted(J.get('civic', []), key=lambda c: np.mean(np.asarray(c['r'])[:, 1]))
    for c in civ:
        cy = float(np.mean(np.asarray(c['r'])[:, 1]))
        o = _ovr('city_hall' if cy < 30 else 'tweed')
        o.build(M, m, c) if o else (city_hall if cy < 30 else tweed)(M, m, c)
    for pk in J['parks']:
        if pk['name'] == 'City Hall Park':
            o = _ovr('post_office')
            o.build(M, m, np.asarray(pk['r'])) if o else post_office(M, m, np.asarray(pk['r']))
    o = _ovr('world')
    o.build(M, m, J['sites']['world']) if o else world(M, m, J['sites']['world'])
    o = _ovr('tribune')
    o.build(M, m, J['sites']['tribune']) if o else tribune(M, m, J['sites']['tribune'])
    M.build()
