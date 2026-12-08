#!/usr/bin/env python3
"""L006 subtitles (EN). Two parts, each on its own clock:
  film  - text from out/lines_vg.json, timings from out/words.json (0 = start of L006_full_sound.mp4)
          -> subs/L006_film_en.json
  hook  - cold open, word timings by faster-whisper from the hook video, text = HOOK_TEXT
          -> subs/L006_hook_en.json   (python make_subs.py --hook path/to/hook.mp4)
burn.py joins them (hook + film shifted by hook length) into L006_en.srt / L006_en.ass and burns in.
Rules: 1-2 lines <= 42 chars, cue 0.9..6 s, breaks by sense (DP over break points), numbers readable."""
import json, re, sys, difflib
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
MAXL, MAXT, MINT = 42, 6.0, 0.9

HOOK_TEXT = ("These three guys created YouTube. Twenty months later, they were almost broke… "
             "and about to sell it for one point six five billion dollars. Here's how it all started.")

# spoken phrase -> readable form (matched on normalized words, outer punctuation kept)
NUM = [
    ('one point six five billion dollars', '$1.65 billion'),
    ('one and a half billion dollars', '$1.5 billion'),
    ('three and a half million dollars', '$3.5 million'),
    ('ten million dollars', '$10 million'),
    ('eleven billion dollars', '$11 billion'),
    ('one billion dollars', '$1 billion'),
    ('a million dollars a month', '$1 million a month'),
    ('a hundred dollars a month', '$100 a month'),
    ('two hundred and fifty to five hundred million dollars', '$250 to $500 million'),
    ('three hundred and forty-five million dollars', '$345 million'),
    ('about three hundred and twenty-six', 'about $326 million'),
    ('about sixty-four', 'about $64 million'),
    ('twenty dollars', '$20'),
    ('zero dollars', '$0'),
    ('twenty free dollars', '$20 for free'),
    ('nineteen ninety-nine', '1999'),
    ('nineteen seconds', '19 seconds'),
    ('twenty months', '20 months'),
    ('fifteen minutes', '15 minutes'),
    ('april twenty-third', 'April 23'),
    ('october ninth', 'October 9'),
    ('eighty-three percent', '83%'),
    ('one hundred million views', '100 million views'),
    ('sixty-five thousand', '65,000'),
    ('fewer than seventy', 'fewer than 70'),
    ('u-tube dot com', 'utube.com'),
    ('x dot com', 'X.com'),
]
NUM = [(p.split(), r) for p, r in NUM]
PUNCT = '.,?!…:;"“”\'—-'
FUNC = set('a an the of to in on at for and or but with from by that as is was his her their my your our its above about under so he she they we you two three do'.split())
KEEP = {tuple(x.lower().split()) for x in ['Jawed Karim', 'Chad Hurley', 'Steve Chen', 'Elon Musk', 'Palm Pilots', 'Silicon Valley',
        'Super Bowl', 'San Diego', 'Diego Zoo', 'Los Angeles', 'Las Vegas', "TGI Friday's", 'Google Video', 'Google stock',
        'sticky table', 'small dorm', 'how many', 'sold it', 'fake accounts', 'Boeing 747s', "Valentine's Day", "pipe company's"]}


def glued(a, b):
    if a[:1] in '$0123456789' and norm(b) in ('million', 'billion', 'percent', 'seconds', 'months'):
        return True
    return (norm(a), norm(b)) in KEEP


def norm(w):
    return w.strip(PUNCT).lower()


def merge_punct(toks):
    """tokens without letters/digits (—, …) stick to the previous token"""
    out = []
    for t in toks:
        if out and not re.search(r'\w', t[0]):
            out[-1] = (out[-1][0] + ' ' + t[0], out[-1][1], max(out[-1][2], t[2]))
        else:
            out.append(t)
    return out


def numbers(toks):
    out, i = [], 0
    while i < len(toks):
        for pat, rep in NUM:
            seg = toks[i:i + len(pat)]
            if len(seg) == len(pat) and [norm(t[0]) for t in seg] == pat:
                a, b = seg[0][0], seg[-1][0]
                pre = a[:len(a) - len(a.lstrip(PUNCT))]
                suf = b[len(b.rstrip(PUNCT)):]
                if rep[0].isalpha() and a.strip(PUNCT)[:1].isupper():
                    rep = rep[0].upper() + rep[1:]
                out.append((pre + rep + suf, seg[0][1], seg[-1][2]))
                i += len(pat)
                break
        else:
            out.append(toks[i]); i += 1
    return out


def wrap(text, cost=False):
    r = _wrap(text)
    return r if cost else (r and r[1])


ONE = False      # karaoke mode: one short line per cue (set by kbuild)
KMAXL, KMAXW = 34, 7   # 2-5 words preferred, up to 7 if that keeps the sense


def _wrap(text):
    """best 1-2 line layout; returns list of lines or None"""
    if ONE:
        return (0, [text]) if len(text) <= KMAXL else None
    if len(text) <= MAXL and len(text) < 34:
        return (0, [text])
    w = text.split()
    best = None
    for k in range(1, len(w)):
        a, b = ' '.join(w[:k]), ' '.join(w[k:])
        if len(a) > MAXL or len(b) > MAXL:
            continue
        c = abs(len(a) - len(b)) * 0.08
        if re.search(r'[.?!…]$', w[k - 1]): c -= 3
        elif re.search(r'[,:;—]$', w[k - 1]): c -= 2
        if norm(w[k - 1]) in FUNC: c += 4
        if glued(w[k - 1], w[k]): c += 50
        if re.search(r'[.,?!…:;—]$', w[k]) and k + 1 < len(w): c += 2   # don't tear a phrase off its end
        if len(a) > len(b) + 6: c += 1          # slight preference for bottom-heavy pyramid
        if best is None or c < best[0]:
            best = (c, [a, b])
    if best is None:
        return (0, [text]) if len(text) <= MAXL else None
    if len(text) <= MAXL and best[0] > -1:      # fits on one line and no good sense break
        return (0, [text])
    return best


def segment(toks):
    """DP over break points: minimal cost chunking of one speech line"""
    n = len(toks)
    INF = 1e9
    best = [INF] * (n + 1); prev = [0] * (n + 1); best[0] = 0
    for j in range(1, n + 1):
        for i in range(j - 1, -1, -1):
            text = ' '.join(t[0] for t in toks[i:j])
            if len(text) > 2 * MAXL + 1:
                break
            dur = toks[j - 1][2] - toks[i][1]
            if dur > MAXT and j - i > 1:
                break
            if ONE and j - i > KMAXW:
                break
            wc = wrap(text, True)
            if wc is None:
                continue
            last = toks[j - 1][0]
            if j == n: c = 0
            elif re.search(r'[.?!…]["”]?$', last): c = 0.5
            elif re.search(r'[,:;—]["”]?$', last): c = 2
            else: c = 6
            if j < n and norm(last) in FUNC: c += 6
            if j < n and glued(last, toks[j][0]): c += 50
            gaps = max([toks[k + 1][1] - toks[k][2] for k in range(i, j - 1)] or [0])
            if gaps > 0.7: c += 4                 # long pause inside cue
            if len(text) < 12 and n > 1: c += 3
            if ONE and j - i < 2 and n > 1: c += 4
            if ONE: c += 2.5 * max(0, j - i - 5)
            if dur < 1.0: c += 2
            c += max(0, len(text) - 60) * 0.08 + 1 + 0.5 * max(0, wc[0])
            if best[i] + c < best[j]:
                best[j] = best[i] + c; prev[j] = i
    cuts, j = [], n
    while j > 0:
        cuts.append((prev[j], j)); j = prev[j]
    return [toks[i:j] for i, j in reversed(cuts)]


def timing(cues):
    """cues: [[s, e, text]] -> hold a bit, min/max duration, no overlap"""
    for k, c in enumerate(cues):
        nxt = cues[k + 1][0] if k + 1 < len(cues) else c[1] + 3
        e = max(c[1] + 0.35, c[0] + MINT)
        e = min(e, c[0] + MAXT, nxt - 0.04)
        if e - c[0] < MINT and k + 1 < len(cues):   # neighbour too close: borrow from the start
            c[0] = max(cues[k - 1][1] + 0.04 if k else 0, e - MINT)
        c[1] = round(e, 3); c[0] = round(c[0], 3)
    return cues


def build(lines):
    """lines: list of token lists [(word, s, e)] -> cues [s, e, '\\N'-joined text]"""
    out = []
    for toks in lines:
        toks = numbers(merge_punct(toks))
        for ch in segment(toks):
            text = ' '.join(t[0] for t in ch)
            out.append([ch[0][1], ch[-1][2], '\\N'.join(wrap(text))] + ([[list(t) for t in ch]] if ONE else []))
    out.sort(key=lambda c: c[0])
    return timing(out)


def kbuild(lines):
    """karaoke cues: [s, e, text, [[word, s, e], ...]] - one line <= 34 chars, 1-5 words"""
    global ONE
    ONE = True
    try:
        return build(lines)
    finally:
        ONE = False


def film():
    return build(film_lines())


def film_lines():
    W = json.load(open(ROOT / 'out' / 'words.json', encoding='utf-8'))['words']
    L = json.load(open(ROOT / 'out' / 'lines_vg.json', encoding='utf-8'))
    by = {}
    for w in W:
        by.setdefault(w['line'], []).append(w)
    lines = []
    for ln in L:
        ws = by.get(ln['line'], [])
        t = merge_punct([(x, 0, 0) for x in ln['text'].split()])
        wt = merge_punct([(x['w'], x['s'], x['e']) for x in ws])
        if len(t) == len(wt):
            lines.append([(a[0], b[1], b[2]) for a, b in zip(t, wt)])
        else:
            print('line', ln['line'], 'token mismatch, aligning'); lines.append(align(ln['text'], wt))
    return lines


def align(text, wt):
    """script text tokens get times from recognised words (difflib on normalized words)"""
    t = text.split()
    sm = difflib.SequenceMatcher(a=[norm(x) for x in t], b=[norm(x[0]) for x in wt], autojunk=False)
    tm = [None] * len(t)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            tm[blk.a + k] = (wt[blk.b + k][1], wt[blk.b + k][2])
    for k in range(len(t)):                       # interpolate gaps
        if tm[k] is None:
            p = next((tm[q] for q in range(k - 1, -1, -1) if tm[q]), (wt[0][1], wt[0][1]))
            n = next((tm[q] for q in range(k + 1, len(t)) if tm[q]), (wt[-1][2], wt[-1][2]))
            tm[k] = (p[1], max(p[1], n[0]))
    return [(w, s, e) for w, (s, e) in zip(t, tm)]


def hook(path):
    return build(hook_lines(path))


def hook_lines(path):
    from faster_whisper import WhisperModel
    m = WhisperModel('small.en', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(str(path), language='en', word_timestamps=True)   # no initial_prompt: it made whisper skip the speech
    wt = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
    print('whisper:', ' '.join(w[0] for w in wt))
    sents = re.findall(r'[^.]+\.', HOOK_TEXT)    # one speech line per sentence
    toks = align(HOOK_TEXT, wt)
    lines, k = [], 0
    for s in sents:
        n = len(s.split()); lines.append(toks[k:k + n]); k += n
    return lines


if __name__ == '__main__':
    if '--hook' in sys.argv:
        p = Path(sys.argv[sys.argv.index('--hook') + 1])
        lines = hook_lines(p); dst = HERE / 'L006_hook_en.json'
        meta = {'source': p.name}
    else:
        lines = film_lines(); dst = HERE / 'L006_film_en.json'; meta = {'source': 'out/words.json + out/lines_vg.json'}
    cues = build(lines)
    json.dump({**meta, 'cues': cues, 'kcues': kbuild(lines)}, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    lens = [max(len(x) for x in c[2].split('\\N')) for c in cues]
    durs = [c[1] - c[0] for c in cues]
    print(dst.name, len(cues), 'cues; longest line', max(lens), 'chars; dur', round(min(durs), 2), '..', round(max(durs), 2))
