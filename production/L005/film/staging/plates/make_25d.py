# -*- coding: utf-8 -*-
# make_25d.py — 2,5D-слои локаций L005 («2D в 3D-пространстве»): плейт -> слои с альфой + карта глубины каждого слоя + движения камеры.
#   python -X utf8 production/L005/film/staging/plates/make_25d.py [имя ...] [--sheet]      (имена — ключи SPEC ниже; без имён — все)
# Вход: plates/bg_<имя>.png (+ ночной вариант), «пустой» вариант того же рисунка gpt/raw/<имя>_clean.png (gpt/make_clean.py: GPT убрал мебель —
#   стена, пол, окно продолжаются за столом тем же стилем), разметка plates.json (vy, сиденья, кисти, плоскости).
# Выход: plates/25d/<имя>_<слой>.png (RGBA, обрезка по слою, координаты — rect в JSON), _<слой>_t.png (карта доверия для QA: зелёный — исходный
#   пиксель плейта, жёлтый — дорисовано (GPT-пустой вариант / продолжение предмета), за пределами — прозрачно/красное поле плейта),
#   _<слой>_n.png (ночь), plates/25d/<имя>.json (слои, сетки глубин, сиденья, движения с безопасными пределами из 25d/safe.json).
# Как режется: маска предмета = |плейт − пустой вариант| внутри грубого прямоугольника/полигона (точный силуэт с контуром, без ореола фона);
#   комната = плейт, где предметы вырезаны и заменены пустым вариантом (цвет подогнан по кольцу вокруг дыры — шва нет);
#   окно/небо — отдельный дальний слой, продолжен зеркально за раму на ext px; закрытая ближним предметом часть дальнего предмета
#   (стул под столешницей) — продолжена на ext px. В покое (камера в нуле) слои складываются в плейт: проверка в конце (|Δ|).
# Глубина (метры; камера 1.6 м, фокус F px; точка пола на строке y — z = F·1.6/(y − vy)): комната — min(пол, потолок, стена по линии пола wall),
#   предмет — карточка на глубине своей опоры (cardY) или «стол» box(front, base, back): фасад — карточка на глубине низа base,
#   столешница — горизонтальная плоскость, проходящая через верхнюю кромку front (высота стола выходит сама: 0.76–0.78 м).
import json, os, sys, base64
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '25d'); GPT = os.path.join(HERE, 'gpt', 'raw')
META = json.load(open(os.path.join(HERE, 'plates.json'), encoding='utf-8'))
F, HC, PAD, STEP, W, H = 1900.0, 1.6, 128, 12, 1920, 1080
P = PAD

def fz(y, vy): return F * HC / np.maximum(np.asarray(y, np.float64) - vy, 1.0)
def wall_z(xs, pts, vy): return fz(np.interp(xs, [p[0] for p in pts], [p[1] for p in pts]), vy)

# ---------- правила глубины: (X, Y) пиксели плейта (массивы) -> z ----------
def rule_fn(r, vy, room):
    t = r[0]
    if t == 'room':
        wl, ceil = room['wall'], room.get('ceil')
        def f(X, Y):
            z = np.broadcast_to(wall_z(X, wl, vy), np.broadcast(X, Y).shape).astype(np.float64).copy()
            fl = Y > vy + 1; z = np.where(fl, np.minimum(z, fz(Y, vy)), z)
            if ceil: c = Y < vy - 1; z = np.where(c, np.minimum(z, F * (ceil - HC) / np.maximum(vy - Y, 1)), z)
            return z
        return f
    if t == 'card': return lambda X, Y: np.full(np.broadcast(X, Y).shape, float(r[1]))
    if t == 'cardY': return lambda X, Y: np.full(np.broadcast(X, Y).shape, float(fz(r[1], vy)))
    if t == 'box':   # ('box', front, base, back, zmax)
        front, base, back = r[1], r[2], r[3]; zmax = r[4] if len(r) > 4 else 1e9
        zf = float(fz(base, vy)); a = zf * (front - vy) / F
        def f(X, Y):
            Yb = np.broadcast_to(Y, np.broadcast(X, Y).shape).astype(np.float64)
            top = F * a / np.maximum(np.maximum(Yb, back) - vy, 1)
            return np.minimum(np.where(Yb >= front, zf, top), zmax)
        f.zf, f.a = zf, a
        return f
    raise ValueError(r)
def box_z(r, vy, y):   # глубина столешницы стола r на строке y (для сидящих: строка кистей)
    f = rule_fn(r, vy, None); return float(f(np.array([960.0]), np.array([float(y)]))[0])

# ---------- спецификации ----------
def seatz(box, vy, wall):
    """сидящий ЗА столом (2026-11-26, «сидят НА столе» — правка Рауана): герой на глубине задней кромки столешницы + 0.15 м (не дальше стены − 0.4),
    стул — ещё на 0.3 м дальше; столешница рисуется после корпуса и закрывает живот, руки — после фасада (kit.js). -> (z героя, z стула, z фасада)"""
    zb = min(box_z(box, vy, box[3]), wall - .3); zc = min(zb + .15, wall - .4); return zc, min(zc + .3, wall - .1), rule_fn(box, vy, None).zf
def seat(zc, zf): return {'z': round(zc, 3), 'front': round(zf, 3)}
def chairsRef(name):   # вариант «убраны только стулья» (gpt/make_clean.py, 3-я волна): точная видимая часть стула; нет файла — прежняя маска
    f = f'{name}_chairs_clean'; return dict(ref=f, first=True) if os.path.exists(os.path.join(GPT, f + '.png')) else {}

def arch(x0, x1, top, bottom, inset=8, n=24):
    x0 += inset; x1 -= inset; top += inset; rx = (x1 - x0) / 2; cx = (x0 + x1) / 2; sp = top + rx
    pts = [(x0, bottom), (x0, sp)] + [(cx - rx * np.cos(a), sp - rx * np.sin(a)) for a in np.linspace(0, np.pi, n)] + [(x1, sp), (x1, bottom)]
    return [(float(a), float(b)) for a, b in pts]
R = lambda *a: ('rect', a)
def notdark(B, lum=62, sat=45):    # стекло/вид без тёмной рамы (переплёты окна остаются стеной)
    mx, mn = B.max(-1), B.min(-1); return ~((B.mean(-1) < lum) & ((mx - mn) < sat))
def bluish(B, d=6): return B[..., 2] > B[..., 0] + d
def notbrown(A): return ~((A[..., 0] > A[..., 1] + 22) & (A[..., 0] > A[..., 2] + 30))   # не дерево помоста (свидетель: сукно, микрофоны, кресло)
def dark(A): return A.mean(-1) < 105   # чугун фонаря (фасад вокруг — светлый)
def leaf(A): return (A[..., 2] < 80) & (A[..., 1] > 80) & (A[..., 1] > A[..., 2] + 40)   # листва: жёлто-зелёная, синего мало (маркиза и фасад — не листва)

def moves_std(o):
    """o: wide, push(tgt, dist), side(view, dx), crane(view, dy, pivot), orbit(view, deg, pivot)"""
    M = {}
    t, dist = o['push']; d = np.array([(t[0] - 960) / F, -(t[1] - 540) / F, -1.0]); d = d / np.linalg.norm(d) * dist
    b = {'x': round(d[0], 4), 'y': round(d[1], 4), 'z': round(d[2], 4)}
    M['pushIn'] = {'view': o['wide'], 'a': {}, 'b': b, 'note': f'наезд в глубину на точку {t} (до {dist} м)'}
    M['pullOut'] = {'view': o['wide'], 'a': b, 'b': {}, 'note': 'отъезд из глубины (обратный pushIn)'}
    v, dx = o['side']
    M['travelR'] = {'view': v, 'a': {'x': -dx}, 'b': {'x': dx}, 'note': f'проезд вправо ±{dx} м'}
    M['travelL'] = {'view': v, 'a': {'x': dx}, 'b': {'x': -dx}, 'note': f'проезд влево ±{dx} м'}
    v, dy, pv = o['crane']
    M['craneDown'] = {'view': v, 'a': {'y': dy}, 'b': {'y': -dy}, 'pivot': pv, 'note': f'кран вниз ±{dy} м, точка {pv[:2]} на месте'}
    M['craneUp'] = {'view': v, 'a': {'y': -dy}, 'b': {'y': dy}, 'pivot': pv, 'note': f'кран вверх ±{dy} м, точка {pv[:2]} на месте'}
    v, deg, pv = o['orbit']; zp = pv[2]; th = np.radians(deg)
    e = {'x': round(zp * np.sin(th), 4), 'z': round(-zp * (1 - np.cos(th)), 4), 'yaw': -deg}
    w = {'x': -e['x'], 'z': e['z'], 'yaw': deg}
    M['orbitR'] = {'view': v, 'a': w, 'b': e, 'pivot': pv, 'note': f'облёт вокруг точки {pv[:2]} (z {zp} м), ±{deg}°'}
    M['orbitL'] = {'view': v, 'a': e, 'b': w, 'pivot': pv, 'note': f'облёт в другую сторону, ±{deg}°'}
    return M
V = lambda cx, cy, k: {'cx': cx, 'cy': cy, 'k': k}

def S_hunt(night=False):
    vy = 434; box = ('box', 650, 848, 610); zs = box_z(box, vy, 630); zc, zch, zf = seatz(box, vy, 9.78)
    return dict(meta='hunt_office', night=dict(plate='bg_hunt_office_night.png', clean='hunt_office_night_clean'),
        room=dict(wall=[(0, 745), (1920, 745)], ceil=3.34),
        layers=[
            dict(name='far', kind='far', parts=[dict(shape=[R(548, 247, 866, 491), R(889, 247, 1247, 491), R(1270, 247, 1583, 491)], minus=[R(1528, 180, 1586, 300)], mode='color', color=notdark)], rule=('card', 40), ext=220, side='rep'),   # тёмные шнуры жалюзи — в слой комнаты
            dict(name='room', kind='room'),
            dict(name='chair', kind='obj', **chairsRef('hunt_office'), parts=[dict(shape=[R(795, 390, 1050, 612)], rule=('card', zch))], ext=40, extrude='down'),
            dict(name='deskTop', kind='obj', parts=[dict(shape=[R(330, 600, 1515, 652), R(398, 548, 632, 628), R(628, 536, 800, 630), R(808, 536, 985, 630), R(990, 536, 1160, 630), R(1358, 582, 1478, 630)], rule=box), dict(shape=[R(1138, 410, 1352, 622)], rule=box, thr=44)], z=zc - .05, ext=30),
            dict(name='deskFront', kind='obj', parts=[dict(shape=[R(330, 650, 1515, 860)], rule=box)], ext=0),
        ],
        seats={'desk': seat(zc, zf)}, quads={'top': 'deskTop'},
        moves=moves_std(dict(wide=V(960, 540, 1.04), push=((925, 560), 2.6), side=(V(960, 540, 1.18), .5), crane=(V(960, 560, 1.18), .35, [925, 600, zs]), orbit=(V(960, 540, 1.15), 5, [925, 600, zs]))))

def S_bache():
    return dict(meta='bache', room=dict(wall=[(0, 610), (225, 560), (1560, 560), (1920, 640)], ceil=6.9),
        layers=[
            dict(name='room', kind='room'),
            dict(name='row2', kind='obj', parts=[dict(shape=[R(590, 462, 860, 728)], rule=('cardY', 715)), dict(shape=[R(1065, 462, 1322, 728)], rule=('cardY', 715))], ext=40),
            dict(name='deskL', kind='obj', parts=[dict(shape=[R(250, 468, 685, 822)], rule=('cardY', 810))], ext=40),
            dict(name='nearL', kind='obj', parts=[dict(shape=[R(-P, -P, 228, 884), R(-P, 438, 312, 888)], rule=('cardY', 870))], ext=40),
            dict(name='deskR', kind='obj', parts=[dict(shape=[R(1255, 448, 1772, 922), R(1760, 545, W + P, 922)], rule=('cardY', 905))], ext=40),
        ], seats={}, quads={},
        moves=moves_std(dict(wide=V(960, 540, 1.04), push=((960, 600), 3.0), side=(V(960, 540, 1.18), .4), crane=(V(960, 560, 1.18), .4, [960, 700, float(fz(700, 500))]), orbit=(V(960, 560, 1.18), 4, [960, 880, float(fz(880, 500))]))))

def S_board():
    vy = 473; box = ('box', 636, 782, 570, 14.8); zs = box_z(box, vy, 612); zh = box_z(box, vy, 610); zc, zch, zf = seatz(box, vy, 15.05)
    return dict(meta='comex_board', room=dict(wall=[(0, 750), (265, 675), (1655, 675), (1920, 740)], ceil=4.5),
        layers=[
            dict(name='room', kind='room'),
            dict(name='chairs', kind='obj', **chairsRef('comex_board'), parts=[dict(shape=[R(328, 492, 1497, 602)], rule=('card', zch)), dict(shape=[R(1512, 418, 1792, 642)], rule=('card', zch))], ext=40, extrude='down'),
            dict(name='tableTop', kind='obj', parts=[dict(shape=[R(120, 560, 1810, 638), R(485, 495, 548, 606), R(1348, 495, 1412, 606), R(410, 545, 460, 600), R(698, 545, 742, 600), R(898, 545, 942, 600), R(1100, 545, 1144, 600), R(1430, 545, 1474, 600)], rule=box)], z=zs + .03, ext=30),
            dict(name='tableFront', kind='obj', parts=[dict(shape=[R(118, 636, 1812, 805)], rule=box)], ext=0),
        ], seats={**{f'b{i}': seat(zc, zf) for i in range(6)}, 'head': seat(zc, zf)}, quads={'top': 'tableTop'},
        moves=moves_std(dict(wide=V(960, 540, 1.04), push=((960, 560), 2.6), side=(V(960, 540, 1.18), .5), crane=(V(960, 560, 1.18), .35, [960, 600, zs]), orbit=(V(960, 540, 1.15), 5, [960, 600, zs]))))

def S_boca():
    vy = 457; box = ('box', 648, 825, 610); zs = box_z(box, vy, 638); zc, zch, zf = seatz(box, vy, 14.8)
    chand = [R(285, -P, 500, 245), R(795, -P, 1125, 220), R(1425, -P, 1635, 250)]
    return dict(meta='boca', room=dict(wall=[(0, 662), (1920, 662)], ceil=4.6),
        layers=[
            dict(name='far', kind='far', parts=[dict(shape=[('poly', arch(205, 582, 178, 648)), ('poly', arch(718, 1205, 152, 648)), ('poly', arch(1345, 1722, 178, 648))], minus=chand, mode='color', color=notdark)], rule=('card', 30), ext=200),
            dict(name='room', kind='room'),
            dict(name='chairs', kind='obj', **chairsRef('boca'), parts=[dict(shape=[R(258, 518, 1692, 632)], rule=('card', zch))], ext=40, extrude='down'),
            dict(name='tableTop', kind='obj', parts=[dict(shape=[R(140, 560, 1785, 602), R(105, 600, 1815, 652)], rule=box)], z=zc - .05, ext=30),
            dict(name='tableFront', kind='obj', parts=[dict(shape=[R(98, 646, 1822, 845)], rule=box)], ext=0),
        ], seats={f'b{i}': seat(zc, zf) for i in range(8)}, quads={'top': 'tableTop'},
        moves=moves_std(dict(wide=V(960, 540, 1.04), push=((960, 600), 2.4), side=(V(960, 540, 1.18), .5), crane=(V(960, 560, 1.18), .35, [960, 620, zs]), orbit=(V(960, 540, 1.15), 5, [960, 620, zs]))))

def S_town():
    vy = 570
    sky = [(-P, -P), (W + P, -P), (W + P, 74), (1812, 74), (1748, 126), (1748, 156), (1328, 156), (1328, 46), (1343, 46), (1343, 27), (583, 27), (583, 46), (598, 46), (598, 152), (212, 152), (212, 128), (135, 62), (-P, 62)]
    return dict(meta='town80', room=dict(wall=[(0, 765), (1920, 765)], ceil=None),
        layers=[
            dict(name='far', kind='far', parts=[dict(shape=[('poly', sky)], mode='poly', erode=2)], rule=('card', 300), ext=200, padOk=True),
            dict(name='room', kind='room'),
            dict(name='street', kind='obj', parts=[dict(shape=[('poly', [(462, 168), (564, 168), (564, 268), (532, 268), (532, 640), (560, 650), (560, 824), (466, 824), (470, 650), (494, 640), (494, 268), (462, 268)])], rule=('cardY', 815)), dict(shape=[R(38, 278, 432, 560)], rule=('cardY', 790), color=leaf), dict(shape=[R(216, 540, 252, 778)], rule=('cardY', 790)),
                                                    dict(shape=[R(1356, 626, 1478, 802)], rule=('cardY', 795)), dict(shape=[R(1502, 252, 1902, 540)], rule=('cardY', 790), color=leaf), dict(shape=[R(1684, 520, 1722, 728)], rule=('cardY', 790))], ext=40, extrude='down'),
            dict(name='cars', kind='obj', parts=[dict(shape=[('poly', [(-P, 636), (62, 638), (152, 698), (240, 708), (256, 760), (256, 832), (222, 890), (-P, 890)])], rule=('cardY', 880), thr=34),
                                                  dict(shape=[('poly', [(W + P, 640), (1862, 644), (1745, 698), (1636, 718), (1606, 770), (1610, 832), (1648, 890), (W + P, 890)])], rule=('cardY', 880), thr=34)], ext=0),
        ], seats={}, quads={'sign': 'room'},
        moves=moves_std(dict(wide=V(960, 540, 1.04), push=((960, 600), 3.0), side=(V(960, 540, 1.2), .8), crane=(V(960, 560, 1.18), .5, [960, 700, float(fz(765, vy))]), orbit=(V(960, 560, 1.15), 4, [960, 800, float(fz(800, vy))]))))

def S_smelter():
    vy = 498; box = ('box', 625, 800, 580, 10.9)
    win = arch(105, 455, 82, 466, inset=6)
    return dict(meta='smelter', room=dict(wall=[(0, 772), (1920, 772)], ceil=None),
        layers=[
            dict(name='far', kind='far', parts=[dict(shape=[('poly', win)], mode='color', color=bluish)], rule=('card', 40), ext=180),
            dict(name='room', kind='room'),
            dict(name='crucible', kind='obj', parts=[dict(shape=[R(1232, 428, 1482, 808)], rule=('cardY', 798), thr=62)], ext=0),
            dict(name='benchTop', kind='obj', parts=[dict(shape=[R(248, 408, 1190, 628), R(1190, 580, 1218, 628)], rule=box, thr=44)], ext=30),
            dict(name='benchFront', kind='obj', parts=[dict(shape=[R(246, 622, 1224, 812)], rule=box)], ext=0),
        ], seats={}, quads={'top': 'benchTop', 'crucible': 'crucible'},
        moves=moves_std(dict(wide=V(960, 540, 1.04), push=((760, 560), 2.4), side=(V(960, 540, 1.18), .45), crane=(V(960, 560, 1.18), .35, [760, 600, 10.0]), orbit=(V(960, 560, 1.15), 5, [900, 700, 9.0]))))

def S_living():
    vy = 376; box = ('box', 578, 765, 498, 10.9); zs = box_z(box, vy, 566); zc, zch, zf = seatz(box, vy, 11.5)
    return dict(meta='living71', room=dict(wall=[(0, 668), (130, 640), (1640, 640), (1920, 700)], ceil=None),
        layers=[
            dict(name='far', kind='far', parts=[dict(shape=[R(660, 45, 1265, 372)], mode='color', color=bluish)], rule=('card', 30), ext=200),
            dict(name='room', kind='room'),
            dict(name='tv', kind='obj', parts=[dict(shape=[R(20, 168, 438, 708)], rule=('cardY', 695), thr=40)], ext=0),
            dict(name='chairs', kind='obj', **chairsRef('living71'), parts=[dict(shape=[R(578, 362, 1372, 528)], rule=('card', zch), thr=48)], ext=40, extrude='down'),
            dict(name='tableTop', kind='obj', parts=[dict(shape=[R(402, 422, 1532, 582)], rule=box)], z=zc - .05, ext=30),
            dict(name='tableFront', kind='obj', parts=[dict(shape=[R(398, 576, 1537, 778)], rule=box)], ext=0),
        ], seats={k: seat(zc, zf) for k in ('chairL', 'chairC', 'chairR')}, quads={'tv': 'tv', 'top': 'tableTop'},
        moves=moves_std(dict(wide=V(960, 540, 1.04), push=((970, 520), 2.2), side=(V(960, 540, 1.18), .45), crane=(V(960, 540, 1.18), .35, [970, 540, zs]), orbit=(V(960, 540, 1.15), 5, [970, 540, zs]))))

def S_congress():
    vy = 440; dais = ('box', 492, 695, 478, 13.7); wit = ('box', 655, 860, 643); zw = box_z(wit, vy, 650); zc, zch, zf = seatz(wit, vy, 14.48); dc, dch, df = seatz(dais, vy, 14.48)
    mics = [R(378, 412, 468, 488), R(583, 412, 662, 488), R(773, 412, 842, 488), R(938, 408, 988, 488), R(1093, 412, 1162, 488), R(1273, 412, 1347, 488), R(1458, 412, 1547, 488)]
    return dict(meta='congress', plate_dir=os.path.join(HERE, '../../../../L003/film/staging/plates'), room=dict(wall=[(0, 650), (1920, 650)], ceil=None),
        layers=[
            dict(name='room', kind='room'),
            dict(name='daisChairs', kind='obj', **chairsRef('congress'), parts=[dict(shape=[R(278, 348, 1648, 494)] + mics, rule=('card', dch))], ext=40, extrude='down'),
            dict(name='dais', kind='obj', parts=[dict(shape=[R(112, 476, 1808, 708)], rule=dais)], under='congress_clean_dais', ext=40),
            dict(name='witnessChair', kind='obj', **(chairsRef('congress') or dict(ref='congress_clean_dais')), parts=[dict(shape=[R(862, 532, 1058, 652)], rule=('card', zch), color=notbrown)], ext=40, extrude='down'),
            dict(name='witnessTop', kind='obj', ref='congress_clean_dais', parts=[dict(shape=[R(560, 558, 1362, 660)], rule=wit, color=notbrown)], z=zc - .05, ext=30),
            dict(name='witnessFront', kind='obj', ref='congress_clean_dais', parts=[dict(shape=[R(552, 652, 1368, 880)], rule=wit)], ext=0),
        ], seats={'witness': seat(zc, zf), 'chair': seat(dc, df)}, quads={'nameplate': 'witnessTop'},
        moves=moves_std(dict(wide=V(960, 540, 1.04), push=((960, 600), 2.6), side=(V(960, 540, 1.18), .45), crane=(V(960, 560, 1.18), .35, [960, 620, zw]), orbit=(V(960, 540, 1.15), 5, [960, 640, zw]))))

def S_hl():
    vy = 386; box = ('box', 640, 870, 594); zc, zch, zf = seatz(box, vy, 7.8)
    return dict(meta='hl_office', room=dict(wall=[(0, 775), (1500, 770), (1920, 850)], ceil=None),
        layers=[
            dict(name='room', kind='room'),
            dict(name='chair', kind='obj', **chairsRef('hl_office'), parts=[dict(shape=[R(790, 462, 1072, 600)], rule=('card', zch))], ext=40, extrude='down'),
            dict(name='deskTop', kind='obj', parts=[dict(shape=[R(500, 588, 1370, 642), R(575, 515, 730, 615), R(1128, 405, 1272, 620), R(740, 575, 1010, 615)], rule=box)], z=zc - .05, ext=30),
            dict(name='deskFront', kind='obj', parts=[dict(shape=[R(498, 636, 1372, 890)], rule=box)], ext=0),
        ], seats={'desk': seat(zc, zf)}, quads={'top': 'deskTop', 'map': 'room'}, moves={})

def S_mex():
    vy = 387; box = ('box', 630, 852, 570, 7.64); zc, zch, zf = seatz(box, vy, 7.94)
    return dict(meta='mex_office', room=dict(wall=[(0, 770), (1920, 775)], ceil=None),
        layers=[
            dict(name='room', kind='room'),
            dict(name='chair', kind='obj', **chairsRef('mex_office'), parts=[dict(shape=[R(815, 385, 1105, 592)], rule=('card', zch))], ext=40, extrude='down'),
            dict(name='deskTop', kind='obj', parts=[dict(shape=[R(500, 560, 1420, 632), R(605, 485, 805, 600), R(1125, 425, 1295, 600)], rule=box)], z=zc - .05, ext=30),
            dict(name='deskFront', kind='obj', parts=[dict(shape=[R(498, 626, 1422, 872)], rule=box)], ext=0),
        ], seats={'desk': seat(zc, zf)}, quads={'top': 'deskTop', 'folder': 'deskTop'}, moves={})

def S_joiner():
    vy = 391; box = ('box', 640, 862, 550, 8.8); zc, zch, zf = seatz(box, vy, 9.1)
    return dict(meta='joiner_shack', room=dict(wall=[(0, 725), (1920, 725)], ceil=None),
        layers=[
            dict(name='far', kind='far', parts=[dict(shape=[R(830, 128, 1212, 392)], mode='color', color=bluish)], rule=('card', 40), ext=160),
            dict(name='room', kind='room'),
            dict(name='chairs', kind='obj', **chairsRef('joiner_shack'), parts=[dict(shape=[R(555, 405, 795, 560), R(1155, 405, 1395, 560)], rule=('card', zch))], ext=40, extrude='down'),
            dict(name='tableTop', kind='obj', parts=[dict(shape=[R(392, 525, 1518, 642), R(885, 355, 1025, 562), R(498, 515, 622, 600)], rule=box)], z=zc - .05, ext=30),
            dict(name='tableFront', kind='obj', parts=[dict(shape=[R(388, 636, 1522, 880)], rule=box)], ext=0),
        ], seats={'chairL': seat(zc, zf), 'chairR': seat(zc, zf)}, quads={'top': 'tableTop', 'map': 'tableTop'}, moves={})

SPEC = {'hunt_office': S_hunt, 'bache': S_bache, 'comex_board': S_board, 'boca': S_boca, 'town80': S_town, 'smelter': S_smelter, 'living71': S_living, 'congress': S_congress, 'hl_office': S_hl, 'mex_office': S_mex, 'joiner_shack': S_joiner}

# ---------- картинки ----------
def load_rgb(p): return np.asarray(Image.open(p).convert('RGB'), np.float32)
def fit_clean(name):
    im = Image.open(os.path.join(GPT, name + '.png')).convert('RGB'); w, h = im.size
    if w / h > 16 / 9: nw = round(h * 16 / 9); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = round(w * 9 / 16); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return np.asarray(im.resize((W, H), Image.LANCZOS), np.float32)
def align(A, C):   # субпиксельный сдвиг пустого варианта к плейту (фазовая корреляция контуров)
    e = lambda X: cv2.GaussianBlur(cv2.Canny(np.clip(X, 0, 255).astype(np.uint8), 60, 140).astype(np.float32), (0, 0), 2)
    (dx, dy), _ = cv2.phaseCorrelate(e(A), e(C), cv2.createHanningWindow((W, H), cv2.CV_32F))
    M = np.float32([[1, 0, -dx], [0, 1, -dy]]); return cv2.warpAffine(C, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT), (dx, dy)
padimg = lambda X: cv2.copyMakeBorder(X, P, P, P, P, cv2.BORDER_REFLECT_101)
def gblur(X, s): return cv2.GaussianBlur(X, (0, 0), s)
def fill_poly(shape_list, dil=0):
    m = np.zeros((H + 2 * P, W + 2 * P), np.uint8)
    for kind, a in shape_list:
        if kind == 'rect': x0, y0, x1, y1 = a; cv2.rectangle(m, (int(x0 + P), int(y0 + P)), (int(x1 + P), int(y1 + P)), 255, -1)
        else: cv2.fillPoly(m, [np.int32([[x + P, y + P] for x, y in a])], 255)
    return m > 0
def dil(m, r): return cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))) > 0 if r > 0 else m.copy()
def ero(m, r): return cv2.erode(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))) > 0 if r > 0 else m.copy()
def colmatch(A, C, hole):
    """C подгоняется к A по низкочастотной разнице в кольце вокруг дыры (нормированная свёртка) — заплатка без шва"""
    ring = dil(hole, 18) & ~dil(hole, 3); d = (A - C) * ring[..., None]; w = ring.astype(np.float32)
    out = np.zeros_like(C); ww = np.zeros(w.shape, np.float32)
    for s in (12, 40, 120):
        num = np.stack([gblur(d[..., c], s) for c in range(3)], -1); den = gblur(w, s)
        take = (ww < .5)[..., None] & (den > .02)[..., None]
        out = np.where(take, num / np.maximum(den, 1e-4)[..., None], out); ww = np.where(den > .02, 1, ww)
    return C + out

def moves_of(name, S):
    safe = json.load(open(os.path.join(OUT, 'safe.json'), encoding='utf-8')) if os.path.exists(os.path.join(OUT, 'safe.json')) else {}
    comp = json.load(open(os.path.join(OUT, 'compose.json'), encoding='utf-8')).get(name, {}) if os.path.exists(os.path.join(OUT, 'compose.json')) else {}
    mv = {}
    for k, mo in {**S['moves'], **comp}.items():   # кадрирование D2 (compose25.py) заменяет исходный номинал
        s = safe.get(name, {}).get(k)
        mo = json.loads(json.dumps(mo)); mo['nominal'] = {'a': mo['a'], 'b': mo['b']}
        if s is not None:
            f = round(min(1.0, s), 3); mo['safe'] = f
            sc = lambda d: {kk: round(vv * f, 4) for kk, vv in d.items()}
            mo['a'], mo['b'] = sc(mo['a']), sc(mo['b'])
        mv[k] = mo
    return mv
def moves_only(name):   # пересчитать только движения (после tools/probe25.mjs -> 25d/safe.json), картинки не трогать
    S = SPEC[name](); p = os.path.join(OUT, f'{name}.json'); J = json.load(open(p, encoding='utf-8')); J['moves'] = moves_of(name, S)
    json.dump(J, open(p, 'w', encoding='utf-8'), ensure_ascii=False); print(name, {k: v.get('safe') for k, v in J['moves'].items()})

def build(name, sheet=False):
    S = SPEC[name](); mname = S['meta']; m = META[mname]; vy = m['vy']; pdir = S.get('plate_dir', HERE)
    A0 = load_rgb(os.path.join(pdir, os.path.basename(m['file'])))
    C0, sh = align(A0, fit_clean(name + '_clean'))
    variants = [('d', A0, C0)]
    if S.get('night'):
        An = load_rgb(os.path.join(HERE, S['night']['plate'])); Cn, _ = align(An, fit_clean(S['night']['clean'])); variants.append(('n', An, Cn))
    A, C = padimg(A0), padimg(C0); HH, WW = A.shape[:2]
    inner = np.zeros((HH, WW), bool); inner[P:P + H, P:P + W] = True
    room = S['room']
    # --- маски предметов: от ближнего к дальнему (ближний забирает спорные пиксели)
    diff = gblur(np.abs(A - C).max(-1), 1.0)
    objs = [l for l in S['layers'] if l['kind'] == 'obj']
    taken = np.zeros((HH, WW), bool); masks = {}; partlab = {}; unders = {}; REFS = {}
    # порядок захвата пикселей: слои 'first' (стулья с точной маской из варианта «убраны только стулья») — первыми, затем ближний -> дальний
    order = [l for l in objs if l.get('first')] + [l for l in reversed(objs) if not l.get('first')]
    tfirst = np.zeros((HH, WW), bool)
    for l in order:
        if l.get('under'):   # содержимое слоя под ближними предметами — из своего «пустого» варианта (GPT: стол свидетеля убран, помост остался)
            idx = objs.index(l); tn = np.zeros((HH, WW), bool)   # только БЛИЖНИЕ предметы (стулья 'first' — дальше, их не трогать)
            for q in objs[idx + 1:]:
                if q['name'] in masks: tn |= masks[q['name']]
            Cu, _ = align(A0, fit_clean(l['under'])); Cu = padimg(Cu); hu = dil(tn, 4); Cu = colmatch(A, Cu, hu)
            src = np.where(tn[..., None], Cu, A); unders[l['name']] = (hu, src); d = gblur(np.abs(src - C).max(-1), 1.0)
        elif l.get('ref'):   # предмет перед другим вырезаемым предметом: сравнивать с вариантом, где убран только он (свидетель перед помостом)
            if l['ref'] not in REFS: Cr, _ = align(A0, fit_clean(l['ref'])); REFS[l['ref']] = padimg(Cr)
            d = gblur(np.abs(A - REFS[l['ref']]).max(-1), 1.0)
        else: d = diff
        lm = np.zeros((HH, WW), bool); lab = np.zeros((HH, WW), np.int16)
        for pi, part in enumerate(l['parts']):
            reg = fill_poly(part['shape'])
            mk = d > part.get('thr', 26)
            if part.get('color') is not None: mk &= part['color'](A)   # цвет предмета (листва): GPT перерисовал фасад за деревом — фасад не должен ехать с деревом
            mk = cv2.morphologyEx(mk.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
            mk = ndimage.binary_fill_holes(mk & reg); n, cc, st, _ = cv2.connectedComponentsWithStats(mk.astype(np.uint8))
            keep = np.zeros(n, bool); keep[1:] = st[1:, cv2.CC_STAT_AREA] >= part.get('minArea', 300); mk = keep[cc]
            mk = dil(mk, 2) & reg
            mk &= (~taken | (unders[l['name']][0] & ~tfirst)) if l.get('under') else ~taken
            lm |= mk; lab[mk] = pi + 1
        masks[l['name']] = lm; partlab[l['name']] = lab
        taken |= lm
        if l.get('first'): tfirst |= lm
    U = taken
    hole = dil(U, 6)
    # --- фон (комната + дальний): плейт, под предметами — пустой вариант с подгонкой цвета
    res = {}
    for key, Av, Cv in variants:
        Ap, Cp = padimg(Av), padimg(Cv); Cc = colmatch(Ap, Cp, hole)
        a = U.astype(np.float32)   # пустой вариант — только под предметами (в покое закрыт ими: сборка = плейт)
        res[key] = dict(A=Ap, B=Ap * (1 - a[..., None]) + Cc * a[..., None])
    B = res['d']['B']
    out_layers = []; comp = None; far_mask = np.zeros((HH, WW), bool)
    for l in S['layers']:
        name_l = l['name']; trust = np.zeros((HH, WW, 4), np.uint8)
        if l['kind'] == 'far':
            fm = np.zeros((HH, WW), bool)
            for part in l['parts']:
                reg = fill_poly(part['shape'])
                if part.get('minus'): reg &= ~fill_poly(part['minus'])
                if part.get('mode') == 'color':
                    c = part['color'](B) & reg; c = cv2.morphologyEx(c.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
                    c = ndimage.binary_fill_holes(c); reg = ero(c, 1)
                reg = ero(reg, max(3, part.get('erode', 0)))   # кайма рамы/переплёта (полутон) — в слой комнаты, иначе при сдвиге «призрачные» линии рам в небе (QA D19)
                fm |= reg
            ext = l['ext']; dist, (iy, ix) = ndimage.distance_transform_edt(~fm, return_indices=True)
            # продолжение за раму: у боковых краёв — зеркально по горизонтали (силуэт города/деревьев симметричен и правдоподобен),
            # у верхнего/нижнего — повтор крайней строки (здание тянется вверх, небо/кроны — вниз); зеркало по вертикали давало дома вверх ногами
            qy, qx = np.mgrid[0:HH, 0:WW]; side = np.abs(qx - ix) >= np.abs(qy - iy)
            mx_ = np.clip(2 * ix - qx, 0, WW - 1); ok_m = side & fm[iy, mx_]
            if l.get('side') == 'rep': ok_m = np.zeros_like(ok_m)   # по бокам без зеркала (зеркало удваивало солнце/луч) — повтор края, сглажено ниже
            ey = iy; ex = np.where(ok_m, mx_, ix)
            # сверху/снизу — строка на 14 px внутри окна (крайняя строка — светлая кайма под жалюзи/у рамы, давала полосу)
            iy2 = np.clip(iy + 14 * np.sign(iy - qy), 0, HH - 1); ey = np.where(~ok_m & fm[iy2, ix], iy2, iy)
            band = (dist > 0) & (dist <= ext)
            alpha = np.where(fm | band, 1.0, 0.0); alpha = np.where(band & (dist > ext - 3), (ext - dist) / 3, alpha)
            # сверху/снизу (повтор крайней строки) — размыть по горизонтали: тросы жалюзи и кромки рам не тянутся «потёками» (QA D19, тест 2026-11-26)
            vert = band & ~(side if l.get('side') == 'rep' else ok_m)
            def extimg(Bk):
                E0 = Bk[ey, ex]; Eh = E0.copy()
                if vert.any():   # медиана по горизонтали 61 px (шнуры жалюзи, кромки — тонкие тёмные столбцы — исчезают), затем мягко
                    ys_, xs_ = np.where(vert); y0_, y1_, x0_, x1_ = ys_.min(), ys_.max() + 1, max(0, xs_.min() - 40), min(WW, xs_.max() + 41)
                    Eh[y0_:y1_, x0_:x1_] = ndimage.median_filter(E0[y0_:y1_, x0_:x1_], size=(1, 61, 1), mode='nearest')
                Eh = cv2.GaussianBlur(Eh, (0, 0), sigmaX=10, sigmaY=1.5)
                if l.get('side') == 'rep':   # бока: повтор крайнего столбца, сглажен по вертикали (без полос)
                    sideb = band & side; Es = cv2.GaussianBlur(E0, (0, 0), sigmaX=1.5, sigmaY=9)
                    return np.where(vert[..., None], Eh, np.where(sideb[..., None], Es, gblur(E0, 1.0)))
                return np.where(vert[..., None], Eh, gblur(E0, 1.0))
            imgs = {k: np.where(band[..., None], extimg(r['B']), r['B']) for k, r in res.items()}
            trust[fm] = (0, 200, 0, 255); trust[band] = (255, 0, 255, 255);   # продолжение за раму (размазано) — лиловым: QA «смаз»
            trust[~inner & (fm | band)] = (235, 200, 0, 255) if l.get('padOk') else (255, 0, 0, 255)
            far_mask = fm; lab = None; rules = [l['rule']]
        elif l['kind'] == 'room':
            alpha = 1 - far_mask.astype(np.float64)   # край окна жёсткий: в покое слои = плейт попиксельно (сглаживание даёт фильтрация текстуры)
            imgs = {k: r['B'] for k, r in res.items()}
            trust[...] = (0, 200, 0, 255); trust[U] = (235, 200, 0, 255); trust[~inner] = (255, 0, 0, 255); trust[alpha < .01] = 0
            lab = None; rules = [('room',)]
        else:
            lm = masks[name_l]; ext = l.get('ext', 0); lab = partlab[name_l].copy(); rules = [p['rule'] for p in l['parts']]
            nearer = np.zeros((HH, WW), bool); seen = False
            for q in S['layers']:
                if q['name'] == name_l: seen = True; continue
                if seen and q['kind'] == 'obj': nearer |= masks[q['name']]
            src_d = unders[name_l][1] if name_l in unders else A
            E = np.zeros((HH, WW), bool)
            if ext:
                if l.get('extrude') == 'down':   # по столбцам: нижний край предмета, упёртый в ближний слой, продолжается вниз на ext px
                    cur = lm.copy(); below = np.zeros((HH, WW), bool)
                    for _ in range(ext): cur = np.vstack([np.zeros((1, WW), bool), cur[:-1]]) & nearer; below |= cur
                    E = below & ~lm
                else: E = dil(lm, ext) & nearer & ~lm
            dist, (iy, ix) = ndimage.distance_transform_edt(~lm, return_indices=True)
            alpha = (lm | E).astype(np.float64)   # жёсткая маска (контур предмета уже внутри: +2 px), мягкий край даёт фильтрация текстуры
            lab = np.where(E, lab[iy, ix], lab)
            imgs = {}
            for k, r in res.items():
                Sk = src_d if k == 'd' else r['A']
                imgs[k] = np.where(E[..., None], gblur(Sk[iy, ix], 1.2), Sk)
            trust[lm] = (0, 200, 0, 255); trust[E] = (255, 0, 255, 255)   # продолжение предмета вниз (размазано) — лиловым
            if name_l in unders: trust[lm & unders[name_l][0]] = (235, 200, 0, 255)
            trust[~inner & (alpha > 0)] = (255, 0, 0, 255)
        # --- rect слоя (по альфе, с запасом), сетка глубин
        on = alpha > .003
        ys, xs = np.where(on); x0 = max(0, xs.min() - 2 * STEP); y0 = max(0, ys.min() - 2 * STEP); x1 = min(WW, xs.max() + 2 * STEP); y1 = min(HH, ys.max() + 2 * STEP)
        if l['kind'] == 'room': x0, y0, x1, y1 = 0, 0, WW, HH
        nx = int(np.ceil((x1 - x0) / STEP)) + 1; ny = int(np.ceil((y1 - y0) / STEP)) + 1
        gx = (x0 - P) + np.arange(nx) * STEP; gy = (y0 - P) + np.arange(ny) * STEP; GX, GY = np.meshgrid(gx.astype(np.float64), gy.astype(np.float64))
        if lab is None or len(rules) == 1: Z = rule_fn(rules[0], vy, room)(GX, GY)
        else:   # несколько предметов в слое: вершина берёт правило ближайшего предмета
            lb = lab.copy(); _, (jy, jx) = ndimage.distance_transform_edt(lb == 0, return_indices=True); lb = lb[jy, jx]
            gi = np.clip(np.round(GY + P).astype(int), 0, HH - 1); gj = np.clip(np.round(GX + P).astype(int), 0, WW - 1); L_at = lb[gi, gj]
            Z = np.zeros_like(GX)
            for pi, r in enumerate(rules): Z = np.where(L_at == pi + 1, rule_fn(r, vy, room)(GX, GY), Z)
        Zc = np.clip(np.round(Z * 100), 1, 65535).astype('<u2')
        sl = (slice(y0, y1), slice(x0, x1))
        a8 = np.clip(alpha[sl] * 255 + .5, 0, 255).astype(np.uint8)
        keepRGB = dil(alpha[sl] > 0, 3)
        for k, im in imgs.items():
            rgb = np.clip(im[sl] + .5, 0, 255).astype(np.uint8) * keepRGB[..., None]
            Image.fromarray(np.dstack([rgb, a8]), 'RGBA').save(os.path.join(OUT, f"{name}_{name_l}{'' if k == 'd' else '_n'}.png"), optimize=True)
        Image.fromarray(trust[sl]).save(os.path.join(OUT, f'{name}_{name_l}_t.png'), optimize=True)
        zsort = l.get('z')
        if zsort is None:
            if l['kind'] == 'far': zsort = 1e4
            elif l['kind'] == 'room': zsort = 1e3
            elif rules[0][0] == 'box': zsort = rule_fn(rules[0], vy, room).zf
            else: zsort = float(min(rule_fn(r, vy, room)(np.array([960.0]), np.array([800.0]))[0] for r in rules))
        out_layers.append({'name': name_l, 'kind': l['kind'], 'z': round(float(zsort), 3), 'rect': [int(x0 - P), int(y0 - P), int(x1 - x0), int(y1 - y0)],
                           'grid': {'x0': int(x0 - P), 'y0': int(y0 - P), 'step': STEP, 'nx': nx, 'ny': ny}, 'depth': base64.b64encode(Zc.tobytes()).decode(), **({'back': True} if l['kind'] == 'room' else {})})
        a3 = alpha[..., None]; img = imgs['d']   # сборка в покое (дальний -> ближний)
        comp = img * a3 if comp is None else img * a3 + comp * (1 - a3)
    err = np.abs(comp - A)[P:P + H, P:P + W]
    print(f'{name}: сдвиг пустого варианта {sh[0]:+.2f},{sh[1]:+.2f} px; слои {[q["name"] for q in out_layers]}; сборка в покое vs плейт: средн. |Δ| {err.mean():.3f}, 99.9% {np.percentile(err.max(-1), 99.9):.1f}, макс {err.max():.0f}')
    mv = moves_of(name, S)
    J = {'name': name, 'meta': mname, 'f': F, 'hc': HC, 'vy': vy, 'pad': P, 'layers': out_layers, 'seats': S['seats'],
         'quads': S.get('quads', {}), 'moves': mv, 'night': bool(S.get('night'))}
    json.dump(J, open(os.path.join(OUT, f'{name}.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    if sheet:   # лист проверки: маски слоёв цветом поверх плейта
        cols = [(255, 60, 60), (60, 160, 255), (255, 220, 0), (60, 255, 120), (255, 60, 255), (0, 255, 255)]
        vis = A.copy()
        for i, (k, mk) in enumerate(masks.items()):
            c = np.array(cols[i % len(cols)], np.float32); vis[mk] = vis[mk] * .45 + c * .55
            edge = mk & ~ero(mk, 2); vis[edge] = c
        if any(q['kind'] == 'far' for q in S['layers']): e = far_mask & ~ero(far_mask, 2); vis[e] = (255, 255, 255)
        Image.fromarray(np.clip(vis[P:P + H, P:P + W], 0, 255).astype(np.uint8)).save(os.path.join(OUT, f'_sheet_{name}.jpg'), quality=88)
        Image.fromarray(np.clip(B[P:P + H, P:P + W], 0, 255).astype(np.uint8)).save(os.path.join(OUT, f'_bg_{name}.jpg'), quality=88)
    return err.mean()

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    names = [a for a in sys.argv[1:] if not a.startswith('--')] or list(SPEC)
    for n in names: moves_only(n) if '--moves-only' in sys.argv else build(n, '--sheet' in sys.argv)
