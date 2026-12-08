# -*- coding: utf-8 -*-
"""liveliness.py — замеры «живости» рассказчика: разброс высоты голоса (f0) и темпа по фразам.

  python production/L005/voice_fish/liveliness.py track <voice.mp3> <lines.json> [SPEAKER] [--first N]
        — метрики по строкам говорящего в готовой дорожке (по умолчанию NARRATOR; так меряется дорожка L003)
  python production/L005/voice_fish/liveliness.py takes [SPEAKER]
        — то же по дублям L005 (out/fish_takes_en.json, обрезанные клипы)
  python production/L005/voice_fish/liveliness.py pace
        — темп L005 по полосам tempo (быстро/середина/медленно), слова в минуту с паузой перед строкой (до 1 с)

Метрики (по строкам, где ≥ 15 озвученных кадров по 10 мс):
  f0_between_st — стандартное отклонение медиан f0 строк, полутона (как сильно «скачет» высота от фразы к фразе);
  f0_within_st  — медиана по строкам стандартного отклонения f0 внутри строки, полутона (мелодика внутри фразы);
  f0_range_st   — медиана по строкам размаха p90−p10 внутри строки, полутона;
  rate_cv       — коэффициент вариации темпа (слоги в секунду по строке, края обрезаны), % — разброс темпа;
  wpm_med / wpm_p10 / wpm_p90 — слова в минуту по строкам (без пауз между строками).
f0 — YIN (векторно, 16 кГц, окно 40 мс, шаг 10 мс, 60–400 Гц, порог 0.15); кадры дальше ±9 полутонов от медианы
строки отбрасываются (октавные ошибки), одинаково для всех голосов.
"""
import json, os, re, subprocess, sys
import numpy as np
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass

SR = 16000
W, HOP, FMIN, FMAX, THR = 640, 160, 60, 400, 0.15


def dec16(path, ss=None, to=None):
    cmd = ['ffmpeg', '-v', 'error']
    if ss is not None: cmd += ['-ss', f'{ss:.3f}', '-to', f'{to:.3f}']
    cmd += ['-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).astype(np.float64)


def yin(x, rel=0.03):
    """f0 по кадрам (Гц, 0 — не озвучено). Векторный YIN через БПФ."""
    tmax, tmin = SR // FMIN, SR // FMAX
    L = W + tmax
    if len(x) < L + HOP: return np.zeros(0)
    n = (len(x) - L) // HOP + 1
    idx = np.arange(L)[None, :] + HOP * np.arange(n)[:, None]
    fr = x[idx]
    peak = np.abs(x).max() + 1e-9
    voiced = np.sqrt((fr[:, :W] ** 2).mean(1)) >= rel * peak
    N = 1 << int(np.ceil(np.log2(L + W)))
    out = np.zeros(n)
    for a in range(0, n, 2048):
        f = fr[a:a + 2048]
        A = np.fft.rfft(f[:, :W], N); B = np.fft.rfft(f, N)
        r = np.fft.irfft(np.conj(A) * B, N)[:, 1:tmax + 1]               # r(tau), tau = 1..tmax
        cs = np.concatenate([np.zeros((len(f), 1)), np.cumsum(f ** 2, 1)], 1)
        e0 = cs[:, W][:, None]
        taus = np.arange(1, tmax + 1)
        et = cs[:, taus + W] - cs[:, taus]
        d = np.maximum(e0 + et - 2 * r, 0)
        cm = d * taus[None, :] / (np.cumsum(d, 1) + 1e-12)
        for i in range(len(f)):
            if not voiced[a + i]: continue
            c = cm[i]; cand = np.nonzero(c[tmin - 1:] < THR)[0]
            if not len(cand): continue
            t = cand[0] + tmin - 1
            while t + 1 < len(c) and c[t + 1] < c[t]: t += 1
            out[a + i] = SR / (t + 1)
    return out


def st(f):
    return 12 * np.log2(f / 100.0)


_V = re.compile(r'[aeiouy]+')


def syllables(text):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from fish_voice import en_numbers
    s = en_numbers(text).lower().replace('-', ' ')
    n = 0
    for w in re.findall(r"[a-z']+", s):
        k = len(_V.findall(w))
        if w.endswith('e') and not w.endswith(('le', 'ee')) and k > 1: k -= 1
        n += max(1, k)
    return n


def line_stats(x, text, dur):
    f = yin(x)
    v = f[f > 0]
    res = {'dur': round(dur, 3), 'syl': syllables(text), 'words': len(text.split())}
    res['rate'] = res['syl'] / max(dur, 0.1); res['wpm'] = res['words'] / max(dur, 0.1) * 60
    if len(v) >= 15:
        s = st(v); m = np.median(s); s = s[np.abs(s - m) <= 9]
        res.update({'f0_med_hz': round(float(100 * 2 ** (np.median(s) / 12)), 1), 'st_med': float(np.median(s)),
                    'st_std': float(s.std()), 'st_range': float(np.percentile(s, 90) - np.percentile(s, 10))})
    return res


def summary(rows):
    f = [r for r in rows if 'st_med' in r]
    rates = np.array([r['rate'] for r in rows if r['dur'] >= 0.8])
    wpm = np.array([r['wpm'] for r in rows if r['dur'] >= 0.8])
    return {'lines': len(rows), 'f0_med_hz': round(float(np.median([r['f0_med_hz'] for r in f])), 1),
            'f0_between_st': round(float(np.std([r['st_med'] for r in f])), 2),
            'f0_within_st': round(float(np.median([r['st_std'] for r in f])), 2),
            'f0_range_st': round(float(np.median([r['st_range'] for r in f])), 2),
            'rate_cv_pct': round(float(rates.std() / rates.mean() * 100), 1),
            'syl_per_s': round(float(rates.mean()), 2),
            'wpm_med': round(float(np.median(wpm))), 'wpm_p10': round(float(np.percentile(wpm, 10))),
            'wpm_p90': round(float(np.percentile(wpm, 90)))}


TRIM_DB = -45.0


def trim_edges(x, thr_db=TRIM_DB):
    hop = int(0.01 * SR); n = len(x) // hop
    if n < 3: return x
    db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
    on = np.nonzero(db > thr_db)[0]
    if not len(on): return x
    return x[on[0] * hop:(on[-1] + 1) * hop]


def track(mp3, lines_json, speaker='NARRATOR', first=None):
    L = [l for l in json.load(open(lines_json, encoding='utf-8')) if l['speaker'] == speaker]
    if first: L = L[:first]
    X = dec16(mp3); rows = []
    for l in L:
        seg = trim_edges(X[int(l['start'] * SR):int(l['end'] * SR)])
        r = line_stats(seg, l['text'], len(seg) / SR); r['line'] = l['line']; rows.append(r)
    return rows


def files(items):
    """items: [(path, text)] — отдельные клипы (дубли, пробы)."""
    rows = []
    for p, text in items:
        x = trim_edges(dec16(p)); r = line_stats(x, text, len(x) / SR); r['file'] = os.path.basename(p); rows.append(r)
    return rows


def pace(lines_json, directed_rows):
    """Темп по участкам L005 (слова / (звук строки + пауза перед ней)) — по полосам tempo из narration_directed.txt."""
    L = json.load(open(lines_json, encoding='utf-8')); tempo = {r['line']: r['tempo'] for r in directed_rows}
    bands = {'fast (tempo>=1.08)': lambda t: t >= 1.08, 'mid': lambda t: 0.9 < t < 1.08, 'slow (tempo<=0.9)': lambda t: t <= 0.9}
    res = {}
    for name, f in bands.items():
        w = s = 0.0
        for i, l in enumerate(L):
            if l['speaker'] != 'NARRATOR' or not f(tempo[l['line']]): continue
            gap = l['start'] - L[i - 1]['end'] if i else 0
            w += len(l['text'].split()); s += (l['end'] - l['start']) + min(gap, 1.0)
        res[name] = {'words': int(w), 'wpm': round(w / s * 60) if s else None}
    tot_w = sum(len(l['text'].split()) for l in L)
    res['overall'] = {'words': tot_w, 'wpm': round(tot_w / L[-1]['end'] * 60)}
    return res


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if a[0] == 'pace':
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import fish_voice as F
        print(json.dumps(pace(os.path.join(F.OUT, 'lines_fish.json'), F.load('en')), ensure_ascii=False)); sys.exit(0)
    first = int(sys.argv[sys.argv.index('--first') + 1]) if '--first' in sys.argv else None
    if a[0] == 'track':
        if first: a = [x for x in a if x != str(first)]
        rows = track(a[1], a[2], a[3] if len(a) > 3 else 'NARRATOR', first)
    else:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import fish_voice as F
        sp = a[1] if len(a) > 1 else 'NARRATOR'; tk = F.load_takes('en')
        rows = files([(F.trimmed(tk[str(r['line'])]['path']), r['text']) for r in F.load('en') if r['speaker'] == sp and str(r['line']) in tk])
    print(json.dumps(summary(rows), ensure_ascii=False))
