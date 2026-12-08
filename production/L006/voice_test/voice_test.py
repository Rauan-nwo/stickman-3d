# -*- coding: utf-8 -*-
"""voice_test.py — проба голоса рассказчика L006 (Fish Audio, только бесплатная модель s2.1-pro-free).

  python production/L006/voice_test/voice_test.py [A B C D]     — синтез + сборка + loudnorm -16 LUFS
  C:/dev/tools/sound-venv/Scripts/python.exe production/L006/voice_test/voice_test.py check   — whisper + замеры -> out/report.json

Варианты — variants.json (голос, speed, файл режиссуры). Строка режиссуры: «{tempo=… gap=…} [метка] текст» — как в
production/L005/voice_fish (tempo — множитель к speed варианта, gap — пауза перед строкой, с). Каждая строка — отдельный
запрос (кеш out/fish_cache/), края дубля обрезаются по тишине, строки склеиваются с паузами gap. Музыки нет.
Передубль строки: в variants.json варианту добавить "take": {"<номер строки>": "r1"} (другой ключ кеша).
"""
import json, os, re, subprocess, sys
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, D)
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass
OUT = os.path.join(D, 'out'); SR = 44100
OPTS = re.compile(r'^\{([^}]*)\}\s*'); TAG = re.compile(r'\[[a-z][a-z \-]*\]\s*')
KNOWN = {'serious', 'calm', 'confident', 'break', 'emphasis', 'sarcastic', 'curious', 'mysterious', 'warm', 'soft tone',
         'amused', 'hopeful', 'satisfied'}
PLAIN = ("In nineteen ninety-nine, a design student in Pennsylvania reads about a tiny startup that beams money between "
         "Palm Pilots. He sends a résumé. They fly him out, sit him down, and say: okay — draw us a logo. He draws it. "
         "Two days later, Chad Hurley is the first designer at PayPal. He's also sleeping on a friend's floor and "
         "borrowing money for pizza. So what do you think happens to a kid like that when the company sells for one and "
         "a half billion dollars? Hm? Well. Not what you'd expect.")
WORDS = len([w for w in PLAIN.split() if re.search(r'\w', w)])


def rows(fn):
    res = []
    for l in open(os.path.join(D, fn), encoding='utf-8'):
        l = l.strip()
        if not l: continue
        m = OPTS.match(l); opt = dict(kv.split('=') for kv in m[1].split()); d = l[m.end():]
        tags = re.findall(r'\[([a-z][a-z \-]*)\]', d)
        assert len(tags) <= 3 and all(t in KNOWN for t in tags), (fn, tags)
        res.append({'directed': d, 'text': re.sub(r'\s+', ' ', TAG.sub('', d)).strip(),
                    'tempo': float(opt.get('tempo', 1)), 'gap': float(opt.get('gap', 0.2))})
    assert ' '.join(r['text'] for r in res) == PLAIN, fn      # слова пробы не менялись
    return res


def dec(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def trim(x, thr=-45.0, pad=0.03):
    hop = int(0.01 * SR); n = len(x) // hop
    db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
    on = np.where(db > thr)[0]
    a = max(0, on[0] * hop - int(pad * SR)); b = min(len(x), (on[-1] + 1) * hop + int(pad * SR))
    y = x[a:b].copy(); f = int(0.008 * SR)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y


def build(k, v):
    import fishlib
    assert fishlib.MODEL == 's2.1-pro-free'
    parts, t, lines = [], 0.0, []
    for i, r in enumerate(rows(v['text']), 1):
        sp = round(v['speed'] * r['tempo'], 3)
        mp3 = fishlib.synth(r['directed'], v['id'], sp, 0.75, 0.75, tag=v.get('take', {}).get(str(i), ''))
        x = trim(dec(mp3)); g = r['gap'] if i > 1 else 0.15
        parts += [np.zeros(int(g * SR), np.float32), x]; t += g
        lines.append({'line': i, 'text': r['text'], 'speed': sp, 'start': round(t, 3), 'end': round(t + len(x) / SR, 3)})
        t += len(x) / SR
    parts.append(np.zeros(int(0.3 * SR), np.float32))
    y = np.concatenate(parts); wav = os.path.join(OUT, f'_{k}.wav'); dst = os.path.join(OUT, v['file'])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', wav], input=y.tobytes(), check=True)
    # loudnorm в два прохода: замер -> линейная нормализация к -16 LUFS, пик -1.5 dBTP
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    m = json.loads(e[e.rindex('{'):e.rindex('}') + 1])
    af = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', af, '-ar', str(SR), '-ac', '1', '-b:a', '192k', dst], check=True)
    os.remove(wav)
    json.dump(lines, open(os.path.join(OUT, f'lines_{k}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    dur = lines[-1]['end'] - lines[0]['start']
    print(f"{k} {v['file']}: речь+паузы {dur:.2f} с, {WORDS / dur * 60:.0f} сл/мин (цель {v['target_wpm']})", flush=True)


def norm(s):
    s = s.lower().replace('é', 'e').replace('1999', 'nineteen ninety nine').replace('1.5', 'one and a half')
    s = s.replace('hmm', 'hm')
    return re.sub(r"[^a-z' ]+", ' ', s.replace('-', ' ')).split()


def check(V):
    import difflib
    from faster_whisper import WhisperModel
    wm = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=8)
    rep = {}
    for k, v in V.items():
        p = os.path.join(OUT, v['file'])
        if not os.path.exists(p): continue
        lines = json.load(open(os.path.join(OUT, f'lines_{k}.json'), encoding='utf-8'))
        segs, _ = wm.transcribe(p, language='en', beam_size=5, word_timestamps=True, condition_on_previous_text=False)
        ws = [w for s in segs for w in s.words]; hyp = ' '.join(w.word.strip() for w in ws)
        ref, h = norm(PLAIN), norm(hyp)
        diff = [f"{tag}: {' '.join(ref[a:b])!r} -> {' '.join(h[c:d])!r}"
                for tag, a, b, c, d in difflib.SequenceMatcher(None, ref, h, autojunk=False).get_opcodes() if tag != 'equal']
        fdur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                    capture_output=True, text=True).stdout)
        dur = lines[-1]['end'] - lines[0]['start']
        speech = sum(l['end'] - l['start'] for l in lines)
        e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True,
                           text=True, encoding='utf-8', errors='replace').stderr
        lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]); peak = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1])
        # паузы внутри строк (тише -42 dB от пика дольше 0.25 с) — куда легли [break] и запятые
        x = dec(p); hop = int(0.02 * SR); n = len(x) // hop
        db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9); db -= db.max()
        inner = []
        for l in lines:
            a, b = int(l['start'] / 0.02) + 3, int(l['end'] / 0.02) - 3; i = a
            while i < b:
                if db[i] < -42:
                    j = i
                    while j < b and db[j] < -42: j += 1
                    if (j - i) * 0.02 >= 0.25: inner.append({'line': l['line'], 't': round(i * 0.02, 2), 'dur': round((j - i) * 0.02, 2)})
                    i = j
                else: i += 1
        gaps = [round(lines[i]['start'] - lines[i - 1]['end'], 2) for i in range(1, len(lines))]
        per = [round(len(l['text'].split()) / (l['end'] - l['start']) * 60) for l in lines if len(l['text'].split()) >= 4]
        ldur = [round(l['end'] - l['start'], 2) for l in lines]
        rep[k] = {'file': v['file'], 'voice': v['voice'], 'id': v['id'], 'speed': v['speed'], 'words': WORDS,
                  'file_dur': round(fdur, 2), 'dur': round(dur, 2), 'wpm': round(WORDS / dur * 60),
                  'wpm_speech_only': round(WORDS / speech * 60), 'wpm_lines_min_max': [min(per), max(per)],
                  'line_dur': ldur, 'gaps': gaps, 'inner_pauses': inner, 'lufs': lufs, 'peak_dbfs': peak, 'asr': hyp, 'diff': diff}
        print(k, json.dumps({a: b for a, b in rep[k].items() if a not in ('id',)}, ensure_ascii=False), flush=True)
    json.dump(rep, open(os.path.join(OUT, 'report.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    V = json.load(open(os.path.join(D, 'variants.json'), encoding='utf-8'))
    a = sys.argv[1:]
    if a and a[0] == 'check': check(V)
    else:
        for k in (a or list(V)): build(k, V[k])
