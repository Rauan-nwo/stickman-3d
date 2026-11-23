# -*- coding: utf-8 -*-
"""energy.py — динамика аниматика L003 против конкурента (Paper Billions) ТЕМ ЖЕ детектором, что в competitor/dynamics.md.

  python -I production/L003/animatic/energy.py [video.mp4] [--dyn <папка с comp.npz / final.json конкурента>]

Инструменты — production/L001/dynamics/tools/analyze.py (покадровый анализ -> npz) и функции analyse/summary из
production/L003/competitor/dynamics/final.py. Индекс энергии = среднее (склейки/мин, события/мин, скорость камеры), каждое
нормировано на среднее конкурента по всему его ролику (как в dynamics.md). Главы сопоставлены по смыслу: 0 хук ↔ его 0;
2 Bets ↔ его 1; 3 One Man ↔ 2; 4 Accountant ↔ 3; 6 Founder ↔ 4; 5 Tuesday и 8 финал ↔ 5; 1 Twelve Days и 7 Wants Him Back — новые
(сравнение с его средним по истории без рекламы, 1.05). Пишет animatic/out/energy.json."""
import json, os, subprocess, sys
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
A = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(os.path.dirname(A)))
TOOLS = os.path.join(REPO, 'production', 'L001', 'dynamics', 'tools'); FIN = os.path.join(REPO, 'production', 'L003', 'competitor', 'dynamics', 'final.py')
args = sys.argv[1:]
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
VID = next((a for a in args if a.endswith('.mp4')), os.path.join(A, 'out', 'animatic_nodebug.mp4'))
DYN = opt('--dyn', r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\b152c445-e562-486b-a94f-48e1541e8783\scratchpad\dyn')
WORK = os.path.join(A, 'tmp', 'dyn'); os.makedirs(WORK, exist_ok=True)
TM = json.load(open(os.path.join(A, 'timing.json'), encoding='utf-8')); SH = TM['shots']

src = open(FIN, encoding='utf-8').read(); src = src[:src.index('res = {}')]
mod = {}; exec(compile(src, 'final_fn', 'exec'), mod)
npz = os.path.join(WORK, 'l003.npz')
if not os.path.exists(npz) or os.path.getmtime(npz) < os.path.getmtime(VID):
    print('analyze.py …', flush=True)
    subprocess.run([sys.executable, os.path.join(TOOLS, 'analyze.py'), VID, npz], check=True)
sj = os.path.join(WORK, 'l003_shots.json')
json.dump({'shots': [{'start': s['start'], 'n': s['n'], 'ch': s['ch'], 'framing': s['framing']} for s in SH], 'trans': []}, open(sj, 'w', encoding='utf-8'))
R = mod['analyse'](npz, sj); S = mod['summary'](R, 'l003')
F = json.load(open(os.path.join(DYN, 'final.json'), encoding='utf-8')); C = F['res']['comp']
comps = lambda r: (np.array(r['cutsec']) * 60, np.array(r['evsec']) * 60, np.array(r['camsec']))
cc, ce, cm = comps(C)
ad = np.zeros(len(cc), bool); ad[336:402] = True; ad[836:] = True          # реклама и аутро конкурента — вне нормы
norm = (cc.mean(), ce.mean(), cm.mean())                                      # как в dynamics.md: среднее по всему ролику
E = lambda c, e, m: (c / norm[0] + e / norm[1] + m / norm[2]) / 3
EC = E(cc, ce, cm); ac, ae, am = comps(R); EA = E(ac, ae, am)
seg = lambda x, a, b: x[int(a):max(int(a) + 1, int(b))]
nch = max(s['ch'] for s in SH) + 1
b = [min(s['start'] for s in SH if s['ch'] == c) for c in range(nch)] + [len(EA)]
CB = {0: (0, 88), 2: (88, 221), 3: (221, 336), 4: (402, 546), 6: (546, 709), 5: (709, 836), 8: (709, 836)}
TARGET = {0: 1.34 * 1.1, 2: 1.21, 3: 1.46, 4: 1.21, 6: 1.0, 5: .9, 8: .9, 1: 1.15, 7: 1.15}
rows = []
for c in range(nch):
    a0, a1 = b[c], b[c + 1]; cb = CB.get(c)
    rows.append(dict(ch=c, title=next(s['chTitle'] for s in SH if s['ch'] == c), start=round(a0, 1), dur=round(a1 - a0, 1),
                     l003=round(float(seg(EA, a0, a1).mean()), 2), comp=round(float(seg(EC, *cb).mean()), 2) if cb else None, target=round(TARGET[c], 2),
                     cut=round(float(seg(ac, a0, a1).mean()), 1), ev=round(float(seg(ae, a0, a1).mean()), 1), cam=round(float(seg(am, a0, a1).mean()), 1)))
story = ~ad[:len(EC)]
hook = dict(energy=round(float(EA[:30].mean()), 2), cuts=round(float(ac[:30].mean()), 1), events=round(float(ae[:30].mean()), 1))
k = 30; roll = np.convolve(EA, np.ones(k) / k, 'valid'); wmin = int(np.argmin(roll))
tot = dict(l003=round(float(EA.mean()), 2), comp_story=round(float(EC[story].mean()), 2), cuts_min=round(float(ac.mean()), 1),
           events_min=round(float(ae.mean()), 1), slowest30=dict(at=wmin, energy=round(float(roll[wmin]), 2)), hook=hook)
json.dump(dict(summary=S, rows=rows, total=tot), open(os.path.join(A, 'out', 'energy.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(S, ensure_ascii=False, indent=1))
print('| Гл. | старт | с | L003 | цель | конкурент | склейки/мин | события/мин | камера %/с |'); print('|---|---|---|---|---|---|---|---|---|')
for r in rows: print(f"| {r['ch']}. {r['title']} | {int(r['start'] // 60)}:{r['start'] % 60:04.1f} | {r['dur']:.0f} | {r['l003']:.2f} | {r['target']:.2f} | {r['comp'] if r['comp'] is not None else '—'} | {r['cut']} | {r['ev']} | {r['cam']} |")
print(json.dumps(tot, ensure_ascii=False))
