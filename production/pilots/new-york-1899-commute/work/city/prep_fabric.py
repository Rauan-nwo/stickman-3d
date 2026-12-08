"""Рядовая застройка кварталов до нынешних зданий -> assets/data/fabric.npz
  python work/city/prep_fabric.py      (нужны shapely, numpy; после prep_buildings.py, prep_land.py, prep_marks.py)
ИЛЛЮСТРАТИВНО. Каждый квартал (выпуклая оболочка нынешних зданий налогового квартала) делится на участки
шириной 5,5–9,5 м; на участке стоит дом типичной для эпохи высоты:
  появляется — когда до места дошла сплошная застройка (common.settled) и появилась суша;
  один раз перестраивается выше через 45–90 лет;
  исчезает — в год постройки нынешнего здания, которое его накрыло (или ближайшего, если место теперь пустое).
Где нынешний дом старше прихода застройки — участок пуст: там стоит настоящий дом из данных."""
import json, math, os, random, sys
import numpy as np
import shapely
from shapely.geometry import Polygon, Point
from shapely.strtree import STRtree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import settled, era_height, true_year, SITES, site_rect

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'assets', 'data')
random.seed(11)
city = json.load(open(os.path.join(D, 'city.json')))
land = json.load(open(os.path.join(D, 'land.json')))
LY = json.load(open(os.path.join(D, 'marks.json')))['land_year']
B = city['buildings']
bpoly, byear = [], []
for b, ly in zip(B, LY):
    if len(b['r']) < 3:
        continue
    pg = Polygon(b['r']).buffer(0)
    if pg.is_empty:
        continue
    c_ = pg.centroid
    yr = true_year(b['y'] or 1900, b['h'], c_.x, c_.y)
    bpoly.append(pg); byear.append(max(yr, ly))
byear = np.array(byear, dtype=np.float64)
tree = STRtree(bpoly)
layers = [(l['y'], shapely.union_all([Polygon(r) for r in l['rings']])) for l in land['layers']]
for _, g in layers:
    shapely.prepare(g)
parks = [Polygon(r) for pk in land['parks'] for r in pk['rings']]

rects, meta, rows = [], [], []      # прямоугольник участка (4 точки); rows — какая длинная сторона смотрит на улицу
for blk in city['blocks']:
    if len(blk['hull']) < 3:
        continue
    hull = Polygon(blk['hull']).buffer(0)
    if hull.area < 300 or any(pk.intersects(hull) for pk in parks):
        continue
    rr = hull.minimum_rotated_rectangle
    c = list(rr.exterior.coords)[:4]
    e0 = (c[1][0] - c[0][0], c[1][1] - c[0][1]); e1 = (c[3][0] - c[0][0], c[3][1] - c[0][1])
    l0, l1 = math.hypot(*e0), math.hypot(*e1)
    if l0 < 1 or l1 < 1:
        continue
    if l0 >= l1:                # u — вдоль длинной стороны
        o, u, v, a, bb = c[0], (e0[0] / l0, e0[1] / l0), (e1[0] / l1, e1[1] / l1), l0, l1
    else:
        o, u, v, a, bb = c[0], (e1[0] / l1, e1[1] / l1), (e0[0] / l0, e0[1] / l0), l1, l0
    nr = max(1, round(bb / 31.0))
    pitch = bb / nr
    inner = hull.buffer(-0.5)
    shapely.prepare(inner)
    for i in range(nr):
        depth = min(random.uniform(15.0, 19.0), pitch * 0.66)
        v0 = i * pitch + 1.0 if i % 2 == 0 else (i + 1) * pitch - 1.0 - depth
        t = 1.0
        while t < a - 4.0:
            w = random.uniform(5.5, 9.5)
            dd = depth * random.uniform(0.85, 1.0)
            vv = v0 if i % 2 == 0 else v0 + depth - dd
            pts = [(o[0] + u[0] * (t + du) + v[0] * (vv + dv), o[1] + u[1] * (t + du) + v[1] * (vv + dv))
                   for du, dv in ((0, 0), (w, 0), (w, dd), (0, dd))]
            cx, cy = sum(p[0] for p in pts) / 4, sum(p[1] for p in pts) / 4
            if inner.contains(Point(cx, cy)):
                rects.append(pts)
                rows.append(i % 2)          # 0 — фасад по ребру 0-1, 1 — по ребру 2-3
            t += w
print('lots', len(rects))

R = np.array(rects, dtype=np.float64)                         # (N,4,2)
polys = shapely.polygons(R)
cen = R.mean(axis=1)
# год суши под участком
ly_ = np.full(len(R), 1880.0)
pts_ = shapely.points(cen)
for y, g in reversed(layers):
    ly_[shapely.contains(g, pts_)] = y
# накрывшее участок нынешнее здание: самое раннее из тех, что закрывают >15 % участка
qi, bi = tree.query(polys, predicate='intersects')
ov = shapely.area(shapely.intersection(polys[qi], np.array(bpoly, dtype=object)[bi])) / shapely.area(polys[qi])
end = np.full(len(R), np.inf)
ok = ov > 0.15
np.minimum.at(end, qi[ok], byear[bi[ok]])
# пустое сейчас место: год ближайшего нынешнего здания (не дальше 60 м), иначе участка нет
free = ~np.isfinite(end)
ni = tree.nearest(pts_[free])
dist = shapely.distance(pts_[free], np.array(bpoly, dtype=object)[ni])
e2 = byear[ni]                                               # в суперкварталах — год ближайшего нынешнего дома
end[free] = e2

# площадки снесённых вех: дома стоят только до начала стройки вехи
for name_, la_, lo_, w_, d_, y0_, y1_ in SITES:
    sp_ = Polygon(site_rect(la_, lo_, w_ + 6, d_ + 6))
    hit_ = shapely.intersects(polys, sp_)
    end[hit_] = np.minimum(end[hit_], y0_ - 2.0)
    print('site', name_, 'lots cleared', int(hit_.sum()))

# парки (NYC Parks Properties): с года передачи участка городу домов на нём нет
PARK_FROM = {'City Hall Park': 1650, 'Bowling Green': 1733}       # общинная земля и первый парк — застроены не были
pf = os.path.join(D, 'parks-manhattan.geojson')
if os.path.exists(pf):
    from common import P
    npk = 0
    for ft in json.load(open(pf, encoding='utf-8'))['features']:
        pr, g = ft['properties'], ft['geometry']
        if not g or not pr.get('acquisitiondate'):
            continue
        ya = PARK_FROM.get(pr['signname'], float(pr['acquisitiondate'][:4]))
        for poly in g['coordinates']:
            pg = Polygon([P(la, lo) for lo, la in poly[0]]).buffer(0)
            if pg.area < 400:
                continue
            hit_ = shapely.intersects(polys, pg.buffer(-2.0))
            end[hit_] = np.minimum(end[hit_], ya)
            npk += int(hit_.sum())
    print('park lots', npk)

out_r, out_m = [], []
n1 = n2 = 0
for k in range(len(R)):
    random.seed(1000003 + k)                                   # свой счётчик на участок: правка одного не сдвигает остальные
    ys = max(settled(cen[k, 0], cen[k, 1]) + random.uniform(0.0, 14.0), ly_[k] + random.uniform(2.0, 15.0))
    e = end[k]
    if e < ys + 5.0:                                           # нынешний дом старше прихода застройки — он и стоит
        continue
    h1 = era_height(ys)
    y2 = ys + random.uniform(45.0, 90.0)
    rnd = random.random()
    if y2 < e - 6.0 and y2 < 1935.0:
        out_r.append(R[k]); out_m.append((ys, y2, h1, rnd, rows[k])); n1 += 1
        out_r.append(R[k]); out_m.append((y2, e, max(h1 + 3.0, era_height(y2)), random.random(), rows[k])); n2 += 1
    else:
        out_r.append(R[k]); out_m.append((ys, e, h1, rnd, rows[k])); n1 += 1
M = np.array(out_m, dtype=np.float32)
np.savez_compressed(os.path.join(D, 'fabric.npz'), rects=np.array(out_r, dtype=np.float32), meta=M)
print('houses', len(M), 'first', n1, 'rebuilt', n2)
for y in (1660, 1776, 1836, 1865, 1899, 1931, 1973, 2026):
    print('  standing in', y, int(((M[:, 0] <= y) & (M[:, 1] > y)).sum()), '| real buildings', int((byear <= y).sum()))
