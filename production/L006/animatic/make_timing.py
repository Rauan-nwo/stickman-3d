# make_timing.py — L006: шотлист-исходник (shots.py) + слова голоса (out/words.json) -> animatic/timing.json и animatic/words.json.
#   python -X utf8 production/L006/animatic/make_timing.py
# Как L005 make_timing.mjs: ШКАЛА ГОЛОСА ЗАМОРОЖЕНА, тишина не вставляется, время фильма = время voice_vg_en.mp3.
#   · План начинается на первом слове своего якоря (за 0.06 с до слова, не раньше конца предыдущего слова).
#   · «>фраза» — немой план после последнего слова фразы (+0.15 с).
#   · События/надписи ищутся по словам внутри плана; «+N» — секунды от начала плана.
import json, re, sys, os
D = os.path.dirname(os.path.abspath(__file__)); L = os.path.dirname(D)
sys.path.insert(0, D)
from shots import SHOTS

W = json.load(open(os.path.join(L, 'out/words.json'), encoding='utf8'))
LINES = json.load(open(os.path.join(L, 'out/lines_vg.json'), encoding='utf8'))
TOTAL = W['total']
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower().replace('’', '').replace("'", ''))
words = []
for i, w in enumerate(W['words']):
    for part in w['w'].split():
        k = norm(part)
        if k: words.append(dict(k=k, w=part, s=w['s'], e=w['e'], sp=w['sp'], line=w['line'], beat=w['beat']))
toks = lambda s: [norm(x) for x in s.split() if norm(x)]

def find(seq, lo, hi):
    for i in range(lo, max(lo, hi - len(seq) + 1)):
        if all(words[i + j]['k'] == t for j, t in enumerate(seq)): return i
    return -1

problems = []; ptr = 0
for n, s in enumerate(SHOTS, 1):
    s['n'] = n; a = s['a']
    if a.startswith('>'):
        seq = toks(a[1:]); i = find(seq, max(0, ptr - 40), len(words))
        if i < 0: problems.append(f'#{n}: НЕ НАЙДЕН {a}'); continue
        last = i + len(seq) - 1; s['wi'] = None; s['after'] = last
        s['start'] = words[last]['e'] + 0.15; s['beat'] = words[last]['beat']; ptr = last + 1; continue
    pre, _, post = a.partition('|')
    seq = toks(pre + ' ' + post) if post else toks(pre); off = len(toks(pre)) if post else 0
    i = find(seq, ptr, min(len(words), ptr + 90))
    if i < 0: problems.append(f'#{n}: НЕ НАЙДЕН «{a}» (ищем с «{" ".join(w["w"] for w in words[ptr:ptr+6])}»)'); continue
    if i - ptr > 45: problems.append(f'#{n}: пропущено {i-ptr} слов перед «{a}»')
    wi = i + off; s['wi'] = wi; s['beat'] = words[wi]['beat']
    s['start'] = 0.0 if n == 1 else max(words[wi]['s'] - 0.06, words[wi - 1]['e'] if wi else 0)
    ptr = wi + 1
if problems:
    print('\n'.join(problems)); sys.exit(1)

for k, s in enumerate(SHOTS):
    s['end'] = SHOTS[k + 1]['start'] if k + 1 < len(SHOTS) else TOTAL
    s['dur'] = round(s['end'] - s['start'], 3)
    if s['dur'] <= 0: problems.append(f"#{s['n']}: длина {s['dur']}")
    # слова плана
    wi0 = s['wi'] if s['wi'] is not None else s['after'] + 1
    nx = next((SHOTS[j] for j in range(k + 1, len(SHOTS))), None)
    wi1 = (nx['wi'] if nx['wi'] is not None else nx['after'] + 1) if nx else len(words)
    s['w0'], s['w1'] = wi0, wi1
    s['spoken'] = ' '.join(w['w'] for w in words[wi0:wi1])
    def at(spec, kind):
        d, _, what = spec.partition('=')
        if d.startswith('+'): return dict(t=round(s['start'] + float(d[1:]), 3), what=what, key=d)
        seq = toks(d); i = find(seq, wi0, wi1)
        if i < 0: problems.append(f"#{s['n']}: {kind} «{d}» нет в словах плана: {s['spoken'][:80]}"); return None
        return dict(t=round(words[i]['s'], 3), what=what, key=d)
    s['events'] = [x for x in (at(e, 'событие') for e in s['ev']) if x]
    s['texts'] = [x for x in (at(e, 'надпись') for e in s['txt']) if x]
    s['speakers'] = sorted({w['sp'] for w in words[wi0:wi1]} - {'NARRATOR'})
if problems:
    print('\n'.join(problems)); sys.exit(1)

beats = []
for b in sorted({l['beat'] for l in LINES}):
    ls = [l for l in LINES if l['beat'] == b]
    beats.append(dict(beat=b, start=ls[0]['start'], end=ls[-1]['end'], lines=[l['line'] for l in ls]))
# граница бита по картинке = старт первого плана бита
for b in beats:
    sh = [s for s in SHOTS if s['beat'] == b['beat']]
    b['cut_in'] = sh[0]['start']; b['shots'] = [s['n'] for s in sh]
for i, b in enumerate(beats):
    b['cut_out'] = beats[i + 1]['cut_in'] if i + 1 < len(beats) else TOTAL

out = dict(audio='out/voice_vg_en.mp3', total=TOTAL, fps=30,
           zones=json.load(open(os.path.join(L, 'voice_vg/zones.json'), encoding='utf8')),
           valleys=[dict(name='breather1', beat=6), dict(name='silence_after_kill_them', t0=724.966, t1=729.966), dict(name='breather2', beat=11)],
           beats=beats,
           lines=[dict(line=l['line'], beat=l['beat'], speaker=l['speaker'], start=l['start'], end=l['end'], text=l['text']) for l in LINES],
           shots=[{k: s[k] for k in ('n', 'beat', 'L', 'loc', 'size', 'cam', 'who', 'sfx', 'asset', 'start', 'end', 'dur', 'spoken', 'events', 'texts', 'speakers', 'a')} for s in SHOTS])
json.dump(out, open(os.path.join(D, 'timing.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
json.dump(dict(words=W['words'], lines=out['lines']), open(os.path.join(D, 'words.json'), 'w', encoding='utf8'), ensure_ascii=False)
print(f'планов {len(SHOTS)}, конец {TOTAL:.1f} с -> animatic/timing.json, animatic/words.json')
