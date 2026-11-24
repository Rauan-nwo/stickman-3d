# -*- coding: utf-8 -*-
"""energy.py — динамика аниматика L004 против конкурента (Logically Answered DODTTHzUp1U) ТЕМ ЖЕ детектором, что в competitor/dynamics.md.

  python -I production/L004/animatic/energy.py [video.mp4] [--dyn <папка с final.json конкурента>]

Инструменты — production/L001/dynamics/tools/analyze.py (покадровый анализ -> npz) и функции analyse/summary из
production/L004/competitor/dynamics/final.py (analyse(npz, shots_json, fps)). Индекс энергии = среднее (склейки/мин, события/мин,
скорость камеры), каждое нормировано на среднее конкурента по его истории (без спонсора/аутро), как в L003. Главы сопоставлены по
смыслу (CB: наша глава -> его отрезок, секунды из competitor/dynamics.md); главы, которых у него нет (7 Тан и господоля, 8 ралли 2026),
сравниваются с его средним по истории. Цель — каждая глава ≥ 1.1× его. Пишет animatic/out/energy.json (+ md-таблица для шотлиста)."""
import json, os, subprocess, sys
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
A = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(os.path.dirname(A)))
TOOLS = os.path.join(REPO, 'production', 'L001', 'dynamics', 'tools'); FIN = os.path.join(REPO, 'production', 'L004', 'competitor', 'dynamics', 'final.py')
args = sys.argv[1:]
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
VID = next((a for a in args if a.endswith('.mp4')), os.path.join(A, 'out', 'animatic_nodebug.mp4'))
DYN = opt('--dyn', r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\b152c445-e562-486b-a94f-48e1541e8783\scratchpad\l004_comp\dyn')
WORK = os.path.join(A, 'tmp', 'dyn'); os.makedirs(WORK, exist_ok=True)
TM = json.load(open(os.path.join(A, 'timing.json'), encoding='utf-8')); SH = TM['shots']

# его главы (секунды, competitor/dynamics.md) и вне нормы (реклама/аутро); заполняется по замеру конкурента
COMP_CH = json.load(open(os.path.join(REPO, 'production', 'L004', 'competitor', 'dynamics', 'chapters.json'), encoding='utf-8'))
CHB = {int(k): tuple(v) for k, v in COMP_CH['chapters'].items()}          # его глава -> (a, b) секунд
EXCL = [tuple(x) for x in COMP_CH.get('exclude', [])]
# наша глава -> его глава по смыслу (None — у него нет, сравнение с его средним)
MAP = {0: 1, 1: 2, 2: 2, 3: 2, 4: 5, 5: 6, 6: 4, 7: None, 8: None, 9: 7, 10: 8}

src = open(FIN, encoding='utf-8').read(); src = src[:src.index('res = {}')]
mod = {}; exec(compile(src, 'final_fn', 'exec'), mod)
npz = os.path.join(WORK, 'l004.npz')
if not os.path.exists(npz) or os.path.getmtime(npz) < os.path.getmtime(VID):
    print('analyze.py …', flush=True)
    subprocess.run([sys.executable, os.path.join(TOOLS, 'analyze.py'), VID, npz], check=True)
sj = os.path.join(WORK, 'l004_shots.json')
json.dump({'shots': [{'start': s['start'], 'n': s['n'], 'ch': s['ch'], 'framing': s['framing']} for s in SH], 'trans': []}, open(sj, 'w', encoding='utf-8'))
R = mod['analyse'](npz, sj, 30); S = mod['summary'](R, 'l004')
F = json.load(open(os.path.join(DYN, 'final.json'), encoding='utf-8')); C = F['res']['comp']; SC = F['summary']['comp']
comps = lambda r: (np.array(r['cutsec']) * 60, np.array(r['evsec']) * 60, np.array(r['camsec']))
cc, ce, cm = comps(C)
ad = np.zeros(len(cc), bool)
for a, b in EXCL: ad[int(a):int(b)] = True
story = ~ad
norm = (cc[story].mean(), ce[story].mean(), cm[story].mean())               # его история без рекламы/аутро = 1.0
E = lambda c, e, m: (c / norm[0] + e / norm[1] + m / norm[2]) / 3
EC = E(cc, ce, cm); ac, ae, am = comps(R); EA = E(ac, ae, am)
seg = lambda x, a, b: x[int(a):max(int(a) + 1, int(b))]
nch = max(s['ch'] for s in SH) + 1
b = [min(s['start'] for s in SH if s['ch'] == c) for c in range(nch)] + [len(EA)]
comp_story = float(EC[story].mean())
rows = []
for c in range(nch):
    a0, a1 = b[c], b[c + 1]; cb = CHB.get(MAP[c]) if MAP[c] is not None else None
    ce_ = round(float(seg(EC, *cb).mean()), 2) if cb else round(comp_story, 2)
    rows.append(dict(ch=c, title=next(s['chTitle'] for s in SH if s['ch'] == c), start=round(a0, 1), dur=round(a1 - a0, 1),
                     l004=round(float(seg(EA, a0, a1).mean()), 2), comp=ce_, comp_ch=MAP[c], target=round(ce_ * 1.1, 2),
                     cut=round(float(seg(ac, a0, a1).mean()), 1), ev=round(float(seg(ae, a0, a1).mean()), 1), cam=round(float(seg(am, a0, a1).mean()), 1)))
hook = dict(energy=round(float(EA[:30].mean()), 2), cuts=round(float(ac[:30].mean()), 1), events=round(float(ae[:30].mean()), 1),
            comp_energy=round(float(EC[:30].mean()), 2), comp_cuts=round(float(cc[:30].mean()), 1), comp_events=round(float(ce[:30].mean()), 1))
k = 30; roll = np.convolve(EA, np.ones(k) / k, 'valid'); wmin = int(np.argmin(roll))
croll = np.convolve(np.where(story, EC, np.nan)[:len(EC)], np.ones(k) / k, 'valid'); cmin = float(np.nanmin(croll))
tot = dict(l004=round(float(EA.mean()), 2), comp_story=round(comp_story, 2), cuts_min=round(float(ac.mean()), 1), comp_cuts_min=round(float(cc[story].mean()), 1),
           events_min=round(float(ae.mean()), 1), comp_events_min=round(float(ce[story].mean()), 1), slowest30=dict(at=wmin, energy=round(float(roll[wmin]), 2)),
           comp_slowest30=round(cmin, 2), hook=hook)
ok = lambda x: '✅' if x else '❌'
fm = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
md = ['Замер `animatic/energy.py` по `animatic/out/animatic_nodebug.mp4` тем же детектором, что у конкурента (`competitor/dynamics.md`;',
      'энергия в его единицах: 1.0 = его среднее по истории). У нас склейки — стыки планов из timing.json (как в L003), события и камера — детектор;',
      'у него склейки — детектор + ручная сверка наплывов. Его ролик — сток и наплывы, рывков почти нет (2.5/мин), поэтому разрыв в разы;',
      'честное сравнение — по анимации в кадре: в аниматике герои — таблички, её даст постановка (цель — медиана ≥ его 0.62).', '',
      '| | L004 аниматик | конкурент | цель | |', '|---|---|---|---|---|',
      f"| Энергия, весь ролик | **{tot['l004']}** | {tot['comp_story']} | ≥ {round(tot['comp_story'] * 1.1, 2)} | {ok(tot['l004'] >= tot['comp_story'] * 1.1)} |",
      f"| Склеек/мин (у нас — стыки планов) | **{tot['cuts_min']}** | {tot['comp_cuts_min']} | ≥ 24 | {ok(tot['cuts_min'] >= 24)} |",
      f"| Событий/мин (детектор) | **{tot['events_min']}** | {tot['comp_events_min']} | ≥ {round(tot['comp_events_min'] * 1.1, 1)} | {ok(tot['events_min'] >= tot['comp_events_min'] * 1.1)} |",
      f"| Хук 0:00–0:30: энергия / склейки / события | **{hook['energy']} / {hook['cuts']} / {hook['events']}** | {hook['comp_energy']} / {hook['comp_cuts']} / {hook['comp_events']} | выше его | {ok(hook['energy'] > hook['comp_energy'])} |",
      f"| Самое медленное окно 30 с | {fm(wmin)}: **{tot['slowest30']['energy']}** | {round(cmin, 2)} | ≥ его × 1.1 | {ok(tot['slowest30']['energy'] >= cmin * 1.1)} |",
      f"| Рывков/мин · появлений/мин | {S['snaps_per_min']} · {S['pops_per_min']} | {SC['snaps_per_min']} · {SC['pops_per_min']} | ≥ ×1.1 | {ok(S['snaps_per_min'] >= SC['snaps_per_min'] * 1.1)} |",
      f"| Планов с рывком · доля времени с движением камеры | {S['shots_with_snap']} · {S['cam_move_share_time']} | {SC['shots_with_snap']} · {SC['cam_move_share_time']} | | |",
      f"| Планов с анимацией в кадре · медиана доли кадров с движением | {S['share_anim_shots']} · {S['anim_share_med']} | {SC['share_anim_shots']} · {SC['anim_share_med']} | аниматик: герои — таблички | |", '',
      '| Гл. | старт | с | L004 | его глава | его энергия | цель ×1.1 | | склейки/мин | события/мин | камера %/с |', '|---|---|---|---|---|---|---|---|---|---|---|']
for r in rows:
    md.append(f"| {r['ch']}. {r['title']} | {fm(r['start'])} | {r['dur']:.0f} | **{r['l004']:.2f}** | {r['comp_ch'] if r['comp_ch'] is not None else 'нет (его среднее)'} | {r['comp']} | {r['target']} | {ok(r['l004'] >= r['target'])} | {r['cut']} | {r['ev']} | {r['cam']} |")
json.dump(dict(summary=S, rows=rows, total=tot, md='\n'.join(md)), open(os.path.join(A, 'out', 'energy.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('\n'.join(md))
