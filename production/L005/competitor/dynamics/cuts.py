"""Склейки L005-конкурента (Investigate Money: сток, архив, графики + наплывы). Копия L004/cuts.py, пути L005.
1) жёсткие: кандидаты ffmpeg scene>0.3 (dyn/scene.log, showinfo) + скачки diff из comp.npz; склейка, если корреляция
   миниатюр за 1-2 кадра до/после < THR (как в L003);
2) наплывы (dissolve) и уходы в чёрное/белое: кадр i — линейная смесь кадров i-k и i+k (k = 3..12), концы разные
   (corr < 0.45) и стабильны, смесь объясняет кадр заметно лучше любого конца; центр перехода = склейка.
usage: python -I cuts.py [--fps 25] [--thr 0.55] [--drop f1,f2] [--add f1,f2]
--drop / --add — номера кадров, исправленные глазами по контактным листам.
-> dyn/comp_cuts_final.txt (кадры), dyn/cuts_sec2.txt (секунды), dyn/cut_cands.json (кандидаты), dyn/cut_kinds.json"""
import numpy as np, json, re, sys
S = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\7209eaea-6771-400e-a351-ca52d71d2672\scratchpad\l005_comp'
args = sys.argv[1:]
opt = lambda k, d: type(d)(args[args.index(k) + 1]) if k in args else d
FPS = opt('--fps', 25); THR = opt('--thr', 0.55)
drop = {int(x) for x in opt('--drop', '').split(',') if x}; add = {int(x) for x in opt('--add', '').split(',') if x}
d = np.load(S + r'\dyn\comp.npz'); df = d['diff']; th = d['thumbs'].astype(np.float32); N = len(df)
sc = [float(m) for m in re.findall(r'pts_time:([\d.]+)', open(S + r'\dyn\scene.log', encoding='utf8', errors='ignore').read())]
open(S + r'\dyn\cuts_sec.txt', 'w').write('\n'.join(f'{x:.3f}' for x in sc))
ff = [int(round(x * FPS)) for x in sc]
cand = set(ff)
for i in range(1, N - 1):
    loc = max(np.median(df[max(0, i - 6):i]), np.median(df[i + 1:i + 7]), 1)
    if df[i] > 12 and df[i] > 4 * loc: cand.add(i)


def nz(x): x = x - x.mean(); return x / (x.std() + 1e-6)


TN = np.stack([nz(t) for t in th])
def corr(a, b): return float((TN[a] * TN[b]).mean())


hard = []; allc = []
for i in sorted(cand):
    if i < 3 or i > N - 4: continue
    c = min(corr(i - 2, i + 2), corr(i - 1, i + 1))
    allc.append(dict(f=i, t=round(i / FPS, 2), corr=round(c, 3), diff=round(float(df[i]), 1), ff=i in ff))
    if c < THR: hard.append(i)

# --- dissolves / dips ---
flat = th.reshape(N, -1)
diss = []
for k in (3, 5, 8, 12):
    for i in range(k + 4, N - k - 4):
        a, b = i - k, i + k
        if corr(a, b) > 0.45: continue
        if corr(a, a - 3) < 0.8 or corr(b, b + 3) < 0.8: continue          # концы — стабильные кадры
        M = np.stack([flat[a], flat[b], np.ones(flat.shape[1])], 1)
        c, *_ = np.linalg.lstsq(M, flat[i], rcond=None)
        e = np.abs(M @ c - flat[i]).mean()
        ea = np.abs(flat[i] - flat[a]).mean(); eb = np.abs(flat[i] - flat[b]).mean()
        if 0.2 < c[0] < 0.8 and 0.2 < c[1] < 0.8 and e < 0.55 * min(ea, eb) and e < 8:
            diss.append((i, k, abs(c[0] - c[1])))
diss.sort()
groups = []
for i, k, bal in diss:
    if groups and i - groups[-1][-1][0] <= 6: groups[-1].append((i, k, bal))
    else: groups.append([(i, k, bal)])
dcuts = [min(g, key=lambda x: x[2])[0] for g in groups]
# dips through black / white
L = d['luma']; dips = []
for i in range(4, N - 4):
    if (L[i] < 8 and L[i] == L[max(0, i - 6):i + 7].min() and L[max(0, i - 10)] > 25 and L[min(N - 1, i + 10)] > 25):
        dips.append(i)
dg = []
for i in dips:
    if dg and i - dg[-1][-1] <= 3: dg[-1].append(i)
    else: dg.append([i])
dips = [g[len(g) // 2] for g in dg]
kind = {}
for i in hard: kind[i] = 'hard'
for i in dcuts:
    if not any(abs(i - j) <= 8 for j in kind): kind[i] = 'dissolve'
for i in dips:
    if not any(abs(i - j) <= 8 for j in kind): kind[i] = 'dip'
for i in add: kind[i] = kind.get(i, 'manual')
for i in drop: kind.pop(i, None)
out = []
for i in sorted(kind):
    if out and i - out[-1] <= 4 and i not in add: kind.pop(i); continue
    out.append(i)
print('ffmpeg', len(ff), 'cand', len(cand), 'hard', len(hard), 'diss', len(dcuts), 'dips', len(dips), 'cuts', len(out),
      'cpm', round(len(out) / (N / FPS / 60), 2))
json.dump(allc, open(S + r'\dyn\cut_cands.json', 'w'))
json.dump({str(i): kind[i] for i in out}, open(S + r'\dyn\cut_kinds.json', 'w'))
open(S + r'\dyn\comp_cuts_final.txt', 'w').write('\n'.join(map(str, out)))
open(S + r'\dyn\cuts_sec2.txt', 'w').write('\n'.join(f'{i/FPS:.3f}' for i in out))
