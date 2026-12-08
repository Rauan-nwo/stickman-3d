#!/usr/bin/env python3
"""L006: animated EN subtitles (cold hook + film), word-by-word highlight, burned into the video.

  python burn.py VIDEO --hook HOOK.mp4        # re-transcribe this hook (faster-whisper); hook length = its duration
  python burn.py VIDEO --hook-len 13.433      # keep subs/L006_hook_en.json, film shifted by this many seconds
  options: --out PATH (default film/out/final/L006_final_subs.mp4), --crf 16, --subs-only,
           --from S --to S (burn only this stretch, for a test clip)

VIDEO = hook + film without subtitles (e.g. film/out/final/L006_full_sound_v3.mp4).
Writes subs/L006_en.srt (YouTube: plain phrases, 1-2 lines) and subs/L006_en.ass (burn-in: karaoke) on VIDEO's clock.
Film words come from subs/L006_film_en.json (python make_subs.py rebuilds it from out/words.json).

Look: one line at the bottom centre (baseline 110 px from the bottom), Nunito ExtraBold, caps 53 px,
4 px #141414 outline + soft shadow. Whole phrase visible at once: not yet spoken = white 75 %,
spoken = white, current word = #FFD36B with a 100->108->104 % pop. Phrase rises 8 px and fades in 120 ms,
fades out 100 ms (no fades between phrases closer than 150 ms). Light background under the phrase ->
a shift to a darker spot (no box: owner decision); 4 px outline + soft 70 % shadow. Where on-screen text sits in the band (PLACE),
the phrase is shifted left/right (<= 300 px) and then up (<= 120 px) to the least busy spot.
"""
import argparse, json, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))

FONT, SIZE = 'Nunito ExtraBold', 102   # libass size 102 -> cap height 53 px (measured)
PX_EM = 73.2                           # rendered px per em at SIZE (measured: 9.98 em -> 731 px)
BASE = 1080 - 110                      # baseline
DESC = 26                              # descender below baseline at SIZE
CAP = 53
LEAD = 0.04                            # highlight runs this much ahead of the voice
YELLOW, WHITE = '&H6BD3FF&', '&HFFFFFF&'
DIM = '&H40&'                          # alpha for words not yet spoken (75 % opaque)
BRIGHT = 170                           # mean luma under the phrase above this -> move to a darker spot
STYLE = (f'Style: W,{FONT},{SIZE},&H00FFFFFF,&H00FFFFFF,&H00141414,&HFF000000,'
         f'0,0,0,0,100,100,0,0,1,4,0,2,0,0,0,1\n'
         # shadow-only copy of the phrase under the words: fill/outline invisible, soft ~70 % shadow
         f'Style: S,{FONT},{SIZE},&HFF000000,&HFF000000,&HFF000000,&H4D000000,'
         f'0,0,0,0,100,100,0,0,1,4,3,2,0,0,0,1')
SHIFTS = [(0, 0), (-100, 0), (100, 0), (-200, 0), (200, 0), (0, -60), (0, -120),
          (-100, -120), (100, -120), (-200, -120), (200, -120)]

# Where on-screen text sits in the subtitle band (film clock, s; checked frame by frame). Inside these
# zones the phrase may be shifted (SHIFTS) to the least busy spot; the mode word is the old placement note.
PLACE = [
    (0.0, 6.6, 'top'),         # player chrome, elephants clip
    (13.8, 20.2, 'top'),       # player bar + comment row
    (52.0, 54.5, 'high'),      # player bar, Comments
    (54.5, 68.4, 'right'),     # "In the next 15 minutes" list on the left
    (83.4, 87.5, 'high'),      # CHAD HURLEY plate
    (110.8, 114.6, 'high'),    # JAWED KARIM plate
    (131.3, 137.6, 'high'),    # STEVE CHEN plate
    (137.6, 143.3, 'top'),     # NEVER RICH sign
    (187.3, 195.3, 'high'),    # FROM: IGOR plate
    (195.5, 199.8, 'top'),     # $10,000,000+ / MONTH plate
    (293.6, 295.7, 'high'),    # youtube.com plate
    (248.3, 252.9, 'high'),    # VERSION 1 plate
    (258.0, 262.3, 'high'),    # VERSION 2 plate
    (285.0, 289.8, 'top'),     # FEB 14, 2005 plate + sign-up screen
    (311.0, 317.2, 'top'),     # quote card
    (353.6, 362.0, 'high'),    # 517 PROFILES
    (374.5, 382.0, 'left'),     # TODAY 0 visits box
    (397.8, 401.8, 'high'),    # SAN DIEGO ZOO
    (422.5, 426.9, 'high'),    # STANFORD
    (458.0, 466.0, 'right'),   # VIEWS counter on the left
    (479.9, 481.9, 'top'),     # MARKETING BUDGET plate
    (485.9, 494.6, 'top'),     # 1,000,000 VIEWS plate + player bar
    (494.7, 496.9, 'top'),     # cute note
    (504.6, 510.3, 'top'),     # $3.5M cheque + plate
    (516.3, 524.2, 'high'),    # DESK box
    (527.9, 533.0, 'top'),     # player bar
    (533.4, 537.1, 'top'),     # traffic graph
    (549.9, 559.4, 'top'),     # 65,000 / < 70 PEOPLE plates
    (561.6, 571.0, 'top'),     # $ sign, $1,000,000 / MONTH plate
    (571.2, 574.6, 'high'),    # player bar
    (574.7, 583.2, 'top'),     # LEMONADE stand
    (586.2, 591.5, 'top'),     # 3x LIMIT
    (591.5, 595.6, 'high'),    # player bar
    (600.4, 605.5, 'top'),    # TAKEDOWN NOTICE
    (614.0, 617.5, 'top'),     # HUNDREDS OF MILLIONS?
    (617.5, 622.5, 'high'),    # "the single worst business meeting"
    (625.8, 631.5, 'top'),     # email "save your meal money"
    (633.3, 634.7, 'high'),    # OHIO plate
    (638.2, 645.4, 'top'),     # U-TUBE.COM plate, address bar
    (645.4, 649.8, 'top'),     # address bars
    (666.3, 675.0, 'top'),     # chat window, $250-500M?
    (677.6, 684.2, 'top'),     # NEVER RICH sign
    (736.7, 738.2, 'high'),    # newspapers
    (738.9, 743.2, 'high'),    # PAGES box
    (743.8, 748.6, 'high'),    # "...it will be Denny's." plate
    (770.8, 776.0, 'top'),     # OFFER paper
    (785.8, 789.6, 'low+box'), # DAY calendar fills the frame: bottom + box
    (793.7, 795.2, 'top'),     # 3:00 AM plate
    (831.0, 835.8, 'top'),     # $345M
    (848.4, 850.2, 'high'),    # "It sounded good to me."
    (864.3, 866.5, 'top'),     # 7 YEARS
    (866.9, 871.1, 'high'),    # SETTLED plate
    (894.6, 895.8, 'top'),     # $11B / QUARTER
    (896.2, 899.7, 'high'),    # $1.65B = 2 WEEKS
]
FORCE = [(0.0, 3.1, (260, 0)),        # hook v2 clock: clear the player title 'three guys and a garage' (>= 20 px)
         (3.1, 5.4, (0, 0)),          # keep bottom centre
         (8.5, 11.5, (0, -175))]       # hook v2 clock: $1.65B plate stands right under the line -> lift above it
FORCE_FILM = [(131.3, 137.6, (200, 0))]   # film clock: clear the STEVE CHEN plate (>= 20 px)
HOOK_PLACE = [(3.1, 5.1, 'top'),       # hook v2: player bar / BANK monitor
              (5.5, 11.5, 'high')]     # ALMOST BROKE and $1.65B plates; 0-3 s low, under the YouTube icon




# ---- phrases already written big on screen are not subtitled (owner's rule) ----
HOOK_TEXTS = [(5.9, 7.2, 'ALMOST BROKE'),                 # hook v2 clock, read off the frames
              (8.8, 11.4, '$1,650,000,000 $1.65B')]
STOP = set('the a an and of to in on at for is it its it\'s was are be by with from that this as or but not '
           'he she they we you i his her their our your my one about more than so what who how every then some named'.split()) | {"there's"}
WNUM = {'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8,
        'nine': 9, 'ten': 10, 'twenty': 20, 'nineteen': 19, 'fifteen': 15}
MULT = {'billion': 1e9, 'b': 1e9, 'million': 1e6, 'm': 1e6, 'thousand': 1e3, 'k': 1e3}


def numbers_in(text):
    import re
    out = set()
    for m in re.finditer(r'(\d[\d,]*(?:\.\d+)?)\s*(billion|million|thousand|[bmk])?\b', text.lower()):
        v = float(m.group(1).replace(',', ''))
        out.add(round(v * MULT.get(m.group(2) or '', 1), 3))
    for w in re.findall(r'[a-z]+', text.lower()):
        if w in WNUM: out.add(float(WNUM[w]))
    return out


def content_words(text):
    import re
    return {w for w in re.findall(r"[a-z][a-z'\-]+", text.lower().replace('’', "'")) if len(w) >= 3 and w not in STOP}


def screen_texts():
    """[(from, to, text)] on the film clock from the animatic shot list (texts appear at t, stay to shot end)"""
    d = json.load(open(ROOT / 'animatic' / 'timing.json', encoding='utf-8'))
    return [(x['t'], s['end'], x['what']) for s in d['shots'] for x in s.get('texts', [])]


def on_screen(s, e, text, scr):
    """the screen text that already says this phrase, or None. Skip only if the screen carries >= 70 % of the
    phrase's significant tokens (content words + numbers), or the phrase is short (<= 4 words) and its key
    number/word is on a real plate (not a bare 1-2 character counter)."""
    pn = numbers_in(text) - {0.0}
    pw = content_words(text) - set(MULT) - set(WNUM) - {'dollars', 'bucks'}
    n_sig = len(pn) + len(pw)
    short = len(text.split()) <= 4
    for a, b, what in scr:
        if min(e, b) - max(s, a) < 0.3:
            continue
        hit = len(pn & numbers_in(what)) + len(pw & content_words(what))
        if not hit:
            continue
        if n_sig and (hit / n_sig >= 0.7 or short and hit / n_sig > 0.5 and len(what.strip()) >= 3):
            return what
    return None


def in_zone(s, e, table):
    return any(min(e, b) - max(s, a) > 0.2 for a, b, _ in table)


_ADV = None


def width(text):
    """rendered width in px from the font's advance widths"""
    global _ADV
    if _ADV is None:
        from fontTools.ttLib import TTFont
        f = TTFont(str(HERE / 'fonts' / 'Nunito-ExtraBold.ttf'))
        cm, hm = f.getBestCmap(), f['hmtx']
        _ADV = {c: hm[g][0] / 1000 for c, g in cm.items()}
    return sum(_ADV.get(ord(ch), 0.55) for ch in text) * PX_EM


def ats(t):
    t = max(0, t)
    h, m = int(t // 3600), int(t % 3600 // 60); s = t % 60
    return f'{h}:{m:02d}:{s:05.2f}'


def ts(t):
    t = max(0, t)
    h, m = int(t // 3600), int(t % 3600 // 60); s = t % 60
    ms = int(round((s % 1) * 1000)); s = int(s)
    if ms == 1000: s, ms = s + 1, 0
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def duration(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'csv=p=0', str(p)]).decode().strip())


def luma_track(video):
    """grey 320x180 frames at 4 fps -> numpy array [n, 180, 320]"""
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(video), '-vf', 'fps=4,scale=320:180,format=gray',
                          '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 180, 320)


def box_rect(x0, x1, dy):
    """phrase box in 1080p: left, top, right, bottom"""
    return x0 - 30, BASE - CAP - 30 + dy, x1 + 30, BASE + DESC + 12 + dy


def samples(frames, s, e, rect):
    import numpy as np
    l, t, r, b = (max(0, int(v / 6)) for v in rect)
    idx = [min(len(frames) - 1, int(x * 4)) for x in np.linspace(s + 0.05, max(s + 0.05, e - 0.05), 5)]
    return [frames[i, t:b, l:r].astype(np.float32) for i in idx]


def busy(m):
    """edge density: on-screen lettering and UI give strong gradients"""
    import numpy as np
    return max(float(np.abs(np.diff(a, axis=1)).mean() + np.abs(np.diff(a, axis=0)).mean()) for a in m)


def light(m):
    return max(float(a.mean()) for a in m) > BRIGHT or max(float((a > 200).mean()) for a in m) > 0.3


def rounded(w, h, r):
    """ASS vector path: rounded rectangle w x h, corner radius r (bezier corners)"""
    k = r * 0.45
    return (f'm {r} 0 l {w - r} 0 b {w - k} 0 {w} {k} {w} {r} l {w} {h - r} b {w} {h - k} {w - k} {h} {w - r} {h} '
            f'l {r} {h} b {k} {h} 0 {h - k} 0 {h - r} l 0 {r} b 0 {k} {k} 0 {r} 0')


def phrase_events(S, E, words, dx, dy, box, fin, fout):
    """ASS events of one phrase: optional box (layer 0) + one event per word (layer 1)"""
    texts = [w[0] for w in words]
    sp = width(' ')
    ws = [width(t) for t in texts]
    total = sum(ws) + sp * (len(ws) - 1)
    x = 960 + dx - total / 2
    y = BASE + DESC + dy
    rise = 8 if fin else 0
    fad = f'\\fad({120 if fin else 0},{100 if fout else 0})'
    ev = []
    cx0 = 960 + dx                     # layer 0: soft shadow of the whole phrase (no box, by owner's decision)
    ev.append(f'Dialogue: 0,{ats(S)},{ats(E)},S,,0,0,0,,{{\\an2\\move({cx0:.1f},{y + rise:.1f},{cx0:.1f},{y:.1f},0,120)'
              f'{fad}\\blur6}}{" ".join(texts)}')
    for (t_, s, e), w in zip(words, ws):
        cx = x + w / 2
        a = max(0, int((s - LEAD - S) * 1000))
        z = max(a + 140, int((e - LEAD - S) * 1000))
        tags = (f'\\an2\\move({cx:.1f},{y + rise:.1f},{cx:.1f},{y:.1f},0,120){fad}\\blur0.6'
                f'\\1c{WHITE}\\1a{DIM}'
                f'\\t({a},{a + 40},\\1c{YELLOW}\\1a&H00&)'
                f'\\t({a},{a + 60},\\fscx108\\fscy108)\\t({a + 60},{a + 120},\\fscx104\\fscy104)'
                f'\\t({z},{z + 80},\\1c{WHITE}\\fscx100\\fscy100)')
        ev.append(f'Dialogue: 1,{ats(S)},{ats(E)},W,,0,0,0,,{{{tags}}}{t_}')
        x += w + sp
    return ev


def build_ass(kc, frames, zones):
    """kc: [(S, E, text, words, zone_clock_offset)] on the video clock"""
    out, stats = [], {'box': 0, 'shift': 0}
    for i, (S, E, text, words, off) in enumerate(kc):
        prev_gap = S - kc[i - 1][1] if i else 9
        next_gap = kc[i + 1][0] - E if i + 1 < len(kc) else 9
        if 0 <= next_gap < 0.15:
            E = kc[i + 1][0]                              # hand over directly, no blink
        total = width(text)
        best = None
        x0 = 960 - total / 2
        base_light = light(samples(frames, S, E, box_rect(x0, x0 + total, 0)))
        cands = SHIFTS if base_light or in_zone(S - off, E - off, zones) else SHIFTS[:1]
        for dx, dy in cands:
            x0 = 960 + dx - total / 2
            if x0 < 60 or x0 + total > 1860:
                continue
            m = samples(frames, S, E, box_rect(x0, x0 + total, dy))
            c = busy(m) + 0.01 * abs(dx) + 0.02 * abs(dy) + (40 if light(m) else 0)
            if (dx, dy) == (0, 0):
                base = (c, dx, dy, light(m))
            if best is None or c < best[0]:
                best = (c, dx, dy, light(m))
        if base[0] < 40 and best[0] > 0.7 * base[0]:
            best = base                                   # shift only for a clear gain: keep one eye zone
        forced = ([f for a, b, f in FORCE if min(E, b) - max(S, a) > 0.2] if off == 0.0 else
                  [f for a, b, f in FORCE_FILM if min(E - off, b) - max(S - off, a) > 0.2])
        if forced:
            best = (0, *forced[0], best[3])
        _, dx, dy, bx = best
        stats['box'] += bx; stats['shift'] += (dx, dy) != (0, 0)
        out += phrase_events(S, E, words, dx, dy, bx, prev_gap >= 0.15, next_gap >= 0.15)
    return out, stats


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('--hook', help='hook video: transcribe it and take its length')
    ap.add_argument('--hook-len', type=float, help='hook length, s (uses existing L006_hook_en.json)')
    ap.add_argument('--out', default=str(ROOT / 'film' / 'out' / 'final' / 'L006_final_subs.mp4'))
    ap.add_argument('--crf', type=int, default=16)
    ap.add_argument('--subs-only', action='store_true')
    ap.add_argument('--from', dest='t0', type=float)
    ap.add_argument('--to', dest='t1', type=float)
    a = ap.parse_args()

    hook_json = HERE / 'L006_hook_en.json'
    if a.hook:
        import make_subs
        lines = make_subs.hook_lines(Path(a.hook))
        json.dump({'source': Path(a.hook).name, 'cues': make_subs.build(lines), 'kcues': make_subs.kbuild(lines)},
                  open(hook_json, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        hook_len = duration(a.hook)
    elif a.hook_len is not None:
        hook_len = a.hook_len
    else:
        sys.exit('give --hook HOOK.mp4 or --hook-len SECONDS')
    vlen = duration(a.video)
    print(f'hook {hook_len:.3f} s, video {vlen:.3f} s')

    hook = json.load(open(hook_json, encoding='utf-8'))
    film = json.load(open(HERE / 'L006_film_en.json', encoding='utf-8'))

    # .srt for YouTube: plain phrases
    srt = [(s, min(e, hook_len - 0.02), t) for s, e, t in hook['cues']]
    srt += [(s + hook_len, e + hook_len, t) for s, e, t in film['cues']]
    srt = [c for c in srt if c[0] < vlen]
    (HERE / 'L006_en.srt').write_text('\n'.join(f'{i}\n{ts(s)} --> {ts(e)}\n{t.replace(chr(92) + "N", chr(10))}\n'
                                               for i, (s, e, t) in enumerate(srt, 1)), encoding='utf-8')

    # karaoke .ass
    kc = [(s, min(e, hook_len - 0.02), t, w, 0.0) for s, e, t, w in hook['kcues']]
    kc += [(s + hook_len, e + hook_len, t, [[x, ws + hook_len, we + hook_len] for x, ws, we in w], hook_len)
           for s, e, t, w in film['kcues']]
    kc = [c for c in kc if c[0] < vlen]
    scr_f = screen_texts()
    keep, skipped = [], []
    for c in kc:
        S0, E0, t, w, off = c
        hit = on_screen(S0, E0, t, HOOK_TEXTS) if off == 0.0 else on_screen(S0 - off, E0 - off, t, scr_f)
        (skipped if hit else keep).append((c, hit))
    kc = [c for c, _ in keep]
    (HERE / 'SKIPPED.md').write_text(
        '# L006 — фразы без субтитра (уже написаны крупно на экране)\n\n'
        'Время — по шкале итогового видео. Правило и автоопределение — burn.py (`on_screen`, тексты из '
        '`animatic/timing.json` и HOOK_TEXTS). В .srt для YouTube эти фразы есть.\n\n'
        '| время | фраза | на экране |\n|---|---|---|\n'
        + ''.join(f'| {ts(c[0])[:-4]} | {c[2]} | {h} |\n' for c, h in skipped), encoding='utf-8')
    print(len(skipped), 'phrases skipped (on screen) -> SKIPPED.md')
    print('measuring the picture under the subtitle band...')
    frames = luma_track(a.video)
    zones_h = [(x, y, m) for x, y, m in HOOK_PLACE]
    ev_h, st_h = build_ass([c for c in kc if c[4] == 0.0], frames, zones_h)
    ev_f, st_f = build_ass([c for c in kc if c[4] != 0.0], frames, PLACE)
    ass = ('[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 2\n'
           'ScaledBorderAndShadow: yes\nYCbCr Matrix: None\n\n[V4+ Styles]\n'
           'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, '
           'Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, '
           'Alignment, MarginL, MarginR, MarginV, Encoding\n' + STYLE + '\n\n[Events]\n'
           'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n'
           + '\n'.join(ev_h + ev_f) + '\n')
    (HERE / 'L006_en.ass').write_text(ass, encoding='utf-8')
    print(len(srt), 'srt cues;', len(kc), 'karaoke phrases; box', st_h['box'] + st_f['box'],
          'shifted', st_h['shift'] + st_f['shift'])
    if a.subs_only:
        return

    cut = []
    if a.t0 is not None:
        cut = ['-ss', str(a.t0), '-to', str(a.t1)]
    vf = 'subtitles=L006_en.ass:fontsdir=fonts'
    if a.t0 is not None:     # keep subtitle clock = source clock when cutting a test stretch
        vf = f'setpts=PTS+{a.t0}/TB,{vf},setpts=PTS-STARTPTS'
    cmd = ['ffmpeg', '-hide_banner', '-y'] + cut + ['-i', str(Path(a.video).resolve()), '-vf', vf,
           '-c:v', 'libx264', '-preset', 'slow', '-crf', str(a.crf), '-pix_fmt', 'yuv420p',
           '-c:a', 'copy' if a.t0 is None else 'aac', '-movflags', '+faststart', str(Path(a.out).resolve())]
    print(' '.join(cmd))
    subprocess.run(cmd, cwd=HERE, check=True)
    print('done:', a.out, f'{duration(a.out):.3f} s')


if __name__ == '__main__':
    main()
