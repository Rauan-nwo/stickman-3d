#!/usr/bin/env python3
"""L004 subtitles from out/lines_fish.json word timings -> subs/L004_en.srt (YouTube) + subs/L004_en.ass (burn-in).
Chunks: <= 42 chars, <= 3.2 s, break after . , ? ! — or a long pause; text from the script line (punctuation kept)."""
import json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
L = json.load(open(HERE.parent / 'out' / 'lines_fish.json', encoding='utf-8'))
MAXC, MAXT = 42, 3.2

def toks(line):
    t = line['text'].split()
    w = line['words']
    if len(t) == len(w):
        return [(a, b['s'], b['e']) for a, b in zip(t, w)]
    return [(b['w'], b['s'], b['e']) for b in w]

cues = []
for ln in L:
    cur = []
    for i, (w, s, e) in enumerate(toks(ln)):
        if cur:
            txt = ' '.join(x[0] for x in cur + [(w, s, e)])
            gap = s - cur[-1][2]
            if len(txt) > MAXC or e - cur[0][1] > MAXT or gap > 0.45 or re.search(r'[.,?!:;—]$', cur[-1][0]) and len(' '.join(x[0] for x in cur)) > 14:
                cues.append(cur); cur = []
        cur.append((w, s, e))
    if cur: cues.append(cur)

out = []
for c in cues:
    s, e = c[0][1], c[-1][2]
    out.append([s, max(e, s + 0.6), ' '.join(x[0] for x in c)])
for a, b in zip(out, out[1:]):           # hold until the next cue if the gap is short, never overlap
    a[1] = min(max(a[1], min(b[0], a[1] + 0.25)), b[0] - 0.02)

def ts(t, sep=','):
    h, m = int(t // 3600), int(t % 3600 // 60); s = t % 60
    return f'{h:02d}:{m:02d}:{int(s):02d}{sep}{int(round((s % 1) * 1000)):03d}'
srt = '\n'.join(f'{i}\n{ts(s)} --> {ts(e)}\n{t}\n' for i, (s, e, t) in enumerate(out, 1))
(HERE / 'L004_en.srt').write_text(srt, encoding='utf-8')

def ats(t):
    h, m = int(t // 3600), int(t % 3600 // 60); s = t % 60
    return f'{h}:{m:02d}:{s:05.2f}'
ass = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Arial,58,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,4,2,2,120,120,60,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + '\n'.join(f'Dialogue: 0,{ats(s)},{ats(e)},Sub,,0,0,0,,{t}' for s, e, t in out) + '\n'
(HERE / 'L004_en.ass').write_text(ass, encoding='utf-8')
print(len(out), 'cues; longest', max(len(t) for *_, t in out), 'chars')
