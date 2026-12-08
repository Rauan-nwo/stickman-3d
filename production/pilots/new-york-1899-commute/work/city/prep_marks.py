"""Вехи для макета города -> assets/data/marks.json, плюс год появления суши под каждым зданием.
  python work/city/prep_marks.py      (нужен shapely; после prep_buildings.py и prep_land.py)
Трассы эстакад и места вех — ИЛЛЮСТРАТИВНЫЕ: точки по перекрёсткам, сверены только тем, что линия
не идёт сквозь нынешние дома (доля точек линии внутри контуров зданий печатается)."""
import json, math, os
from shapely.geometry import Polygon, Point, LineString, box
from shapely.strtree import STRtree

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'assets', 'data')
LAT0, LON0 = 40.7128, -74.0060
KX, KY = 111320.0 * math.cos(math.radians(LAT0)), 110574.0
P = lambda lat, lon: ((lon - LON0) * KX, (lat - LAT0) * KY)

city = json.load(open(os.path.join(D, 'city.json')))
land = json.load(open(os.path.join(D, 'land.json')))
B = city['buildings']
polys = [Polygon(b['r']).buffer(0) if len(b['r']) >= 3 else Point(0, 0).buffer(0.1) for b in B]
tree = STRtree(polys)

# год появления суши под зданием
layers = [(l['y'], [Polygon(r) for r in l['rings']]) for l in land['layers']]
ly = []
for pg in polys:
    c = pg.representative_point()
    yy = 1880                      # вне слоёв суши = на причале
    for y, ps in layers:
        if any(p.contains(c) for p in ps):
            yy = y
            break
    ly.append(yy)
from collections import Counter
print('land year of buildings', sorted(Counter(ly).items()))

def hit(line, step=10.0):
    n = max(2, int(line.length / step)); bad = 0
    for i in range(n + 1):
        pt = line.interpolate(i / n, normalized=True)
        for j in tree.query(pt):
            if polys[j].contains(pt):
                bad += 1
                break
    return round(bad / (n + 1), 3)

# Трассы эстакад — по осевым линиям улиц (NYC Open Data, Centerline inkn-q76z -> assets/data/el-streets.geojson).
# Third Avenue El: Pearl St -> (New Bowery, ныне St James Pl) -> Bowery -> Third Ave до Harlem River.
# Ninth Avenue El: Greenwich St -> Ninth Ave -> Columbus Ave до 110-й (дальше линия уходила на Eighth Ave — не показано).
# Ветка City Hall: Chatham Square -> Park Row.
AXR = math.radians(29.0)
BAT = P(40.7003, -74.0162)
S_ = lambda x, y: (x - BAT[0]) * math.sin(AXR) + (y - BAT[1]) * math.cos(AXR)
st = {}
for f in json.load(open(os.path.join(D, 'el-streets.geojson'), encoding='utf-8'))['features']:
    if f['properties']['rw_type'] != '1':
        continue
    for line in f['geometry']['coordinates']:
        st.setdefault(f['properties']['full_street_name'], []).extend(((lo - LON0) * KX, (la - LAT0) * KY) for lo, la in line)

def along(name, s0=-1e9, s1=1e9, key=None):
    pts = [p for p in st[name] if s0 <= S_(*p) <= s1]
    pts.sort(key=key or (lambda p: S_(*p)))
    out = [pts[0]]
    for p in pts[1:]:
        if math.dist(p, out[-1]) > 15.0:
            out.append(p)
    return out

bow = along('BOWERY')
third = along('3 AVE')
pearl_all = along('PEARL ST', key=lambda p: p[0])
xmax = max(p[0] for p in pearl_all)
pearl = [p for p in pearl_all if S_(*p) < S_(*bow[0]) - 250]          # до Franklin Square
pearl.sort(key=lambda p: S_(*p))
green = along('GREENWICH ST')
col = along('COLUMBUS AVE')
ninth = [p for p in along('9 AVE') if S_(*green[-1]) + 30 < S_(*p) < S_(*col[0]) - 10]   # без 9 Ave в Inwood
prow = [p for p in st['PARK ROW']]
prow.sort(key=lambda p: -p[0])                                          # от Chatham Square на запад
prow = [p for p in prow if P(0, -74.0048)[0] < p[0] < bow[0][0] + 20 and p[1] > P(40.7120, 0)[1]]
_t = [prow[0]]
for p in prow[1:]:
    if math.dist(p, _t[-1]) > 70.0:
        _t.append(p)
prow = _t
routes = {
    'third_ave_el': dict(y0=1878, y1=1955, pts=pearl + bow + third),
    'city_hall_branch': dict(y0=1879, y1=1953, pts=[bow[0]] + prow),
    'ninth_ave_el': dict(y0=1868, y1=1940, pts=green + ninth + col),
}
els = {}
for k, e in routes.items():
    ln = LineString(e['pts']).simplify(12.0 if k == 'city_hall_branch' else 4.0)
    print(k, 'len km', round(ln.length / 1000, 2), 'points', len(ln.coords), 'inside buildings', hit(ln),
          'max step m', round(max(math.dist(a, b) for a, b in zip(ln.coords, ln.coords[1:]))))
    els[k] = dict(y0=e['y0'], y1=e['y1'], pts=[(round(x, 1), round(y, 1)) for x, y in ln.coords])

json.dump(dict(els=els, land_year=ly), open(os.path.join(D, 'marks.json'), 'w'), separators=(',', ':'))
