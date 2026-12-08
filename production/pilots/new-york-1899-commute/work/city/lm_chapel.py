"""St. Paul's Chapel (Thomas McBean, 1764–1766; шпиль James C. Lawrence, 1794) — облик 1899 года.

Из источников (Википедия «St. Paul's Chapel», фотографии XIX века):
- георгианская церковь из манхэттенского сланца с отделкой бурым песчаником (русты углов, наличники, карнизы);
- на длинных сторонах — два яруса арочных окон, по карнизу балюстрада с вазами;
- восточный торец к Broadway: портик на четырёх колоннах с фронтоном, в нише — деревянная статуя св. Павла,
  над нишей — большое палладианское окно (алтарное); торец глухой, вход с запада;
- западный торец к кладбищу: башня (квадратный каменный низ), над ней шпиль 1794 года — ярус с часами и вазами,
  два восьмигранных яруса с колоннами, барабан и восьмигранный шпиль с флюгером; верх ≈ 60,7 м (данные сцены);
- вокруг — церковный двор с надгробиями XVIII–XIX веков, низкая ограда, деревья.
ПРИБЛИЗИТЕЛЬНО (без обмеров): число осей окон (7), высоты ярусов, ордер колонн портика (ионический в упрощении),
радиусы и высоты ярусов шпиля, вид статуи, расстановка надгробий и деревьев, границы двора.
Сланец дан материалом «granite» в буро-серый тон, отделка — «brown» (браунстоун).

СВЕРКА 2026-12-08 (Википедия «St. Paul's Chapel», один проход; строитель модели писал по памяти):
подтверждено — 1764–1766, георгианский стиль, приписывается Thomas McBean (возможно, Peter Harrison); манхэттенский слюдяной
сланец с углами из бурого песчаника; портик на восточном торце, к Broadway; там же деревянная статуя св. Павла (1790);
шпиль 1794–1796, James Crommelin Lawrence: восьмигранный на квадратном основании, с навершием по образцу монумента Лисикрата;
задний фасад обращён к Church Street. Число и ордер колонн, ниша статуи, палладианское окно, высота, границы двора
в прочитанной части статьи НЕ ОПИСАНЫ — в модели они по общему виду фотографий.
Двор в модели занимает весь квартал Broadway – Vesey – Church – Fulton (sites.py, 'churchyard'); рядовых домов на нём нет.
"""
import json, math, os
import numpy as np
from dkit import Fr, prism, inside, flat
import landmarks as LM
import dhouse as DH

V = DH.V
AX = np.array((-0.839, 0.543))                 # длинная ось, на запад (по контуру из данных)
NX = np.array((-AX[1], AX[0]))                 # поперёк, на юг-юго-запад (рост t)


def P(s, t):
    s, t = np.broadcast_arrays(np.asarray(s, dtype=float), np.asarray(t, dtype=float))
    return np.stack([AX[0] * s + NX[0] * t, AX[1] * s + NX[1] * t], -1)


def frame(M, s0, t0, s1, t1, uo=0.0):
    """Стена от (s0,t0) до (s1,t1); y наружу — справа от направления обхода."""
    a, b = P(s0, t0), P(s1, t1)
    e = b - a
    L = float(np.hypot(*e))
    return Fr(M, a, e / L, uo=uo), L


def tri(fr, c, mat, col=None):
    """Треугольник в местных (u, y, z) с UV по стене (u, z) — у fr.tri UV берётся (y, z), и фактура ложится полосами."""
    c = np.asarray(c, dtype=np.float64).reshape(3, 3)
    fr.M.ngon(fr.W(c[:, 0], c[:, 1], c[:, 2]), np.stack([c[:, 0] + fr.uo, c[:, 2]], -1), mat, col)


# ---------------------------------------------------------------- детали
def urn(M, x, y, z, s, mat, col):
    LM.lathe(M, x, y, [(0.18 * s, z), (0.14 * s, z + 0.1 * s), (0.08 * s, z + 0.18 * s), (0.22 * s, z + 0.4 * s), (0.26 * s, z + 0.55 * s),
                       (0.2 * s, z + 0.7 * s), (0.1 * s, z + 0.78 * s), (0.12 * s, z + 0.84 * s), (0.04 * s, z + 1.0 * s)], 12, mat, col)


def column(M, x, y, z0, h, r, T, rot, ionic=True):
    """Колонна: квадратный плинт, база-торы, ствол с утонением, капитель (эхин, волюты, абака)."""
    prism(M, x, y, r * 1.55, z0, z0 + r * 0.5, 4, *T, rot=rot + math.pi / 4)
    LM.lathe(M, x, y, [(r * 1.3, z0 + r * 0.5), (r * 1.3, z0 + r * 0.7), (r * 1.15, z0 + r * 0.8), (r * 1.15, z0 + r * 0.95), (r, z0 + r * 1.1)], 16, *T)
    zs = z0 + r * 1.1
    zc = z0 + h - r * (0.9 if ionic else 0.6)
    prism(M, x, y, r, zs, zc, 16, *T, r1=r * 0.85, cap=False)
    LM.lathe(M, x, y, [(r * 0.85, zc), (r * 0.95, zc + 0.1 * r), (r * 1.1, zc + 0.35 * r)], 16, *T)
    if ionic:                                                              # волюты — два валика вдоль фасада
        import bridge as BRG
        d = np.array((math.cos(rot), math.sin(rot)))
        for sgn in (-1, 1):
            c = np.array((x, y)) + d * sgn * r * 1.05
            nn = np.array((-d[1], d[0]))
            BRG.tube(M, [(*(c - nn * r * 0.8), zc + 0.45 * r), (*(c + nn * r * 0.8), zc + 0.45 * r)], r * 0.32, 10, *T)
    prism(M, x, y, r * 1.45, z0 + h - r * 0.3, z0 + h, 4, *T, rot=rot + math.pi / 4)


def baluster_row(M, pts, z, h, T, step=0.32):
    """Балясины (точёные) вдоль отрезков pts."""
    for a, b in zip(pts[:-1], pts[1:]):
        e = b - a
        L = float(np.hypot(*e))
        for k in np.arange(0.25, L - 0.1, step):
            q = a + e * (k / L)
            LM.lathe(M, q[0], q[1], [(0.07, z), (0.11, z + h * 0.25), (0.06, z + h * 0.55), (0.05, z + h * 0.8), (0.08, z + h)], 6, *T)


def balustrade(M, fr, L, z, T, h=1.0, urns=True):
    """Балюстрада: цоколь, точёные балясины, поручень, тумбы с вазами."""
    fr.box(0.0, L, -0.35, 0.05, z, z + 0.18, *T, 'fktlr')
    fr.box(-0.05, L + 0.05, -0.38, 0.08, z + h - 0.16, z + h, *T, 'fktblr')
    ub = np.arange(0.3, L - 0.1, 0.3)
    for k in ub:
        q = fr.W(k, -0.15, 0.0)
        LM.lathe(M, q[0], q[1], [(0.09, z + 0.18), (0.12, z + 0.3), (0.07, z + 0.52), (0.055, z + 0.7), (0.09, z + h - 0.16)], 6, *T)
    up = np.linspace(0.0, L, max(2, int(L / 4.4) + 1))
    fr.box(up - 0.28, up + 0.28, -0.44, 0.12, z, z + h + 0.1, *T, 'fktlr')
    if urns:
        for k in up:
            q = fr.W(k, -0.16, 0.0)
            urn(M, q[0], q[1], z + h + 0.1, 1.0, *T)


def quoins(fr, L, z0, z1, T, a=1.0, b=0.6, h=0.45):
    """Русты на углах стены: попеременно длинный и короткий камень."""
    zq = np.arange(z0, z1 - 0.1, h)
    lg = (np.arange(len(zq)) % 2 == 0)
    w = np.where(lg, a, b)
    fr.box(0.0, w, 0.0, 0.06, zq + 0.03, zq + h - 0.03, *T, 'ftbr')
    fr.box(L - w, L, 0.0, 0.06, zq + 0.03, zq + h - 0.03, *T, 'ftbl')


def cornice(fr, L, z, T, d=0.6, step=0.55):
    """Карниз: архитрав, фриз, зубчики, модульоны, венчающая полка."""
    fr.box(-0.1, L + 0.1, -0.4, 0.12, z - 0.9, z - 0.6, *T, 'ftblr')
    fr.box(-0.05, L + 0.05, -0.4, 0.05, z - 0.6, z - 0.25, *T, 'f')
    ub = np.arange(0.15, L, 0.22)
    fr.box(ub - 0.06, ub + 0.06, 0.05, 0.16, z - 0.3, z - 0.18, *T, 'ftblr')
    um = np.arange(0.3, L - 0.1, step)
    fr.box(um - 0.08, um + 0.08, 0.05, d, z - 0.18, z - 0.02, *T, 'ftblr')
    fr.box(-0.25, L + 0.25, -0.4, d + 0.1, z - 0.02, z + 0.2, *T, 'ftblr')
    fr.box(-0.3, L + 0.3, -0.4, d + 0.2, z + 0.2, z + 0.32, *T, 'ftblr')


def pediment(fr, u0, u1, z, rise, y0, y1, T, TY):
    """Фронтон: тимпан и наклонные карнизы; u0..u1 — ширина у основания, y0..y1 — глубина."""
    uc = (u0 + u1) / 2
    tri(fr, [(u0 + 0.3, y1 - 0.25, z), (u1 - 0.3, y1 - 0.25, z), (uc, y1 - 0.25, z + rise - 0.3)], *TY)
    tri(fr, [(u1 - 0.3, y0, z), (u0 + 0.3, y0, z), (uc, y0, z + rise - 0.3)], *TY)
    for sgn in (-1, 1):                                                     # скаты карниза: лицо, верх, низ
        ue = u1 + 0.25 if sgn > 0 else u0 - 0.25
        top = np.array([[ue, y1, z + 0.05], [uc, y1, z + rise + 0.05], [uc, y0, z + rise + 0.05], [ue, y0, z + 0.05]])
        bot = top.copy()
        bot[:, 2] -= 0.45
        face = np.array([bot[0], bot[1], top[1], top[0]])
        if sgn > 0:
            top = top[[1, 0, 3, 2]]
            face = face[[1, 0, 3, 2]]
        fr.quad(top[None], *T)
        fr.quad(face[None], *T)
        fr.quad(bot[[3, 2, 1, 0]][None] if sgn < 0 else bot[[2, 3, 0, 1]][None], *T)
    fr.box(u0 - 0.2, u1 + 0.2, y0, y1, z - 0.3, z + 0.05, *T, 'ftb')


def arch_recess(fr, uc, z0, w, h, mat, col, y=0.02, n=12):
    """Тёмная арочная ниша/окно, наложенное на стену (для глухого торца)."""
    th = np.linspace(0, math.pi, n + 1)
    r = w / 2
    pts = [(uc + r, z0), (uc + r, z0 + h - r)] + [(uc + r * math.cos(t), z0 + h - r + r * math.sin(t)) for t in th[1:-1]] + [(uc - r, z0 + h - r), (uc - r, z0)]
    p = np.array(pts)
    fr.M.ngon(fr.W(p[:, 0], y, p[:, 1]), p, mat, col)
    return p


def arch_frame(fr, uc, z0, w, h, T, bw=0.28, y=0.06):
    """Обрамление арки: боковые полосы, полукольцо, замковый камень."""
    r = w / 2
    zt = z0 + h - r
    fr.box(uc - r - bw, uc - r, 0.0, y, z0, zt, *T, 'ftlr')
    fr.box(uc + r, uc + r + bw, 0.0, y, z0, zt, *T, 'ftlr')
    th = np.linspace(0, math.pi, 13)
    q = lambda rr, yy: np.column_stack([uc + rr * np.cos(th), np.full(13, yy), zt + rr * np.sin(th)])
    i_, o_ = q(r, y), q(r + bw, y)
    fr.quad(np.stack([o_[:-1], o_[1:], i_[1:], i_[:-1]], 1)[:, ::-1], *T)
    fr.box(uc - 0.18, uc + 0.18, 0.0, y + 0.06, zt + r - 0.1, zt + r + bw + 0.15, *T, 'ftblr')


def saint(M, m, x, y, z, ang, s=1.0):
    """Статуя св. Павла (деревянная, окрашенная) — фигура в плаще с мечом."""
    W = (m['paint'], V(0.86, 0.82, 0.74))
    LM.lathe(M, x, y, [(0.30 * s, z), (0.28 * s, z + 0.6 * s), (0.24 * s, z + 1.1 * s), (0.25 * s, z + 1.35 * s), (0.11 * s, z + 1.45 * s)], 12, *W, rot=ang)
    LM.lathe(M, x, y, [(0.06 * s, z + 1.43 * s), (0.12 * s, z + 1.52 * s), (0.12 * s, z + 1.68 * s), (0.05 * s, z + 1.76 * s)], 12, *W)
    import bridge as BRG
    f = np.array((math.cos(ang), math.sin(ang)))
    sd = np.array((-f[1], f[0]))
    c = np.array((x, y))
    BRG.tube(M, [(*(c + sd * 0.24 * s), z + 1.32 * s), (*(c + sd * 0.3 * s + f * 0.15 * s), z + 1.0 * s), (*(c + sd * 0.2 * s + f * 0.3 * s), z + 1.05 * s)], 0.06 * s, 8, *W)
    BRG.tube(M, [(*(c - sd * 0.24 * s), z + 1.32 * s), (*(c - sd * 0.3 * s + f * 0.1 * s), z + 0.95 * s)], 0.06 * s, 8, *W)
    BRG.tube(M, [(*(c - sd * 0.32 * s + f * 0.12 * s), z + 0.05 * s), (*(c - sd * 0.32 * s + f * 0.12 * s), z + 1.2 * s)], 0.025 * s, 6, *W)   # меч


# ---------------------------------------------------------------- здание
def build(X, hs, rs):
    M, m = X.M, X.m
    H = float(hs['h'])
    SC = (m['granite'], V(0.66, 0.60, 0.53))                        # манхэттенский сланец, буро-серый
    TR = (m['brown'], V(0.92, 0.80, 0.70))                          # отделка бурым песчаником
    TL = (m['brown'], V(0.98, 0.90, 0.80))                          # светлее: колонны, балюстрады
    PW = (m['paint'], V(0.70, 0.62, 0.50))                          # дерево шпиля, окрашено под камень
    SL = (m['slate'], V(0.62, 0.62, 0.66))
    sash = (m['paint'], V(0.85, 0.83, 0.78))
    G = m['glass']
    rot = math.atan2(AX[1], AX[0])

    # пятно (по контуру данных, в осях s — на запад, t — на юг)
    s_e, s_w, t_n, t_s = 121.5, 156.6, 272.0, 295.0               # стены зала
    s_p = 116.9                                                    # передний край портика (Broadway)
    ts0, ts1 = 279.9, 287.1                                        # башня по t
    tw_e, tw_w = 151.6, 158.8                                      # башня по s
    tc_ = (ts0 + ts1) / 2
    z_w, z_c = 12.2, 12.5                                          # верх стен, верх карниза

    # ---- длинные стены: два яруса арочных окон
    for (s0, t0, s1, t1) in ((s_e, t_n, s_w, t_n), (s_w, t_s, s_e, t_s)):       # северная (обход на запад) и южная (на восток)
        fr, L = frame(M, s1, t1, s0, t0, uo=s0)
        # правильная сторона: y наружу. Для северной стены наружу — к меньшим t.
        n_out = np.array((fr.u[1], -fr.u[0])) @ NX
        if (t0 == t_n and n_out > 0) or (t0 == t_s and n_out < 0):
            fr, L = frame(M, s0, t0, s1, t1, uo=s0)
        nb = 7
        LM.band(fr, L, 0.0, 5.6, nb, SC, TR, G, 'arch', ww=1.5, wh=2.3, sill=1.4, sash=sash)
        LM.band(fr, L, 5.6, z_w - 0.9, nb, SC, TR, G, 'arch', ww=1.75, wh=3.2, sill=0.7, sash=sash)
        fr.box(-0.08, L + 0.08, -0.4, 0.14, 5.45, 5.75, *TR, 'ftblr')            # пояс между ярусами
        fr.box(-0.1, L + 0.1, -0.4, 0.2, 0.0, 0.8, *TR, 'ftlr')                   # цоколь
        fr.box(-0.12, L + 0.12, -0.4, 0.24, 0.8, 0.95, *TR, 'ftblr')
        quoins(fr, L, 0.95, z_w - 0.9, TR)
        cornice(fr, L, z_c, TR)
        balustrade(M, Fr(M, fr.W(0.0, 0.55, 0.0)[:2], fr.u), L, z_c + 0.32, TL, 1.0)

    # ---- восточный торец (Broadway): глухая стена, ниша со статуей, палладианское окно
    fe, Le = frame(M, s_e, t_s, s_e, t_n, uo=7.0)                   # обход на север: наружу — на восток (меньшие s)
    if np.array((fe.u[1], -fe.u[0])) @ AX > 0:
        fe, Le = frame(M, s_e, t_n, s_e, t_s, uo=7.0)
        flip = True
    else:
        flip = False
    uc = Le / 2
    fe.box(0.0, Le, -0.4, 0.0, 0.0, z_w, *SC, 'f')
    fe.box(-0.1, Le + 0.1, -0.4, 0.2, 0.0, 0.8, *TR, 'ftlr')
    quoins(fe, Le, 0.95, z_w - 0.9, TR)
    cornice(fe, Le, z_c, TR)
    # ниша со статуей св. Павла
    arch_recess(fe, uc, 1.6, 1.6, 3.6, m['paint'], V(0.16, 0.14, 0.12), y=0.01)
    arch_frame(fe, uc, 1.6, 1.6, 3.6, TR)
    fe.box(uc - 0.9, uc + 0.9, 0.0, 0.35, 1.4, 1.6, *TR, 'ftblr')
    q = fe.W(uc, 0.25, 0.0)
    saint(M, m, q[0], q[1], 1.6, math.atan2(fe.n[1], fe.n[0]), s=1.55)
    # палладианское окно: средний арочный проём и два прямых боковых
    zp = 6.0
    arch_recess(fe, uc, zp, 2.2, 4.2, G, V(0.45, 0.45, 0.45), y=0.015)
    arch_frame(fe, uc, zp, 2.2, 4.2, TR)
    for sg in (-1, 1):
        u0 = uc + sg * 1.95
        fe.box(u0 - 0.55, u0 + 0.55, 0.0, 0.015, zp, zp + 2.9, G, V(0.45, 0.45, 0.45), 'f')
        fe.box(u0 - 0.75, u0 + 0.75, 0.0, 0.08, zp + 2.9, zp + 3.15, *TR, 'ftblr')         # импост-антаблемент
        fe.box(u0 + sg * 0.55 - 0.15, u0 + sg * 0.55 + 0.15, 0.0, 0.08, zp, zp + 2.9, *TR, 'flr')
        fe.box(uc + sg * 1.25 - 0.14, uc + sg * 1.25 + 0.14, 0.0, 0.1, zp, zp + 2.9, *TR, 'flr')  # колонки между светами
    fe.box(uc - 2.8, uc + 2.8, 0.0, 0.14, zp - 0.3, zp, *TR, 'ftblr')
    gl = np.linspace(zp + 0.6, zp + 2.6, 4)
    fe.box(uc - 1.1, uc + 1.1, 0.015, 0.03, gl, gl + 0.04, *sash, 'f')                       # переплёт
    # ---- портик: ступени, площадка, 4 колонны, антаблемент, фронтон
    dp = s_e - s_p                                                  # глубина портика
    pw0, pw1 = uc - 7.4, uc + 7.4
    st = np.arange(4)
    fe.box(pw0 - 0.3 - st * 0.0, pw1 + 0.3, 0.0, dp - 0.55 - st * 0.0 + (3 - st) * 0.0 + 0.0 * st, 0.0, 0.25 * 4 - 0.25 * st, *TR, 'ftlr')
    fe.box(pw0 - 0.3, pw1 + 0.3, 0.0, dp, 0.0, 0.25, *TR, 'ftlr')
    fe.box(pw0 - 0.3, pw1 + 0.3, 0.0, dp - 0.3, 0.25, 0.5, *TR, 'ftlr')
    fe.box(pw0 - 0.3, pw1 + 0.3, 0.0, dp - 0.6, 0.5, 0.75, *TR, 'ftlr')
    fe.box(pw0 - 0.3, pw1 + 0.3, 0.0, dp - 0.9, 0.75, 1.0, *TR, 'ftlr')
    zc0, zc1 = 1.0, 10.9
    yc = dp - 1.5
    for uu in np.linspace(pw0 + 0.8, pw1 - 0.8, 4):
        q = fe.W(uu, yc, 0.0)
        column(M, q[0], q[1], zc0, zc1 - zc0, 0.5, TL, math.atan2(fe.u[1], fe.u[0]))
    for uu in (pw0 + 0.8, pw1 - 0.8):                                   # пилястры-анты у стены
        fe.box(uu - 0.45, uu + 0.45, 0.0, 0.18, zc0, zc1, *TL, 'flr')
    fe.box(pw0, pw1, 0.0, dp - 0.95, zc1, zc1 + 0.6, *TL, 'ftblr')                       # архитрав
    fe.box(pw0, pw1, 0.0, dp - 1.0, zc1 + 0.6, zc1 + 1.2, *TL, 'fblr')                   # фриз
    fe.box(pw0 - 0.1, pw1 + 0.1, 0.0, dp - 0.9, zc1 - 0.05, zc1, *TL, 'b')               # потолок
    um = np.arange(pw0 + 0.3, pw1 - 0.2, 0.5)
    fe.box(um - 0.07, um + 0.07, dp - 1.0, dp - 0.55, zc1 + 1.2, zc1 + 1.36, *TL, 'ftblr')
    fe.box(pw0 - 0.25, pw1 + 0.25, 0.0, dp - 0.4, zc1 + 1.36, zc1 + 1.6, *TL, 'ftblr')
    zpd = zc1 + 1.6
    pediment(fe, pw0, pw1, zpd, 7.4 * math.tan(math.radians(22)), 0.0, dp - 0.4, TL, TR)
    # окно-люнет в тимпане
    th = np.linspace(0, 2 * math.pi, 21)
    oc = np.column_stack([uc + 0.6 * np.cos(th[:-1]), np.full(20, dp - 0.64), zpd + 1.15 + 0.6 * np.sin(th[:-1])])
    M.ngon(fe.W(oc[:, 0], oc[:, 1], oc[:, 2]), oc[:, [0, 2]], G, V(0.4, 0.4, 0.4))

    # ---- двускатная кровля зала и щипцы
    zr = z_c + 6.2
    tm = (t_n + t_s) / 2
    ov = 0.3
    for (ta, tb) in ((t_n - ov, tm), (t_s + ov, tm)):
        A_ = np.array([*P(s_e - ov, ta), z_c]); B_ = np.array([*P(s_w + 0.3, ta), z_c])
        C_ = np.array([*P(s_w + 0.3, tb), zr]); D_ = np.array([*P(s_e - ov, tb), zr])
        quad = np.array([A_, B_, C_, D_])
        nz = np.cross(B_ - A_, D_ - A_)[2]
        if nz < 0:
            quad = quad[::-1]
        M.quads(quad[None], np.array([[[0, 0], [35, 0], [35, 12], [0, 12]]]), *SL)
    # конёк
    import bridge as BRG
    BRG.tube(M, [(*P(s_e - ov, tm), zr + 0.05), (*P(s_w, tm), zr + 0.05)], 0.12, 6, m['tin'], V(0.3, 0.3, 0.3))
    # восточный щипец (за фронтоном портика) и западный (за башней)
    for s_, sg in ((s_e, -1), (s_w, 1)):
        f, L = frame(M, s_, t_s, s_, t_n)
        if (np.array((f.u[1], -f.u[0])) @ AX) * sg < 0:
            f, L = frame(M, s_, t_n, s_, t_s)
        tri(f, [(0.0, 0.0, z_c + 0.3), (L, 0.0, z_c + 0.3), (L / 2, 0.0, zr)], *SC)
        tri(f, [(L, -0.02, z_c + 0.3), (0.0, -0.02, z_c + 0.3), (L / 2, -0.02, zr)], *SC)
        pediment(f, 0.0, L, z_c + 0.32, zr - z_c - 0.2, -0.3, 0.45, TR, SC)

    # ---- западная башня: квадратный каменный низ
    tw = [(tw_w, ts0, tw_w, ts1), (tw_w, ts1, tw_e, ts1), (tw_e, ts1, tw_e, ts0), (tw_e, ts0, tw_w, ts0)]
    zt0 = zr + 1.6                                                  # верх каменного низа
    sqr = np.array([P(tw_w, ts0), P(tw_w, ts1), P(tw_e, ts1), P(tw_e, ts0)])
    sqr = LM.ccw(sqr)
    for j, o, u, L in LM.edges(sqr):
        fr = Fr(M, o, u, uo=j * 2.0)
        nrm = np.array((u[1], -u[0]))
        west = nrm @ AX > 0.9
        LM.band(fr, L, 0.0, 7.4, 1, SC, TR, G, 'arch', ww=2.0 if west else 1.4, wh=3.6 if west else 2.6, sill=0.3 if west else 2.0,
                sash=None if west else sash)
        LM.band(fr, L, 7.4, 13.8, 1, SC, TR, G, 'arch', ww=1.5, wh=3.4, sill=1.2, sash=sash)
        LM.band(fr, L, 13.8, zt0 - 0.9, 1, SC, TR, G, 'arch', ww=1.3, wh=2.0, sill=1.4, sash=sash)
        fr.box(-0.1, L + 0.1, -0.4, 0.2, 0.0, 0.8, *TR, 'ftlr')
        for zb in (7.25, 13.65):
            fr.box(-0.08, L + 0.08, -0.4, 0.14, zb, zb + 0.3, *TR, 'ftblr')
        quoins(fr, L, 0.95, zt0 - 0.9, TR, a=0.9, b=0.55)
        cornice(fr, L, zt0, TR, d=0.5)
        balustrade(M, Fr(M, fr.W(0.0, 0.5, 0.0)[:2], u), L, zt0 + 0.32, TL, 0.95, urns=False)
        if west:                                                    # западный вход: дверь, наличник с фронтоном, ступени
            fr.box(L / 2 - 0.95, L / 2 + 0.95, -0.33, -0.31, 0.3, 3.3, m['paint'], V(0.22, 0.14, 0.09), 'f')
            fr.box(L / 2 - 0.02, L / 2 + 0.02, -0.31, -0.29, 0.3, 3.3, m['paint'], V(0.05, 0.04, 0.03), 'f')
            for sg in (-1, 1):
                fr.box(L / 2 + sg * 1.6 - 0.25, L / 2 + sg * 1.6 + 0.25, 0.0, 0.35, 0.3, 4.6, *TL, 'ftlr')
            fr.box(L / 2 - 2.0, L / 2 + 2.0, 0.0, 0.5, 4.6, 5.1, *TL, 'ftblr')
            pediment(fr, L / 2 - 2.0, L / 2 + 2.0, 5.12, 1.0, 0.0, 0.55, TL, TR)
            for k in range(3):
                fr.box(L / 2 - 1.8, L / 2 + 1.8, 0.0, 1.2 - k * 0.35, 0.1 * k, 0.1 * (k + 1), *TR, 'ftlr')
            prism(M, *fr.W(L / 2 - 2.4, 1.0, 0.0)[:2], 0.06, 0.0, 3.0, 8, m['iron'], None)
            prism(M, *fr.W(L / 2 + 2.4, 1.0, 0.0)[:2], 0.06, 0.0, 3.0, 8, m['iron'], None)
    for p in sqr:                                                   # вазы на углах башни
        q = (p - sqr.mean(axis=0))
        q = p - q / np.hypot(*q) * 0.35
        prism(M, q[0], q[1], 0.32, zt0 + 0.32, zt0 + 1.4, 4, *TL, rot=rot + math.pi / 4)
        urn(M, q[0], q[1], zt0 + 1.4, 1.3, *TL)
    LM.roof_cap(M, m, sqr, zt0 + 0.3, m['tin'], V(0.35, 0.35, 0.34))
    tc = sqr.mean(axis=0)
    z = zt0 + 0.3

    # ---- ярус с часами (квадратный, дерево под камень)
    sq2 = LM.ccw(LM.square(tc, AX, 5.8, 5.8))
    hc = 5.6
    for j, o, u, L in LM.edges(sq2):
        fr = Fr(M, o, u, uo=j * 1.7)
        fr.box(0.0, L, -0.4, 0.0, z, z + hc, *PW, 'f')
        fr.box(-0.1, 0.55, -0.4, 0.15, z, z + hc - 0.6, *PW, 'flr')                       # угловые пилястры
        fr.box(L - 0.55, L + 0.1, -0.4, 0.15, z, z + hc - 0.6, *PW, 'flr')
        fr.box(-0.1, L + 0.1, -0.4, 0.2, z, z + 0.4, *PW, 'ftlr')
        LM.clock(fr, L / 2, z + 2.7, 1.45, y=0.05)
        fr.box(L / 2 - 0.3, L / 2 + 0.3, 0.0, 0.12, z + 0.5, z + 1.0, *PW, 'ftblr')
        cornice(fr, L, z + hc, PW, d=0.4, step=0.5)
    for p in sq2:
        q = p - (p - tc) / np.hypot(*(p - tc)) * 0.3
        prism(M, q[0], q[1], 0.3, z + hc + 0.32, z + hc + 0.9, 4, *PW, rot=rot + math.pi / 4)
        urn(M, q[0], q[1], z + hc + 0.9, 1.1, *PW)
    z += hc + 0.32
    LM.roof_cap(M, m, LM.ccw(LM.square(tc, AX, 6.4, 6.4)), z, m['tin'], V(0.35, 0.35, 0.34))

    # ---- восьмигранные ярусы с колоннами
    def octo(z, rc, rcol, h, colr, win_w):
        prism(M, tc[0], tc[1], rc + 0.5, z, z + 0.6, 8, *PW, rot=rot + math.pi / 8)                  # пьедестал
        zb = z + 0.6
        prism(M, tc[0], tc[1], rc, zb, zb + h, 8, *PW, rot=rot + math.pi / 8, cap=False)
        for k in range(8):
            a0, a1 = rot + math.pi / 8 + k * math.pi / 4, rot + math.pi / 8 + (k + 1) * math.pi / 4
            p0 = tc + rc * np.array((math.cos(a0), math.sin(a0)))
            p1 = tc + rc * np.array((math.cos(a1), math.sin(a1)))
            e = p1 - p0
            Lk = float(np.hypot(*e))
            f = Fr(M, p0, e / Lk)
            if np.array((f.u[1], -f.u[0])) @ (((p0 + p1) / 2) - tc) < 0:
                f = Fr(M, p1, -e / Lk)
            arch_recess(f, Lk / 2, zb + 0.5, win_w, h * 0.68, m['paint'], V(0.07, 0.065, 0.06), y=0.01)
            arch_frame(f, Lk / 2, zb + 0.5, win_w, h * 0.68, PW, bw=0.14, y=0.04)
            ac = rot + k * math.pi / 4
            q = tc + rcol * np.array((math.cos(ac + math.pi / 8 + math.pi / 8), math.sin(ac + math.pi / 4)))
            q = tc + rcol * np.array((math.cos(ac + math.pi / 4), math.sin(ac + math.pi / 4)))
            column(M, q[0], q[1], zb, h, colr, PW, ac + math.pi / 4 + math.pi / 2, ionic=False)
        zt = zb + h
        prism(M, tc[0], tc[1], rcol + colr * 1.6, zt, zt + 0.55, 8, *PW, rot=rot)                 # антаблемент над колоннами
        prism(M, tc[0], tc[1], rcol + colr * 1.9, zt + 0.55, zt + 0.75, 8, *PW, rot=rot)
        for k in range(8):                                                                         # вазы над колоннами
            ac = rot + k * math.pi / 4 + math.pi / 4
            q = tc + rcol * np.array((math.cos(ac), math.sin(ac)))
            urn(M, q[0], q[1], zt + 0.75, 0.7, *PW)
        return zt + 0.75, rcol + colr * 1.9

    z, rr = octo(z, 2.35, 2.95, 5.4, 0.24, 1.0)
    prism(M, tc[0], tc[1], rr, z, z + 0.01, 8, m['tin'], V(0.35, 0.35, 0.34), rot=rot)
    z, rr = octo(z, 1.8, 2.25, 4.4, 0.19, 0.8)
    # барабан с круглыми окнами и шпиль
    prism(M, tc[0], tc[1], 1.6, z, z + 2.2, 8, *PW, rot=rot + math.pi / 8)
    for k in range(8):                                                     # круглые окна-«бычьи глаза» на гранях барабана
        a0, a1 = rot + math.pi / 8 + k * math.pi / 4, rot + math.pi / 8 + (k + 1) * math.pi / 4
        p0 = tc + 1.6 * np.array((math.cos(a0), math.sin(a0)))
        p1 = tc + 1.6 * np.array((math.cos(a1), math.sin(a1)))
        f = Fr(M, p1, (p0 - p1) / np.hypot(*(p0 - p1)))
        if np.array((f.u[1], -f.u[0])) @ ((p0 + p1) / 2 - tc) < 0:
            f = Fr(M, p0, (p1 - p0) / np.hypot(*(p1 - p0)))
        Lk = float(np.hypot(*(p1 - p0)))
        th = np.linspace(0, 2 * math.pi, 17)[:-1]
        c = np.column_stack([Lk / 2 + 0.36 * np.cos(th), np.full(16, 0.01), z + 1.1 + 0.36 * np.sin(th)])
        M.ngon(f.W(c[:, 0], c[:, 1], c[:, 2]), c[:, [0, 2]], m['paint'], V(0.07, 0.065, 0.06))
        th2 = np.linspace(0, 2 * math.pi, 17)
        q = lambda rr: np.column_stack([Lk / 2 + rr * np.cos(th2), np.full(17, 0.05), z + 1.1 + rr * np.sin(th2)])
        i_, o_ = q(0.36), q(0.5)
        f.quad(np.stack([o_[:-1], o_[1:], i_[1:], i_[:-1]], 1)[:, ::-1], *PW)
    prism(M, tc[0], tc[1], 1.85, z + 2.2, z + 2.55, 8, *PW, rot=rot + math.pi / 8)
    z += 2.55
    zs = H - 1.4
    prism(M, tc[0], tc[1], 1.55, z, zs, 8, *PW, r1=0.09, rot=rot + math.pi / 8)
    for k in range(8):                                                     # рёбра шпиля
        a = rot + math.pi / 8 + k * math.pi / 4
        BRG.tube(M, [(tc[0] + 1.6 * math.cos(a), tc[1] + 1.6 * math.sin(a), z), (tc[0] + 0.11 * math.cos(a), tc[1] + 0.11 * math.sin(a), zs)],
                 0.06, 4, *PW)
    LM.lathe(M, tc[0], tc[1], [(0.1, zs), (0.25, zs + 0.2), (0.25, zs + 0.45), (0.06, zs + 0.65)], 12, m['gilt'], V(1.0, 0.86, 0.55))
    prism(M, tc[0], tc[1], 0.035, zs + 0.65, H, 6, m['iron'], None)
    fv = Fr(M, tc, AX)
    fv.box(-0.7, 0.6, -0.01, 0.01, H - 0.45, H - 0.3, m['gilt'], V(1.0, 0.86, 0.55), 'fk')
    tri(fv, [(0.6, 0.0, H - 0.55), (0.95, 0.0, H - 0.375), (0.6, 0.0, H - 0.2)], m['gilt'], V(1.0, 0.86, 0.55))

    # ---- церковный двор: ограда, газон, дорожки, надгробия, деревья
    yard(M, m, rs, s_p, s_e, s_w, t_n, t_s, tw_w)
    print('[lm_chapel] tower', np.round(tc, 1), 'z top', H, 'roof ridge', round(zr, 1))


def _houses():
    """Контуры чужих домов из данных — чтобы надгробия и деревья не попали внутрь."""
    try:
        p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'data', 'district.json')
        J = json.load(open(p))
        out = []
        for h in J['houses']:
            r = np.asarray(h['r'], dtype=float)
            c = r.mean(axis=0)
            if abs(c[0] + 280) < 90 and abs(c[1] + 165) < 90 and h.get('y', 0) >= 1800:
                out.append(r)
        return out
    except Exception as e:
        print('[lm_chapel] no houses:', repr(e))
        return []


def yard(M, m, rs, s_p, s_e, s_w, t_n, t_s, tw_w):
    m.setdefault('cy_grass', flat('cy_grass', (0.085, 0.12, 0.05), rough=0.9, attr=False, var=0.45))
    m.setdefault('cy_path', flat('cy_path', (0.30, 0.27, 0.22), rough=0.95, attr=False, var=0.3))
    if 'leaf' not in m:
        import life
        m['leaf'] = life.leaf_mat()
    m.setdefault('bark', flat('cy_bark', (0.3, 0.26, 0.22), rough=0.9))
    HS = _houses()
    # В данных сцены на месте двора стоят рядовые дома (k=0). В 1899 году здесь было кладбище (оно цело и сейчас),
    # поэтому двор строим по истории, а наложения только считаем и сообщаем (в NY_FAST домов нет).
    hit = [0]

    def free(x, y):
        if any(inside(r, np.array([x]), np.array([y]))[0] for r in HS):
            hit[0] += 1
        return True
    S0, S1, T0, T1 = s_p - 0.3, 236.0, 259.5, 312.0   # юг — до бордюра Fulton St (t ~ 313)   # двор: на запад и на юг
    # газон (две полосы вокруг пятна) и дорожка к западной двери
    for (a0, a1, b0, b1) in ((s_w, S1, T0, T1), (S0, s_w, t_s, T1), (S0 + 3.0, s_w, T0, t_n)):
        g = P(np.array([a0, a1, a1, a0]), np.array([b0, b0, b1, b1]))
        g = LM.ccw(g)
        M.ngon(np.column_stack([g, np.full(4, 0.2)]), g, m['cy_grass'])
    tc_ = 283.5
    g = LM.ccw(P(np.array([s_w, S1, S1, s_w]), np.array([tc_ - 1.4, tc_ - 1.4, tc_ + 1.4, tc_ + 1.4])))
    M.ngon(np.column_stack([g, np.full(4, 0.21)]), g, m['cy_path'])
    # ограда: каменный бордюр и кованая решётка по западу, югу и Broadway
    IR = m['iron']
    ST = (m['brown'], V(0.85, 0.75, 0.66))
    for (a0, b0, a1, b1) in ((S1, T0, S1, T1), (S1, T1, S0, T1), (S0, T1, S0, t_s + 0.5), (S0, t_n - 0.5, S0, T0), (S0, T0, S1, T0)):
        fr, L = frame(M, a0, b0, a1, b1)
        fr.box(0.0, L, -0.25, 0.25, 0.0, 0.45, *ST, 'ftlbkr')
        ub = np.arange(0.1, L, 0.14)
        fr.box(ub - 0.012, ub + 0.012, -0.012, 0.012, 0.45, 1.5, IR, None, 'fklr')
        fr.box(ub[::2] - 0.03, ub[::2] + 0.03, -0.03, 0.03, 1.5, 1.62, IR, None, 'fklrt')
        fr.box(0.0, L, -0.02, 0.02, 1.38, 1.42, IR, None, 'fktb')
        fr.box(0.0, L, -0.02, 0.02, 0.6, 0.64, IR, None, 'fktb')
        up = np.arange(0.0, L + 0.01, 3.0)
        fr.box(up - 0.2, up + 0.2, -0.2, 0.2, 0.45, 1.75, *ST, 'ftlbkr')
    # надгробия: ряды плит лицом на восток, немного вразнобой
    STN = [V(0.80, 0.78, 0.73), V(0.68, 0.64, 0.60), V(0.88, 0.84, 0.76), V(0.60, 0.55, 0.52)]
    zones = [(s_w + 3.0, S1 - 1.5, T0 + 1.5, T1 - 1.5), (S0 + 2.0, s_w - 1.0, t_s + 2.0, T1 - 1.5), (S0 + 4.0, s_w - 1.0, T0 + 1.5, t_n - 2.5)]
    nst = 0
    for (a0, a1, b0, b1) in zones:
        for s in np.arange(a0, a1, 1.9):
            for t in np.arange(b0, b1, 1.25):
                if abs(t - tc_) < 2.6 and s > s_w:
                    continue
                if rs.random() < 0.55:
                    continue
                s_ = s + rs.uniform(-0.25, 0.25)
                t_ = t + rs.uniform(-0.2, 0.2)
                x, y = P(s_, t_)
                if not free(x, y):
                    continue
                kind = rs.random()
                col = STN[int(rs.integers(len(STN)))] * rs.uniform(0.85, 1.05)
                ang = rot_ = math.atan2(NX[1], NX[0]) + rs.normal(0, 0.06)
                u = np.array((math.cos(ang), math.sin(ang)))
                fr = Fr(M, np.array((x, y)) - u * 0.3, u)
                if kind < 0.8:                                         # плита со скруглённым верхом
                    w, h = rs.uniform(0.45, 0.7), rs.uniform(0.6, 1.15)
                    fr.box(0.0, w, -0.04, 0.04, 0.0, h, m['granite'], col, 'fktlr')
                    fr.box(0.08, w - 0.08, -0.04, 0.04, h, h + 0.1, m['granite'], col, 'fktlr')
                elif kind < 0.93:                                      # стол-гробница
                    fr.box(0.0, 0.9, -1.0, 0.0, 0.0, 0.7, m['granite'], col, 'fktlr')
                    fr.box(-0.08, 0.98, -1.08, 0.08, 0.7, 0.8, m['granite'], col, 'fktblr')
                else:                                                  # обелиск
                    prism(M, x, y, 0.32, 0.0, 0.5, 4, m['granite'], col, rot=ang + math.pi / 4)
                    prism(M, x, y, 0.2, 0.5, 2.4, 4, m['granite'], col, r1=0.12, rot=ang + math.pi / 4)
                    prism(M, x, y, 0.12, 2.4, 2.6, 4, m['granite'], col, r1=0.0, rot=ang + math.pi / 4)
                nst += 1
    # деревья на западной и южной стороне
    import life
    nt = 0
    for (s, t) in ((s_w + 8.0, T0 + 4.0), (s_w + 19.0, T0 + 7.0), (s_w + 12.0, T1 - 6.0), (s_w + 23.0, T1 - 3.0), (s_w + 5.0, T1 - 9.0),
                   (s_e + 6.0, T1 - 5.0), (s_e + 20.0, T1 - 8.0), (s_e + 9.0, T0 + 4.0), (s_e + 24.0, T0 + 5.0),
                   (s_w + 34.0, T0 + 6.0), (s_w + 47.0, T0 + 12.0), (s_w + 60.0, T0 + 5.0), (s_w + 72.0, T0 + 14.0),
                   (s_w + 36.0, T1 - 5.0), (s_w + 50.0, T1 - 11.0), (s_w + 63.0, T1 - 4.0), (s_w + 74.0, T1 - 9.0),
                   (s_w + 30.0, 283.5 + 9.0), (s_w + 44.0, 283.5 - 8.0), (s_w + 58.0, 283.5 + 7.0)):
        x, y = P(s, t)
        if free(x, y):
            life.tree(M, m, float(x), float(y), 1.3, rs)
            nt += 1
    print('[lm_chapel] yard: stones', nst, 'trees', nt, 'inside data houses', hit[0])
