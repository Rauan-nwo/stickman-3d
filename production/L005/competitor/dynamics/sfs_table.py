"""L005: таблицы «план за планом» для shot_for_shot.md.
python -I sfs_table.py [--check] -> dyn/sfs_tables.md (секции по его главам) + печать планов без описания.
Описание — sfs_desc.txt (глазами по листам), ставится ближайшему началу плана (±0,45 с); камера — final.py (базовое
движение + рывки); текст — слова авто-субтитров, начало которых попадает в план (dyn/words.json)."""
import json, os, sys, numpy as np
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
D = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\7209eaea-6771-400e-a351-ca52d71d2672\scratchpad\l005_comp\dyn'
F = json.load(open(D + r'\final.json', encoding='utf8')); C = F['res']['comp']
W = json.load(open(D + r'\words.json', encoding='utf8'))
CHJ = json.load(open(os.path.join(HERE, 'chapters.json'), encoding='utf8'))
rows = C['rows']; N = len(rows)
st = np.array([r['start'] for r in rows]); en = np.append(st[1:], C['dur'])
desc = {}
for ln in open(os.path.join(HERE, 'sfs_desc.txt'), encoding='utf8'):
    if not ln.strip() or ln.startswith('#'): continue
    t, d = ln.split('|', 1); t = float(t)
    i = int(np.abs(st - t).argmin())
    if abs(st[i] - t) <= 0.45 and i not in desc: desc[i] = d.strip()
miss = [i + 1 for i in range(N) if i not in desc]
print('shots', N, 'described', len(desc), 'missing', miss)
CAM = {'static': 'стоит', 'push': 'наезд', 'pull': 'отъезд', 'pan': 'пан', 'tilt': 'тилт'}
trans = {round(t['t'], 2): t['type'] for t in C['trans']}
fm = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
out = []
for k, (a, b) in CHJ['chapters'].items():
    out.append(f"\n## Глава {k} — {CHJ['titles'][k]} ({fm(a)}–{fm(b)})\n")
    out.append('| # | время | дл., с | камера | что на экране | текст |')
    out.append('|---|---|---|---|---|---|')
    for i in range(N):
        if not (a - 0.01 <= st[i] < b - 0.01): continue
        r = rows[i]
        cam = CAM.get(r.get('base'), 'короткий') if 'base' in r else 'короткий'
        if r.get('snaps'): cam += f", рывков {r['snaps']}"
        ws = ' '.join(w for t, w in W if st[i] <= t < en[i]).replace('&gt;&gt;', '').replace('  ', ' ').strip()
        out.append(f"| {i + 1} | {fm(st[i])} | {en[i] - st[i]:.1f} | {cam} | {desc.get(i, '(нужно уточнить)')} | {ws} |")
open(D + r'\sfs_tables.md', 'w', encoding='utf8').write('\n'.join(out) + '\n')
print('written', D + r'\sfs_tables.md')
