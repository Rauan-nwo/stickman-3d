# bed_scan.py — подложки (и любые записи): есть ли шипение и разборчивая речь.
#   python -X utf8 sound/tools/bed_scan.py <файлы или папки...> [--json out.json] [--whisper small.en] [--lp 0]
# Для каждого файла: громкость, энергия по полосам (низ <200, речь 200–2k, 2–6k, верх 6–16k, дБ к сумме),
# спектральная плоскость (0 — тон/структура, 1 — белый шум) по окнам 0.5 с (медиана), и что слышит Whisper (VAD вкл.).
# Шипение = доля верха (6–16 кГц) > −25 дБ к сумме И плоскость в верху > 0.5. Речь = Whisper выдал слова.
import sys, json, subprocess
from pathlib import Path
import numpy as np

def load(p, sr=48000):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(sr), 'pipe:1'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').astype(np.float64)

def bands(x, sr=48000):
    n = 8192; hop = n // 2; w = np.hanning(n); P = []
    if len(x) < n: x = np.r_[x, np.zeros(n - len(x) + 1)]   # короткий щелчок (< 0.17 с): дополнить тишиной до окна
    for i in range(0, max(1, len(x) - n), hop * 4):
        P.append(np.abs(np.fft.rfft(x[i:i + n] * w)) ** 2)
    P = np.array(P) if P else np.abs(np.fft.rfft(np.r_[x, np.zeros(n)][:n] * w))[None] ** 2
    f = np.fft.rfftfreq(n, 1 / sr); tot = P.sum(1).mean() + 1e-20
    B = {'low': (20, 200), 'speech': (200, 2000), 'mid': (2000, 6000), 'high': (6000, 16000)}
    out = {k: round(10 * np.log10(P[:, (f >= a) & (f < b)].sum(1).mean() / tot + 1e-20), 1) for k, (a, b) in B.items()}
    hi = (f >= 6000) & (f < 16000); ph = P[:, hi] + 1e-20
    out['flat_high'] = round(float(np.median(np.exp(np.log(ph).mean(1)) / ph.mean(1))), 3)
    al = (f >= 100) & (f < 16000); pa = P[:, al] + 1e-20
    out['flat_all'] = round(float(np.median(np.exp(np.log(pa).mean(1)) / pa.mean(1))), 3)
    return out

def main():
    a = sys.argv[1:]; js = None; wm = 'small.en'
    if '--json' in a: i = a.index('--json'); js = a[i + 1]; del a[i:i + 2]
    if '--whisper' in a: i = a.index('--whisper'); wm = a[i + 1]; del a[i:i + 2]
    files = []
    for x in a:
        p = Path(x); files += sorted(p.glob('*.wav')) if p.is_dir() else [p]
    model = None
    if wm != 'none':
        from faster_whisper import WhisperModel
        model = WhisperModel(wm, device='cpu', compute_type='int8')
    res = {}
    for p in files:
        x = load(p); r = {'dur': round(len(x) / 48000, 1), 'rms_db': round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12), 1), **bands(x)}
        r['hiss'] = bool(r['high'] > -25 and r['flat_high'] > .5)
        if model is not None:
            y = x / (np.abs(x).max() + 1e-9) * .5          # нормализуем: Whisper слушает «в полный голос»
            y16 = y[::3].astype(np.float32)
            segs, _ = model.transcribe(y16, language='en', vad_filter=True, beam_size=1, condition_on_previous_text=False)
            txt = ' '.join(s.text.strip() for s in segs if s.no_speech_prob < .6)
            r['whisper'] = txt[:200]
        res[str(p)] = r
        print(p.name, json.dumps(r, ensure_ascii=False), flush=True)
    if js: json.dump(res, open(js, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
