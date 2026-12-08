# -*- coding: utf-8 -*-
# make_layers.py — слои параллакса для локаций с проездом/пролётом камеры (plates.json: layers). Кодом, без генерации.
#   python -X utf8 production/L005/film/staging/plates/make_layers.py [имя ...]
# Из плейта bg_<имя>.png и полигонов разметки:
#   bg_<имя>_far.png  — дальний план целиком: внутри far (минус farCut — крупные предметы среднего плана, торчащие в небо) — плейт как есть,
#                       снаружи — дорисовано заливкой соседних пикселей дальнего плана (нормированная свёртка, как far_v2 style-test),
#                       иначе при сдвиге среднего слоя в дырах видна вторая копия вышки/стены;
#   bg_<имя>_mid.png  — средний план с альфой (дальний вырезан, край мягкий 3 px); под ближним слоем — дорисовано соседними пикселями;
#   bg_<имя>_near.png — ближние предметы (near) с альфой.
# В кадре (kit.js): far с камерой ×pf (медленнее), mid — как обычный плейт, герои, near с камерой ×pn (быстрее). В покое (k 1, центр) слои
# складываются в исходный плейт попиксельно — проверка: python make_layers.py --check.
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
meta = json.load(open(os.path.join(HERE, 'plates.json'), encoding='utf-8'))

def mask(polys, W, H, blur=0):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for p in polys or []: d.polygon([tuple(q) for q in p], fill=255)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m, np.float32) / 255

def fill_from(img, keep):
    """дорисовать пиксели вне keep (0..1) цветом соседей внутри keep: нормированная свёртка с растущим радиусом"""
    out = img.copy(); filled = keep.copy()
    for r in [3, 8, 20, 50, 120, 260]:
        num = np.stack([np.asarray(Image.fromarray(np.clip(img[..., c] * keep, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) for c in range(3)], -1)
        den = np.asarray(Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32)[..., None] / 255
        est = num / np.maximum(den, 1e-3); take = (filled < .5) & (den[..., 0] > .02)
        out[take] = est[take]; filled[take] = 1
    return keep[..., None] * img + (1 - keep[..., None]) * out

def build(n, m):
    L = m['layers']; im = Image.open(os.path.join(HERE, m['file'])).convert('RGB'); W, H = im.size; A = np.asarray(im, np.float32)
    # farCut — где искать предметы среднего плана в дальней зоне; cutSky — порог отличия от неба своей строки: внутри farCut в средний план идут только
    # пиксели, не похожие на небо
    # (вышки, деревья, контуры), небо в просветах решётки и вокруг остаётся дальним (иначе трапеция неба ехала со средним слоем — «призраки» в тесте)
    cut = mask(L.get('farCut'), W, H)
    if L.get('cutSky'):
        # отличие от неба той же строки: эталон неба — медиана строки по дальней зоне вне farCut; предмет = цвет дальше cutSky (RGB)
        farP = mask(L.get('far'), W, H) > .5; free = farP & (cut < .5); ref = np.zeros((H, 3), np.float32); last = None
        for y in range(H):
            row = A[y][free[y]]
            if len(row) > 20: last = np.median(row, 0)
            if last is not None: ref[y] = last
        d = np.sqrt(((A - ref[:, None, :]) ** 2).sum(-1))
        cut = cut * (d > L['cutSky'])
        cut = np.asarray(Image.fromarray((cut * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)), np.float32) / 255
    cut = np.maximum(cut, mask(L.get('farCutFull'), W, H))   # целиком в средний план (кроны деревьев у краёв кадра)
    far = np.clip(mask(L.get('far'), W, H) - cut, 0, 1)
    near = mask(L.get('near'), W, H)
    # эталон для дорисовки дальнего — дальняя зона БЕЗ всей площади farCut (не только тёмных пикселей): остатки крон/вышек не попадают в дальний слой
    farKeep = np.clip(mask(L.get('far'), W, H) - mask(L.get('farCut'), W, H), 0, 1) if L.get('cutSky') else far
    farHard = (np.asarray(Image.fromarray((farKeep * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)), np.float32) / 255)
    farImg = fill_from(A, farHard)
    if L.get('cutSky'):   # небо меняется по вертикали: за вышками и кронами — построчная интерполяция между соседями слева и справа (2D-заливка давала светлые столбы)
        xs = np.arange(W); rows = farHard > .5; skyTop = mask(L.get('far'), W, H) > .5
        for y in range(H):
            k = rows[y]
            if k.sum() > 2 and (~k & skyTop[y]).any():
                kx = xs[k]; q = xs[~k]; j = np.searchsorted(kx, q); ok2 = (j > 0) & (j < len(kx))   # только между соседями с обеих сторон (у края кадра — 2D-заливка)
                gap = np.where(ok2, kx[np.minimum(j, len(kx) - 1)] - kx[np.maximum(j - 1, 0)], 9999); use = ok2 & (gap < 420) & skyTop[y][~k]
                for c in range(3): col = farImg[y, ~k, c]; col[use] = np.interp(q[use], kx, A[y, k, c]); farImg[y, ~k, c] = col
    farImg = np.where((farKeep > .5)[..., None], A, farImg)   # вне farCut — исходные пиксели; внутри — ровное небо целиком (просветы решётки тоже: иначе светлый «силуэт вышки» в дальнем слое)
    Image.fromarray(np.clip(farImg, 0, 255).astype(np.uint8)).save(os.path.join(HERE, f'bg_{n}_far.png'))
    a_mid = 1 - np.clip(np.asarray(Image.fromarray((far * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255, 0, 1)
    midImg = A
    if L.get('near'):
        nc = os.path.join(HERE, 'gpt', 'raw', f'{n}_near_clean.png')
        if os.path.exists(nc):
            # 2026-11-26 (шов «по линейке» через стойку с телефонами в зале COMEX): ближний слой — по КОНТУРУ предмета (разница плейт − «пустой» вариант GPT,
            # где убраны только ближние предметы), под ним — этот вариант с подгонкой цвета (стойка уходит — за ней пол с бумажками, а не размазня)
            import cv2
            from make_25d import fit_clean, align, colmatch, gblur, dil
            Cn, _ = align(A, fit_clean(f'{n}_near_clean'))
            d = gblur(np.abs(A - Cn).max(-1), 1.0); reg = near > .5
            mk = cv2.morphologyEx(((d > 22) & reg).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
            from scipy import ndimage
            mk = ndimage.binary_fill_holes(mk); nlab, cc, st, _ = cv2.connectedComponentsWithStats(mk.astype(np.uint8))
            keepc = np.zeros(nlab, bool); keepc[1:] = st[1:, cv2.CC_STAT_AREA] >= 400; mk = dil(keepc[cc], 2) & reg
            if L.get('nearFull'): mk |= mask(L['nearFull'], W, H) > .5   # предмет целиком по полигону (стеллаж у края — по его стойке)
            near = mk.astype(np.float32)
            midImg = np.where(dil(mk, 3)[..., None], colmatch(A, Cn, dil(mk, 3)), A)
            nearSoft = near.copy()   # жёсткая маска: в покое слои = плейт; мягкий край даёт масштабирование
        else:
            keep = 1 - (np.asarray(Image.fromarray((near * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)), np.float32) / 255)
            midImg = fill_from(A, keep)
            nearSoft = np.asarray(Image.fromarray((near * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)), np.float32) / 255
        rgba = np.dstack([A, nearSoft * 255]).astype(np.uint8); Image.fromarray(rgba, 'RGBA').save(os.path.join(HERE, f'bg_{n}_near.png'))
    rgba = np.dstack([np.clip(midImg, 0, 255), a_mid * 255]).astype(np.uint8); Image.fromarray(rgba, 'RGBA').save(os.path.join(HERE, f'bg_{n}_mid.png'))
    # проверка: слои в покое == плейт
    far8 = np.asarray(Image.open(os.path.join(HERE, f'bg_{n}_far.png')).convert('RGB'), np.float32)
    comp = far8 * (1 - a_mid[..., None]) + np.clip(midImg, 0, 255) * a_mid[..., None]
    if L.get('near'): comp = comp * (1 - nearSoft[..., None]) + A * nearSoft[..., None]
    err = np.abs(comp - A).mean(); print(f'{n}: far {far.mean():.0%} кадра, near {near.mean():.0%}; сборка слоёв в покое vs плейт: средн. |Δ| = {err:.2f}')
    return err

names = [a for a in sys.argv[1:] if not a.startswith('--')] or [n for n, m in meta.items() if m.get('layers')]
bad = [n for n in names if build(n, meta[n]) > 1.5]
print('OK' if not bad else 'РАСХОЖДЕНИЕ: ' + ', '.join(bad))
