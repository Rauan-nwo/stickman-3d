"""New York World Building (Pulitzer Building), Park Row и Frankfort St, 1890 (арх. George B. Post), снесено в 1955.

ИЗ ИСТОЧНИКА (Википедия «New York World Building», один проход):
- главный корпус — 12 полных этажей (с мезонином и пентхаусом — 14 уровней), крыша ~58 м над тротуаром;
- над ним шестиэтажный медный купол: диаметр у основания ~16 м, от крыши до фонаря ~33 м, верх фонаря ~94 м;
  вокруг фонаря — смотровая галерея;
- Park Row: фасад ~35 м, пять осей; три средние — слегка выступающий павильон с входной аркой в три этажа;
  на Park Row красный песчаник ниже 10-го этажа, выше — светлый («buff») кирпич и терракота;
  колонны низа — красный гранит, простенки — серый гранит;
- Frankfort St: ~41 м, красный песчаник ниже 3-го этажа, выше светлый кирпич и терракота;
- скруглённый угол Park Row × Frankfort со входом; у него фигуры Правосудия и Истины;
- четыре бронзовые женские фигуры-факелоносицы (Карл Биттер) у средних окон 3-го этажа;
- четыре кариатиды ~4,9 м из чернёной меди у окон 12-го этажа;
- в средних осях этажи 5–10 — три яруса двухсветных арок на парных колоннах; на скруглённом углу этажи 5–10 —
  тоже три яруса двухсветных арок; в крайних осях Park Row — двухсветные арки над мезонином и 3-м этажом,
  арочные окна 12-го этажа.

ПРИБЛИЗИТЕЛЬНО, по общему виду фотографий эпохи (обмеров нет): высоты этажей, ширины проёмов, профили карнизов,
модульоны, балконы 11-го этажа, фронтон над павильоном и скульптурная группа в нём (условные фигуры), квадратный
подиум и двухъярусный барабан купола, число рёбер и люкарн, фонарь, флаг; положение купола — над серединой фасада
Park Row (как на фотографиях), отступ от фасада — на глаз. Ярусы Frankfort St взяты как у углов (двухсветные арки).
Задние стены к соседям — светлый кирпич с рядовыми окнами, без парадной отделки. Фигуры — упрощённые силуэты."""
import math
import numpy as np
from dkit import Fr, prism, inset
import landmarks as LM
import bridge as BR

V = LM.V

PRD = np.array((0.84, 0.54))          # вдоль Park Row
PRE = np.array((0.54, -0.84))         # от Park Row вглубь


def _sbox(fr, prof, y0, y1, mat, col=None):
    """Профиль (u, z) против часовой, вытянутый поперёк стены от y0 до y1 (копия life.sbox)."""
    p = np.asarray(prof, dtype=np.float64)
    n = len(p)
    fr.M.ngon(fr.W(p[:, 0], y1, p[:, 1]), p, mat, col)
    fr.M.ngon(fr.W(p[::-1, 0], y0, p[::-1, 1]), p[::-1], mat, col)
    q = np.roll(p, -1, 0)
    c = lambda a, y: np.column_stack([a[:, 0], np.full(n, y), a[:, 1]])
    fr.quad(np.stack([c(p, y0), c(q, y0), c(q, y1), c(p, y1)], 1), mat, col)


def sub(fr, u0, y0=0.0):
    """Подрамник: та же стена, начало сдвинуто на u0 вдоль и y0 наружу."""
    return Fr(fr.M, fr.o + fr.u * u0 + fr.n * y0, fr.u, uo=fr.uo + u0)


def column(M, p, z0, z1, r, mat, col, rot=0.0, n=12):
    """Колонна: квадратный плинт, база, ствол с утонением, капитель, абака."""
    x, y = float(p[0]), float(p[1])
    h = z1 - z0
    zb, zc = z0 + min(0.35, h * 0.07), z1 - min(0.5, h * 0.09)
    prism(M, x, y, r * 1.45 * 1.414, z0, z0 + (zb - z0) * 0.45, 4, mat, col, rot=rot + math.pi / 4)
    LM.lathe(M, x, y, [(r * 1.35, z0 + (zb - z0) * 0.45), (r * 1.3, z0 + (zb - z0) * 0.75), (r * 1.1, zb), (r, zb)], n, mat, col)
    prism(M, x, y, r, zb, zc, n, mat, col, r1=r * 0.86, cap=False)
    LM.lathe(M, x, y, [(r * 0.86, zc), (r * 0.95, zc + (z1 - zc) * 0.15), (r * 1.25, zc + (z1 - zc) * 0.7)], n, mat, col)
    prism(M, x, y, r * 1.5 * 1.414, zc + (z1 - zc) * 0.7, z1, 4, mat, col, rot=rot + math.pi / 4)


def statue(fr, u, y, z, h, mat, col, pose='torch', flame=None):
    """Упрощённая фигура в драпировке: юбка-конус, торс, голова, руки трубками.
    pose: torch — правая рука с факелом вверх; carry — кариатида, обе руки к голове; stand — руки вниз."""
    M = fr.M
    c = fr.W(u, y, 0.0)
    x0, y0 = float(c[0]), float(c[1])
    prism(M, x0, y0, 0.16 * h, z, z + 0.5 * h, 10, mat, col, r1=0.095 * h, cap=False)
    prism(M, x0, y0, 0.095 * h, z + 0.5 * h, z + 0.74 * h, 10, mat, col, r1=0.11 * h)
    prism(M, x0, y0, 0.035 * h, z + 0.74 * h, z + 0.80 * h, 6, mat, col)
    LM.lathe(M, x0, y0, [(0.045 * h, z + 0.80 * h), (0.06 * h, z + 0.85 * h), (0.05 * h, z + 0.91 * h), (0.0, z + 0.94 * h)], 8, mat, col)
    zs = z + 0.73 * h
    sh = [fr.W(u - 0.12 * h, y, zs), fr.W(u + 0.12 * h, y, zs)]
    if pose == 'torch':
        BR.tube(M, [sh[1], fr.W(u + 0.17 * h, y + 0.05 * h, z + 0.88 * h), fr.W(u + 0.15 * h, y + 0.08 * h, z + 1.05 * h)], 0.028 * h, 6, mat, col)
        BR.tube(M, [sh[0], fr.W(u - 0.15 * h, y + 0.03 * h, z + 0.58 * h), fr.W(u - 0.12 * h, y + 0.08 * h, z + 0.45 * h)], 0.028 * h, 6, mat, col)
        t = fr.W(u + 0.15 * h, y + 0.08 * h, 0.0)
        prism(M, float(t[0]), float(t[1]), 0.03 * h, z + 1.0 * h, z + 1.12 * h, 6, mat, col, r1=0.05 * h)
        if flame is not None:
            prism(M, float(t[0]), float(t[1]), 0.05 * h, z + 1.12 * h, z + 1.26 * h, 6, flame[0], flame[1], r1=0.0)
    elif pose == 'carry':
        for s in (-1, 1):
            BR.tube(M, [sh[(s + 1) // 2], fr.W(u + s * 0.2 * h, y + 0.02 * h, z + 0.9 * h), fr.W(u + s * 0.05 * h, y, z + 1.0 * h)], 0.03 * h, 6, mat, col)
        prism(M, x0, y0, 0.12 * h, z + 0.94 * h, z + 1.02 * h, 4, mat, col, rot=math.atan2(fr.u[1], fr.u[0]) + math.pi / 4)
    else:
        for s in (0, 1):
            BR.tube(M, [sh[s], fr.W(u + (s * 2 - 1) * 0.14 * h, y + 0.02 * h, z + 0.5 * h)], 0.028 * h, 6, mat, col)


def cornice(fr, u0, u1, z, P, mat, col, e0=0.0, e1=0.0, big=True):
    """Карниз: архитрав, фриз, зубчики, модульоны, корона, венчающий валик. P — вынос короны."""
    a, b = u0 - e0, u1 + e1
    fr.box(a + e0 * 0.3, b - e1 * 0.3, -0.4, 0.12, z, z + 0.22, mat, col, 'ftblr')
    fr.box(a + e0 * 0.4, b - e1 * 0.4, -0.4, 0.04, z + 0.22, z + 0.62, mat, col * 0.97, 'f')
    fr.box(a + e0 * 0.5, b - e1 * 0.5, -0.4, 0.2, z + 0.62, z + 0.75, mat, col, 'ftblr')
    ud = np.arange(a + e0 * 0.6 + 0.1, b - e1 * 0.6 - 0.1, 0.24)
    fr.box(ud - 0.07, ud + 0.07, 0.0, 0.32, z + 0.62, z + 0.78, mat, col * 0.92, 'fblr')
    if big:
        um = np.arange(a + e0 * 0.8 + 0.35, b - e1 * 0.8 - 0.3, 0.75)
        fr.box(um - 0.1, um + 0.1, 0.0, P - 0.12, z + 0.78, z + 1.05, mat, col * 0.95, 'fblr')
        fr.box(um - 0.1, um + 0.1, 0.0, 0.25, z + 0.62, z + 0.78, mat, col * 0.95, 'fblr')
    fr.box(a, b, -0.4, P, z + 1.05, z + 1.32, mat, col, 'ftblr')
    fr.box(a + e0 * 0.05, b - e1 * 0.05, -0.4, P + 0.08, z + 1.32, z + 1.45, mat, col, 'ftblr')
    return z + 1.45


def balcony(fr, uc, w, z, d, M_iron, Tm, Tc):
    """Балкон: плита на консолях, чугунная решётка."""
    fr.box(uc - w / 2, uc + w / 2, 0.0, d, z, z + 0.2, Tm, Tc, 'ftblr')
    for s in (-1, 1):
        fr.box(uc + s * (w / 2 - 0.3) - 0.12, uc + s * (w / 2 - 0.3) + 0.12, 0.0, d - 0.1, z - 0.6, z, Tm, Tc * 0.95, 'fblr')
    ub = np.arange(uc - w / 2 + 0.06, uc + w / 2 - 0.02, 0.14)
    fr.box(ub - 0.015, ub + 0.015, d - 0.08, d - 0.05, z + 0.2, z + 1.0, M_iron, None, 'fk')
    fr.box(uc - w / 2, uc + w / 2, d - 0.1, d - 0.03, z + 0.98, z + 1.05, M_iron, None, 'ftkb')
    for s in (-1, 1):
        ub = np.arange(0.06, d - 0.05, 0.14)
        fr.box(uc + s * (w / 2 - 0.04) - 0.015, uc + s * (w / 2 - 0.04) + 0.015, ub - 0.015, ub + 0.015, z + 0.2, z + 1.0, M_iron, None, 'lr')
        fr.box(uc + s * (w / 2 - 0.04) - 0.03, uc + s * (w / 2 - 0.04) + 0.03, 0.0, d - 0.03, z + 0.98, z + 1.05, M_iron, None, 'tlr')


def build(M, m, ring):
    m.setdefault('gilt', LM.flat('gilt', rough=0.32, metal=1.0))
    r0 = LM.ccw(ring)
    # углы: ищем угол Park Row × Frankfort (самый северный) и скругляем его
    k3 = int(np.argmax(r0 @ np.array((0.3, 1.0))))
    r0 = np.roll(r0, -(k3 + 1), 0)                 # теперь r0[3] — угол Park Row × Frankfort
    c3 = r0[3]
    RC = 6.0
    ein = (r0[2] - c3) / np.hypot(*(r0[2] - c3))   # от угла вдоль Frankfort вглубь
    eal = (r0[0] - c3) / np.hypot(*(r0[0] - c3))   # от угла вдоль Park Row
    cen = c3 + (ein + eal) * RC
    a1 = math.atan2(*(-eal)[::-1])
    a2 = math.atan2(*(-ein)[::-1])
    if a2 < a1:
        a2 += 2 * math.pi
    th = np.linspace(a1, a2, 5)
    arc = np.column_stack([cen[0] + RC * np.cos(th), cen[1] + RC * np.sin(th)])
    r = np.vstack([r0[:3], arc])
    r = LM.ccw(r)
    # индексы рёбер по направлению наружной нормали
    E = list(LM.edges(r))
    nE = len(E)

    def kind(u):
        nrm = np.array((u[1], -u[0]))
        if nrm @ np.array((-0.54, 0.84)) > 0.995:
            return 'park'
        if nrm @ np.array((0.84, 0.54)) > 0.995:
            return 'frank'
        if nrm @ np.array((-0.84, -0.54)) > 0.995 or nrm @ np.array((0.54, -0.84)) > 0.995:
            return 'back'
        return 'corner'

    def turn(i):
        u0, u1 = E[(i - 1) % nE][2], E[i][2]
        return abs(math.atan2(u0[0] * u1[1] - u0[1] * u1[0], u0 @ u1))

    RS = (m['stone'], V(0.84, 0.58, 0.50))           # красный песчаник
    RT = (m['stone'], V(0.92, 0.68, 0.60))           # песчаник, тяги и наличники
    BF = (m['buff'], V(0.98, 0.92, 0.84))            # светлый кирпич
    TB = (m['ashlar'], V(1.0, 0.90, 0.74))           # терракота
    GR = (m['granite'], V(0.80, 0.50, 0.44))         # красный гранит колонн
    GG = (m['granite'], V(0.80, 0.80, 0.80))         # серый гранит простенков
    BZ = (m['tin'], V(0.26, 0.22, 0.15))             # бронза
    CB = (m['tin'], V(0.12, 0.12, 0.11))             # чернёная медь
    GL = V(1.0, 0.86, 0.55)
    GT = (m['gilt'], GL)
    sash = (m['paint'], V(0.10, 0.08, 0.06))
    G = m['glass']
    IR = m['iron']

    def band(f, L, z0, z1, nb, W, T, kind='rect', ww=1.4, wh=2.2, sill=0.9, pil=0.0, ent=0.0, d=0.32, rust=False):
        LM.band(f, L, z0, z1, nb, W, T, G, kind, ww, wh, sill, pil, ent, sash, d, rust)

    def spandrel(f, L, nb, ww, z, d=0.32, mull=True, SP=None):
        SP = SP or (m['ashlar'], V(0.80, 0.74, 0.66))
        """Перемычка-простенок посреди двухсветной арки (серый гранит / терракота) и импосты-переплёты."""
        uc = (np.arange(nb) + 0.5) * L / nb
        f.box(uc - ww / 2, uc + ww / 2, -d - 0.03, -d + 0.02, z - 0.35, z + 0.35, SP[0], SP[1], 'ftb')
        if mull:
            for s in (-1, 1):
                f.box(uc + s * ww / 6 - 0.05, uc + s * ww / 6 + 0.05, -d - 0.04, -d - 0.01, z - 3.4, z + 3.2, *sash, 'f')

    ZB, Z4, Z5, Z11, Z12, ZA, ZC = 0.0, 13.4, 17.6, 42.2, 46.3, 51.5, 55.5
    TIER = 8.2

    def dbl_tiers(f, L, nb, ww, W, T, cols=None, pil=0.6):
        """Этажи 5–10: три яруса двухсветных арок."""
        for t in range(3):
            z0 = Z5 + t * TIER
            band(f, L, z0, z0 + TIER, nb, W, T, 'arch', ww, TIER - 0.8 - ww / 2 - 0.75, 0.8, pil, 0.75)
            spandrel(f, L, nb, ww, z0 + 4.1)
            if cols is not None:
                for uu in cols:
                    column(M, f.W(uu, 0.42, 0.0), z0 + 0.05, z0 + TIER - 0.9, 0.26, *T, rot=ang)

    ang = 0.0
    zroof = 57.0
    for i, (j, o, u, L) in enumerate(E):
        fr = Fr(M, o, u, uo=j * 3.7)
        ang = math.atan2(u[1], u[0])
        kd = kind(u)
        e0 = 1.5 * math.tan(turn(i) / 2) + 0.02
        e1 = 1.5 * math.tan(turn((i + 1) % nE) / 2) + 0.02
        if kind(E[(i - 1) % nE][2]) == 'back':
            e0 = 0.0
        if kind(E[(i + 1) % nE][2]) == 'back':
            e1 = 0.0
        if kd == 'back':
            nb = max(1, int(round(L / 3.0)))
            fr.box(0.0, L, -0.4, 0.0, 0.0, 13.4, *BF, 'f')                  # к соседям — глухо до 4-го этажа
            fr.box(0.0, L, -0.4, 0.05, 13.0, 13.4, *TB, 'ftb')
            z = Z4
            hs = [Z5 - Z4] + [4.1] * 6 + [Z12 - Z11, ZA - Z12, ZC - ZA]
            for k, hh in enumerate(hs):
                band(fr, L, z, z + hh, nb, BF, TB, 'rect', 1.3, min(2.3, hh - 1.4), 0.9, 0.0, 0.25 if k in (0, 6, 9) else 0.0)
                z += hh
            fr.box(-0.02, L + 0.02, -0.4, 0.25, ZC, ZC + 0.4, *TB, 'ftblr')
            fr.box(0.0, L, -0.4, 0.0, ZC + 0.4, zroof + 0.9, *BF, 'ftk')
            fr.box(-0.05, L + 0.05, -0.45, 0.08, zroof + 0.9, zroof + 1.05, *TB, 'ftblr')
            continue
        if kd == 'corner':
            # скруглённый угол: узкие грани по одной оси
            band(fr, L, ZB, 5.2, 1, RS, RT, 'rect', 1.3, 3.7, 0.25, 0.5, 0.3, rust=True)
            band(fr, L, 5.2, Z4, 1, RS, RT, 'arch', 1.3, 8.2 - 0.8 - 0.65 - 0.8, 0.8, 0.5, 0.6)
            band(fr, L, Z4, Z5, 1, BF, TB, 'rect', 1.2, 2.3, 0.9, 0.4, 0.3)
            dbl_tiers(fr, L, 1, 1.3, BF, TB, pil=0.4)
            band(fr, L, Z11, Z12, 1, BF, TB, 'rect', 1.2, 2.3, 0.9, 0.4, 0.2)
            band(fr, L, Z12, ZA, 1, BF, TB, 'arch', 1.2, 2.9, 1.0, 0.4, 0.4)
            band(fr, L, ZA, ZC, 1, BF, TB, 'rect', 1.0, 1.8, 0.9, 0.4, 0.0)
            cornice(fr, 0.0, L, ZC, 1.5, TB[0], TB[1], e0, e1)
            LM.balustrade(sub(fr, -e0 * 0.6), L + (e0 + e1) * 0.6, zroof, TB, 1.0)
            continue
        if kd == 'frank':
            nb = max(1, int(round(L / 5.8)))
            bw = L / nb
            band(fr, L, ZB, 5.2, nb, RS, RT, 'rect', 3.2, 3.9, 0.3, 0.9, 0.35, rust=True)
            band(fr, L, 5.2, Z4, nb, RS, RT, 'arch', 3.2, 8.2 - 0.8 - 1.6 - 0.75, 0.8, 0.9, 0.7)
            spandrel(fr, L, nb, 3.2, 9.3)
            band(fr, L, Z4, Z5, nb * 2, BF, TB, 'rect', 1.4, 2.4, 0.9, 0.5, 0.3)
            dbl_tiers(fr, L, nb, 3.4, BF, TB, pil=0.7)
            band(fr, L, Z11, Z12, nb * 2, BF, TB, 'rect', 1.4, 2.4, 0.9, 0.5, 0.25)
            for k in range(nb):
                if k % 2 == 1:
                    balcony(fr, (k + 0.5) * bw, 4.4, Z11 + 0.05, 0.85, IR, *TB)
            band(fr, L, Z12, ZA, nb * 2, BF, TB, 'arch', 1.4, 2.9, 1.0, 0.5, 0.4)
            band(fr, L, ZA, ZC, nb * 2, BF, TB, 'rect', 1.2, 1.9, 0.9, 0.5, 0.0)
            cornice(fr, 0.0, L, ZC, 1.5, TB[0], TB[1], e0, e1)
            LM.balustrade(sub(fr, -e0 * 0.6), L + (e0 + e1) * 0.6, zroof, TB, 1.0)
            continue
        # ---------------- Park Row: пять осей, три средние — павильон
        bw = L / 5.0
        PV = 0.9
        for uo_ in (0.0, 4 * bw):
            f = sub(fr, uo_)
            band(f, bw, ZB, 5.2, 1, RS, RT, 'rect', 3.2, 3.9, 0.3, 0.9, 0.35, rust=True)
            band(f, bw, 5.2, Z4, 1, RS, RT, 'arch', 3.2, 8.2 - 0.8 - 1.6 - 0.75, 0.8, 0.9, 0.7)
            spandrel(f, bw, 1, 3.2, 9.3)
            band(f, bw, Z4, Z5, 1, RS, RT, 'rect', 2.4, 2.4, 0.9, 0.7, 0.3)
            z = Z5
            for k in range(6):
                band(f, bw, z, z + 4.1, 1, RS, RT, 'rect', 2.4, 2.5, 0.9, 0.7, 0.3 if k % 2 == 1 else 0.0)
                z += 4.1
            band(f, bw, Z11, Z12, 1, BF, TB, 'rect', 2.2, 2.5, 0.9, 0.6, 0.25)
            balcony(f, bw / 2, 3.4, Z11 + 0.05, 0.85, IR, *TB)
            band(f, bw, Z12, ZA, 1, BF, TB, 'arch', 2.4, 2.8, 1.0, 0.6, 0.4)
            band(f, bw, ZA, ZC, 2, BF, TB, 'rect', 1.2, 1.9, 0.9, 0.6, 0.0)
        cornice(fr, 0.0, bw, ZC, 1.5, TB[0], TB[1], e0, 0.0)
        cornice(fr, 4 * bw, L, ZC, 1.5, TB[0], TB[1], 0.0, e1)
        LM.balustrade(sub(fr, -e0 * 0.6), bw + e0 * 0.6, zroof, TB, 1.0)
        LM.balustrade(sub(fr, 4 * bw), bw + e1 * 0.6, zroof, TB, 1.0)
        # боковые щёки павильона и крышка над выступом
        Lp = 3 * bw
        fr.box(bw, bw + 0.05, 0.0, PV, 0.0, ZC, *RS, 'l')
        fr.box(4 * bw - 0.05, 4 * bw, 0.0, PV, 0.0, ZC, *RS, 'r')
        fr.box(bw, 4 * bw, -0.4, PV, zroof - 0.08, zroof, *TB, 't')
        P = sub(fr, bw, PV)
        # низ павильона: боковые оси — двери и двухсветные арки, середина — входная арка в три этажа
        for uo_ in (0.0, 2 * bw):
            f = sub(P, uo_)
            band(f, bw, ZB, 5.2, 1, RS, RT, 'rect', 3.0, 3.9, 0.3, 0.0, 0.35, rust=True)
            band(f, bw, 5.2, Z4, 1, RS, RT, 'arch', 3.0, 8.2 - 0.8 - 1.5 - 0.75, 0.8, 0.0, 0.7)
            spandrel(f, bw, 1, 3.0, 9.3)
        fe = sub(P, bw)
        band(fe, bw, ZB, Z4, 1, RS, RT, 'arch', 4.2, Z4 - 0.05 - 2.1 - 1.0, 0.05, 0.0, 0.7, d=1.4, rust=True)
        uc = bw / 2
        fe.box(uc - 2.1, uc + 2.1, -1.36, -1.30, 0.0, 4.4, m['paint'], V(0.18, 0.12, 0.08), 'f')        # двери
        fe.box(uc - 0.05, uc + 0.05, -1.30, -1.26, 0.0, 4.4, m['paint'], V(0.10, 0.07, 0.05), 'f')
        for zz in (1.0, 2.6):
            fe.box(np.array((uc - 1.9, uc + 0.2)), np.array((uc - 0.2, uc + 1.9)), -1.30, -1.27, zz, zz + 1.3, m['paint'], V(0.13, 0.09, 0.06), 'f')
        fe.box(uc - 2.1, uc + 2.1, -1.36, -1.26, 4.4, 4.75, *BZ, 'ftb')                                   # фрамуга
        for q in np.linspace(uc - 2.1, uc + 2.1, 9)[1:-1]:
            fe.box(q - 0.03, q + 0.03, -1.36, -1.30, 4.75, 9.0, IR, None, 'f')
        fe.box(uc - 2.1, uc + 2.1, -1.36, -1.30, 6.8, 6.9, IR, None, 'f')
        for k, (h0, y1) in enumerate(((0.0, 1.6), (0.15, 1.3), (0.3, 1.0))):                            # ступени
            fe.box(uc - 2.6 + k * 0.1, uc + 2.6 - k * 0.1, -1.3, y1 - 0.9 + 0.9, h0, h0 + 0.15, *GG, 'ftlr')
        # гранитные колонны низа у простенков павильона
        for uu in (0.0, bw - 0.0, 2 * bw, 3 * bw):
            uu = min(max(uu, 0.45), Lp - 0.45)
            column(M, P.W(uu, 0.45, 0.0), 0.3, 4.85, 0.36, *GR, rot=ang)
        # фонари у входа
        for s in (-1, 1):
            q = fe.W(uc + s * 3.0, 1.9, 0.0)
            prism(M, q[0], q[1], 0.22, 0.0, 0.5, 8, IR)
            prism(M, q[0], q[1], 0.08, 0.5, 3.4, 8, IR, r1=0.06)
            for t in (-1, 1):
                w = fe.W(uc + s * 3.0 + t * 0.45, 1.9, 0.0)
                BR.tube(M, [(q[0], q[1], 3.1), (w[0], w[1], 3.35)], 0.03, 5, IR)
                prism(M, w[0], w[1], 0.2, 3.35, 3.75, 8, m['paint'], V(0.95, 0.88, 0.70), r1=0.16)
            prism(M, q[0], q[1], 0.25, 3.4, 3.95, 8, m['paint'], V(0.95, 0.88, 0.70), r1=0.18)
        # факелоносицы у средних окон 3-го этажа (четыре, на консолях)
        for uu in (bw - 0.45, bw + 0.45, 2 * bw - 0.45, 2 * bw + 0.45):
            P.box(uu - 0.42, uu + 0.42, 0.0, 0.95, 8.7, 9.05, *RT, 'ftblr')
            P.box(uu - 0.3, uu + 0.3, 0.0, 0.7, 8.2, 8.7, *RT, 'fblr')
            statue(P, uu, 0.55, 9.05, 3.4, *BZ, pose='torch', flame=GT)
        # этаж 4 и ярусы двухсветных арок на парных колоннах
        band(P, Lp, Z4, Z5, 3, RS, RT, 'rect', 2.6, 2.4, 0.9, 0.0, 0.3)
        cols = []
        for uu in (0.0, bw, 2 * bw, Lp):
            for s in (-0.4, 0.4):
                v = uu + s
                if 0.25 < v < Lp - 0.25:
                    cols.append(v)
        cols = [0.35, 0.95] + [c for c in cols if 0.9 < c < Lp - 0.9] + [Lp - 0.95, Lp - 0.35]
        dbl_tiers(P, Lp, 3, 3.6, RS, RT, cols=cols, pil=0.0)
        band(P, Lp, Z11, Z12, 3, BF, TB, 'rect', 2.6, 2.5, 0.9, 0.7, 0.3)
        balcony(P, Lp / 2, 4.6, Z11 + 0.05, 0.9, IR, *TB)
        band(P, Lp, Z12, ZA, 3, BF, TB, 'arch', 2.6, 2.6, 1.0, 0.7, 0.5)
        for uu in (bw - 0.5, bw + 0.5, 2 * bw - 0.5, 2 * bw + 0.5):                 # кариатиды 12-го этажа
            P.box(uu - 0.35, uu + 0.35, 0.0, 0.7, Z12 + 0.05, Z12 + 0.4, *TB, 'ftblr')
            statue(P, uu, 0.38, Z12 + 0.4, 4.6, *CB, pose='carry')
        band(P, Lp, ZA, ZC, 6, BF, TB, 'rect', 1.3, 1.9, 0.9, 0.7, 0.0)
        cornice(P, 0.0, Lp, ZC, 1.5, TB[0], TB[1], 0.0, 0.0)
        P.box(-0.4, 0.0, -PV - 0.4, 1.5, ZC + 1.05, ZC + 1.45, *TB, 'ftb')
        P.box(Lp, Lp + 0.4, -PV - 0.4, 1.5, ZC + 1.05, ZC + 1.45, *TB, 'ftb')
        # фронтон над серединой павильона, по бокам балюстрада
        pa, pb, ph = bw - 1.2, 2 * bw + 1.2, 4.2
        LM.balustrade(P, pa, zroof, TB, 1.0)
        LM.balustrade(sub(P, pb), Lp - pb, zroof, TB, 1.0)
        pm = (pa + pb) / 2
        P.box(pa, pb, -0.6, 0.3, zroof, zroof + 0.7, *TB, 'ftlr')
        _sbox(P, [(pa, zroof + 0.7), (pb, zroof + 0.7), (pm, zroof + 0.7 + ph)], -0.6, 0.15, *TB)
        sl = math.atan2(ph, (pb - pa) / 2)
        for s in (-1, 1):                                                              # наклонные карнизы
            x0, x1 = (pa, pm) if s < 0 else (pm, pb)
            z0_, z1_ = (zroof + 0.7, zroof + 0.7 + ph) if s < 0 else (zroof + 0.7 + ph, zroof + 0.7)
            dz = 0.45 / math.cos(sl)
            _sbox(P, [(x0 - 0.3 * (s < 0), z0_ - 0.05), (x1 + 0.3 * (s > 0), z1_ - 0.05), (x1 + 0.3 * (s > 0), z1_ + dz), (x0 - 0.3 * (s < 0), z0_ + dz)][::1 if s < 0 else 1], -0.6, 0.7, *TB)
        P.box(pa - 0.3, pb + 0.3, -0.6, 0.7, zroof + 0.55, zroof + 0.85, *TB, 'ftblr')
        statue(P, pm, 0.35, zroof + 0.85, 2.9, *BZ, pose='torch', flame=GT)                # группа в тимпане
        for s in (-1, 1):
            statue(P, pm + s * 1.9, 0.35, zroof + 0.85, 2.0, *BZ, pose='stand')
        for uu, zz in ((pa, zroof + 0.85), (pb, zroof + 0.85), (pm, zroof + 0.7 + ph + 0.4)):  # акротерии
            P.box(uu - 0.4, uu + 0.4, -0.3, 0.4, zz, zz + 0.6, *TB, 'ftblr')
            statue(P, uu, 0.05, zz + 0.6, 2.2, *CB, pose='torch' if uu == pm else 'stand', flame=GT)
        # купол — над серединой фасада Park Row
        dc = fr.W(L / 2, -9.6, 0.0)[:2]
        DU = u
        angp = ang
    roof = inset(r, 0.4)
    LM.roof_cap(M, m, roof, zroof)
    # ---------------- крыша: трубы, световой фонарь, бак, будка лифта
    cR = r.mean(axis=0)
    for f_ in (0.22, 0.78):
        q = r0[0] + (r0[1] - r0[0]) * f_ + PRD * 1.2
        fc = Fr(M, q - PRE * 0.8 - PRD * 0.6, PRE)
        fc.box(0.0, 1.6, -1.2, 0.0, zroof, zroof + 4.0, *BF, 'ftlrk')
        fc.box(-0.12, 1.72, -1.32, 0.12, zroof + 3.6, zroof + 3.85, *TB, 'ftblrk')
        prism(M, q[0], q[1], 0.25, zroof + 4.0, zroof + 4.6, 6, m['tin'], V(0.2, 0.2, 0.2))
    q = r0[1] + (r0[2] - r0[1]) * 0.5 - PRE * 3.0
    sq = LM.square(q, PRD, 5.0, 3.2)
    for j, o, uu, LL in LM.edges(sq):
        Fr(M, o, uu).box(0.0, LL, -0.15, 0.0, zroof, zroof + 3.2, m['tankwood'], V(0.75, 0.68, 0.58), 'f')
    LM.roof_cap(M, m, sq, zroof + 3.2, m['tin'], V(0.4, 0.4, 0.4))
    q = (r0[1] + r0[2]) / 2 - PRE * 9.0 - PRD * 6.0
    tk = q
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        BR.tube(M, [(tk[0] + 1.6 * math.cos(a), tk[1] + 1.6 * math.sin(a), zroof), (tk[0] + 1.3 * math.cos(a), tk[1] + 1.3 * math.sin(a), zroof + 3.0)], 0.08, 5, m['tankwood'], V(0.5, 0.45, 0.38))
    prism(M, tk[0], tk[1], 1.6, zroof + 3.0, zroof + 6.0, 14, m['tankwood'], V(0.62, 0.55, 0.45))
    prism(M, tk[0], tk[1], 1.75, zroof + 6.0, zroof + 7.0, 14, m['tankwood'], V(0.5, 0.45, 0.38), r1=0.1)
    for zz in (zroof + 3.6, zroof + 4.6, zroof + 5.6):
        prism(M, tk[0], tk[1], 1.63, zz, zz + 0.06, 14, IR, cap=False)
    q = r0[0] + (r0[1] - r0[0]) * 0.55 + PRD * 9.0
    sk = LM.square(q, PRE, 6.0, 3.0)
    LM.frustum(M, sk, zroof, LM.square(q, PRE, 6.0, 0.4), zroof + 1.3, m['skyglass'], V(0.6, 0.6, 0.6))
    # ---------------- купол: подиум, двухъярусный барабан, оболочка, люкарны, фонарь, флагшток
    c = dc
    zz = zroof
    base = LM.square(c, DU, 18.4, 18.4)
    LM.monument(M, m, base, [dict(z0=zz, z1=zz + 4.4, kind='rect', ww=1.2, wh=1.6, sill=1.2, pil=0.6, ent=0.45, bw=3.1)], BF, TB, sash=sash, bal=0.9)
    LM.roof_cap(M, m, base, zz + 4.4)
    for j, o, uu, LL in LM.edges(base):                                                 # угловые тумбы с урнами
        q = o + uu * 0.0
        prism(M, q[0], q[1], 0.9, zz + 4.4, zz + 5.9, 4, *TB, rot=angp + math.pi / 4)
        LM.lathe(M, q[0], q[1], [(0.35, zz + 5.9), (0.55, zz + 6.4), (0.45, zz + 6.9), (0.12, zz + 7.1), (0.05, zz + 7.5)], 10, *GT)
    zz += 4.4
    NP = 16
    R1 = 8.0
    rot0 = angp + math.pi / NP
    poly = lambda R, ofs=0.0: np.array([(c[0] + R * math.cos(rot0 + ofs + k * 2 * math.pi / NP), c[1] + R * math.sin(rot0 + ofs + k * 2 * math.pi / NP)) for k in range(NP)])
    d1 = poly(R1)
    LM.monument(M, m, d1, [dict(z0=zz, z1=zz + 7.4, kind='arch', ww=1.45, wh=3.9, sill=1.0, pil=0.35, ent=0.7, bw=3.1)], BF, TB, sash=sash, minL=2.0, bal=0.8)
    LM.roof_cap(M, m, d1, zz + 7.4)
    for k in range(NP):                                                                 # парные колонны у граней
        a = rot0 + k * 2 * math.pi / NP
        for s in (-0.075, 0.075):
            q = (c[0] + (R1 * math.cos(math.pi / NP) + 0.55) * math.cos(a + s), c[1] + (R1 * math.cos(math.pi / NP) + 0.55) * math.sin(a + s))
            column(M, q, zz + 0.05, zz + 6.65, 0.2, *TB, rot=a)
    zz += 7.4
    R2 = 7.3
    d2 = poly(R2)
    LM.monument(M, m, d2, [dict(z0=zz, z1=zz + 5.2, kind='arch', ww=1.1, wh=1.9, sill=1.3, pil=0.4, ent=0.6, bw=2.8)], BF, TB, sash=sash, minL=2.0)
    LM.roof_cap(M, m, d2, zz + 5.2)
    zz += 5.2
    prism(M, c[0], c[1], 7.75, zz, zz + 0.45, 32, *TB)
    zz += 0.45
    RD, HD = 7.5, 13.4
    t = np.radians(np.linspace(0, 78, 12))
    prof = [(float(RD * math.cos(q)), float(zz + HD * math.sin(q))) for q in t]
    LM.lathe(M, c[0], c[1], prof, 32, *GT)
    pa_ = np.array([p[0] for p in prof])
    pz_ = np.array([p[1] for p in prof])
    for k in range(NP):                                                                 # рёбра
        a0 = rot0 + k * 2 * math.pi / NP
        cs, sn = math.cos(a0), math.sin(a0)
        e = np.array((-sn, cs))
        for (q0, z0_), (q1, z1_) in zip(prof, prof[1:]):
            for (y_a, w_a), (y_b, w_b) in (((0.0, -0.17), (0.22, -0.13)), ((0.22, -0.13), (0.22, 0.13)), ((0.22, 0.13), (0.0, 0.17))):
                p = lambda rr, z_, w_: (c[0] + rr * cs + e[0] * w_, c[1] + rr * sn + e[1] * w_, z_)
                M.quads([[p(q0 + y_a, z0_, w_a), p(q0 + y_b, z0_, w_b), p(q1 + y_b, z1_, w_b), p(q1 + y_a, z1_, w_a)]][::1],
                        [[(0, 0), (0.3, 0), (0.3, 1), (0, 1)]], m['gilt'], GL * 0.82)
    for row, (deg, rad, step) in enumerate(((16.0, 0.75, 1), (44.0, 0.5, 2))):          # люкарны-окна двух рядов
        q = math.radians(deg)
        rr = RD * math.cos(q)
        zq = zz + HD * math.sin(q)
        for k in range(0, NP, step):
            a0 = rot0 + (k + 0.5) * 2 * math.pi / NP
            p0 = np.array((c[0] + (rr - 0.9) * math.cos(a0), c[1] + (rr - 0.9) * math.sin(a0)))
            uu = np.array((-math.sin(a0), math.cos(a0)))
            f = Fr(M, p0, uu)
            dep = 0.9 + 0.35
            f.box(-rad - 0.25, rad + 0.25, -0.2, dep, zq - 0.2, zq + 2 * rad + 0.35, m['gilt'], GL * 0.92, 'flrt')
            thh = np.linspace(0, 2 * math.pi, 17)
            ci = lambda R_, y_: np.column_stack([R_ * np.cos(thh), np.full(17, y_), zq + rad + 0.1 + R_ * np.sin(thh)])
            i_, o_ = ci(rad * 0.7, dep + 0.03), ci(rad, dep + 0.03)
            f.quad(np.stack([i_[:-1], i_[1:], o_[1:], o_[:-1]], 1), m['gilt'], GL * 0.7)
            f.box(-rad * 0.7, rad * 0.7, dep, dep + 0.01, zq + rad + 0.1 - rad * 0.7, zq + rad + 0.1 + rad * 0.7, G, V(0.4, 0.4, 0.4), 'f')
            _sbox(f, [(-rad - 0.45, zq + 2 * rad + 0.35), (rad + 0.45, zq + 2 * rad + 0.35), (0.0, zq + 2 * rad + 0.35 + rad * 0.7)], -0.2, dep + 0.12, m['gilt'], GL * 0.85)
    zl = prof[-1][1]
    rl = prof[-1][0]
    # смотровая галерея с решёткой
    prism(M, c[0], c[1], rl + 1.0, zl - 0.3, zl, 24, *TB)
    for k in range(48):
        a = k * math.pi / 24
        q = (c[0] + (rl + 0.9) * math.cos(a), c[1] + (rl + 0.9) * math.sin(a))
        prism(M, q[0], q[1], 0.03, zl, zl + 1.05, 4, IR)
    prism(M, c[0], c[1], rl + 0.92, zl + 1.0, zl + 1.08, 48, IR, cap=False)
    # фонарь: колонны, остеклённый сердечник, антаблемент, главка, шар, флагшток
    prism(M, c[0], c[1], 1.05, zl, zl + 3.8, 16, G, V(0.45, 0.45, 0.45), cap=False)
    for k in range(8):
        a = k * math.pi / 4 + rot0
        column(M, (c[0] + 1.3 * math.cos(a), c[1] + 1.3 * math.sin(a)), zl, zl + 3.8, 0.12, m['gilt'], GL, rot=a, n=8)
    prism(M, c[0], c[1], 1.6, zl + 3.8, zl + 4.4, 16, m['gilt'], GL * 0.9)
    LM.lathe(M, c[0], c[1], [(1.45, zl + 4.4), (1.25, zl + 5.2), (0.85, zl + 5.9), (0.35, zl + 6.3), (0.12, zl + 6.45)], 16, *GT)
    zt = zl + 6.45
    LM.lathe(M, c[0], c[1], [(0.1, zt), (0.3, zt + 0.15), (0.38, zt + 0.4), (0.3, zt + 0.65), (0.06, zt + 0.8)], 12, *GT)
    zt += 0.8
    prism(M, c[0], c[1], 0.08, zt, zt + 7.0, 8, m['paint'], V(0.85, 0.83, 0.78), r1=0.045)
    prism(M, c[0], c[1], 0.12, zt + 7.0, zt + 7.25, 8, *GT)
    # флаг (полосатый, по ветру вдоль Park Row)
    ff = Fr(M, c + PRD * 0.06, PRD)
    fw, fh, ztop = 3.6, 2.0, zt + 6.9
    for s in range(7):
        h0 = ztop - fh + s * fh / 7
        ff.box(0.0, fw, -0.01, 0.01, h0, h0 + fh / 7, m['paint'], V(0.62, 0.12, 0.12) if s % 2 == 0 else V(0.92, 0.90, 0.86), 'fk')
    ff.box(0.0, fw * 0.4, -0.012, 0.012, ztop - fh * 4 / 7 + 0.001, ztop, m['paint'], V(0.12, 0.16, 0.36), 'fk')
    print('[lm_world] dome top %.1f m, lantern top %.1f m' % (zt + 7.25, zl + 6.45))
