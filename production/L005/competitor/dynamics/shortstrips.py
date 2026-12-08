"""L005: полоски для проверки глазами коротких планов (< --max с) из списка склеек.
usage: python -I shortstrips.py <cuts_frames.txt> [--max 0.8] [--fps 25] -> strips/shortNN.jpg
Строка: 8 кадров от (начало − 0,25 с) до (конец + 0,25 с); красная метка — кадр после склейки."""
import sys, os, numpy as np, cv2
S = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\7209eaea-6771-400e-a351-ca52d71d2672\scratchpad\l005_comp'
args = sys.argv[1:]
opt = lambda k, d: type(d)(args[args.index(k) + 1]) if k in args else d
FPS = opt('--fps', 25); MX = opt('--max', 0.8)
cuts = sorted(int(x) for x in open(args[0]).read().split())
cap = cv2.VideoCapture(S + r'\sAABDnmn29Y\video.mp4'); N = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
st = [0] + cuts; en = cuts + [N]
sel = [(i, a, b) for i, (a, b) in enumerate(zip(st, en)) if (b - a) / FPS < MX]
need = {}
rows_fr = []
for i, a, b in sel:
    fr = np.linspace(a - 6, b + 6, 8).round().astype(int).clip(0, N - 1)
    rows_fr.append(fr)
    for x in fr: need[int(x)] = None
k = 0
while True:
    ok = cap.grab()
    if not ok: break
    if k in need:
        _, f = cap.retrieve(); need[k] = cv2.resize(f, (176, 99))
    k += 1
cutset = set(cuts)
rows = []
for (i, a, b), fr in zip(sel, rows_fr):
    ims = []
    for x in fr:
        im = need[int(x)].copy()
        if any(c <= x < c + 1 for c in cutset) or x in cutset: cv2.rectangle(im, (0, 0), (175, 98), (0, 0, 255), 2)
        cv2.putText(im, f'{x / FPS:.2f}', (3, 95), 0, 0.4, (0, 255, 255), 1)
        ims.append(im)
    hdr = np.zeros((16, 176 * 8, 3), np.uint8)
    cv2.putText(hdr, f'#{i + 1} f{a} {a / FPS:.2f}s dur {(b - a) / FPS:.2f}', (4, 12), 0, 0.42, (0, 255, 255), 1)
    rows.append(np.vstack([hdr, np.hstack(ims)]))
os.makedirs(S + r'\strips', exist_ok=True)
for j in range(0, len(rows), 14):
    cv2.imwrite(S + rf'\strips\short{j // 14:02d}.jpg', np.vstack(rows[j:j + 14]), [cv2.IMWRITE_JPEG_QUALITY, 80])
print('short shots', len(sel), 'sheets', (len(rows) + 13) // 14)
