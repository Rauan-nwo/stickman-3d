# align.py — совпадает ли рисунок варианта с базовым плейтом (разметка общая): оценка сдвига по краям (фазовая корреляция контуров).
#   python align.py <вариант> <база>   -> сдвиг dx, dy (px) и доля совпавших контуров
import sys, numpy as np
from PIL import Image, ImageFilter
def edges(n): im = Image.open(f'../bg_{n}.png').convert('L').filter(ImageFilter.FIND_EDGES); a = np.asarray(im, np.float32); return (a > 40).astype(np.float32)
a, b = edges(sys.argv[1]), edges(sys.argv[2])
F = np.fft.fft2(a) * np.conj(np.fft.fft2(b)); r = np.fft.ifft2(F / (np.abs(F) + 1e-6)).real
dy, dx = np.unravel_index(np.argmax(r), r.shape); dy = dy - r.shape[0] if dy > r.shape[0] // 2 else dy; dx = dx - r.shape[1] if dx > r.shape[1] // 2 else dx
from scipy import ndimage
bd = ndimage.binary_dilation(b > 0, iterations=4); match = (a * bd).sum() / max(1, a.sum())
print(f'{sys.argv[1]} vs {sys.argv[2]}: сдвиг dx={dx} dy={dy} px, контуров варианта у контуров базы (±4 px): {match:.0%}')
