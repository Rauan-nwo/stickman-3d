# -*- coding: utf-8 -*-
"""make_samples.py — сэмплы кандидатов (Fish s2.1-pro-free через fishlib L006) -> samples/<hero>__<voice>.mp3 (−16 LUFS) + проверка whisper -> samples/check.json"""
import json, os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', 'L006', 'voice_test'))
import fishlib
C = json.load(open(os.path.join(D, 'candidates.json'), encoding='utf-8'))
S = os.path.join(D, 'samples'); os.makedirs(S, exist_ok=True)
from faster_whisper import WhisperModel
M = WhisperModel('small.en', device='cpu', compute_type='int8')
def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
def words(s): return re.sub(r"[^a-z0-9' ]", ' ', re.sub(r'\[[^\]]*\]', ' ', s.lower()).replace('-', ' ')).split()
def stats(p):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1]); return I, tp
TAGS = {'whispering', 'shouting', 'break', 'confused', 'nervous', 'panicked'}
res = {}
for hero, h in C.items():
    if hero.startswith('_'): continue
    for vid, name, why in h['cands']:
        raw = fishlib.synth(h['text'], vid, 1.0, 0.75, 0.75)
        I0, tp0 = stats(raw)
        out = os.path.join(S, f'{hero.lower()}__{slug(name)}-{vid[:6]}.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '192k', out], check=True)
        I1, tp1 = stats(out)
        segs, _ = M.transcribe(out, language='en', beam_size=5)
        heard = ' '.join(s.text for s in segs).strip()
        want, got = words(h['text']), words(heard)
        miss = [w for w in want if w not in got]; tagread = [w for w in got if w in TAGS]
        res[os.path.basename(out)] = dict(hero=hero, id=vid, name=name, raw_lufs=I0, raw_peak=tp0, lufs=I1, peak=tp1, heard=heard, missing=miss, tag_read=tagread)
        print(f'{hero:13} {name[:22]:22} raw {I0:6.1f} LUFS pk {tp0:5.1f} | {heard!r} miss={miss} tags={tagread}', flush=True)
json.dump(res, open(os.path.join(S, 'check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
