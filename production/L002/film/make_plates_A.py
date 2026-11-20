# film/make_plates_A.py — производные плейты исполнителя A (гл. 2–4) -> film/assets/A_*.png (1920x1080; отличаются от исходного ТОЛЬКО на экранах,
# поэтому в кадре их можно открывать прямоугольниками «с запасом» — по одному монитору).
#   A_xai_grey.png      — xAI (L10): все экраны мониторов серые (доступ отозван, #109–112)
#   A_bah_green.png     — Багамы (L13): шесть мониторов — все графики зелёные (#155)
#   A_bah_red.png       — Багамы: графики красные, фон экранов с красным отсветом (#158 крах)
#   A_bah_off.png       — Багамы: мониторы погасли (#158)
# Запуск: python production/L002/film/make_plates_A.py
import colorsys, os
from PIL import Image
import numpy as np

D = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(D, '..', 'assets'); OUT = os.path.join(D, 'assets')

def rgb2hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a.max(-1); mn = a.min(-1); d = mx - mn + 1e-6
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-6), 0); return h, s, mx
def hsv2rgb(h, s, v):
    i = np.floor(h * 6).astype(int) % 6; f = h * 6 - np.floor(h * 6); p = v * (1 - s); q = v * (1 - f * s); t = v * (1 - (1 - f) * s)
    out = np.zeros(h.shape + (3,)); sel = [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)]
    for k, (a, b, c) in enumerate(sel): m = i == k; out[m, 0] = a[m]; out[m, 1] = b[m]; out[m, 2] = c[m]
    return out

def xai_grey():
    im = np.asarray(Image.open(os.path.join(SRC, 'bg_xai_office_night.png')).convert('RGB')).astype(float) / 255
    out = im.copy(); r, g, b = im[..., 0], im[..., 1], im[..., 2]
    rects = [(150, 480, 320, 560), (360, 480, 490, 560), (690, 480, 910, 535), (1135, 480, 1255, 535), (1415, 480, 1515, 545), (1575, 480, 1695, 555), (1840, 480, 1920, 540),
             (425, 555, 765, 740), (1172, 555, 1500, 740)]
    for x0, y0, x1, y1 in rects:
        sl = (slice(y0, y1), slice(x0, x1)); m = (b[sl] > .25) & (b[sl] - r[sl] > .07)
        L = .30 * r[sl] + .59 * g[sl] + .11 * b[sl]; grey = np.clip(.42 + (L - L[m].mean() if m.any() else 0) * .25, .3, .55)
        for c, k in enumerate((1.0, 1.02, 1.07)): ch = out[sl + (c,)]; ch[m] = (grey * k)[m]
    Image.fromarray((out * 255).round().astype(np.uint8)).save(os.path.join(OUT, 'A_xai_grey.png'))

BAH = [(1100, 318, 1300, 445), (1305, 312, 1510, 448), (1518, 295, 1725, 445), (1100, 450, 1300, 560), (1305, 448, 1505, 560), (1518, 448, 1740, 565)]
def bahamas():
    im = np.asarray(Image.open(os.path.join(SRC, 'bg_bahamas_office_2022.png')).convert('RGB')).astype(float) / 255
    for name, hue, bgtint, off in (('A_bah_green.png', .36, None, False), ('A_bah_red.png', .0, (.55, .12, .12), False), ('A_bah_off.png', None, None, True)):
        out = im.copy()
        for x0, y0, x1, y1 in BAH:
            sl = (slice(y0, y1), slice(x0, x1)); a = im[sl]; h, s, v = rgb2hsv(a)
            scr = (s < .45) & (v > .18) & (v < .62) & (a[..., 2] >= a[..., 0] - .02)       # фон экрана (сине-серый)
            chart = (s > .35) & (v > .55)                                                    # линии и столбики графиков
            inner = np.zeros(h.shape, bool); inner[6:-6, 6:-6] = True
            if off: o = out[sl]; o[10:-10, 10:-10] = (.05, .055, .07); continue
            hh = np.full_like(h, hue); rgb = hsv2rgb(hh, np.clip(s * 1.1, 0, 1), np.clip(v * 1.05, 0, 1)); o = out[sl]; o[chart & inner] = rgb[chart & inner]
            if bgtint: o[scr & inner] = o[scr & inner] * .55 + np.array(bgtint) * .45
        Image.fromarray((np.clip(out, 0, 1) * 255).round().astype(np.uint8)).save(os.path.join(OUT, name))

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); xai_grey(); bahamas(); print('ok: A_xai_grey, A_bah_green, A_bah_red, A_bah_off')
