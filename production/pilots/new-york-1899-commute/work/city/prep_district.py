"""Данные детального квартала (сцена work/city/district.py) -> assets/data/district.npz + district.json
  python -I work/city/prep_district.py        (shapely, numpy; после prep_fabric.py)
Год и место — переменные NY_YEAR (1899), NY_DC='x,y' (центр, м от City Hall), NY_RD (радиус детальной зоны, м).

Что настоящее: суша и парки года, оси и ширины улиц (нынешняя сеть — NYC Street Centerline, assets/data/streets-district.geojson),
контуры и высоты домов, доживших до наших дней.
Что ИЛЛЮСТРАТИВНО: деление кварталов на участки, годы и высоты рядовых домов, разрезы нынешних суперкварталов
условными проездами (в 1899 году там была обычная мелкая сетка улиц).

Каждой стене дома ставится класс: 0 — глухая (к соседу), 1 — на улицу, 2 — во двор."""
import json, math, os, sys
import numpy as np
import shapely
from shapely.geometry import Polygon, Point, LineString, MultiPolygon, box
from shapely.strtree import STRtree
from shapely.ops import unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import P, true_year, AXR
import sites as SITES

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'assets', 'data')
YEAR = int(os.environ.get('NY_YEAR', '1899'))
CX, CY = [float(v) for v in os.environ.get('NY_DC', '40,-40').split(',')]
RD = float(os.environ.get('NY_RD', '620'))
SW = 3.4                                    # ширина тротуара, м
rng = np.random.default_rng(7)

city = json.load(open(os.path.join(D, 'city.json')))
land = json.load(open(os.path.join(D, 'land.json')))
fab = np.load(os.path.join(D, 'fabric.npz'))


def polys(g):
    if g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g]
    return [q for q in getattr(g, 'geoms', []) if q.geom_type == 'Polygon']


def ring(g, nd=2):
    g = shapely.geometry.polygon.orient(g, 1.0)
    return [[round(x, nd), round(y, nd)] for x, y in list(g.exterior.coords)[:-1]]


def tri(g):
    out = []
    for q in shapely.constrained_delaunay_triangles(g).geoms:
        c = list(q.exterior.coords)[:3]
        if (c[1][0] - c[0][0]) * (c[2][1] - c[0][1]) - (c[1][1] - c[0][1]) * (c[2][0] - c[0][0]) < 0:
            c = c[::-1]
        out.append(c)
    return out


# ---------------------------------------------------------------- суша года
layer = max((l for l in land['layers'] if l['y'] <= YEAR), key=lambda l: l['y'])
island = unary_union([Polygon(r).buffer(0) for r in layer['rings'] if len(r) >= 3])
piers = [Polygon(r).buffer(0) for r in land['piers']['rings'] if len(r) >= 3] if land['piers']['y'] <= YEAR else []
other = unary_union([Polygon(r).buffer(0) for r in land['other'] + land['islands'] if len(r) >= 3])

# ---------------------------------------------------------------- парки года
PARK_FROM = {'City Hall Park': 1650, 'Bowling Green': 1733}
parks, park_geo = [], []
for ft in json.load(open(os.path.join(D, 'parks-manhattan.geojson'), encoding='utf-8'))['features']:
    pr, g = ft['properties'], ft['geometry']
    if not g or not pr.get('acquisitiondate'):
        continue
    if PARK_FROM.get(pr['signname'], float(pr['acquisitiondate'][:4])) > YEAR:
        continue
    for poly in g['coordinates']:
        pg = Polygon([P(la, lo) for lo, la in poly[0]]).buffer(0)
        if pg.area < 400 or pg.geom_type != 'Polygon':
            continue
        d = math.hypot(pg.centroid.x - CX, pg.centroid.y - CY)
        if d > 6000:
            continue
        pg = pg.simplify(0.5)
        if d < RD + 500:
            park_geo.append(pg)
        parks.append({'name': pr['signname'], 'near': bool(d < RD + 300), 'r': ring(pg), 't': np.round(np.array(tri(pg)), 2).tolist(),
                      '_g': pg if d < RD + 300 else None})
park_u = unary_union(park_geo) if park_geo else Polygon()

# ---------------------------------------------------------------- улицы и кварталы
streets, road = [], []
bridge_pts = []
for ft in json.load(open(os.path.join(D, 'streets-district.geojson'), encoding='utf-8'))['features']:
    pr, g = ft['properties'], ft['geometry']
    if not g:
        continue
    for ln in (g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]):
        pts = [P(la, lo) for lo, la in ln]
        if pr['full_street_name'] == 'BROOKLYN BRG' and pr['rw_type'] == '3':
            bridge_pts.extend(pts)
        if pr['rw_type'] != '1' or pr['boroughcode'] != '1' or pr['full_street_name'] in SITES.NOT_1899:
            continue
        if SITES.drop_street(pr['full_street_name'], pts):
            continue
        L = LineString(pts)
        w = float(pr.get('streetwidth') or 30) * 0.3048
        w = min(max(w, 5.0), 20.0)
        if L.distance(Point(CX, CY)) > RD + 450:
            continue
        streets.append({'name': pr['full_street_name'], 'w': round(w, 1), 'p': [[round(x, 2), round(y, 2)] for x, y in pts]})
        road.append(L.buffer(w / 2, cap_style=2, join_style=2))
        road.append(Point(pts[0]).buffer(w / 2))
        road.append(Point(pts[-1]).buffer(w / 2))
for nm, w, pts in SITES.EXTRA_STREETS:
    streets.append({'name': nm, 'w': w, 'p': [list(q) for q in pts]})
    road.append(LineString(pts).buffer(w / 2, cap_style=2, join_style=1))
road = unary_union(road)
site_u = unary_union([Polygon(s['r']) for s in SITES.SITES.values() if s.get('clear', True)])
site_real = unary_union([Polygon(s['r']) for s in SITES.SITES.values() if s.get('clear', True) and not s.get('real')])
area = Point(CX, CY).buffer(RD + 380).intersection(island)
raw = polys(area.difference(road))


def split(g, depth=0):
    """Нынешний суперквартал режем условными проездами до размера квартала 1899 года."""
    r = g.minimum_rotated_rectangle
    if r.geom_type != 'Polygon' or depth > 4:
        return [g]
    c = list(r.exterior.coords)
    e0 = (c[1][0] - c[0][0], c[1][1] - c[0][1]); e1 = (c[3][0] - c[0][0], c[3][1] - c[0][1])
    l0, l1 = math.hypot(*e0), math.hypot(*e1)
    (lo, eo), (sh, es) = ((l0, e0), (l1, e1)) if l0 >= l1 else ((l1, e1), (l0, e0))
    cx, cy = r.centroid.x, r.centroid.y
    if sh > 98:
        d = (eo[0] / lo, eo[1] / lo)             # разрез вдоль длинной стороны
    elif lo > 250:
        d = (es[0] / sh, es[1] / sh)             # разрез поперёк
    else:
        return [g]
    cut = LineString([(cx - d[0] * 900, cy - d[1] * 900), (cx + d[0] * 900, cy + d[1] * 900)]).buffer(5.5, cap_style=2)
    alleys.append(cut.intersection(g))
    out = []
    for q in polys(g.difference(cut)):
        if q.area > 150:
            out.extend(split(q, depth + 1))
    return out


alleys, blocks = [], []
for g in raw:
    if g.area < 120 or math.hypot(g.centroid.x - CX, g.centroid.y - CY) > RD:
        continue
    g = g.difference(park_u.buffer(1.0))
    for q in polys(g):
        if q.area < 120:
            continue
        for b in split(q.buffer(0)):
            b = b.buffer(-1.5).buffer(1.5)       # срезать иглы
            for bb in polys(b):
                if bb.area > 260 and not bb.buffer(-4.5).is_empty:       # узкие островки нынешних развязок — это мостовая
                    blocks.append(bb.simplify(0.25))
print('blocks', len(blocks), 'alleys', len(alleys), 'streets', len(streets))
zone = unary_union(blocks).buffer(6.0)

# ---------------------------------------------------------------- дома года по всему острову
sel = []                                    # (ring, h, year, kind, rnd)
for b in city['buildings']:
    r = b['r']
    if len(r) < 3:
        continue
    cx = sum(q[0] for q in r) / len(r); cy = sum(q[1] for q in r) / len(r)
    y, h = b['y'] or 0, b['h']
    y = true_year(y or 1960, h, cx, cy)
    ar = abs(sum(r[i][0] * r[(i + 1) % len(r)][1] - r[(i + 1) % len(r)][0] * r[i][1] for i in range(len(r)))) / 2
    if y == 1900 and (h > 32.0 or ar > 2200.0):   # «1900» в PLUTO — часто «год неизвестен»: высотки и корпуса с таким годом не ставим
        continue
    if y > YEAR + (1 if y == 1900 else 0):
        continue
    if (h > 38.0 and not SITES.tall_ok(cx, cy)) or (h > 30.0 and ar > 3000.0):   # высотка «до 1899» вне делового центра или корпус-пластина: в данных год участка, а не дома
        h = 18.0 + 8.0 * float(rng.random())
    for la, lo, h2, _ in SITES.H_THEN:
        px, py = P(la, lo)
        if abs(cx - px) < 30 and abs(cy - py) < 30:
            h = min(h, h2)
    sel.append((r, h, y, 1, float(rng.random())))
n_real = len(sel)
R, M = fab['rects'], fab['meta']
live = (M[:, 0] <= YEAR) & (M[:, 1] > YEAR)
for r4, m in zip(R[live].tolist(), M[live].tolist()):
    sel.append((r4, m[2], m[0], 0, m[3]))
cen = np.array([[sum(q[0] for q in s[0]) / len(s[0]), sum(q[1] for q in s[0]) / len(s[0])] for s in sel])
inz = shapely.contains(zone, shapely.points(cen))
print('houses in year', len(sel), 'real', n_real, '| inside detailed zone', int(inz.sum()))

# общественные здания в парках (City Hall, суд) — отдельными подробными моделями
civic = []
inpark = shapely.contains(park_u, shapely.points(cen[:n_real])) & (np.hypot(cen[:n_real, 0] - CX, cen[:n_real, 1] - CY) < RD)
for k in np.nonzero(inpark)[0]:
    g = Polygon(sel[k][0]).buffer(0)
    if g.geom_type == 'Polygon' and g.area > 300:
        civic.append({'r': ring(g.simplify(0.5)), 'h': sel[k][1], 'y': sel[k][2]})
        inz[k] = True
print('civic', [(round(Polygon(c['r']).centroid.x), round(Polygon(c['r']).centroid.y), c['h']) for c in civic])
# настоящие дома внутри зоны
real = []
for k in np.nonzero(inz[:n_real] & ~inpark)[0]:
    r, h, y, kind, rnd = sel[k]
    g = Polygon(r).buffer(0)
    if g.geom_type == 'MultiPolygon':
        g = max(g.geoms, key=lambda q: q.area)
    if g.is_empty or g.area < 12 or g.intersects(site_real):
        continue
    real.append((g.simplify(0.35), h, y, rnd))
real_tree = STRtree([q[0] for q in real]) if real else None


# ---------------------------------------------------------------- участки
def era_year():
    q = rng.random()
    if q < 0.12:
        return rng.uniform(1812, 1840)
    if q < 0.42:
        return rng.uniform(1840, 1865)
    if q < 0.75:
        return rng.uniform(1865, 1885)
    return rng.uniform(1885, 1899)


def era_h(y, wide, corner):
    if y < 1840:
        h = rng.uniform(8.5, 12.5)
    elif y < 1865:
        h = rng.uniform(12.5, 18.0)
    elif y < 1885:
        h = rng.uniform(16.0, 23.0)
    else:
        h = rng.uniform(18.0, 26.0)
    if y >= 1840 and (wide or corner) and rng.random() < 0.5:
        h += rng.uniform(3.0, 8.0)
    if y >= 1880 and wide and rng.random() < 0.25:
        h += rng.uniform(6.0, 12.0)
    return float(h)


houses, hpoly, hblock = [], [], []
for bi, B in enumerate(blocks):
    line = B.buffer(-SW, join_style=2)       # красная линия
    for bl in polys(line):
        if bl.area < 60:
            continue
        idx = real_tree.query(bl, predicate='intersects') if real_tree is not None else []
        taken = unary_union([real[i][0] for i in idx]).buffer(0.25) if len(idx) else Polygon()
        for i in idx:
            g = real[i][0].intersection(bl.buffer(0.5))
            if g.geom_type == 'MultiPolygon':
                g = max(g.geoms, key=lambda q: q.area)
            if g.geom_type == 'Polygon' and g.area > 12:
                houses.append({'r': ring(g), 'h': round(real[i][1], 2), 'y': round(real[i][2]), 'k': 1, 'rnd': round(real[i][3], 4)})
                hpoly.append(g); hblock.append(bl)
        free = bl.difference(taken).difference(site_u)
        rr = bl.minimum_rotated_rectangle
        if rr.geom_type != 'Polygon':
            continue
        c = list(rr.exterior.coords)[:4]
        e0 = (c[1][0] - c[0][0], c[1][1] - c[0][1]); e1 = (c[3][0] - c[0][0], c[3][1] - c[0][1])
        l0, l1 = math.hypot(*e0), math.hypot(*e1)
        if l0 < 3 or l1 < 3:
            continue
        if l0 >= l1:
            o, u, v, a, bb = c[0], (e0[0] / l0, e0[1] / l0), (e1[0] / l1, e1[1] / l1), l0, l1
        else:
            o, u, v, a, bb = c[0], (e1[0] / l1, e1[1] / l1), (e0[0] / l0, e0[1] / l0), l1, l0
        rows = [(0.0, bb)] if bb < 31 else [(0.0, min(bb / 2, 31.0)), (bb - min(bb / 2, 31.0), bb)]
        for ri, (v0, v1) in enumerate(rows):
            t = 0.0
            while t < a - 2.5:
                wide = rng.random() < 0.2
                w = rng.uniform(11.0, 16.5) if wide else rng.uniform(5.6, 9.6)
                if a - (t + w) < 4.5:
                    w = a - t
                gap = rng.uniform(0.0, 6.0) if len(rows) == 2 else 0.0
                va, vb = (v0, v1 - gap) if ri == 0 else (v0 + gap, v1)
                pts = [(o[0] + u[0] * (t + du) + v[0] * dv, o[1] + u[1] * (t + du) + v[1] * dv)
                       for du, dv in ((0, va), (w, va), (w, vb), (0, vb))]
                corner = t < 0.1 or t + w > a - 0.1
                t += w
                g = Polygon(pts).intersection(free)
                if g.is_empty:
                    continue
                g = max(polys(g), key=lambda q: q.area, default=None)
                if g is None or g.area < 34 or g.area < 0.3 * w * (vb - va):
                    continue
                g = g.buffer(-0.4).buffer(0.4, join_style=2).simplify(0.3)
                if g.geom_type != 'Polygon' or g.area < 34:
                    continue
                y = era_year()
                houses.append({'r': ring(g), 'h': round(era_h(y, wide, corner), 2), 'y': round(y), 'k': 0,
                               'rnd': round(float(rng.random()), 4)})
                hpoly.append(g); hblock.append(bl)
print('detailed houses', len(houses), 'real', sum(h['k'] for h in houses))

# ---------------------------------------------------------------- классы стен
tree = STRtree(hpoly)
ncl = np.zeros(3, dtype=int)
for i, (hs, pg, bl) in enumerate(zip(houses, hpoly, hblock)):
    r = hs['r']; n = len(r); cls = []
    ext = bl.exterior
    for j in range(n):
        (x0, y0), (x1, y1) = r[j], r[(j + 1) % n]
        L = math.hypot(x1 - x0, y1 - y0)
        if L < 0.05:
            cls.append(0); continue
        nx, ny = (y1 - y0) / L, -(x1 - x0) / L
        hit = 0
        for f in (0.2, 0.5, 0.8):
            pt = Point(x0 + (x1 - x0) * f + nx * 0.9, y0 + (y1 - y0) * f + ny * 0.9)
            if any(q != i for q in tree.query(pt, predicate='intersects')):
                hit += 1
        if hit >= 2 or L < 2.4:
            c = 0
        else:
            mid = Point((x0 + x1) / 2, (y0 + y1) / 2)
            c = 1 if ext.distance(mid) < 1.3 else 2
        cls.append(c); ncl[c] += 1
    hs['e'] = cls
    best = -1
    for j in range(n):
        if cls[j] == 1:
            Lj = math.hypot(r[(j + 1) % n][0] - r[j][0], r[(j + 1) % n][1] - r[j][1])
            if best < 0 or Lj > bl_:
                best, bl_ = j, Lj
    hs['fe'] = best

# ---------------------------------------------------------------- дальний город: призмы вне детальной зоны
fp, fs, fh, fr_, fy = [], [0], [], [], []
for k in np.nonzero(~inz)[0]:
    r, h, y, kind, rnd = sel[k]
    if len(r) < 3:
        continue
    a = sum(r[i][0] * r[(i + 1) % len(r)][1] - r[(i + 1) % len(r)][0] * r[i][1] for i in range(len(r)))
    r = r if a > 0 else r[::-1]
    fp.extend(r); fs.append(len(fp)); fh.append(h); fr_.append(rnd); fy.append(y)

# ---------------------------------------------------------------- Бруклин: условная рядовая застройка у моста (ИЛЛЮСТРАТИВНО)
bo = np.array(SITES.br(SITES.BR_T_ANCH2 + 150.0)); bd = np.array(SITES.BR_D); bn = np.array(SITES.BR_N)
n_bk = 0
for ia in range(-14, 15):
    for ib in range(-24, 25):
        c0 = bo + bd * (ia * 78.0) + bn * (ib * 200.0)
        if np.hypot(*(c0 - bo)) > 2300.0:
            continue
        for row in (0, 1):
            t = 0.0
            while t < 182.0 - 5.0:
                w = float(rng.uniform(5.5, 9.0)) if rng.random() > 0.12 else float(rng.uniform(11.0, 22.0))
                w = min(w, 182.0 - t)
                d0 = 0.0 if row == 0 else 31.0
                d1 = float(rng.uniform(16.0, 29.0)) if row == 0 else 60.0
                if row == 1:
                    d0 = 60.0 - float(rng.uniform(16.0, 29.0))
                q = [c0 + bn * (t + a) + bd * b for a, b in ((0, d0), (w, d0), (w, d1), (0, d1))]
                t += w
                cx_, cy_ = np.mean(q, axis=0)
                if abs((np.array((cx_, cy_)) - bo) @ bn) < 34.0 or not shapely.contains_xy(other, cx_, cy_) or rng.random() < 0.06:
                    continue
                q = [tuple(map(float, p)) for p in q]
                a2 = sum(q[i][0] * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * q[i][1] for i in range(4))
                fp.extend(q if a2 > 0 else q[::-1]); fs.append(len(fp))
                fh.append(float(rng.uniform(9.0, 17.0)) + (float(rng.uniform(4.0, 14.0)) if w > 11 else 0.0))
                fr_.append(float(rng.random())); fy.append(1875.0); n_bk += 1
print('brooklyn prisms', n_bk)

# ---------------------------------------------------------------- парки: дорожки, газоны, деревья
PA = np.array((0.787, 0.617))                      # ось City Hall Park от южной вершины на северо-восток (как в landmarks.post_office)
park_extra = {'trees': [], 'lawns': [], 'fountain': None}
paths_g, lawn_g = [], []
civ_g = [Polygon(c['r']) for c in civic]
for pk, pg in zip([p for p in parks if p.get('_g') is not None], [p['_g'] for p in parks if p.get('_g') is not None]):
    if pk['name'] == 'City Hall Park':
        xy = np.array(pg.exterior.coords)
        tip = xy[np.argmin(xy @ PA)]
        pp = np.array((-PA[1], PA[0]))
        south = Polygon([tip + PA * 112 - pp * 900, tip + PA * 112 + pp * 900, tip - PA * 200 + pp * 900, tip - PA * 200 - pp * 900])
        ch = min(civ_g, key=lambda g: g.centroid.y)
        cc = np.array(ch.centroid.coords[0])
        fd = (tip + PA * 112) - cc
        F = cc + fd / np.hypot(*fd) * 62.0
        park_extra['fountain'] = [round(float(F[0]), 2), round(float(F[1]), 2)]
        pth = [pg.difference(pg.buffer(-4.5)), pg.intersection(south), Point(F).buffer(15.0)]
        pth += [g.buffer(15.0 if g is ch else 8.0, join_style=2) for g in civ_g]
        for k in range(8):
            a = k * math.pi / 4 + 0.2
            pth.append(LineString([F, F + 420.0 * np.array((math.cos(a), math.sin(a)))]).buffer(2.4))
        mid = np.mean([np.array(g.centroid.coords[0]) for g in civ_g], axis=0)
        pth.append(LineString([mid - pp * 400, mid + pp * 400]).buffer(3.0))
        pth = unary_union(pth).intersection(pg)
        lawn = pg.difference(pth)
    else:
        pth = pg.difference(pg.buffer(-3.0))
        lawn = pg.buffer(-3.0)
    paths_g.append(pth.difference(unary_union(civ_g)))
    for lw in polys(lawn):
        if lw.area < 30:
            continue
        lawn_g.append(lw)
        park_extra['lawns'].append(ring(lw.simplify(0.4)))
        inner = lw.buffer(-2.2)
        if inner.is_empty:
            continue
        x0, y0, x1, y1 = inner.bounds
        got = []
        for _ in range(int(lw.area / 9)):
            x, y = float(rng.uniform(x0, x1)), float(rng.uniform(y0, y1))
            if shapely.contains_xy(inner, x, y) and all((x - a) ** 2 + (y - b) ** 2 > 46.0 for a, b, _ in got):
                got.append((x, y, float(rng.uniform(0.75, 1.3))))
        park_extra['trees'] += [[round(a, 2), round(b, 2), round(c, 2)] for a, b, c in got]
for p in parks:
    p.pop('_g', None)
print('park trees', len(park_extra['trees']), 'lawns', len(park_extra['lawns']), 'fountain', park_extra['fountain'])

T = lambda gs: np.array([t for g in gs for q in polys(g) for t in tri(q)], dtype=np.float32).reshape(-1, 3, 2)
np.savez_compressed(os.path.join(D, 'district.npz'), far_pts=np.array(fp, dtype=np.float32), far_start=np.array(fs, dtype=np.int32),
                    far_h=np.array(fh, dtype=np.float32), far_rnd=np.array(fr_, dtype=np.float32),
                    far_y=np.array(fy, dtype=np.float32), land=T([island]), piers=T(piers), other=T([other]),
                    walk=T(blocks), yard=T([b.buffer(-SW - 0.3, join_style=2) for b in blocks]), paths=T(paths_g), lawn=T(lawn_g))
bp = np.array(bridge_pts)
json.dump({'year': YEAR, 'center': [CX, CY], 'rd': RD, 'houses': houses, 'blocks': [ring(b) for b in blocks], 'parks': parks,
           'streets': streets, 'civic': civic, 'park': park_extra, 'sites': {k: [[round(x, 2), round(y, 2)] for x, y in v['r']] for k, v in SITES.SITES.items()}, 'bridge': np.round(bp, 1).tolist()},
          open(os.path.join(D, 'district.json'), 'w'))
print('far prisms', len(fh), '| parks', len(parks), 'near', sum(p['near'] for p in parks),
      '| walls: blank', ncl[0], 'street', ncl[1], 'yard', ncl[2])
