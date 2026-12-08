# -*- coding: utf-8 -*-
"""recheck_small.py — повторная проверка выбросов whisper моделью small.en (base.en путает имена и короткие слова).

  python production/L005/voice_fish/recheck_small.py 45 66 70 …
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fishlib, fish_voice as F
from faster_whisper import WhisperModel

if __name__ == '__main__':
    m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=8)
    rows = {r['line']: r for r in F.load('en')}; tk = F.load_takes('en')
    for n in map(int, sys.argv[1:]):
        r = rows[n]; w = F.trimmed(tk[str(n)]['path'])
        segs, _ = m.transcribe(w, language='en', beam_size=5, vad_filter=False, condition_on_previous_text=False)
        hyp = ' '.join(s.text.strip() for s in segs)
        s = F.score('en', r['text'], hyp, fishlib.probe(w))
        print(f"{n:3d} {r['speaker']:14s} sim={s['sim']} leak={s['leak']} | {r['text']} | {hyp}", flush=True)
