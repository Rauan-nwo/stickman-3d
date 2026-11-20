# -*- coding: utf-8 -*-
"""film/make_plates.py — производные плейты финала L002 (исходники assets/bg_*.png не меняются):
  assets/trading_green.png    — зал трейдеров, где все мониторы «в плюсе»: красные графики и красноватые экраны перекрашены в зелёный
                                (только внутри прямоугольников экранов; #6 «на Everyone все мониторы разом зелёные»; ревью 2 — и фон экранов зеленеет)
  assets/starbase_nophone.png — кабинет Маска без телефона на столе (телефон у Маска в руке, второй на столе путал)
  python production/L002/film/make_plates.py
"""
import os
import numpy as np, cv2
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', 'assets'); OUT = os.path.join(D, 'assets')
os.makedirs(OUT, exist_ok=True)

# --- мониторы трейдеров: экраны (x0, y0, x1, y1) пикселей плейта — ближние квартеты слева/справа и дальние ряды
SCREENS = [(95, 495, 425, 705), (1605, 500, 1915, 712), (420, 548, 680, 640), (740, 550, 990, 625), (1190, 548, 1400, 625), (1500, 548, 1610, 640), (650, 560, 745, 600)]
im = cv2.imread(os.path.join(A, 'bg_trading_floor.png')).astype(np.float32)   # BGR
b, g, r = im[..., 0], im[..., 1], im[..., 2]
mask = np.zeros(im.shape[:2], np.float32)
for x0, y0, x1, y1 in SCREENS: mask[y0:y1, x0:x1] = 1
red = ((r > g * 1.15) & (r > b * 1.05) & (r > 60)).astype(np.float32) * mask     # красные линии и красноватый фон экранов
red = cv2.GaussianBlur(red, (0, 0), 1.2)
out = im.copy()
out[..., 2] = r * (1 - red) + g * red          # R <-> G внутри красного: красный график -> зелёный, бордовый фон -> тёмно-зелёный
out[..., 1] = g * (1 - red) + r * red
# ревью 2 (#6): экраны «вспыхивают» зелёным целиком — тёмно-синий фон экрана (без чёрной рамки и неба) с зелёным отсветом
scr = ((b > r + 12) & (b < 170) & (r + g + b > 70)).astype(np.float32) * mask * (1 - red)
out[..., 2] = out[..., 2] * (1 - .45 * scr)
out[..., 1] = np.minimum(255, out[..., 1] * (1 + .35 * scr) + 30 * scr)
out[..., 0] = out[..., 0] * (1 - .25 * scr)
cv2.imwrite(os.path.join(OUT, 'trading_green.png'), np.clip(out, 0, 255).astype(np.uint8))

# --- телефон на столе Маска: заливка по краям (inpaint), полигон с запасом
sb = cv2.imread(os.path.join(A, 'bg_starbase_office.png'))
m = np.zeros(sb.shape[:2], np.uint8)
cv2.fillPoly(m, [np.array([(958, 846), (1012, 836), (1146, 874), (1146, 912), (1092, 916), (962, 884)], np.int32)], 255)
m = cv2.dilate(m, np.ones((9, 9), np.uint8))
cv2.imwrite(os.path.join(OUT, 'starbase_nophone.png'), cv2.inpaint(sb, m, 9, cv2.INPAINT_TELEA))
print('ok', OUT)
