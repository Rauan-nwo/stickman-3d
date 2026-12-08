"""Подготовка по распознанной речи готового ролика (когда тайминги проекта устарели).
python prep_asr.py <L-dir> <lines.json со speaker/text в порядке фильма> <total_sec> '<cast overrides>'
Слова Whisper (es/asr.json) сопоставляются со словами сценария -> говорящий у каждого слова;
фразы режутся по смене говорящего, по паузе >= .6 с, по концу предложения при паузе >= .25 с.
Пишет es/slots.json, chunk0..3.json, cast_es.json, words.json (шкала для build.py)."""
import json, sys, re, difflib
from pathlib import Path
L = Path(sys.argv[1]); O = L / 'es'; H = Path(__file__).resolve().parent
lines = json.load(open(sys.argv[2], encoding='utf-8')); T = float(sys.argv[3]); over = json.loads(sys.argv[4]) if len(sys.argv) > 4 else {}; fem = set(over.pop('_female', []))
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
ref = [(norm(w), x['speaker']) for x in lines for w in x['text'].split() if norm(w)]
A = json.load(open(O / 'asr.json', encoding='utf-8'))
W = [w for s in A for w in s['words'] if w['w'].strip()]
hyp = [norm(w['w']) for w in W]
sm = difflib.SequenceMatcher(None, [r[0] for r in ref], hyp, autojunk=False)
spk = [None] * len(W)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): spk[b + k] = ref[a + k][1]
last = 'NARRATOR'
for i in range(len(W)):
    if spk[i] is None: spk[i] = last
    last = spk[i]
units, cur = [], []
for i, w in enumerate(W):
    if cur:
        p = W[i - 1]; gap = w['s'] - p['e']
        if spk[i] != spk[i - 1] or gap >= .6 or (gap >= .3 and re.search(r'[.?!…]$', p['w'])) or len(cur) >= 25:
            units.append(cur); cur = []
    cur.append(i)
if cur: units.append(cur)
rows = []
for k, u in enumerate(units):
    s = W[u[0]]['s']; e = W[u[-1]]['e']; nxt = W[units[k + 1][0]]['s'] if k + 1 < len(units) else T
    sp = max(set(spk[i] for i in u), key=lambda x: sum(spk[i] == x for i in u))
    rows.append(dict(line=k + 1, sp=sp, start=round(s, 3), en_dur=round(e - s, 2), slot=round(nxt - s, 2), budget=max(6, int((nxt - s - .12) * 17.5)),
                     en=' '.join(W[i]['w'] for i in u)))
json.dump(rows, open(O / 'slots.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'total': T, 'words': [{'w': W[i]['w'], 's': W[i]['s'], 'e': W[i]['e'], 'line': k + 1} for k, u in enumerate(units) for i in u]}, open(O / 'words.json', 'w', encoding='utf-8'))
n = len(rows)
for j in range(4): json.dump(rows[j * n // 4:(j + 1) * n // 4], open(O / f'chunk{j}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
V = {v['name']: v['voice_id'] for v in json.load(open(H / 'es_voices.json', encoding='utf-8')) if v['name'] not in ('Matias', 'Gonzalo', 'Camila')}
base = {'NARRATOR': ('Manuel', 108), 'HOST': ('Jorge', 108), 'MONEYMAN': ('Jorge', 108), 'JENSEN': ('Mateo', 100)}; base.update({k: tuple(v) for k, v in over.items()})
men = ['Santiago', 'Eduardo', 'Octavio', 'Alonso', 'Rodrigo', 'Javier', 'Alejandro', 'Sebastian', 'Miguel', 'Andres', 'Diego']
women = ['Carmen', 'Guadalupe', 'Rosa', 'Fernanda', 'Veronica', 'Valeria']
used = {v[0] for v in base.values()}; men = [m for m in men if m not in used]; women = [w for w in women if w not in used]
cast = {}; mi = wi = 0
for sp in dict.fromkeys(r['sp'] for r in rows):
    if sp == '_female': continue
    if sp in base: nm, s = base[sp]
    elif sp in fem: nm = women[wi % len(women)]; wi += 1; s = 100
    else: nm = men[mi % len(men)]; mi += 1; s = 100
    cast[sp] = {'voice': nm, 'id': V[nm], 'speed': s}
json.dump(cast, open(O / 'cast_es.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('units', n, 'matched words', sum(b[2] for b in sm.get_matching_blocks()), 'of', len(W), 'budget', sum(r['budget'] for r in rows), 'en', sum(len(r['en']) for r in rows))
print({k: v['voice'] for k, v in cast.items()})
