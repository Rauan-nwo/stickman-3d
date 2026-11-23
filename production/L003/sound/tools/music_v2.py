#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
music_v2.py — музыка L003 по этапам повествования (music/MOOD_MAP.md, music/music_v2_spec.json) и пересведение с готовыми стемами.

  C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/music_v2.py          (из production/L003)

1. Фоны (beds): кусок трека с сильной доли, уровень каждого куска выровнен к ref_lufs (+ поправка настроения), равномощный
   кроссфейд вокруг границы (центр на t0), резка на удар там, где xf мал. Стинги: один и тот же мотив (первый такт Sneaky Snitch)
   на словах-панчлайнах, фон под ним прижат.
2. EQ: провал полосы речи (2.5 кГц) у музыки. Прижим (sidechain) по голосу: огибающая стема голоса, атака/удержание/отпуск.
3. Общий уровень музыки — к target_music_lufs (integrated).
4. Сведение: голос + эффекты + подложки из sound/out/full/*.wav (уже с усилением мастера v1, без лимитера) + новая музыка ->
   −14 LUFS, лимитер истинного пика ≤ −1 dBTP -> sound/out/master_v2.wav, стем sound/out/full_v2/music.wav, отчёт full_v2/report.json
   (в т. ч. запас голос − музыка под речью по окнам 400 мс).
Картинку не трогает: склейка с видео — отдельной командой ffmpeg (README).
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import resample_poly
from pedalboard import Pedalboard, PeakFilter

HERE = Path(__file__).resolve().parents[1]; L = HERE.parent; SR = 48000
sys.path.insert(0, str(HERE))
import render as R  # noqa: E402

MUS = HERE / 'music'; OUT = HERE / 'out'; STEMS = OUT / 'full'; OD = OUT / 'full_v2'
METER = pyln.Meter(SR)
lin = lambda d: 10 ** (d / 20)
_cache = {}


def track(tid):
    if tid not in _cache:
        x, sr = sf.read(str(MUS / 'candidates' / f'{tid}.mp3'), dtype='float32', always_2d=True)
        if x.shape[1] == 1: x = np.repeat(x, 2, 1)
        if sr != SR:
            from math import gcd
            g = gcd(SR, sr); x = resample_poly(x, SR // g, sr // g, axis=0).astype('float32')
        A = json.load(open(MUS / 'analysis' / f'{tid}.json', encoding='utf-8'))
        _cache[tid] = (x, np.asarray(A.get('downbeats_s') or [0.0]))
    return _cache[tid]


def snap(t, d): return float(d[np.argmin(np.abs(d - t))])


def ramp(n, up=True):
    if n <= 0: return np.ones(0, 'float32')
    r = np.sin(np.linspace(0, np.pi / 2, n)) if up else np.cos(np.linspace(0, np.pi / 2, n))
    return r.astype('float32')


def ebur(p):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True).stderr.decode('utf-8', 'replace')
    t = err[err.rfind('Summary:'):]; g = lambda pat: float(re.search(pat, t).group(1))
    return {'I': g(r'I:\s+(-?[\d.]+) LUFS'), 'LRA': g(r'LRA:\s+(-?[\d.]+) LU'), 'TP': g(r'Peak:\s+(-?[\d.]+) dBFS')}


def main():
    S = json.load(open(MUS / 'music_v2_spec.json', encoding='utf-8'))
    tim = json.load(open(L / 'animatic/timing.json', encoding='utf-8')); total = float(tim['total']); N = int(round(total * SR))
    music = np.zeros((N, 2), 'float32'); dip = np.ones(N, 'float32'); stingbus = np.zeros((N, 2), 'float32'); log = []
    xfd = S['xf_default']; beds = S['beds']
    for i, b in enumerate(beds):
        x, downs = track(b['file'])
        xin = b.get('xf_in', xfd if i else 0.0)
        xout = b.get('xf_out', beds[i + 1].get('xf_in', xfd) if i + 1 < len(beds) else 0.0)
        a0 = max(0.0, b['t0'] - xin / 2); a1 = min(total, b['t1'] + xout / 2)
        if 'hit' in b: src0 = snap(b['hit']['src'], downs) - (b['hit']['film'] - b['t0'])
        elif 'src_exact' in b: src0 = b['src_exact']
        else: src0 = snap(b['src'], downs)
        s_a = src0 - (b['t0'] - a0)                     # источник для начала кроссфейда
        i0, n = int(round(a0 * SR)), int(round((a1 - a0) * SR)); j0 = int(round(s_a * SR))
        pre = max(0, -j0); seg = np.zeros((n, 2), 'float32'); avail = x[max(0, j0):max(0, j0) + n - pre]
        seg[pre:pre + len(avail)] = avail
        if pre + len(avail) < n: log.append(f'!! {b["id"]}: трек кончился на {len(avail) / SR:.1f} с из {n / SR:.1f}')
        body = seg[int(xin / 2 * SR):n - int(xout / 2 * SR)] if n > int((xin + xout) / 2 * SR) + SR else seg
        lu = METER.integrated_loudness(body.astype('float64')) if np.abs(body).max() > 1e-5 else -70
        g = S['ref_lufs'] + S['mood_gain_db'].get(b['mood'], 0) + b.get('gain_db', 0) - lu
        seg *= lin(g)
        ni, no = int(xin * SR), int(xout * SR)
        if ni: seg[:ni] *= ramp(ni)[:, None]
        if no: seg[n - no:] *= ramp(no, False)[:, None]
        if b.get('tail_fade'): k = int(b['tail_fade'] * SR); seg[n - k:] *= np.linspace(1, 0, k, dtype='float32')[:, None]
        music[i0:i0 + n] += seg[:N - i0]
        log.append(f'{b["id"]} {b["mood"]:9s} {b["t0"]:7.2f}-{b["t1"]:7.2f} {b["file"]:24s} src {src0:7.2f} chunk {lu:6.1f} LUFS gain {g:+5.1f}')
    # стинги: мотив + прижим фона
    M = S['motif']; mx, mdowns = track(M['file']); m0 = int(round(snap(M['src'], mdowns) * SR)); mn = int(M['dur'] * SR)
    mot = mx[m0:m0 + mn].copy(); mlu = METER.integrated_loudness(mot.astype('float64'))
    mot *= lin(S['ref_lufs'] + M['gain_db'] - mlu); k = int(M['fade_out'] * SR); mot[-k:] *= ramp(k, False)[:, None]; mot[:240] *= ramp(240)[:, None]
    for st in S['stings']:
        i0 = int(round(st['at'] * SR)); mm = mot[:min(mn, N - i0)]; stingbus[i0:i0 + len(mm)] += mm
        d0, d1 = int((st['at'] - .25) * SR), int((st['at'] + st['dip']) * SR); r = int(.15 * SR); dl = lin(M['dip_db'])
        env = np.ones(d1 - d0 + 2 * r, 'float32'); env[r:-r] = dl
        env[:r] = 1 - (1 - dl) * (1 - ramp(r, False)); env[-r:] = 1 - (1 - dl) * (1 - ramp(r))
        a = max(0, d0 - r); dip[a:d1 + r] = np.minimum(dip[a:d1 + r], env[a - (d0 - r):][:len(dip[a:d1 + r])])
    music *= dip[:, None]
    # EQ полосы речи
    E = S['eq']; eq = Pedalboard([PeakFilter(E['peak_hz'], E['gain_db'], E['q'])])
    music = eq(music.T.copy(), SR).T.astype('float32'); stingbus = eq(stingbus.T.copy(), SR).T.astype('float32')
    # прижим по голосу
    v, _ = sf.read(str(STEMS / 'voice.wav'), dtype='float32'); v = v.mean(1); hop = 480
    nfr = len(v) // hop; rms = np.sqrt(np.mean(v[:nfr * hop].reshape(nfr, hop) ** 2, 1) + 1e-12); del v
    act = 20 * np.log10(rms) > -42                              # голос звучит (стем голоса ~ −14 LUFS)
    D = S['duck']; hold = int(D['hold_ms'] / 10)
    act = np.convolve(act.astype(float), np.ones(2 * hold + 1), 'same') > 0
    def follow(depth):
        tgt = np.where(act, depth, 0.0); out = np.zeros_like(tgt); g = 0.0
        aa, rr = 1 - np.exp(-10 / D['attack_ms']), 1 - np.exp(-10 / D['release_ms'])
        for t in range(len(tgt)): g += (tgt[t] - g) * (aa if tgt[t] < g else rr); out[t] = g
        return np.interp(np.arange(N) / hop, np.arange(len(out)), out).astype('float32')
    music *= lin(follow(D['depth_db']))[:, None]; stingbus *= lin(follow(D['sting_depth_db']))[:, None]
    # страж запаса голоса: по скользящему окну 1.5 с (шаг 50 мс) запас голос − музыка под речью ≥ guard_db; где меньше — фоны
    # (не стинги) в этом месте дополнительно прижимаются на дефицит (не больше guard_max_db), затем всё снова к цели LUFS.
    vm, _ = sf.read(str(STEMS / 'voice.wav'), dtype='float32'); vm = vm.mean(1) if vm.ndim > 1 else vm
    H = int(.05 * SR); nh = N // H; W = 30
    from scipy.ndimage import uniform_filter1d, maximum_filter1d
    fp = lambda z: np.mean(z[:nh * H].reshape(nh, H, -1) ** 2, axis=(1, 2))
    vraw = fp(vm[:, None]); vpow = uniform_filter1d(vraw, W); del vm
    rdb = 10 * np.log10(vraw + 1e-12); vmask = uniform_filter1d(maximum_filter1d((rdb > np.percentile(rdb, 90) - 25).astype(float), 7), 4)   # голос звучит (±0.15 с)
    pb, ps = fp(music), fp(stingbus)
    vdb = 10 * np.log10(vpow + 1e-12); spk = vdb > np.percentile(vdb, 90) - 13
    pre_bad = {}; guard_db = S.get('guard_db', 9.0); gmax = S.get('guard_max_db', 12.0); extra = np.zeros(nh)
    lu0 = METER.integrated_loudness((music + stingbus).astype('float64'))
    for it in range(15):
        # integrated приближённо: сдвиг по мощности кадров (стробирование не пересчитываем), точный замер — после
        mg = S['target_music_lufs'] - lu0 - 10 * np.log10(np.sum(pb * lin(-extra * vmask) ** 2 + ps) / np.sum(pb + ps))
        mpow = uniform_filter1d((pb * lin(-extra * vmask) ** 2 + ps) * lin(mg) ** 2, W)
        marg = vdb - 10 * np.log10(mpow + 1e-12); deficit = np.where(spk, np.maximum(0, guard_db - marg), 0)
        if it == 0:   # какие участки виноваты (до стража)
            for b in beds:
                k0, k1 = int(b['t0'] / .05), int(b['t1'] / .05); s_ = spk[k0:k1]
                if s_.sum(): pre_bad[b['id'] + ' ' + b['file']] = {'pct_lt8': round(float(np.mean(marg[k0:k1][s_] < 8) * 100), 1), 'p5': round(float(np.percentile(marg[k0:k1][s_], 5)), 1)}
        if deficit.max() < .3: break
        extra = np.minimum(gmax, extra + uniform_filter1d(maximum_filter1d(deficit, W // 2 + 1), 6) * .7)
    extra = uniform_filter1d(extra, 6) * vmask
    np.save(str(OUT / 'full_v2' / 'guard_extra.npy'), extra)
    ge = np.repeat(lin(-extra).astype('float32'), H)
    music[:nh * H] *= ge[:, None]; music[nh * H:] *= ge[-1]; del ge
    music += stingbus; del stingbus
    lu = METER.integrated_loudness(music.astype('float64')); mg = S['target_music_lufs'] - lu; music *= lin(mg)
    OD.mkdir(parents=True, exist_ok=True)
    # сведение и мастер (кусками по 60 с)
    names = ('voice', 'sfx', 'amb'); files = {k: sf.SoundFile(str(STEMS / f'{k}.wav')) for k in names}
    assert all(f.frames == N for f in files.values()), {k: f.frames for k, f in files.items()}
    pre = OD / 'premix.wav'; B = 60 * SR
    with sf.SoundFile(str(pre), 'w', SR, 2, 'FLOAT') as fo:
        for s in range(0, N, B):
            y = music[s:s + B].copy()
            for f in files.values(): f.seek(s); y += f.read(min(B, N - s), dtype='float32')
            fo.write(y)
    for f in files.values(): f.close()
    sf.write(str(OD / 'music.wav'), music, SR, subtype='PCM_24')
    gain = -14.0 - ebur(pre)['I']; dst = OUT / 'master_v2.wav'
    for it in range(4):
        with sf.SoundFile(str(pre)) as fi, sf.SoundFile(str(dst), 'w', SR, 2, 'PCM_24') as fo:
            for s in range(0, N, B):
                y, _ = R.true_peak_limit(fi.read(min(B, N - s), dtype='float32') * lin(gain), R.MIX['ceiling_dbtp'] - .3); fo.write(y)
        m = ebur(dst); print(f'проход {it + 1}: {gain:+.2f} дБ -> {m}', flush=True)
        if abs(m['I'] + 14) <= .15 and m['TP'] <= R.MIX['ceiling_dbtp']: break
        gain += -14 - m['I']
    pre.unlink(missing_ok=True)
    # замеры: стемы после мастера, запас голос − музыка под речью (окна 1.5 с)
    mus_m = music * lin(gain); st = {'music': round(METER.integrated_loudness(mus_m.astype('float64')), 1)}
    vv, _ = sf.read(str(STEMS / 'voice.wav'), dtype='float32'); vv *= lin(gain); st['voice'] = round(METER.integrated_loudness(vv.astype('float64')), 1)
    w = int(1.5 * SR); nw = N // w
    pw = lambda z: 10 * np.log10(np.mean(z[:nw * w].reshape(nw, w, 2) ** 2, axis=(1, 2)) + 1e-12)
    vp, mp = pw(vv), pw(mus_m); vv_keep = vv; del vv
    sp = vp > (np.percentile(vp, 90) - 12)                        # окна с речью
    gp = vp < (np.percentile(vp, 90) - 30)                        # окна без голоса
    marg = (vp - mp)[sp]
    w2 = int(.1 * SR); n2 = N // w2; p2 = lambda z: 10 * np.log10(np.mean(z[:n2 * w2].reshape(n2, w2, 2) ** 2, axis=(1, 2)) + 1e-12)
    v2, m2 = p2(vv_keep), p2(mus_m); q = v2 < np.percentile(v2, 90) - 35; gp = np.zeros_like(q); i = 0
    while i < n2:                                                    # паузы без голоса ≥ 1 с (без краёв 0.3 с)
        j = i
        while j < n2 and q[j]: j += 1
        if j - i >= 10: gp[i + 3:j - 3] = True
        i = max(j, i + 1)
    gapm = m2[gp]; sp2 = v2 > np.percentile(v2, 90) - 12; del vv_keep
    rep = {'music_gain_to_target_db': round(mg, 2), 'master_gain_db': round(gain, 2), 'ebur128': m, 'stem_lufs': st,
           'voice_minus_music_under_speech_db': {'median': round(float(np.median(marg)), 1), 'p10': round(float(np.percentile(marg, 10)), 1),
                                                 'p5': round(float(np.percentile(marg, 5)), 1), 'pct_ge_8db': round(float(np.mean(marg >= 8) * 100), 1)},
           'music_rms_db_speech_vs_gaps': {'note': 'окна 100 мс: под речью / в паузах без голоса ≥ 1 с', 'speech_median': round(float(np.median(m2[sp2])), 1), 'gaps_median': round(float(np.median(gapm)), 1) if len(gapm) else None},
           'segments_before_guard': pre_bad, 'guard_extra_db': {'max': round(float(extra.max()), 1), 'pct_time_gt1db': round(float(np.mean(extra > 1) * 100), 1)}, 'beds': log, 'total': total, 'samples': N}
    json.dump(rep, open(OD / 'report.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\n'.join(log)); print(json.dumps({k: v for k, v in rep.items() if k != 'beds'}, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
