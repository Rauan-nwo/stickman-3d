# -*- coding: utf-8 -*-
"""make_samples.py — сэмплы кандидатов VoiceGen -> samples/<hero>__<voice>.mp3 (−16 LUFS) + whisper/уровни -> samples/check.json
   уровни raw_* — до нормировки (шёпот должен быть тише крика, крик без клиппинга)."""
import json, os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import vglib as G
C = json.load(open(os.path.join(D, 'candidates.json'), encoding='utf-8'))
S = os.path.join(D, 'samples'); os.makedirs(S, exist_ok=True)
TAGW = {'emotion', 'value', 'volume', 'ratio', 'speed', 'break', 'time', 'calm', 'excited', 'confused', 'tired', 'anxious', 'panicked', 'neutral'}
def words(s): return re.sub(r"[^a-z0-9' ]", ' ', s.lower().replace('-', ' ')).split()
res = {}
for hero, h in C.items():
    if hero.startswith('_'): continue
    for vid, name, why in h['cands']:
        raw = G.synth(h['text'], vid)
        x = G.V.dec(raw); a, b, ch, ct = G.V.trim_bounds(x)
        I0, tp0 = G.loud(raw)
        out = os.path.join(S, f'{hero.lower()}__{name.lower()}.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a / G.V.SR:.3f}', '-to', f'{b / G.V.SR:.3f}', '-i', raw, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '1', '-b:a', '192k', out], check=True)
        I1, tp1 = G.loud(out)
        heard = ' '.join(w for w, _, _ in G.V.asr(out))
        want = words(G.clean(h['text'])); got = words(heard)
        miss = [w for w in want if w not in got]; extra = [w for w in got if w in TAGW and w not in want]
        res[os.path.basename(out)] = dict(hero=hero, id=vid, name=name, raw_lufs=I0, raw_peak=tp0, raw_rms=round(G.V.active_rms_db(x[a:b]), 1), lufs=I1, peak=tp1,
                                          dur=round((b - a) / G.V.SR, 2), cut_tail=ct, heard=heard, missing=miss, tag_read=extra)
        print(f'{hero:12} {name:9} raw {I0:6.1f} LUFS pk {tp0:5.1f} -> {I1:5.1f}/{tp1:5.1f} {res[os.path.basename(out)]["dur"]:4.1f}s | {heard!r} miss={miss} tags={extra}', flush=True)
        json.dump(res, open(os.path.join(S, 'check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(G.V.balance())
