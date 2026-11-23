#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
whisper_rest.py — слышит ли распознавание речи слова в фоне без голоса (музыка + эффекты + подложки). Должно быть пусто:
в подложках залов и толп не должно быть разборчивой речи, в синтезе — «голосов».

  python -X utf8 sound/tools/whisper_rest.py sound/out/ch0_1 [--model small.en] [--json out.json]   (системный питон: faster-whisper)

Два прохода: с VAD (как слушает зритель: только участки, похожие на речь) и без VAD (строже — Whisper склонен «досочинять» по музыке:
такие строки с no_speech_prob ≥ 0.6 отмечаются как галлюцинации, а не как речь). Итог: слова с VAD — 0, без VAD — только галлюцинации.
"""
import argparse, json
from pathlib import Path
import subprocess
import numpy as np


import re
# известные «досочинения» Whisper на музыке и шуме (не речь в записи): титры роликов, «спасибо», «пока», ноты
HALLU = re.compile(r"^(thanks?( you)?( so much)?( for watching)?|thank you|you|bye|so|okay|i'?ll see you( guys)?( in the next (video|one))?|see you( next time)?|"
                   r"please subscribe.*|subscribe.*|music|[♪♫ .]+|\.+)[.!?]*$", re.I)
CAPTION = re.compile(r"^[\[(*].*[\])*]$|^[A-Z][A-Z ,'&-]{3,}[.!]?$")      # [MUSIC], (applause), CHEERING AND APPLAUSE — подпись звука, а не слова
SOUNDTAG = re.compile(r"^(music|applause|laughter|laughing|cheering|cheers|crowd|silence|noise|bell|bells|ringing|footsteps|whooshing|clapping)([ ,&and]+(music|applause|laughter|cheering|clapping))*[.!]*$", re.I)   # подпись звука словом
LAUGH = re.compile(r"^((ha|he|ho)[ -]?)+[.!]*$", re.I)


def kind_of(text):
    t = text.strip()
    if not t: return 'empty'
    if len(re.sub(r'[^A-Za-z]', '', t)) <= 2: return 'hallucination'   # одна-две буквы («F») — обрывок, не речь
    if CAPTION.match(t) or SOUNDTAG.match(t): return 'caption'
    if LAUGH.match(t): return 'laugh'
    if HALLU.match(t): return 'hallucination'
    ws = re.findall(r"[a-z']+", t.lower())   # петля повтора без VAD («I'm sorry, I'm sorry, …» на 30 с) — известная галлюцинация Whisper
    if len(ws) >= 6 and len(set(ws)) <= 3: return 'hallucination'
    return 'speech'


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--model', default='small.en'); ap.add_argument('--json', default=None)
    a = ap.parse_args(); d = Path(a.dir)
    ins = sum((['-i', str(d / f'{k}.wav')] for k in ('music', 'sfx', 'amb')), [])   # сумма стемов без голоса, моно 16 кГц (ffmpeg)
    raw = subprocess.run(['ffmpeg', '-v', 'error', *ins, '-filter_complex', 'amix=inputs=3:normalize=0', '-ac', '1', '-ar', '16000', '-f', 'f32le', 'pipe:1'],
                         capture_output=True, check=True).stdout
    x16 = np.frombuffer(raw, '<f4').astype(np.float32)
    x16 = x16 / (np.abs(x16).max() + 1e-9) * .7          # громко, как речь: так Whisper ловит даже тихую разборчивую речь
    from faster_whisper import WhisperModel
    m = WhisperModel(a.model, device='cpu', compute_type='int8'); res = {}
    for name, vad in (('vad', True), ('no_vad', False)):
        segs, _ = m.transcribe(x16, language='en', vad_filter=vad, beam_size=5, condition_on_previous_text=False)
        S = [{'t0': round(s.start, 2), 't1': round(s.end, 2), 'text': s.text.strip(), 'no_speech_prob': round(s.no_speech_prob, 2), 'avg_logprob': round(s.avg_logprob, 2)} for s in segs]
        for s_ in S: s_['kind'] = kind_of(s_['text'])
        speech = [s for s in S if s['kind'] == 'speech' and s['no_speech_prob'] < .6 and s['avg_logprob'] > -1.0]
        res[name] = {'segments': S, 'speech_like': speech}
        print(f"{name}: сегментов {len(S)}, похожих на речь {len(speech)}: " + ' | '.join(f"{s['t0']}–{s['t1']} «{s['text']}» [{s['kind']}] ns={s['no_speech_prob']} lp={s['avg_logprob']}" for s in S[:12]))
    res['ok'] = not res['vad']['speech_like'] and not res['no_vad']['speech_like']
    print('ИТОГ:', 'пусто — речи в фоне нет' if res['ok'] else 'ЕСТЬ похожее на речь — смотреть сегменты')
    if a.json: json.dump(res, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
