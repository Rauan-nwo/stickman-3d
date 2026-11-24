# -*- coding: utf-8 -*-
"""retake.py — передубль выбранных строк (whisper слышит другое слово в нескольких моделях): до N новых дублей, лучший
по сходству (base.en) ставится в fish_takes_en.json. Шкала не заморожена — после этого assemble en --retime.

  python production/L004/voice_fish/retake.py 70 [N=4]
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fish_voice as F

if __name__ == '__main__':
    line = int(sys.argv[1]); n = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    rows = {r['line']: r for r in F.load('en')}; takes = F.load_takes('en'); r = rows[line]; t = takes[str(line)]
    best = t['score']; print('current', best['sim'], best['asr'])
    for k in range(10, 10 + n):
        s = F.check('en', r, F.take_path(r, k)); print(f'take {k}: sim={s["sim"]} leak={s["leak"]} | {s["asr"]}', flush=True)
        if F.rank(s) > F.rank(best): best = s
        if s['sim'] >= 0.98 and not s['bad']: break
    t['path'] = best['path']; t['score'] = best; F.save_takes('en', takes)
    print('chosen', os.path.basename(best['path']), best['sim'])
