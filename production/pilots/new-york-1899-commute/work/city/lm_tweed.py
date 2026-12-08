"""Tweed Courthouse (суд округа Нью-Йорк; Келлум, 1861–1872, южное крыло Эйдлица 1877–1881) — подробная модель на 1899 год.

По источникам (Википедия «Tweed Courthouse»):
- итальянский стиль; низкий гранитный цоколь, нижний этаж (бывший подвал) рустован, над ним три этажа и полуэтаж-аттик;
- облицовка — туккахойский мрамор, светлый; южное крыло Эйдлица — тёсаный камень того же цвета, романский дух:
  арочные окна внизу, сдвоенные арочные на 2-м и 4-м этажах, лиственный пояс на 3-м;
- главный вход с Chambers Street (север): портик из четырёх коринфских колонн во всю высоту над центральной осью
  шириной в три окна, треугольный фронтон, широкая гранитная лестница (снесена в 1940-х — в 1899 году была);
- коринфский антаблемент по северу, западу и востоку; простые треугольные фронтоны над центром восточного и западного фасадов;
- окна с карнизами-сандриками и подоконниками; над октагональной ротондой — многогранный световой фонарь (купол Келлума не построен).
Приблизительно: высоты ярусов, шаг окон, вид сандриков (чередование треугольных и лучковых — по общему виду),
пилястры, форма и высота светового фонаря, трубы. Высота и пятно — из данных сцены."""
import math
import numpy as np
from dkit import Fr, prism, inset, flat
import landmarks as LM
import lm_chtw_kit as K

V = K.V


def build(M, m, civ):
    r = LM.ccw(civ['r'])
    MW, MT = (m['lime'], V(0.92, 0.91, 0.88)), (m['lime'], V(0.98, 0.97, 0.94))
    m.setdefault('chtw_marble', flat('chtw_marble', color=(0.70, 0.64, 0.54), rough=0.85, var=0.08, soot=0.25, ground=0.2))
    MS = (m['chtw_marble'], V(0.88, 0.84, 0.76))
    GR = (m['granite'], V(0.78, 0.77, 0.74))
    G = m['glass']
    sash = (m['paint'], V(0.30, 0.27, 0.22))
    RF = (m['tin'], V(0.33, 0.34, 0.34))
    IR = (m['iron'], None)
    U = np.array((0.856, -0.517))
    best = max(LM.edges(r), key=lambda q: q[3] * (abs(q[2] @ U) > 0.98))
    U = best[2] if best[2] @ U > 0 else -best[2]
    Vv = np.array((-U[1], U[0]))                       # на север, к Chambers Street
    c = r.mean(axis=0)
    P = lambda u, v: c + U * u + Vv * v
    loc = lambda p: np.array(((p - c) @ U, (p - c) @ Vv))
    ang = math.atan2(U[1], U[0])
    rl = np.array([loc(p) for p in r])
    vn = float(rl[:, 1].max())
    vs = float(rl[:, 1].min())
    # центральный северный ризалит (≈ u −9…7.5, v ≈ 22)
    nc = rl[(rl[:, 1] > vn - 1.5) & (np.abs(rl[:, 0]) < 12)]
    n_u0, n_u1, n_v = float(nc[:, 0].min()), float(nc[:, 0].max()), float(nc[:, 1].max())
    sc_ = rl[rl[:, 1] < vs + 1.0]
    s_u0, s_u1 = float(sc_[:, 0].min()), float(sc_[:, 0].max())
    s_v1 = float(np.min(rl[(rl[:, 1] > vs + 5) & (np.abs(rl[:, 0] - s_u0) < 0.5), 1])) if np.any((rl[:, 1] > vs + 5) & (np.abs(rl[:, 0] - s_u0) < 0.5)) else vs + 14

    Z0, Z1, Z2, Z3, ZE = 0.0, 4.0, 9.4, 14.2, 18.4
    ZT = ZE + 1.8
    for j, o, u, L in LM.edges(r):
        fr = Fr(M, o, u, uo=j * 3.7)
        n = np.array((u[1], -u[0]))
        mid = loc(o + u * L / 2)
        south = mid[1] < s_v1 + 0.3 and abs(mid[0]) < 11.5
        north_c = float(n @ Vv) > 0.7 and abs(mid[1] - n_v) < 0.4 and abs(mid[0] - (n_u0 + n_u1) / 2) < 3
        seed = j * 17 + 3
        fr.box(-0.1, L + 0.1, -0.3, 0.22, 0.0, 0.6, *GR, 'ftlr')                       # гранитный цоколь
        if L < 2.5:
            fr.box(0, L, -0.45, 0, 0.6, ZE, *MW, 'f')
            K.entablature(fr, 0, L, ZE, 1.8, MT, proj=0.9)
            continue
        nb = max(1, int(round(L / 3.0)))
        bw = L / nb
        uc = (np.arange(nb) + 0.5) * bw
        if south:
            _eidlitz(M, m, fr, L, uc, MW, MT, G, sash, seed, Z1, Z2, Z3, ZE)
            continue
        # нижний этаж: руст, окна с архитравом
        K.walls(fr, L, 0.6, Z1, uc, 1.2, 1.3, 3.2, MW, G, sash=sash, seed=seed, rust=0.42)
        K.surround(fr, uc, 1.2, 1.3, 3.2, MT, key=True, bw=0.18)
        fr.box(-0.12, L + 0.12, -0.3, 0.22, Z1 - 0.35, Z1, *MT, 'ftblr')
        # второй этаж: сандрики, у северного ризалита — двери под портиком
        if north_c:
            K.walls(fr, L, Z1, Z2, uc, 1.8, Z1 + 0.02, Z1 + 4.4, MW, G, sash=sash, seed=seed + 1)
            DR = (m['paint'], V(0.25, 0.16, 0.09))
            fr.box(uc - 0.9, uc + 0.9, -0.33, -0.30, Z1, Z1 + 4.4, *DR, 'f')
            for zz in (Z1 + 0.5, Z1 + 2.3):
                for sg in (-1, 1):
                    fr.box(uc + sg * 0.45 - 0.33, uc + sg * 0.45 + 0.33, -0.30, -0.27, zz, zz + 1.5, m['paint'], V(0.18, 0.11, 0.06), 'ftblr')
            K.surround(fr, uc, 1.8, Z1 + 0.02, Z1 + 4.4, MT, key=False, sill=False, cornice=True, ped='tri')
        else:
            K.walls(fr, L, Z1, Z2, uc, 1.4, Z1 + 1.0, Z1 + 3.9, MW, G, sash=sash, seed=seed + 1)
            if len(uc) > 1:
                K.surround(fr, uc[0::2], 1.4, Z1 + 1.0, Z1 + 3.9, MT, key=False, ped='tri')
                K.surround(fr, uc[1::2], 1.4, Z1 + 1.0, Z1 + 3.9, MT, key=False, ped='seg')
            else:
                K.surround(fr, uc, 1.4, Z1 + 1.0, Z1 + 3.9, MT, key=False, ped='tri')
        fr.box(-0.08, L + 0.08, -0.3, 0.16, Z2 - 0.25, Z2, *MT, 'ftblr')
        # третий этаж: арочные окна с замковым камнем
        K.walls(fr, L, Z2, Z3, uc, 1.3, Z2 + 0.9, Z2 + 3.0, MW, G, kind='arch', sash=sash, seed=seed + 2)
        K.surround(fr, uc, 1.3, Z2 + 0.9, Z2 + 3.0, MT, 'arch', bw=0.2)
        fr.box(-0.08, L + 0.08, -0.3, 0.16, Z3 - 0.25, Z3, *MT, 'ftblr')
        # четвёртый этаж: прямые окна с карнизом
        K.walls(fr, L, Z3, ZE, uc, 1.25, Z3 + 0.8, Z3 + 3.0, MW, G, sash=sash, seed=seed + 3)
        K.surround(fr, uc, 1.25, Z3 + 0.8, Z3 + 3.0, MT, key=False, cornice=True)
        # пилястры коринфского ордера между осями (через этажи 2–4)
        ub = np.clip(np.arange(nb + 1) * bw, 0.32, L - 0.32)
        K.pilasters(fr, ub, Z1, ZE, 0.6, 0.12, 'corinthian', MT)
        K.entablature(fr, 0, L, ZE, 1.8, MT, proj=0.95)
        # аттик-парапет
        fr.box(-0.0, L, -0.45, 0.0, ZT, ZT + 1.0, *MW, 'ft')
        fr.box(-0.05, L + 0.05, -0.45, 0.06, ZT + 1.0, ZT + 1.15, *MT, 'ftblr')
        # фронтон над центром западного/восточного фасада
        va, vb_ = float(loc(o)[1]), float(loc(o + u * L)[1])
        if abs(float(n @ U)) > 0.7 and min(va, vb_) < -2 and max(va, vb_) > 2:
            pw = 3 * bw + 1.0
            u0 = L * (0.0 - va) / (vb_ - va) - pw / 2
            K.pediment(fr, u0, u0 + pw, ZT, 2.6, 0.45, 0.9, *MT)

    # ---------------------------------------------------------------- кровля
    LM.roof_cap(M, m, inset(r, 0.3), ZT + 0.3, *RF)
    # световой фонарь над ротондой: восьмигранник
    cc = P((n_u0 + n_u1) / 2, -1.0)
    cx, cy = float(cc[0]), float(cc[1])
    Rb = 9.0
    rot = ang + math.pi / 8
    zr = ZT + 0.3
    prism(M, cx, cy, Rb, zr, zr + 1.4, 8, *MW, rot=rot)                         # барабан
    prism(M, cx, cy, Rb + 0.25, zr + 1.4, zr + 1.7, 8, *MT, rot=rot)
    ring = [(cx + Rb * math.cos(rot + k * math.pi / 4), cy + Rb * math.sin(rot + k * math.pi / 4)) for k in range(8)]
    ring = LM.ccw(np.array(ring))
    for j, o, u, L in LM.edges(ring):
        fr = Fr(M, o, u)
        fr.box(L / 2 - 2.6, L / 2 + 2.6, -0.1, 0.05, zr + 0.3, zr + 1.2, G, V(0.45, 0.47, 0.5), 'f')
    # пирамидальный стеклянный скат с железными рёбрами и верхний фонарик
    rr0 = ring
    rr1 = (ring - [cx, cy]) * 0.42 + [cx, cy]
    zt0, zt1 = zr + 1.7, zr + 4.3
    LM.frustum(M, rr0, zt0, rr1, zt1, m['skyglass'], None)
    for k in range(8):
        K.tubes(M, [(*rr0[k], zt0 + 0.05)], [(*rr1[k], zt1 + 0.05)], 0.09, 5, *RF)
    prism(M, cx, cy, Rb * 0.42 + 0.05, zt1, zt1 + 0.3, 8, *RF, rot=rot)
    prism(M, cx, cy, 2.6, zt1 + 0.3, zt1 + 1.6, 8, m['skyglass'], None, rot=rot, cap=False)
    for k in range(8):
        a = rot + k * math.pi / 4
        K.tubes(M, [(cx + 2.62 * math.cos(a), cy + 2.62 * math.sin(a), zt1 + 0.3)], [(cx + 2.62 * math.cos(a), cy + 2.62 * math.sin(a), zt1 + 1.6)], 0.08, 5, *RF)
    prism(M, cx, cy, 2.9, zt1 + 1.6, zt1 + 1.85, 8, *RF, rot=rot)
    prism(M, cx, cy, 2.9, zt1 + 1.85, zt1 + 2.9, 8, *RF, r1=0.25, rot=rot)
    K.lathe_many(M, [cx], [cy], [(0.25, zt1 + 2.9), (0.3, zt1 + 3.1), (0.0, zt1 + 3.5)], 8, m['gilt'], V(0.8, 0.68, 0.42))
    # трубы
    CH = (m['lime'], V(0.9, 0.89, 0.86))
    for uu, vv in ((-33, -18), (-33, 16), (31, -18), (31, 16), (-15, 12), (14, 12), (-15, -14), (14, -14)):
        p = P(uu, vv)
        K.chimney(M, p[0], p[1], ZT + 0.3, ZT + 3.6, 1.4, 0.8, ang, *CH, MT)

    # ---------------------------------------------------------------- северный портик и лестница
    dp = 4.6
    pu0, pu1 = n_u0 - 0.3, n_u1 + 0.3
    Lp = pu1 - pu0
    # бока: левый (наружу −U) идёт от лица к стене, правый (наружу +U) — от стены к лицу
    fl = Fr(M, P(pu0, n_v + dp), -Vv)
    fr_ = Fr(M, P(pu1, n_v), Vv)
    # лицо портика: направление −U даёт нормаль +Vv (на север)
    fpf = Fr(M, P(pu1, n_v + dp), -U)
    fpf.box(0, Lp, -dp, 0, 0.0, Z1, *GR, 'ftlr')                                        # подиум
    fpf.box(-0.12, Lp + 0.12, -dp, 0.15, Z1 - 0.3, Z1, *MT, 'ftlr')
    for k in range(9):
        fpf.box(0, Lp, 0, 0.012, 0.42 * (k + 1) - 0.04, 0.42 * (k + 1), GR[0], np.asarray(GR[1]) * 0.5, 'ftb')
    D = 1.3
    for q in np.linspace(1.0, Lp - 1.0, 4):
        p = fpf.W(q, -1.0, 0.0)
        K.column(M, p[0], p[1], Z1, ZE - Z1, D, 'corinthian', *MS, ang)
    fpf.box(0, Lp, -dp, 0, ZE, ZE + 1.8, *MW, 'b')
    K.entablature(fpf, 0, Lp, ZE, 1.8, MT, proj=0.95)
    K.entablature(fl, 0, dp, ZE, 1.8, MT, proj=0.95, ends='')
    K.entablature(fr_, 0, dp, ZE, 1.8, MT, proj=0.95, ends='')
    fpf.box(-0.9, Lp + 0.9, -dp, 0.9, ZT - 0.02, ZT, *MT, 't')
    zp = K.pediment(fpf, -0.95, Lp + 0.95, ZT, 3.6, 0.55, 1.0, *MT)
    # кровля фронтона (двускатная назад к стене)
    a0, a1 = fpf.W(-0.95, 1.0, ZT + 0.55), fpf.W(Lp + 0.95, 1.0, ZT + 0.55)
    b0, b1 = fpf.W(-0.95, -dp - 0.5, ZT + 0.55), fpf.W(Lp + 0.95, -dp - 0.5, ZT + 0.55)
    tA, tB = fpf.W(Lp / 2, 1.0, ZT + 4.15), fpf.W(Lp / 2, -dp - 0.5, ZT + 4.15)
    M.quads(np.array([[a0, tA, tB, b0], [a1, b1, tB, tA]]), np.zeros((2, 4, 2)), *RF)
    # тимпан: круглое окно-медальон
    th = np.linspace(0, 2 * math.pi, 17)
    p = np.column_stack([Lp / 2 + 0.7 * np.cos(th), np.full(17, 0.95), ZT + 1.6 + 0.7 * np.sin(th)])
    M.ngon(fpf.W(p[:-1, 0], p[:-1, 1], p[:-1, 2]), p[:-1, [0, 2]], *MT)
    # лестница: 12 ступеней вниз от площадки портика
    yb = K.stair(fpf, 0.6, Lp - 0.6, 0.0, 0.0, Z1, 12, 0.36, *GR, widen=0.05)
    for ue in (0.6 - 0.05 * 12 - 1.0, Lp - 0.6 + 0.05 * 12):
        fpf.box(ue, ue + 1.0, 0.0, yb, 0.0, 1.1, *GR, 'ftlr')
        fpf.box(ue - 0.06, ue + 1.06, -0.06, yb + 0.06, 1.1, 1.25, *GR, 'ftblr')
        for yy in (yb - 0.5,):
            p = fpf.W(ue + 0.5, yy, 0.0)
            K.lamp(M, p[0], p[1], 1.25, 3.6, IR, (m['paint'], V(0.95, 0.93, 0.82)))


def _eidlitz(M, m, fr, L, uc, W, T, G, sash, seed, Z1, Z2, Z3, ZE):
    """Южное крыло Эйдлица: романские арки, сдвоенные арочные окна с колонками, лиственный пояс, аркатурный фриз."""
    RS = (m['stone'], V(0.86, 0.62, 0.52))                 # красноватый камень поясов и клинчатых камней
    K.walls(fr, L, 0.6, Z1, uc, 1.4, 1.0, 2.8, W, G, kind='arch', sash=sash, seed=seed)
    K.surround(fr, uc, 1.4, 1.0, 2.8, RS, 'arch', bw=0.3, key=False)
    fr.box(-0.1, L + 0.1, -0.3, 0.2, Z1 - 0.4, Z1, *T, 'ftblr')
    for z0, z1, zs, zh in ((Z1, Z2, Z1 + 1.0, Z1 + 3.6), (Z3, ZE, Z3 + 0.6, Z3 + 2.6)):
        # сдвоенные арочные окна под общей аркой
        ua = np.sort(np.concatenate([uc - 0.42, uc + 0.42]))
        K.walls(fr, L, z0, z1, ua, 0.7, zs, zh, W, G, kind='arch', sash=sash, seed=seed + int(z0))
        K.surround(fr, uc, 1.9, zs, zh + 0.35, RS, 'arch', bw=0.25, key=False, sill=True)
        for q in uc:
            p = fr.W(q, 0.12, 0.0)
            K.lathe_many(M, [p[0]], [p[1]], [(0.11, zs), (0.11, zs + 0.1), (0.07, zs + 0.15), (0.06, zh - 0.15), (0.12, zh), (0.12, zh + 0.1), (0.0, zh + 0.1)], 8, *T)
    # третий этаж: прямые окна и лиственный пояс
    K.walls(fr, L, Z2, Z3, uc, 1.3, Z2 + 0.9, Z2 + 3.2, W, G, sash=sash, seed=seed + 9)
    K.surround(fr, uc, 1.3, Z2 + 0.9, Z2 + 3.2, T, key=False, bw=0.16)
    fr.box(-0.08, L + 0.08, -0.3, 0.18, Z2 - 0.45, Z2, *RS, 'ftblr')
    kb = max(2, int(L / 0.5))
    ul = (np.arange(kb) + 0.5) * L / kb
    fr.box(ul - 0.17, ul + 0.17, 0.18, 0.28, Z2 - 0.4, Z2 - 0.08, *T, 'ftblr')     # «листья»
    fr.box(-0.08, L + 0.08, -0.3, 0.18, Z3 - 0.4, Z3, *RS, 'ftblr')
    # аркатурный фриз на консолях и карниз
    na = max(2, int(L / 0.9))
    ua = (np.arange(na) + 0.5) * L / na
    fr.box(0, L, -0.3, 0.12, ZE, ZE + 1.0, *W, 'f')
    fr.box(ua - 0.1, ua + 0.1, 0.12, 0.3, ZE + 0.1, ZE + 0.45, *T, 'fblr')
    th = np.linspace(0, math.pi, 7)
    for q in ua[:-1]:
        cxa = q + L / na / 2
        ra = L / na / 2 - 0.1
        x, z = cxa + ra * np.cos(th), ZE + 0.45 + ra * np.sin(th) * 0.9
        qd = np.stack([np.column_stack([x[:-1], np.full(6, 0.3), z[:-1]]), np.column_stack([x[1:], np.full(6, 0.3), z[1:]]),
                       np.column_stack([x[1:], np.full(6, 0.3), z[1:] + 0.12]), np.column_stack([x[:-1], np.full(6, 0.3), z[:-1] + 0.12])], 1)
        fr.quad(qd[:, ::-1], *T)
    fr.box(-0.6, L + 0.6, -0.3, 0.75, ZE + 1.0, ZE + 1.35, *T, 'ftblr')
    fr.box(-0.6, L + 0.6, -0.3, 0.8, ZE + 1.35, ZE + 1.8, *RS, 'ftblr')
    fr.box(0, L, -0.45, 0.0, ZE + 1.8, ZE + 2.8, *W, 'ft')
    fr.box(-0.05, L + 0.05, -0.45, 0.06, ZE + 2.8, ZE + 2.95, *T, 'ftblr')
