"""L007: караоке-субтитры как в L006 (стиль и анимация — из production/L006/subs/burn.py) и прожиг в видео.
python production/L007/capcut/make_subs.py            -> L007_en.ass + L007_en.srt + out/L007_full_v4_subs.mp4
python production/L007/capcut/make_subs.py --ass-only
"""
import json, re, sys, subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
L6 = ROOT.parent / 'L006' / 'subs'
sys.path.insert(0, str(L6))
import burn as B                                  # STYLE, phrase_events, ats — один в один как в L006
S1_LEN = 77.181

def phrases(lines, words, off=0.0, max_words=6):
    out = []
    for L in lines:
        ws = [w for w in words if w.get('line') == L['line']]
        toks = [t for t in L['text'].replace('—', ' — ').split() if t != '—']
        if not ws or not toks: continue
        n = min(len(ws), len(toks))                # слово озвучки <-> слово текста по порядку
        groups, cur = [], []
        for i, t in enumerate(toks[:n]):
            cur.append(i)
            if len(cur) >= max_words or re.search(r'[.!?,;:]$', t): groups.append(cur); cur = []
        if cur: groups.append(cur)
        if len(groups) > 1 and len(groups[-1]) == 1: last = groups.pop(); groups[-1] += last
        for g in groups:
            wl = [[toks[i].upper(), ws[i]['s'] + off, ws[i]['e'] + off] for i in g]
            out.append((wl[0][1], wl[-1][2], ' '.join(x[0] for x in wl), wl))
    return out

def chars(items, off):
    out = []
    for c in items:
        toks = c['text'].upper().split(); a, b = c['_a'] + off, c['_b'] + off
        step = (b - a) / max(1, len(toks))
        wl = [[t, a + i * step, a + (i + 1) * step] for i, t in enumerate(toks)]
        out.append((a, b, ' '.join(toks), wl))
    return out

# сцена 1
s1w = json.load(open(ROOT / 'scene1/voice/words.json', encoding='utf-8'))['words']
for w in s1w:
    if w['line'] >= 11: w['s'] += .93; w['e'] += .93
s1l = json.load(open(ROOT / 'scene1/voice/lines.json', encoding='utf-8')); s1l = s1l['lines'] if isinstance(s1l, dict) else s1l
s1l = [l for l in s1l if l.get('speaker', 'NARRATOR') == 'NARRATOR' and 'text' in l]
P = phrases(s1l, s1w)
cs = json.load(open(ROOT / 'scene1/sound/cues.json', encoding='utf-8'))['chars']
P += chars([dict(c, _a=c['start'], _b=c['end']) for c in cs if c.get('kind') != 'bg'], 0)
# биты 2–13
v2w = json.load(open(ROOT / 'voice_v2/words.json', encoding='utf-8'))['words']
v2l = json.load(open(ROOT / 'voice_v2/lines.json', encoding='utf-8')); v2l = v2l['lines'] if isinstance(v2l, dict) else v2l
P += phrases(v2l, v2w, S1_LEN)
ch = json.load(open(ROOT / 'voice/lines.json', encoding='utf-8'))['chars']
P += chars([dict(c, _a=c['film_start'], _b=c['film_end']) for c in ch], S1_LEN)
P.sort(key=lambda p: p[0])
# без наложений
Q = []
for i, (a, b, t, w) in enumerate(P):
    if i + 1 < len(P): b = min(b + .25, P[i + 1][0] - .02)
    if b - a > .2: Q.append((a, b, t, w))

ev = []
for i, (S, E, t, w) in enumerate(Q):
    pg = S - Q[i - 1][1] if i else 9; ng = Q[i + 1][0] - E if i + 1 < len(Q) else 9
    ev += B.phrase_events(S, E, w, 0, 0, False, pg >= .15, ng >= .15)
ass = ('[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 2\nScaledBorderAndShadow: yes\nYCbCr Matrix: None\n\n[V4+ Styles]\n'
       'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
       + B.STYLE + '\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(ev) + '\n')
(HERE / 'L007_en.ass').write_text(ass, encoding='utf-8')
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f'{int(h):02}:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)) % 1000:03}'
(HERE / 'L007_en.srt').write_text('\n'.join(f'{i}\n{ts(a)} --> {ts(b)}\n{t.capitalize()}\n' for i, (a, b, t, _) in enumerate(Q, 1)), encoding='utf-8')
print(len(Q), 'phrases')
if '--ass-only' in sys.argv: sys.exit()
src = ROOT / 'out' / 'L007_full_v4.mp4'; dst = ROOT / 'out' / 'L007_full_v4_subs.mp4'
import shutil
shutil.copy(HERE / 'L007_en.ass', ROOT / 'out' / 'L007_en.ass')
subprocess.run(['ffmpeg', '-hide_banner', '-v', 'error', '-y', '-i', str(src), '-vf', f'subtitles=L007_en.ass:fontsdir=../../L006/subs/fonts',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'copy', str(dst)], cwd=ROOT / 'out', check=True)
print('->', dst)
