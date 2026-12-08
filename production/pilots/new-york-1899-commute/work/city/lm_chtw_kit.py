"""Общие помощники для подробных вех City Hall и Tweed Courthouse (только для lm_city_hall.py и lm_tweed.py).
Классические ордера (колонны с базами и капителями, пилястры, антаблементы с зубчиками и модульонами),
балюстрады с точёными балясинами, окна с наличниками, замковыми камнями и сандриками, фронтоны, трубы, фонари.
Всё векторно через dkit.Mesh.quads; круглое — тела вращения из 12–24 граней."""
import math
import numpy as np
from dkit import Fr, prism
import dhouse as DH

V = DH.V
TAU = 2 * math.pi


# ---------------------------------------------------------------- тела вращения и трубы
def lathe_many(M, X, Y, prof, n, mat, col=None, rot=0.0, uscale=1.0):
    """Тело вращения по профилю [(r, z)…] сразу в многих точках (X, Y). Профиль, кончающийся r=0, закрыт."""
    X, Y = np.atleast_1d(np.asarray(X, np.float64)), np.atleast_1d(np.asarray(Y, np.float64))
    N = len(X)
    a = rot + np.arange(n + 1) * TAU / n
    ca, sa = np.cos(a), np.sin(a)
    out, uv = [], []
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
        if r0 < 1e-5 and r1 < 1e-5:
            continue

        def ring(r, z, k):
            return np.stack([X[:, None] + r * ca[None, k], Y[:, None] + r * sa[None, k], np.full((N, n), z)], -1)
        i0, i1 = slice(0, n), slice(1, n + 1)
        q = np.stack([ring(r0, z0, i0), ring(r0, z0, i1), ring(r1, z1, i1), ring(r1, z1, i0)], 2)
        out.append(q.reshape(-1, 4, 3))
        s0, s1 = a[:-1] * max(r0, r1) * uscale, a[1:] * max(r0, r1) * uscale
        t = np.stack([np.stack([s0, np.full(n, z0)], 1), np.stack([s1, np.full(n, z0)], 1),
                      np.stack([s1, np.full(n, z1)], 1), np.stack([s0, np.full(n, z1)], 1)], 1)
        uv.append(np.broadcast_to(t[None], (N, n, 4, 2)).reshape(-1, 4, 2))
    if out:
        M.quads(np.concatenate(out), np.concatenate(uv), mat, col)


def tubes(M, P0, P1, r, n, mat, col=None, cap=True, r1=None):
    """Цилиндры (конусы, r1) между точками P0 → P1 (N,3), в любом направлении."""
    P0, P1 = np.atleast_2d(np.asarray(P0, np.float64)), np.atleast_2d(np.asarray(P1, np.float64))
    N = len(P0)
    r1 = r if r1 is None else r1
    d = P1 - P0
    L = np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    d = d / L
    ref = np.where(np.abs(d[:, 2:3]) < 0.9, np.array([[0, 0, 1.0]]), np.array([[1.0, 0, 0]]))
    e1 = np.cross(d, ref)
    e1 /= np.linalg.norm(e1, axis=1, keepdims=True)
    e2 = np.cross(d, e1)
    a = np.arange(n + 1) * TAU / n
    C = np.cos(a)[None, :, None] * e1[:, None, :] + np.sin(a)[None, :, None] * e2[:, None, :]   # (N,n+1,3)
    A0, A1 = P0[:, None, :] + r * C, P1[:, None, :] + r1 * C
    q = np.stack([A0[:, :-1], A0[:, 1:], A1[:, 1:], A1[:, :-1]], 2)      # обход наружу
    s = np.broadcast_to(a[None, :] * r, (N, n + 1))
    uv = np.stack([np.stack([s[:, :-1], np.zeros((N, n))], -1), np.stack([s[:, :-1], np.repeat(L, n, 1)], -1),
                   np.stack([s[:, 1:], np.repeat(L, n, 1)], -1), np.stack([s[:, 1:], np.zeros((N, n))], -1)], 2)
    M.quads(q.reshape(-1, 4, 3), uv.reshape(-1, 4, 2), mat, col)
    if cap:
        for A, P, sg in ((A1, P1, 1), (A0, P0, -1)):
            c = np.repeat(P[:, None, :], n, 1)
            if sg > 0:
                qc = np.stack([c, A[:, :-1], A[:, 1:], c], 2)
            else:
                qc = np.stack([c, A[:, 1:], A[:, :-1], c], 2)
            M.quads(qc.reshape(-1, 4, 3), np.zeros((N * n, 4, 2)), mat, col)


def polyline_tube(M, pts, r, n, mat, col=None):
    pts = np.asarray(pts, np.float64)
    tubes(M, pts[:-1], pts[1:], r, n, mat, col, cap=False)


# ---------------------------------------------------------------- ордера
def column(M, x, y, z0, H, D, order, mat, col, ang, col2=None, plinth=True):
    """Колонна: плинт, аттическая база (торы), ствол с энтазисом и астрагалом, капитель.
    order: 'ionic' | 'corinthian' | 'tuscan'. ang — направление фасада (рад), по нему стоят волюты и абака."""
    c2 = col if col2 is None else col2
    R = D / 2
    zb = z0
    if plinth:
        prism(M, x, y, 0.72 * D * math.sqrt(2), z0, z0 + 0.15 * D, 4, mat, c2, rot=ang + math.pi / 4)
        zb = z0 + 0.15 * D
    base = [(0.68 * D, zb), (0.70 * D, zb + 0.06 * D), (0.66 * D, zb + 0.13 * D), (0.56 * D, zb + 0.16 * D),
            (0.54 * D, zb + 0.22 * D), (0.60 * D, zb + 0.27 * D), (0.58 * D, zb + 0.32 * D), (R * 1.02, zb + 0.35 * D)]
    zs = zb + 0.35 * D
    hc = {'ionic': 0.45 * D, 'corinthian': 1.15 * D, 'tuscan': 0.5 * D}[order]
    zc = z0 + H - hc
    shaft = [(R, zs), (R, zs + (zc - zs) * 0.33), (R * 0.93, zs + (zc - zs) * 0.7), (R * 0.84, zc - 0.08 * D),
             (R * 0.95, zc - 0.07 * D), (R * 0.95, zc - 0.01 * D), (R * 0.84, zc)]
    lathe_many(M, [x], [y], base + shaft, 20, mat, col, rot=ang)
    rt = R * 0.84
    u = np.array((math.cos(ang), math.sin(ang), 0.0))
    nv = np.array((u[1], -u[0], 0.0))
    P = np.array((x, y, 0.0))
    if order == 'ionic':
        lathe_many(M, [x], [y], [(rt, zc), (rt * 1.25, zc + 0.12 * D), (rt * 1.15, zc + 0.24 * D), (rt * 0.9, zc + 0.26 * D)], 20, mat, col)
        s = 1.12 * D / 2
        prism(M, x, y, s * math.sqrt(2), zc + 0.24 * D, z0 + H, 4, mat, c2, rot=ang + math.pi / 4)
        # волюты: два свитка по бокам, оси — поперёк фасада
        for sg in (-1, 1):
            cpt = P + u * sg * 0.52 * D + np.array((0, 0, zc + 0.12 * D))
            tubes(M, [cpt - nv * 0.5 * D], [cpt + nv * 0.5 * D], 0.17 * D, 10, mat, c2)
            tubes(M, [cpt - nv * 0.52 * D], [cpt + nv * 0.52 * D], 0.06 * D, 6, mat, V(0.75, 0.73, 0.68) * c2)
    elif order == 'corinthian':
        lathe_many(M, [x], [y], [(rt, zc), (rt * 1.02, zc + 0.5 * D), (rt * 1.15, zc + 0.95 * D), (rt * 1.25, zc + 1.0 * D)], 16, mat, col)
        # два венка листьев аканта — наклонные «лепестки»
        for k, (h0, h1, ro, off) in enumerate(((0.0, 0.42, 0.62, 0.0), (0.25, 0.72, 0.66, 0.5))):
            a = ang + (np.arange(8) + off) * TAU / 8
            ca, sa = np.cos(a), np.sin(a)
            p0 = np.column_stack([x + rt * 0.95 * ca, y + rt * 0.95 * sa, np.full(8, zc + h0 * D)])
            p1 = np.column_stack([x + ro * D * ca, y + ro * D * sa, np.full(8, zc + h1 * D)])
            tubes(M, p0, p1, 0.09 * D, 5, mat, c2, r1=0.05 * D)
        # угловые волюты (хелисы) под абакой
        a = ang + math.pi / 4 + np.arange(4) * math.pi / 2
        p0 = np.column_stack([x + rt * np.cos(a), y + rt * np.sin(a), np.full(4, zc + 0.6 * D)])
        p1 = np.column_stack([x + 0.78 * D * np.cos(a), y + 0.78 * D * np.sin(a), np.full(4, zc + 1.0 * D)])
        tubes(M, p0, p1, 0.07 * D, 6, mat, c2)
        s = 1.42 * D / 2
        prism(M, x, y, s * math.sqrt(2), zc + 1.0 * D, z0 + H, 4, mat, c2, rot=ang + math.pi / 4)
    else:
        lathe_many(M, [x], [y], [(rt, zc), (rt * 1.25, zc + 0.2 * D), (rt * 1.25, zc + 0.3 * D), (rt, zc + 0.32 * D)], 20, mat, col)
        prism(M, x, y, 0.6 * D * math.sqrt(2), zc + 0.32 * D, z0 + H, 4, mat, c2, rot=ang + math.pi / 4)


def pilasters(fr, U, z0, z1, w, d, order, T, T2=None):
    """Пилястры шириной w, выносом d (база, ствол, капитель) в точках U."""
    U = np.atleast_1d(np.asarray(U, np.float64))
    if len(U) == 0:
        return
    T2 = T if T2 is None else T2
    zb = z0 + 0.4 * w
    fr.box(U - w / 2 - 0.07, U + w / 2 + 0.07, -0.1, d + 0.07, z0, z0 + 0.2 * w, *T2, 'ftlr')
    fr.box(U - w / 2 - 0.04, U + w / 2 + 0.04, -0.1, d + 0.04, z0 + 0.2 * w, zb, *T2, 'ftlr')
    hc = 0.4 * w if order == 'ionic' else 1.0 * w
    fr.box(U - w / 2, U + w / 2, -0.1, d, zb, z1 - hc, *T, 'flr')
    if order == 'ionic':
        fr.box(U - w / 2 - 0.03, U + w / 2 + 0.03, -0.1, d + 0.05, z1 - hc, z1 - 0.12 * w, *T2, 'ftblr')
        fr.box(U - w / 2 - 0.08, U + w / 2 + 0.08, -0.1, d + 0.08, z1 - 0.12 * w, z1, *T2, 'ftblr')
        for sg in (-1, 1):
            pc = U + sg * (w / 2 - 0.02)
            P0 = fr.W(pc, d + 0.02, z1 - 0.28 * w)
            P1 = fr.W(pc, d + 0.14, z1 - 0.28 * w)
            tubes(fr.M, P0, P1, 0.14 * w, 8, *T2)
    else:
        # коринфская: колокол с двумя рядами листьев (выступы), угловые волюты, абака
        fr.box(U - w / 2, U + w / 2, -0.1, d + 0.03, z1 - hc, z1 - 0.15 * w, *T, 'ftlr')
        for k, (h0, h1) in enumerate(((0.0, 0.4), (0.3, 0.68))):
            for f in ((-0.32, -0.04), (0.04, 0.32)) if k == 0 else ((-0.48, -0.2), (-0.14, 0.14), (0.2, 0.48)):
                fr.box(U + f[0] * w, U + f[1] * w, -0.1, d + 0.09 + 0.03 * k, z1 - hc + h0 * w, z1 - hc + h1 * w, *T2, 'ftlr')
        fr.box(U - w / 2 - 0.1, U + w / 2 + 0.1, -0.1, d + 0.12, z1 - 0.15 * w, z1, *T2, 'ftblr')
        for sg in (-1, 1):
            fr.box(U + sg * w / 2 - 0.08, U + sg * w / 2 + 0.08, d, d + 0.14, z1 - 0.4 * w, z1 - 0.15 * w, *T2, 'ftblr')


def entablature(fr, u0, u1, z, h, T, T2=None, proj=None, modil=True, dent=True, frieze=True, ends='lr'):
    """Антаблемент высотой h: архитрав в три фасции, фриз, карниз с зубчиками, модульонами и сливом.
    Возвращает отметку верха."""
    T2 = T if T2 is None else T2
    proj = 0.55 * h if proj is None else proj
    ha, hf = (0.3 * h, 0.28 * h) if frieze else (0.3 * h, 0.0)
    hcor = h - ha - hf
    e = lambda p: (u0 - p, u1 + p)
    zz = z
    for k, fh in enumerate((0.3, 0.33, 0.37)):
        a, b = e(0.02 + 0.03 * k)
        fr.box(a, b, -0.3, 0.04 + 0.03 * k, zz, zz + ha * fh, *T, 'ftb' + ends)
        zz += ha * fh
    a, b = e(0.12)
    fr.box(a, b, -0.3, 0.16, zz - 0.06, zz, *T2, 'ftb' + ends)
    if hf:
        a, b = e(0.05)
        fr.box(a, b, -0.3, 0.07, zz, zz + hf, *T, 'f' + ends)
        zz += hf
    # карниз: подзор, зубчики, слезник, сима
    a, b = e(0.12)
    fr.box(a, b, -0.3, 0.15, zz, zz + 0.12 * hcor, *T2, 'ftb' + ends)
    zz += 0.12 * hcor
    if dent:
        hd = 0.22 * hcor
        a, b = e(0.2)
        nd = max(2, int((b - a) / (hd * 1.1)))
        ud = a + (np.arange(nd) + 0.5) * (b - a) / nd
        fr.box(a, b, -0.3, 0.12, zz, zz + hd, *T, 'f')
        fr.box(ud - hd * 0.3, ud + hd * 0.3, 0.12, 0.25, zz, zz + hd, *T2, 'fblr')
        zz += hd
    a, b = e(proj * 0.6)
    fr.box(a, b, -0.3, 0.28, zz, zz + 0.1 * hcor, *T, 'ftb' + ends)
    zz += 0.1 * hcor
    hm = 0.26 * hcor
    if modil:
        a, b = e(proj)
        nm = max(2, int((b - a) / max(0.55, hm * 2.6)))
        um = a + (np.arange(nm) + 0.5) * (b - a) / nm
        fr.box(um - hm * 0.32, um + hm * 0.32, 0.28, proj - 0.05, zz, zz + hm, *T2, 'fblr')
        fr.box(um - hm * 0.34, um + hm * 0.34, proj - 0.32, proj - 0.04, zz - hm * 0.35, zz, *T2, 'fblr')
    a, b = e(proj)
    fr.box(a, b, -0.3, proj, zz + hm, zz + hm + 0.25 * hcor, *T, 'ftb' + ends)          # слезник (корона)
    fr.box(a, b, -0.3, 0.28, zz, zz + hm, *T, 'b')                                         # потолок карниза
    zz += hm + 0.25 * hcor
    a, b = e(proj + 0.04)
    fr.box(a, b, -0.3, proj + 0.06, zz, z + h, *T2, 'ftb' + ends)
    return z + h


def balustrade(fr, u0, u1, z, h, T, T2=None, post=3.0, yc=0.0, depth=0.42, pitch=0.3, ends=True):
    """Балюстрада с точёными балясинами (u0…u1, нижняя отметка z, высота h), тумбы через ~post метров."""
    T2 = T if T2 is None else T2
    L = u1 - u0
    if L < 0.5:
        return
    np_ = max(1, int(round(L / post)))
    up = u0 + np.arange(np_ + 1) * L / np_
    pw = 0.42
    fr.box(u0, u1, yc - depth / 2, yc + depth / 2, z, z + 0.16, *T, 'ftkb')
    fr.box(u0 - 0.03, u1 + 0.03, yc - depth / 2 - 0.04, yc + depth / 2 + 0.04, z + h - 0.15, z + h, *T2, 'ftbk')
    # балясины между тумбами
    hb = h - 0.31
    ub = []
    for a, b in zip(up[:-1] + pw / 2, up[1:] - pw / 2):
        k = int((b - a) / pitch)
        if k > 0:
            ub.append(a + (np.arange(k) + 0.5) * (b - a) / k)
    if ub:
        ub = np.concatenate(ub)
        P = fr.W(ub, yc, 0.0)
        z0 = z + 0.16
        prof = [(0.07, z0), (0.07, z0 + 0.06 * hb), (0.05, z0 + 0.1 * hb), (0.10, z0 + 0.35 * hb), (0.07, z0 + 0.6 * hb),
                (0.04, z0 + 0.78 * hb), (0.05, z0 + 0.88 * hb), (0.07, z0 + 0.92 * hb), (0.07, z0 + hb)]
        lathe_many(fr.M, P[:, 0], P[:, 1], prof, 8, *T)
    if ends:
        fr.box(up - pw / 2, up + pw / 2, yc - depth / 2 - 0.03, yc + depth / 2 + 0.03, z, z + h + 0.05, *T, 'fktlr')
        fr.box(up - pw / 2 - 0.05, up + pw / 2 + 0.05, yc - depth / 2 - 0.07, yc + depth / 2 + 0.07, z + h + 0.05, z + h + 0.14, *T2, 'fktblr')


# ---------------------------------------------------------------- стены с проёмами
def walls(fr, L, z0, z1, uc, w, zs, zh, W, G, kind='rect', d=0.35, sash=None, seed=0, rust=None, depth=0.45):
    """Стена от z0 до z1 с проёмами (центры uc, ширина w, подоконник zs, верх zh; arch — полукруг сверху).
    Откосы, стекло, переплёт, шторы. rust = шаг рустовки по высоте (швы)."""
    M = fr.M
    uc = np.atleast_1d(np.asarray(uc, np.float64))
    a, b = uc - w / 2, uc + w / 2
    r = w / 2
    top = zh + (r if kind == 'arch' else 0.0)
    p0, p1 = np.concatenate([[0.0], b]), np.concatenate([a, [L]])
    ok = p1 > p0 + 1e-3
    fr.box(p0[ok], p1[ok], -depth, 0.0, z0, z1, *W, 'f')
    fr.box(a, b, -depth, 0.0, z0, zs, *W, 'f')
    fr.box(a, b, -depth, 0.0, top, z1, *W, 'f')
    W2 = (W[0], np.asarray(W[1]) * 0.78)
    fr.box(a, a + 0.01, -d, 0.0, zs, zh, *W2, 'r')
    fr.box(b - 0.01, b, -d, 0.0, zs, zh, *W2, 'l')
    fr.box(a, b, -d, 0.0, zs - 0.05, zs, *W2, 't')
    fr.box(a, b, -d - 0.06, -d - 0.04, zs, top, G, V(0.5, 0.5, 0.5), 'f')
    rb = np.random.default_rng(seed)
    n = len(uc)
    hs_ = np.where(rb.random(n) < 0.7, rb.uniform(0.15, 0.7, n), 0.0) * (zh - zs)
    sc = np.array(DH.SHADE)[rb.integers(len(DH.SHADE), size=n)] * rb.uniform(0.7, 1.0, (n, 1))
    k = hs_ > 0.05
    if k.any():
        from landmarks import fr_mats
        fr.box(a[k] + 0.06, b[k] - 0.06, -d - 0.035, -d - 0.03, zh - hs_[k], zh, fr_mats.get('paint', G), sc[k], 'f')
    if sash is not None:
        y0, y1 = -d - 0.04, -d
        fr.box(a, a + 0.08, y0, y1, zs, zh, *sash, 'f')
        fr.box(b - 0.08, b, y0, y1, zs, zh, *sash, 'f')
        fr.box(a, b, y0, y1, zs, zs + 0.1, *sash, 'f')
        fr.box(a, b, y0, y1, zh - 0.05, zh + 0.05, *sash, 'f')
        zm = zs + (zh - zs) * 0.5
        fr.box(a, b, y0, y1, zm - 0.03, zm + 0.03, *sash, 'f')
        fr.box(uc - 0.03, uc + 0.03, y0, y1, zs, top, *sash, 'f')
        for t in (0.25, 0.75):
            fr.box(a, b, y0, y1, zs + (zh - zs) * t - 0.02, zs + (zh - zs) * t + 0.02, *sash, 'f')
    if kind == 'arch':
        th = np.linspace(math.pi, math.pi / 2, 7)
        q = lambda x, y, z_: np.column_stack([x, np.full(len(x), y), z_])
        for i in range(n):
            xl, zl = uc[i] + r * np.cos(th), zh + r * np.sin(th)
            xr, zr = 2 * uc[i] - xl[::-1], zl[::-1]
            pl = np.column_stack([np.concatenate([[a[i]], xl]), np.concatenate([[top], zl])])
            pr = np.column_stack([np.concatenate([xr, [b[i]]]), np.concatenate([zr, [top]])])
            for pp in (pl, pr):
                M.ngon(fr.W(pp[:, 0], 0.0, pp[:, 1]), np.column_stack([pp[:, 0] + fr.uo, pp[:, 1]]), *W)
            xs, zz = np.concatenate([xl, xr[1:]]), np.concatenate([zl, zr[1:]])
            fr.quad(np.stack([q(xs[:-1], 0.0, zz[:-1]), q(xs[1:], 0.0, zz[1:]), q(xs[1:], -d, zz[1:]), q(xs[:-1], -d, zz[:-1])], 1), *W2)
            if sash is not None:
                # веерный переплёт в арке
                for t in np.linspace(0.15, 0.85, 4) * math.pi:
                    P0 = fr.W(uc[i], -d - 0.02, zh)
                    P1 = fr.W(uc[i] + 0.95 * r * math.cos(t), -d - 0.02, zh + 0.95 * r * math.sin(t))
                    tubes(M, [P0], [P1], 0.025, 4, *sash, cap=False)
    if rust:
        zg = np.arange(z0 + rust, z1 - 0.05, rust)
        for zgi in zg:
            s0 = np.concatenate([[0.0], b])
            s1 = np.concatenate([a, [L]])
            cut = (zgi > zs - 0.01) & (zgi < top)
            for j in range(len(s0)):
                pass
            # шов сплошной: ниже/выше окон — по всей длине, в зоне окон — только по простенкам
            uu0 = np.where(np.zeros(len(s0), bool), 0, s0)
            if zgi < zs or zgi > top:
                fr.box(0.0, L, 0.0, 0.012, zgi - 0.04, zgi, W[0], np.asarray(W[1]) * 0.45, 'ftb')
            else:
                fr.box(s0, s1, 0.0, 0.012, zgi - 0.04, zgi, W[0], np.asarray(W[1]) * 0.45, 'ftb')
    return top


def surround(fr, uc, w, zs, zh, T, kind='rect', bw=0.22, proj=0.08, key=True, sill=True, ped=None, cornice=False, T2=None):
    """Наличник вокруг проёма: обрамление, подоконник с кронштейнами, замковый камень, сандрик
    (ped: 'tri' — треугольный фронтончик, 'seg' — лучковый, None)."""
    M = fr.M
    T2 = T if T2 is None else T2
    uc = np.atleast_1d(np.asarray(uc, np.float64))
    a, b = uc - w / 2, uc + w / 2
    r = w / 2
    fr.box(a - bw, a, -0.05, proj, zs, zh, *T, 'ftlr')
    fr.box(b, b + bw, -0.05, proj, zs, zh, *T, 'ftlr')
    if kind == 'arch':
        th = np.linspace(math.pi, 0, 13)
        q = lambda x, y, z_: np.column_stack([x, np.full(len(x), y), z_])
        for i in range(len(uc)):
            xi, zi = uc[i] + r * np.cos(th), zh + r * np.sin(th)
            xo, zo = uc[i] + (r + bw) * np.cos(th), zh + (r + bw) * np.sin(th)
            fr.quad(np.stack([q(xi[:-1], proj, zi[:-1]), q(xi[1:], proj, zi[1:]), q(xo[1:], proj, zo[1:]), q(xo[:-1], proj, zo[:-1])], 1), *T)
            fr.quad(np.stack([q(xo[:-1], proj, zo[:-1]), q(xo[1:], proj, zo[1:]), q(xo[1:], -0.05, zo[1:]), q(xo[:-1], -0.05, zo[:-1])], 1), *T)
            fr.quad(np.stack([q(xi[:-1], -0.05, zi[:-1]), q(xi[1:], -0.05, zi[1:]), q(xi[1:], proj, zi[1:]), q(xi[:-1], proj, zi[:-1])], 1), *T)
        ztop = zh + r
        if key:
            fr.box(uc - 0.16, uc + 0.16, -0.05, proj + 0.07, ztop - 0.05, ztop + bw + 0.12, *T2, 'ftblr')
        fr.box(a - bw - 0.05, a + 0.02, -0.05, proj + 0.04, zh - 0.12, zh, *T2, 'ftblr')   # импосты
        fr.box(b - 0.02, b + bw + 0.05, -0.05, proj + 0.04, zh - 0.12, zh, *T2, 'ftblr')
        ztop = ztop + bw
    else:
        fr.box(a - bw, b + bw, -0.05, proj, zh, zh + bw, *T, 'ftblr')
        if key:
            fr.box(uc - 0.17, uc + 0.17, -0.05, proj + 0.06, zh - 0.04, zh + bw + 0.1, *T2, 'ftblr')
        ztop = zh + bw
    if sill:
        fr.box(a - bw - 0.08, b + bw + 0.08, -0.05, proj + 0.12, zs - 0.14, zs, *T2, 'ftblr')
        for s in (a - bw + 0.05, b + bw - 0.17):
            fr.box(s, s + 0.12, -0.05, proj + 0.08, zs - 0.42, zs - 0.14, *T2, 'fblr')
    if cornice or ped:
        # фриз и карниз над окном на консолях
        fr.box(a - bw, b + bw, -0.05, proj - 0.02, ztop, ztop + 0.3, *T, 'flr')
        for s in (a - bw - 0.16, b + bw + 0.02):
            fr.box(s, s + 0.14, -0.05, proj + 0.12, ztop - 0.35, ztop + 0.3, *T2, 'fblr')
        fr.box(a - bw - 0.22, b + bw + 0.22, -0.05, proj + 0.2, ztop + 0.3, ztop + 0.45, *T2, 'ftblr')
        zc = ztop + 0.45
        if ped == 'tri':
            for i in range(len(uc)):
                pediment(fr, a[i] - bw - 0.22, b[i] + bw + 0.22, zc, 0.28 * (w + 2 * bw), 0.2, proj + 0.2, *T2[:1], T2[1])
        elif ped == 'seg':
            for i in range(len(uc)):
                seg_pediment(fr, a[i] - bw - 0.22, b[i] + bw + 0.22, zc, 0.22 * (w + 2 * bw), 0.2, proj + 0.2, T2)
        return zc
    return ztop


def pediment(fr, u0, u1, z, h, t, proj, mat, col, tymp=None, y0=-0.05):
    """Треугольный фронтон: тимпан, наклонные карнизы (толщина t, вынос proj)."""
    um = (u0 + u1) / 2
    tm = tymp if tymp is not None else (mat, np.asarray(col) * 0.92)
    fr.tri([(u0 + 0.1, proj - 0.12, z), (u1 - 0.1, proj - 0.12, z), (um, proj - 0.12, z + h - 0.12)], *tm)
    half = (u1 - u0) / 2
    s = h / half
    for sg in (-1, 1):
        ue = u0 if sg < 0 else u1
        # верх ската
        c = [(ue, y0, z), (ue, proj, z), (um, proj, z + h), (um, y0, z + h)]
        c2 = [(ue, y0, z + t), (ue, proj, z + t), (um, proj, z + h + t), (um, y0, z + h + t)]
        c2 = np.array(c2)
        top = c2[[0, 1, 2, 3]] if sg < 0 else c2[[1, 0, 3, 2]]
        fr.quad(top[None], mat, col)
        front = np.array([c[1], c2[1], c2[2], c[2]]) if sg > 0 else np.array([c[1], c[2], c2[2], c2[1]])
        fr.quad(front[None], mat, col)
        bot = np.array([c[0], c[3], c[2], c[1]]) if sg < 0 else np.array([c[0], c[1], c[2], c[3]])
        fr.quad(bot[None], mat, np.asarray(col) * 0.85)
    fr.box(u0, u1, y0, proj, z - 0.04, z, mat, col, 'ftblr')
    return z + h + t


def seg_pediment(fr, u0, u1, z, h, t, proj, T):
    """Лучковый сандрик: дуга из брусков."""
    um, half = (u0 + u1) / 2, (u1 - u0) / 2
    R = (half ** 2 + h ** 2) / (2 * h)
    zc = z + h - R
    a0 = math.asin(half / R)
    th = np.linspace(-a0, a0, 9)
    us, zs = um + R * np.sin(th), zc + R * np.cos(th)
    q = lambda x, y, z_: np.column_stack([x, np.full(len(x), y), z_])
    for (y, zz) in ((proj, 0.0),):
        pass
    i0, i1 = slice(None, -1), slice(1, None)
    # лицо
    fr.quad(np.stack([q(us[i1], proj, zs[i1] - t * 0 - 0.0), q(us[i0], proj, zs[i0]), q(us[i0], proj, zs[i0] + t), q(us[i1], proj, zs[i1] + t)], 1)[:, ::-1], *T)
    fr.quad(np.stack([q(us[i0], -0.05, zs[i0] + t), q(us[i0], proj, zs[i0] + t), q(us[i1], proj, zs[i1] + t), q(us[i1], -0.05, zs[i1] + t)], 1), *T)
    fr.quad(np.stack([q(us[i0], -0.05, zs[i0]), q(us[i1], -0.05, zs[i1]), q(us[i1], proj, zs[i1]), q(us[i0], proj, zs[i0])], 1), T[0], np.asarray(T[1]) * 0.85)
    # тимпан
    pts = np.column_stack([us, np.full(len(us), proj - 0.12), zs])
    pts = np.vstack([pts, [[u1, proj - 0.12, z], [u0, proj - 0.12, z]]])
    fr.M.ngon(fr.W(pts[:, 0], pts[:, 1], pts[:, 2])[::-1], np.column_stack([pts[:, 0], pts[:, 2]])[::-1], T[0], np.asarray(T[1]) * 0.92)


def swag(fr, u0, u1, z, sag, r, T, y=0.12):
    """Гирлянда-фестон: провисающая дуга из трубок и подвески по краям."""
    t = np.linspace(0, 1, 9)
    us = u0 + (u1 - u0) * t
    zs = z - sag * np.sin(math.pi * t)
    pts = fr.W(us, np.full(9, y), zs)
    rr = r * (0.6 + 0.6 * np.sin(math.pi * t))
    for i in range(8):
        tubes(fr.M, pts[i:i + 1], pts[i + 1:i + 2], float(rr[i]), 6, *T, cap=False)
    for ue in (u0, u1):
        P0, P1 = fr.W(ue, y, z), fr.W(ue, y, z - sag * 1.3)
        tubes(fr.M, [P0], [P1], r * 0.6, 6, *T, r1=r * 0.25)


def chimney(M, x, y, z0, z1, w, d, ang, mat, col, cap):
    """Дымовая труба: ствол, пояс, колпак, горшки."""
    u = np.array((math.cos(ang), math.sin(ang)))
    fr = Fr(M, np.array((x, y)) - u * w / 2 - np.array((u[1], -u[0])) * (-d / 2), u)
    fr.box(0, w, -d, 0, z0, z1, mat, col, 'ftklr')
    fr.box(-0.1, w + 0.1, -d - 0.1, 0.1, z1 - 0.5, z1 - 0.3, *cap, 'ftbklr')
    fr.box(-0.14, w + 0.14, -d - 0.14, 0.14, z1, z1 + 0.18, *cap, 'ftbklr')
    nps = max(1, int(w / 0.6))
    for i in range(nps):
        P = fr.W((i + 0.5) * w / nps, -d / 2, z1 + 0.18)
        lathe_many(M, [P[0]], [P[1]], [(0.16, z1 + 0.18), (0.13, z1 + 0.5), (0.15, z1 + 0.62), (0.11, z1 + 0.62), (0.11, z1 + 0.3)], 8,
                   *cap)


def lamp(M, x, y, z0, h, IR, GL):
    """Фонарь-торшер: пьедестал, чугунный столб с каннелюрами, кронштейны, шар."""
    lathe_many(M, [x], [y], [(0.3, z0), (0.3, z0 + 0.25), (0.2, z0 + 0.35), (0.14, z0 + 0.5), (0.09, z0 + 0.9),
                             (0.07, z0 + h - 0.5), (0.11, z0 + h - 0.4), (0.12, z0 + h - 0.25), (0.06, z0 + h - 0.2)], 10, *IR)
    zg = z0 + h - 0.2
    lathe_many(M, [x], [y], [(0.0, zg), (0.14, zg + 0.04), (0.22, zg + 0.2), (0.22, zg + 0.3), (0.16, zg + 0.46), (0.0, zg + 0.52)], 10, *GL)
    lathe_many(M, [x], [y], [(0.06, zg + 0.52), (0.05, zg + 0.7), (0.0, zg + 0.72)], 6, *IR)


def flag(M, x, y, z0, h, ang, PA, IR):
    """Флагшток с шаром и флагом США (13 полос, синий крыж)."""
    tubes(M, [(x, y, z0)], [(x, y, z0 + h)], 0.07, 8, *IR, r1=0.04)
    lathe_many(M, [x], [y], [(0.0, z0 + h), (0.1, z0 + h + 0.05), (0.1, z0 + h + 0.15), (0.0, z0 + h + 0.2)], 8, PA[0], V(0.85, 0.7, 0.35))
    u = np.array((math.cos(ang), math.sin(ang)))
    fr = Fr(M, np.array((x, y)) + u * 0.07, u)
    fw, fh = 3.0, 1.6
    zt = z0 + h - 0.15
    s = np.arange(13)
    fr.box(0.0, fw, -0.01, 0.01, zt - (s + 1) * fh / 13, zt - s * fh / 13, PA[0],
           np.where((s % 2 == 0)[:, None], V(0.62, 0.08, 0.09), V(0.92, 0.9, 0.85)), 'fk')
    fr.box(0.0, fw * 0.4, -0.015, 0.015, zt - fh * 7 / 13, zt, PA[0], V(0.10, 0.12, 0.33), 'fk')


def stair(fr, u0, u1, y0, z0, z1, n, run, mat, col, cheek=None, widen=0.0):
    """Лестница вниз от площадки z1 (у стены y0) наружу до z0: n ступеней с проступью run. widen — уширение на ступень."""
    st = np.arange(n)
    rise = (z1 - z0) / n
    zt = z1 - st * rise
    fr.box(u0 - st * widen, u1 + st * widen, y0 + st * run, y0 + (st + 1) * run, z0, zt, mat, col, 'ftlr')
    if cheek is not None:
        yb = y0 + n * run
        for ue, sg in ((u0 - (n - 1) * widen, -1), (u1 + (n - 1) * widen, 1)):
            pass
    return y0 + n * run


def statue_justice(M, x, y, z0, h, ang, mat, col):
    """Фигура Правосудия: постамент, хитон-конус, торс, голова, поднятая левая рука с весами, меч в правой."""
    s = h / 2.2
    u = np.array((math.cos(ang), math.sin(ang), 0.0))
    nv = np.array((u[1], -u[0], 0.0))
    P = np.array((x, y, 0.0))
    lathe_many(M, [x], [y], [(0.32 * s, z0), (0.30 * s, z0 + 0.12 * s), (0.27 * s, z0 + 0.5 * s), (0.2 * s, z0 + 0.95 * s),
                             (0.17 * s, z0 + 1.15 * s), (0.2 * s, z0 + 1.4 * s), (0.18 * s, z0 + 1.55 * s), (0.07 * s, z0 + 1.65 * s),
                             (0.06 * s, z0 + 1.72 * s), (0.1 * s, z0 + 1.78 * s), (0.11 * s, z0 + 1.88 * s), (0.08 * s, z0 + 1.98 * s),
                             (0.0, z0 + 2.02 * s)], 12, mat, col)
    sh = z0 + 1.52 * s
    # левая рука вверх-вбок с весами
    L0 = P + u * 0.17 * s + np.array((0, 0, sh))
    L1 = L0 + u * 0.35 * s + np.array((0, 0, 0.32 * s)) + nv * 0.12 * s
    tubes(M, [L0], [L1], 0.045 * s, 6, mat, col)
    beam0, beam1 = L1 + np.array((0, 0, 0.06 * s)) - nv * 0.3 * s, L1 + np.array((0, 0, 0.06 * s)) + nv * 0.3 * s
    tubes(M, [beam0], [beam1], 0.015 * s, 5, mat, col)
    tubes(M, [L1], [L1 + np.array((0, 0, 0.1 * s))], 0.02 * s, 5, mat, col)
    for e in (beam0, beam1):
        pan = e - np.array((0, 0, 0.35 * s))
        for k in range(3):
            a = k * TAU / 3
            tubes(M, [e], [pan + 0.1 * s * np.array((math.cos(a), math.sin(a), 0))], 0.006 * s, 3, mat, col, cap=False)
        lathe_many(M, [pan[0]], [pan[1]], [(0.0, pan[2] - 0.04 * s), (0.12 * s, pan[2]), (0.12 * s, pan[2] + 0.01 * s), (0.0, pan[2] + 0.01 * s)], 10, mat, col)
    # правая рука опущена, меч остриём вниз
    R0 = P - u * 0.17 * s + np.array((0, 0, sh))
    R1 = R0 - u * 0.12 * s + np.array((0, 0, -0.5 * s)) - nv * 0.12 * s
    tubes(M, [R0], [R1], 0.045 * s, 6, mat, col)
    tubes(M, [R1 + np.array((0, 0, 0.12 * s))], [R1 - np.array((0, 0, 0.75 * s))], 0.022 * s, 4, mat, col, r1=0.005 * s)
    tubes(M, [R1 - u * 0.1 * s], [R1 + u * 0.1 * s], 0.02 * s, 4, mat, col)
