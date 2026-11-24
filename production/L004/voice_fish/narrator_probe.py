# -*- coding: utf-8 -*-
"""narrator_probe.py — проба рассказчика L004 на хуке: строки 1–12 narration_directed.txt (с метками и tempo) каждым
голосом-кандидатом, по TAKES дубля на строку -> «живость» (liveliness.py) и чистота (whisper base.en: сходство, утечка меток).

  python production/L004/voice_fish/narrator_probe.py

Пробы — out/narrator_probe/<голос>_l<NN>_t<k>.mp3, отчёт — out/narrator_probe/probe.json (+ печать таблицы).
Кандидаты — публичная библиотека Fish: мужские английские рассказчики без имён реальных людей/персонажей
(название, описание, теги и автор просмотрены до проб). speed всем 1.0 × tempo строки — сравнивается сам голос.
"""
import json, os, shutil, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fishlib, fish_voice as F, liveliness as LV

OUTD = os.path.join(fishlib.OUT, 'narrator_probe'); os.makedirs(OUTD, exist_ok=True)
CANDS = [
    ('Calm_Storyteller', 'e686ae649ee44f219a108aacba206c1a'),      # рассказчик L001–L003
    ('Engaging_Storyteller', 'cae6bd9461f74fdb8aa965ad74faa391'),  # middle-aged, expressive, measured
    ('Warm_Storyteller', '32fd6b57454445879c38e8377acd7aa0'),      # young, warm, conversational, playful
    ('Clear_Explainer', 'd0a4a9d7a23f418a8ba7f709d875c228'),       # middle-aged, explainer, expressive
    ('His_story', '59850eaee6304aa5afbec847a4828eaa'),             # conversational, animated, dynamic
]
LINES = range(1, 13)
TAKES = 2


def run():
    rows = [r for r in F.load('en') if r['line'] in LINES]
    jobs = [(lab, vid, r, k) for lab, vid in CANDS for r in rows for k in range(TAKES)]

    def job(a):
        lab, vid, r, k = a
        p = fishlib.synth(r['directed'], vid, round(1.0 * r['tempo'], 3), 0.75, 0.75, tag=f'np{k}')
        dst = os.path.join(OUTD, f"{lab}_l{r['line']:02d}_t{k}.mp3"); shutil.copyfile(p, dst)
        return a, p

    with ThreadPoolExecutor(3) as ex: done = list(ex.map(job, jobs))
    rep = {}
    for (lab, vid, r, k), p in done:
        w = F.trimmed(p); hyp, _ = F.transcribe('en', w)
        s = F.score('en', r['text'], hyp, fishlib.probe(w))
        st = LV.files([(w, r['text'])])[0]
        rep.setdefault(lab, {'id': vid, 'lines': []})['lines'].append(
            {'line': r['line'], 'take': k, 'tempo': r['tempo'], 'sim': s['sim'], 'leak': s['leak'], 'asr': hyp, **st})
    for lab, v in rep.items():
        L = v['lines']; summ = LV.summary(L)
        summ['sim_mean'] = round(float(np.mean([x['sim'] for x in L])), 3); summ['sim_min'] = min(x['sim'] for x in L)
        summ['leaks'] = sum(1 for x in L if x['leak'])
        # отклик на tempo: наклон log(слоги/с) по log(tempo) (1.0 — темп меняется ровно как просили)
        t = np.log([x['tempo'] for x in L]); y = np.log([x['rate'] for x in L])
        summ['tempo_slope'] = round(float(np.polyfit(t, y, 1)[0]), 2)
        v['summary'] = summ
    json.dump(rep, open(os.path.join(OUTD, 'probe.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    keys = ['f0_med_hz', 'f0_between_st', 'f0_within_st', 'f0_range_st', 'rate_cv_pct', 'tempo_slope', 'wpm_med', 'sim_mean', 'sim_min', 'leaks']
    print(f"{'voice':22s} " + ' '.join(f'{k:>13s}' for k in keys))
    for lab, v in rep.items(): print(f'{lab:22s} ' + ' '.join(f"{v['summary'][k]:>13}" for k in keys))


if __name__ == '__main__':
    run()
