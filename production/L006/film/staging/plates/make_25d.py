# -*- coding: utf-8 -*-
"""make_25d.py — 2,5D-слои с картами глубины для ключевых локаций L006 (гараж, кабинка закусочной, офис над пиццерией, офис PayPal).
Формат данных — как у L005 (staging/rig25.js читает plates/25d/<имя>.json + PNG; руками не править), но сборка проще:
  python -X utf8 production/L006/film/staging/plates/make_25d.py [имя ...]
Плейт «стол поперёк кадра» (kind desk):
  far       — вид за окном: стёкла (r25.panes) без предметов перед стеклом (r25.keep — лампа, r25.cords — шнур жалюзи: остаются в комнате),
              под рамой, шнуром и лампой дорисован; продолжение за раму (отражение по краям, 160 px); глубина 40 м;
  room      — плейт без стёкол; под столом — «пустой» вариант GPT (r25.clean: тот же рисунок без стола), цвет подогнан по полосе над кромкой;
              глубина: стена z_wall, пол/потолок — плоскости;
  deskTop   — столешница (горизонтальная плоскость через заднюю и переднюю кромки) + предметы на ней (r25.objs: вырез по цвету) карточками;
  deskFront — фасад стола: карточка на глубине передней кромки.
  Геометрия: фокус F = 1900 px; передняя кромка 2.2 м, задняя 3.0 м от камеры (стол 0.8 м глубиной) -> горизонт vy и высота камеры выходят сами.
  Сиденья: герой — задняя кромка + 0.15 м, руки рисуются после фасада (front) — как посадка «ЗА столом» в L005.
Плейт с полом (офис PayPal): room (под ближними столами — «пустой» вариант) + карточки ближних столов (r25.cards) на глубине их опоры.
Ночной вариант (night) — те же маски и глубины, текстуры ночного плейта (<слой>_n.png); под столом — «пустой» дневной, притемнённый по тону ночи.
В покое (камера в нуле) слои складываются в плейт попиксельно (проверка внизу: max |Δ|)."""
import json, os, sys, base64
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '25d'); os.makedirs(OUT, exist_ok=True)
PL = json.load(open(os.path.join(D, 'plates.json'), encoding='utf-8'))
F, STEP, PAD, W, H = 1900.0, 12, 128, 1920, 1080
ZF, ZB, ZFAR = 2.2, 3.0, 40.0
def load(n): return np.asarray(Image.open(os.path.join(D, f'bg_{n}.png')).convert('RGB')).astype(np.float32)
def pmask(polys):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for p in polys: d.polygon([tuple(q) for q in p], fill=255)
    return np.asarray(m) > 0
def b64(z): return base64.b64encode(np.clip(np.round(z * 100), 1, 65535).astype('<u2').tobytes()).decode()
def grid(rect):
    x0, y0, w, h = rect; nx, ny = int(np.ceil(w / STEP)) + 1, int(np.ceil(h / STEP)) + 1
    xs, ys = x0 + np.arange(nx) * STEP, y0 + np.arange(ny) * STEP
    return {'x0': x0, 'y0': y0, 'step': STEP, 'nx': nx, 'ny': ny}, np.meshgrid(xs, ys)
def save(name, layer, rgb, a, suffix=''):
    im = np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8); Image.fromarray(im, 'RGBA').save(os.path.join(OUT, f'{name}_{layer}{suffix}.png'))
def padded(rgb, a):   # плейт с запасом PAD за краями (повтор крайних пикселей)
    return np.pad(rgb, ((PAD, PAD), (PAD, PAD), (0, 0)), mode='edge'), np.pad(a, ((PAD, PAD), (PAD, PAD)), mode='edge')
def tone(clean, plate, ring):   # цвет «пустого» варианта — к плейту по области ring (общая для обоих: стена над кромкой)
    out = clean.copy()
    for c in range(3): out[..., c] = np.clip(clean[..., c] * (plate[..., c][ring].mean() + 1) / (clean[..., c][ring].mean() + 1), 0, 255)
    return out
def keep_mask(src, r):
    """предмет перед стеклом (лампа): внутри многоугольников r25.keep — только сам предмет (яркие жёлто-оранжевые пиксели + контур), а не весь многоугольник:
    иначе вокруг лампы остаётся неподвижная «заплата» стекла. Вниз маска шире (свечение под лампой остаётся с лампой); r25.keepHard — части без яркости (патрон)."""
    import cv2
    P = pmask(r['keep']); b = (P & (src[..., 0] + src[..., 1] > 330) & (src[..., 0] - src[..., 2] > 70)).astype(np.uint8)
    b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8)); k = cv2.dilate(b, np.ones((17, 17), np.uint8)); dn = np.zeros((40, 1), np.uint8); dn[:] = 1
    k |= cv2.dilate(b, np.ones((40, 9), np.uint8), anchor=(4, 0))   # вниз на 40 px
    if r.get('keepHard'): k |= cv2.dilate(pmask(r['keepHard']).astype(np.uint8), np.ones((7, 7), np.uint8))
    return k > 0
def pane_mask(src, r):
    """маска стёкол для дальнего слоя: r25.panes минус r25.keep (предметы перед стеклом: лампа) минус тонкие предметы в r25.cords (шнур жалюзи —
    ищется сам: отличие от горизонтальной медианы), сжатая на 2 px (кромка рамы и её сглаживание остаются в слое комнаты — нет следа переплёта)."""
    import cv2
    m = pmask(r['panes']); K = lambda n: np.ones((n, n), np.uint8)
    if r.get('keep'): m &= ~keep_mask(src, r)
    for (x0, y0, x1, y1) in r.get('cords', []):
        box = src[y0:y1, x0:x1]; w = 31; pad = np.pad(box, ((0, 0), (w, w), (0, 0)), mode='edge')
        med = np.median(np.lib.stride_tricks.sliding_window_view(pad, 2 * w + 1, axis=1), axis=-1)
        thin = (np.abs(box - med).sum(axis=2) > 36).astype(np.uint8)
        m[y0:y1, x0:x1] &= ~(cv2.dilate(thin, K(9)) > 0)
    return cv2.morphologyEx(cv2.erode(m.astype(np.uint8), K(5)), cv2.MORPH_OPEN, K(11)) > 0   # без тонких «щепок» стекла рядом со шнуром
def far_layer(src, m, soft=None):
    """дальний слой: вид за окном без рамы, шнура и лампы. Всё, что не стекло, дорисовано: по строкам — линейно между ближайшими пикселями стекла
    (небо и горизонт тянутся через переплёт без мазка), остаток — inpaint; по краям — отражение на E px."""
    import cv2
    ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; E = 160
    crop, cm = src[y0:y1, x0:x1].copy(), m[y0:y1, x0:x1]; todo = ~cm; cols = np.arange(x1 - x0)
    for j in range(y1 - y0):
        k = cols[cm[j]]
        if len(k) < 2: continue
        u = cols[~cm[j]]
        for c in range(3): crop[j, u, c] = np.interp(u, k, crop[j, k, c])
        todo[j] = False
    if todo.any(): fill = cv2.inpaint(np.clip(crop, 0, 255).astype(np.uint8), todo.astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA).astype(np.float32); crop[todo] = fill[todo]
    sm = cv2.blur(crop, (1, 7)); crop[~cm] = sm[~cm]   # дорисованное — чуть смягчить по вертикали (без полос от строк)
    if soft is not None:   # под крупным предметом (лампа) — размыть дорисованное и его кромку: при сдвиге слоя из-за лампы не выезжает её «тень»
        w = cv2.GaussianBlur(cv2.dilate(soft[y0:y1, x0:x1].astype(np.uint8), np.ones((31, 31), np.uint8)).astype(np.float32), (0, 0), 16)[..., None]
        crop = crop * (1 - w) + cv2.GaussianBlur(crop, (0, 0), 26) * w
    ext = np.pad(crop, ((E, E), (E, E), (0, 0)), mode='reflect')
    return [int(x0 - E), int(y0 - E), int(x1 - x0 + 2 * E), int(y1 - y0 + 2 * E)], ext
def build_desk(n, p):
    r, yb, yf = p['r25'], p['back'], p['front']
    vy = yb - (yf - yb) / (ZB / ZF - 1); hdrop = ZB * (yb - vy) / F; hc = hdrop + .75; zwall = ZB + 1.3
    src = load(n); clean = load(r['clean']); night = load(p['night']) if p.get('night') else None
    desk = pmask([p['fg']['desk']['poly']]); yy, xx = np.mgrid[0:H, 0:W]
    # предметы на столе выше задней кромки: по отличию от фона вокруг (кольцо прямоугольника)
    objm = np.zeros((H, W), bool); bases = []
    for (x0, y0, x1, y1) in r.get('objs', []):
        box = src[y0:y1, x0:x1]; ringpx = np.concatenate([src[y0:y0 + 6, x0:x1].reshape(-1, 3), src[y0:y1, x0:x0 + 6].reshape(-1, 3), src[y0:y1, x1 - 6:x1].reshape(-1, 3)])
        med = np.median(ringpx, axis=0); dist = np.abs(box - med).sum(axis=2)
        m = Image.fromarray(((dist > 70) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(5))
        mm = np.asarray(m) > 0
        # заливка внутри силуэта по столбцам (от верхней точки до низа прямоугольника)
        top = np.where(mm.any(axis=0), mm.argmax(axis=0), y1 - y0); cols = np.arange(y1 - y0)[:, None] >= top[None, :]
        cols = np.asarray(Image.fromarray((cols * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(11)).filter(ImageFilter.MaxFilter(11))) > 0   # без тонких шипов
        objm[y0:y1, x0:x1] |= cols; bases.append((x0, x1, y1))
    top = (desk & (yy < yf)) | objm; front = desk & (yy >= yf) & ~objm
    cut = top | front
    ring = (yy > yb - 60) & (yy < yb - 8) & ~objm
    clean_t = tone(clean, src, ring)
    panes = r.get('panes') or []
    layers, tex = [], {}
    def add(name, kind, z, rect, rgb, a, depth, rgb_n=None, back=False):
        g, (gx, gy) = grid(rect); layers.append({'name': name, 'kind': kind, 'z': round(float(z), 3), 'rect': rect, 'grid': g, 'depth': b64(depth(gx, gy)), **({'back': True} if back else {})})
        save(n, name, rgb, a)
        if rgb_n is not None: save(n, name, rgb_n, a, '_n')
    pm = np.zeros((H, W), bool)
    if panes:
        pm = pane_mask(src, r); sf = keep_mask(src, r) if r.get('keep') else None; rect, ext = far_layer(src, pm, sf); extn = far_layer(night, pm, sf)[1] if night is not None else None
        add('far', 'far', 10000, rect, ext, np.ones(ext.shape[:2], np.float32), lambda gx, gy: np.full(gx.shape, ZFAR), extn)
    # комната: плейт; под столом — «пустой» вариант; стёкла — дыра
    soft = cut.astype(np.float32)[..., None]   # замена только под вырезанным: в покое комната вокруг = плейт попиксельно
    room = src * (1 - soft) + clean_t * soft; a = (~pm).astype(np.float32)
    rp, ap = padded(room, a); rn = None
    if night is not None:
        k = (night[ring].mean(axis=0) + 1) / (src[ring].mean(axis=0) + 1); rn = padded(night * (1 - soft) + np.clip(clean_t * k, 0, 255) * soft, a)[0]
    def room_depth(gx, gy):
        z = np.full(gx.shape, zwall); fl = gy > vy + 1; z[fl] = np.minimum(z[fl], F * hc / (gy[fl] - vy)); ce = gy < vy - 1; z[ce] = np.minimum(z[ce], F * (2.7 - hc) / (vy - gy[ce])); return z
    add('room', 'room', 1000, [-PAD, -PAD, W + 2 * PAD, H + 2 * PAD], rp, ap, room_depth, rn, back=True)
    # столешница + предметы
    ys, xs = np.where(top); y0 = int(ys.min()) - 2; rect = [-PAD, y0, W + 2 * PAD, int(yf - y0)]
    def crop_pad(img, m, r0):
        x0, yy0, w, h = r0; rgb = np.pad(img[yy0:yy0 + h], ((0, 0), (PAD, PAD), (0, 0)), mode='edge'); al = np.pad(m[yy0:yy0 + h].astype(np.float32), ((0, 0), (PAD, PAD)), mode='edge'); return rgb, al
    def top_depth(gx, gy):
        base = np.full(gx.shape, float(yb))
        for (x0, x1, y1) in bases: base[(gx >= x0 - STEP) & (gx <= x1 + STEP)] = y1
        return F * hdrop / (np.clip(np.maximum(gy, np.minimum(base, gy.max())), yb, yf) - vy)
    rgb, al = crop_pad(src, top, rect); rgbn = crop_pad(night, top, rect)[0] if night is not None else None
    add('deskTop', 'obj', (ZB + ZF) / 2, rect, rgb, al, top_depth, rgbn)
    rect = [-PAD, int(yf), W + 2 * PAD, H - int(yf) + PAD]
    def front_crop(img):
        rgb = np.pad(img[int(yf):], ((0, PAD), (PAD, PAD), (0, 0)), mode='edge'); al = np.pad(front[int(yf):].astype(np.float32), ((0, PAD), (PAD, PAD)), mode='edge'); return rgb, al
    rgb, al = front_crop(src); add('deskFront', 'obj', ZF, rect, rgb, al, lambda gx, gy: np.full(gx.shape, ZF), front_crop(night)[0] if night is not None else None)
    seats = {s: {'z': round(ZB + .15, 3), 'front': ZF} for s in p['seats']}
    px, py = 960, int(yb)
    V = lambda cx, cy, k: {'cx': cx, 'cy': cy, 'k': k}
    mv = {'pushIn': {'view': V(960, 560, 1.1), 'a': {}, 'b': {'y': -.03, 'z': -.5}, 'note': 'наезд на стол на 0.5 м'},
          'travelR': {'view': V(960, 570, 1.22), 'a': {'x': -.2}, 'b': {'x': .2}, 'note': 'проезд вправо ±0.2 м'},
          'craneDown': {'view': V(960, 560, 1.18), 'a': {'y': .12}, 'b': {'y': -.1}, 'pivot': [px, py, ZB], 'note': 'кран вниз, задняя кромка стола на месте'},
          'orbitR': {'view': V(960, 570, 1.25), 'a': {'x': -.24, 'yaw': 3.2}, 'b': {'x': .24, 'yaw': -3.2}, 'pivot': [px, py, ZB], 'note': 'облёт вокруг середины стола, ±3.2°'}}
    rev = {'pushIn': 'pullOut', 'travelR': 'travelL', 'craneDown': 'craneUp', 'orbitR': 'orbitL'}
    for k2, k3 in rev.items(): mv[k3] = {**mv[k2], 'a': mv[k2]['b'], 'b': mv[k2]['a'], 'note': mv[k2]['note'] + ' (обратно)'}
    meta = {'name': n, 'meta': n, 'f': F, 'hc': round(float(hc), 3), 'vy': round(float(vy), 1), 'pad': PAD, 'layers': layers, 'seats': seats, 'quads': {'top': 'deskTop'}, 'moves': mv, 'night': night is not None,
            'info': {'zFront': ZF, 'zBack': ZB, 'zWall': zwall, 'tableDrop': round(float(hdrop), 3)}}
    json.dump(meta, open(os.path.join(OUT, n + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    # проверка: в покое слои складываются в плейт
    comp = room.copy()
    if panes: comp[pm] = src[pm]
    comp[cut] = src[cut]; print(f'{n}: слои {[l["name"] for l in layers]}, vy {vy:.0f}, камера {hc:.2f} м, покой max|Δ| = {np.abs(comp - src).max():.1f}')
    sheet(n, src, {'far': pm, 'deskTop': top, 'deskFront': front}, room)
def build_floor(n, p):
    r = p['r25']; vy, hc = p['vy'], 1.6; src = load(n); clean = load(r['clean']); night = load(p['night']) if p.get('night') else None
    yy, xx = np.mgrid[0:H, 0:W]; layers = []; cut = np.zeros((H, W), bool); masks = {}
    for k, c in r['cards'].items(): masks[k] = pmask([c['poly']]); cut |= masks[k]
    ring = (yy > 620) & (yy < 1000) & (xx > 760) & (xx < 1160)   # ковёр в проходе — общий для плейта и «пустого»
    clean_t = tone(clean, src, ring)
    soft = cut.astype(np.float32)[..., None]   # замена только под вырезанным: в покое комната вокруг = плейт попиксельно
    room = src * (1 - soft) + clean_t * soft
    zend = F * hc / (590 - vy)   # дальняя стена: линия пола y ≈ 590
    def room_depth(gx, gy):
        z = np.full(gx.shape, zend); fl = gy > vy + 1; z[fl] = np.minimum(z[fl], F * hc / (gy[fl] - vy)); ce = gy < vy - 1; z[ce] = np.minimum(z[ce], F * (2.9 - hc) / (vy - gy[ce]))
        return np.minimum(z, F * 2.6 / np.maximum(1, np.abs(gx - 960)))   # боковые стены: ±2.6 м от оси
    def add(name, kind, z, rect, rgb, a, depth, rgb_n=None, back=False):
        g, (gx, gy) = grid(rect); layers.append({'name': name, 'kind': kind, 'z': round(float(z), 3), 'rect': rect, 'grid': g, 'depth': b64(depth(gx, gy)), **({'back': True} if back else {})})
        save(n, name, rgb, a)
        if rgb_n is not None: save(n, name, rgb_n, a, '_n')
    rp, ap = padded(room, np.ones((H, W), np.float32)); rn = None
    if night is not None: k = (night[ring].mean(axis=0) + 1) / (src[ring].mean(axis=0) + 1); rn = padded(night * (1 - soft) + np.clip(clean_t * k, 0, 255) * soft, np.ones((H, W), np.float32))[0]
    add('room', 'room', 1000, [-PAD, -PAD, W + 2 * PAD, H + 2 * PAD], rp, ap, room_depth, rn, back=True)
    for k, c in r['cards'].items():
        z = F * hc / (c['base'] - vy); m = masks[k]; a = padded(src, m.astype(np.float32)); an = padded(night, m.astype(np.float32))[0] if night is not None else None
        add(k, 'obj', z, [-PAD, -PAD, W + 2 * PAD, H + 2 * PAD], a[0], a[1], lambda gx, gy, z=z: np.full(gx.shape, z), an)
    V = lambda cx, cy, k: {'cx': cx, 'cy': cy, 'k': k}
    mv = {'pushIn': {'view': V(960, 570, 1.08), 'a': {}, 'b': {'y': -.05, 'z': -1.2}, 'note': 'наезд по проходу на 1.2 м'},
          'travelR': {'view': V(960, 590, 1.2), 'a': {'x': -.3}, 'b': {'x': .3}, 'note': 'проезд вправо ±0.3 м: ближние столы обгоняют'},
          'craneDown': {'view': V(960, 600, 1.18), 'a': {'y': .2}, 'b': {'y': -.25}, 'pivot': [960, 760, round(F * hc / (760 - vy), 2)], 'note': 'кран вниз к спальникам'},
          'orbitR': {'view': V(960, 590, 1.22), 'a': {'x': -.4, 'yaw': 2.4}, 'b': {'x': .4, 'yaw': -2.4}, 'pivot': [960, 700, round(F * hc / (700 - vy), 2)], 'note': 'облёт вокруг середины прохода, ±2.4°'}}
    for k2, k3 in {'pushIn': 'pullOut', 'travelR': 'travelL', 'craneDown': 'craneUp', 'orbitR': 'orbitL'}.items(): mv[k3] = {**mv[k2], 'a': mv[k2]['b'], 'b': mv[k2]['a'], 'note': mv[k2]['note'] + ' (обратно)'}
    meta = {'name': n, 'meta': n, 'f': F, 'hc': hc, 'vy': vy, 'pad': PAD, 'layers': layers, 'seats': {}, 'quads': {}, 'moves': mv, 'night': night is not None}
    json.dump(meta, open(os.path.join(OUT, n + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    comp = room.copy(); comp[cut] = src[cut]; print(f'{n}: слои {[l["name"] for l in layers]}, покой max|Δ| = {np.abs(comp - src).max():.1f}')
    sheet(n, src, masks, room)
def sheet(n, src, masks, room):   # лист масок: слева плейт с цветными масками, справа — фон под вырезанным
    cols = {'far': (60, 120, 255), 'deskTop': (255, 220, 0), 'deskFront': (255, 120, 0), 'deskL': (255, 220, 0), 'deskR': (255, 120, 0)}
    a = src.copy()
    for k, m in masks.items():
        if m.any(): a[m] = a[m] * .55 + np.array(cols.get(k, (0, 255, 0))) * .45
    im = Image.new('RGB', (1920, 540)); im.paste(Image.fromarray(a.astype(np.uint8)).resize((960, 540)), (0, 0)); im.paste(Image.fromarray(np.clip(room, 0, 255).astype(np.uint8)).resize((960, 540)), (960, 0))
    im.save(os.path.join(OUT, f'_sheet_{n}.jpg'), quality=88)
if __name__ == '__main__':
    for n, p in PL.items():
        if 'r25' not in p or (sys.argv[1:] and n not in sys.argv[1:]): continue
        (build_desk if p['kind'] == 'desk' else build_floor)(n, p)
