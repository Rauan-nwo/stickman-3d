import json, re
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8'); L = json.load(open('lines.json', encoding='utf-8')); bad = 0
norm = lambda s: re.sub(r"[^a-z ]", '', s.lower().replace('nine one one', '911').replace('twenty-three', '23').replace('-', ' ')).split()
for l in L:
    s, _ = m.transcribe(l['file'], word_timestamps=True); ws = [w for x in s for w in x.words]
    hyp = ' '.join(w.word for w in ws); a, b = norm(l['text']), norm(hyp.replace('911', 'nine one one'))
    miss = [w for w in a if w not in b]; extra = [w for w in b if w not in a]
    l['words'] = [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in ws]
    if miss or extra: bad += 1; print(l['id'], 'MISS', miss, 'EXTRA', extra, '|', hyp)
json.dump(L, open('lines.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('bad', bad)
