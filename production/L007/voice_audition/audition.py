# -*- coding: utf-8 -*-
"""audition.py — проба рассказчика L007: один отрывок (~70 с), одна разметка (marks.json), пять голосов (candidates.json).
VoiceGen -> Cartesia sonic-3.6, клиент production/L006/voice_vg/vg_voice.py. Ключ — raw/_secrets (читает vg_voice).

  python audition.py synth     — синтез всех строк всех кандидатов (кэш out/cache, расход out/ledger.json)
  python audition.py dry       — whisper по строкам, сборка сухих сегментов out/seg_<X>_<zone>.wav + out/timing_<X>.json
  python audition.py check     — whisper по готовым dry_*.mp3 / audition_*.mp3 → out/asr.json
Потом: C:/dev/tools/sound-venv/Scripts/python.exe mixdown.py (музыка, мастер, pyin, report.json).
"""
import json, os, re, subprocess, sys
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(D, '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'production', 'L006', 'voice_vg'))
import vg_voice as V

OUT = os.path.join(D, 'out'); V.CACHE = os.path.join(OUT, 'cache'); V.LEDGER = os.path.join(OUT, 'ledger.json')
SR = V.SR
M = json.load(open(os.path.join(D, 'marks.json'), encoding='utf-8'))
C = json.load(open(os.path.join(D, 'candidates.json'), encoding='utf-8'))
PROMPT = 'Jim Fisk, Jay Gould, New York, 1869, Gold Room, Boutwell, Treasury, Washington.'
CAP = 1.3   # естественные паузы голоса внутри строки длиннее — режем до 1,3 с


def full_text(l):
    return f'<emotion value="{l["emo"]}"/> ' + l['text']


def ref(l):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', l['text'])).strip()


def clip(c, l):
    V.VOICE = c['id']
    return os.path.join(V.CACHE, V.hash_of(full_text(l), l['speed'], c.get('takes', {}).get(str(l['n']), '')) + '.mp3')


def synth():
    os.makedirs(V.CACHE, exist_ok=True)
    print('баланс до', V.balance(), flush=True)
    for c in C:
        for l in M['lines']:
            if os.path.exists(clip(c, l)): continue
            V.VOICE = c['id']
            print(c['key'], l['n'], flush=True)
            V.synth(full_text(l), l['speed'], c.get('takes', {}).get(str(l['n']), ''))   # ошибка API — исключение наружу
    print('баланс после', V.balance(), flush=True)


def soften_tail(y, db_gain):
    db = V.frames_db(y); db -= db.max(); q = db < -40; last = None; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) * 0.01 >= 0.25 and j < len(q): last = j
            i = j
        else: i += 1
    if last is None: return y
    a = int((last * 0.01 - 0.05) * SR); g = np.ones(len(y), np.float32); f = int(0.03 * SR)
    g[a:] = 10 ** (db_gain / 20); g[a - f:a] = np.linspace(1, 10 ** (db_gain / 20), f)
    return y * g


def wav(path, y):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_f32le', path],
                   input=y.astype(np.float32).tobytes(), check=True)


def dry():
    VER = V.jload(os.path.join(OUT, 'verify.json'), {})
    for c in C:
        clips = []
        for l in M['lines']:
            p = clip(c, l); h = os.path.basename(p)
            if h not in VER:
                ws = V.asr(p, PROMPT); VER[h] = {'asr': ' '.join(w for w, _, _ in ws)}
                V.jsave(os.path.join(OUT, 'verify.json'), VER)
            d = V.diff_of(ref(l), VER[h]['asr'])
            x = V.dec(p); a, b, ch, ct = V.trim_bounds(x)
            if d or ct: print(c['key'], l['n'], d, 'CUT' if ct else '', '|', VER[h]['asr'], flush=True)
            clips.append((l, x[a:b], d, ct))
        med = float(np.median([V.active_rms_db(y) for _, y, _, _ in clips]))
        tim = {'key': c['key'], 'segments': {}, 'lines': []}
        for s in M['segments']:
            parts, t = [], 0.0
            for l, y, d, ct in [q for q in clips if q[0]['zone'] == s['id']]:
                y, _ = V.cap_silence(y, CAP)
                y = y * 10 ** ((med - V.active_rms_db(y) + l.get('gain', 0)) / 20)
                if l.get('fit'): y = V.atempo(y.astype(np.float32), l['fit'])
                if l.get('soft'): y = soften_tail(y, l['soft'])
                y = y.astype(np.float32).copy(); f = int(0.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
                if t > 0: parts.append(np.zeros(int(round(l['gap'] * SR)), np.float32)); t += l['gap']
                tim['lines'].append({'n': l['n'], 'zone': s['id'], 'start': round(t, 3), 'end': round(t + len(y) / SR, 3),
                                     'words': len(ref(l).split()), 'diff': d, 'cut_tail': ct})
                parts.append(y); t += len(y) / SR
            seg = np.concatenate(parts); wav(os.path.join(OUT, f'seg_{c["key"]}_{s["id"]}.wav'), seg)
            tim['segments'][s['id']] = round(len(seg) / SR, 3)
        V.jsave(os.path.join(OUT, f'timing_{c["key"]}.json'), tim)
        print(c['key'], tim['segments'], flush=True)


def check():
    ref_all = ' '.join(ref(l) for l in M['lines']); res = {}
    for c in C:
        for kind in ('dry', 'audition'):
            p = os.path.join(D, f'{kind}_{c["key"]}.mp3'); hyp = ' '.join(w for w, _, _ in V.asr(p, PROMPT))
            res[f'{kind}_{c["key"]}'] = {'asr': hyp, 'diff': V.diff_of(ref_all, hyp)}
            print(kind, c['key'], res[f'{kind}_{c["key"]}']['diff'], flush=True)
    V.jsave(os.path.join(OUT, 'asr.json'), res)


if __name__ == '__main__':
    {'synth': synth, 'dry': dry, 'check': check}[sys.argv[1] if len(sys.argv) > 1 else 'synth']()
