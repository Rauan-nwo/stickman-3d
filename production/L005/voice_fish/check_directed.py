# -*- coding: utf-8 -*-
"""check_directed.py — сверка narration_directed.txt с narration.txt: тот же говорящий, тот же текст без меток и префикса
{tempo/gap}, не больше 3 меток на строку, только известные метки (KNOWN). Отступления от текста (произношение) — в ALLOW.

  python production/L005/voice_fish/check_directed.py
"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fish_voice as F

KNOWN = {'serious', 'calm', 'confident', 'break', 'emphasis', 'sarcastic', 'curious', 'mysterious', 'bored', 'skeptical',
         'worried', 'confused', 'satisfied', 'sad', 'excited', 'happy', 'hopeful', 'soft tone', 'surprised', 'whispering',
         'impatient', 'warm', 'sighing', 'chuckling',
         # L004: из документации S2 (docs.fish.audio, emotions) и свободные — проверены пробой хука
         'amused', 'shocked', 'delighted', 'proud', 'embarrassed', 'indifferent', 'resigned'}
ALLOW = {'Bache': 'Baytch'}   # L005: строки 107, 199, 200, 202 — «Bache» читается «BAYTCH» (рифма с буквой H; так произносил основатель Jules Bache)

if __name__ == '__main__':
    rows = F.load('en'); bad = 0
    for r in rows:
        tags = re.findall(r'\[([a-z][a-z \-]*)\]', r['directed'])
        plain = re.sub(r'\s+', ' ', F.TAG.sub('', r['directed'])).strip()
        ref = r['text']
        for a, b in ALLOW.items(): ref = ref.replace(a, b)
        msg = []
        if plain != ref: msg.append(f'text: {plain!r} != {ref!r}')
        if len(tags) > 3: msg.append(f'{len(tags)} tags')
        unk = [t for t in tags if t not in KNOWN]
        if unk: msg.append(f'unknown {unk}')
        if msg: bad += 1; print(r['line'], r['speaker'], '; '.join(msg))
    n = [r for r in rows if r['speaker'] == 'NARRATOR']
    print('lines', len(rows), 'narrator', len(n), 'problems', bad,
          '| tempo range', min(r['tempo'] for r in n), '-', max(r['tempo'] for r in n),
          '| gaps set', sum(1 for r in rows if r['gap'] is not None))
    sys.exit(1 if bad else 0)
