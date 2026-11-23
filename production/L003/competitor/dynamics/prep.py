"""vtt -> cues json; shot list -> contact sheets (start/mid/end per shot) with words."""
import re, json, sys, subprocess, os
import numpy as np, cv2
R = r'C:\dev\projects\youtube-video\raw\donors\2026-11-23-paperbillions-nvidia-without-jensen'
S = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\b152c445-e562-486b-a94f-48e1541e8783\scratchpad'
def ts(t):
    h, m, s = t.split(':'); return int(h) * 3600 + int(m) * 60 + float(s)
txt = open(R + r'\video.en.vtt', encoding='utf8').read()
cues = []
for m in re.finditer(r'(\d\d:\d\d:\d\d\.\d+) --> (\d\d:\d\d:\d\d\.\d+)[^\n]*\n(.+?)(?:\n\n|\Z)', txt, re.S):
    cues.append(dict(a=ts(m[1]), b=ts(m[2]), t=' '.join(m[3].split())))
json.dump(cues, open(S + r'\l3\cues.json', 'w', encoding='utf8'), ensure_ascii=False)
# words from en-orig
o = open(R + r'\video.en-orig.vtt', encoding='utf8').read()
words = []
hdr = 0
for ln in o.splitlines():
    mh = re.match(r'(\d\d:\d\d:\d\d\.\d+) -->', ln)
    if mh: hdr = ts(mh[1]); continue
    if '<00:' not in ln: continue
    line = ln; t0 = hdr
    parts = re.split(r'<(\d\d:\d\d:\d\d\.\d+)>', line)
    cur = t0
    for i, p in enumerate(parts):
        if i % 2 == 1: cur = ts(p); continue
        w = re.sub(r'<[^>]+>', '', p).strip()
        for ww in w.split(): words.append((cur, ww))
json.dump(words, open(S + r'\l3\words.json', 'w', encoding='utf8'))
print(len(cues), 'cues', len(words), 'words')
if len(sys.argv) < 2: sys.exit()
cuts = [float(x) for x in open(sys.argv[1]).read().split()]
dur = 25808 / 30
st = [0.0] + cuts; en = cuts + [dur]
def say(t):
    ws = [w for a, w in words if t - 1.2 <= a <= t + 0.3]
    return ' '.join(ws[-5:])
need = set()
for a, b in zip(st, en):
    for t in [a + 0.1, (a + b) / 2, max(a + 0.1, b - 0.15)]: need.add(int(t * 30))
cap = cv2.VideoCapture(R + r'\video.mp4'); FR = {}; i = 0
while True:
    ok = cap.grab()
    if not ok: break
    if i in need:
        _, f = cap.retrieve(); FR[i] = cv2.resize(f, (320, 180))
    i += 1
def frame(t):
    return FR.get(int(t * 30), np.zeros((180, 320, 3), np.uint8)).copy()
os.makedirs(S + r'\l3\sheets', exist_ok=True)
per = 16; sheet = 0
for k in range(0, len(st), per):
    rows = []
    for i in range(k, min(k + per, len(st))):
        a, b = st[i], en[i]
        ts3 = [a + 0.1, (a + b) / 2, max(a + 0.1, b - 0.15)]
        fr = [frame(t) for t in ts3]
        for f, t in zip(fr, ts3):
            cv2.rectangle(f, (0, 0), (320, 34), (0, 0, 0), -1)
            cv2.putText(f, f'#{i+1} {t:.1f}s', (4, 14), 0, 0.45, (0, 255, 255), 1)
            cv2.putText(f, say(t)[:48], (4, 30), 0, 0.38, (255, 255, 255), 1)
        rows.append(np.hstack(fr))
    while len(rows) % 2: rows.append(np.zeros_like(rows[0]))
    L = rows[0::2]; Rr = rows[1::2]
    img = np.vstack([np.hstack([l, np.full((180, 8, 3), 255, np.uint8), r]) for l, r in zip(L, Rr)])
    cv2.imwrite(S + rf'\l3\sheets\s{sheet:02d}.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 80]); sheet += 1
json.dump(dict(st=st, en=en), open(S + r'\l3\shots.json', 'w'))
print('sheets', sheet)
