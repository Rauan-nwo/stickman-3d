"""Подготовка данных города для макета с высоты: контуры зданий Манхэттена -> компактный файл в метрах.
  python work/city/prep_buildings.py
Вход:  assets/data/manhattan-buildings.geojson (NYC Open Data, BUILDING), assets/data/pluto-manhattan.csv
Выход: assets/data/city.json  {origin, buildings:[{y,h,g,b,r:[[x,y],...]}], blocks:[{b,hull:[[x,y],...],ymin}]}
Оси: x — восток, y — север, метры от City Hall (40.7128, -74.0060). h — высота крыши, g — высота земли (м).
Год постройки: из контуров, при отсутствии — из PLUTO по участку."""
import csv, json, math, os, collections
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'assets', 'data')
LAT0, LON0 = 40.7128, -74.0060
KX, KY = 111320.0 * math.cos(math.radians(LAT0)), 110574.0
FT = 0.3048

def xy(lon, lat):
    return round((lon - LON0) * KX, 1), round((lat - LAT0) * KY, 1)

def hull(pts):
    pts = sorted(set(pts))
    if len(pts) < 3:
        return pts
    def half(seq):
        h = []
        for p in seq:
            while len(h) >= 2 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 0:
                h.pop()
            h.append(p)
        return h[:-1]
    return half(pts) + half(pts[::-1])

pluto = {}
with open(os.path.join(D, 'pluto-manhattan.csv'), encoding='utf-8', newline='') as f:
    for r in csv.DictReader(f):
        try:
            pluto[str(int(float(r['bbl'])))] = int(float(r['yearbuilt'] or 0))
        except ValueError:
            pass
F = json.load(open(os.path.join(D, 'manhattan-buildings.geojson'), encoding='utf-8'))['features']
out, byblock, nofix = [], collections.defaultdict(list), 0
for ft in F:
    p, g = ft['properties'], ft['geometry']
    if not g:
        continue
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    try:
        y = int(float(p.get('construction_year') or 0))
    except ValueError:
        y = 0
    bbl = str(p.get('base_bbl') or '')
    if not (1600 < y < 2030):
        y = pluto.get(bbl, 0)
    if not (1600 < y < 2030):
        y, nofix = 0, nofix + 1
    try:
        h = float(p.get('height_roof') or 0) * FT
        gr = float(p.get('ground_elevation') or 0) * FT
    except ValueError:
        h, gr = 0.0, 0.0
    if h < 2.0:
        h = 9.0
    for poly in polys:
        ring = [xy(a, b) for a, b in poly[0]]
        if len(ring) < 4:
            continue
        ring = ring[:-1]
        out.append(dict(y=y, h=round(h, 1), g=round(gr, 1), b=bbl[:6], r=ring))
        byblock[bbl[:6]].extend(ring)
blocks = []
ymin = collections.defaultdict(lambda: 9999)
for b in out:
    if b['y']:
        ymin[b['b']] = min(ymin[b['b']], b['y'])
for k, pts in byblock.items():
    if len(k) == 6:
        blocks.append(dict(b=k, hull=hull(pts), ymin=ymin[k] if ymin[k] < 9999 else 0))
json.dump(dict(origin=[LAT0, LON0], buildings=out, blocks=blocks), open(os.path.join(D, 'city.json'), 'w'), separators=(',', ':'))
ys = [b['y'] for b in out if b['y']]
xs = [p[0] for b in out for p in b['r']]; yy = [p[1] for b in out for p in b['r']]
print('buildings', len(out), 'blocks', len(blocks), 'no year', nofix)
print('extent x', min(xs), max(xs), 'y', min(yy), max(yy))
for a, b in ((1600, 1800), (1800, 1850), (1850, 1880), (1880, 1900), (1900, 1930), (1930, 1960), (1960, 2000), (2000, 2030)):
    print(f'  {a}-{b}:', sum(1 for v in ys if a <= v < b))
print('tallest', sorted((b['h'], b['y']) for b in out)[-5:])
print('size MB', round(os.path.getsize(os.path.join(D, 'city.json')) / 1e6, 1))
