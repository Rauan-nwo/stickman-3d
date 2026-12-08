"""L005: сводка замера конкурента + цели для нашей версии по нашим главам.
python -I targets.py  (после energy_ch.py) ->
  dynamics/summary.json      — сводка final.py + история (планы > 6/8 с, события/мин, рывки, появления), fps, реклама;
  dynamics/energy_ch.json    — копия dyn/energy_ch.json (посекундная энергия, скользящая, главы);
  dynamics/comp_cuts_final.txt, cuts_sec.txt — склейки (кадры 25 к/с / секунды);
  dynamics/targets.json      — цели по нашим главам 0–14 + печать md-таблицы.
Наши главы — script.md «## N.», границы — по озвучке out/lines_fish.json (начало первой строки главы; конец главы = начало
следующей; гл. 14 — до конца последней строки). Сопоставление с его главами (chapters.json) — по смыслу, MAP ниже; если наша
глава покрывает две его, цель берётся от более высокой (строже).
Цели «как L004»: энергия, склейки/мин, события/мин ≥ ×1.1 его; средний план ≤ его / 1.1; самый длинный план ≤ его самый
длинный в той же главе / 1.1. Зоны-исключения (direction.md п. 6) в правиле скользящей энергии не считаются."""
import json, os, sys, shutil, importlib.util, numpy as np
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__)); L5 = os.path.abspath(os.path.join(HERE, '..', '..'))
D = r'C:\Users\velar\AppData\Local\Temp\claude\8bd48fdc79c32563\7209eaea-6771-400e-a351-ca52d71d2672\scratchpad\l005_comp\dyn'
FPS = 25
F = json.load(open(D + r'\final.json', encoding='utf8')); C = F['res']['comp']; S = F['summary']['comp']
EC = json.load(open(D + r'\energy_ch.json', encoding='utf8'))
CHJ = json.load(open(os.path.join(HERE, 'chapters.json'), encoding='utf8'))
starts = np.array([r['start'] for r in C['rows']]); durs = np.array([r['dur'] for r in C['rows']])
mins = C['dur'] / 60
ev_n = len(C['snaps']) + len(C['pops']) + len(C['flashes'])
summary = dict(S, story=dict(end_sec=round(C['dur'], 2), shots=len(durs), cuts_per_min=round((len(durs) - 1) / mins, 2),
                             asl=round(float(durs.mean()), 2), asl_median=round(float(np.median(durs)), 2),
                             shot_max=round(float(durs.max()), 2), shots_over5=int((durs > 5).sum()), shots_over6=int((durs > 6).sum()),
                             shots_over8=int((durs > 8).sum()), shots_under1=int((durs < 1).sum()), shots_under05=int((durs < 0.5).sum()),
                             events_per_min=round(ev_n / mins, 2), snaps_per_min=round(len(C['snaps']) / mins, 2),
                             pops_per_min=round(len(C['pops']) / mins, 2), flashes_per_min=round(len(C['flashes']) / mins, 2)),
               rolling30=dict(p10=EC['rolling30_p10'], min=EC['rolling30_min'], median=EC['rolling30_median']),
               norm=EC['norm'], fps=FPS, ads='нет; конечной заставки нет (последние 8 с, 14:54.4–15:02.3, — кнопки лайк/подписка поверх кадра, в норме)')
json.dump(summary, open(os.path.join(HERE, 'summary.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
shutil.copy(D + r'\energy_ch.json', os.path.join(HERE, 'energy_ch.json'))
shutil.copy(D + r'\comp_cuts_final.txt', os.path.join(HERE, 'comp_cuts_final.txt'))
shutil.copy(D + r'\cuts_sec2.txt', os.path.join(HERE, 'cuts_sec.txt'))

# --- его главы: энергия + план-статистика
rows = {r['seg'].split(' ')[0]: r for r in EC['rows'] + EC['subrows']}
spans = dict(CHJ['chapters']); spans.update(CHJ['sub'])
def his(k):
    a, b = spans[k]; m = (starts >= a - 0.01) & (starts < b - 0.01); d = durs[m]; r = rows[k]
    return dict(ch=k, a=a, b=b, energy=r['energy'], cuts_min=r['cuts_min'], events_min=r['events_min'], cam=r['cam'],
                asl=round(float(d.mean()), 2), shot_max=round(float(d.max()), 2), shots=int(m.sum()))
H = {k: his(k) for k in spans}

# --- наши главы
spec = importlib.util.spec_from_file_location('mn', os.path.join(L5, 'make_narration.py')); mn = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mn)
md = open(os.path.join(L5, 'script.md'), encoding='utf-8').read()
cues = mn.cues(md); LF = json.load(open(os.path.join(L5, 'out', 'lines_fish.json'), encoding='utf8'))
assert len(cues) == len(LF), (len(cues), len(LF))
heads = [h for h, _ in mn._chapter_bodies(md, heads=True)]
first = {}; last_end = 0
for c, l in zip(cues, LF):
    first.setdefault(c['chapter'], l['start']); last_end = max(last_end, l['end'])
first.setdefault(10, None)
order = sorted(k for k in first if first[k] is not None)
def line_at(text):   # начало строки озвучки по началу текста
    m = [l['start'] for l in LF if l['text'].startswith(text)]; assert len(m) == 1, (text, m); return m[0]


# Сопоставление по смыслу. Наши гл. 4, 5 и 6 делятся на части: у каждой части — своя его (под)глава.
SPLIT = {4: [(None, ['5']), (line_at('Then, in the summer of 1979'), ['6a'])],      # скупка+Мексика | саудиты, Bache, счётчик унций
         5: [(None, ['6b']), (line_at('Photo film got pricier'), ['7'])],           # цена $6→$50 и лихорадка | плёнка, Ilford
         6: [(None, []), (380.0, ['8'])]}                                           # передышка (исключение) | «But somebody else…»
MAP = {0: ['1'], 1: ['2'], 2: ['3'], 3: ['4'], 7: ['8'], 8: ['9'], 9: ['10'], 10: [], 11: ['11a'], 12: ['11b'], 13: ['12a'], 14: ['12b']}
EXEMPT = [(340.8, 380.0, 'передышка moneyman (5:40.8–6:20.0)'), (533.575, 538.375, 'пауза 4,8 с после краха')]
ours = []
for n in range(15):
    if n == 10: a, b = 533.575, 538.375
    else:
        a = first[n]; nxt = [first[k] for k in order if k > n]; b = nxt[0] if nxt else last_end
        if n == 9: b = 533.575
    title = heads[n].split('. ', 1)[1]
    parts = SPLIT[n] if n in SPLIT else [(None, MAP[n])]
    for pi, (pa, his_k) in enumerate(parts):
        a0 = a if pa is None else pa
        b0 = parts[pi + 1][0] if pi + 1 < len(parts) else b
        if n == 6 and pi == 0: a0, b0 = 340.8, 380.0
        hs = [H[k] for k in his_k]
        r = dict(ch=n if len(parts) == 1 else f'{n}{"abc"[pi]}', title=title, a=round(a0, 3), b=round(b0, 3), dur=round(b0 - a0, 1), his=his_k)
        if not hs: r['exempt'] = True
        else:
            h = hs[0]
            r.update(his_energy=h['energy'], his_cuts_min=h['cuts_min'], his_events_min=h['events_min'], his_asl=h['asl'], his_shot_max=h['shot_max'],
                     t_energy=round(h['energy'] * 1.1, 2), t_cuts_min=round(h['cuts_min'] * 1.1, 1), t_events_min=round(h['events_min'] * 1.1, 1),
                     t_asl=round(h['asl'] / 1.1, 2), t_shot_max=round(h['shot_max'] / 1.1, 1))
            r['t_shots_min'] = int(np.ceil(r['dur'] / r['t_asl']))
        ours.append(r)
    if n == 6: ours[-2]['a_chapter'] = round(a, 3)   # глава 6 начинается с 340.787 (первая реплика moneyman)
whole = H_all = rows['Вся']
hook = rows['Хук']
out = dict(map=MAP, split={k: [(p, h) for p, h in v] for k, v in SPLIT.items()}, exempt=EXEMPT, rolling30_p10=EC['rolling30_p10'], norm=EC['norm'], ours=ours,
           whole=dict(t_energy=1.1, t_cuts_min=round(summary['story']['cuts_per_min'] * 1.1, 1), t_events_min=round(summary['story']['events_per_min'] * 1.1, 1),
                      t_asl=round(summary['story']['asl'] / 1.1, 2), t_shot_max=round(summary['story']['shot_max'] / 1.1, 1)),
           hook=dict(his=hook, t_energy=round(hook['energy'] * 1.1, 2), t_cuts_min=round(hook['cuts_min'] * 1.1, 1), t_events_min=round(hook['events_min'] * 1.1, 1)),
           finale=dict(his=H['12b'], t_energy=round(H['12b']['energy'] * 1.1, 2)), our_end=round(last_end, 2))
json.dump(out, open(os.path.join(HERE, 'targets.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
fm = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
print('| Наша гл. | наш трек | с | его гл. | его энергия | **энергия ≥** | склеек/мин ≥ | событий/мин ≥ | средний план ≤, с | самый длинный ≤, с | планов ≥ |')
print('|---|---|---|---|---|---|---|---|---|---|---|')
for r in ours:
    if 'his_energy' not in r:
        print(f"| {r['ch']}. {r['title']} | {fm(r['a'])}–{fm(r['b'])} | {r['dur']} | — | — | исключение | — | — | — | — | — |"); continue
    print(f"| {r['ch']}. {r['title']} | {fm(r['a'])}–{fm(r['b'])} | {r['dur']} | {r['his'][0]} | {r['his_energy']} | **{r['t_energy']}** | {r['t_cuts_min']} | {r['t_events_min']} | {r['t_asl']} | {r['t_shot_max']} | {r['t_shots_min']} |")
print(json.dumps(out['whole'], ensure_ascii=False), json.dumps({k: v for k, v in out['hook'].items() if k != 'his'}), out['finale']['t_energy'], 'end', out['our_end'])
for k in ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '6a', '6b', '11a', '11b', '12a', '12b']:
    print(k, H[k])
print(json.dumps(summary['story'], ensure_ascii=False))
