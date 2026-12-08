# -*- coding: utf-8 -*-
"""film/hook/hook_voice.py — голос холодного хука L006 (Wade 2.0, VoiceGen) тем же способом, что дорожка фильма (voice_vg/vg_voice.py).
  python production/L006/film/hook/hook_voice.py      -> hook_voice.wav (44.1 кГц моно), hook_words.json (слова faster-whisper, секунды хука)
Куски = отдельные запросы, паузы между ними задаются здесь (как gap в narration.txt). Кэш — out/vg_cache (общий с фильмом)."""
import json, os, sys, wave
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.normpath(os.path.join(D, '..', '..', 'voice_vg')))
import vg_voice as V

LEAD = 0.25
CHUNKS = [  # (текст, speed, пауза перед куском)
    ("These three guys created YouTube.", 90, LEAD),
    ("Twenty months later... they were almost broke.", 84, 0.45),
    ('And about to sell it for <break time="0.45s"/> <speed ratio="0.85"/> one point six five billion dollars.', 86, 0.35),
    ("Here's how it all started.", 88, 0.55),
]
TAIL = 0.35

def main():
    parts = []
    for t, sp, gap in CHUNKS:
        p = V.synth(t, sp, take=sys.argv[1] if len(sys.argv) > 1 else ''); x = V.dec(p); a, b, _, _ = V.trim_bounds(x)
        parts.append(np.zeros(int(gap * V.SR), np.float32)); parts.append(x[a:b])
    parts.append(np.zeros(int(TAIL * V.SR), np.float32)); y = np.concatenate(parts)
    y = y / max(1e-6, np.abs(y).max()) * 0.85
    out = os.path.join(D, 'hook_voice.wav')
    with wave.open(out, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(V.SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    ws = V.asr(out, V.PROMPT); json.dump({'dur': len(y) / V.SR, 'words': [{'w': w, 's': s, 'e': e} for w, s, e in ws]}, open(os.path.join(D, 'hook_words.json'), 'w', encoding='utf-8'), indent=1)
    n = len(ws); dur = (ws[-1][2] - ws[0][1]) if ws else 0
    print(f'{len(y) / V.SR:.2f} c, слов {n}, темп {n / dur * 60:.0f} сл/мин'); print(' '.join(f'{w}@{s:.2f}' for w, s, e in ws)); print(V.balance())

if __name__ == '__main__': main()
