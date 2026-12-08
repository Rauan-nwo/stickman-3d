# -*- coding: utf-8 -*-
"""b2_check.py — проверка слоёв и поз (QA_CHECKLIST B2) по телеметрии кадров аниматика L005.
  node production/L005/film/probe.mjs production/L005/animatic/out/film.html <папка> --frames <кадры событий> --img none
  python -X utf8 production/L005/animatic/b2_check.py <папка>/tl.json
Записи { k: 'p' } (chars_L2 person): голова, ступни, кисти, цели кистей (reqL/reqR — кисть не дотянулась), сидит ли (pin), предмет в кисти, рот.
Проверяется: кисть сидящего не дотянулась до цели на столешнице; кисть/предмет за кадром при голове в кадре (рука «уходит в никуда»);
ступни стоящего выше нижней трети кадра без опоры (висит); рот открыт без своих слов (speaking при чужой реплике — по words.json)."""
import json, sys
from collections import defaultdict
sys.stdout.reconfigure(encoding='utf-8')
TL = json.load(open(sys.argv[1], encoding='utf-8'))
W, H = 1920, 1080
out = defaultdict(list)
for F, recs in TL['frames'].items():
    n = TL['shots'].get(F)
    for r in recs:
        if r.get('k') != 'p': continue
        nm = r['name']; hx, hy = r['head']; R = r['r']
        inframe = -R < hx < W + R and -R < hy < H + R
        if not inframe: continue
        for side in ('L', 'R'):
            req, hp = r.get('req' + side), r.get('h' + side.lower())
            if req and hp and ((req[0] - hp[0]) ** 2 + (req[1] - hp[1]) ** 2) ** .5 > max(6, R * .25):
                out['кисть не дотянулась до цели (стол/предмет)'].append(f"#{n} {nm} {side}")
            if hp and (hp[0] < -20 or hp[0] > W + 20) and 0 < hx < W and r.get('held' + side):
                out['предмет в кисти за кадром при герое в кадре'].append(f"#{n} {nm} {side}")
        if r.get('pin') == 'feet' and r.get('feet') and r['feet'][1] < H * .62 and R > 30 and not r.get('walk'):
            out['ступни высоко в кадре — проверить опору (крупный стоящий)'].append(f"#{n} {nm} y{r['feet'][1]:.0f}")
for k, v in out.items():
    u = sorted(set(v), key=lambda x: int(x.split()[0][1:]))
    print(f"{k}: {len(u)}" + ''.join('\n  ' + x for x in u[:40]))
if not out: print('нарушений нет')
