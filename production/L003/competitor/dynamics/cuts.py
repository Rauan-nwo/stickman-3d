import numpy as np, json
S = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\b152c445-e562-486b-a94f-48e1541e8783\scratchpad'
d = np.load(S + r'\dyn\comp.npz'); df = d['diff']; th = d['thumbs'].astype(np.float32); N = len(df)
ff = [int(round(float(x) * 30)) for x in open(S + r'\dyn\cuts_sec.txt').read().split()]
cand = set(ff)
for i in range(1, N - 1):
    loc = max(np.median(df[max(0, i - 6):i]), np.median(df[i + 1:i + 7]), 1)
    if df[i] > 12 and df[i] > 4 * loc: cand.add(i)
def nz(x): x = x - x.mean(); return x / (x.std() + 1e-6)
def corr(a, b): return float((nz(th[a]) * nz(th[b])).mean())
keep = []
for i in sorted(cand):
    if i < 3 or i > N - 4: continue
    c = min(corr(i - 2, i + 2), corr(i - 1, i + 1))
    if c < 0.55: keep.append((i, c))
out = []
for i, c in keep:
    if out and i - out[-1] <= 5: continue
    out.append(i)
print('cand', len(cand), 'cuts', len(out), 'cpm', len(out) / (N / 30 / 60))
open(S + r'\dyn\comp_cuts_final.txt', 'w').write('\n'.join(map(str, out)))
open(S + r'\dyn\cuts_sec2.txt', 'w').write('\n'.join(f'{i/30:.3f}' for i in out))
