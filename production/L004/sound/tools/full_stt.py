#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
full_stt.py — разборчивость всего ролика: Whisper по сухому голосу (sound/out/full/voice.wav) и по мастеру (sound/out/master.wav),
WER к тексту голоса (animatic/words.json). Разница WER мастер − голос = сколько слов «съели» музыка и эффекты.

  python -X utf8 sound/tools/full_stt.py [--model medium.en] [--mix sound/out/master.wav]      (из production/L004; системный питон с faster-whisper)
Пишет sound/out/full_v2/stt.json и дописывает его в full_check.json (если есть).
"""
import argparse, json, re
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]; L = HERE.parent


def nw(s): return re.sub(r"[^\w$%' ]", ' ', s.lower().replace('-', ' ').replace('—', ' '), flags=re.UNICODE).split()


def wer(r, h):
    r, h = nw(r), nw(h); d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(h) + 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (r[i - 1] != h[j - 1]))
    return d[len(h)] / max(1, len(r))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--model', default='medium.en'); ap.add_argument('--mix', default='sound/out/master.wav')
    ap.add_argument('--voice', default='sound/out/full/voice.wav'); ap.add_argument('--out', default='sound/out/full_v2/stt.json'); a = ap.parse_args()
    from faster_whisper import WhisperModel
    m = WhisperModel(a.model, device='cpu', compute_type='int8', cpu_threads=8)
    ref = ' '.join(w['w'] for w in json.load(open(L / 'animatic/words.json', encoding='utf-8'))['words'])
    out = {'model': a.model, 'device': 'cpu int8'}
    for k, p in (('voice', a.voice), ('mix', a.mix)):
        segs, _ = m.transcribe(str(L / p), language='en', beam_size=5, vad_filter=False, condition_on_previous_text=False)
        out[k] = ' '.join(s.text.strip() for s in segs); print(k, 'готово', flush=True)
    out['wer_voice'] = round(wer(ref, out['voice']), 4); out['wer_mix'] = round(wer(ref, out['mix']), 4)
    out['wer_delta_pp'] = round((out['wer_mix'] - out['wer_voice']) * 100, 2)
    json.dump(out, open(L / a.out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    fc = HERE / 'out' / 'full_v2' / 'full_check.json'
    if fc.exists():
        F = json.load(open(fc, encoding='utf-8')); F['stt'] = {k: out[k] for k in ('model', 'wer_voice', 'wer_mix', 'wer_delta_pp')}
        json.dump(F, open(fc, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps({k: out[k] for k in ('model', 'wer_voice', 'wer_mix', 'wer_delta_pp')}))


if __name__ == '__main__':
    main()
