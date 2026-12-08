#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
music_match.py — объективный подбор трека на замену куска музыки: сравнение кандидатов с соседними кусками ролика по признакам звука
(слушать мы не можем, поэтому — цифры). L004 v4: правка Рауана «0:38–1:42 выбивается» (Ethernight Club, Digital Lemonade).

  C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/music_match.py      (из production/L004) -> sound/music/MATCH_v4.md, match_v4.json

Признаки куска (моно 22.05 кГц, без нормализации громкости):
  centroid — медианный спектральный центроид, Гц (яркость); low/mid/pres/air — доли энергии < 250 Гц, 250–1000, 1–4 кГц, > 4 кГц, %;
  onsets — атак в секунду (librosa onset_detect); perc — доля энергии ударной части (HPSS), %; tempo — BPM (beat_track);
  flat — медианная спектральная плоскость (шумность); lufs — integrated LUFS куска; var — разброс short-term громкости 3 с, LU.
Цель — соседи по ролику (куски музыки, которые идут до и после, плюс «палитра» — все эмбиент-куски ролика). Расстояние — сумма
|разница| / разброс признака по палитре, с весами; для списка цель плотности (onsets, perc) поднята на полразброса («чуть плотнее, с пульсом»),
для гл. 1 — perc и onsets не выше соседей, центроид не выше («тёплое», спокойное). Для каждого кандидата берётся лучшее окно нужной длины
(старты — сильные доли трека, шаг ~ 8 с).
"""
import json, sys
from pathlib import Path
import numpy as np
import librosa, pyloudnorm as pyln

HERE = Path(__file__).resolve().parents[1]; MUS = HERE / 'music'; SR = 22050; HOP = 512
FEAT = ('centroid', 'low', 'mid', 'pres', 'air', 'onsets', 'perc', 'tempo', 'flat', 'lufs', 'var')
W = {'centroid': 1.5, 'low': 1.0, 'mid': .7, 'pres': 1.0, 'air': .7, 'onsets': 1.5, 'perc': 1.5, 'tempo': .5, 'flat': .5, 'lufs': .5, 'var': .5}
_CACHE = {}


def frames(tid):
    if tid in _CACHE: return _CACHE[tid]
    y, _ = librosa.load(str(MUS / 'candidates' / f'{tid}.mp3'), sr=SR, mono=True)
    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=HOP)); f = librosa.fft_frequencies(sr=SR, n_fft=2048); P = S ** 2
    H, Pp = librosa.decompose.hpss(S)
    d = {'y': y, 'cent': librosa.feature.spectral_centroid(S=S, sr=SR)[0], 'flat': librosa.feature.spectral_flatness(S=S)[0],
         'bands': np.stack([P[f < 250].sum(0), P[(f >= 250) & (f < 1000)].sum(0), P[(f >= 1000) & (f < 4000)].sum(0), P[f >= 4000].sum(0)]),
         'perc': (Pp ** 2).sum(0), 'harm': (H ** 2).sum(0), 'oenv': librosa.onset.onset_strength(S=librosa.amplitude_to_db(S), sr=SR)}
    _CACHE[tid] = d; return d


def feats(tid, a, dur):
    d = frames(tid); i0, i1 = int(a * SR / HOP), int((a + dur) * SR / HOP); y = d['y'][int(a * SR):int((a + dur) * SR)]
    if len(y) < SR * 2: return None
    e = d['bands'][:, i0:i1].sum(1); e = e / max(e.sum(), 1e-12) * 100
    rms = librosa.feature.rms(y=y, hop_length=HOP)[0]; act = rms > rms.max() * .05
    on = librosa.onset.onset_detect(onset_envelope=d['oenv'][i0:i1], sr=SR, hop_length=HOP, units='time')
    tempo = float(np.atleast_1d(librosa.feature.tempo(onset_envelope=d['oenv'][i0:i1], sr=SR, hop_length=HOP))[0])
    m = pyln.Meter(SR); yy = np.stack([y, y], 1).astype('float64'); lu = m.integrated_loudness(yy)
    st = [m.integrated_loudness(yy[k:k + 3 * SR]) for k in range(0, len(yy) - 3 * SR, SR)] or [lu]
    st = [x for x in st if np.isfinite(x) and x > -70] or [lu]
    return {'centroid': float(np.median(d['cent'][i0:i1][act[:i1 - i0]] if act.any() else d['cent'][i0:i1])),
            'low': float(e[0]), 'mid': float(e[1]), 'pres': float(e[2]), 'air': float(e[3]), 'onsets': len(on) / dur,
            'perc': float(d['perc'][i0:i1].sum() / max(d['perc'][i0:i1].sum() + d['harm'][i0:i1].sum(), 1e-12) * 100), 'tempo': tempo,
            'flat': float(np.median(d['flat'][i0:i1])), 'lufs': float(lu), 'var': float(np.std(st))}


def main():
    spec = json.load(open(MUS / 'music_v2_spec.json', encoding='utf-8'))
    rep = json.load(open(HERE / 'out' / 'full_v2' / 'report.json', encoding='utf-8'))
    src = {ln.split()[0]: float(ln.split('src')[1].split()[0]) for ln in rep['beds'] if ln[:1] == 'm'}
    beds = {b['id']: b for b in spec['beds']}
    import re
    def bed_feats(bid):
        ln = next(x for x in rep['beds'] if x.startswith(bid + ' ')); t0, t1 = map(float, re.search(r'(\d+\.\d+)-\s*(\d+\.\d+)', ln).groups())
        return feats(beds[bid]['file'], src[bid], min(t1 - t0, 40))
    PAL = ['m01', 'm03', 'm06', 'm07', 'm08', 'm09', 'm11', 'm12', 'm13', 'm16', 'm17', 'm18', 'm22']   # эмбиент-куски ролика (без обвала, ралли, финала, заменяемых)
    pal = {b: bed_feats(b) for b in PAL}
    cur = {b: bed_feats(b) for b in ('m04', 'm05')}
    sd = {k: float(np.std([pal[b][k] for b in PAL])) or 1.0 for k in FEAT}
    nb = {'m04': ['m03', 'm06'], 'm05': ['m03', 'm06']}   # соседи: до (Galactic Rap) и после (Secrets of the Schoolyard)
    def target(bid):
        t = {k: .6 * np.mean([pal[b][k] for b in nb[bid]]) + .4 * np.median([pal[b][k] for b in PAL]) for k in FEAT}
        if bid == 'm04': t['onsets'] += .5 * sd['onsets']; t['perc'] += .5 * sd['perc']           # список: чуть плотнее, с пульсом
        return t
    def dist(f, t, bid):
        s = 0.0; parts = {}
        for k in FEAT:
            dd = (f[k] - t[k]) / sd[k]
            if bid == 'm05' and k in ('perc', 'onsets', 'centroid') and dd < 0: dd *= .3   # гл. 1: тише ударных и темнее соседей — не штраф
            parts[k] = round(dd, 2); s += W[k] * abs(dd)
        return s / sum(W.values()), parts
    LEN = {'m04': 15.4, 'm05': 47.9}
    inuse = {b['file'] for b in spec['beds'] if b['id'] not in ('m04', 'm05')}
    cands = sorted(p.stem for p in (MUS / 'candidates').glob('*.mp3'))
    skip = {'inc-danse-macabre-big-hit-1', 'inc-danse-macabre-big-hit-2', 'inc-discovery-hit', 'inc-der-kleber-sting', 'inc-loping-sting', 'inc-mystery-sting',
            'inc-long-note-three', 'inc-i-knew-a-guy', 'inc-ethernight-club', 'inc-digital-lemonade', 'inc-cut-and-run'}
    OUT = {'palette_sd': sd, 'palette': pal, 'current': cur, 'targets': {}, 'ranking': {}}
    for bid in ('m04', 'm05'):
        t = target(bid); OUT['targets'][bid] = t; rows = []
        OUT['current_dist_' + bid] = dist(cur[bid], t, bid)[0]
        for tid in cands:
            if tid in skip: continue
            A = json.load(open(MUS / 'analysis' / f'{tid}.json', encoding='utf-8')); D = A.get('downbeats_s') or list(np.arange(0, A['duration_s'], 4.0))
            end = (A.get('sounding_to_s') or A['duration_s']) - LEN[bid] - .5; best = None; last = -99
            for s0 in D:
                if s0 > end: break
                if s0 - last < 8: continue
                last = s0; f = feats(tid, s0, LEN[bid])
                if f is None: continue
                dv, parts = dist(f, t, bid)
                if best is None or dv < best[0]: best = (dv, s0, f, parts)
            if best: rows.append({'id': tid, 'dist': round(best[0], 3), 'src': round(best[1], 2), 'in_use_elsewhere': tid in inuse, 'feats': {k: round(v, 2) for k, v in best[2].items()}, 'z': best[3]})
            print(bid, tid, rows[-1]['dist'] if best else '—', flush=True)
        OUT['ranking'][bid] = sorted(rows, key=lambda r: r['dist'])
    json.dump(OUT, open(MUS / 'match_v4.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    fmt = lambda f: ' | '.join(f"{f[k]:.0f}" if k in ('centroid',) else f"{f[k]:.1f}" for k in FEAT)
    md = ['# L004 v4 — подбор музыки на 0:38–1:42 по цифрам', '', 'Собрано `../tools/music_match.py`. Признаки — в шапке скрипта; расстояние — средневзвешенная |разница| / разброс по палитре ролика.', '',
          '| кусок / трек | ' + ' | '.join(FEAT) + ' | расстояние |', '|---|' + '---|' * (len(FEAT) + 1)]
    for b in ('m03', 'm06'): md.append(f"| сосед {b} {beds[b]['file']} | {fmt(pal[b])} | — |")
    for bid in ('m04', 'm05'):
        md += [f"| **цель {bid}** | {fmt(OUT['targets'][bid])} | — |", f"| было {bid} {beds[bid]['file']} | {fmt(cur[bid])} | {OUT['current_dist_' + bid]:.2f} |"]
        for r in OUT['ranking'][bid][:6]: md.append(f"| {bid} кандидат {r['id']} (src {r['src']}){' *в ролике*' if r['in_use_elsewhere'] else ''} | {fmt(r['feats'])} | {r['dist']:.2f} |")
    (MUS / 'MATCH_v4.md').write_text('\n'.join(md) + '\n', encoding='utf-8'); print('MATCH_v4.md')


if __name__ == '__main__':
    main()
