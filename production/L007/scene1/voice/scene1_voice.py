# -*- coding: utf-8 -*-
"""scene1_voice.py — английская озвучка сцены 1 L007 (строки 1–15 script.md) тем же конвейером и голосом, что L006:
VoiceGen -> Cartesia sonic-3.6, голос Wade 2.0 (функции берутся из production/L006/voice_vg/vg_voice.py).

  python production/L007/scene1/voice/scene1_voice.py synth      — синтез (что есть в кэше — не трогает)
  python production/L007/scene1/voice/scene1_voice.py verify     — whisper по каждой строке, расхождения
  python production/L007/scene1/voice/scene1_voice.py assemble   — lines/NN.wav, scene1_voice.wav (−16 LUFS), words.json, lines.json, stats.json
Кэш — out/cache/<hash>.mp3, расход — out/ledger.json. Ключ — raw/_secrets/voicegen-api-key.txt (читает vg_voice).
"""
import json, os, re, subprocess, sys
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(D, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'production', 'L006', 'voice_vg'))
import vg_voice as V

OUT = os.path.join(D, 'out'); V.CACHE = os.path.join(OUT, 'cache'); V.LEDGER = os.path.join(OUT, 'ledger.json')
SR = V.SR
# n, beat, speed, gap (тишина ПЕРЕД строкой), текст с метками Cartesia, soft_tail_db (тише хвост после последней паузы), take
LINES = [
    (1, 0, 86, 0.25, 'New York. <break time="0.35s"/> Friday, September 24th, 1869.', 0, ''),
    (2, 0, 88, 0.65, 'In this room, men are screaming for gold.', 0, ''),
    (3, 0, 88, 0.6, "The loudest of them is Jim Fisk. <break time=\"0.3s\"/> He's buying everything.", 0, ''),
    (4, 0, 86, 0.75, "Behind that door sits his partner, Jay Gould. <break time=\"0.4s\"/> He isn't screaming. <break time=\"0.3s\"/> He's whispering.", 0, ''),
    (5, 0, 84, 0.7, "And by most accounts, what he's whispering is: <break time=\"0.6s\"/> <speed ratio=\"0.8\"/> sell.", -5, ''),
    (6, 0, 86, 3.2, 'Only one of these two men knows that the President of the United States is about to ruin them both.', 0, ''),
    (7, 0, 78, 0.8, 'He decided not to tell the other one.', 0, ''),
    (8, 1, 90, 2.0, 'Rewind ninety minutes. <break time="0.35s"/> Gold is at one forty-five. <break time="0.35s"/> By noon, fortunes will be gone.', 0, ''),
    (9, 1, 88, 0.6, 'To understand this morning, we have to go back — to a dairy farm, and a boy nobody noticed.', 0, ''),
    (10, 1, 98, 0.6, "Along the way, you'll see a fifty-thousand-dollar bet that nobody would take.", 0, ''),
    (11, 1, 100, 3.0, "A bank account opened in the name of the President's secretary.", 0, ''),
    (12, 1, 100, 0.4, 'A dinner on a steamboat. <break time="0.3s"/> A letter from the First Lady.', 0, ''),
    (13, 1, 100, 0.4, 'A four-million-dollar telegram.', 0, ''),
    (14, 1, 98, 0.4, 'And an opera house guarded by thugs.', 0, ''),
    (15, 1, 90, 0.8, 'Okay. <break time="0.5s"/> <emotion value="happy"/> Let\'s start with the quiet one.', 0, ''),
]
TAKES_F = os.path.join(D, 'takes.json')
CAP = 0.7
FIT = {7: 0.8}   # atempo при сборке: строка 7 медленно (speed ниже 78 не замедляет)


def takes():
    return V.jload(TAKES_F, {})


def clip(l, T=None):
    T = takes() if T is None else T
    return os.path.join(V.CACHE, V.hash_of(l[4], l[2], T.get(str(l[0]), '')) + '.mp3')


def ref(l):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>|\[[a-z]+\]', ' ', l[4])).strip()


def synth_all():
    T = takes(); os.makedirs(V.CACHE, exist_ok=True)
    for l in LINES:
        if not os.path.exists(clip(l, T)):
            print('синтез', l[0], flush=True); V.synth(l[4], l[2], T.get(str(l[0]), ''))
    print(V.balance())


def verify():
    T = takes(); res = {}
    for l in LINES:
        p = clip(l, T); ws = V.asr(p, 'Jim Fisk, Jay Gould, New York, 1869.'); hyp = ' '.join(w for w, _, _ in ws)
        x = V.dec(p); a, b, ch, ct = V.trim_bounds(x)
        res[l[0]] = {'asr': hyp, 'words': ws, 'diff': V.diff_of(ref(l), hyp), 'cut_tail': ct, 'cut_head': ch, 'a': a / SR, 'b': b / SR}
        print(l[0], 'OK' if not res[l[0]]['diff'] and not ct else res[l[0]]['diff'], ('CUT_TAIL' if ct else ''), '|', hyp, flush=True)
    V.jsave(os.path.join(OUT, 'verify.json'), res)
    return res


def soften_tail(y, db_gain):
    """Ослабляет речь после последней паузы ≥0,25 с (строка 5: «sell» тише)."""
    db = V.frames_db(y); db -= db.max(); q = db < -40; last = None; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) * 0.01 >= 0.25 and j < len(q): last = j
            i = j
        else: i += 1
    if last is None: raise RuntimeError('нет паузы перед хвостом')
    a = int((last * 0.01 - 0.05) * SR); g = np.ones(len(y), np.float32); f = int(0.03 * SR)
    g[a:] = 10 ** (db_gain / 20); g[a - f:a] = np.linspace(1, 10 ** (db_gain / 20), f)
    return y * g, a / SR


def assemble():
    os.makedirs(os.path.join(D, 'lines'), exist_ok=True)
    V.jsave  # noqa
    vr = verify(); T = takes()
    clips = []
    for l in LINES:
        x = V.dec(clip(l, T)); a, b, _, _ = V.trim_bounds(x); clips.append((l, vr[l[0]], x[a:b], a / SR))
    med = float(np.median([V.active_rms_db(y) for _, _, y, _ in clips]))
    parts, t, lines, notes = [], 0.0, [], []
    for l, v, y, off in clips:
        n, beat, speed, gap, text, soft, _ = l
        g = float(np.clip(med - V.active_rms_db(y), -4, 4))
        y, cuts = V.cap_silence(y, CAP); y = y * 10 ** (g / 20); fit = FIT.get(n, 1.0); y = V.atempo(y.astype(np.float32), fit)
        if soft: y, ts = soften_tail(y, soft); notes.append(f'строка {n}: хвост с {ts:.2f} с тише на {-soft} дБ')
        f = int(0.012 * SR); y = y.astype(np.float32).copy(); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
        parts.append(np.zeros(int(round(gap * SR)), np.float32)); t += gap
        st, en = t, t + len(y) / SR
        rt = ref(l); rw = [w for w in rt.split() if re.search(r'[A-Za-z0-9]', w)]
        ws = [(w, st + V.shift(max(0, s - off), cuts) / fit, st + V.shift(max(0, e - off), cuts) / fit) for w, s, e in v['words']]
        TT = V.align(rw, ws, st, en)
        lines.append({'line': n, 'beat': beat, 'speaker': 'NARRATOR', 'voice': 'Wade 2.0', 'text': rt, 'start': round(st, 3), 'end': round(en, 3),
                      'gap_before': gap, 'speed': speed, 'fit': fit, 'gain_db': round(g, 1),
                      'words': [{'w': re.sub(r"^[^\w']+|[^\w']+$", '', w), 's': round(s, 3), 'e': round(e, 3)} for w, (s, e) in zip(rw, TT)]})
        parts.append(y); t = en
        lp = os.path.join(D, 'lines', f'{n:02d}.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', lp],
                       input=(y * 0.9 / max(1e-6, float(np.abs(y).max()))).astype(np.float32).tobytes(), check=True)
    parts.append(np.zeros(int(0.5 * SR), np.float32)); y = np.concatenate(parts)
    tmp = os.path.join(OUT, 'raw.wav'); wav = os.path.join(D, 'scene1_voice.wav')
    os.makedirs(OUT, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', tmp], input=y.tobytes(), check=True)
    I, _ = V.loud(tmp)
    af = f'volume={-16.0 - I + 0.3:.2f}dB,alimiter=limit={10 ** (-1.8 / 20):.4f}:attack=3:release=60:level=disabled'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s16le', wav], check=True)
    I2, _ = V.loud(wav)                                    # лимитер срезает часть громкости — добираем до −16
    if abs(I2 + 16) > 0.15:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af.replace(f'volume={-16.0 - I + 0.3:.2f}dB', f'volume={-16.0 - I + 0.3 - 16.0 - I2:.2f}dB'),
                        '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s16le', wav], check=True)
    os.remove(tmp)
    total = len(y) / SR
    LJ = []
    for i, L in enumerate(lines):
        LJ.append({k: v for k, v in L.items() if k != 'words'})
        if L['line'] in (5, 10):
            LJ.append({'window': f"gap_after_{L['line']}", 'purpose': 'реплики героев (dialogue.md)', 'start': L['end'], 'end': lines[i + 1]['start'],
                       'dur': round(lines[i + 1]['start'] - L['end'], 3)})
    V.jsave(os.path.join(D, 'lines.json'), LJ)
    json.dump({'lines': 'lines.json', 'audio': 'scene1_voice.wav', 'total': round(total, 3),
               'words': [{'w': w['w'], 's': w['s'], 'e': w['e'], 'sp': 'NARRATOR', 'line': L['line'], 'beat': L['beat']} for L in lines for w in L['words']]},
              open(os.path.join(D, 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    # статистика
    def span(a, b):
        ls = [L for L in lines if a <= L['line'] <= b]; s, e = ls[0]['start'], ls[-1]['end']; w = sum(len(L['words']) for L in ls)
        return {'from': round(s, 2), 'to': round(e, 2), 'dur': round(e - s, 2), 'words': w, 'wpm': round(w / (e - s) * 60, 1)}
    st = {'total_s': round(total, 2), 'zones': {'beat0_hook_1-7': span(1, 7), 'calm_8-9': span(8, 9), 'list_10-14': span(10, 14),
          'beat1_8-15': span(8, 15), 'all_1-15': span(1, 15)},
          'per_line_wpm': {L['line']: round(len(L['words']) / (L['end'] - L['start']) * 60, 1) for L in lines},
          'gaps': {L['line']: L['gap_before'] for L in lines}, 'notes': notes}
    st['lufs'], st['peak_dbfs'] = V.loud(wav)
    # обрывы/клиппинг: пики клипов до нормализации, речь у краёв сырых клипов
    st['cut'] = {k: (vv['cut_head'], vv['cut_tail']) for k, vv in vr.items() if vv['cut_head'] or vv['cut_tail']}
    # контроль: whisper по сведённому файлу
    ws = V.asr(wav, 'Jim Fisk, Jay Gould, New York, 1869.'); hyp = ' '.join(w for w, _, _ in ws)
    st['final_asr'] = hyp; st['final_diff'] = V.diff_of(' '.join(ref(l) for l in LINES), hyp)
    V.jsave(os.path.join(D, 'stats.json'), st)
    print(json.dumps({k: st[k] for k in ('total_s', 'zones', 'per_line_wpm', 'lufs', 'peak_dbfs', 'cut', 'final_diff', 'notes')}, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    c = sys.argv[1] if len(sys.argv) > 1 else 'synth'
    {'synth': synth_all, 'verify': verify, 'assemble': assemble}[c]()
