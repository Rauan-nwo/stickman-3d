"""Энергия L005-конкурента (Investigate Money, серебро Хантов, sAABDnmn29Y) по его 12 главам.
Главы — из описания ролика (video.info.json), границы уточнены по первому слову главы и стыку планов (chapters.json).
python -I energy_ch.py  (после analyze.py -> cuts.py -> shots.py comp -> final.py) -> dyn/energy_ch.json + печать.
Индекс энергии = среднее трёх величин (склейки/мин, события/мин, скорость камеры %/с), каждая делится на СОБСТВЕННОЕ
среднее ролика по всей истории (0–902.32 с: рекламы и конечной заставки нет); 1.0 = его среднее.
Скользящая энергия — окно 30 с с краевым дополнением (как L001 plot.py roll()); p10 — её 10-й процентиль.
Подглавы 11a/11b и 12a/12b — для сопоставления с нашими главами (production/L005/script.md)."""
import json, sys, numpy as np
sys.stdout.reconfigure(encoding="utf-8")
D = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\7209eaea-6771-400e-a351-ca52d71d2672\scratchpad\l005_comp\dyn'
FPS = 25
F = json.load(open(D + r'\final.json', encoding='utf8')); C = F['res']['comp']
cc = np.array(C['cutsec']) * 60; ce = np.array(C['evsec']) * 60; cm = np.array(C['camsec']); ca = np.array(C['animsec'])
import os
CHJ = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chapters.json'), encoding='utf8'))
STORY_END = C['dur']                    # конечной заставки и рекламы нет: история = весь ролик
CH = [(f"{k} {CHJ['titles'][k]}", a, b) for k, (a, b) in CHJ['chapters'].items()]
SUB = [(f"{k} {CHJ['sub_titles'][k]}", a, b) for k, (a, b) in CHJ['sub'].items()]
story = np.zeros(len(cc), bool); story[:int(np.ceil(STORY_END))] = True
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
subrows = [row(n, a, b) for n, a, b in SUB]
rows.append(row('Хук 0:00–0:30', 0, 30))
rows.append(row('Вся история', 0, STORY_END))
k = 30; roll = np.convolve(E[story], np.ones(k) / k, 'valid')
def roll_pad(x, k=30):
    p = np.pad(x, k // 2, mode='edge'); return np.convolve(p, np.ones(k) / k, 'valid')[:len(x)]
R = roll_pad(E[story]); p10 = float(np.percentile(R, 10))
order = np.argsort(roll); slow = []
for i in order:
    if all(abs(i - j) >= 15 for j, _ in slow): slow.append((int(i), round(float(roll[i]), 2)))
    if len(slow) == 8: break
fast = []
for i in np.argsort(-roll):
    if all(abs(i - j) >= 15 for j, _ in fast): fast.append((int(i), round(float(roll[i]), 2)))
    if len(fast) == 5: break
out = dict(norm=norm, story_end=STORY_END, rows=rows, subrows=subrows, slowest30=slow, fastest30=fast, energy=E.tolist(),
           rolling30=R.tolist(), rolling30_p10=round(p10, 3), rolling30_min=round(float(R.min()), 3), rolling30_median=round(float(np.median(R)), 3))
json.dump(out, open(D + r'\energy_ch.json', 'w', encoding='utf8'), ensure_ascii=False)
for r in rows + subrows:
    print(f"{r['seg'][:58]:58s} {r['a']:7.2f}-{r['b']:7.2f}  E {r['energy']:.2f}  cut {r['cuts_min']:5.1f}  ev {r['events_min']:5.1f}  "
          f"cam {r['cam']:5.2f}  anim {r['anim']:.2f}  shots {r['shots']:3d}  asl {r['asl']}  >6 {r['over6']}  >8 {r['over8']}")
print('norm', norm); print('rolling30 p10', round(p10, 3), 'min', round(float(R.min()), 3), 'median', round(float(np.median(R)), 3)); print('slowest30', slow); print('fastest30', fast)
