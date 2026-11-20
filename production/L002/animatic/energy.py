# -*- coding: utf-8 -*-
"""energy.py — индекс энергии аниматика L002 по главам против конкурента и L001 + проверка мерцания.

  python -I production/L002/animatic/energy.py [video] [--dyn <папка dyn с comp.npz/final.json>] [--work <папка для кэша>]

Инструменты — production/L001/dynamics/tools: analyze.py (покадровый анализ видео -> npz), функции final.py (analyse: склейки,
рывки/появления/вспышки, скорость камеры по секундам). Индекс энергии = среднее трёх компонент (склейки/мин, события/мин,
скорость камеры), каждая нормирована на среднее конкурента — как energy_ch.py / film_energy.py L001.
Сопоставление глав (у L002 свой сюжет, кадр в кадр с конкурентом его не сравнить): по роли — холодное начало (гл. 0) ↔ гл. 0
конкурента/L001, кабинет ведущего (гл. 1) ↔ гл. 1, финальный кабинет (гл. 8) ↔ последняя глава; середина (гл. 2–7) ↔ середина
конкурента/L001, порезанная в тех же пропорциях, что главы L002.
Мерцание (wiki/craft/stickman-noir.md, разд. 7): средняя яркость кадра, медиана |Δ| между соседними кадрами < 0.3 на спокойных
планах (без вип-пана, без засвета/вспышки, края плана и окна ±0.3 с вокруг рывков и событий не считаем).
Пишет animatic/out/energy.json и production/L002/out/dynamics_curve.png."""
import json, os, subprocess, sys
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
A = os.path.dirname(os.path.abspath(__file__)); L2 = os.path.dirname(A); REPO = os.path.dirname(os.path.dirname(L2))
TOOLS = os.path.join(REPO, 'production', 'L001', 'dynamics', 'tools')
args = sys.argv[1:]
def opt(k, dflt):
    return args[args.index(k) + 1] if k in args else dflt
VID = next((a for a in args if a.endswith('.mp4')), os.path.join(A, 'out', 'animatic_nodebug.mp4'))
DYN = opt('--dyn', r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\6b93721b-4d73-44f7-bee9-2a1409fa5259\scratchpad\dyn')
WORK = opt('--work', os.path.join(A, 'tmp', 'dyn')); os.makedirs(WORK, exist_ok=True)
TM = json.load(open(os.path.join(A, 'timing.json'), encoding='utf-8')); SH = TM['shots']; FPS = 30

# --- функции анализа final.py (без его хвоста, который пересчитывает всё)
src = open(os.path.join(TOOLS, 'final.py'), encoding='utf-8').read(); src = src[:src.index('res = {}')]
mod = {}; exec(compile(src, 'final_fn', 'exec'), mod)
npz = os.path.join(WORK, 'l002.npz')
if not os.path.exists(npz) or os.path.getmtime(npz) < os.path.getmtime(VID):
    print('analyze.py …', flush=True)
    subprocess.run([sys.executable, os.path.join(TOOLS, 'analyze.py'), VID, npz], check=True, capture_output=True)
sj = os.path.join(WORK, 'l002_shots.json')
json.dump({'shots': [{'start': s['start'], 'n': s['n'], 'ch': s['ch'], 'framing': s['framing']} for s in SH], 'trans': []}, open(sj, 'w', encoding='utf-8'))
R = mod['analyse'](npz, sj)
F = json.load(open(os.path.join(DYN, 'final.json'), encoding='utf-8'))
C, LA = F['res']['comp'], F['res']['anim']
comps = lambda r: (np.array(r['cutsec']) * 60, np.array(r['evsec']) * 60, np.array(r['camsec']))
cc, ce, cm = comps(C); norm = (cc.mean(), ce.mean(), cm.mean())
E = lambda c, e, m: (c / norm[0] + e / norm[1] + m / norm[2]) / 3
EC, EA, EL = E(cc, ce, cm), E(*comps(R)), E(*comps(LA))
ac, ae, am = comps(R); lc, le, lm = comps(LA)

# --- границы глав (секунды)
nch = max(s['ch'] for s in SH) + 1
b2 = [min(s['start'] for s in SH if s['ch'] == c) for c in range(nch)] + [len(EA)]
comp_b = [0, 37.2, 53, 268, 364, 435, 549, 724, 954, 1037, 1181, len(EC)]           # сюжетные отрезки конкурента (energy_ch.py L001)
LJ = json.load(open(os.path.join(DYN, 'anim_shots.json'), encoding='utf-8'))['shots']   # L001-аниматик, по которому посчитан final.json
nl = max(s['ch'] for s in LJ) + 1
l1_b = [min(s['start'] for s in LJ if s['ch'] == c) for c in range(nl)] + [len(EL)]
def mapped(bounds):     # отрезки другой ленты под главы L002: гл. 0, 1 и последняя — по роли, середина — в пропорциях L002
    mid0, mid1 = bounds[2], bounds[-2]; w = np.array([b2[c + 1] - b2[c] for c in range(2, nch - 1)], float); cut = mid0 + np.concatenate([[0], np.cumsum(w) / w.sum()]) * (mid1 - mid0)
    return [(bounds[0], bounds[1]), (bounds[1], bounds[2])] + [(cut[i], cut[i + 1]) for i in range(len(w))] + [(bounds[-2], bounds[-1])]
seg = lambda x, a, b: x[int(a):max(int(a) + 1, int(b))]
CM, LM = mapped(comp_b), mapped(l1_b)
titles = {s['ch']: s['chTitle'] for s in SH}
rows = []
for c in range(nch):
    a, b = b2[c], b2[c + 1]
    rows.append(dict(ch=c, title=titles[c], start=round(a, 1), dur=round(b - a, 1), l002=round(float(seg(EA, a, b).mean()), 2),
                     comp=round(float(seg(EC, *CM[c]).mean()), 2), l001=round(float(seg(EL, *LM[c]).mean()), 2),
                     cut=round(float(seg(ac, a, b).mean()), 1), ev=round(float(seg(ae, a, b).mean()), 1), cam=round(float(seg(am, a, b).mean()), 1),
                     comp_cut=round(float(seg(cc, *CM[c]).mean()), 1), comp_ev=round(float(seg(ce, *CM[c]).mean()), 1), comp_cam=round(float(seg(cm, *CM[c]).mean()), 1)))
tot = dict(l002=round(float(EA.mean()), 2), comp=round(float(EC.mean()), 2), l001=round(float(EL.mean()), 2))

# --- мерцание: средняя яркость кадра
d = np.load(npz); luma = d['luma'].astype(float); dl = np.abs(np.diff(luma, prepend=luma[0]))
calm, bad = [], []
for s in SH:
    if s.get('whip') or s['loc'] == 'T-title' or 'засвет' in s['event'] or 'вспышк' in s['event']: continue
    f0, f1 = round(s['start'] * FPS) + 4, round(s['end'] * FPS) - 4
    if f1 - f0 < 10: continue
    m = np.ones(f1 - f0, bool)
    for t in [s.get('snap')] + [e['t'] for e in s.get('ev', [])] + [x['t'] for x in s.get('snaps', [])]:
        if t is None: continue
        k = round((s['start'] + t) * FPS) - f0; m[max(0, k - 9):max(0, k + 9)] = False
    if m.sum() < 8: continue
    med = float(np.median(dl[f0:f1][m])); calm.append((s['n'], med))
    if med >= .3: bad.append((s['n'], s['loc'], s['framing'], round(med, 3)))
meds = np.array([m for _, m in calm])
flick = dict(shots=len(calm), median=round(float(np.median(meds)), 3), p95=round(float(np.percentile(meds, 95)), 3), max=round(float(meds.max()), 3), over=bad)
json.dump(dict(rows=rows, total=tot, norm=norm, flicker=flick, mapping='гл. 0, 1, последняя — по роли; середина — пропорционально'),
          open(os.path.join(A, 'out', 'energy.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print('| Гл. | старт | с | L002 | конкурент | L001 | L002 − конк. | склейки/мин L002 / конк. | события/мин L002 / конк. | камера %/с L002 / конк. |')
print('|---|---|---|---|---|---|---|---|---|---|')
for r in rows:
    print(f"| {r['ch']}. {r['title']} | {int(r['start'] // 60)}:{r['start'] % 60:04.1f} | {r['dur']:.0f} | {r['l002']:.2f} | {r['comp']:.2f} | {r['l001']:.2f} | {r['l002'] - r['comp']:+.2f} |"
          f" {r['cut']:.1f} / {r['comp_cut']:.1f} | {r['ev']:.1f} / {r['comp_ev']:.1f} | {r['cam']:.1f} / {r['comp_cam']:.1f} |")
print(f"| весь ролик | | {len(EA)} | {tot['l002']:.2f} | {tot['comp']:.2f} | {tot['l001']:.2f} | {tot['l002'] - tot['comp']:+.2f} | | | |")
print('мерцание:', json.dumps(flick, ensure_ascii=False))

# --- график: кривая энергии (скользящее среднее 30 с) на общей шкале «доля ролика» + столбцы по главам
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
def roll(x, k=30):
    p = np.pad(x, k // 2, mode='edge'); return np.convolve(p, np.ones(k) / k, 'valid')[:len(x)]
fig, (ax, bx) = plt.subplots(2, 1, figsize=(15, 9), gridspec_kw=dict(height_ratios=[3, 2]))
for x, lab, col in [(EC, 'конкурент', '#888888'), (EL, 'L001 (аниматик)', '#5b8bd0'), (EA, 'L002 (аниматик)', '#e0702a')]:
    ax.plot(np.linspace(0, 1, len(x)), roll(x), label=lab, color=col, lw=2.2 if lab.startswith('L002') else 1.5)
for c in range(nch): ax.axvline(b2[c] / len(EA), color='#e0702a', alpha=.25, lw=1); ax.text(b2[c] / len(EA) + .003, ax.get_ylim()[1] if False else 2.35, f'{c}', color='#e0702a', fontsize=9)
ax.axhline(1, color='k', lw=.6, ls=':'); ax.set_ylim(0, 2.5); ax.set_xlim(0, 1); ax.set_xlabel('доля ролика (вертикали — главы L002)'); ax.set_ylabel('индекс энергии (1 = среднее конкурента)')
ax.legend(loc='upper right'); ax.set_title('L002: энергия аниматика против конкурента и L001 (скользящее 30 с)')
xs = np.arange(nch); wd = .27
bx.bar(xs - wd, [r['comp'] for r in rows], wd, label='конкурент', color='#888888'); bx.bar(xs, [r['l001'] for r in rows], wd, label='L001', color='#5b8bd0'); bx.bar(xs + wd, [r['l002'] for r in rows], wd, label='L002', color='#e0702a')
bx.set_xticks(xs); bx.set_xticklabels([f"{r['ch']}. {r['title']}" for r in rows], fontsize=9); bx.axhline(1, color='k', lw=.6, ls=':'); bx.set_ylabel('по главам'); bx.legend(fontsize=9)
plt.tight_layout(); out = os.path.join(L2, 'out', 'dynamics_curve.png'); plt.savefig(out, dpi=110); print(out)
