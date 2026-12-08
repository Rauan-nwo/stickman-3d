"""L005: окна кадров для проверки глазами. usage: python -I win.py out.jpg f0:f1:step [f0:f1:step ...]"""
import sys, numpy as np, cv2
S = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\7209eaea-6771-400e-a351-ca52d71d2672\scratchpad\l005_comp'
out = sys.argv[1]; wins = [tuple(map(int, w.split(':'))) for w in sys.argv[2:]]
need = {f: None for a, b, s in wins for f in range(a, b, s)}
cap = cv2.VideoCapture(S + r'\sAABDnmn29Y\video.mp4'); i = 0; mx = max(need)
while i <= mx:
    ok = cap.grab()
    if not ok: break
    if i in need: _, f = cap.retrieve(); need[i] = cv2.resize(f, (160, 90))
    i += 1
rows = []
for a, b, s in wins:
    ims = []
    for f in range(a, b, s):
        im = need[f].copy(); cv2.putText(im, f'{f} {f/25:.2f}', (2, 86), 0, 0.35, (0, 255, 255), 1); ims.append(im)
    while len(ims) < 12: ims.append(np.zeros_like(ims[0]))
    rows.append(np.hstack(ims[:12]))
cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 80])
