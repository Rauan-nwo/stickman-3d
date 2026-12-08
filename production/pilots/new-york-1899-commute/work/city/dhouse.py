"""Рядовой дом Нью-Йорка 1899 года по контуру участка: стены с проёмами, окна с рамами и шторами, перемычки и подоконники,
карниз на кронштейнах, лавка с витриной, вывеской и маркизой, пожарная лестница, крыша с парапетом, трубами, фонарём,
лестничной будкой и водяным баком. Типы по эпохе постройки участка — ИЛЛЮСТРАТИВНО (общий облик, не портрет дома)."""
import math
import numpy as np
from dkit import Fr, A, prism, inset, inside

V = lambda *c: np.array(c, dtype=np.float32)
CREAMS = [V(0.74, 0.70, 0.58), V(0.66, 0.65, 0.61), V(0.70, 0.62, 0.48), V(0.78, 0.76, 0.69), V(0.58, 0.60, 0.56), V(0.44, 0.27, 0.23)]
CORN = [V(0.26, 0.19, 0.14), V(0.18, 0.26, 0.21), V(0.66, 0.62, 0.52), V(0.14, 0.14, 0.14), V(0.38, 0.22, 0.17), V(0.50, 0.47, 0.42)]
SASH = [V(0.14, 0.19, 0.16), V(0.34, 0.14, 0.12), V(0.68, 0.65, 0.56), V(0.78, 0.76, 0.70), V(0.22, 0.17, 0.13), V(0.10, 0.10, 0.10)]
SHOP = [V(0.16, 0.26, 0.20), V(0.14, 0.14, 0.14), V(0.36, 0.14, 0.12), V(0.15, 0.20, 0.32), V(0.60, 0.56, 0.45), V(0.42, 0.33, 0.20),
        V(0.30, 0.22, 0.16), V(0.40, 0.40, 0.38), V(0.20, 0.18, 0.15)]
AWN = [V(0.55, 0.25, 0.20), V(0.25, 0.42, 0.30), V(0.28, 0.36, 0.52), V(0.66, 0.58, 0.42), V(0.78, 0.75, 0.66), V(0.50, 0.36, 0.24)]
SHADE = [V(0.70, 0.66, 0.52), V(0.36, 0.46, 0.38), V(0.76, 0.74, 0.66), V(0.60, 0.54, 0.42)]
GOLD = [V(0.85, 0.70, 0.35), V(0.88, 0.86, 0.80), V(0.10, 0.10, 0.10), V(0.62, 0.22, 0.18)]


class Ctx:
    def __init__(self, M, m):
        self.M, self.m = M, m
        self.n_win = self.n_house = 0


def pick(rs, items, p=None):
    return items[int(rs.choice(len(items), p=p))]


def style(hs, rs, m):
    y, H, k = hs['y'], hs['h'], hs['k']
    j = lambda a=0.12: float(1.0 - a * rs.random())
    st = dict(roof='flat', par=0.5, shutters=False, pil=False, belt=0, muntin=False, awn=0.35, kind='late')
    brick = lambda: (m['brick'][int(rs.integers(len(m['brick'])))], V(j(), j(), j()) * float(rs.uniform(0.72, 1.0)))
    paint = lambda: (m['plaster'], pick(rs, CREAMS) * float(rs.uniform(0.8, 1.1)))
    brown = lambda: (m['brown'], V(1, 1, 1) * float(rs.uniform(0.8, 1.0)))
    lime = lambda: (m['lime'], V(1, 0.97, 0.9) * float(rs.uniform(0.75, 1.0)))
    if k == 1 and H >= 30:
        st.update(kind='office', shop=True, shop_h=5.4, fh=3.7, bw=2.7, ww=1.3, wh=2.2, lintel='flat', corn='stone',
                  corn_h=1.6, fire=False, belt=3, awn=0.0, par=1.0)
        st['wall'], st['wcol'] = pick(rs, [lime, lime, brick, paint])()
    elif k == 0 and y < 1842 and H < 13.5:
        st.update(kind='federal', shop=rs.random() < 0.8, shop_h=3.3, fh=3.0, bw=2.25, ww=0.95, wh=1.75, lintel='flat',
                  corn='plain', corn_h=0.42, fire=False, roof='pitched', shutters=rs.random() < 0.5, muntin=True, awn=0.3)
        st['wall'], st['wcol'] = pick(rs, [brick, brick, brick, paint])()
    elif y < 1865:
        st.update(kind='early', shop=rs.random() < 0.88, shop_h=3.9, fh=3.3, bw=2.4, ww=1.05, wh=1.95, lintel='flat',
                  corn='bracket', corn_h=0.85, fire=rs.random() < 0.3, muntin=rs.random() < 0.5)
        st['wall'], st['wcol'] = pick(rs, [brick, brick, brick, brown, paint])()
    elif y < 1885:
        st.update(kind='ital', shop=rs.random() < 0.9, shop_h=4.2, fh=3.5, bw=2.35, ww=1.1, wh=2.15,
                  lintel='hood' if rs.random() < 0.6 else 'flat', corn='bracket', corn_h=1.15, fire=rs.random() < 0.45)
        st['wall'], st['wcol'] = pick(rs, [brick, brick, paint, paint, brown, lime])()
        if st['wall'] is m['plaster'] and rs.random() < 0.7:
            st.update(pil=True, lintel='none', kind='castiron')
    else:
        st.update(kind='late', shop=rs.random() < 0.9, shop_h=4.3, fh=3.45, bw=2.45, ww=1.12, wh=2.0, lintel='flat',
                  corn='bracket', corn_h=1.0, fire=rs.random() < 0.6, belt=1 if rs.random() < 0.5 else 0)
        st['wall'], st['wcol'] = pick(rs, [brick, brick, brick, lime, paint, brown])()
    if st['wall'] in m['brick']:
        st['trim'], st['tcol'] = pick(rs, [(m['stone'], V(0.95, 0.9, 0.8)), (m['stone'], V(0.8, 0.74, 0.62)), (m['brown'], V(1, 1, 1))])
    elif st['wall'] is m['plaster']:
        st['trim'], st['tcol'] = m['plaster'], st['wcol'] * 1.12
    else:
        st['trim'], st['tcol'] = st['wall'], st['wcol'] * 1.1
    st['side'], st['scol'] = m['brick'][-1], V(j(), j(), j()) * float(rs.uniform(0.5, 0.8))
    cc = pick(rs, CORN)
    st['cornc'] = st['tcol'] if (st['corn'] == 'stone' or rs.random() < 0.3) else cc
    st['cornm'] = st['trim'] if st['cornc'] is st['tcol'] else m['paint']
    st['sash'] = pick(rs, SASH)
    st['shopc'] = pick(rs, SHOP)
    st['signc'] = pick(rs, SHOP)
    st['gold'] = pick(rs, GOLD if st['signc'].sum() < 0.8 else GOLD[2:])
    st['awnc'] = pick(rs, AWN)
    st['shadec'] = pick(rs, SHADE)
    return st


def storefront(X, fr, L, st, rs):
    m, sh, sc, office = X.m, st['shop_h'], st['shopc'], st['kind'] == 'office'
    ns = max(1, int(round(L / (3.1 if not office else 4.2))))
    sw = L / ns
    pw = 0.36 if not office else 0.95
    ub = np.arange(ns + 1) * sw
    p0, p1 = np.clip(ub - pw / 2, 0, L), np.clip(ub + pw / 2, 0, L)
    top = sh - 0.95
    if office or rs.random() < 0.35:
        pm, pc = st['trim'], st['tcol']
    else:
        pm, pc = m['paint'], sc
    fr.box(p0, p1, -0.3, 0.05, 0.0, top, pm, pc, 'flr')
    a0, a1 = p1[:-1], p0[1:]
    isd = np.arange(ns) == int(rs.integers(ns))
    w0, w1 = a0[~isd], a1[~isd]
    g = V(1, 1, 1) * float(rs.uniform(0.35, 0.75))
    if len(w0):
        fr.box(w0, w1, -0.3, -0.05, 0.0, 0.62, m['paint'], sc, 'ft')
        fr.box(w0, w1, -0.14, -0.12, 0.62, top - 0.55, m['glass'], g, 'f')
        fr.box(w0, w1, -0.14, -0.07, top - 0.55, top - 0.47, m['paint'], sc, 'ftb')
        fr.box(w0, w1, -0.14, -0.12, top - 0.47, top, m['glass'], g * 1.3, 'f')
        wm = (w0 + w1) / 2
        fr.box(wm - 0.03, wm + 0.03, -0.14, -0.07, 0.62, top, m['paint'], sc, 'flr')
        # товар в витрине: светлые пятна за стеклом
        k = np.repeat(np.arange(len(w0)), 3)
        gu = w0[k] + (w1 - w0)[k] * rs.uniform(0.12, 0.88, len(k))
        gw, gh = rs.uniform(0.15, 0.4, len(k)), rs.uniform(0.25, 0.8, len(k))
        fr.box(gu - gw, gu + gw, -0.118, -0.115, 0.7, 0.7 + gh, m['paint'], rs.uniform(0.25, 0.6, (len(k), 1)) * rs.uniform(0.75, 1.0, (len(k), 3)), 'f')
    d0, d1 = a0[isd], a1[isd]
    dm = (d0 + d1) / 2
    fr.box(d0 - 0.3, d0, -1.0, -0.05, 0.0, top, m['paint'], sc, 'r')
    fr.box(d1, d1 + 0.3, -1.0, -0.05, 0.0, top, m['paint'], sc, 'l')
    fr.box(d0, d1, -1.05, -1.0, 0.0, top, m['paint'], sc * 0.6, 'f')
    fr.box(d0, d1, -1.0, -0.05, top, top + 0.2, m['paint'], sc, 'b')
    fr.box(dm - 0.52, dm + 0.52, -1.0, -0.96, 0.0, 2.35, m['paint'], pick(rs, SASH), 'f')
    fr.box(dm - 0.36, dm + 0.36, -0.96, -0.95, 1.05, 2.15, m['glass'], g, 'f')
    fr.box(d0, d1, -1.0, -0.2, -0.05, 0.12, m['stone'], V(0.6, 0.58, 0.54), 'tf')
    # вывеска с «буквами»
    signc = st['signc'] if not office else st['tcol']
    fr.box(0.0, L, -0.3, 0.10, top, sh - 0.30, m['paint'] if not office else st['trim'], signc, 'ftb')
    if not office and L > 3.0:
        nl = int(L * rs.uniform(0.45, 0.8) / 0.27)
        lw = rs.uniform(0.11, 0.24, nl)
        gap = np.where(rs.random(nl) < 0.14, 0.3, 0.07)
        x = np.cumsum(lw + gap) - lw
        x += (L - (x[-1] + lw[-1])) / 2
        hh = rs.uniform(0.3, 0.42)
        zc = (top + sh - 0.30) / 2
        fr.box(x, x + lw, 0.10, 0.112, zc - hh / 2, zc + hh / 2, m['gold'], st['gold'], 'f')
    cm, cc = (st['trim'], st['tcol']) if office else (m['paint'], sc * 0.9)
    fr.box(-0.03, L + 0.03, -0.3, 0.30, sh - 0.30, sh - 0.14, cm, cc, 'ftblr')
    fr.box(-0.03, L + 0.03, -0.3, 0.20, sh - 0.14, sh, cm, cc, 'ftlr')
    # маркизы
    if rs.random() < st['awn'] and len(w0):
        za, zb, yb = top - 0.05, 2.35, float(rs.uniform(1.5, 2.1))
        e0, e1 = (a0 + 0.02, a1 - 0.02) if rs.random() < 0.6 else (np.array([0.1]), np.array([L - 0.1]))
        n = len(e0)
        c = np.stack([np.stack([e0, np.full(n, yb), np.full(n, zb)], 1), np.stack([e1, np.full(n, yb), np.full(n, zb)], 1),
                      np.stack([e1, np.full(n, 0.12), np.full(n, za)], 1), np.stack([e0, np.full(n, 0.12), np.full(n, za)], 1)], 1)
        fr.quad(c, m['awning'], st['awnc'], uv=np.stack([c[..., 0], c[..., 1]], -1))
        fr.box(e0, e1, yb - 0.02, yb, zb - 0.26, zb, m['awning'], st['awnc'], 'fk')
        for a, b in zip(e0, e1):
            fr.tri([(a, 0.12, za), (a, yb, zb), (a, 0.12, zb - 0.05)], m['awning'], st['awnc'])
            fr.tri([(b, 0.12, za), (b, 0.12, zb - 0.05), (b, yb, zb)], m['awning'], st['awnc'])
        px = np.concatenate([e0 + 0.03, e1 - 0.03])
        fr.box(px - 0.012, px + 0.012, yb - 0.05, yb - 0.026, 0.0, zb - 0.2, m['iron'], None, 'fklr')
    return sh


def fire_escape(X, fr, L, st, uc, bw, zlev, fh, rs):
    """Балконы на каждом этаже, перила с прутьями, марши между балконами, спускная лестница."""
    m = X.m
    nb = len(uc)
    b0 = int(rs.integers(max(1, nb - 1)))
    u0 = uc[b0] - bw * 0.42
    u1 = (uc[min(b0 + 1, nb - 1)] + bw * 0.42) if nb > 1 else uc[0] + bw * 0.42
    D, I = 0.95, m['iron']
    z = np.asarray(zlev, dtype=np.float64)
    fr.box(u0, u1, 0.02, D, z - 0.035, z, I, None, 'ftblr')
    for zz in (0.45, 0.9):
        fr.box(u0, u1, D - 0.03, D, z + zz - 0.03, z + zz, I, None, 'fktb')
        fr.box(u0, u0 + 0.03, 0.02, D, z + zz - 0.03, z + zz, I, None, 'lrtb')
        fr.box(u1 - 0.03, u1, 0.02, D, z + zz - 0.03, z + zz, I, None, 'lrtb')
    ub = np.linspace(u0, u1, max(3, int((u1 - u0) / 0.17)))
    UB, ZB = [q.ravel() for q in np.meshgrid(ub, z)]
    fr.box(UB - 0.008, UB + 0.008, D - 0.024, D - 0.008, ZB, ZB + 0.9, I, None, 'fklr')
    yb = np.linspace(0.12, D - 0.1, 5)
    YB, ZB = [q.ravel() for q in np.meshgrid(yb, z)]
    for us in (u0 + 0.008, u1 - 0.022):
        fr.box(us, us + 0.014, YB - 0.008, YB + 0.008, ZB, ZB + 0.9, I, None, 'fklr')
    bk = np.array([u0 + 0.02, u1 - 0.05])
    BK, ZB = [q.ravel() for q in np.meshgrid(bk, z)]
    fr.quad(np.stack([np.stack([BK, np.zeros_like(BK), ZB - 0.7], 1), np.stack([BK, np.full_like(BK, D), ZB - 0.035], 1),
                      np.stack([BK, np.full_like(BK, D - 0.06), ZB - 0.035], 1), np.stack([BK, np.zeros_like(BK), ZB - 0.62], 1)], 1), I)
    for k in range(len(z) - 1):                                               # марши
        d = 1.0 if k % 2 == 0 else -1.0
        ua = (u0 + 0.35) if d > 0 else (u1 - 0.35)
        run = min(1.7, u1 - u0 - 0.7)
        za, zb = z[k], z[k + 1]
        for y in (0.30, 0.74):
            fr.quad([[(ua, y, za - 0.05), (ua + d * run, y, zb - 0.05), (ua + d * run, y, zb + 0.07), (ua, y, za + 0.07)]], I)
        t = (np.arange(1, 11)) / 11.0
        ut = ua + d * run * t
        fr.box(ut - 0.09, ut + 0.09, 0.30, 0.74, za + (zb - za) * t - 0.015, za + (zb - za) * t, I, None, 'tbf')
    zl = z[0]
    us = u1 - 0.45
    for s in (-0.2, 0.2):
        fr.box(us + s - 0.012, us + s + 0.012, D - 0.14, D - 0.116, zl - 2.4, zl, I, None, 'fklr')
    zr = zl - 0.2 - np.arange(8) * 0.29
    fr.box(us - 0.2, us + 0.2, D - 0.135, D - 0.12, zr - 0.012, zr + 0.012, I, None, 'ftb')


def facade(X, fr, L, Hw, st, c, rs):
    m = X.m
    wm, wc, tm, tc = st['wall'], st['wcol'], st['trim'], st['tcol']
    rear = c == 2
    if rear:
        wm, wc = st['side'], st['scol'] * 1.15
    shop = st['shop'] and c in (1, 3) and L >= 3.2
    z0 = storefront(X, fr, L, st, rs) if shop else (0.55 if not rear else 0.3)
    if not shop:
        fr.box(0.0, L, -0.3, 0.04 if not rear else 0.0, 0.0, z0, tm if not rear else wm, tc * 0.8 if not rear else wc, 'ft')
    corn = st['corn_h'] if not rear else 0.25
    use = Hw - z0 - corn - 0.15
    fh0 = st['fh'] if not (st['kind'] == 'office' and rear) else st['fh']
    nf = int(round(use / fh0)) if use > 2.3 else 0
    nb = max(1, int(round(L / st['bw'])))
    bw = L / nb
    pil = st['pil'] and not rear
    ww = (bw - 0.5) if pil else min(st['ww'], bw - 0.7)
    if nf == 0 or ww < 0.55:
        fr.box(0.0, L, -0.3, 0.0, z0, Hw, wm, wc, 'f')
        nf = 0
    else:
        fh = use / nf
        sill = min(0.85, fh * 0.27)
        wh = min(st['wh'] if not pil else fh - 1.0, fh - sill - 0.42)
        uc = (np.arange(nb) + 0.5) * bw
        zs = z0 + np.arange(nf) * fh + sill
        zt = zs + wh
        fr.box(np.concatenate([[0.0], uc + ww / 2]), np.concatenate([uc - ww / 2, [L]]), -0.3, 0.0, z0, Hw, wm, wc, 'f')
        U0, Z0 = np.meshgrid(uc - ww / 2, np.concatenate([[z0], zt]))
        Z1 = np.meshgrid(uc, np.concatenate([zs, [Hw]]))[1]
        fr.box(U0.ravel(), U0.ravel() + ww, -0.3, 0.0, Z0.ravel(), Z1.ravel(), wm, wc, 'f')
        UC, ZS = [q.ravel() for q in np.meshgrid(uc, zs)]
        ZT = ZS + wh
        N = len(UC)
        X.n_win += N
        d = 0.2
        a, b = UC - ww / 2, UC + ww / 2
        fr.box(a - 0.3, a, -d, 0.0, ZS, ZT, wm, wc * 0.85, 'r')
        fr.box(b, b + 0.3, -d, 0.0, ZS, ZT, wm, wc * 0.85, 'l')
        fr.box(a, b, -d, 0.0, ZT, ZT + 0.3, wm, wc * 0.85, 'b')
        fr.box(a, b, -d, 0.0, ZS - 0.3, ZS, tm, tc, 't')
        fr.box(a, b, -d - 0.06, -d - 0.04, ZS, ZT, m['glass'], rs.uniform(0.3, 1.0, (N, 1)) * np.ones((1, 3)), 'f')
        # рамы
        sc, pm = st['sash'], m['paint']
        ys0, ys1 = -d - 0.04, -d
        mid = (ZS + ZT) / 2
        fr.box(a, a + 0.07, ys0, ys1, ZS, ZT, pm, sc, 'f')
        fr.box(b - 0.07, b, ys0, ys1, ZS, ZT, pm, sc, 'f')
        fr.box(a, b, ys0, ys1, ZT - 0.07, ZT, pm, sc, 'f')
        fr.box(a, b, ys0, ys1, ZS, ZS + 0.09, pm, sc, 'ft')
        fr.box(a, b, ys0, ys1 + 0.012, mid - 0.03, mid + 0.03, pm, sc, 'ft')
        if st['muntin']:
            fr.box(UC - 0.017, UC + 0.017, ys0, ys1, ZS, ZT, pm, sc, 'f')
            for q in (0.25, 0.75):
                zq = ZS + wh * q
                fr.box(a, b, ys0, ys1, zq - 0.015, zq + 0.015, pm, sc, 'f')
        sm = rs.random(N) < 0.5                                             # шторы
        if sm.any():
            shh = wh * rs.uniform(0.15, 0.62, int(sm.sum()))
            fr.box(a[sm] + 0.07, b[sm] - 0.07, -d - 0.035, -d - 0.025, ZT[sm] - shh, ZT[sm] - 0.07, pm, st['shadec'], 'f')
        if not rear:
            if st['lintel'] in ('flat', 'hood'):
                fr.box(a - 0.16, b + 0.16, -0.3, 0.04, ZT, ZT + 0.28, tm, tc, 'ftblr')
            if st['lintel'] == 'hood':
                fr.box(a - 0.22, b + 0.22, -0.3, 0.16, ZT + 0.28, ZT + 0.37, tm, tc, 'ftblr')
                for q in (a - 0.16, b + 0.04):
                    fr.box(q, q + 0.12, -0.3, 0.12, ZT + 0.06, ZT + 0.28, tm, tc, 'fblr')
            fr.box(a - 0.12, b + 0.12, -0.3, 0.09, ZS - 0.12, ZS, tm, tc, 'ftblr')
            if st['shutters']:
                gc = V(0.04, 0.10, 0.06)
                fr.box(a - 0.5, a - 0.02, 0.0, 0.04, ZS, ZT, pm, gc, 'ftblr')
                fr.box(b + 0.02, b + 0.5, 0.0, 0.04, ZS, ZT, pm, gc, 'ftblr')
            if st['belt']:
                zb = zs[::st['belt']]
                fr.box(0.0, L, -0.3, 0.06, zb - 0.13, zb, tm, tc, 'ftb')
            if st['kind'] == 'office':
                ub = np.clip(np.arange(nb + 1) * bw, 0.3, L - 0.3)
                fr.box(ub - 0.3, ub + 0.3, -0.3, 0.14, z0, Hw - corn, wm, wc * 0.92, 'flr')
                fr.box(0.0, L, -0.3, 0.2, zs[-1] - 0.5, zs[-1] - 0.2, tm, tc, 'ftb')
            if pil:
                ub = np.clip(np.arange(nb + 1) * bw, 0.12, L - 0.12)
                fr.box(ub - 0.11, ub + 0.11, -0.3, 0.10, z0, Hw - corn, tm, tc, 'flr')
                zl = z0 + np.arange(1, nf) * fh
                fr.box(0.0, L, -0.3, 0.16, zl - 0.2, zl + 0.06, tm, tc, 'ftb')
                fr.box(ub - 0.15, ub + 0.15, -0.3, 0.14, (zs + wh - 0.05)[:, None], (zs + wh + 0.2)[:, None], tm, tc, 'ftblr')
        else:
            fr.box(a - 0.1, b + 0.1, -0.3, 0.02, ZT, ZT + 0.2, wm, wc * 0.7, 'fb')
            fr.box(a - 0.08, b + 0.08, -0.3, 0.06, ZS - 0.1, ZS, tm, tc * 0.8, 'ftblr')
        if st['fire'] and not rear and c == 1 and nf >= 2 and st['kind'] != 'office':
            fire_escape(X, fr, L, st, uc, bw, z0 + np.arange(nf) * fh + 0.32, fh, rs)
    # карниз
    cm, cc = st['cornm'], st['cornc']
    if rear:
        fr.box(0.0, L, -0.32, 0.03, Hw - 0.09, Hw, m['stone'], V(0.6, 0.57, 0.5), 'fb')
    elif st['corn'] == 'plain':
        fr.box(-0.02, L + 0.02, -0.3, 0.22, Hw - 0.34, Hw - 0.14, cm, cc, 'ftblr')
        fr.box(-0.02, L + 0.02, -0.3, 0.32, Hw - 0.14, Hw, cm, cc, 'ftblr')
    else:
        big = st['corn'] == 'stone'
        s = 1.6 if big else st['corn_h'] / 1.0
        fr.box(0.0, L, -0.3, 0.06, Hw - 1.05 * s, Hw - 0.60 * s, cm, cc, 'fb')
        kb = max(2, int(round(L / (0.85 if not big else 0.6))))
        ub = np.linspace(0.14, L - 0.14, kb)
        bwid = 0.07 if not big else 0.09
        fr.box(ub - bwid, ub + bwid, -0.3, 0.40 * s, Hw - 1.0 * s, Hw - 0.55 * s, cm, cc, 'fblr')
        fr.box(-0.05, L + 0.05, -0.3, 0.52 * s, Hw - 0.55 * s, Hw - 0.42 * s, cm, cc, 'ftblr')
        fr.box(-0.08, L + 0.08, -0.3, 0.66 * s, Hw - 0.42 * s, Hw - 0.28 * s, cm, cc, 'ftblr')
        fr.box(0.0, L, -0.3, 0.10, Hw - 0.28 * s, Hw, cm, cc, 'ft')
    return nf


def roof_flat(X, hs, r, H, st, rs, nf):
    m, M = X.m, X.M
    n = len(r)
    par = st['par']
    zr = H - par
    area = 0.5 * abs(float(np.sum(r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1])))
    ri = inset(r, 0.32)
    ai = 0.5 * float(np.sum(ri[:, 0] * np.roll(ri[:, 1], -1) - np.roll(ri[:, 0], -1) * ri[:, 1]))
    tarc = V(1, 1, 1) * float(rs.uniform(0.6, 1.25))
    if ai < 0.3 * area or area < 14:
        M.ngon(np.column_stack([r, np.full(n, H)]), r, m['tar'], tarc)
        return
    o0, o1, i0, i1 = r, np.roll(r, -1, 0), ri, np.roll(ri, -1, 0)
    z = lambda p, h: np.column_stack([p, np.full(len(p), h)])
    M.quads(np.stack([z(o0, H), z(o1, H), z(i1, H), z(i0, H)], 1), np.stack([o0, o1, i1, i0], 1), m['stone'], V(0.55, 0.52, 0.47))
    le = np.hypot(*(i1 - i0).T)
    cu = np.cumsum(le) - le
    M.quads(np.stack([z(i1, zr), z(i0, zr), z(i0, H), z(i1, H)], 1),
            np.stack([np.stack([cu + le, np.full(n, zr)], 1), np.stack([cu, np.full(n, zr)], 1),
                      np.stack([cu, np.full(n, H)], 1), np.stack([cu + le, np.full(n, H)], 1)], 1), st['side'], st['scol'])
    M.ngon(z(ri, zr), ri, m['tar'], tarc)
    # местная система крыши: вдоль уличного (или самого длинного) ребра
    e = np.roll(r, -1, 0) - r
    el = np.hypot(e[:, 0], e[:, 1])
    j = hs['fe'] if hs['fe'] >= 0 else int(np.argmax(el))
    u = e[j] / el[j]
    fr = Fr(M, r[j], u, uo=float(rs.uniform(0, 5)))
    rel = r - r[j]
    a_, b_ = rel @ u, -(rel @ fr.n)
    amin, amax, D = float(a_.min()), float(a_.max()), float(b_.max())
    used = []

    def place(w, d, edge=None, tries=14):
        for _ in range(tries):
            if edge is None:
                a = rs.uniform(amin + w / 2 + 0.5, max(amin + w / 2 + 0.6, amax - w / 2 - 0.5))
            else:
                a = (amin + 0.45 + w / 2) if edge < 0 else (amax - 0.45 - w / 2)
            b = rs.uniform(d / 2 + 0.6, max(d / 2 + 0.7, D - d / 2 - 0.6))
            cx = np.array([a - w / 2, a + w / 2, a + w / 2, a - w / 2])
            cy = np.array([b - d / 2, b - d / 2, b + d / 2, b + d / 2])
            wp = fr.W(cx, -cy, 0.0)
            if not inside(ri, wp[:, 0], wp[:, 1]).all():
                continue
            if any(abs(a - q[0]) < (w + q[2]) / 2 + 0.3 and abs(b - q[1]) < (d + q[3]) / 2 + 0.3 for q in used):
                continue
            used.append((a, b, w, d))
            return a, b
        return None

    big = hs['k'] == 1 and area > 250
    # лестничная будка
    if nf >= 3 or big:
        for _ in range(1 if not big else 1 + int(area / 700)):
            p = place(2.4, 3.2)
            if p:
                a, b = p
                hb = float(rs.uniform(2.3, 2.8))
                fr.box(a - 1.2, a + 1.2, -b - 1.6, -b + 1.6, zr, zr + hb, st['side'], st['scol'] * 1.1, 'fklr')
                fr.box(a - 1.3, a + 1.3, -b - 1.7, -b + 1.7, zr + hb, zr + hb + 0.1, m['tar'], tarc * 0.8, 'fklrt')
                fr.box(a - 0.45, a + 0.45, -b + 1.6, -b + 1.62, zr, zr + 2.0, m['paint'], pick(rs, SASH), 'f')
    # бак
    if (H >= 19 and rs.random() < 0.45) or big:
        for _ in range(1 if not big else 1 + int(area / 900)):
            p = place(3.4, 3.4)
            if p:
                a, b = p
                hl = float(rs.uniform(1.4, 2.6))
                rt = float(rs.uniform(1.25, 1.6))
                ht = float(rs.uniform(2.6, 3.3))
                lu = np.array([a - 1.05, a + 0.93, a - 1.05, a + 0.93])
                lb = np.array([b - 1.05, b - 1.05, b + 0.93, b + 0.93])
                fr.box(lu, lu + 0.12, -lb - 0.12, -lb, zr, zr + hl, m['iron'], None, 'fklr')
                fr.box(a - 1.45, a + 1.45, -b - 1.45, -b + 1.45, zr + hl, zr + hl + 0.12, m['tankwood'], V(0.6, 0.55, 0.5), 'fklrtb')
                c = fr.W(a, -b, 0.0)
                tw = V(1, 1, 1) * float(rs.uniform(0.55, 1.0))
                prism(M, c[0], c[1], rt, zr + hl + 0.12, zr + hl + 0.12 + ht, 14, m['tankwood'], tw, cap=False)
                for q in (0.12, 0.38, 0.64, 0.9):
                    prism(M, c[0], c[1], rt + 0.02, zr + hl + 0.12 + ht * q, zr + hl + 0.17 + ht * q, 14, m['iron'], None, cap=False)
                prism(M, c[0], c[1], rt + 0.15, zr + hl + 0.12 + ht, zr + hl + 0.12 + ht + 0.75, 14, m['tin'], V(0.5, 0.5, 0.5), r1=0.05, cap=False)
    # фонарь
    for _ in range(int(rs.random() < 0.6) + (int(area / 400) if big else 0)):
        p = place(1.4, 2.2)
        if p:
            a, b = p
            fr.box(a - 0.7, a + 0.7, -b - 1.1, -b + 1.1, zr, zr + 0.35, m['paint'], V(0.08, 0.08, 0.08), 'fklr')
            z0_, z1_ = zr + 0.35, zr + 0.8
            fr.quad([[(a - 0.7, -b + 1.1, z0_), (a + 0.7, -b + 1.1, z0_), (a + 0.7, -b, z1_), (a - 0.7, -b, z1_)],
                     [(a + 0.7, -b - 1.1, z0_), (a - 0.7, -b - 1.1, z0_), (a - 0.7, -b, z1_), (a + 0.7, -b, z1_)]], m['skyglass'])
            fr.tri([(a - 0.7, -b + 1.1, z0_), (a - 0.7, -b, z1_), (a - 0.7, -b - 1.1, z0_)], m['skyglass'])
            fr.tri([(a + 0.7, -b + 1.1, z0_), (a + 0.7, -b - 1.1, z0_), (a + 0.7, -b, z1_)], m['skyglass'])
    # трубы
    nch = 2 + int(area / 110)
    for i in range(min(nch, 14)):
        p = place(0.9, 0.6, edge=(-1 if i % 2 == 0 else 1) if (hs['k'] == 0 and i < 4) else None)
        if p:
            a, b = p
            hc = float(rs.uniform(1.0, 1.9)) + par
            fr.box(a - 0.45, a + 0.45, -b - 0.3, -b + 0.3, zr, zr + hc, st['side'], st['scol'] * 0.9, 'fklr')
            fr.box(a - 0.52, a + 0.52, -b - 0.37, -b + 0.37, zr + hc, zr + hc + 0.1, m['stone'], V(0.4, 0.38, 0.35), 'fklrtb')
            pu = np.array([a - 0.24, a + 0.04])
            fr.box(pu, pu + 0.2, -b - 0.1, -b + 0.1, zr + hc + 0.1, zr + hc + 0.42, m['paint'], V(0.36, 0.14, 0.08), 'fklrt')
    for _ in range(int(rs.integers(0, 3))):                                  # люк, вытяжки
        p = place(0.8, 0.8)
        if p:
            a, b = p
            fr.box(a - 0.4, a + 0.4, -b - 0.4, -b + 0.4, zr, zr + 0.3, m['tin'], V(0.25, 0.25, 0.25), 'fklrt')
    if st['kind'] == 'office' and rs.random() < 0.7:                         # флагшток
        c = fr.W((amin + amax) / 2, -1.2, 0.0)
        prism(M, c[0], c[1], 0.07, H, H + 9.0, 6, m['paint'], V(0.6, 0.58, 0.5), r1=0.04)
        prism(M, c[0], c[1], 0.14, H + 9.0, H + 9.25, 6, m['gold'], GOLD[0])


def roof_pitched(X, hs, r, H, He, st, rs, L, D, fr):
    """Двускатная крыша старого дома: конёк вдоль улицы, слуховые окна, трубы у торцов."""
    m = X.m
    Hr = H
    ov = 0.22
    sc = V(1, 1, 1) * float(rs.uniform(0.6, 1.0))
    sl = math.hypot(D / 2 + ov, Hr - He)
    c = np.array([[(-0.05, ov, He - 0.08), (L + 0.05, ov, He - 0.08), (L + 0.05, -D / 2, Hr), (-0.05, -D / 2, Hr)],
                  [(L + 0.05, -D - ov, He - 0.08), (-0.05, -D - ov, He - 0.08), (-0.05, -D / 2, Hr), (L + 0.05, -D / 2, Hr)]])
    uv = np.array([[(0, 0), (L, 0), (L, sl), (0, sl)], [(L, 0), (0, 0), (0, sl), (L, sl)]], dtype=np.float64)
    uv[..., 0] += fr.uo
    fr.quad(c, m['slate'], sc, uv=uv)
    fr.tri([(0.0, 0.0, He), (0.0, -D / 2, Hr), (0.0, -D, He)], st['side'], st['scol'])
    fr.tri([(L, 0.0, He), (L, -D, He), (L, -D / 2, Hr)], st['side'], st['scol'])
    nd = max(1, int(L / 2.6))
    ud = (np.arange(nd) + 0.5) * L / nd
    yf = -D * 0.14
    zs = He + (ov - yf) / (D / 2 + ov) * (Hr - He)
    for side in (1, -1):
        y0, y1 = (yf - 1.5, yf) if side > 0 else (-D - yf, -D - yf + 1.5)
        fr.box(ud - 0.55, ud + 0.55, y0, y1, zs, zs + 1.25, m['paint'], st['sash'] * 0.8 + 0.1, 'fklr')
        fr.box(ud - 0.62, ud + 0.62, y0 - 0.05, y1 + 0.05, zs + 1.25, zs + 1.33, m['slate'], sc, 'fklrt')
        yg = y1 + 0.005 if side > 0 else y0 - 0.005
        fr.box(ud - 0.38, ud + 0.38, yg - 0.004, yg, zs + 0.2, zs + 1.1, m['glass'], None, 'f' if side > 0 else 'k')
    for a in (0.12, L - 0.92):
        hc = float(rs.uniform(1.0, 1.6))
        fr.box(a, a + 0.8, -D / 2 - 0.3, -D / 2 + 0.3, Hr - 1.2, Hr + hc, st['side'], st['scol'] * 0.9, 'fklr')
        fr.box(a - 0.06, a + 0.86, -D / 2 - 0.36, -D / 2 + 0.36, Hr + hc, Hr + hc + 0.1, m['stone'], V(0.4, 0.38, 0.35), 'fklrtb')


def house(X, hs, rs):
    r = np.array(hs['r'], dtype=np.float64)
    n, H = len(r), float(hs['h'])
    st = style(hs, rs, X.m)
    e = np.roll(r, -1, 0) - r
    el = np.hypot(e[:, 0], e[:, 1])
    pitched, He, D, frp = False, H, 0.0, None
    if st['roof'] == 'pitched' and n == 4 and hs['fe'] >= 0:
        j = hs['fe']
        u = e[j] / el[j]
        nrm = np.array((u[1], -u[0]))
        D = float(-((r[(j + 2) % 4] - r[j]) @ nrm))
        He = H - min(D * 0.3, 3.4)
        pitched = He > 5.5 and D > 6
        if pitched:
            frp = Fr(X.M, r[j], u, uo=float(rs.uniform(0, 7)))
    st['roof'] = 'pitched' if pitched else 'flat'
    Hw = He if pitched else H
    nf = 0
    for j in range(n):
        if el[j] < 0.05:
            continue
        fr = Fr(X.M, r[j], e[j] / el[j], uo=float(rs.uniform(0, 7)))
        c = hs['e'][j]
        if c == 0 or el[j] < 2.6:
            fr.box(0.0, el[j], -0.3, 0.0, 0.0, Hw, st['side'], st['scol'], 'f')
        else:
            nf = max(nf, facade(X, fr, float(el[j]), Hw, st, c, rs))
    if pitched:
        roof_pitched(X, hs, r, H, He, st, rs, float(el[hs['fe']]), D, frp)
    else:
        roof_flat(X, hs, r, H, st, rs, nf)
    X.n_house += 1
