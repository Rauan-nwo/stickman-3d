"""L005: второй проход склеек — переходы, которые не видит детектор жёстких склеек и наплывов cuts.py:
засветка (light leak / белая вспышка), вип-размытие, наплыв с движением, уход в чёрное.
Окно: кадры a=i-k и b=i+k (k = 4, 6, 9, 12, 16) — разные сцены (corr < 0.35), концы стабильны (corr(a, a-3) > 0.75,
corr(b, b+3) > 0.75), между a и b нет склейки из cuts.py. Центр перехода — кадр с максимальной разницей с обоими концами
(в группе кандидатов). Кандидаты проверяются глазами по полоскам strips/tNN.jpg (7 кадров от i-k-3 до i+k+3).
usage: python -I trans2.py [--fps 25] -> dyn/trans2_cands.json + strips/*.jpg"""
import json, sys, os, numpy as np, cv2
S = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\7209eaea-6771-400e-a351-ca52d71d2672\scratchpad\l005_comp'
args = sys.argv[1:]
FPS = int(args[args.index('--fps') + 1]) if '--fps' in args else 25
d = np.load(S + r'\dyn\comp.npz'); th = d['thumbs'].astype(np.float32); N = len(th)
cuts = sorted(int(x) for x in open(S + r'\dyn\comp_cuts_final.txt').read().split())


def nz(x): x = x - x.mean(); return x / (x.std() + 1e-6)


TN = np.stack([nz(t) for t in th]).reshape(N, -1)
def corr(a, b): return float((TN[a] * TN[b]).mean())


cutarr = np.array(cuts)
def has_cut(a, b): return bool(((cutarr > a - 2) & (cutarr < b + 3)).any())


hits = []
for k in (4, 6, 9, 12, 16):
    for i in range(k + 4, N - k - 4, 1):
        a, b = i - k, i + k
        if corr(a, b) > 0.35: continue
        if corr(a, a - 3) < 0.75 or corr(b, b + 3) < 0.75: continue
        if has_cut(a, b): continue
        hits.append((i, k))
hits.sort()
groups = []
for i, k in hits:
    if groups and i - groups[-1][-1][0] <= 8: groups[-1].append((i, k))
    else: groups.append([(i, k)])
cands = []
for g in groups:
    a = min(i - k for i, k in g); b = max(i + k for i, k in g)
    lo = min(i for i, _ in g); hi = max(i for i, _ in g)
    best = max(range(lo, hi + 1), key=lambda j: min(1 - corr(j, a), 1 - corr(j, b)) + 0 * j)
    cands.append(dict(f=best, t=round(best / FPS, 2), a=a, b=b, n=len(g)))
json.dump(cands, open(S + r'\dyn\trans2_cands.json', 'w'))
print('candidates', len(cands))
# strips
cap = cv2.VideoCapture(S + r'\sAABDnmn29Y\video.mp4')
need = {}
for ci, c in enumerate(cands):
    fr = np.linspace(c['a'] - 3, c['b'] + 3, 7).round().astype(int)
    c['strip'] = [int(x) for x in fr]
    for x in fr: need[int(x)] = None
i = 0
while True:
    ok = cap.grab()
    if not ok: break
    if i in need:
        _, f = cap.retrieve(); need[i] = cv2.resize(f, (200, 112))
    i += 1
os.makedirs(S + r'\strips', exist_ok=True)
rows = []
for ci, c in enumerate(cands):
    ims = []
    for x in c['strip']:
        im = need.get(x)
        im = np.zeros((112, 200, 3), np.uint8) if im is None else im.copy()
        ims.append(im)
    row = np.hstack(ims)
    hdr = np.zeros((18, row.shape[1], 3), np.uint8)
    cv2.putText(hdr, f"T{ci:03d} f{c['f']} {c['t']:.2f}s  ({c['a']/FPS:.2f}-{c['b']/FPS:.2f})", (4, 13), 0, 0.45, (0, 255, 255), 1)
    rows.append(np.vstack([hdr, row]))
for k in range(0, len(rows), 12):
    cv2.imwrite(S + rf'\strips\t{k // 12:02d}.jpg', np.vstack(rows[k:k + 12]), [cv2.IMWRITE_JPEG_QUALITY, 80])
json.dump(cands, open(S + r'\dyn\trans2_cands.json', 'w'))
print('strips', (len(rows) + 11) // 12)
