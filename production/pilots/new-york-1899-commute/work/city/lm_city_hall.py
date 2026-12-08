"""New York City Hall (Mangin и McComb-мл., 1803–1812) — подробная модель на 1899 год.

По источникам (Википедия «New York City Hall», общеизвестные фото конца XIX века):
- французский ренессанс + федеральный стиль; центральная часть и два выступающих вперёд крыла, два этажа;
- одноэтажный портик с ионическими колоннами, над ним балкон с балюстрадой, широкая лестница к парку;
- нижний этаж — ионический ордер и арочные окна, верхний — коринфский; по крыше балюстрада;
- над центром — купол-башня с часами на четыре стороны и статуей Правосудия (с весами, без повязки);
- фасад и бока — светлый массачусетский мрамор, задняя (северная) стена — бурый песчаник (облицована мрамором лишь в 1950-х).
Приблизительно (по общему виду, без обмеров): число и шаг колонн портика (здесь 4 пары), высоты ярусов, вид
гирлянд над окнами второго этажа, форма и ярусы купола, трубы и флагштоки (места условные), фонари-торшеры у лестницы.
Высота и пятно — из данных сцены (civ), пропорции подогнаны под них."""
import math
import numpy as np
from dkit import Fr, prism, inset
import landmarks as LM
import lm_chtw_kit as K

V = K.V


def build(M, m, civ):
    r = LM.ccw(civ['r'])
    MW, MT = (m['lime'], V(1.0, 0.98, 0.93)), (m['lime'], V(1.0, 1.0, 0.97))       # мрамор: стена и обломы
    BW, BT = (m['brown'], V(0.92, 0.86, 0.8)), (m['brown'], V(1.0, 0.93, 0.86))     # бурый песчаник сзади
    G = m['glass']
    sash = (m['paint'], V(0.86, 0.85, 0.8))
    CU = (m['tin'], V(0.42, 0.60, 0.52))          # медь с патиной
    IR = (m['iron'], None)
    from dkit import flat
    m.setdefault('chtw_marble', flat('chtw_marble', color=(0.70, 0.64, 0.54), rough=0.85, var=0.08, soot=0.25, ground=0.2))
    MS = (m['chtw_marble'], V(0.90, 0.86, 0.78))     # гладкий мрамор колонн и точёных деталей
    # местная система: U вдоль главного фасада (на восток-юго-восток), Vv — назад (на север-северо-восток)
    e = [(o, u, L) for j, o, u, L in LM.edges(r)]
    U = np.array((0.834, -0.552))
    best = max(e, key=lambda q: q[2] * (abs(q[1] @ U) > 0.98))
    U = best[1] if best[1] @ U > 0 else -best[1]
    Vv = np.array((-U[1], U[0]))
    c = r.mean(axis=0)
    P = lambda u, v: c + U * u + Vv * v
    loc = lambda p: np.array(((p - c) @ U, (p - c) @ Vv))
    ang = math.atan2(U[1], U[0])
    rl = np.array([loc(p) for p in r])
    vf = float(rl[:, 1].min())                      # линия крыльев спереди (≈ −14.2)
    cf = rl[(rl[:, 1] < vf + 4.5) & (rl[:, 1] > vf + 1.5) & (np.abs(rl[:, 0]) < 12)]
    v_ctr = float(cf[:, 1].min()) if len(cf) else vf + 3.0         # лицо центра (≈ −11.2)
    u_c0, u_c1 = float(cf[:, 0].min()), float(cf[:, 0].max())       # края центрального ризалита
    uc_mid = (u_c0 + u_c1) / 2

    Z_B, Z_1, Z_E1, Z_2, Z_E2, Z_T = 0.0, 2.0, 7.6, 8.6, 13.6, 15.0
    # ---------------------------------------------------------------- стены по контуру
    for j, o, u, L in LM.edges(r):
        fr = Fr(M, o, u, uo=j * 3.7)
        n = np.array((u[1], -u[0]))
        mid = loc(o + u * L / 2)
        back = float(n @ Vv) > 0.7
        W, T = (BW, BT) if back else (MW, MT)
        portico = float(n @ Vv) < -0.7 and abs(mid[1] - v_ctr) < 0.5 and abs(mid[0] - uc_mid) < 4
        if L < 2.6:
            fr.box(0, L, -0.45, 0, 0, Z_E2, *W, 'f')
            K.entablature(fr, 0, L, Z_E1, 1.0, T, modil=False)
            K.entablature(fr, 0, L, Z_E2, 1.4, T)
            continue
        nb = max(1, int(round(L / 3.3)))
        bw = L / nb
        uc = (np.arange(nb) + 0.5) * bw
        seed = j * 31 + 7
        # цоколь: руст и низкие окна
        if portico:
            fr.box(0, L, -0.45, 0, Z_B, Z_1, *W, 'f')
        else:
            K.walls(fr, L, Z_B, Z_1, uc, 0.9, 0.55, 1.55, W, G, sash=sash, seed=seed, rust=0.4)
            fr.box(uc - 0.62, uc + 0.62, -0.05, 0.06, 0.38, 0.55, *T, 'ftblr')
        fr.box(-0.12, L + 0.12, -0.3, 0.16, Z_1 - 0.22, Z_1, *T, 'ftblr')     # пояс над цоколем
        fr.box(-0.08, L + 0.08, -0.3, 0.1, 0.0, 0.35, *T, 'ftlr')               # цокольный облом
        # первый этаж: ионические пилястры, арочные окна (у портика — двери)
        if portico:
            K.walls(fr, L, Z_1, Z_E1, uc, 1.7, Z_1 + 0.02, 5.4, W, G, kind='arch', sash=sash, seed=seed + 1)
            DR = (m['paint'], V(0.22, 0.15, 0.10))
            fr.box(uc - 0.85, uc + 0.85, -0.33, -0.30, Z_1, 4.7, *DR, 'f')                                 # двустворчатые двери
            fr.box(uc - 0.04, uc + 0.04, -0.30, -0.27, Z_1, 4.7, *DR, 'f')
            for zz in (2.5, 3.6):
                for sg in (-1, 1):
                    fr.box(uc + sg * 0.45 - 0.3, uc + sg * 0.45 + 0.3, -0.30, -0.27, zz, zz + 0.9, m['paint'], V(0.17, 0.11, 0.07), 'ftblr')
            fr.box(uc - 0.9, uc + 0.9, -0.30, -0.25, 4.7, 4.85, *T, 'ftb')
            K.surround(fr, uc, 1.7, Z_1 + 0.02, 5.4, T, 'arch', sill=False)
        else:
            K.walls(fr, L, Z_1, Z_E1, uc, 1.45, Z_1 + 1.0, 5.6, W, G, kind='arch', sash=sash, seed=seed + 1)
            K.surround(fr, uc, 1.45, Z_1 + 1.0, 5.6, T, 'arch')
        pw = 0.55
        ub = np.clip(np.arange(nb + 1) * bw, pw / 2 + 0.04, L - pw / 2 - 0.04)
        K.pilasters(fr, ub, Z_1, Z_E1, pw, 0.16, 'ionic', T)
        K.entablature(fr, 0, L, Z_E1, 1.0, T, modil=False)
        # второй этаж: коринфские пилястры, прямые окна с карнизом, над ними панель с гирляндой
        K.walls(fr, L, Z_2, Z_E2, uc, 1.4, Z_2 + 0.75, 11.55, W, G, sash=sash, seed=seed + 2)
        zc = K.surround(fr, uc, 1.4, Z_2 + 0.75, 11.55, T, 'rect', key=False, cornice=True)
        if zc + 0.75 < Z_E2:
            fr.box(uc - 0.75, uc + 0.75, -0.05, 0.05, zc + 0.08, Z_E2 - 0.08, *T, 'ftblr')
            fr.box(uc - 0.65, uc + 0.65, 0.05, 0.06, zc + 0.16, Z_E2 - 0.16, W[0], np.asarray(W[1]) * 0.9, 'f')
            for q in uc:
                K.swag(fr, q - 0.55, q + 0.55, Z_E2 - 0.22, 0.3, 0.06, T, y=0.1)
        K.pilasters(fr, ub, Z_2, Z_E2, 0.5, 0.15, 'corinthian', T)
        K.entablature(fr, 0, L, Z_E2, 1.4, T, proj=0.7)
        K.balustrade(fr, 0, L, Z_T, 1.0, T, post=3.3, yc=0.1)

    # ---------------------------------------------------------------- кровля: медные вальмы по частям плана
    roof = []
    for q in (rl[:, 0].min(), ):
        pass
    xw0, xw1 = float(rl[:, 0].min()), float(rl[:, 0].max())
    vb = float(rl[:, 1].max())
    wl = sorted({round(x, 1) for x in rl[:, 0] if abs(x - xw0) > 5 and abs(x - xw1) > 5})
    uw0 = float(np.min(rl[(rl[:, 1] < vf + 0.5), 0][rl[(rl[:, 1] < vf + 0.5), 0] > xw0 + 3])) if True else xw0 + 12
    uw1 = float(np.max(rl[(rl[:, 1] < vf + 0.5), 0][rl[(rl[:, 1] < vf + 0.5), 0] < xw1 - 3]))
    vbody = float(np.sort(rl[:, 1])[-4]) if False else 18.1
    vbody = float(np.median(rl[rl[:, 1] > 10, 1]))
    wings = [(xw0, uw0, vf, vbody), (uw1, xw1, vf, vbody)]
    body = (uw0, uw1, v_ctr + 3.9, vbody)
    def hip(u0, u1, v0, v1, z, pitch=0.42, mat=CU):
        rect = np.array([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)])
        rect = LM.ccw(rect)
        d = min(u1 - u0, v1 - v0) / 2 - 0.25
        r1 = inset(rect, 0.5)
        LM.roof_cap(M, m, r1, z, *mat)
        LM.frustum(M, r1, z, inset(r1, d - 0.5), z + (d - 0.5) * pitch, *mat)
        rr = inset(r1, d - 0.5)
        LM.roof_cap(M, m, rr, z + (d - 0.5) * pitch, *mat)
        return z + (d - 0.5) * pitch
    LM.roof_cap(M, m, inset(r, 0.3), Z_T, *CU)
    for w_ in wings:
        hip(*w_, Z_T)
    hip(*body, Z_T)
    hip(u_c0, u_c1, v_ctr, v_ctr + 4.0, Z_T)
    # трубы: у торцов крыльев и по корпусу
    CH = (m['lime'], V(0.93, 0.91, 0.86))
    for (uu, vv) in ((xw0 + 3.0, vf + 6), (xw0 + 3.0, vbody - 6), (xw1 - 3.0, vf + 6), (xw1 - 3.0, vbody - 6),
                     (uw0 + 4.0, vbody - 3.0), (uw1 - 4.0, vbody - 3.0)):
        p = P(uu, vv)
        K.chimney(M, p[0], p[1], Z_T, Z_T + 4.2, 1.5, 0.8, ang, *CH, (m['lime'], V(1.0, 1.0, 0.96)))
    # флагштоки на крыльях (места условные)
    for uu in (xw0 + 6.0, xw1 - 6.0):
        p = P(uu, vf + 2.0)
        K.flag(M, p[0], p[1], Z_T + 1.0, 9.0, ang + math.pi, (m['paint'],), IR)

    # ---------------------------------------------------------------- портик, балкон, лестница
    dp = 3.3
    pu0, pu1 = u_c0 - 0.6, u_c1 + 0.6
    fpf = Fr(M, P(pu0, v_ctr - dp), U)                  # лицо портика
    fpl = Fr(M, P(pu0, v_ctr), -Vv)                     # левый бок (наружу −U)
    fpr = Fr(M, P(pu1, v_ctr - dp), Vv)                 # правый бок (наружу +U)
    Lp = pu1 - pu0
    fpf.box(0, Lp, -dp, 0, Z_B, Z_1, *MW, 'ftlr')        # подиум
    fpf.box(-0.1, Lp + 0.1, -dp, 0.12, Z_1 - 0.2, Z_1, *MT, 'ftlr')
    for k in range(5):                                   # руст подиума
        fpf.box(0, Lp, 0, 0.012, 0.4 * (k + 1) - 0.04, 0.4 * (k + 1), MW[0], np.asarray(MW[1]) * 0.45, 'ftb')
    # колонны: четыре пары
    D = 0.62
    pairs = np.linspace(0.9, Lp - 0.9 - 0.95, 4)
    cu = np.concatenate([pairs, pairs + 0.95])
    for q in cu:
        p = fpf.W(q, -0.55, 0.0)
        K.column(M, p[0], p[1], Z_1, Z_E1 - Z_1, D, 'ionic', *MS, ang)
    for q in (0.0, dp):                                  # угловые колонны по бокам
        pass
    # перекрытие портика и антаблемент по трём сторонам
    fpf.box(0, Lp, -dp, 0, Z_E1, Z_2, *MW, 'b')
    K.entablature(fpf, 0, Lp, Z_E1, 1.0, MT, modil=False)
    K.entablature(fpl, 0, dp, Z_E1, 1.0, MT, modil=False, ends='')
    K.entablature(fpr, 0, dp, Z_E1, 1.0, MT, modil=False, ends='')
    fpf.box(-0.5, Lp + 0.5, -dp, 0.5, Z_2 - 0.02, Z_2, *MW, 't')
    K.balustrade(fpf, 0, Lp, Z_2, 1.0, MT, post=Lp / 4, yc=0.1)
    K.balustrade(fpl, 0, dp, Z_2, 1.0, MT, post=dp, yc=0.1)
    K.balustrade(fpr, 0, dp, Z_2, 1.0, MT, post=dp, yc=0.1)
    # лестница из 7 ступеней с уширением и щёками, фонари
    ST = (m['granite'], V(0.82, 0.8, 0.76))
    su0, su1 = 1.2, Lp - 1.2
    yb = K.stair(fpf, su0, su1, 0.0, Z_B, Z_1, 7, 0.38, *ST, widen=0.12)
    for ue, sg in ((su0 - 0.12 * 7 - 0.9, -1), (su1 + 0.12 * 7, 1)):
        fpf.box(ue, ue + 0.9, 0.0, yb, Z_B, 1.05, *MW, 'ftlr')
        fpf.box(ue - 0.06, ue + 0.96, -0.06, yb + 0.06, 1.05, 1.2, *MT, 'ftblr')
        p = fpf.W(ue + 0.45, yb - 0.45, 0.0)
        K.lamp(M, p[0], p[1], 1.2, 3.4, IR, (m['paint'], V(0.95, 0.93, 0.82)))

    # ---------------------------------------------------------------- аттик над центром
    au0, au1, av0, av1 = u_c0 - 0.2, u_c1 + 0.2, v_ctr + 0.6, v_ctr + 14.0
    arect = LM.ccw(np.array([P(au0, av0), P(au1, av0), P(au1, av1), P(au0, av1)]))
    Z_A = Z_T + 3.0
    for j, o, u, L in LM.edges(arect):
        fr = Fr(M, o, u, uo=j * 2.1)
        n = np.array((u[1], -u[0]))
        W, T = (BW, BT) if float(n @ Vv) > 0.7 else (MW, MT)
        nb = max(1, int(round(L / 3.0)))
        uc = (np.arange(nb) + 0.5) * L / nb
        K.walls(fr, L, Z_T, Z_A, uc, 0.9, Z_T + 0.9, Z_T + 2.1, W, G, sash=sash, seed=j + 99)
        K.surround(fr, uc, 0.9, Z_T + 0.9, Z_T + 2.1, T, key=True)
        ub = np.clip(np.arange(nb + 1) * L / nb, 0.3, L - 0.3)
        fr.box(ub - 0.3, ub + 0.3, -0.1, 0.12, Z_T, Z_A, *T, 'flr')
        K.entablature(fr, 0, L, Z_A, 0.9, T, modil=False, frieze=False)
    Z_A += 0.9
    LM.roof_cap(M, m, arect, Z_A, *CU)
    for j, o, u, L in LM.edges(arect):
        K.balustrade(Fr(M, o, u), 0, L, Z_A, 0.8, MT, post=3.0, yc=-0.2)

    # ---------------------------------------------------------------- купол
    cc = P(uc_mid, v_ctr + 7.2)
    cx, cy = float(cc[0]), float(cc[1])
    z = Z_A
    s = 3.6                                                 # полуширина квадратного основания с часами
    base = LM.ccw(np.array([P(uc_mid - s, v_ctr + 7.2 - s), P(uc_mid + s, v_ctr + 7.2 - s),
                            P(uc_mid + s, v_ctr + 7.2 + s), P(uc_mid - s, v_ctr + 7.2 + s)]))
    zb1 = z + 3.6
    for j, o, u, L in LM.edges(base):
        fr = Fr(M, o, u, uo=j * 1.3)
        fr.box(0, L, -0.4, 0, z, zb1, *MW, 'f')
        fr.box(-0.1, L + 0.1, -0.3, 0.12, z, z + 0.4, *MT, 'ftlr')
        K.pilasters(fr, np.array((0.35, L - 0.35)), z + 0.4, zb1, 0.6, 0.14, 'corinthian', MT)
        LM.clock(fr, L / 2, z + 2.0, 1.05, y=0.05)
        fr.box(L / 2 - 1.45, L / 2 + 1.45, -0.05, 0.04, z + 0.6, z + 3.4, MW[0], np.asarray(MW[1]) * 0.92, 'f')
        K.entablature(fr, 0, L, zb1, 0.8, MT, modil=False)
    z = zb1 + 0.8
    LM.roof_cap(M, m, base, z, *MT)
    for j, o, u, L in LM.edges(base):
        fr = Fr(M, o, u)
        K.balustrade(fr, 0, L, z, 0.7, MT, post=L / 2, yc=-0.25, pitch=0.26)
        p = fr.W(0.0, -0.25, 0.0)
        K.lathe_many(M, [p[0]], [p[1]], [(0.22, z + 0.75), (0.28, z + 0.95), (0.22, z + 1.2), (0.08, z + 1.45), (0.0, z + 1.55)], 10, *MT)  # вазы на углах
    # круглая колоннада барабана
    lp = [(3.1, z), (3.1, z + 0.35)]
    K.lathe_many(M, [cx], [cy], [(3.25, z), (3.25, z + 0.35), (0.0, z + 0.35)], 24, *MT)
    zc0 = z + 0.35
    Hc = 4.2
    K.lathe_many(M, [cx], [cy], [(2.2, zc0), (2.2, zc0 + Hc), (0.0, zc0 + Hc)], 24, *MW)
    for k in range(8):                                      # арочные окна в ядре барабана
        a = ang + (k + 0.5) * math.pi / 4
        p0 = np.array((cx, cy)) + 2.21 * np.array((math.cos(a), math.sin(a)))
        t = np.array((-math.sin(a), math.cos(a)))
        fr = Fr(M, p0 - t * 0.5, t)
        fr.box(0, 1.0, -0.02, 0.0, zc0 + 0.7, zc0 + 3.0, G, V(0.4, 0.4, 0.4), 'f')
        K.surround(fr, np.array([0.5]), 1.0, zc0 + 0.7, zc0 + 3.0, MT, 'rect', bw=0.14, key=True, sill=True)
    for k in range(8):
        a = ang + k * math.pi / 4
        K.column(M, cx + 2.75 * math.cos(a), cy + 2.75 * math.sin(a), zc0, Hc, 0.4, 'corinthian', *MS, a + math.pi / 2)
    z = zc0 + Hc
    K.lathe_many(M, [cx], [cy], [(2.0, z), (3.2, z), (3.2, z + 0.35), (3.35, z + 0.4), (3.35, z + 0.6), (3.6, z + 0.75),
                                (3.6, z + 0.95), (2.6, z + 0.95), (0.0, z + 0.95)], 24, *MT)
    z += 0.95
    K.lathe_many(M, [cx], [cy], [(2.6, z), (2.6, z + 0.6), (2.75, z + 0.7), (2.75, z + 0.8), (0.0, z + 0.8)], 24, *MW)
    z += 0.8
    # купол с рёбрами
    prof = [(2.55 * math.cos(t), z + 2.9 * math.sin(t)) for t in np.linspace(0, math.pi / 2 * 0.86, 7)]
    K.lathe_many(M, [cx], [cy], prof + [(0.0, prof[-1][1])], 24, *CU)
    for k in range(12):
        a = ang + k * math.pi / 6
        pts = [(cx + (rr + 0.06) * math.cos(a), cy + (rr + 0.06) * math.sin(a), zz) for rr, zz in prof]
        K.polyline_tube(M, pts, 0.07, 5, *CU)
    for k in range(4):                                      # слуховые окошки
        a = ang + k * math.pi / 2 + math.pi / 4
        p0 = np.array((cx, cy)) + 2.2 * np.array((math.cos(a), math.sin(a)))
        t = np.array((-math.sin(a), math.cos(a)))
        fr = Fr(M, p0 - t * 0.35, t)
        fr.box(0, 0.7, -0.4, 0.2, z + 0.4, z + 1.2, *MT, 'ftlr')
        fr.box(0.15, 0.55, 0.2, 0.21, z + 0.55, z + 1.05, G, V(0.4, 0.4, 0.4), 'f')
    z = prof[-1][1]
    # фонарик и статуя
    K.lathe_many(M, [cx], [cy], [(0.8, z - 0.05), (0.8, z + 0.15), (0.0, z + 0.15)], 16, *MT)
    for k in range(6):
        a = ang + k * TAU6
        K.lathe_many(M, [cx + 0.6 * math.cos(a)], [cy + 0.6 * math.sin(a)], [(0.08, z + 0.15), (0.06, z + 1.1), (0.09, z + 1.2), (0.0, z + 1.2)], 8, *MT)
    K.lathe_many(M, [cx], [cy], [(0.45, z + 0.15), (0.45, z + 1.15), (0.0, z + 1.15)], 12, G, V(0.4, 0.4, 0.4))
    K.lathe_many(M, [cx], [cy], [(0.85, z + 1.2), (0.85, z + 1.35), (0.7, z + 1.45), (0.5, z + 1.75), (0.3, z + 1.85),
                                (0.32, z + 2.1), (0.0, z + 2.1)], 16, *CU)
    zs_ = z + 2.1
    hst = max(1.6, float(civ['h']) - zs_ - 0.25)
    K.statue_justice(M, cx, cy, zs_, hst, ang + math.pi, m['gilt'], V(0.78, 0.66, 0.42))


TAU6 = math.pi / 3
