"""Суша Манхэттена по эпохам для макета с высоты -> assets/data/land.json
  python work/city/prep_land.py      (нужен shapely)
Берег по эпохам — ИЛЛЮСТРАТИВНЫЙ: современный контур без причалов, сжатый внутрь на расстояние, которое
убывает к 1900 году (в нижней части острова насыпали больше всего). Не оцифровка карты Viele; для точного
берега её надо обвести отдельно (assets/maps/era-1865-viele-water-courses.jpg).
Слои вложены: 1609 ⊂ 1700 ⊂ 1800 ⊂ 1850 ⊂ 1900 ⊂ 1975 (Battery Park City); причалы — отдельный слой."""
import json, math, os
from shapely.geometry import Polygon, MultiPolygon, shape, box
from shapely.ops import unary_union
from shapely import affinity

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'assets', 'data')
LAT0, LON0 = 40.7128, -74.0060
KX, KY = 111320.0 * math.cos(math.radians(LAT0)), 110574.0
P = lambda lat, lon: ((lon - LON0) * KX, (lat - LAT0) * KY)
AXDEG = 29.0
BAT = P(40.7003, -74.0162)

bb = json.load(open(os.path.join(D, 'borough-boundaries.geojson'), encoding='utf-8'))
man, other = [], []
for f in bb['features']:
    g = f['geometry']
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for poly in polys:
        ring = [((a - LON0) * KX, (b - LAT0) * KY) for a, b in poly[0]]
        pg = Polygon(ring).buffer(0)
        (man if f['properties']['boroname'] == 'Manhattan' else other).append(pg)
M = unary_union(man)
parts = sorted(M.geoms, key=lambda g: -g.area) if isinstance(M, MultiPolygon) else [M]
main, islands = parts[0], parts[1:]            # остров и мелкие острова боро (Roosevelt, Randalls…)
M0 = main.buffer(-35).buffer(35)                      # без причалов

# полоса острова южнее Houston Street (3,6 км вдоль оси от Battery) — здесь насыпано больше всего
def zone(s0, s1):
    b = box(-6000, s0 * 1000.0, 6000, s1 * 1000.0)
    b = affinity.rotate(b, -AXDEG, origin=(0, 0))
    return affinity.translate(b, BAT[0], BAT[1])
SOUTH = zone(-3.0, 3.6)
MID = zone(3.6, 6.0)
BPC = Polygon([P(40.7045, -74.0190), P(40.7185, -74.0200), P(40.7185, -74.0131), P(40.7128, -74.0139),
               P(40.7075, -74.0154), P(40.7045, -74.0163)])   # Battery Park City, насыпь 1970-х (приблизительно)

def era(d_south, d_mid, d_north):
    a = M0.buffer(-d_south).intersection(SOUTH)
    b = M0.buffer(-d_mid).intersection(MID)
    c = M0.buffer(-d_north).difference(SOUTH).difference(MID)
    return unary_union([a, b, c]).buffer(8).buffer(-8).difference(BPC)

LAYERS = [(1609, era(210, 90, 35)), (1700, era(160, 80, 30)), (1800, era(100, 60, 22)), (1850, era(45, 30, 12)),
          (1900, M0.difference(BPC)), (1975, M0)]
PIERS = main.difference(M0.buffer(3))       # нынешние причалы; в макете показываем с 1880 года (условно)

def rings(g, tol):
    g = g.simplify(tol)
    gs = g.geoms if hasattr(g, 'geoms') else [g]
    return [[(round(x, 1), round(y, 1)) for x, y in p.exterior.coords[:-1]] for p in gs if p.area > 400]

CP = Polygon([P(40.7644, -73.9730), P(40.7681, -73.9819), P(40.8006, -73.9580), P(40.7968, -73.9493)])
out = dict(
    layers=[dict(y=y, rings=rings(g, 6.0)) for y, g in LAYERS],
    islands=rings(unary_union(islands), 8.0) if islands else [],
    other=rings(unary_union(other), 30.0),
    piers=dict(y=1880, rings=rings(PIERS, 4.0)),
    parks=[dict(name='Central Park', y=1858, rings=rings(CP, 1.0))],
)
json.dump(out, open(os.path.join(D, 'land.json'), 'w'), separators=(',', ':'))
for y, g in LAYERS:
    print(y, 'area km2', round(g.area / 1e6, 2), 'parts', len(rings(g, 6.0)))
