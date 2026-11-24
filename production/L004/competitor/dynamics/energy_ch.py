"""Энергия L004-конкурента по его главам (structure.md, границы уточнены по словам и стыкам планов).
python -I energy_ch.py  (после analyze.py -> cuts.py -> shots.py comp -> final.py) -> dyn/energy_ch.json + печать.
Индекс энергии = среднее трёх величин (склейки/мин, события/мин, скорость камеры %/с), каждая делится на СОБСТВЕННОЕ
среднее ролика по истории без конечной заставки (0–867.24 с); 1.0 = его среднее. Рекламы в ролике нет."""
import json, sys, numpy as np
sys.stdout.reconfigure(encoding="utf-8")
D = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\b152c445-e562-486b-a94f-48e1541e8783\scratchpad\l004_comp\dyn'
FPS = 25
F = json.load(open(D + r'\final.json', encoding='utf8')); C = F['res']['comp']
cc = np.array(C['cutsec']) * 60; ce = np.array(C['evsec']) * 60; cm = np.array(C['camsec']); ca = np.array(C['animsec'])
STORY_END = 867.24                      # дальше — конечная заставка «SUBSCRIBE FOR MORE» (вне нормы)
CH = [('1 Хук-сцена (IDM 2.0 → «Intel в огне», титр Chapter 1)', 0, 83.04),
      ('2 Контекст-грехи (4004, iPhone, GPU, AMD, Wintel)', 83.04, 151.88),
      ('3 Спаситель (Гелсингер-инженер)', 151.88, 194.28),
      ('4 План (фабрики, TSMC, IDM 2.0, CHIPS Act, $20→100 млрд, $64)', 194.28, 384.92),
      ('5 Трещина №1: техпроцесс (титр Chapter 2: The Early Cracks)', 384.92, 572.64),
      ('6 Трещина №2: доверие, Apple (титр Chapter 3: Bad To Worse)', 572.64, 703.24),
      ('7 Развязка (спад, фабрики по миру, −15 %, $20, отставка, иск)', 703.24, 835.88),
      ('8 Финал-мораль + CTA на AT&T', 835.88, STORY_END),
      ('Конечная заставка (вне нормы)', STORY_END, C['dur'])]
story = np.zeros(len(cc), bool); story[:int(STORY_END)] = True
norm = dict(cut=float(cc[story].mean()), ev=float(ce[story].mean()), cam=float(cm[story].mean()))
E = (cc / norm['cut'] + ce / norm['ev'] + cm / norm['cam']) / 3
starts = np.array([r['start'] for r in C['rows']]); durs = np.array([r['dur'] for r in C['rows']])


def seg(x, a, b): return x[int(a):max(int(a) + 1, int(b))]          # тот же срез, что в animatic/energy.py


def row(name, a, b):
    m = (starts >= a - 0.01) & (starts < b - 0.01)
    d = durs[m]
    return dict(seg=name, a=round(a, 2), b=round(b, 2), dur=round(b - a, 1), energy=round(float(seg(E, a, b).mean()), 2),
                cuts_min=round(float(seg(cc, a, b).mean()), 1), events_min=round(float(seg(ce, a, b).mean()), 1),
                cam=round(float(seg(cm, a, b).mean()), 2), anim=round(float(seg(ca, a, b).mean()), 2),
                shots=int(m.sum()), asl=round(float(d.mean()), 2) if len(d) else None,
                over6=int((d > 6).sum()), over8=int((d > 8).sum()))


rows = [row(n, a, b) for n, a, b in CH]
rows.append(row('Хук 0:00–0:30', 0, 30))
rows.append(row('История без заставки', 0, STORY_END))
k = 30; roll = np.convolve(E[story], np.ones(k) / k, 'valid')
order = np.argsort(roll); slow = []
for i in order:
    if all(abs(i - j) >= 15 for j, _ in slow): slow.append((int(i), round(float(roll[i]), 2)))
    if len(slow) == 8: break
fast = []
for i in np.argsort(-roll):
    if all(abs(i - j) >= 15 for j, _ in fast): fast.append((int(i), round(float(roll[i]), 2)))
    if len(fast) == 5: break
out = dict(norm=norm, story_end=STORY_END, rows=rows, slowest30=slow, fastest30=fast, energy=E.tolist())
json.dump(out, open(D + r'\energy_ch.json', 'w', encoding='utf8'), ensure_ascii=False)
for r in rows:
    print(f"{r['seg'][:58]:58s} {r['a']:7.2f}-{r['b']:7.2f}  E {r['energy']:.2f}  cut {r['cuts_min']:5.1f}  ev {r['events_min']:5.1f}  "
          f"cam {r['cam']:5.2f}  anim {r['anim']:.2f}  shots {r['shots']:3d}  asl {r['asl']}  >6 {r['over6']}  >8 {r['over8']}")
print('norm', norm); print('slowest30', slow); print('fastest30', fast)
