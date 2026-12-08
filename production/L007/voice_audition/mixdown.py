# -*- coding: utf-8 -*-
"""mixdown.py — сухие и «под музыкой» версии пробы (запуск: C:/dev/tools/sound-venv/Scripts/python.exe mixdown.py).
Подложка — куски music_sfx фильма (marks.json → segments). Уровень голоса в каждом куске = уровню рассказчика фильма в том же
месте (голос фильма = mix − music_sfx, мерим только на интервалах строк рассказчика). Затем общий мастер −14 LUFS, лимитер −1 dBTP.
Сухие — те же сегменты через 1,5 с тишины, −16 LUFS. Высота тона — pyin по сухим. Итог — out/report.json.
"""
import json, os, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln, librosa
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'out')
L7 = os.path.normpath(os.path.join(D, '..'))
SR = 48000; METER = pyln.Meter(SR)
M = json.load(open(os.path.join(D, 'marks.json'), encoding='utf-8'))
C = json.load(open(os.path.join(D, 'candidates.json'), encoding='utf-8'))
BED = {'film': (os.path.join(L7, 'film/sound/film_2_13_music_sfx.wav'), os.path.join(L7, 'film/sound/film_2_13_mix.wav')),
       'scene1': (os.path.join(L7, 'scene1/sound/scene1_music_sfx.wav'), os.path.join(L7, 'scene1/sound/scene1_mix.wav'))}
FILM_LINES = {l['line']: (l['film_start'], l['film_end']) for l in json.load(open(os.path.join(L7, 'voice/lines.json'), encoding='utf-8'))['lines']}
S1_LINES = {l['line']: (l['start'], l['end']) for l in json.load(open(os.path.join(L7, 'scene1/sound/cues.json'), encoding='utf-8'))['lines']}
GAP = 1.5


def rd(p, a=None, b=None):
    with sf.SoundFile(p) as f:
        a0 = int(round((a or 0) * f.samplerate)); f.seek(a0)
        n = -1 if b is None else int(round((b - (a or 0)) * f.samplerate))
        return f.read(n, dtype='float32', always_2d=True).T


def load_seg(p):
    y, sr = librosa.load(p, sr=SR, mono=True); return np.vstack([y, y]).astype(np.float32)


def lufs(x):
    return METER.integrated_loudness(x.T) if x.shape[1] > SR * 0.5 else -70.0


def film_levels():
    """LUFS рассказчика фильма и подложки на строках каждого сегмента."""
    res = {}
    for s in M['segments']:
        mus, mix = BED[s['bed']]; tab = S1_LINES if s['bed'] == 'scene1' else FILM_LINES
        vs, bs = [], []
        for l in [l for l in M['lines'] if l['zone'] == s['id']]:
            a, b = tab[l['n']]; m = rd(mus, a, b); x = rd(mix, a, b); n = min(m.shape[1], x.shape[1])
            vs.append(x[:, :n] - m[:, :n]); bs.append(m[:, :n])
        res[s['id']] = {'voice_lufs': round(lufs(np.concatenate(vs, 1)), 2), 'bed_lufs': round(lufs(np.concatenate(bs, 1)), 2)}
    return res


def master(x, target, ceil_db):
    g = 10 ** ((target - lufs(x)) / 20); y = x * g
    for _ in range(4):                                     # мягкий потолок: tanh-кламп выше ceil, добор громкости
        c = 10 ** (ceil_db / 20); y = np.where(np.abs(y) > c * 0.9, np.sign(y) * (c * 0.9 + c * 0.1 * np.tanh((np.abs(y) - c * 0.9) / (c * 0.1))), y)
        d = target - lufs(y)
        if abs(d) < 0.1: break
        y = y * 10 ** (d / 20)
    return np.clip(y, -c, c).astype(np.float32)


def mp3(path, x):
    tmp = path[:-4] + '.tmp.wav'; sf.write(tmp, x.T, SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-c:a', 'libmp3lame', '-b:a', '192k', path], check=True); os.remove(tmp)


def f0(x):
    y = librosa.resample(x[0], orig_sr=SR, target_sr=16000)
    f, vf, _ = librosa.pyin(y, fmin=55, fmax=400, sr=16000, frame_length=1024, hop_length=160)
    f = f[vf & ~np.isnan(f)]; f = f[f < 370]; st = 12 * np.log2(f / np.median(f)); p5, p95 = np.percentile(st, [5, 95])
    return {'f0_median_hz': round(float(np.median(f)), 1), 'f0_sd_st': round(float(st.std()), 2), 'f0_range_st': round(float(p95 - p5), 2)}


def main():
    FL = film_levels(); print('фильм:', FL, flush=True)
    rep = {'film_levels': FL, 'candidates': {}}
    for c in C:
        k = c['key']; T = json.load(open(os.path.join(OUT, f'timing_{k}.json'), encoding='utf-8'))
        dry, mixd, segs = [], [], {}
        for s in M['segments']:
            v = load_seg(os.path.join(OUT, f'seg_{k}_{s["id"]}.wav'))
            # уровень голоса = уровню рассказчика фильма в этом месте
            g = FL[s['id']]['voice_lufs'] - lufs(v); v = v * 10 ** (g / 20)
            mus = BED[s['bed']][0]; dur = sf.info(mus).duration
            end = min(dur, max(s['bed_from'] + s['voice_at'] + v.shape[1] / SR + 1.2, s['bed_min_to'] + 0.3))
            bed = rd(mus, s['bed_from'], end); n = max(bed.shape[1], int(s['voice_at'] * SR) + v.shape[1])
            x = np.zeros((2, n), np.float32); x[:, :bed.shape[1]] += bed; a = int(s['voice_at'] * SR); x[:, a:a + v.shape[1]] += v
            fi, fo = int(0.25 * SR), int(0.6 * SR); x[:, :fi] *= np.linspace(0, 1, fi); x[:, -fo:] *= np.linspace(1, 0, fo)
            mixd += [x, np.zeros((2, int(0.8 * SR)), np.float32)]; dry += [v, np.zeros((2, int(GAP * SR)), np.float32)]
            vb = lufs(v) - lufs(bed[:, a:a + v.shape[1]]) if bed.shape[1] > a + SR else None
            segs[s['id']] = {'voice_s': round(v.shape[1] / SR, 2), 'bed_s': round(bed.shape[1] / SR, 2), 'voice_minus_bed_lu': round(vb, 1) if vb else None}
        mx = master(np.concatenate(mixd[:-1], 1), -14.0, -1.0); dr = master(np.concatenate(dry[:-1], 1), -16.0, -1.5)
        mp3(os.path.join(D, f'audition_{k}.mp3'), mx); mp3(os.path.join(D, f'dry_{k}.mp3'), dr)
        # темп: слова / (начало первой — конец последней строки) по каждому сегменту и в целом; «внутри строк» — без межстрочных пауз
        Ls = T['lines']; W = sum(l['words'] for l in Ls)
        span = sum(Ls_[-1]['end'] - Ls_[0]['start'] for Ls_ in ([l for l in Ls if l['zone'] == s['id']] for s in M['segments']))
        inline = sum(l['end'] - l['start'] for l in Ls)
        zone_wpm = {s['id']: round(sum(l['words'] for l in Ls if l['zone'] == s['id']) / (lambda q: q[-1]['end'] - q[0]['start'])([l for l in Ls if l['zone'] == s['id']]) * 60, 1) for s in M['segments']}
        r = {'name': c['name'], 'id': c['id'], 'words': W, 'speech_s': round(span, 1), 'wpm': round(W / span * 60, 1), 'wpm_in_lines': round(W / inline * 60, 1),
             'zone_wpm': zone_wpm, 'segments': segs, 'dry_s': round(dr.shape[1] / SR, 1), 'audition_s': round(mx.shape[1] / SR, 1),
             'lufs_audition': round(lufs(mx), 2), 'peak_audition_db': round(20 * np.log10(np.abs(mx).max()), 2), 'lufs_dry': round(lufs(dr), 2)}
        r.update(f0(np.concatenate(dry[:-1], 1)))
        rep['candidates'][k] = r; print(k, json.dumps(r, ensure_ascii=False, default=float), flush=True)
    json.dump(rep, open(os.path.join(OUT, 'report.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=float)


if __name__ == '__main__':
    main()
