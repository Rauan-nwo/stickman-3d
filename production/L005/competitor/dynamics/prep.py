"""L005 (Investigate Money, серебро Хантов, sAABDnmn29Y). vtt -> cues/words json; shot list -> contact sheets (start/mid/end per shot) with words.
usage: python -I prep.py [cuts_sec.txt] [--fps 25] [--long 6]
Без аргумента — только cues.json / words.json. С файлом склеек (секунды) — листы sheets/sNN.jpg (по 16 планов)
и разложенные длинные планы sheets/long_NNN.jpg (> --long с, кадр каждые ~1 с)."""
import re, json, sys, os
import numpy as np, cv2
L = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\7209eaea-6771-400e-a351-ca52d71d2672\scratchpad\l005_comp'
DYN = L + r'\dyn'; SH = L + r'\sheets'
args = sys.argv[1:]
opt = lambda k, d: type(d)(args[args.index(k) + 1]) if k in args else d
FPS = opt('--fps', 25); LONG = opt('--long', 6.0)
pos = [a for i, a in enumerate(args) if not a.startswith('--') and (i == 0 or not args[i - 1].startswith('--'))]


def ts(t):
    h, m, s = t.split(':'); return int(h) * 3600 + int(m) * 60 + float(s)


txt = open(L + r'\sAABDnmn29Y\video.en.vtt', encoding='utf8').read()
cues = []
for m in re.finditer(r'(\d\d:\d\d:\d\d\.\d+) --> (\d\d:\d\d:\d\d\.\d+)[^\n]*\n(.+?)(?:\n\n|\Z)', txt, re.S):
    cues.append(dict(a=ts(m[1]), b=ts(m[2]), t=' '.join(re.sub(r'<[^>]+>', '', m[3]).split())))
json.dump(cues, open(DYN + r'\cues.json', 'w', encoding='utf8'), ensure_ascii=False)
# words from en-orig (auto captions with word timing)
o = open(L + r'\sAABDnmn29Y\video.en-orig.vtt', encoding='utf8').read()
words = []
hdr = 0
for ln in o.splitlines():
    mh = re.match(r'(\d\d:\d\d:\d\d\.\d+) -->', ln)
    if mh: hdr = ts(mh[1]); continue
    if '<00:' not in ln: continue
    parts = re.split(r'<(\d\d:\d\d:\d\d\.\d+)>', ln)
    cur = hdr
    for i, p in enumerate(parts):
        if i % 2 == 1: cur = ts(p); continue
        w = re.sub(r'<[^>]+>', '', p).strip()
        for ww in w.split(): words.append((cur, ww))
json.dump(words, open(DYN + r'\words.json', 'w', encoding='utf8'))
print(len(cues), 'cues', len(words), 'words')
if not pos: sys.exit()
cuts = [float(x) for x in open(pos[0]).read().split()]
cap = cv2.VideoCapture(L + r'\sAABDnmn29Y\video.mp4')
NF = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); dur = NF / FPS
st = [0.0] + cuts; en = cuts + [dur]


def say(t):
    ws = [w for a, w in words if t - 1.2 <= a <= t + 0.3]
    return ' '.join(ws[-5:])


def tri(a, b): return [a + 0.08, (a + b) / 2, max(a + 0.08, b - 0.12)]


def lng(a, b):
    n = int(min(12, max(6, round(b - a)))); return [a + 0.1 + (b - a - 0.25) * k / (n - 1) for k in range(n)]


need = set()
for a, b in zip(st, en):
    for t in tri(a, b): need.add(int(t * FPS))
    if b - a > LONG:
        for t in lng(a, b): need.add(int(t * FPS))
FR = {}; i = 0
while True:
    ok = cap.grab()
    if not ok: break
    if i in need:
        _, f = cap.retrieve(); FR[i] = cv2.resize(f, (320, 180))
    i += 1


def frame(t):
    return FR.get(int(t * FPS), np.zeros((180, 320, 3), np.uint8)).copy()


def label(f, txt1, txt2):
    cv2.rectangle(f, (0, 0), (320, 34), (0, 0, 0), -1)
    cv2.putText(f, txt1, (4, 14), 0, 0.45, (0, 255, 255), 1)
    cv2.putText(f, txt2[:48], (4, 30), 0, 0.38, (255, 255, 255), 1)
    return f


os.makedirs(SH, exist_ok=True)
per = 16; sheet = 0
for k in range(0, len(st), per):
    rows = []
    for i in range(k, min(k + per, len(st))):
        a, b = st[i], en[i]
        rows.append(np.hstack([label(frame(t), f'#{i+1} {t:.1f}s', say(t)) for t in tri(a, b)]))
    while len(rows) % 2: rows.append(np.zeros_like(rows[0]))
    Lr = rows[0::2]; Rr = rows[1::2]
    img = np.vstack([np.hstack([l, np.full((180, 8, 3), 255, np.uint8), r]) for l, r in zip(Lr, Rr)])
    cv2.imwrite(SH + rf'\s{sheet:02d}.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 80]); sheet += 1
# длинные планы: строки по 6 кадров (каждые ~1 с), 8 строк на лист -> sheets/longNN.jpg
lrows = []
for i, (a, b) in enumerate(zip(st, en)):
    if b - a <= LONG: continue
    fr = [cv2.resize(label(frame(t), f'#{i+1} {t:.1f}s', say(t)), (256, 144)) for t in lng(a, b)]
    while len(fr) % 6: fr.append(np.zeros_like(fr[0]))
    for r in range(0, len(fr), 6): lrows.append(np.hstack(fr[r:r + 6]))
    lrows.append(np.full((6, 256 * 6, 3), 255, np.uint8))
nl = 0
for k in range(0, len(lrows), 16):
    cv2.imwrite(SH + rf'\long{nl:02d}.jpg', np.vstack(lrows[k:k + 16]), [cv2.IMWRITE_JPEG_QUALITY, 82]); nl += 1
json.dump(dict(st=st, en=en, fps=FPS), open(DYN + r'\shots.json', 'w'))
print('sheets', sheet, 'long', nl)
