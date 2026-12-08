"""Подготовка испанской версии лонга: python prep.py <L-dir> '<json main-cast overrides>'
Пишет <L>/es/slots.json, chunk0..3.json, cast_es.json."""
import json, sys
from pathlib import Path
L = Path(sys.argv[1]); O = L / 'es'; O.mkdir(exist_ok=True)
over = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
H = Path(__file__).resolve().parent
W = json.load(open(L / 'animatic/words.json', encoding='utf-8')); T = W['total']
src = L / 'out/lines_fish.json'
if not src.exists(): src = L / 'out/lines_vg.json'
EN = json.load(open(src, encoding='utf-8'))
film = {}
for w in W['words']: film.setdefault(w['line'], [w['s'], w['e']]); film[w['line']][1] = w['e']
EN = [e for e in EN if e['line'] in film]
rows = []
for i, e in enumerate(EN):
    fs, fe = film[e['line']]; nxt = film[EN[i + 1]['line']][0] if i + 1 < len(EN) else T
    slot = nxt - fs
    rows.append(dict(line=e['line'], sp=e['speaker'], start=round(fs, 3), en_dur=round(fe - fs, 2), slot=round(slot, 2), budget=max(6, int((slot - .12) * 17.5)), en=e['text']))
json.dump(rows, open(O / 'slots.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
n = len(rows); k = 4
for j in range(k):
    json.dump(rows[j * n // k:(j + 1) * n // k], open(O / f'chunk{j}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# каст
V = {v['name']: v['voice_id'] for v in json.load(open(H / 'es_voices.json', encoding='utf-8')) if v['name'] not in ('Matias', 'Gonzalo', 'Camila')}
base = {'NARRATOR': ('Manuel', 108), 'HOST': ('Jorge', 108), 'JENSEN': ('Mateo', 100), 'ALICE': ('Regina', 100)}
base.update({k2: tuple(v) for k2, v in over.items()})
cf = L / 'voice_fish/cast.json'
C = json.load(open(cf, encoding='utf-8')) if cf.exists() else {}
men = ['Santiago', 'Eduardo', 'Octavio', 'Alonso', 'Rodrigo', 'Javier', 'Alejandro', 'Sebastian', 'Miguel', 'Andres', 'Diego']
women = ['Carmen', 'Guadalupe', 'Rosa', 'Fernanda', 'Veronica', 'Valeria']
used = {v[0] for v in base.values()}
men = [m for m in men if m not in used] or men; women = [w for w in women if w not in used] or women
cast = {}; mi = wi = 0
for sp in dict.fromkeys(r['sp'] for r in rows):
    if sp in base: nm, s = base[sp]
    else:
        note = ((C.get(sp) or {}).get('note') or '') if isinstance(C.get(sp), dict) else ''
        if note.startswith('женск') or note.startswith('ж,') or 'женский' in note[:40] or sp in ('WIFE','MOTHER','WOMAN'): nm = women[wi % len(women)]; wi += 1
        else: nm = men[mi % len(men)]; mi += 1
        s = 100
    cast[sp] = {'voice': nm, 'id': V[nm], 'speed': s}
json.dump(cast, open(O / 'cast_es.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('lines', n, 'total', T, 'budget', sum(r['budget'] for r in rows), 'en chars', sum(len(r['en']) for r in rows))
print({k2: v['voice'] for k2, v in cast.items()})
