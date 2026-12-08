# -*- coding: utf-8 -*-
# compose25.py — кадрирование 2,5D-движений по QA D2 (п. 26–30): для каждого движения подбираются кадр (cx, cy, k), цель наезда и ход так, чтобы
# в НАЧАЛЕ и в КОНЦЕ движения главные предметы плейта (картина, лампа, кресло, фонарь, ТВ, часы…) и герои теста были либо целиком в кадре
# (≥ 97 %), либо уверенно за кадром (≤ 30 % видно) — не срезаны на 5–15 % и не «пополам»; край плейта не виден с запасом 24 px на тряску (D29);
# увеличение плейта ≤ 1.6 (D27); вертикали ровные (камера без наклона: кран — сдвиг объектива, облёт — поворот только по горизонту).
# Модель — карточки на глубинах (как rig25.js без поворота; поворот облёта ≈ сдвиг объектива, точка pivot на месте). Итог проверяет tools/probe25.mjs
# настоящим рендером (красное = край/дыра) — он может только уменьшить ход.
# Правило: герой — ≥ 97 % или ≤ 30 %; предмет — не 35–65 % («пополам») и не 80–96 % («срезан на 5–15 %»); у края плейта — не 30–50 %.
#   python -X utf8 production/L005/film/staging/plates/compose25.py   -> plates/25d/compose.json (make_25d.py берёт движения оттуда)
import json, os, itertools
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); META = json.load(open(os.path.join(HERE, 'plates.json'), encoding='utf-8'))
F, HC, M = 1900.0, 1.6, 24.0
fz = lambda y, vy: F * HC / max(1.0, y - vy)

def person(spot, vy, sit=None):   # рамка героя на плейте: рост ≈ 1.09·(y − vy) px; сидящий — по сиденью (fs) до макушки
    x, y = spot
    if sit: fs = sit; h = 600 * fs; return [x - .28 * h - 20, y - h - 20, x + .28 * h + 20, y + 120 * fs]
    h = 1.09 * (y - vy); return [x - .2 * h - 20, y - h - 20, x + .2 * h + 20, y + 30]   # запас: макушка, контактная тень под ступнями

# ключевые предметы: [имя, [x0, y0, x1, y1], глубина (м) или 'wall'] — у края кадра; столы и окна во весь кадр сюда не входят (их режет любой кадр)
_KC = {}
def K(name):
    if name not in _KC: _KC[name] = K0(name)
    return _KC[name]
def K0(name):
    m = META[name]; vy = m['vy']; S = m['spots']; T = m.get('seats', {})
    st = lambda k: ['герой ' + k, person(S[k], vy), fz(S[k][1], vy)]
    sd = lambda k, z: ['сидящий ' + k, person(T[k]['at'], vy, T[k]['fs']), z]
    return {
        'hunt_office': lambda: [['картина', [115, 190, 445, 412], 'wall'], ['растение', [0, 385, 250, 755], 'wall'], ['шкаф', [1505, 530, 1920, 755], 'wall'],
                        ['конь и графин', [1625, 400, 1880, 540], 'wall'], ['лампа лев.', [390, 0, 830, 85], 'wall'], ['лампа прав.', [1090, 0, 1530, 85], 'wall'],
                        st('frontL'), st('frontR'), sd('desk', 8.09)],
        'bache': lambda: [['часы', [75, 120, 200, 295], 8.3], ['телетайп', [0, 450, 300, 880], 8.2], ['график', [1610, 150, 1810, 440], 30.0],
                  st('aisle'), ['герой mid-220', person([740, 760], 500), fz(760, 500)], ['герой mid+220', person([1180, 760], 500), fz(760, 500)]],
        'comex_board': lambda: [['лампа', [790, 0, 1130, 285], 13.0], ['бра лев.', [130, 240, 190, 355], 'wall'], ['бра прав.', [1725, 240, 1785, 355], 'wall'],
                        ['картина', [1805, 215, 1920, 470], 'wall'], ['монитор', [0, 375, 235, 545], 12.4], ['кресло главы', [1525, 425, 1780, 600], 11.95],
                        sd('head', 11.7), sd('b2', 11.54), sd('b4', 11.54), st('frontL')],
        'boca': lambda: [['люстра лев.', [290, 0, 495, 240], 12.0], ['люстра ср.', [800, 0, 1120, 215], 12.0], ['люстра прав.', [1430, 0, 1630, 245], 12.0],
                 ['пальма лев.', [0, 300, 200, 675], 'wall'], ['пальма прав.', [1725, 295, 1920, 675], 'wall'], ['бра', [615, 300, 665, 405], 'wall'], ['бра2', [1255, 300, 1305, 405], 'wall'],
                 sd('b3', 8.71), sd('b4', 8.71), st('frontR')],
        'town80': lambda: [['фонарь', [458, 168, 566, 824], 12.4], ['ящик', [1360, 628, 1475, 800], 13.5], ['столб цирюльни', [1355, 400, 1405, 575], 'wall'],
                   ['дерево лев.', [38, 278, 432, 778], 13.8], ['дерево прав.', [1502, 252, 1920, 728], 13.8], ['вывеска', [655, 316, 1280, 424], 'wall'], ['шпиль', [1520, 0, 1580, 160], 300.0],
                   st('q1'), st('q3'), st('nearL')],
        'smelter': lambda: [['окно', [90, 70, 465, 495], 'wall'], ['лампа', [715, 0, 915, 145], 'wall'], ['инструменты', [500, 195, 945, 500], 'wall'], ['весы', [1015, 165, 1420, 400], 'wall'],
                    ['тигель', [1240, 440, 1470, 800], 10.13], ['формы', [1500, 640, 1920, 815], 'wall'], st('frontL'), st('frontR')],
        'living71': lambda: [['ТВ', [25, 340, 435, 700], 9.53], ['цветы', [85, 180, 230, 345], 9.53], ['картина', [235, 85, 450, 275], 'wall'], ['торшер', [1425, 140, 1640, 665], 'wall'],
                     ['часы', [1745, 70, 1870, 195], 'wall'], sd('chairL', 8.3), sd('chairC', 8.3)],
        'congress': lambda: [['часы', [890, 85, 1030, 225], 'wall'], ['бра лев.', [65, 115, 150, 270], 'wall'], ['бра прав.', [1770, 115, 1855, 270], 'wall'],
                     ['растение лев.', [0, 330, 180, 640], 15.2], ['растение прав.', [1750, 330, 1920, 640], 15.2], ['стол свидетеля', [570, 640, 1345, 860], 7.24],
                     st('dais'), ['конгрессмен', person([1150, 470], vy, .32), 13.9], ['свидетель', person(T['witness']['at'], vy, T['witness']['fs']), 7.41]],
    }[name]()

WALL = {'hunt_office': 9.78, 'bache': 50.7, 'comex_board': 15.05, 'boca': 14.8, 'town80': 15.6, 'smelter': 11.1, 'living71': 11.5, 'congress': 14.5}

def win(v, cam, z, piv):
    """прямоугольник плейта, видимый на глубине z: cam = (X, Y, Zf) м; piv = глубина точки, что стоит на месте (None — без поправки)"""
    X, Y, Zf = cam; k = v['k'] * z / (z - Zf)
    cx = v['cx'] + F * X / z - (F * X / piv if piv else 0); cy = v['cy'] - F * Y / z + (F * Y / piv if piv else 0)
    if piv is None and Zf:   # наезд по лучу на цель: цель (tx, ty) на месте
        pass
    return cx - 960 / k, cy - 540 / k, cx + 960 / k, cy + 540 / k, k

def frame_ok(name, v, cam, piv=None, push_tgt=None, extra=0):
    vy = META[name]['vy']; zw = WALL[name]; zb = fz(1080, vy); bad = []
    def W(z):
        if push_tgt is not None:   # наезд по лучу на цель: точки на луче цели неподвижны -> окно сжимается к цели
            X, Y, Zf = cam; k = v['k'] * z / (z - Zf); tx, ty = push_tgt; s0x = (tx - v['cx']) * v['k'] + 960; s0y = (ty - v['cy']) * v['k'] + 540
            cx = tx - (s0x - 960) / k; cy = ty - (s0y - 540) / k; return cx - 960 / k, cy - 540 / k, cx + 960 / k, cy + 540 / k, k
        return win(v, cam, z, piv)
    # край плейта (с запасом на тряску): стена по бокам/сверху, пол внизу
    for z, edges in ((zw, 'lrt'), (zb, 'lrb')):
        x0, y0, x1, y1, k = W(z); m = (M + extra) / k
        if ('l' in edges and x0 < m) or ('r' in edges and x1 > 1920 - m) or ('t' in edges and y0 < m) or ('b' in edges and y1 > 1080 - m): bad.append(f'край плейта (z {z:.1f})')
    for nm, b, z in K(name):
        z = zw if z == 'wall' else z; x0, y0, x1, y1, k = W(z)
        ix = max(0, min(b[2], x1) - max(b[0], x0)); iy = max(0, min(b[3], y1) - max(b[1], y0)); vis = ix * iy / ((b[2] - b[0]) * (b[3] - b[1]))
        hx, hy = ix / (b[2] - b[0]), iy / (b[3] - b[1])
        edge = b[0] <= 2 or b[2] >= 1918 or b[1] <= 2 or b[3] >= 1078   # предмет у края плейта (уже срезан рамкой исходного рисунка) — край кадра может резать его дальше
        hero = nm.startswith(('герой', 'сидящий', 'конгрессмен', 'свидетель'))
        if hero: cut = not (hx <= .02 or hy <= .02 or (hx >= .985 and (hy >= .985 or .4 <= hy <= .62)))   # герой — целиком (со ступнями и тенью), по пояс или совсем за кадром; ломтик лица у края — нет
        elif edge: cut = .3 < vis < .5                                 # предмет у края плейта — не «пополам»
        else:
            bx = [b[0] - 16, b[1] - 16, b[2] + 16, b[3] + 16]   # «целиком» — с полями 16 px (поворот облёта модель не видит)
            jx = max(0, min(bx[2], x1) - max(bx[0], x0)); jy = max(0, min(bx[3], y1) - max(bx[1], y0)); vis = jx * jy / ((bx[2] - bx[0]) * (bx[3] - bx[1]))
            cut = (.4 < vis < .6) or (.85 < vis < .985)              # не «пополам» и не срезан на 2–15 % (п. 26)
        if cut: bad.append(f'{nm} {vis:.0%}')
    return bad

def search(name, kind, base):
    vy = META[name]['vy']; best = None
    cxs = np.arange(base['cx'] - 160, base['cx'] + 161, 20); cys = np.arange(base['cy'] - 60, base['cy'] + 61, 20); ks = np.round(np.arange(1.06, 1.41, .03), 3)
    for k in ks:
        for cx, cy in itertools.product(cxs, cys):
            v = {'cx': float(cx), 'cy': float(cy), 'k': float(k)}
            for amt in np.linspace(1, .2, 9):
                ends = base['ends'](amt)
                if all(not frame_ok(name, v, c, base.get('piv'), extra=base.get('extra', 0)) for c in ends):
                    sc = amt - .8 * (k - 1.06) - .0004 * abs(cx - base['cx'])
                    if best is None or sc > best[0]: best = (sc, v, float(amt))
                    break
    return best

def push_search(name, base):
    vy = META[name]['vy']; best = None
    starts = [{'cx': float(cx), 'cy': float(cy), 'k': float(k)} for k in (1.05, 1.08, 1.11, 1.14, 1.18, 1.22) for cx in range(840, 1081, 20) for cy in range(500, 601, 20)]
    starts = [v for v in starts if not frame_ok(name, v, (0, 0, 0))]
    if not starts: return None, 'нет начального кадра'
    for v, tx, ty in itertools.product(starts[:80], range(base['tgt'][0] - 320, base['tgt'][0] + 321, 40), range(base['tgt'][1] - 120, base['tgt'][1] + 121, 40)):
        if True:
            d = np.array([(tx - 960) / F, -(ty - 540) / F, -1.0]); d /= np.linalg.norm(d)
            for dist in np.arange(base['dist'], .55, -.1):
                X, Y, Z = d * dist; cam = (X, Y, -Z)
                zmin = min(fz(1080, vy), min((WALL[name] if z == 'wall' else z) for _, _, z in K(name)))
                if v['k'] * zmin / (zmin + Z) > 1.6: continue   # D27 (грубо; точно — probe25)
                if not frame_ok(name, v, cam, push_tgt=(tx, ty)):
                    sc = dist - .002 * abs(tx - base['tgt'][0]) - 3 * (v['k'] - 1.05)
                    if best is None or sc > best[0]: best = (sc, (tx, ty), float(dist), v)
                    break
    return best, None

PL = {   # исходные цели и номиналы (как в make_25d.py)
    'hunt_office': dict(tgt=(925, 560), dist=2.6, side=.5, crane=.35, orbit=5, piv=(925, 600, 8.09)),
    'bache': dict(tgt=(960, 600), dist=3.0, side=.36, crane=.4, orbit=4, piv=(960, 700, fz(700, 500))),
    'comex_board': dict(tgt=(960, 560), dist=2.6, side=.5, crane=.35, orbit=5, piv=(960, 600, 11.54)),
    'boca': dict(tgt=(960, 600), dist=2.4, side=.5, crane=.35, orbit=5, piv=(960, 620, 8.71)),
    'town80': dict(tgt=(960, 600), dist=3.0, side=.8, crane=.5, orbit=4, piv=(960, 760, fz(765, 570))),
    'smelter': dict(tgt=(760, 560), dist=2.4, side=.45, crane=.35, orbit=5, piv=(900, 700, 9.0)),
    'living71': dict(tgt=(970, 520), dist=2.2, side=.45, crane=.35, orbit=5, piv=(970, 540, 8.3)),
    'congress': dict(tgt=(960, 600), dist=2.6, side=.45, crane=.35, orbit=4.1, piv=(960, 640, 7.41)),
}
import sys
out = {}
for name, p in (PL.items() if '--check' not in sys.argv else []):
    R = {}; zp = p['piv'][2]
    b, why = push_search(name, {'tgt': p['tgt'], 'dist': p['dist']})
    if b:
        (tx, ty), dist = b[1], b[2]; d = np.array([(tx - 960) / F, -(ty - 540) / F, -1.0]); d = d / np.linalg.norm(d) * dist
        bb = {'x': round(d[0], 4), 'y': round(d[1], 4), 'z': round(d[2], 4)}; v = {kk: (round(vv) if kk != 'k' else vv) for kk, vv in b[3].items()}
        R['pushIn'] = {'view': v, 'a': {}, 'b': bb, 'note': f'наезд на ({tx}, {ty}) на {dist:.1f} м'}
        R['pullOut'] = {'view': v, 'a': bb, 'b': {}, 'note': f'отъезд от ({tx}, {ty}) на {dist:.1f} м'}
    else: print(name, 'наезд: исходный кадр не годится', why)
    th = np.radians(p['orbit'])
    kinds = {
        'travel': dict(ends=lambda a, s=p['side']: [(-s * a, 0, 0), (s * a, 0, 0)], piv=None),
        'crane': dict(ends=lambda a, s=p['crane']: [(0, -s * a, 0), (0, s * a, 0)], piv=zp),
        'orbit': dict(extra=28, ends=lambda a, t=th: [(-zp * np.sin(t * a), 0, zp * (1 - np.cos(t * a))), (zp * np.sin(t * a), 0, zp * (1 - np.cos(t * a)))], piv=zp),
    }
    for kind, kd in kinds.items():
        base = {'cx': p['piv'][0], 'cy': 540, **kd}
        best = search(name, kind, base)
        if not best: print(name, kind, 'НЕТ кадра без нарушений D2'); continue
        _, v, amt = best; v = {'cx': round(v['cx']), 'cy': round(v['cy']), 'k': v['k']}
        if kind == 'travel':
            dx = round(p['side'] * amt, 3)
            R['travelR'] = {'view': v, 'a': {'x': -dx}, 'b': {'x': dx}, 'note': f'проезд вправо ±{dx} м'}
            R['travelL'] = {'view': v, 'a': {'x': dx}, 'b': {'x': -dx}, 'note': f'проезд влево ±{dx} м'}
        elif kind == 'crane':
            dy = round(p['crane'] * amt, 3); pv = [p['piv'][0], p['piv'][1], round(zp, 3)]
            R['craneDown'] = {'view': v, 'a': {'y': dy}, 'b': {'y': -dy}, 'pivot': pv, 'note': f'кран вниз ±{dy} м, точка {pv[:2]} на месте'}
            R['craneUp'] = {'view': v, 'a': {'y': -dy}, 'b': {'y': dy}, 'pivot': pv, 'note': f'кран вверх ±{dy} м'}
        else:
            deg = round(p['orbit'] * amt, 2); t = np.radians(deg); pv = [p['piv'][0], p['piv'][1], round(zp, 3)]
            e = {'x': round(zp * np.sin(t), 4), 'z': round(-zp * (1 - np.cos(t)), 4), 'yaw': -deg}; w = {'x': -e['x'], 'z': e['z'], 'yaw': deg}
            R['orbitR'] = {'view': v, 'a': w, 'b': e, 'pivot': pv, 'note': f'облёт вокруг {pv[:2]} (z {zp:.1f} м), ±{deg}°'}
            R['orbitL'] = {'view': v, 'a': e, 'b': w, 'pivot': pv, 'note': f'облёт в другую сторону, ±{deg}°'}
        print(f'{name:12} {kind:7} кадр {v}  ход {amt:.0%}')
    if 'pushIn' in R: print(f'{name:12} push    кадр {R["pushIn"]["view"]} цель {b[1]} {b[2]:.1f} м')
    out[name] = R
if '--check' not in sys.argv: json.dump(out, open(os.path.join(HERE, '25d', 'compose.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# --check: итоговые движения (25d/<плейт>.json, уже урезанные probe25 до безопасного хода) — снова по правилам D2 в начале и в конце
import sys
if '--check' in sys.argv:
    bad = 0
    for name in PL:
        J = json.load(open(os.path.join(HERE, '25d', name + '.json'), encoding='utf-8'))
        for mv, m in J['moves'].items():
            v = m['view']; piv = m.get('pivot')
            for e, P in (('начало', m['a']), ('конец', m['b'])):
                X, Y, Z = P.get('x', 0), P.get('y', 0), -P.get('z', 0)
                if mv in ('pushIn', 'pullOut'):
                    B = m['b'] if mv == 'pushIn' else m['a']; d = np.array([B.get('x', 0), B.get('y', 0), B.get('z', 0)])
                    # цель наезда — точка плейта на луче движения
                    tx, ty = 960 + F * d[0] / -d[2], 540 - F * d[1] / -d[2]
                    r = frame_ok(name, v, (X, Y, Z), push_tgt=(tx, ty))
                else: r = frame_ok(name, v, (X, Y, Z), piv[2] if piv else None)
                if r: bad += 1; print(f'{name:12} {mv:9} {e:6} {r}')
    print('D2: нарушений нет' if not bad else f'D2: нарушений {bad}')
