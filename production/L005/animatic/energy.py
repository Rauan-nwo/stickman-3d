# -*- coding: utf-8 -*-
"""energy.py — динамика аниматика L005 против конкурента (Investigate Money sAABDnmn29Y) ТЕМ ЖЕ детектором, что в competitor/dynamics.md.

  python -I production/L005/animatic/energy.py [video.mp4] [--dyn <папка с final.json и energy_ch.json конкурента>]

Инструменты — production/L001/dynamics/tools/analyze.py (покадровый анализ -> npz) и analyse/summary из production/L005/competitor/dynamics/final.py
(analyse(npz, shots_json, fps)). Энергия — в ЕГО единицах: (склейки/мин / 25.65 + события/мин / 28.24 + камера %/с / 8.92) / 3 (нормы — energy_ch.json).
Наши отрезки и его главы — competitor/dynamics/targets.json (границы по нашей озвучке; гл. 4, 5, 6 поделены на части).
Цели — решение Рауана 2026-11-25 («наша подача»): доля от энергии его сопоставленной главы, своя у каждой главы (TARGET ниже); в среднем по ролику ≥ 1.1×.
Зоны вне порога: передышка 340.8–380.0, пауза 533.575–538.375, финальный вопрос гл. 14 (timing.json finalQ — до конца).
Скользящая энергия — окно 30 с с краевым дополнением, секунды зон вырезаются из ряда до усреднения; порог — его p10 (0.683) в каждой секунде вне зон.
Пишет animatic/out/energy.json (+ md-таблица для шотлиста) и animatic/out/energy.png (кривая против конкурента)."""
import json, os, subprocess, sys
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
A = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(os.path.dirname(A)))
TOOLS = os.path.join(REPO, 'production', 'L001', 'dynamics', 'tools'); CD = os.path.join(REPO, 'production', 'L005', 'competitor', 'dynamics')
args = sys.argv[1:]
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
VID = next((a for a in args if a.endswith('.mp4')), os.path.join(A, 'out', 'animatic_nodebug.mp4'))
DYN = opt('--dyn', r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\7209eaea-6771-400e-a351-ca52d71d2672\scratchpad\l005_comp\dyn')
WORK = os.path.join(A, 'tmp', 'dyn'); os.makedirs(WORK, exist_ok=True)
TM = json.load(open(os.path.join(A, 'timing.json'), encoding='utf-8')); SH = TM['shots']
TG = json.load(open(os.path.join(CD, 'targets.json'), encoding='utf-8'))
# цель главы — доля от энергии его главы (Рауан 25.11, «наша подача»); 'как у него' — доля 1.1 (его форма), иначе — своя
TARGET = {'0': 1.25, '1': 1.0, '2': 1.1, '3': 1.0, '4a': 1.1, '4b': 1.1, '5a': 1.2, '5b': 1.2, '6b': 1.05, '7': 1.05, '8': 1.15, '9': 1.3, '11': 1.0, '12': .95, '13': 1.25, '14': 1.1}
WHY = {'0': 'наша: хук выше его', '1': 'наша: тепло (3D-пролёт, гэги)', '2': 'как у него', '3': 'наша: объяснение (проезд, гэг)', '4a': 'как у него', '4b': 'как у него',
       '5a': 'наша: пик лихорадки', '5b': 'наша: пик лихорадки', '6b': 'наша: вход «But…»', '7': 'наша: нарастание', '8': 'наша: нарастание', '9': 'наша: главный пик',
       '11': 'наша: ирония', '12': 'наша: спад (долина)', '13': 'наша: его финальный монтаж', '14': 'как у него (до вопроса)'}

src = open(os.path.join(CD, 'final.py'), encoding='utf-8').read(); src = src[:src.index('res = {}')]
mod = {}; exec(compile(src, 'final_fn', 'exec'), mod)
npz = os.path.join(WORK, 'l005.npz')
if not os.path.exists(npz) or os.path.getmtime(npz) < os.path.getmtime(VID):
    print('analyze.py …', flush=True)
    subprocess.run([sys.executable, os.path.join(TOOLS, 'analyze.py'), VID, npz], check=True)
sj = os.path.join(WORK, 'l005_shots.json')
json.dump({'shots': [{'start': s['start'], 'n': s['n'], 'ch': s['ch'], 'framing': s['framing']} for s in SH], 'trans': []}, open(sj, 'w', encoding='utf-8'))
R = mod['analyse'](npz, sj, 30); S = mod['summary'](R, 'l005')
F = json.load(open(os.path.join(DYN, 'final.json'), encoding='utf-8')); C = F['res']['comp']; SC = F['summary']['comp']
EC_J = json.load(open(os.path.join(DYN, 'energy_ch.json'), encoding='utf-8')); NORM = EC_J['norm']
comps = lambda r: (np.array(r['cutsec']) * 60, np.array(r['evsec']) * 60, np.array(r['camsec']))
E = lambda c, e, m: (c / NORM['cut'] + e / NORM['ev'] + m / NORM['cam']) / 3
cc, ce, cm = comps(C); EC = E(cc, ce, cm)
ac, ae, am = comps(R); EA = E(ac, ae, am); N = len(EA)
seg = lambda x, a, b: x[int(a):max(int(a) + 1, int(b))]
fq = TM.get('finalQ') or 688.88
EX = [(340.8, 380.0, 'передышка'), (533.575, 538.375, 'пауза'), (fq, N + 1, 'финальный вопрос')]
ex = np.zeros(N, bool)
for a, b, _ in EX: ex[int(a):int(np.ceil(b))] = True
# скользящая 30 с без секунд зон (как targets.py / dynamics.md): ряд склеен из секунд вне зон, края — дополнение
def roll_pad(x, k=30):
    p = np.pad(x, k // 2, mode='edge'); return np.convolve(p, np.ones(k) / k, 'valid')[:len(x)]
idx = np.where(~ex)[0]; Rr = roll_pad(EA[idx]); roll = np.full(N, np.nan); roll[idx] = Rr
P10 = TG['rolling30_p10']; below = idx[Rr < P10]
# строки глав: targets.json ours (+ деление гл. 14 на «до вопроса» и вопрос)
rows = []
for r in TG['ours']:
    ch = str(r['ch']); a, b = r['a'], r['b']
    if r.get('exempt'): rows.append(dict(ch=ch, title=r['title'], a=a, b=b, exempt=True, l005=round(float(seg(EA, a, b).mean()), 2))); continue
    if ch == '14': b = fq
    our = float(seg(EA, a, b).mean()); his = r['his_energy']; tr = TARGET[ch]
    rows.append(dict(ch=ch, title=r['title'], a=round(a, 1), b=round(b, 1), his_ch=r['his'][0], his=his, target_ratio=tr, target=round(his * tr, 2), l005=round(our, 2),
                     ratio=round(our / his, 2), ok=our >= his * tr - 1e-9, why=WHY[ch], cut=round(float(seg(ac, a, b).mean()), 1), ev=round(float(seg(ae, a, b).mean()), 1),
                     cam=round(float(seg(am, a, b).mean()), 1), roll_min=round(float(np.nanmin(seg(roll, a, b))) if np.isfinite(seg(roll, a, b)).any() else 0, 2)))
rows.append(dict(ch='14q', title='финальный вопрос (зона)', a=round(fq, 1), b=round(N, 1), exempt=True, l005=round(float(seg(EA, fq, N).mean()), 2)))
hook = dict(energy=round(float(EA[:30].mean()), 2), cuts=round(float(ac[:30].mean()), 1), events=round(float(ae[:30].mean()), 1),
            comp_energy=round(float(EC[:30].mean()), 2), comp_cuts=round(float(cc[:30].mean()), 1), comp_events=round(float(ce[:30].mean()), 1))
tot = dict(l005=round(float(EA.mean()), 2), l005_noex=round(float(EA[~ex].mean()), 2), comp=round(float(EC[:int(C['dur'])].mean()), 2),
           cuts_min=round(float(ac.mean()), 1), comp_cuts_min=round(float(cc.mean()), 1), events_min=round(float(ae.mean()), 1), comp_events_min=round(float(ce.mean()), 1),
           roll_min=round(float(np.nanmin(roll)), 2), roll_min_at=int(np.nanargmin(roll)), below=[int(x) for x in below], p10=P10, hook=hook)
ok = lambda x: '✅' if x else '❌'
fm = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
md = ['Замер `animatic/energy.py` по `animatic/out/animatic_nodebug.mp4` тем же детектором, что у конкурента (`competitor/dynamics.md`; энергия в его единицах:',
      '1.0 = его среднее по ролику; нормы 25.65 склейки/мин, 28.24 события/мин, 8.92 %/с). У нас склейки — стыки планов из timing.json, события и камера — детектор.',
      'Цели глав — **наша подача** (решение Рауана 25.11): доля от энергии его сопоставленной главы по нашей кривой эмоций; «как у него» — доля 1.1 (его форма).',
      'В аниматике герои неподвижны (композиция на план): анимацию в кадре даст постановка; энергия здесь — монтаж, события на словах и камера.', '',
      '| | L005 аниматик | конкурент | цель | |', '|---|---|---|---|---|',
      f"| Энергия, весь ролик / вне зон | **{tot['l005']} / {tot['l005_noex']}** | {tot['comp']} | ≥ 1.1 | {ok(tot['l005'] >= 1.1 and tot['l005_noex'] >= 1.1)} |",
      f"| Склеек/мин (у нас — стыки планов) | **{tot['cuts_min']}** | {tot['comp_cuts_min']} | ≥ 28.2 | {ok(tot['cuts_min'] >= 28.2)} |",
      f"| Событий/мин (детектор) | **{tot['events_min']}** | {tot['comp_events_min']} | ≥ 31.1 | {ok(tot['events_min'] >= 31.1)} |",
      f"| Хук 0:00–0:30: энергия / склейки / события | **{hook['energy']} / {hook['cuts']} / {hook['events']}** | {hook['comp_energy']} / {hook['comp_cuts']} / {hook['comp_events']} | выше его | {ok(hook['energy'] > hook['comp_energy'])} |",
      f"| Скользящая 30 с вне зон: минимум | {fm(tot['roll_min_at'])}: **{tot['roll_min']}** | p10 {P10} | ≥ {P10} в каждой секунде | {ok(not len(below))} |",
      f"| Рывков/мин · появлений/мин | {S['snaps_per_min']} · {S['pops_per_min']} | {SC['snaps_per_min']} · {SC['pops_per_min']} | ≥ 12.0 · ≥ 18.2 | {ok(S['snaps_per_min'] >= 12 and S['pops_per_min'] >= 18.2)} |",
      f"| Планов с рывком · доля времени с движением камеры | {S['shots_with_snap']} · {S['cam_move_share_time']} | {SC['shots_with_snap']} · {SC['cam_move_share_time']} | ≥ 0.34 · ≥ 0.88 | {ok(S['shots_with_snap'] >= .34 and S['cam_move_share_time'] >= .88)} |",
      f"| Планов, где камера стоит ≥ 1 с | {S['shots_with_hold1s']} | {SC['shots_with_hold1s']} | ≤ 0.16 | {ok(S['shots_with_hold1s'] <= .16)} |", '',
      '| Гл. | наш трек | подача | его гл. | его энергия | цель (доля) | L005 | доля | | склейки/мин | события/мин | камера %/с | мин. скольз. |',
      '|---|---|---|---|---|---|---|---|---|---|---|---|---|']
for r in rows:
    if r.get('exempt'): md.append(f"| {r['ch']}. {r['title']} | {fm(r['a'])}–{fm(r['b'])} | **зона вне порога** | — | — | — | {r['l005']:.2f} | — | — | — | — | — | — |"); continue
    md.append(f"| {r['ch']}. {r['title']} | {fm(r['a'])}–{fm(r['b'])} | {r['why']} | {r['his_ch']} | {r['his']} | ≥ {r['target']} (×{r['target_ratio']}) | **{r['l005']:.2f}** | ×{r['ratio']} | {ok(r['ok'])} | {r['cut']} | {r['ev']} | {r['cam']} | {r['roll_min']} |")
json.dump(dict(summary=S, rows=rows, total=tot, md='\n'.join(md)), open(os.path.join(A, 'out', 'energy.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=bool)
print('\n'.join(md))

# ---- график: наша энергия и скользящая против его (его главы растянуты на наши отрезки по сопоставлению targets.json)
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
CHJ = json.load(open(os.path.join(CD, 'chapters.json'), encoding='utf-8')); spans = dict(CHJ['chapters']); spans.update(CHJ['sub'])
ERc = roll_pad(EC[:int(C['dur'])])
fig, ax = plt.subplots(figsize=(18, 6.5), dpi=110)
ax.plot(np.arange(N), roll_pad(EA), color='#c9a24a', lw=1, alpha=.35, label='L005: скользящая 30 с (весь ряд)')
ax.plot(np.arange(N), roll, color='#d4572a', lw=2.4, label='L005: скользящая 30 с (вне зон)')
first = True
for r in TG['ours']:
    if r.get('exempt') or not r.get('his'): continue
    a, b = r['a'], r['b']; ha, hb = spans[r['his'][0]]; xs = np.linspace(a, b, 60); hs = ha + (xs - a) / (b - a) * (hb - ha)
    ax.plot(xs, np.interp(hs, np.arange(len(ERc)), ERc), color='#3a6ab0', lw=1.8, label='конкурент: скользящая 30 с (его глава на наш отрезок)' if first else None)
    ch = str(r['ch']); tb = fq if ch == '14' else b
    ax.hlines(r['his_energy'] * TARGET[ch], a, tb, colors='#2f8a3c', lw=2.2, linestyles='--', label='цель главы (доля от его главы)' if first else None); first = False
for a, b, nm in EX: ax.axvspan(a, min(b, N), color='#888', alpha=.18); ax.text((a + min(b, N)) / 2, .08, nm, ha='center', fontsize=9, color='#444')
ax.axhline(P10, color='#3a6ab0', lw=1, ls=':', label=f'его p10 = {P10}')
for r in rows:
    if not r.get('exempt'): ax.text((r['a'] + r['b']) / 2, ax.get_ylim()[1] * .97 if False else 2.85, f"{r['ch']}\n×{r['ratio']}", ha='center', va='top', fontsize=8, color='#2f8a3c' if r['ok'] else '#c0302a')
ax.set_xlim(0, N); ax.set_ylim(0, 3.0); ax.set_xlabel('секунды L005'); ax.set_ylabel('энергия (его единицы, 1.0 = его среднее)')
ax.set_title('L005 аниматик: энергия против Investigate Money (тот же детектор), цели глав — наша подача'); ax.legend(loc='lower left', fontsize=8, ncol=2); ax.grid(alpha=.25)
fig.tight_layout(); fig.savefig(os.path.join(A, 'out', 'energy.png')); print('png', os.path.join(A, 'out', 'energy.png'))
