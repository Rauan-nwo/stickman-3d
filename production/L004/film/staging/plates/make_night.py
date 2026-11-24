# make_night.py — ночной вариант плейта кабинета CEO Intel (ревью 1 L004, S5: за окном «ночного/вечернего» кабинета был ясный день).
# Кодом, без генерации: тот же рисунок, за стеклом — ночь. Окно (x 235–1560, y 0–582) кроме предметов комнаты перед стеклом
# (кресло, монитор, лампа, телефон, лист фикуса): небо — ночной градиент со звёздами, кампус и холмы — синие тени,
# в корпусах горят редкие окна, на парковке — фонари; комната — темнее, тёплые пятна бра и настольной лампы.
#   python production/L004/film/staging/plates/make_night.py   -> plates/bg_intel_ceo_night.png (тот же размер и разметка, что bg_intel_ceo.png)
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
src = Image.open(os.path.join(HERE, 'bg_intel_ceo.png')).convert('RGB')
Wd, Hd = src.size
A = np.asarray(src).astype(np.float32) / 255.0
rng = np.random.default_rng(7)

def poly_mask(polys, blur=0):
    m = Image.new('L', (Wd, Hd), 0); d = ImageDraw.Draw(m)
    for p in polys: d.polygon([tuple(q) for q in p], fill=255)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m).astype(np.float32) / 255.0

# стекло окна (три створки между рамами) и предметы комнаты перед ним
GLASS = [[(236, 0), (1560, 0), (1560, 566), (236, 566)]]   # низ — по кромке стола (ноутбук на столе — комната)
FRONT = [   # по сетке 20 px на кропах плейта (2026-11-24)
    [(488, 401), (731, 401), (736, 409), (736, 552), (731, 558), (633, 558), (633, 580), (591, 580), (591, 558), (488, 558), (482, 551), (482, 408)],   # монитор + ножка
    [(868, 358), (900, 350), (1050, 350), (1086, 360), (1098, 384), (1098, 525), (1132, 526), (1147, 540), (1148, 580), (798, 580), (798, 540), (811, 527), (852, 525), (852, 392)],   # кресло
    [(1236, 418), (1262, 384), (1300, 351), (1325, 339), (1341, 344), (1361, 372), (1371, 410), (1369, 453), (1300, 461), (1240, 436)],   # абажур
    [(1338, 368), (1352, 350), (1462, 434), (1450, 460)], [(1424, 420), (1478, 420), (1478, 474), (1424, 474)],                            # верхняя штанга, шарнир
    [(1438, 450), (1464, 458), (1414, 562), (1390, 552)], [(1343, 558), (1457, 558), (1457, 582), (1343, 582)],                            # нижняя штанга, основание
    [(1195, 500), (1250, 504), (1331, 517), (1333, 582), (1195, 582)],                                                                    # телефон
    [(1517, 502), (1562, 502), (1562, 582), (1517, 582)],                                                                                 # шкаф справа
    [(236, 370), (250, 377), (263, 390), (271, 405), (258, 413), (236, 419)], [(236, 453), (250, 464), (259, 480), (261, 501), (247, 496), (236, 489)],   # листья фикуса
]
r, g, b = A[..., 0], A[..., 1], A[..., 2]
lum = .299 * r + .587 * g + .114 * b
# внутри контуров предметов — только сами предметы: тёмное (корпус, обводка тушью) или тёплое (свет лампы); светлое холодное между ними — улица
SCREEN = [[(498, 414), (722, 414), (722, 545), (498, 545)], [(1250, 420), (1290, 385), (1340, 380), (1362, 420), (1360, 448), (1300, 455), (1252, 432)]]   # экран монитора и лампочка под абажуром — светлое, но это комната
# предмет = то, что внутри его контура тушью: в рамке полигона (с запасом) всё светлое, что связано с краем рамки, — улица
from scipy import ndimage
reg = poly_mask(FRONT) > .5
reg = ndimage.binary_dilation(reg, iterations=3)
lip = Image.new('L', (Wd, Hd), 0); ImageDraw.Draw(lip).line([(1241, 429), (1300, 452), (1367, 446)], fill=255, width=4)   # абажур открыт снизу: закрыть контур по кромке
ink = ndimage.binary_dilation(lum < .26, iterations=1) | (np.asarray(lip) > 0)   # контур с зазорами в 1 px — закрыть
lab, n = ndimage.label(reg & ~ink)
edge = reg & ~ndimage.binary_erosion(reg, iterations=1) & (np.mgrid[0:Hd, 0:Wd][0] < 560)   # нижний край рамок режет предметы на столе — не считать
outside_ids = np.unique(lab[edge & (lab > 0)])
cool = ndimage.mean(b - r, lab, index=np.arange(1, n + 1))                       # карманы между предметами (не касаются рамки): холодные — улица
outside_ids = np.union1d(outside_ids, np.arange(1, n + 1)[cool > .02])
ext = np.isin(lab, outside_ids) & (lab > 0)
FORCED = SCREEN + [FRONT[8], [(1265, 528), (1312, 528), (1312, 550), (1265, 550)],   # шкаф справа и экранчик телефона — целиком комната
    [(1247, 424), (1263, 401), (1290, 386), (1338, 390), (1360, 420), (1360, 444), (1300, 449), (1252, 434)]]   # внутренность абажура
objb = (reg & ~ext) | (poly_mask(FORCED) > .5)
objb = ndimage.binary_opening(objb, iterations=1) | (reg & ink)
obj = np.asarray(Image.fromarray((objb * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32) / 255
glass = np.clip(poly_mask(GLASS) * (1 - obj), 0, 1)[..., None]
ys, xs = np.mgrid[0:Hd, 0:Wd].astype(np.float32)

# ---- снаружи: ночная тонировка (синие тени по яркости дня), небо — градиент со звёздами ----
night = np.stack([lum * .26 + .010, lum * .33 + .018, lum * .55 + .055], -1)
sky = ((b - r) > .18) & (ys < 300) | ((lum > .78) & (ys < 260))                                               # голубое небо и облака
sun = (r > .85) & (g > .55) & (b < .62) & (ys < 300) & (xs > 1150)                                            # закатное солнце справа
skym = np.asarray(Image.fromarray(((sky | sun) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)[..., None] / 255
t = np.clip(ys / 300, 0, 1)[..., None]
skycol = (1 - t) * np.array([.030, .045, .110]) + t * np.array([.080, .105, .200])
cloud = np.clip((lum - .82) * 3, 0, 1)[..., None] * (ys < 260)[..., None]                                     # облака — тёмно-серые
skycol = skycol + cloud * np.array([.05, .06, .09])
out_n = night * (1 - skym) + skycol * skym
# звёзды
stars = np.zeros((Hd, Wd), np.float32)
for _ in range(240):
    x, y = int(rng.uniform(240, 1555)), int(rng.uniform(4, 230)); a = rng.uniform(.35, 1.0); s = 1 if rng.random() < .8 else 2
    stars[y:y + s, x:x + s] = a
stars = stars * (skym[..., 0] > .5) * (1 - cloud[..., 0])
out_n = out_n + stars[..., None] * np.array([.85, .87, .95])
# окна корпусов: стекло (синее) внутри корпусов, часть ячеек светится тёплым
BLD = [(360, 215, 705, 405), (708, 288, 862, 350), (1098, 305, 1212, 362), (1322, 250, 1470, 335)]
win = np.zeros((Hd, Wd), np.float32)
for (x0, y0, x1, y1) in BLD:
    sub = (xs >= x0) & (xs < x1) & (ys >= y0) & (ys < y1) & ((b - r) > .16) & (lum > .28) & (lum < .75) & (g > r)
    cx = (xs // 14).astype(int); cy = (ys // 11).astype(int)
    h = ((cx * 73856093) ^ (cy * 19349663)) % 1000 / 1000.0
    win = np.maximum(win, (sub & (h < .18)).astype(np.float32) * (.7 + .3 * ((cx * 7 + cy * 3) % 4) / 3))
win = np.asarray(Image.fromarray((win * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32) / 255
out_n = out_n * (1 - win[..., None] * .9) + win[..., None] * np.array([1.0, .80, .45]) * .92
# фонари парковки: тёплые пятна света на асфальте + огонь на столбе
def glow(img, cx, cy, rad, col, k):
    d2 = ((xs - cx) ** 2 + ((ys - cy) * 1.6) ** 2) / (rad * rad)
    return img + (np.exp(-d2)[..., None] * np.array(col) * k)
for (lx, ly) in [(300, 420), (560, 430), (760, 440), (1000, 430), (1180, 425), (1520, 430)]:
    out_n = glow(out_n, lx, ly + 45, 70, [1.0, .72, .38], .22)
    out_n = glow(out_n, lx, ly, 9, [1.0, .9, .65], .95)
# вечерний отсвет у горизонта (город за холмами)
out_n = out_n + (np.exp(-((ys - 270) / 40) ** 2) * .06)[..., None] * np.array([1.0, .55, .3])
# отражение комнаты в стекле: лёгкая синяя вуаль
out_n = out_n * .96 + np.array([.010, .014, .028])

# ---- комната: ночь, свет только от бра и настольной лампы ----
room = A * .62
for (cx, cy, rad, k) in [(108, 165, 260, .30), (1300, 430, 380, .34), (1300, 560, 260, .18), (960, 640, 520, .10)]:
    room = glow(room, cx, cy, rad, [1.0, .74, .42], k)
room = np.maximum(room, A * (poly_mask([[(66, 112), (152, 112), (152, 212), (66, 212)], [(1236, 372), (1372, 372), (1372, 450), (1236, 450)]], 3)[..., None]))   # абажуры светят как днём

out = room * (1 - glass) + out_n * glass
Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(HERE, 'bg_intel_ceo_night.png'))
print('bg_intel_ceo_night.png', Wd, Hd)
