# make_plates.py — плейты L003, нарисованные кодом (paint.py). Запуск:
#   python production/L003/film/staging/plates/make_plates.py [имя ...]      -> plates/bg_*.png + plates/plates.json (точки, маски, масштаб)
# Новые локации рисуются с нуля; «правки» — дорисовка поверх готовых плейтов L001/L002 (исходники не меняются).
import json, os, sys, math, random
from PIL import Image
from paint import *

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '../../../../..'))
A1, A2 = os.path.join(ROOT, 'production/L001/assets'), os.path.join(ROOT, 'production/L002/assets')
LOCS = {}


def loc(fn): LOCS[fn.__name__] = fn; return fn


def from_plate(name, src, **kw):
    P = Plate(name, **kw); im = Image.open(src).convert('RGB').resize((W * SS, H * SS), Image.LANCZOS); P.im = im; P.d = ImageDraw.Draw(P.im); return P


# ---------------------------------------------------------------- L20 пресс-конференция (финал) ----
@loc
def press():
    P = Plate('press', vp=(960, 460), by1=700, ppm=150)
    room(P, (150, 250, 1770, 700), wall=('#1e2c52', '#101a34'), floor=('#2a2030', '#0e0a14'), ceil=('#0a0c16', '#05060c'),
         side=('#1a2240', '#0a0c1a'))
    # задник: панели, полоса-подсветка, кулисы по бокам
    for i in range(1, 12): x = 150 + 1620 * i / 12; P.line([(x, 250), (x, 700)], '#0e1630', 2.5)
    P.rect(150, 300, 1770, 312, fill='#3ac060', ol=None); P.glow(960, 306, 900, '#3aff7a', .18, ry=34)
    P.text(960, 392, 'NVIDIA', 96, '#dfe8f6', 'bahnschrift.ttf', glow='#2a8a4a', ol=(INK, 2))
    P.text(960, 462, 'PRESS CONFERENCE', 30, '#8a9ac0', 'bahnschrift.ttf')
    drapes(P, 0, 260, 0, 1080, '#5a1418', 6, 'L'); drapes(P, 1660, 1920, 0, 1080, '#5a1418', 6, 'R')
    truss(P, 120, 0, 1920); [spot_fixture(P, x, 150, .9, (960 - x) / 2400, on=(x == 960)) for x in (420, 690, 960, 1230, 1500)]
    # кресло — пустое, по центру за столом
    exec_chair(P, 960, 650, s=.78, col='#4a2a2c')
    P.seat('chair', 960, 650, 748)
    # стол со скатертью до пола
    hull, F = box(P, 520, 1400, 586, 700, 1.3, 1.45, top=('#e8ecf4', '#9aa4b8'), front=('#1c2a52', '#0c1430'), side=('#162244', '#0a1028'))
    P.fg('table', hull, F[2][1])
    for i in range(1, 9):
        x = F[0][0] + (F[1][0] - F[0][0]) * i / 9; P.line([(x, F[0][1] + 4), (x + 4, F[2][1] - 4)], '#0a1230', 2)
    P.quad('tabletop', [P.pt(520, 586, 1.3), P.pt(1400, 586, 1.3), F[1], F[0]])
    # микрофоны и табличка без имени
    for x, h in ((860, 80), (1060, 80)):
        b = P.pt(x, 586, 1.4); P.ellipse(b[0], b[1], 16, 5, fill='#14141a', w=2)
        tip = (b[0] + (960 - x) * .25, b[1] - h); P.line([b, tip], '#1a1a22', 4); P.ellipse(tip[0], tip[1] - 6, 8, 11, fill='#2a2a34', w=2)
    nb = P.pt(960, 586, 1.42); P.poly([(nb[0] - 70, nb[1] - 4), (nb[0] + 70, nb[1] - 4), (nb[0] + 64, nb[1] - 40), (nb[0] - 64, nb[1] - 40)], grad=('#f4f0e6', '#c8c0b0'), w=2.5)
    for x in (700, 1220):
        g = P.pt(x, 586, 1.4); P.rect(g[0] - 9, g[1] - 30, g[0] + 9, g[1], grad=('#cfe4ff', '#6a8ab0', (1, 0)), w=2)
    # прожектор сверху на кресло
    P.beam([(930, 180), (990, 180), (1240, 860), (680, 860)], '#ffd890', .42, 22)
    P.glow(960, 610, 320, '#ffcf8a', .35, ry=150); P.glow(960, 860, 420, '#ffb860', .18, ry=60)
    P.darken([(0, 0), (500, 0), (500, 1080), (0, 1080)], .3, 140); P.darken([(1420, 0), (1920, 0), (1920, 1080), (1420, 1080)], .3, 140)
    tripod_cam(P, 170, 1110, 1.1, 1); tripod_cam(P, 1760, 1110, 1.1, -1)
    P.vignette(.7)
    P.spot('standL', 520, 900); P.spot('standR', 1400, 900)
    P.note('L20: пустое кресло за столом в прожекторе; кожанка на спинке — 2D-предмет постановки (seat chair).')
    P.meta['light'] = [0, -1]; P.meta['warm'] = '#ffe6b8'
    P.meta['views'] = {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'chair': {'cx': 960, 'cy': 600, 'k': 2.2}, 'tight': {'cx': 960, 'cy': 590, 'k': 3.2}}
    return P


def M(P, light, warm, views):
    P.meta['light'], P.meta['warm'], P.meta['views'] = light, warm, views


def floor_y(P, s): return P.VP[1] + (P.BY1 - P.VP[1]) * s


# ---------------------------------------------------------------- L01 совет директоров Nvidia ----
@loc
def boardroom():
    P = Plate('boardroom', vp=(960, 416), by1=640, ppm=140)
    room(P, (300, 190, 1620, 640), wall=('#16243c', '#0e1828'), floor=('#2a2230', '#0c0a12'), ceil=('#121620', '#06070c'),
         side=('#1e2638', '#0a0e18'), sideR=('#18283a', '#0a1018'))
    # задняя стена — стекло на ночной кампус
    skyline(P, (300, 190, 1620, 640), seed=11, hills=.18, water=('#0c1a30', '#060c18'), hmin=.08, hmax=.3)
    window(P, (300, 190, 1620, 640), nx=4, ny=1, frame='#1a1c24', fw=12, sill=False)
    P.rect(300, 600, 1620, 640, fill='#14161e', w=2)
    # левая стена: доска (под NEXT CUDA), бра; правая — стекло с матовой полосой NVIDIA
    bq = [P.pt(300, 300, 2.6), P.pt(300, 300, 1.25), P.pt(300, 520, 1.25), P.pt(300, 520, 2.6)]
    P.poly(bq, fill='#2a2620', w=3); inner = [P.pt(300, 312, 2.5), P.pt(300, 312, 1.3), P.pt(300, 508, 1.3), P.pt(300, 508, 2.5)]
    P.poly(inner, grad=('#f2efe6', '#bdb8aa', (1, 0)), w=2); P.quad('board', [inner[1], inner[0], inner[3], inner[2]])
    for s in (1.6, 2.2): P.line([P.pt(1620, 190, s), P.pt(1620, 640, s)], '#2a3a4a', 4)
    P.poly([P.pt(1620, 430, 1.1), P.pt(1620, 430, 3.2), P.pt(1620, 470, 3.2), P.pt(1620, 470, 1.1)], fill='#8fb4c4', ol=None)
    P.text(*P.pt(1620, 450, 1.35), 'NVIDIA', 26, '#1a3a2a', 'bahnschrift.ttf')
    P.rect(300, 186, 1620, 196, fill='#3ac060', ol=None); P.glow(960, 192, 700, '#3aff7a', .16, ry=26)
    for x in (560, 960, 1360): pendant(P, x, 300, .8, cord_top=120)
    P.glow(960, 700, 700, '#ffb060', .12, ry=200)
    # кресло председателя во главе (дальний конец), боковые кресла
    exec_chair(P, 960, floor_y(P, 1.08) - 72 * 1.08 * 1.0, s=.62, col='#3a2228')
    P.seat('head', 960, floor_y(P, 1.08) - 72 * 1.08, floor_y(P, 1.08))
    yt = 640 - .76 * 140
    for s in (1.25, 1.55, 1.9):
        for side, xb, f in (('L', 690, 1), ('R', 1230, -1)):
            ys = P.pt(xb, 640 - .48 * 140, s)
            chair_side(P, ys[0], ys[1], .62 * s / 1.25, f, '#3a2228'); P.seat(f'{side}{s}', ys[0], ys[1], floor_y(P, s))
    hull, F = box(P, 760, 1160, yt, 640, 1.12, 2.35, top=('#5a3a2a', '#2a1a14'), front=('#2a1a14', '#120a08'), side=('#3a2418', '#1a0e0a'))
    P.quad('tabletop', [P.pt(760, yt, 1.12), P.pt(1160, yt, 1.12), F[1], F[0]])
    P.fg('table', [P.pt(760, yt, 1.12), P.pt(1160, yt, 1.12), F[1], F[2], F[3], F[0]], F[2][1])
    for s in (1.35, 1.7, 2.05):  # блокноты и стаканы на столе
        for xb in (800, 1120):
            p = P.pt(xb, yt, s); P.ellipse(p[0], p[1], 14 * s / 1.3, 5 * s / 1.3, fill='#cfe4ff', w=1.5)
    P.glow(960, 560, 520, '#ffcf8a', .14, ry=200)
    P.spot('headStand', 960, floor_y(P, 1.05)); P.spot('frontL', 420, 1000); P.spot('frontR', 1500, 1000); P.spot('board', 520, 900)
    P.vignette(.6)
    M(P, [0, -1], '#ffe2b8', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'head': {'cx': 960, 'cy': 470, 'k': 2.4}, 'board': {'cx': 330, 'cy': 560, 'k': 1.9},
                              'left': {'cx': 660, 'cy': 600, 'k': 1.6}, 'right': {'cx': 1260, 'cy': 600, 'k': 1.6}})
    P.note('L01: длинный стол к окну; председатель во главе (seat head); боковые кресла L/R в профиль (лицом к столу); доска на левой стене — quad board.')
    return P


# ---------------------------------------------------------------- L04 зал слушаний Конгресса ----
@loc
def congress():
    P = Plate('congress', vp=(960, 412), by1=620, ppm=130)
    room(P, (180, 140, 1740, 620), wall=('#2a3a5a', '#1a2440'), floor=('#2a3248', '#0e1220'), ceil=('#1a2030', '#0a0c14'), side=('#22304a', '#0e1424'))
    for x in (180, 520, 1400, 1740): P.rect(x - 22, 140, x + 22, 620, grad=('#5a4430', '#2a1e14', (1, 0)), w=2.5)
    for x0, x1 in ((202, 498), (542, 1378), (1422, 1718)): drapes(P, x0, x1, 150, 470, '#1e3466', 8, 'L' if x0 < 900 else 'R')
    P.ellipse(960, 250, 46, 46, fill='#e8e2d0', w=3); P.line([(960, 250), (960, 220)], INK, 3); P.line([(960, 250), (982, 256)], INK, 3)
    # помост с креслами конгрессменов
    for xb in np.linspace(330, 1590, 9): exec_chair(P, xb, 432, .42, '#4a2a26')
    hull, F = box(P, 240, 1680, 470, 620, 1.0, 1.12, top=('#8a6440', '#5a3e24'), front=('#6a4a2c', '#3a2614'), side=('#4a321e', '#2a1a0e'))
    for xb in np.linspace(330, 1590, 9):
        p = P.pt(xb, 470, 1.12); P.rect(p[0] - 34, p[1] - 18, p[0] + 34, p[1] - 2, fill='#ece6d4', w=1.5); P.line([(p[0] + 30, p[1] - 4), (p[0] + 20, p[1] - 40)], '#16161c', 3)
    for i in range(1, 8): x = F[0][0] + (F[1][0] - F[0][0]) * i / 8; P.line([(x, F[0][1] + 6), (x, F[2][1] - 6)], '#2a1a0e', 2.5)
    P.spot('dais', 960, floor_y(P, 1.0)); P.seat('chair', 960, 432, floor_y(P, 1.0))
    # стол свидетеля спиной к нам: кресло, стол, табличка MR. HUANG
    ys = floor_y(P, 1.95) - .48 * 130 * 1.95
    chair_back(P, 960, ys, 1.05, '#3a2a2a', tall=.8); P.seat('witness', 960, ys, floor_y(P, 1.95))
    yt = 620 - .76 * 130
    hull, F = box(P, 700, 1220, yt, 620, 1.62, 1.78, top=('#6a4a30', '#3a2818'), front=('#1e4a36', '#0e2a1e'), side=('#1a3a2a', '#0a1a12'))
    P.fg('witnessTable', hull, F[2][1])
    nb = P.pt(960, yt, 1.7); P.poly([(nb[0] - 120, nb[1] + 4), (nb[0] + 120, nb[1] + 4), (nb[0] + 112, nb[1] - 40), (nb[0] - 112, nb[1] - 40)], grad=('#f4efe0', '#c4bca8'), w=2.5)
    P.text(nb[0], nb[1] - 17, 'MR. HUANG', 30, '#16161c', 'georgiab.ttf')
    P.quad('nameplate', [(nb[0] - 112, nb[1] - 40), (nb[0] + 112, nb[1] - 40), (nb[0] + 120, nb[1] + 4), (nb[0] - 120, nb[1] + 4)])
    for dx in (-190, 170): b = (nb[0] + dx, nb[1]); P.ellipse(b[0], b[1], 18, 6, fill='#141418', w=2); P.line([b, (b[0] - dx * .12, b[1] - 80)], '#16161c', 4); P.ellipse(b[0] - dx * .12, b[1] - 86, 8, 11, fill='#2a2a34', w=2)
    P.glow(960, 300, 900, '#9ab8ff', .1, ry=300)
    P.spot('aisleL', 380, 980); P.spot('aisleR', 1540, 980); P.spot('photog', 1380, 900)
    P.vignette(.55)
    M(P, [-.3, -1], '#dfe8ff', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'dais': {'cx': 960, 'cy': 420, 'k': 2.0}, 'witness': {'cx': 960, 'cy': 640, 'k': 2.0},
                                'plate': {'cx': 960, 'cy': 700, 'k': 3.4}})
    P.note('L04: свидетель спиной к нам (seat witness, chair_back) лицом к помосту; конгрессмены — seat chair (ряд кресел за помостом, x 330..1590 по 9).')
    return P


# ---------------------------------------------------------------- L08 Sega, Токио 1993 ----
def tokyo(P, r):
    skyline(P, r, sky=('#120c2a', '#3a1e4a'), cols=('#140e22', '#1e1430'), lit='#ffd27a', seed=8, hmin=.25, hmax=.8, stars=False)
    R = random.Random(4); x0, y0, x1, y1 = r
    P.clip_begin()
    for _ in range(9):
        x, y = R.uniform(x0, x1), R.uniform(y0 + (y1 - y0) * .3, y1 - 40); c = R.choice(['#ff4a7a', '#4affd8', '#ffd24a', '#ff8a2a'])
        P.rect(x, y, x + 14, y + R.uniform(40, 90), fill=c, ol=None); P.glow(x + 7, y + 40, 50, c, .4)
    P.clip_end([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


@loc
def sega():
    P = Plate('sega', vp=(960, 450), by1=690, ppm=150)
    room(P, (180, 160, 1740, 690), wall=('#6a4a30', '#3e2a1c'), floor=('#4a3020', '#1a0e08'), ceil=('#2a1e16', '#0e0a08'), side=('#5a3e28', '#24160c'),
         floor_lines=(14, '#2a1a10'))
    window(P, (330, 220, 900, 560), nx=3, ny=2, frame='#e8dcc0', fw=9, content=tokyo)
    P.rect(1020, 230, 1500, 330, grad=('#1a3a8a', '#0e2050', (0, 1)), w=3)
    P.text(1260, 282, 'SEGA', 70, '#f2f4ff', 'impact.ttf', glow='#4a8aff')
    shelf(P, (1540, 250, 1720, 690), rows=5, seed=9, col='#4a3020')
    picture(P, (1080, 380, 1280, 520), inner='#3a5a4a', art=lambda P, r: P.poly([(r[0], r[3]), ((r[0] + r[2]) / 2, r[1] + 20), (r[2], r[3])], fill='#e8e0d0', w=2))
    plant(P, 260, 690, 1.0, seed=2)
    # кресло и стол руководителя лицом к нам
    ys = floor_y(P, 1.15) - .48 * 150 * 1.15
    exec_chair(P, 960, ys, .82, '#2a2a30'); P.seat('exec', 960, ys, floor_y(P, 1.15))
    yt = 690 - .76 * 150
    hull, F = box(P, 640, 1280, yt, 690, 1.25, 1.42, top=('#8a5a34', '#5a3a20'), front=('#5a3820', '#2a180c'), side=('#4a2e18', '#22140a'))
    P.fg('desk', hull, F[2][1]); P.quad('desktop', [P.pt(640, yt, 1.25), P.pt(1280, yt, 1.25), F[1], F[0]])
    monitor(P, *P.pt(1180, yt, 1.3), 130, 110, scr=('#8affc8', '#1a5a3a'), crt=True)
    desk_lamp(P, *P.pt(720, yt, 1.3), .9, 1)
    for i in range(3): p = P.pt(860 + i * 8, yt, 1.36); P.rect(p[0] - 40, p[1] - 6 - i * 4, p[0] + 40, p[1] - i * 4, fill='#f2ecdc', w=1.5)
    P.glow(1600, 120, 500, '#ffc070', .15)
    P.spot('visitor', 480, 990); P.spot('visitorR', 1440, 990)
    P.vignette(.55)
    M(P, [-1, -.4], '#ffd9a8', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'exec': {'cx': 960, 'cy': 520, 'k': 2.2}, 'visitor': {'cx': 560, 'cy': 600, 'k': 1.8},
                                'two': {'cx': 760, 'cy': 580, 'k': 1.4}})
    P.note('L08: босс Sega сидит лицом к нам (seat exec); гость стоит слева перед столом (spot visitor). Свет — лампа слева на столе + окно.')
    return P


# ---------------------------------------------------------------- L09 ранний офис Nvidia (1993–2006) ----
@loc
def nvidia90s():
    P = Plate('nvidia90s', vp=(960, 456), by1=680, ppm=140)
    room(P, (100, 180, 1820, 680), wall=('#b89a6a', '#8a7048'), floor=('#5a4a3a', '#2a2018'), ceil=('#d8c8a0', '#8a7a5a'), side=('#a08458', '#5a4630'))
    for x in (500, 960, 1420):  # лампы дневного света
        P.rect(x - 140, 182, x + 140, 196, fill='#fffbe8', w=2); P.glow(x, 200, 360, '#fff2c8', .3, ry=90)
    window(P, (130, 250, 430, 520), nx=2, ny=2, frame='#d8d0bc', fw=8, content=lambda P, r: (P.rect(*r, grad=('#9ac8e8', '#e8d8a8', (0, 1)), ol=None),
           [P.rect(r[0] + i * 70, r[3] - 60 - i * 13, r[0] + i * 70 + 60, r[3], fill='#7a8a6a', w=1.5) for i in range(4)]))
    # доска (пустая) и бумажная вывеска
    P.rect(560, 240, 1080, 520, fill='#8a8a90', w=3); P.rect(574, 254, 1066, 506, grad=('#fbfaf4', '#d8d6cc', (1, 1)), w=2)
    P.rect(560, 520, 1080, 534, fill='#6a6a70', w=2); P.quad('board', [(574, 254), (1066, 254), (1066, 506), (574, 506)])
    P.rect(1150, 236, 1430, 316, fill='#f4f0e2', w=2); P.text(1290, 276, 'NVIDIA', 50, '#2a7a2a', 'trebucbd.ttf')
    for x in (1162, 1418): P.rect(x - 6, 230, x + 6, 244, fill='#e8d860', ol=None)
    P.rect(1500, 260, 1700, 470, fill='#f8f4ea', w=2); P.rect(1500, 260, 1700, 310, fill='#b8322a', w=2)
    P.text(1600, 285, '1993', 30, '#fff', 'bahnschrift.ttf'); P.quad('calendar', [(1500, 310), (1700, 310), (1700, 470), (1500, 470)])
    for i in range(5):
        for j in range(4): P.rect(1510 + i * 38, 318 + j * 37, 1544 + i * 38, 350 + j * 37, ol='#c8c0b0', w=1)
    # перегородка слева, верстак с ЭЛТ справа, коробки
    yt = 680 - .76 * 140
    hull, F = box(P, 1240, 1780, yt, 680, 1.15, 1.3, top=('#c8b090', '#8a7050'), front=('#7a6040', '#4a3820'), side=('#6a5030', '#3a2a18'))
    P.fg('bench', hull, F[2][1])
    for xb in (1330, 1530, 1720): monitor(P, *P.pt(xb, yt, 1.2), 120, 100, scr=('#6aa8ff', '#1a3a7a'), crt=True)
    chair_back(P, *P.pt(1430, 690 - .48 * 140, 1.5), .9, '#3a3a5a', .8); P.seat('bench', *P.pt(1430, 690 - .48 * 140, 1.5), floor_y(P, 1.5))
    hull2, F2 = box(P, 160, 520, 380, 680, 1.2, 1.32, top=('#8a8a9a', '#5a5a6a'), front=('#6a6a7a', '#3a3a4a'), side=('#5a5a6a', '#2a2a3a'))
    P.fg('cubicle', hull2, F2[2][1])
    for i, (xb, s) in enumerate(((600, 1.7), (680, 1.75), (630, 1.62))):
        h, F3 = box(P, xb, xb + 90, 680 - 60 - i * 0, 680, s - .05, s, top=('#d8b878', '#a88a50'), front=('#b89058', '#7a5a30'), side=('#9a7444', '#5a4020'))
    P.spot('board', 820, 930); P.spot('center', 960, 960); P.spot('right', 1200, 960)
    P.vignette(.45)
    M(P, [0, -1], '#fff0d0', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'board': {'cx': 820, 'cy': 520, 'k': 1.8}, 'bench': {'cx': 1430, 'cy': 560, 'k': 1.9},
                              'calendar': {'cx': 1600, 'cy': 380, 'k': 3.2}})
    P.note('L09: доска (quad board) для записей; календарь 1993 (quad calendar — лист меняется в постановке); верстак с ЭЛТ справа.')
    return P


# ---------------------------------------------------------------- L12 кухня зрителя ----
@loc
def kitchen():
    P = Plate('kitchen', vp=(960, 450), by1=690, ppm=150)
    room(P, (120, 170, 1800, 690), wall=('#6a5a7a', '#3e3450'), floor=('#4a3a3a', '#1e1418'), ceil=('#2a2232', '#100c14'), side=('#5a4a6a', '#241c2c'),
         floor_lines=(10, '#2a1e22'))
    window(P, (740, 230, 1120, 440), nx=2, ny=1, frame='#e8e0d8', fw=9, content=lambda P, r: skyline(P, r, seed=21, hmin=.1, hmax=.4, cols=('#121a2c', '#1a2238')))
    # навесные шкафы и столешница вдоль стены
    for x0, x1 in ((140, 700), (1160, 1460)): P.rect(x0, 200, x1, 380, grad=('#e8dcc8', '#b0a48c', (0, 1)), w=3); [P.line([(x, 206), (x, 374)], '#8a7e68', 2) for x in np.linspace(x0, x1, 4)[1:-1]]
    yt = 690 - .92 * 150
    hull, F = box(P, 140, 1460, yt, 690, 1.0, 1.08, top=('#d8d0c0', '#a8a090'), front=('#b8a88c', '#7a6a50'), side=('#9a8a70', '#5a4a30'))
    for x in np.linspace(F[0][0], F[1][0], 6)[1:-1]: P.line([(x, F[0][1] + 8), (x, F[2][1] - 8)], '#6a5a40', 2)
    P.rect(840, yt - 6, 1040, yt + 4, fill='#9aa4b0', w=2)  # мойка
    # холодильник справа
    P.rect(1500, 210, 1720, 690, grad=('#f4f4f0', '#b4b8bc', (1, 0)), w=3); P.line([(1500, 380), (1720, 380)], INK, 2.5)
    P.quad('fridge', [(1540, 220), (1710, 220), (1710, 372), (1540, 372)])
    P.rect(1520, 260, 1530, 340, fill='#8a8a90', ol=None); P.rect(1520, 410, 1530, 520, fill='#8a8a90', ol=None)
    # телевизор на кронштейне слева (quad screen)
    P.rect(260, 420, 640, 640, fill='#0c0c10', w=3); P.rect(274, 434, 626, 626, grad=('#1a2a4a', '#0a1020', (0, 1)), ol=None)
    P.quad('tv', [(274, 434), (626, 434), (626, 626), (274, 626)]); P.glow(450, 530, 300, '#4a7aff', .12)
    # столик со стулом на переднем плане справа
    pendant(P, 1260, 420, 1.0, cord_top=0, cone=(380, 860))
    yt2 = 690 - .74 * 150
    hull, F = box(P, 1110, 1450, yt2, 690, 1.42, 1.62, top=('#9a6a40', '#6a4424'), front=('#5a3a20', '#2a1a0c'), side=('#4a2e18', '#1e1208'))
    P.fg('table', hull, F[2][1]); P.quad('tabletop', [P.pt(1110, yt2, 1.42), P.pt(1450, yt2, 1.42), F[1], F[0]])
    m = P.pt(1350, yt2, 1.5); P.rect(m[0] - 16, m[1] - 34, m[0] + 16, m[1], grad=('#e86a3a', '#a83a1a', (1, 0)), w=2.5); P.arcband(m[0] + 18, m[1] - 18, 10, 10, -90, 90, INK, 3)
    P.spot('viewer', 1060, 960); P.spot('tvWatch', 760, 960)
    P.glow(1500, 300, 400, '#ffb060', .12)
    P.vignette(.55)
    M(P, [.5, -1], '#ffd6a0', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'viewer': {'cx': 1150, 'cy': 600, 'k': 1.9}, 'tv': {'cx': 450, 'cy': 530, 'k': 2.6},
                               'mug': {'cx': 1350, 'cy': 720, 'k': 3.4}})
    P.note('L12: зритель стоит у стола (spot viewer) или у ТВ; экран ТВ — quad tv; кружка на столе — нарисована в плейте.')
    return P


# ---------------------------------------------------------------- L14 HP 2010: коридор + стеклянная переговорная ----
@loc
def hp():
    P = Plate('hp', vp=(900, 448), by1=640, ppm=120)
    room(P, (540, 250, 1260, 640), wall=('#5a6a7e', '#3a4658'), floor=('#3a4656', '#10141c'), ceil=('#4a5462', '#1a1e26'), side=('#4a586a', '#1a222c'), sideR=('#3a5a6a', '#16242c'))
    # правая стена — стекло, за ним переговорная со столом
    rw = [P.pt(1260, 250, 1), P.pt(1260, 250, 6), P.pt(1260, 640, 6), P.pt(1260, 640, 1)]
    P.clip_begin(); P.poly(rw, grad=('#2a3a48', '#121a22', (1, 0)), ol=None)
    for s in (1.4, 2.0, 2.8):
        p = P.pt(1440, 640 - .76 * 120, s); P.rect(p[0] - 30 * s, p[1], p[0] + 200 * s, p[1] + 16 * s, fill='#6a5a4a', w=2)
        for k in (0, 1): c = P.pt(1500 + k * 120, 640 - 1.1 * 120, s); P.rect(c[0], c[1], c[0] + 34 * s, c[1] + 70 * s, fill='#1a1a22', ol=None)
    P.clip_end(rw)
    P.poly(rw, grad=('#9ad0e8', '#4a7a90', (1, 0)), ol=None)
    P.darken(rw, .55, 0, '#a0d0e4')
    for s in (1.3, 1.9, 2.8, 4.2): P.line([P.pt(1260, 250, s), P.pt(1260, 640, s)], '#3a4450', 5)
    P.line([P.pt(1260, 440, 1), P.pt(1260, 440, 6)], '#e8f0f4', 3)
    # двери в конце коридора, вывеска HP
    door(P, (800, 360, 1000, 640), col='#5a6a7a', glass=True)
    P.quad('doorPlaque', [(855, 392), (945, 392), (945, 422), (855, 422)])
    P.rect(820, 270, 980, 340, grad=('#0a66b0', '#044a84', (0, 1)), w=3); P.text(900, 305, 'HP', 50, '#ffffff', 'arialbd.ttf')
    for s in (1.2, 1.8, 2.8):  # потолочные панели света
        a, b = P.pt(760, 250, s), P.pt(1040, 250, s); P.rect(a[0], a[1] - 4, b[0], a[1] + 6, fill='#ffffff', ol=None); P.glow((a[0] + b[0]) / 2, a[1], 260 * s / 1.8, '#e0f0ff', .2, ry=40)
    P.poly([P.pt(540, 330, 1.6), P.pt(540, 330, 2.4), P.pt(540, 470, 2.4), P.pt(540, 470, 1.6)], fill='#4a6a8a', w=4)
    plant(P, 600, 640, .8, '#4a4a52', seed=6)
    for s in (1.2, 1.8, 2.8): P.glow(900, floor_y(P, s) - 6, 200 * s / 1.8, '#a8d0ff', .12, ry=30 * s)
    P.spot('corridor', 900, 880); P.spot('near', 760, 1020); P.spot('door', 900, 660)
    P.vignette(.45)
    M(P, [0, -1], '#eef4ff', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'corridor': {'cx': 900, 'cy': 560, 'k': 1.6}, 'glass': {'cx': 1500, 'cy': 520, 'k': 1.6}})
    P.note('L14: коридор HP 2010 к двери; справа стекло переговорной (стол и кресла за стеклом). Уходящий CEO — по коридору к двери (spot door).')
    return P


# ---------------------------------------------------------------- L15 Intel 2018: переговорная над цехом ----
def fab(P, r):
    x0, y0, x1, y1 = r
    P.clip_begin(); P.rect(*r, grad=('#f0e070', '#8a7a20', (0, 1)), ol=None)
    vx, vy = (x0 + x1) / 2, y0 + (y1 - y0) * .45
    for i in range(7):  # ряды установок в перспективе
        for side in (-1, 1):
            d = 1 + i * .45; s = 1 / d
            bx = vx + side * (90 + 120 * s * 2); by = vy + (y1 - vy) * s * .9
            P.rect(bx - 60 * s * 2, by - 120 * s * 2, bx + 60 * s * 2, by, grad=('#e8e8ec', '#8a8a94', (0, 1)), w=1.5)
            P.rect(bx - 40 * s * 2, by - 100 * s * 2, bx + 40 * s * 2, by - 70 * s * 2, fill='#2a6acc', ol=None)
    for i in range(6): y = y0 + 14 + i * 16; P.line([(x0, y), (x1, y)], '#fff8c0', 2)
    P.clip_end([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


@loc
def intel():
    P = Plate('intel', vp=(960, 440), by1=660, ppm=140)
    room(P, (160, 170, 1760, 660), wall=('#1a3a6a', '#0e2244'), floor=('#1a2440', '#080c18'), ceil=('#101a30', '#060a14'), side=('#183060', '#08142a'))
    window(P, (300, 230, 1620, 560), nx=4, ny=1, frame='#0e1a30', fw=12, content=fab)
    P.rect(300, 560, 1620, 600, fill='#0e1a30', w=2)
    door(P, (178, 400, 288, 660), col='#2a3a5a', glass=False); P.quad('doorPlaque', [(196, 420), (270, 420), (270, 446), (196, 446)]); P.spot('door', 233, 700)
    P.rect(760, 186, 1160, 222, grad=('#1a7ad8', '#0a4a98', (0, 1)), w=2.5); P.text(960, 204, 'INTEL', 28, '#ffffff', 'bahnschrift.ttf')
    yt = 660 - .76 * 140
    for xb in (560, 760, 960, 1160, 1360): exec_chair(P, xb, floor_y(P, 1.1) - 72 * 1.1, .5, '#22324a')
    for i, xb in enumerate((560, 760, 960, 1160, 1360)): P.seat(f'b{i}', xb, floor_y(P, 1.1) - 72 * 1.1, floor_y(P, 1.1))
    hull, F = box(P, 440, 1480, yt, 660, 1.18, 1.34, top=('#e4e8f0', '#9aa4b8'), front=('#2a3a5a', '#121c30'), side=('#22304a', '#0e1424'))
    P.fg('table', hull, F[2][1]); P.quad('tabletop', [P.pt(440, yt, 1.18), P.pt(1480, yt, 1.18), F[1], F[0]])
    P.glow(960, 400, 900, '#ffe880', .1, ry=200)
    P.spot('frontL', 300, 960); P.spot('frontR', 1620, 960); P.spot('center', 960, 1010)
    P.vignette(.5)
    M(P, [0, -1], '#fff4c0', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'fab': {'cx': 960, 'cy': 400, 'k': 1.6}, 'table': {'cx': 960, 'cy': 560, 'k': 1.7},
                              'left': {'cx': 480, 'cy': 600, 'k': 1.8}})
    P.note('L15: совет Intel за столом лицом к нам (seats b0..b4); за стеклом — цех (жёлтый свет фотолитографии). Коридор/уходящий CEO — spot frontL/frontR.')
    return P


# ---------------------------------------------------------------- L17 кухня ресторана три звезды ----
@loc
def michelin():
    P = Plate('michelin', vp=(960, 430), by1=640, ppm=130)
    room(P, (140, 150, 1780, 640), wall=('#e8dcc4', '#b8a888'), floor=('#5a4a40', '#1e1612'), ceil=('#3a2e26', '#120e0c'), side=('#c8b898', '#6a5a44'))
    for y in range(160, 640, 34): P.line([(140, y), (1780, y)], '#c8b898', 1.5)
    for x in range(140, 1780, 52): P.line([(x, 150), (x, 640)], '#c8b898', 1.5)
    # вытяжка, плиты с огнём
    P.poly([(260, 170), (1660, 170), (1720, 300), (200, 300)], grad=('#c8ccd4', '#7a808a', (0, 1)), w=3)
    yt = 640 - .9 * 130
    hull, F = box(P, 220, 1700, yt, 640, 1.0, 1.06, top=('#5a5a62', '#2a2a30'), front=('#9aa0aa', '#4a5058', ), side=('#6a7078', '#2a3038'))
    for xb in np.linspace(330, 1590, 7):
        p = P.pt(xb, yt, 1.03)
        P.glow(p[0], p[1] - 10, 90, '#ff7a20', .55, ry=50)
        for k in range(5): fx = p[0] - 30 + k * 15; P.poly([(fx - 7, p[1]), (fx, p[1] - 30 - (k % 2) * 14), (fx + 7, p[1])], grad=('#ffe080', '#ff5a10', (0, -1)), ol=None)
        if int(xb) % 2: P.poly([(p[0] - 48, p[1] - 12), (p[0] + 48, p[1] - 12), (p[0] + 40, p[1] - 70), (p[0] - 40, p[1] - 70)], grad=('#e8a060', '#8a4a1a', (1, 0)), w=2.5)
    # подвесные медные кастрюли
    P.rect(300, 330, 1620, 338, fill='#3a2a1a', w=2)
    for i, xb in enumerate(np.linspace(360, 1560, 11)):
        r = 22 + (i % 3) * 8; P.line([(xb, 338), (xb, 352)], '#3a2a1a', 2); P.ellipse(xb, 352 + r, r, r * .9, fill='#c87a3a', w=2.5); P.glow(xb - r * .3, 352 + r * .7, r, '#ffd0a0', .25)
    P.rect(1500, 190, 1700, 250, fill='#1a1410', w=2.5); P.text(1600, 222, '★ ★ ★', 30, '#ffd860', 'segoeuib.ttf' if False else 'arialbd.ttf')
    P.spot('chef', 960, floor_y(P, 1.3)); P.spot('chefL', 620, floor_y(P, 1.3)); P.spot('chefR', 1300, floor_y(P, 1.3))
    # раздача на переднем плане с тепловыми лампами
    ytp = 640 - .95 * 130
    hull, F = box(P, 300, 1620, ytp, 640, 1.62, 1.78, top=('#e8eef4', '#9aa4b0'), front=('#a8b0bc', '#5a626c'), side=('#8a929c', '#3a424c'))
    P.fg('pass', hull, F[2][1]); P.quad('passtop', [P.pt(300, ytp, 1.62), P.pt(1620, ytp, 1.62), F[1], F[0]])
    for xb in (600, 960, 1320):
        lp = P.pt(xb, 250, 1.7); P.line([(lp[0], 0), (lp[0], lp[1])], '#2a2a30', 3)
        P.poly([(lp[0] - 50, lp[1]), (lp[0] + 50, lp[1]), (lp[0] + 30, lp[1] - 30), (lp[0] - 30, lp[1] - 30)], fill='#2a2a30', w=2.5)
        P.glow(lp[0], lp[1] + 4, 140, '#ff6a20', .5, ry=50)
    P.glow(960, 640, 900, '#ff9a40', .2, ry=260)
    P.vignette(.5)
    M(P, [0, -1], '#ffcf90', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'chef': {'cx': 960, 'cy': 520, 'k': 2.0}, 'pass': {'cx': 960, 'cy': 680, 'k': 2.4}})
    P.note('L17: шеф стоит за раздачей (spot chef, ноги закрыты маской pass); плиты с огнём, медные кастрюли, ★★★. Обратная точка — не рисовалась: окно-раздача берётся тем же плейтом крупно (views.pass).')
    return P


# ---------------------------------------------------------------- L19 палуба в шторм ----
@loc
def ship():
    P = Plate('ship', vp=(960, 470), by1=760, ppm=150)
    P.rect(0, 0, W, 520, grad=('#06080e', '#1a2a3a', (0, 1)), ol=None)
    P.glow(1500, 150, 600, '#8ab0ff', .35, ry=260)
    P.line([(1560, 0), (1520, 90), (1580, 160), (1500, 300)], '#e8f0ff', 4); P.glow(1530, 160, 120, '#cfe0ff', .5)
    R = random.Random(3)
    P.rect(0, 470, W, 640, grad=('#0e2a34', '#06141a', (0, 1)), ol=None)
    for i in range(14):  # гребни волн
        y = 480 + i * 12; x = R.uniform(-200, 0)
        while x < W: w = R.uniform(80, 200); P.poly([(x, y + 6), (x + w / 2, y - 8 - i), (x + w, y + 6)], fill='#14404c' if i % 2 else '#0c2a32', ol=None); x += w
    for _ in range(40): x, y = R.uniform(0, W), R.uniform(480, 620); P.line([(x, y), (x + R.uniform(10, 40), y - 3)], '#cfe8f0', 2)
    # палуба
    P.poly([(0, 600), (W, 600), (W, H), (0, H)], grad=('#4a3020', '#1a0e08', (0, 1)), ol=None)
    for xb in range(-1600, 3600, 70): P.line([P.pt(xb, 760, 0.48), P.pt(xb, 760, 3.0)], '#2a1a10', 2)
    # фальшборт с перилами
    P.rect(0, 560, W, 610, grad=('#5a3a24', '#2a1a10', (0, 1)), w=3); P.rect(0, 548, W, 560, fill='#7a5030', w=2.5)
    for x in range(40, W, 120): P.rect(x - 6, 560, x + 6, 610, fill='#2a1a10', ol=None)
    # мачта и фонарь
    P.rect(300, 0, 340, 600, grad=('#6a4428', '#2a1a10', (1, 0)), w=3); P.line([(320, 60), (1900, 520)], '#1a1210', 3); P.line([(320, 140), (0, 520)], '#1a1210', 3)
    P.rect(350, 300, 380, 340, fill='#2a2018', w=2); P.glow(365, 330, 260, '#ffb050', .55); P.glow(365, 330, 40, '#fff0c0', .8)
    # штурвал на стойке (по центру)
    P.rect(930, 700, 990, 900, grad=('#6a4428', '#2a1a10', (1, 0)), w=3)
    cx, cy, r = 960, 640, 175
    for k in range(8):
        a = k * math.pi / 4; P.line([(cx, cy), (cx + math.cos(a) * (r + 40), cy + math.sin(a) * (r + 40))], '#3a2414', 13); P.line([(cx, cy), (cx + math.cos(a) * (r + 40), cy + math.sin(a) * (r + 40))], '#8a5a30', 7)
        P.ellipse(cx + math.cos(a) * (r + 46), cy + math.sin(a) * (r + 46), 11, 11, fill='#8a5a30', w=2.5)
    P.ellipse(cx, cy, r, r, ol='#2a1a0c', w=22); P.ellipse(cx, cy, r, r, ol='#9a6a38', w=12); P.ellipse(cx, cy, 34, 34, fill='#b08040', w=3)
    P.meta['wheel'] = {'c': [cx, cy], 'r': r}
    P.spot('helm', 960, 940); P.note('L19: стоящий у штурвала — spot helm (за колесом); колесо поверх героя рисует ship.js wheel() — то же колесо (meta.wheel), можно вращать.')
    rain(P, .7, 1400, ang=.25)
    P.vignette(.6)
    M(P, [.6, -.8], '#ffd090', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'helm': {'cx': 960, 'cy': 600, 'k': 1.8}})
    return P


# ---------------------------------------------------------------- L21 совет Apple 1985 ----
@loc
def apple85():
    P = Plate('apple85', vp=(960, 450), by1=690, ppm=150)
    room(P, (140, 170, 1780, 690), wall=('#8a5a30', '#5a3818'), floor=('#7a4a2a', '#2a160a'), ceil=('#4a3018', '#1a0e06'), side=('#7a4a24', '#2a1608'))
    for x in np.linspace(140, 1780, 15): P.line([(x, 172), (x, 688)], '#5a3418', 2.5)
    window(P, (640, 230, 1280, 470), nx=3, ny=1, frame='#d8c8a0', fw=9, content=lambda P, r: (P.rect(*r, grad=('#f0a050', '#ffd890', (0, 1)), ol=None),
           P.poly([(r[0], r[3]), (r[0] + 160, r[3] - 70), (r[0] + 380, r[3] - 30), (r[2], r[3] - 90), (r[2], r[3])], fill='#7a6a3a', ol=None)))
    picture(P, (240, 260, 480, 420), inner='#c89a5a'); picture(P, (1440, 260, 1680, 420), inner='#8a6a4a')
    pendant(P, 960, 520, .9, cord_top=170)
    ys = floor_y(P, 1.15) - .48 * 150 * 1.15
    for i, xb in enumerate((560, 760, 960, 1160, 1360)): exec_chair(P, xb, ys, .7, '#7a3a2a'); P.seat(f'b{i}', xb, ys, floor_y(P, 1.15))
    yt = 690 - .76 * 150
    hull, F = box(P, 440, 1480, yt, 690, 1.24, 1.42, top=('#a86a3a', '#6a3a1a'), front=('#6a3a1a', '#2a1406'), side=('#5a3016', '#22100a'))
    P.fg('table', hull, F[2][1]); P.quad('tabletop', [P.pt(440, yt, 1.24), P.pt(1480, yt, 1.24), F[1], F[0]])
    # бежевый компьютер на тумбе справа (не копия Macintosh — общий «персональный компьютер 80-х»)
    h, F2 = box(P, 1560, 1760, 560, 690, 1.0, 1.1, top=('#8a5a30', '#5a3818'), front=('#6a4020', '#3a2010'), side=('#5a3418', '#2a1608'))
    pc = P.pt(1650, 560, 1.05); P.rect(pc[0] - 60, pc[1] - 120, pc[0] + 60, pc[1], grad=('#e8dcc0', '#a89878', (1, 0)), w=2.5); P.rect(pc[0] - 44, pc[1] - 104, pc[0] + 30, pc[1] - 50, grad=('#4a5a4a', '#1a2a1a'), w=2)
    P.spot('standL', 330, 980); P.spot('standR', 1600, 980)
    P.glow(960, 330, 700, '#ffb060', .18, ry=200)
    P.vignette(.55)
    M(P, [0, -1], '#ffcf90', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'board': {'cx': 960, 'cy': 560, 'k': 1.6}, 'standL': {'cx': 420, 'cy': 600, 'k': 1.8}})
    P.note('L21: совет 1985 — 5 кресел лицом к нам (seats b0..b4); Джобс стоит слева (spot standL). Тёплая палитра 80-х, деревянные панели.')
    return P


# ---------------------------------------------------------------- L22 кабинет Apple 2011 / 2026 ----
@loc
def apple11():
    P = Plate('apple11', vp=(960, 450), by1=690, ppm=150)
    room(P, (160, 170, 1760, 690), wall=('#4a4458', '#2a2636'), floor=('#4a3e3a', '#1a1414'), ceil=('#2a2632', '#100e14'), side=('#3e3a4a', '#1a1822'))
    window(P, (260, 220, 1100, 600), nx=3, ny=1, frame='#1a1a20', fw=10, sill=False,
           content=lambda P, r: (P.rect(*r, grad=('#2a1a4a', '#e8785a', (0, 1)), ol=None),
                                 [P.ellipse(r[0] + 40 + i * 150, r[3] - 60 - (i % 2) * 40, 90, 110, fill='#1a1430', ol=None) for i in range(6)]))
    shelf(P, (1300, 230, 1680, 690), rows=5, seed=4, col='#d8d0c4')
    door(P, (1130, 380, 1265, 690), col='#5a4a40'); P.quad('doorPlaque', [(1150, 400), (1245, 400), (1245, 428), (1150, 428)])
    desk_lamp(P, *P.pt(780, 690 - .76 * 150, 1.32), 1.0, 1)
    ys = floor_y(P, 1.15) - .48 * 150 * 1.15
    exec_chair(P, 960, ys, .8, '#2a2a30'); P.seat('desk', 960, ys, floor_y(P, 1.15))
    yt = 690 - .76 * 150
    hull, F = box(P, 660, 1260, yt, 690, 1.25, 1.4, top=('#e8e4dc', '#b0aca4'), front=('#c8c4bc', '#7a766e'), side=('#a8a49c', '#5a564e'))
    P.fg('desk', hull, F[2][1]); P.quad('desktop', [P.pt(660, yt, 1.25), P.pt(1260, yt, 1.25), F[1], F[0]])
    monitor(P, *P.pt(1130, yt, 1.28), 150, 96, scr=('#c8d8ff', '#4a5a8a'))
    P.spot('front', 600, 980); P.spot('frontR', 1360, 980)
    P.vignette(.55)
    M(P, [-1, -.4], '#ffd2a8', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'desk': {'cx': 960, 'cy': 520, 'k': 2.0}, 'two': {'cx': 800, 'cy': 580, 'k': 1.4}})
    P.note('L22: один плейт на 2011 (Джобс) и 2026 (Кук); вечер, лампа слева. Табличка CHAIRMAN — 2D-предмет на столе (quad desktop).')
    return P


# ---------------------------------------------------------------- L25 Овальный кабинет ----
@loc
def oval():
    P = Plate('oval', vp=(960, 440), by1=680, ppm=150)
    P.rect(0, 0, W, H, fill='#e8dcc0', ol=None)
    # изогнутая задняя стена
    wall = [(x, 120 + 60 * (1 - ((x - 960) / 960) ** 2)) for x in np.linspace(0, 1920, 40)] + [(1920, 700), (0, 700)]
    P.poly([(0, 0), (1920, 0)] + wall[:40][::-1], grad=('#f4ecd8', '#d8c8a8', (0, 1)), ol=None)
    floorc = [(x, 680 + 40 * ((x - 960) / 960) ** 2) for x in np.linspace(0, 1920, 40)]
    P.poly([(0, 180)] + [(x, y) for x, y in wall[:40]] + [(1920, 180), (1920, 720)] + floorc[::-1], grad=('#f2e8d0', '#c8b890', (0, 1)), ol=None)
    P.poly(floorc + [(1920, H), (0, H)], grad=('#2a3a6a', '#0e1630', (0, 1)), ol=None)
    P.ellipse(960, 930, 900, 200, ol='#c8a040', w=6); P.ellipse(960, 930, 860, 180, ol='#8a6a20', w=2)
    P.line(floorc, INK, 3)
    for x in (560, 960, 1360):  # три высоких окна со шторами
        y0 = 210; window(P, (x - 110, y0, x + 110, 560), nx=2, ny=3, frame='#f4f0e4', fw=8,
                         content=lambda P, r: (P.rect(*r, grad=('#cfe0f0', '#f4e8c8', (0, 1)), ol=None), [P.ellipse(r[0] + 40 + i * 70, r[3] - 20, 50, 40, fill='#5a7a4a', ol=None) for i in range(3)]))
        drapes(P, x - 170, x - 100, 180, 640, '#c8a040', 4, 'L'); drapes(P, x + 100, x + 170, 180, 640, '#c8a040', 4, 'R')
    for x, c in ((760, '#2a3a8a'), (1160, '#9a2a2a')):  # флаги — без гербов
        P.line([(x, 680), (x, 300)], '#c8a040', 5); P.ellipse(x, 296, 8, 8, fill='#e8c060', w=2)
        P.poly([(x + 4, 310), (x + 60, 330), (x + 50, 600), (x + 4, 590)], grad=(shade(c, 1.3), shade(c, .6), (1, 0)), w=2.5)
    ys = floor_y(P, 1.12) - .48 * 150 * 1.12
    exec_chair(P, 960, ys, .8, '#4a2a22'); P.seat('desk', 960, ys, floor_y(P, 1.12))
    yt = 680 - .78 * 150
    hull, F = box(P, 680, 1240, yt, 680, 1.2, 1.38, top=('#8a5a30', '#5a3418'), front=('#6a3e1e', '#2a160a'), side=('#5a3418', '#22120a'))
    for xb in (760, 960, 1160): p0, p1 = P.pt(xb - 70, yt + 20, 1.38), P.pt(xb + 70, 670, 1.38); P.rect(p0[0], p0[1], p1[0], p1[1], ol='#2a160a', w=3)
    P.fg('desk', hull, F[2][1]); P.quad('desktop', [P.pt(680, yt, 1.2), P.pt(1240, yt, 1.2), F[1], F[0]])
    ph = P.pt(1160, yt, 1.3); P.rect(ph[0] - 30, ph[1] - 16, ph[0] + 30, ph[1], fill='#e8e0c8', w=2)
    P.spot('frontL', 600, 960); P.spot('frontR', 1320, 960); P.spot('center', 960, 1000)
    P.glow(960, 400, 900, '#fff0c8', .15, ry=300)
    P.vignette(.45)
    M(P, [0, -.8], '#ffe6c0', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'desk': {'cx': 960, 'cy': 520, 'k': 2.0}, 'two': {'cx': 960, 'cy': 600, 'k': 1.4}})
    P.note('L25: Овальный кабинет без герба и печатей; стол лицом к нам (seat desk), телефон на столе справа; стоящие перед столом — spot frontL/frontR.')
    return P


# ---------------------------------------------------------------- L27 кабинет TSMC 2013 ----
@loc
def tsmc():
    P = Plate('tsmc', vp=(960, 450), by1=690, ppm=150)
    room(P, (160, 170, 1760, 690), wall=('#c8b89a', '#9a8a6c'), floor=('#7a5a3a', '#3a2614'), ceil=('#a89878', '#5a4a34'), side=('#b0a080', '#6a5a40'))

    def view(P, r):
        x0, y0, x1, y1 = r; P.rect(*r, grad=('#8ac0e8', '#e8f0e0', (0, 1)), ol=None)
        P.poly([(x0, y1 - 80), (x0 + 200, y1 - 150), (x0 + 420, y1 - 110), (x1, y1 - 170), (x1, y1), (x0, y1)], fill='#5a8a5a', ol=None)
        for i in range(5): bx = x0 + 60 + i * 150; P.rect(bx, y1 - 90 - (i % 2) * 30, bx + 120, y1 - 10, grad=('#f4f4f0', '#b8bcc0', (1, 0)), w=1.5)
    window(P, (240, 230, 1000, 580), nx=3, ny=1, frame='#e8e4d8', fw=10, content=view)
    shelf(P, (1280, 230, 1680, 690), rows=5, seed=13, col='#6a4428')
    P.rect(1100, 260, 1220, 320, fill='#f4f0e4', w=2); P.text(1160, 290, 'TSMC', 26, '#b8322a', 'arialbd.ttf')
    ys = floor_y(P, 1.15) - .48 * 150 * 1.15
    exec_chair(P, 960, ys, .8, '#3a2a24'); P.seat('desk', 960, ys, floor_y(P, 1.15))
    yt = 690 - .76 * 150
    hull, F = box(P, 660, 1260, yt, 690, 1.25, 1.4, top=('#9a6a3a', '#6a4220'), front=('#6a4220', '#3a2210'), side=('#5a3618', '#2a1608'))
    P.fg('desk', hull, F[2][1]); P.quad('desktop', [P.pt(660, yt, 1.25), P.pt(1260, yt, 1.25), F[1], F[0]])
    tp = P.pt(800, yt, 1.33); P.ellipse(tp[0], tp[1] - 18, 26, 20, fill='#e8f0e8', w=2.5); [P.ellipse(tp[0] + 50 + i * 26, tp[1] - 8, 9, 8, fill='#e8f0e8', w=2) for i in range(2)]
    plant(P, 1210, 690, .9, seed=8)
    P.spot('front', 560, 980); P.spot('frontR', 1360, 980)
    P.glow(620, 400, 700, '#fff0c0', .2)
    P.vignette(.4)
    M(P, [-1, -.5], '#fff0d0', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'desk': {'cx': 960, 'cy': 520, 'k': 2.0}, 'two': {'cx': 780, 'cy': 580, 'k': 1.4}})
    P.note('L27: Моррис Чанг за столом (seat desk), Дженсен стоит слева (spot front); день, Синьчжу за окном, чайный набор.')
    return P


# ---------------------------------------------------------------- L14b совет HP 2010 (пустое кресло CEO в центре) ----
@loc
def hp_board():
    P = Plate('hp_board', vp=(960, 450), by1=690, ppm=150)
    room(P, (140, 170, 1780, 690), wall=('#4a5666', '#2a3240'), floor=('#2a3240', '#0c1018'), ceil=('#3a4450', '#14181e'), side=('#3a4656', '#141a22'))
    window(P, (300, 220, 1620, 500), nx=5, ny=1, frame='#1a2028', fw=10,
           content=lambda P, r: skyline(P, r, sky=('#2a3a52', '#8a9ab0'), cols=('#3a4658', '#4a566a'), lit='#e8f0ff', seed=31, hmin=.15, hmax=.5, stars=False, glow_city=False))
    P.rect(820, 186, 1100, 212, grad=('#0a66b0', '#044a84', (0, 1)), w=2); P.text(960, 199, 'HP', 20, '#ffffff', 'arialbd.ttf')
    ys = floor_y(P, 1.15) - .48 * 150 * 1.15
    for i, xb in enumerate((480, 720, 960, 1200, 1440)): exec_chair(P, xb, ys, .7, '#2a2e38' if xb != 960 else '#4a2a2a'); P.seat(f'b{i}', xb, ys, floor_y(P, 1.15))
    yt = 690 - .76 * 150
    hull, F = box(P, 360, 1560, yt, 690, 1.24, 1.42, top=('#c8ccd4', '#8a909a'), front=('#3a4250', '#1a1e26'), side=('#2a303a', '#12161c'))
    P.fg('table', hull, F[2][1]); P.quad('tabletop', [P.pt(360, yt, 1.24), P.pt(1560, yt, 1.24), F[1], F[0]])
    P.spot('standL', 300, 980); P.spot('standR', 1620, 980)
    P.glow(960, 360, 900, '#cfe0ff', .12, ry=200)
    P.vignette(.55)
    M(P, [0, -1], '#eef4ff', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'center': {'cx': 960, 'cy': 540, 'k': 2.0}, 'right': {'cx': 1250, 'cy': 560, 'k': 1.8}})
    P.note('L14b: совет HP — пять кресел лицом к нам, центральное (b2, бордовое) — кресло CEO, пустое (#135); финдиректор садится в него (#136).')
    return P


# ---------------------------------------------------------------- L17b кухня Мишлен, обратная: окно на улицу ----
@loc
def michelin_rev():
    P = Plate('michelin_rev', vp=(960, 470), by1=760, ppm=160)
    P.rect(0, 0, W, H, fill='#1a1418', ol=None)
    win = (460, 220, 1460, 700)
    skyline(P, win, sky=('#0a1020', '#1e2a44'), cols=('#141a28', '#1a2232'), lit='#ffd27a', seed=41, hmin=.2, hmax=.7, stars=False)
    P.rect(win[0], win[3] - 140, win[2], win[3], grad=('#2a2a34', '#14141a', (0, 1)), ol=None)   # тротуар за окном
    for x in (620, 1300): P.line([(x, 260), (x, 560)], '#2a2a30', 5); P.glow(x, 262, 90, '#ffd080', .5)
    wall = [(0, 0), (W, 0), (W, H), (0, H), (0, 0), (win[0], win[1]), (win[0], win[3]), (win[2], win[3]), (win[2], win[1]), (win[0], win[1])]
    P.poly([(0, 0), (W, 0), (W, win[1]), (0, win[1])], grad=('#e8d8b8', '#c8b490', (0, 1)), ol=None)
    P.poly([(0, win[1]), (win[0], win[1]), (win[0], H), (0, H)], grad=('#e0ccaa', '#a08868', (1, 0)), ol=None)
    P.poly([(win[2], win[1]), (W, win[1]), (W, H), (win[2], H)], grad=('#a08868', '#e0ccaa', (1, 0)), ol=None)
    P.poly([(win[0], win[3]), (win[2], win[3]), (win[2], H), (win[0], H)], grad=('#c8b490', '#6a5a44', (0, 1)), ol=None)
    for y in range(20, H, 34): P.line([(0, y), (win[0], y)], '#c8b090', 1.5); P.line([(win[2], y), (W, y)], '#c8b090', 1.5)
    for y in range(win[3] + 20, H, 34): P.line([(win[0], y), (win[2], y)], '#b8a080', 1.5)
    window(P, win, nx=2, ny=1, frame='#c8ccd4', fw=14, sill=True)
    P.glow(960, 120, 900, '#ff9a40', .25, ry=200); P.glow(200, 900, 500, '#ff7a20', .2)
    P.fg('wall', [(0, win[3] + 8), (W, win[3] + 8), (W, H), (0, H)], 2000)
    P.spot('outL', 820, 900); P.spot('outR', 1100, 900)
    P.meta['spotFs'] = {'outL': .46, 'outR': .46}
    P.vignette(.55)
    M(P, [0, -1], '#ffd6a0', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'window': {'cx': 960, 'cy': 470, 'k': 1.6}})
    P.note('L17b (#154): изнутри кухни на окно; двое снаружи — ступни за стеной (spot outL/outR), стена под подоконником — маска wall (видны только торсы над подоконником).')
    return P


# ================================================================ ПРАВКИ (дорисовка поверх готовых плейтов) ====
def linear(P, vy, fsK):  # масштаб готового плейта: fs = fsK·(y − vy) (замер по мебели плейта)
    P.meta.update({'vy': vy, 'fsK': fsK}); P.VP = (960, vy); P.BY1 = vy + 1; P.ppm = fsK * 860 / 1.75


def nameplate(P, x, y, w, text, size=None):
    P.poly([(x - w / 2, y), (x + w / 2, y), (x + w / 2 - 6, y - w * .28), (x - w / 2 + 6, y - w * .28)], grad=('#e8d8a8', '#a88a50'), w=2.5)
    P.text(x, y - w * .14, text, size or w * .2, '#1a140c', 'georgiab.ttf')


def coat_rack(P, x, yfloor, h, col='#3a2418'):
    P.line([(x - h * .16, yfloor), (x, yfloor - h * .1), (x + h * .16, yfloor)], col, 7); P.line([(x, yfloor - 4), (x, yfloor - h)], col, 9); P.line([(x, yfloor - 4), (x, yfloor - h)], shade(col, 1.6), 3)
    for a in (-1, 1): P.line([(x, yfloor - h * .93), (x + a * h * .12, yfloor - h * .99)], col, 6); P.ellipse(x + a * h * .12, yfloor - h * .99, 6, 6, fill=shade(col, 1.6), w=2)
    P.ellipse(x, yfloor - h - 6, 9, 9, fill=shade(col, 1.6), w=2.5)


@loc
def two_desks():  # L03 кабинет Колетт: стол CEO (плейт) + стол CFO на переднем плане слева, вешалка справа
    P = from_plate('two_desks', os.path.join(A1, 'bg_nvidia_office_dry.png')); linear(P, 400, .00101)
    nameplate(P, 812, 745, 84, 'CEO')
    exec_chair(P, 290, 862, .95, '#3a2a26')
    P.seat('cfo', 290, 862, 1000)
    yt0, yt1 = 776, 826
    P.poly([(30, yt0), (560, yt0), (600, yt1), (-10, yt1)], grad=('#6a4a34', '#3a281c', (0, 1)), w=3)
    P.poly([(-10, yt1), (600, yt1), (600, yt1 + 22), (-10, yt1 + 22)], fill='#24160e', w=3)
    P.poly([(-10, yt1 + 22), (600, yt1 + 22), (600, 1080), (-10, 1080)], grad=('#3a2a1e', '#160e08', (0, 1)), w=3)
    P.line([(20, yt1 + 40), (590, yt1 + 40)], '#ff9a40', 2); P.glow(300, yt1 + 40, 300, '#ff9a40', .15, ry=20)
    P.fg('cfoDesk', [(30, yt0), (560, yt0), (600, yt1), (600, 1080), (-10, 1080), (-10, yt1)], 1080)
    P.quad('cfoTop', [(30, yt0), (560, yt0), (600, yt1), (-10, yt1)])
    nameplate(P, 430, 812, 90, 'CFO')
    c = (150, 800); P.poly([(c[0] - 36, c[1]), (c[0] + 30, c[1] - 6), (c[0] + 34, c[1] + 16), (c[0] - 32, c[1] + 20)], grad=('#3a3a40', '#1a1a20'), w=2)
    for i in range(3):
        for j in range(3): P.rect(c[0] - 22 + i * 14, c[1] + 2 + j * 5 - i * 1.5, c[0] - 14 + i * 14, c[1] + 5 + j * 5 - i * 1.5, fill='#c8c8c0', ol=None)
    for i in range(3): P.poly([(240 + i * 4, 796 - i * 4), (330 + i * 4, 794 - i * 4), (336 + i * 4, 806 - i * 4), (236 + i * 4, 808 - i * 4)], fill='#f2ecdc', w=1.5)
    coat_rack(P, 1770, 1040, 560)
    P.meta['coatHook'] = [1770 - 67, 1040 - 554]
    P.spot('between', 700, 1040); P.spot('rack', 1650, 1040); P.seat('ceo', 930, 693, 1000 * 0 + 925)
    P.meta['seats']['ceo']['fs'] = .53
    M(P, [1, .2], '#ffd9a8', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'ceo': {'cx': 960, 'cy': 560, 'k': 1.9}, 'cfo': {'cx': 330, 'cy': 720, 'k': 2.0},
                              'rack': {'cx': 1700, 'cy': 720, 'k': 2.2}})
    P.note('L03: два стола Колетт — CEO (стол плейта, seat ceo, fs .53 как L001) и CFO на переднем плане слева (seat cfo, маска cfoDesk). Вешалка справа: крючок meta.coatHook — туда вешается кожанка (2D-предмет).')
    return P


def bright_box(P, x0, y0, x1, y1, thr=200):
    a = np.asarray(P.im.resize((W, H)).convert('L'))[y0:y1, x0:x1]; ys, xs = np.where(a > thr)
    return (x0 + xs.min(), y0 + ys.min(), x0 + xs.max(), y0 + ys.max()) if len(xs) else None


@loc
def toronto():  # L10 зал конкурса 2012 (bg_event_hall + баннер)
    P = from_plate('toronto', os.path.join(A1, 'bg_event_hall.png')); linear(P, 453, .001226)
    sb = bright_box(P, 450, 200, 1450, 650, 215); P.note(f'экран (замер по яркости): {sb}')
    # FIX_3_core #84: авто-замер по яркости ловит засвет прожекторов вокруг рамки (509..1253 × 246..643) — экран по рамке плейта, ручной замер
    P.quad('screen', [(548, 244), (1382, 244), (1382, 602), (548, 602)])
    sign(P, 960, 205, 'IMAGENET CHALLENGE · 2012', 34, '#eaf2ff', bg='#16243e', font='bahnschrift.ttf', pad=(30, 12))
    P.spot('podium', 600, 690); P.spot('stageR', 1250, 690); P.spot('aisle', 960, 930); P.spot('aisleFar', 960, 760)
    P.meta['spotFs'] = {'podium': .29, 'stageR': .29}
    M(P, [0, -1], '#ffe2b8', {'wide': {'cx': 960, 'cy': 560, 'k': 1.0}, 'screen': {'cx': 965, 'cy': 420, 'k': 1.9}, 'podium': {'cx': 585, 'cy': 520, 'k': 3.4},
                              'aisle': {'cx': 960, 'cy': 640, 'k': 1.6}})
    P.note('L10: на сцене масштаб .29 (meta.spotFs), в проходе — по fsAt; экран — quad screen (CAT/DOG рисует постановка).')
    return P


@loc
def burger():  # L16 бургерная (bg_dennys_dishpit + вывеска-меню и гриль)
    P = from_plate('burger', os.path.join(A1, 'bg_dennys_dishpit.png')); linear(P, 430, .00147)
    P.line([(330, 0), (330, 70)], '#2a1a10', 3); P.line([(770, 0), (770, 70)], '#2a1a10', 3)
    P.rect(280, 70, 820, 210, grad=('#2a1a14', '#120a08', (0, 1)), w=4)
    P.text(550, 120, 'BURGERS', 58, '#ffd860', 'impact.ttf', glow='#ff8a20'); P.text(550, 180, 'FRIES · SHAKES · $1.99', 24, '#f4e8d0', 'bahnschrift.ttf')
    # гриль на переднем плане справа
    P.poly([(1440, 840), (1920, 820), (1920, 1080), (1400, 1080)], grad=('#5a5a62', '#1e1e24', (0, 1)), w=4)
    P.poly([(1460, 800), (1920, 780), (1920, 840), (1440, 840)], grad=('#2a2a30', '#141418', (0, 1)), w=3)
    for i in range(4): P.line([(1470 + i * 6, 806 + i * 9), (1920, 786 + i * 9)], '#4a4a52', 2)
    for x in (1560, 1700, 1840):
        P.ellipse(x, 806, 46, 13, fill='#6a3a1a', w=2.5); P.glow(x, 806, 90, '#ff7a20', .35, ry=40)
    P.fg('grill', [(1440, 800), (1920, 780), (1920, 1080), (1400, 1080)], 1080)
    P.spot('cook', 1150, 900); P.spot('left', 700, 930); P.spot('grill', 1650, 1060)
    M(P, [.5, -1], '#ffd6a0', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'cook': {'cx': 1150, 'cy': 600, 'k': 1.8}, 'sign': {'cx': 550, 'cy': 200, 'k': 2.4}})
    P.note('L16: повар у мойки/стойки (spot cook); гриль — передний план справа (маска grill), вывеска BURGERS над полками.')
    return P


@loc
def google():  # L18 сцена Google (bg_event_hall_reverse + баннер над камерами)
    P = from_plate('google', os.path.join(A1, 'bg_event_hall_reverse.png')); linear(P, 460, .00118)
    sign(P, 960, 250, 'GOOGLE', 46, '#ffffff', bg='#1a2a48', font='bahnschrift.ttf', pad=(60, 14))
    for i, c in enumerate(('#4a8af4', '#ea4a3a', '#fbbc2a', '#34a853')): P.rect(850 + i * 55, 290, 900 + i * 55, 296, fill=c, ol=None)
    P.spot('podium', 1480, 960); P.spot('aisle', 960, 900); P.seat('row1', 533, 846, 0); P.meta['seats']['row1']['fs'] = .45
    P.meta['spotFs'] = {'podium': .62}
    M(P, [.3, -1], '#ffe2b8', {'wide': {'cx': 960, 'cy': 600, 'k': 1.0}, 'podium': {'cx': 1500, 'cy': 760, 'k': 1.6}, 'seat': {'cx': 720, 'cy': 690, 'k': 2.0}})
    P.note('L18: вид со сцены в зал; оратор за трибуной справа (spot podium, fs .62 — трибуна плейта перекрывает ноги); стенды — не рисовались (в шотлисте только сцена).')
    return P


@loc
def podcast():  # L23 подкаст-студия (bg_tv_studio_2023 + ON AIR, второй микрофон на штанге)
    P = from_plate('podcast', os.path.join(A2, 'bg_tv_studio_2023.png')); linear(P, 430, .0016)
    P.line([(960, 0), (960, 300)], '#16161c', 3); P.rect(860, 300, 1060, 372, fill='#2a0c0c', w=4)
    P.text(960, 336, 'ON AIR', 40, '#ff4a3a', 'bahnschrift.ttf', glow='#ff2a1a')
    for base, tip in (((1700, 600), (1590, 560)),):
        P.line([base, (1730, 470), tip], '#16161c', 8); P.line([base, (1730, 470), tip], '#4a4a52', 3)
        P.poly(rrect(tip[0] - 22, tip[1] - 26, tip[0] + 22, tip[1] + 34, 18), grad=('#4a4a52', '#16161c', (1, 0)), w=3)
    P.seat('host', 1455, 735, 0); P.meta['seats']['host']['fs'] = .5
    P.seat('guest', 470, 790, 0); P.meta['seats']['guest']['fs'] = .55
    M(P, [0, -1], '#ffd8e8', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'host': {'cx': 1400, 'cy': 600, 'k': 2.0}, 'guest': {'cx': 480, 'cy': 640, 'k': 2.0}})
    P.note('L23: ведущий за столом с микрофоном (seat host), гость на диване (seat guest); ON AIR над сценой.')
    return P


@loc
def doj():  # L26 трибуна Минюста (bg_dealbook_stage: кресла закрыты новым полом сцены, кафедра, задник)
    P = from_plate('doj', os.path.join(A2, 'bg_dealbook_stage.png')); linear(P, 430, .001)
    P.rect(300, 120, 1620, 510, grad=('#14244a', '#0a1430', (0, 1)), w=4)
    for x in np.linspace(300, 1620, 9)[1:-1]: P.line([(x, 124), (x, 506)], '#0e1a38', 2)
    P.text(960, 250, 'U.S. DEPARTMENT OF JUSTICE', 54, '#e8e2c8', 'georgiab.ttf', ol=(INK, 2)); P.line([(560, 300), (1360, 300)], '#c8a850', 3)
    P.text(960, 340, 'PRESS BRIEFING', 30, '#9aa8c8', 'bahnschrift.ttf')
    P.poly([(330, 506), (1590, 506), (1700, 900), (220, 900)], grad=('#3a2a5a', '#1a1230', (0, 1)), ol=None)
    P.ellipse(960, 830, 420, 70, fill='#4a3a78', ol=None); P.glow(960, 820, 500, '#b8a8ff', .2, ry=90)
    for x, c in ((640, '#2a3a8a'), (1280, '#8a2a2a')):
        P.line([(x, 860), (x, 420)], '#c8a040', 5); P.poly([(x + 4, 430), (x + 54, 446), (x + 46, 690), (x + 4, 680)], grad=(shade(c, 1.3), shade(c, .6), (1, 0)), w=2.5)
    # кафедра по центру (ступни оратора за ней: y 860)
    P.poly([(880, 640), (1040, 640), (1060, 668), (860, 668)], grad=('#8a5a30', '#5a3818'), w=3)
    P.poly([(870, 668), (1050, 668), (1030, 880), (890, 880)], grad=('#6a4020', '#2a160a', (1, 0)), w=3)
    P.ellipse(960, 760, 40, 40, fill='#c8a850', w=2.5); P.ellipse(960, 760, 28, 28, ol='#6a4a14', w=2)
    for dx in (-40, 40): P.line([(960 + dx, 648), (960 + dx * .3, 590)], '#16161c', 3); P.ellipse(960 + dx * .3, 585, 6, 9, fill='#2a2a34', w=2)
    P.fg('lectern', [(880, 640), (1040, 640), (1060, 668), (1050, 668), (1030, 880), (890, 880), (870, 668), (860, 668)], 880)
    P.spot('speaker', 960, 860); P.spot('side', 1380, 870)
    P.meta['spotFs'] = {'speaker': .42, 'side': .43}
    M(P, [0, -1], '#ffe6c0', {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'speaker': {'cx': 960, 'cy': 560, 'k': 2.2}})
    P.note('L26: оратор (и.о. генпрокурора) за кафедрой (spot speaker, fs .42; маска lectern); задник без печати — только надпись.')
    return P


# ================================================================ БЕРЁМ (готовые плейты L001/L002, без перерисовки) ====
def reuse(name, rel, vy, fsK, spots, views, light, warm, seats=None, note='', fg=None):
    m = {'name': name, 'file': rel, 'vy': vy, 'fsK': fsK, 'spots': spots, 'seats': seats or {}, 'fg': fg or {}, 'quads': {}, 'views': views, 'light': light, 'warm': warm, 'notes': [note]}
    return m


REUSE = {
    'ceo_office': reuse('ceo_office', '../../../../L001/assets/bg_nvidia_ceo_office.png', 400, .00101, {'front': [560, 1052], 'frontR': [1380, 1052], 'window': [960, 1000]},
                        {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'desk': {'cx': 960, 'cy': 560, 'k': 1.9}, 'front': {'cx': 620, 'cy': 640, 'k': 1.6}},
                        [1, .2], '#ffd9a8', {'ceo': {'at': [930, 693], 'fs': .53}}, 'L02: кабинет Дженсена (L001 nvidia.js: сиденье [930, 693] fs .53, стоящие перед столом fs .66).'),
    'ceo_office_rev': reuse('ceo_office_rev', '../../../../L001/assets/bg_nvidia_office_reverse.png', 400, .00133, {'door': [560, 650], 'room': [800, 700]},
                            {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'door': {'cx': 620, 'cy': 470, 'k': 2.0}}, [-1, .2], '#ffd9a8', None,
                            'L02 обратная: дверь в коридор (L001: door fs .4, room fs .46).'),
    'newsroom': reuse('newsroom', '../../../../L001/assets/bg_newsroom.png', 390, .00102, {'rep': [1000, 968], 'ed': [1505, 992]},
                      {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'rep': {'cx': 1000, 'cy': 620, 'k': 1.8}}, [.55, -1], '#ffd9a8', None, 'L05: редакция (L001 newsroom.js).'),
    'megaspeed': reuse('megaspeed', '../../../../L001/assets/bg_megaspeed_office.png', 330, .00104, {'room': [1000, 900], 'glass': [1420, 920]},
                       {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'room': {'cx': 1000, 'cy': 600, 'k': 1.7}}, [-1, -.4], '#ffd9a8', None, 'L06: офис Megaspeed (L001 megaspeed.js: fs = .00104·(y − 330)).'),
    'dennys': reuse('dennys', '../../../../L001/assets/bg_diner_day.png', 430, .0011, {'aisleL': [330, 1480], 'aisleR': [1590, 1480]},
                    {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'L1': {'cx': 430, 'cy': 600, 'k': 1.9}, 'R1': {'cx': 1500, 'cy': 600, 'k': 1.9}, 'table': {'cx': 960, 'cy': 820, 'k': 2.2}},
                    [.5, -1], '#ffd9a8', {'L1': {'at': [300, 905], 'fs': .78}, 'L2': {'at': [468, 838], 'fs': .64}, 'R1': {'at': [1625, 905], 'fs': .78}},
                    'L07: Denny\'s днём (L001 dennys.js: посадка троих L1/L2/R1, стол — маска TABLE в L001; стоящие в проходе — ступни ниже кадра).'),
    'dennys_top': reuse('dennys_top', '../../../../L001/assets/bg_desk_dennys_top.png', 0, 0, {}, {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}}, [0, -1], '#ffd9a8', None,
                        'L07 сверху: стол Denny\'s, вставки (салфетка, руки сверху).'),
    'trading': reuse('trading', '../../../../L002/assets/bg_trading_floor.png', 450, .00101, {'trader2': [790, 905], 'trader': [1180, 905]},
                     {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, 'mid2': {'cx': 985, 'cy': 392, 'k': 1.55}, 'cu2': {'cx': 805, 'cy': 545, 'k': 2.9}, 'cu1': {'cx': 1165, 'cy': 545, 'k': 2.9}},
                     [-.35, -1], '#ffe2b8', None, 'L11: зал трейдеров (L002 trading.js; тикер-лента и «зелёные» экраны — L002 trading.js/ticker).'),
    'court': reuse('court', '../../../../L002/assets/bg_courtroom.png', 430, .73 / 860, {'clerk': [1130, 950], 'plaintiff': [850, 960], 'exit': [1290, 930]},
                   {'wide': {'cx': 990, 'cy': 600, 'k': 1.3}, 'aisle': {'cx': 990, 'cy': 640, 'k': 1.65}, 'judge': {'cx': 1060, 'cy': 460, 'k': 2.6}, 'ledge': {'cx': 1120, 'cy': 560, 'k': 4.0}},
                   [-1, -.5], '#ffe6c0', {'judge': {'at': [1060, 500], 'fs': .32}}, 'L13: зал суда (L002 court.js: перила — маски railL/railR/bench, судья fs .32).',
                   fg={'railL': {'y': 1100, 'poly': [[0, 800], [480, 800], [500, 760], [540, 745], [580, 760], [595, 800], [595, 1080], [0, 1080]]},
                       'railR': {'y': 1100, 'poly': [[1385, 800], [1395, 760], [1435, 745], [1475, 760], [1490, 800], [1920, 800], [1920, 1080], [1385, 1080]]},
                       'bench': {'y': 730, 'poly': [[450, 440], [1300, 440], [1300, 720], [450, 720]]}}),
    'ring': reuse('ring', '../../../../L002/assets/bg_boxing_gym.png', 430, .45 / 350, {'boxer': [820, 780], 'coach': [1110, 780], 'exit': [1500, 790]},
                  {'wide': {'cx': 970, 'cy': 560, 'k': 1.25}, 'two': {'cx': 965, 'cy': 580, 'k': 1.75}, 'coach': {'cx': 1250, 'cy': 520, 'k': 2.8}, 'boxer': {'cx': 680, 'cy': 520, 'k': 2.8}},
                  [.15, -1], '#ffc47a', None, 'L24: ринг кандидатов (L002 gym.js; гонг — gym.js gong; афиша TONIGHT\'S CARD — 2D-предмет постановки).'),
}


# ================================================================ GPT-ПЛЕЙТЫ (16 новых локаций) ====
# Фоны — GPT Image (gpt/make_prompts.py -> gpt/raw -> gpt/fit.py -> plates/bg_<имя>.png), стиль L001/L002. Кодовые функции выше
# для этих имён больше не запускаются (сняты с LOCS ниже) — разметка снята по пикселям нового фона (сетка 100 px):
# масштаб fs = fsK·(y − vy): vy — горизонт (глаз камеры ≈1.6 м по высоте стола/двери/стула), fsK — по высоте мебели у пола.
GPTN = ['boardroom', 'congress', 'sega', 'nvidia90s', 'kitchen', 'hp', 'hp_board', 'intel', 'michelin', 'michelin_rev', 'ship', 'press', 'apple85', 'apple11', 'oval', 'tsmc']
for _n in GPTN: LOCS.pop(_n, None)


def g(name, vy, fsK, spots, views, light, warm, seats=None, fg=None, quads=None, note='', **extra):
    m = reuse(name, f'bg_{name}.png', vy, fsK, spots, {'wide': {'cx': 960, 'cy': 540, 'k': 1.0}, **views}, light, warm, seats, note, fg)
    m['quads'] = quads or {}; m.update(extra); return m


def V(cx, cy, k): return {'cx': cx, 'cy': cy, 'k': k}
def S(x, y, fs): return {'at': [x, y], 'fs': fs}
def FG(y, *polys): return {'y': y, 'poly': polys[0], **({'polys': list(polys)} if len(polys) > 1 else {})}


def row5(xs, y, fs): return {f'b{i}': S(x, y, fs) for i, x in enumerate(xs)}


GPT = {
    'boardroom': g('boardroom', 408, .00148, {'headStand': [960, 520], 'frontL': [330, 1000], 'frontR': [1600, 1000], 'board': [340, 760]},
                   {'head': V(960, 440, 2.4), 'board': V(520, 450, 1.9), 'left': V(620, 600, 1.6), 'right': V(1300, 600, 1.6)}, [0, -1], '#ffe2b8',
                   {'head': S(960, 495, .16), 'L1.25': S(630, 545, .36), 'R1.25': S(1290, 545, .36), 'L1.55': S(565, 580, .44), 'R1.55': S(1355, 580, .44),
                    'L1.9': S(480, 630, .565), 'R1.9': S(1440, 630, .565)},
                   {'table': FG(810, [[800, 505], [1110, 505], [1370, 650], [1300, 690], [1300, 810], [630, 810], [630, 690], [555, 650]])},
                   {'board': [[35, 155], [305, 250], [305, 520], [35, 555]], 'tabletop': [[800, 505], [1110, 505], [1370, 650], [555, 650]]},
                   'L01: длинный стол к окну на ночной кампус; председатель во главе (seat head), кресла по сторонам L/R; белая доска на левой стене — quad board.'),
    'congress': g('congress', 440, .00127, {'dais': [1200, 700], 'aisleL': [300, 950], 'aisleR': [1650, 950], 'photog': [1500, 900]},
                  {'dais': V(960, 420, 2.0), 'witness': V(960, 620, 2.2), 'plate': V(960, 640, 5.0)}, [-.3, -1], '#dfe8ff',
                  {'chair': S(960, 470, .32), 'witness': S(960, 640, .52)},
                  {'witnessTable': FG(850, [[605, 645], [1310, 645], [1345, 850], [570, 850]], [[750, 665], [800, 570], [850, 575], [800, 665]],
                                      [[1110, 665], [1070, 575], [1120, 570], [1170, 665]])},
                  {'nameplate': [[895, 628], [1025, 628], [1025, 668], [895, 668]]},
                  'L04: дуга президиума (7 кресел), стол свидетеля в зелёном сукне; карточка на столе пустая — «MR. HUANG» накладывать кодом в quad nameplate.'),
    'sega': g('sega', 368, .00127, {'visitor': [560, 960], 'visitorR': [1380, 960]},
              {'exec': V(960, 470, 2.2), 'visitor': V(560, 640, 1.7), 'two': V(960, 620, 1.4)}, [-1, -.4], '#ffd9a8',
              {'exec': S(960, 560, .42)},
              {'desk': FG(805, [[350, 600], [440, 555], [1490, 555], [1550, 600], [1530, 640], [1525, 805], [380, 805], [375, 640]])},
              {'desktop': [[440, 555], [1490, 555], [1550, 605], [350, 605]]},
              'L08: кабинет в Токио 1993, ночь, неон и телебашня за окном; стол лицом к камере, кресло руководителя (seat exec).'),
    'nvidia90s': g('nvidia90s', 338, .00127, {'board': [900, 800], 'center': [960, 920], 'right': [1380, 860]},
                   {'board': V(950, 420, 2.0), 'bench': V(520, 560, 2.0), 'calendar': V(1340, 330, 4.0)}, [0, -1], '#fff0d0',
                   {'bench': S(500, 655, .54)},
                   {'cubicle': FG(905, [[0, 295], [325, 365], [325, 800], [255, 800], [255, 905], [0, 910]]),
                    'bench': FG(935, [[1585, 640], [1920, 690], [1920, 935], [1590, 800]])},
                   {'board': [[705, 212], [1192, 212], [1192, 500], [705, 500]], 'calendar': [[1265, 265], [1420, 265], [1420, 395], [1265, 395]]},
                   'L09: тесный офис 1993 днём: доска (quad board), календарь (quad calendar, год — кодом); seat bench — левое офисное кресло у ЭЛТ.'),
    'kitchen': g('kitchen', 300, .00131, {'viewer': [960, 960], 'tvWatch': [420, 930]},
                 {'viewer': V(960, 620, 1.6), 'tv': V(380, 320, 2.6), 'mug': V(985, 560, 4.0)}, [.5, -1], '#ffd6a0',
                 {'seatL': S(700, 690, .73), 'seatR': S(1200, 690, .73)},
                 {'table': FG(865, [[700, 580], [1200, 580], [1200, 640], [1190, 865], [710, 865], [700, 640]])},
                 {'tv': [[15, 135], [265, 205], [265, 405], [15, 420]], 'fridge': [[1705, 255], [1905, 255], [1905, 730], [1705, 730]],
                  'tabletop': [[710, 578], [1190, 578], [1195, 628], [705, 628]]},
                 'L12: кухня ночью; ТВ на левой стене (quad tv, экран пустой), холодильник справа, столик с кружкой и два стула (seatL/seatR).'),
    'hp': g('hp', 520, .00148, {'corridor': [960, 700], 'near': [800, 980], 'door': [960, 660]},
            {'corridor': V(960, 520, 2.2), 'glass': V(1500, 560, 1.8)}, [0, -1], '#eef4ff', None, None,
            {'doorPlaque': [[937, 498], [987, 498], [987, 522], [937, 522]]},
            'L14: коридор этажа руководства; дверь в торце (табличка пустая — quad doorPlaque), стеклянная переговорная справа.'),
    'hp_board': g('hp_board', 375, .00127, {'standL': [250, 950], 'standR': [1680, 950]},
                  {'center': V(960, 520, 1.8), 'right': V(1400, 520, 1.8)}, [0, -1], '#eef4ff', row5([410, 685, 960, 1245, 1515], 540, .45),
                  {'table': FG(782, [[145, 570], [1775, 570], [1775, 620], [1725, 620], [1725, 782], [195, 782], [195, 620], [145, 620]])},
                  {'tabletop': [[200, 568], [1720, 568], [1775, 600], [145, 600]]},
                  'L14b: совет HP 2010, стол поперёк кадра, 5 кресел b0–b4 лицом к камере; за окном офисный парк.'),
    'intel': g('intel', 394, .00135, {'door': [190, 760], 'frontL': [300, 950], 'frontR': [1650, 950], 'center': [960, 980]},
               {'fab': V(960, 380, 1.8), 'table': V(1000, 580, 1.6), 'left': V(480, 480, 2.0)}, [0, -1], '#fff4c0', row5([525, 765, 1005, 1250, 1490], 585, .45),
               {'table': FG(810, [[320, 612], [1700, 612], [1700, 660], [1670, 660], [1670, 810], [355, 810], [355, 660], [320, 660]])},
               {'doorPlaque': [[62, 325], [145, 340], [145, 378], [62, 365]], 'tabletop': [[355, 610], [1665, 610], [1700, 640], [320, 640]]},
               'L15: переговорная над цехом (стекло на жёлтый чистый цех), 5 кресел b0–b4; дверь слева с пустой табличкой (quad doorPlaque).'),
    'michelin': g('michelin', 437, .00127, {'chef': [960, 640], 'chefL': [420, 950], 'chefR': [1500, 950]},
                  {'chef': V(960, 470, 2.0), 'pass': V(960, 560, 2.6)}, [0, -1], '#ffcf90', None,
                  {'pass': FG(775, [[220, 575], [1700, 575], [1700, 610], [1690, 775], [235, 775], [235, 610]])},
                  {'passtop': [[230, 570], [1695, 570], [1700, 600], [220, 600]]},
                  'L17: раздача ресторана ★★★ под лампами, тарелки на стальной стойке; шеф за раздачей (spot chef, маска pass).'),
    'michelin_rev': g('michelin_rev', 478, .00128, {'outL': [700, 600], 'outR': [1250, 600], 'kitchenL': [450, 980], 'kitchenR': [1450, 980]},
                      {'window': V(960, 420, 1.6)}, [0, -1], '#ffd6a0', None,
                      {'wall': FG(830, [[0, 580], [1920, 580], [1920, 830], [0, 830]])}, None,
                      'L17b: обратная — окно раздачи в зал (гости в зале: outL/outR, spotFs .24, нижняя стена — маска wall); kitchenL/R — на кухне.',
                      spotFs={'outL': .24, 'outR': .24}),
    'ship': g('ship', 389, .00126, {'helm': [962, 790]}, {'helm': V(960, 520, 1.8)}, [.6, -.8], '#ffd090', None,
              {'pedestal': FG(850, [[880, 690], [1045, 690], [1060, 780], [1075, 850], [845, 850], [865, 780]])}, None,
              'L19: палуба в шторм, штурвал в центре (meta.wheel c/r — обод на плейте; wheel() рисует поверх героя), тумба — маска pedestal.',
              wheel={'c': [962, 530], 'r': 150}),
    'press': g('press', 356, .00127, {'standL': [360, 740], 'standR': [1560, 740]},
               {'chair': V(960, 470, 2.2), 'tight': V(960, 470, 3.2)}, [0, -1], '#ffe6b8', {'chair': S(960, 515, .42)},
               {'table': FG(712, [[505, 545], [1410, 545], [1445, 712], [475, 712]], [[700, 545], [760, 545], [785, 455], [760, 450]],
                            [[1165, 545], [1225, 545], [1160, 450], [1140, 460]], [[638, 545], [680, 545], [680, 475], [638, 475]], [[1248, 545], [1288, 545], [1288, 475], [1248, 475]])},
               {'tabletop': [[505, 538], [1410, 538], [1420, 555], [495, 555]]},
               'L20: финал — пустое кресло в луче прожектора за столом; задник без надписей (зелёная рамка), кожанка на спинке — 2D-предмет (seat chair).'),
    'apple85': g('apple85', 288, .00126, {'standL': [180, 900], 'standR': [1720, 900]},
                 {'board': V(960, 460, 1.7), 'standL': V(400, 560, 1.8)}, [0, -1], '#ffcf90', row5([478, 722, 968, 1215, 1458], 490, .45),
                 {'table': FG(718, [[190, 512], [1720, 512], [1720, 585], [1655, 585], [1655, 718], [265, 718], [265, 585], [190, 585]])},
                 {'tabletop': [[260, 512], [1650, 512], [1720, 550], [190, 550]]},
                 'L21: совет Apple 1985, дерево и жалюзи, 5 кресел b0–b4; ранний компьютер на тумбе справа.'),
    'apple11': g('apple11', 346, .00128, {'front': [300, 960], 'frontR': [1640, 900]},
                 {'desk': V(960, 480, 2.0), 'two': V(1000, 600, 1.4)}, [-1, -.4], '#ffd2a8', {'desk': S(980, 560, .5)},
                 {'desk': FG(818, [[420, 585], [1505, 585], [1505, 630], [1475, 630], [1475, 818], [452, 818], [452, 630], [420, 630]])},
                 {'doorPlaque': [[1723, 298], [1808, 298], [1808, 348], [1723, 348]], 'desktop': [[460, 582], [1475, 582], [1505, 612], [420, 612]]},
                 'L22: кабинет Apple в сумерках; дверь справа с пустой табличкой (quad doorPlaque), стол лицом к камере (seat desk).'),
    'oval': g('oval', 383, .00128, {'frontL': [560, 900], 'frontR': [1360, 900], 'center': [960, 880]},
              {'desk': V(960, 500, 2.0), 'two': V(960, 620, 1.5)}, [0, -.8], '#ffe6c0', {'desk': S(960, 520, .40)},
              {'desk': FG(730, [[700, 552], [1218, 552], [1218, 580], [1212, 730], [705, 730], [710, 580]])},
              {'desktop': [[715, 550], [1205, 550], [1218, 575], [700, 575]]},
              'L25: Овальный кабинет днём, без герба и печатей (флаги без символов, ковёр без эмблемы).'),
    'tsmc': g('tsmc', 281, .00127, {'front': [260, 950], 'frontR': [1650, 950]},
              {'desk': V(960, 430, 2.0), 'two': V(960, 560, 1.4)}, [-1, -.5], '#fff0d0', {'desk': S(965, 490, .5)},
              {'desk': FG(780, [[418, 540], [1500, 540], [1500, 580], [1480, 580], [1480, 780], [438, 780], [438, 580], [418, 580]])},
              {'desktop': [[440, 515], [1480, 515], [1500, 550], [418, 550]]},
              'L27: кабинет TSMC 2013 днём, холмы и белый завод за окном; стол лицом к камере (seat desk).'),
}
REUSE.update(GPT)


IDS = {'boardroom': 'L01', 'ceo_office': 'L02', 'ceo_office_rev': 'L02r', 'two_desks': 'L03', 'congress': 'L04', 'newsroom': 'L05', 'megaspeed': 'L06',
       'dennys': 'L07', 'dennys_top': 'L07t', 'sega': 'L08', 'nvidia90s': 'L09', 'toronto': 'L10', 'trading': 'L11', 'kitchen': 'L12', 'court': 'L13',
       'hp': 'L14', 'hp_board': 'L14b', 'michelin_rev': 'L17b', 'intel': 'L15', 'burger': 'L16', 'michelin': 'L17', 'google': 'L18', 'ship': 'L19', 'press': 'L20', 'apple85': 'L21',
       'apple11': 'L22', 'podcast': 'L23', 'ring': 'L24', 'oval': 'L25', 'doj': 'L26', 'tsmc': 'L27'}


def main(names):
    """make_plates.py [имена] — рисует плейты (разметка каждого — в plates/meta/<имя>.json), затем собирает plates.json.
    Параллельно: несколько процессов с разными именами, потом make_plates.py --merge."""
    md = os.path.join(HERE, 'meta'); os.makedirs(md, exist_ok=True)
    merge_only = names == ['--merge']
    if not merge_only:
        for n in names or list(LOCS):
            P = LOCS[n](); P.save(os.path.join(HERE, f'bg_{n}.png')); P.meta['file'] = f'bg_{n}.png'
            json.dump(P.meta, open(os.path.join(md, f'{n}.json'), 'w', encoding='utf-8'), ensure_ascii=False); print('ok', n, flush=True)
    meta = {}
    for n in list(LOCS):
        p = os.path.join(md, f'{n}.json')
        if os.path.exists(p): meta[n] = json.load(open(p, encoding='utf-8'))
    meta.update(REUSE); meta = {k: meta[k] for k in sorted(meta, key=lambda k: IDS.get(k, 'Z'))}
    jpath = os.path.join(HERE, 'plates.json')
    for k, v in IDS.items():
        if k in meta: meta[k]['id'] = v
    json.dump(meta, open(jpath, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main(sys.argv[1:])
