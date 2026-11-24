#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
music_v2.py — музыка L004 по этапам повествования (music/MOOD_MAP.md, music/music_v2_spec.json) и сведение мастера с готовыми стемами.
Перенос production/L003/sound/tools/music_v2.py; новое для L004 (подача по Топлесу, raw/research/2026-11-24-toples-delivery-study.md разд. 6–7):

  C:/dev/tools/sound-venv/Scripts/python.exe -X utf8 sound/tools/music_v2.py [--stems sound/out/full] [--out sound/out/master.wav]   (из production/L004)

1. Фоны (beds): кусок трека с сильной доли («src»: число — ближайшая доля; «auto» — самый ровный по громкости кусок, не повторяющий
   уже взятые куски того же трека; «hit» — сильная доля трека src попадает в кадр film; «src_exact» — как есть). Уровень куска — к ref_lufs
   (+ поправка настроения + gain_db), равномощный кроссфейд вокруг границы (центр на t0), xf_in/xf_out — резка на удар.
2. Стинги по видам (motifs): gag — мотив гэгов канала (первый такт Sneaky Snitch) на конце панчлайна диалога; joke — короткий
   бодрый стинг (Loping Sting) на конце шутки рассказчика; but — тёмный удар (Mystery Sting) на каждом «But…»-повороте; crash — тяжёлый
   оркестровый удар (Danse Macabre Big Hit 1) на обвале акции, crash2 — удар полегче (Big Hit 2). Время — слово голоса ({w, near, edge, dt}).
   Под стингом фон прижат на dip_db; голос прижимает стинги слабее, чем фон (sting_depth_db). Страж стингов: окно 400 мс стинга не громче
   медианного окна речи минус sting_below_voice_db — «заметнее, но не громче голоса».
3. mutes: участки, где фон уходит (пение джингла, «Silence.»).
4. EQ: провал полосы речи (2.5 кГц). Прижим по голосу (огибающая стема голоса). Страж запаса голоса: где в окне 1.5 с запас
   голос − фон под речью < guard_db, фон прижимается ещё (до guard_max_db). Общий уровень музыки — к target_music_lufs.
5. Сведение: голос + эффекты + подложки из <stems>/{voice,sfx,amb}.wav (master_full.py, без музыки) + музыка -> −14 LUFS,
   лимитер истинного пика ≤ −1 dBTP -> sound/out/master.wav; стем sound/out/full_v2/music.wav; отчёт full_v2/report.json.
Память: фильм целиком держится одной дорожкой музыки (≈ 250 МБ); треки декодируются кусками, огибающие и мастер — блоками по 30–60 с.
"""
import argparse, json, re, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from pedalboard import Pedalboard, PeakFilter

HERE = Path(__file__).resolve().parents[1]; L = HERE.parent; SR = 48000
sys.path.insert(0, str(HERE))
import render as R  # noqa: E402

MUS = HERE / 'music'; OUT = HERE / 'out'
METER = pyln.Meter(SR)
lin = lambda d: 10 ** (d / 20)
norm = lambda w: re.sub(r"[^a-z0-9$%]", '', w.lower().replace('’', '').replace("'", ''))


def load_seg(tid, a, dur):
    """кусок трека [a, a + dur) с, 48 кГц стерео float32 (ffmpeg, без кэша всего трека); до начала / после конца — тишина"""
    pre = max(0.0, -a); a0 = max(0.0, a); d = max(0.0, dur - pre)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(MUS / 'candidates' / f'{tid}.mp3'), '-ss', f'{a0:.4f}', '-t', f'{d:.4f}',
                          '-f', 'f32le', '-acodec', 'pcm_f32le', '-ac', '2', '-ar', str(SR), 'pipe:1'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, '<f4').reshape(-1, 2)
    n = int(round(dur * SR)); out = np.zeros((n, 2), 'float32'); i = int(round(pre * SR)); k = min(len(x), n - i)
    if k > 0: out[i:i + k] = x[:k]
    return out, k / SR


_AN = {}
def anal(tid):
    if tid not in _AN: _AN[tid] = json.load(open(MUS / 'analysis' / f'{tid}.json', encoding='utf-8'))
    return _AN[tid]


def snap(t, tid):
    d = np.asarray(anal(tid).get('downbeats_s') or [0.0]); return float(d[np.argmin(np.abs(d - t))])


def auto_src(tid, length, used):
    """самый ровный кусок длиной length с сильной доли: без тихих мест (громкость по 5 с не ниже медианы трека − 3 дБ),
    не повторяет взятые куски этого трека; при равенстве — раньше"""
    A = anal(tid); d = [x for x in (A.get('downbeats_s') or [0.0])]; l5 = [x if x is not None else -70 for x in A.get('loudness_5s_lufs') or []]
    end = A.get('sounding_to_s') or A['duration_s']; med = float(np.median(l5)) if l5 else -20
    best = None
    for s in d:
        if s + length > end - .3: break
        blk = l5[int(s // 5):int((s + length) // 5) + 1] or [med]
        quiet = max(0.0, med - 3 - min(blk)); ov = sum(max(0.0, min(s + length, b) - max(s, a)) for a, b in used)
        score = ov * 10 + quiet * 3 + s * .002
        if best is None or score < best[0]: best = (score, s)
    if best is None: return float(d[0]) if d else 0.0
    return best[1]


def ramp(n, up=True):
    if n <= 0: return np.ones(0, 'float32')
    r = np.sin(np.linspace(0, np.pi / 2, n)) if up else np.cos(np.linspace(0, np.pi / 2, n))
    return r.astype('float32')


def ebur(p):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True).stderr.decode('utf-8', 'replace')
    t = err[err.rfind('Summary:'):]; g = lambda pat: float(re.search(pat, t).group(1))
    return {'I': g(r'I:\s+(-?[\d.]+) LUFS'), 'LRA': g(r'LRA:\s+(-?[\d.]+) LU'), 'TP': g(r'Peak:\s+(-?[\d.]+) dBFS')}


def lufs_arr(x, tmp):
    """integrated LUFS дорожки (через временный файл и ffmpeg ebur128 — без копии float64 на весь фильм)"""
    sf.write(str(tmp), x, SR, subtype='FLOAT'); m = ebur(tmp)['I']; tmp.unlink(missing_ok=True); return m


def winpow(read, N, w):
    """мощность по окнам w сэмплов (стерео -> среднее), читая блоками: read(s, n) -> (n, 2)"""
    nw = N // w; out = np.empty(nw); per = max(1, (30 * SR) // w)
    for k0 in range(0, nw, per):
        k1 = min(nw, k0 + per); y = read(k0 * w, (k1 - k0) * w); out[k0:k1] = np.mean(y.reshape(k1 - k0, w, 2) ** 2, axis=(1, 2))
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stems', default=str(OUT / 'full')); ap.add_argument('--out', default=str(OUT / 'master.wav'))
    ap.add_argument('--spec', default=str(MUS / 'music_v2_spec.json')); a = ap.parse_args()
    STEMS = Path(a.stems); OD = OUT / 'full_v2'; OD.mkdir(parents=True, exist_ok=True)
    S = json.load(open(a.spec, encoding='utf-8'))
    tim = json.load(open(L / 'animatic/timing.json', encoding='utf-8')); total0 = float(tim['total']); N0 = int(round(total0 * SR))
    total = total0 + S.get('tail_s', 0.0); N = int(round(total * SR))   # L004: хвост музыки после картинки (аутро, правило 11–12 Топлеса); стемы дополняются тишиной
    WORDS = json.load(open(L / 'animatic/words.json', encoding='utf-8'))['words']

    def at_of(x):
        """время: число или слово голоса {w, near, edge: s|e, dt}"""
        if isinstance(x, (int, float)): return float(x)
        c = [w for w in WORDS if norm(w['w']) == norm(x['w']) and abs(w['s'] - x['near']) < 3]
        if not c: sys.exit(f'слово «{x["w"]}» около {x["near"]} не найдено')
        w = min(c, key=lambda w: abs(w['s'] - x['near'])); return w['e' if x.get('edge') == 'e' else 's'] + x.get('dt', 0)

    music = np.zeros((N, 2), 'float32'); log = []; used = {}
    xfd = S['xf_default']; beds = S['beds']
    for b in beds: b['t0'] = at_of(b['t0']); b['t1'] = at_of(b['t1'])
    for i, b in enumerate(beds):
        if i and abs(beds[i - 1]['t1'] - b['t0']) > 1e-3:
            gap_ok = b['t0'] > beds[i - 1]['t1'] and any(at_of(m['t0']) <= beds[i - 1]['t1'] + .05 and at_of(m['t1']) >= b['t0'] - .05 for m in S.get('stops', []))
            log.append(f'{"   стоп" if gap_ok else "!!"} {beds[i - 1]["t1"]:.2f}–{b["t0"]:.2f}' + ('' if gap_ok else f' — {b["id"]}: t0 ≠ t1 предыдущего'))
        xin = b.get('xf_in', xfd if i else 0.0)
        xout = b.get('xf_out', beds[i + 1].get('xf_in', xfd) if i + 1 < len(beds) else 0.0)
        a0 = max(0.0, b['t0'] - xin / 2); a1 = min(total, b['t1'] + xout / 2); tid = b['file']
        if 'hit' in b: src0 = snap(b['hit']['src'], tid) - (at_of(b['hit']['film']) - b['t0'])
        elif 'src_exact' in b: src0 = b['src_exact']
        elif b.get('src', 'auto') == 'auto': src0 = auto_src(tid, b['t1'] - b['t0'] + xout, used.get(tid, []))
        else: src0 = snap(b['src'], tid)
        used.setdefault(tid, []).append((src0, src0 + b['t1'] - b['t0']))
        s_a = src0 - (b['t0'] - a0); n = int(round((a1 - a0) * SR)); i0 = int(round(a0 * SR))
        seg, got = load_seg(tid, s_a, (a1 - a0))
        if got + max(0, -s_a) < (a1 - a0) - .05: log.append(f'!! {b["id"]}: трек кончился на {got:.1f} с из {a1 - a0:.1f}')
        body = seg[int(xin / 2 * SR):n - int(xout / 2 * SR)] if n > int((xin + xout) / 2 * SR) + SR else seg
        lu = METER.integrated_loudness(body.astype('float64')) if np.abs(body).max() > 1e-5 else -70
        g = S['ref_lufs'] + S['mood_gain_db'].get(b['mood'], 0) + b.get('gain_db', 0) - lu
        seg *= lin(g)
        ni, no = int(xin * SR), int(xout * SR)
        if ni: seg[:ni] *= ramp(ni)[:, None]
        if no: seg[n - no:] *= ramp(no, False)[:, None]
        if b.get('tail_fade'): k = int(b['tail_fade'] * SR); seg[n - k:] *= np.linspace(1, 0, k, dtype='float32')[:, None]
        if b.get('tapestop'):   # «остановка плёнки»: скорость 1 -> 0 за D с, конец куска — тишина (правило 6 Топлеса)
            Dt = b['tapestop']; k = int(Dt * SR); j0 = n - k; tau = np.arange(k) / SR; pos = j0 + (tau - tau ** 2 / (2 * Dt)) * SR
            for ch in range(2): seg[j0:, ch] = np.interp(pos, np.arange(n), seg[:, ch])
            seg[j0:] *= np.linspace(1, .3, k, dtype='float32')[:, None]; f = int(.04 * SR); seg[n - f:] *= ramp(f, False)[:, None]
        music[i0:i0 + n] += seg[:N - i0]; del seg, body
        b['src_used'] = round(src0, 2)
        log.append(f'{b["id"]} {b["mood"]:9s} {b["t0"]:7.2f}-{b["t1"]:7.2f} {tid:30s} src {src0:7.2f} chunk {lu:6.1f} LUFS gain {g:+5.1f}')

    # подъёмы громкости по участку (финал: к вопросу в комментарии +3…4 дБ) — до прижима и стража, чтобы страж их учёл
    for rp in S.get('ramps', []):
        t0r, t1r = at_of(rp['t0']), at_of(rp['t1']); te = at_of(rp.get('t_end', total)); i0, i1, ie = int(t0r * SR), int(t1r * SR), min(N, int(te * SR))
        music[i0:i1] *= lin(np.linspace(0, rp['db'], i1 - i0)).astype('float32')[:, None]; music[i1:ie] *= lin(rp['db'])

    # стинги: мотивы по видам, время — слово голоса; прижим фона под стингом (интервалы, а не дорожка на весь фильм)
    MOT = {}
    for k, M in S['motifs'].items():
        src = M.get('src_exact', None)
        if src is None: src = snap(M['src'], M['file']) if anal(M['file']).get('downbeats_s') else M['src']
        x, _ = load_seg(M['file'], src, M['dur']); mlu = METER.integrated_loudness(x.astype('float64'))
        x *= lin(S['ref_lufs'] + M['gain_db'] - mlu); f = int(M['fade_out'] * SR); x[-f:] *= ramp(f, False)[:, None]; x[:240] *= ramp(240)[:, None]
        MOT[k] = (x, M)
    stings = []
    for st in S['stings']:
        t = at_of(st['at']); x, M = MOT[st['kind']]; stings.append({**st, 't': round(t, 3), 'gain_db': st.get('gain_db', 0)})
    dips = [(st['t'] - .25, st['t'] + st.get('dip', MOT[st['kind']][1].get('dip_s', 1.0)), MOT[st['kind']][1]['dip_db']) for st in stings]
    dips = [(*d, .12) for d in dips] + [(at_of(m['t0']), at_of(m['t1']), m['db'], .12) for m in S.get('mutes', [])]
    dips += [(at_of(m['t0']), at_of(m['t1']), -70, m.get('ramp', .03)) for m in S.get('stops', [])]   # стоп-тишина (правило 5 Топлеса): музыка ≤ −50 LUFS
    for d0, d1, ddb, rs in dips:
        r = max(48, int(rs * SR)); i0, i1 = int(d0 * SR), int(d1 * SR); dl = lin(ddb)
        env = np.ones(i1 - i0 + 2 * r, 'float32'); env[r:-r] = dl
        env[:r] = 1 - (1 - dl) * (1 - ramp(r, False)); env[-r:] = 1 - (1 - dl) * (1 - ramp(r))
        a_ = max(0, i0 - r); b_ = min(N, i1 + r); music[a_:b_] *= env[a_ - (i0 - r):a_ - (i0 - r) + (b_ - a_)][:, None]

    # EQ полосы речи (блоками с сохранением состояния фильтра)
    E = S['eq']; eq = Pedalboard([PeakFilter(E['peak_hz'], E['gain_db'], E['q'])]); B = 30 * SR
    for s in range(0, N, B): music[s:s + B] = eq(music[s:s + B].T.copy(), SR, reset=(s == 0)).T
    for k in MOT: x, M = MOT[k]; MOT[k] = (Pedalboard([PeakFilter(E['peak_hz'], E['gain_db'], E['q'])])(x.T.copy(), SR).T.astype('float32'), M)

    # огибающая голоса (кадры 10 мс), читается блоками
    hop = 480; vf = sf.SoundFile(str(STEMS / 'voice.wav')); assert vf.frames == N0, (vf.frames, N0)
    rms = []
    for s in range(0, N, B):
        y = vf.read(min(B, N - s), dtype='float32'); y = (np.r_[y, np.zeros((min(B, N - s) - len(y), 2), 'float32')] if len(y) < min(B, N - s) else y).mean(1); nf = len(y) // hop
        rms.append(np.sqrt(np.mean(y[:nf * hop].reshape(nf, hop) ** 2, 1) + 1e-12))
    vf.close(); rms = np.concatenate(rms)
    act = 20 * np.log10(rms) > -42
    D = S['duck']; hold = int(D['hold_ms'] / 10)
    act = np.convolve(act.astype(float), np.ones(2 * hold + 1), 'same') > 0
    def follow(depth):
        tgt = np.where(act, depth, 0.0); out = np.zeros_like(tgt); g = 0.0
        aa, rr = 1 - np.exp(-10 / D['attack_ms']), 1 - np.exp(-10 / D['release_ms'])
        for t in range(len(tgt)): g += (tgt[t] - g) * (aa if tgt[t] < g else rr); out[t] = g
        return out
    duck_bed, duck_st = follow(D['depth_db']), follow(D['sting_depth_db'])
    gfr = lambda arr, s, n: lin(np.interp((np.arange(s, s + n) / hop), np.arange(len(arr)), arr)).astype('float32')
    for s in range(0, N, B): n = min(B, N - s); music[s:s + n] *= gfr(duck_bed, s, n)[:, None]

    # стинги на шину: уровень к голосу (страж «не громче голоса»), прижим голосом слабее, чем фон
    H = int(.05 * SR); nh = N // H
    vpow50 = (rms[:nh * 5].reshape(nh, 5) ** 2).mean(1)                    # мощность голоса по 50 мс
    from scipy.ndimage import uniform_filter1d, maximum_filter1d
    v400 = 10 * np.log10(uniform_filter1d(vpow50, 8) + 1e-12); vref = float(np.percentile(v400[v400 > np.percentile(v400, 90) - 15], 50))
    stingbus = []   # (i0, сегмент) — без дорожки на весь фильм
    for st in stings:
        x, M = MOT[st['kind']]; i0 = int(round(st['t'] * SR)) - int(M.get('pre', 0) * SR); y = x[:max(0, min(len(x), N - i0))].copy() * lin(st['gain_db'])
        y *= gfr(duck_st, i0, len(y))[:, None]
        p4 = 10 * np.log10(uniform_filter1d(np.mean(y ** 2, 1), int(.4 * SR)).max() + 1e-12)   # самое громкое окно 400 мс стинга
        st['_p4'] = p4; stingbus.append([i0, y])

    # страж запаса голоса (только фоны): окно 1.5 с, шаг 50 мс
    def fp_music():
        out = np.empty(nh)
        for s in range(0, nh, B // H): e = min(nh, s + B // H); out[s:e] = np.mean(music[s * H:e * H].reshape(e - s, H, 2) ** 2, axis=(1, 2))
        return out
    pb = fp_music(); W = 30
    ps = np.zeros(nh)
    for i0, y in stingbus:
        k0 = max(0, i0 // H); k = min(nh - k0, len(y) // H)
        if k > 0: ps[k0:k0 + k] += np.mean(y[:k * H].reshape(k, H, 2) ** 2, axis=(1, 2))
    vraw = vpow50; vpow = uniform_filter1d(vraw, W)
    rdb = 10 * np.log10(vraw + 1e-12); vmask = uniform_filter1d(maximum_filter1d((rdb > np.percentile(rdb, 90) - 25).astype(float), 7), 4)
    vdb = 10 * np.log10(vpow + 1e-12); spk = vdb > np.percentile(vdb, 90) - 13
    pre_bad = {}; guard_db = S.get('guard_db', 9.0); gmax = S.get('guard_max_db', 12.0); extra = np.zeros(nh)
    for i0, y in stingbus: a_, b_ = max(0, i0), min(N, i0 + len(y)); music[a_:b_] += y[a_ - i0:b_ - i0]
    lu0 = lufs_arr(music, OD / '_m.wav')   # фоны + стинги до стража (integrated приближённо сдвигается по мощности кадров)
    for i0, y in stingbus: a_, b_ = max(0, i0), min(N, i0 + len(y)); music[a_:b_] -= y[a_ - i0:b_ - i0]
    for it in range(15):
        mg = S['target_music_lufs'] - (lu0 + 10 * np.log10(np.sum(pb * lin(-extra * vmask) ** 2 + ps) / np.sum(pb + ps)))
        mpow = uniform_filter1d(pb * lin(-extra * vmask) ** 2 * lin(mg) ** 2, W)
        marg = vdb - 10 * np.log10(mpow + 1e-12); deficit = np.where(spk, np.maximum(0, guard_db - marg), 0)
        if it == 0:
            for b in beds:
                k0, k1 = int(b['t0'] / .05), int(b['t1'] / .05); s_ = spk[k0:k1]
                if s_.sum(): pre_bad[b['id'] + ' ' + b['file']] = {'pct_lt8': round(float(np.mean(marg[k0:k1][s_] < 8) * 100), 1), 'p5': round(float(np.percentile(marg[k0:k1][s_], 5)), 1)}
        if deficit.max() < .3: break
        extra = np.minimum(gmax, extra + uniform_filter1d(maximum_filter1d(deficit, W // 2 + 1), 6) * .7)
    extra = uniform_filter1d(extra, 6) * vmask; np.save(str(OD / 'guard_extra.npy'), extra)
    for s in range(0, N, B):
        n = min(B, N - s); k0 = s // H; ge = np.repeat(lin(-extra[k0:k0 + (n + H - 1) // H]).astype('float32'), H)[:n]
        if len(ge) < n: ge = np.r_[ge, np.full(n - len(ge), ge[-1] if len(ge) else 1, 'float32')]
        music[s:s + n] *= ge[:, None]
    # общий уровень фонов + стингов к цели; стинги — не громче голоса (окно 400 мс стинга ≤ медиана речи − sting_below_voice_db)
    for i0, y in stingbus: a_, b_ = max(0, i0), min(N, i0 + len(y)); music[a_:b_] += y[a_ - i0:b_ - i0]
    lu = lufs_arr(music, OD / '_m.wav'); mg = S['target_music_lufs'] - lu
    vref_master = vref   # уровень голоса в единицах стема (до мастера); музыка ниже ещё сдвинется на mg
    cap = S.get('sting_below_voice_db', 3.0); capped = []
    for (i0, y), st in zip(stingbus, stings):
        over = (st['_p4'] + mg) - (vref_master - cap)
        if over > 0:   # срезаем стинг на превышение (вычитаем часть, уже лежащую в музыке)
            a_, b_ = max(0, i0), min(N, i0 + len(y)); music[a_:b_] -= y[a_ - i0:b_ - i0] * (1 - lin(-over)); capped.append((round(float(st['t']), 2), round(float(over), 1)))
            st['_p4'] -= over
    # райзеры (правило 6): шум нарастает до −rel_db к голосу и обрывается на слове-раскрытии
    risers = []
    for rz in S.get('risers', []):
        te = at_of(rz['to']); Dz = rz['dur']; k = int(Dz * SR); rng = np.random.default_rng(7)
        z = rng.standard_normal((k, 2)).astype('float64'); out = np.zeros_like(z); nb = 24
        from scipy import signal as SG
        for j in range(nb):   # полоса растёт: срез 400 Гц -> 9 кГц
            a_, b_ = j * k // nb, (j + 1) * k // nb; fc = 400 * (9000 / 400) ** (j / (nb - 1)); pad_ = 2048
            sos = SG.butter(2, [max(100, fc * .35), min(20000, fc)], 'bandpass', fs=SR, output='sos'); seg_ = SG.sosfilt(sos, z[max(0, a_ - pad_):b_], axis=0)
            out[a_:b_] = seg_[-(b_ - a_):]
        env = np.exp(np.linspace(np.log(lin(-30)), 0, k)) ; out *= env[:, None]; f = int(.008 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]
        p_end = 10 * np.log10(np.mean(out[-int(.4 * SR):] ** 2) + 1e-12); gz = (vref_master - rz.get('rel_db', 4.0)) - p_end - mg
        i0 = int(te * SR) - k; music[i0:i0 + k] += (out * lin(gz)).astype('float32')
        risers.append({'to': round(te, 2), 'dur': Dz, 'end_vs_voice_db': -rz.get('rel_db', 4.0), 'why': rz.get('why', '')})
    music *= lin(mg)
    # «только музыка — на уровень голоса» (правило 11): титры глав и аутро — музыка вперёд до уровня голоса − db
    fwd = []
    for fw in S.get('forward', []):
        t0f, t1f = at_of(fw['t0']), at_of(fw['t1']); i0, i1 = int(t0f * SR), min(N, int(t1f * SR))
        if i1 - i0 < int(.3 * SR): continue
        pm = 10 * np.log10(np.mean(music[i0:i1] ** 2) + 1e-12); g = float(np.clip((vref_master - fw.get('db', 3.0)) - pm, 0, fw.get('max_up', 14.0)))
        rr = int(fw.get('ramp', .15) * SR); env = np.full(i1 - i0, lin(g), 'float32')
        env[:rr] = np.linspace(1, lin(g), rr); env[-rr:] = np.linspace(lin(g), 1, rr) if fw.get('ramp_out', True) else lin(g)
        music[i0:i1] *= env[:, None]; fwd.append({'t0': round(t0f, 2), 't1': round(t1f, 2), 'up_db': round(g, 1), 'why': fw.get('why', '')})
    for st in stings: st['vs_voice_db'] = round(st['_p4'] + mg - vref_master, 1); st.pop('_p4', None)

    # сведение и мастер (кусками по 60 с)
    names = ('voice', 'sfx', 'amb'); files = {k: sf.SoundFile(str(STEMS / f'{k}.wav')) for k in names}
    assert all(f.frames == N0 for f in files.values()), {k: f.frames for k, f in files.items()}
    pre = OD / 'premix.wav'; B2 = 60 * SR
    with sf.SoundFile(str(pre), 'w', SR, 2, 'FLOAT') as fo:
        for s in range(0, N, B2):
            y = music[s:s + B2].copy()
            for f in files.values():
                if s < N0: f.seek(s); z = f.read(min(B2, N0 - s), dtype='float32'); y[:len(z)] += z
            fo.write(y)
    for f in files.values(): f.close()
    gain = -14.0 - ebur(pre)['I']; dst = Path(a.out); CEIL = S.get('ceiling_dbtp', R.MIX['ceiling_dbtp'])   # L004: −1.3 dBTP и после AAC
    for it in range(4):
        with sf.SoundFile(str(pre)) as fi, sf.SoundFile(str(dst), 'w', SR, 2, 'PCM_24') as fo:
            for s in range(0, N, B2):
                y, _ = R.true_peak_limit(fi.read(min(B2, N - s), dtype='float32') * lin(gain), CEIL - .3); fo.write(y)
        m = ebur(dst); print(f'проход {it + 1}: {gain:+.2f} дБ -> {m}', flush=True)
        if abs(m['I'] + 14) <= .15 and m['TP'] <= CEIL: break
        gain += -14 - m['I']
    pre.unlink(missing_ok=True)
    music *= lin(gain); sf.write(str(OD / 'music.wav'), music, SR, subtype='PCM_24')

    # замеры после мастера: громкость стемов, запас голос − музыка под речью (окна 1.5 с; все / без окон со стингами), паузы
    st_l = {'music': round(ebur(OD / 'music.wav')['I'], 1)}
    for k in names: st_l[k] = round(ebur(STEMS / f'{k}.wav')['I'] + gain, 1)
    vfile = sf.SoundFile(str(STEMS / 'voice.wav'))
    def rv(s0, n):
        if s0 >= N0: return np.zeros((n, 2), 'float32')
        vfile.seek(s0); z = vfile.read(min(n, N0 - s0), dtype='float32') * lin(gain); return np.r_[z, np.zeros((n - len(z), 2), 'float32')] if len(z) < n else z
    rm = lambda s0, n: music[s0:s0 + n]
    db_ = lambda p: 10 * np.log10(p + 1e-12)
    w = int(1.5 * SR); nw = N // w; vp, mp = db_(winpow(rv, N, w)), db_(winpow(rm, N, w))
    sp = vp > (np.percentile(vp, 90) - 12); marg = (vp - mp)[sp]
    w2 = int(.1 * SR); n2 = N // w2; v2, m2 = db_(winpow(rv, N, w2)), db_(winpow(rm, N, w2)); vfile.close()
    q = v2 < np.percentile(v2, 90) - 35; gp = np.zeros_like(q); i = 0
    while i < n2:
        j = i
        while j < n2 and q[j]: j += 1
        if j - i >= 10: gp[i + 3:j - 3] = True
        i = max(j, i + 1)
    gapm = m2[gp]; sp2 = v2 > np.percentile(v2, 90) - 12
    st_win = np.zeros(nw, bool)   # окна 1.5 с, где лежит стинг (без них — запас голоса под фонами)
    for (i0, y) in stingbus:
        for kk in range(max(0, i0) // w, min(nw - 1, (i0 + len(y)) // w) + 1): st_win[kk] = True
    marg_beds = (vp - mp)[sp & ~st_win]
    # стопы: самое громкое окно 400 мс музыки внутри (без краёв 0.05 с), dBFS после мастера
    stops_rep = []
    for m_ in S.get('stops', []):
        t0s, t1s = at_of(m_['t0']), at_of(m_['t1']); i0, i1 = int((t0s + .05) * SR), int((t1s - .05) * SR); w4 = int(.4 * SR)
        mx = max(10 * np.log10(np.mean(music[j:j + w4] ** 2) + 1e-12) for j in range(i0, max(i0 + 1, i1 - w4), int(.05 * SR)))
        stops_rep.append({'t0': round(t0s, 2), 't1': round(t1s, 2), 'len': round(t1s - t0s, 2), 'music_max400_dbfs': round(float(mx), 1), 'why': m_.get('why', '')})
    # эффекты к пикам голоса: 50-мс RMS, пик каждого события эффектов (локальный максимум > −70 dBFS) против p95 речи
    from scipy.ndimage import maximum_filter1d as _mf
    sfile = sf.SoundFile(str(STEMS / 'sfx.wav'))
    def rs_(s0, n):
        if s0 >= N0: return np.zeros((n, 2), 'float32')
        sfile.seek(s0); z = sfile.read(min(n, N0 - s0), dtype='float32') * lin(gain); return np.r_[z, np.zeros((n - len(z), 2), 'float32')] if len(z) < n else z
    w5 = int(.05 * SR); vfile = sf.SoundFile(str(STEMS / 'voice.wav')); v5 = db_(winpow(rv, N, w5)); s5 = db_(winpow(rs_, N, w5)); sfile.close(); vfile.close()
    vpk = float(np.percentile(v5[v5 > np.percentile(v5, 90) - 20], 95)); pk = (s5 == _mf(s5, 9)) & (s5 > -70); d_ = s5[pk] - vpk
    sfx_rep = {'voice_p95_50ms_dbfs': round(vpk, 1), 'events': int(pk.sum()), 'median': round(float(np.median(d_)), 1), 'p95': round(float(np.percentile(d_, 95)), 1),
               'max': round(float(d_.max()), 1), 'pct_within_-12': round(float(np.mean(d_ <= -12) * 100), 1),
               'note': 'пик 50-мс RMS события эффектов минус p95 50-мс RMS речи; цель Топлеса — 12–20 дБ ниже'}
    rep = {'music_gain_to_target_db': round(mg, 2), 'master_gain_db': round(gain, 2), 'ebur128': m, 'stem_lufs': st_l,
           'voice_minus_music_under_speech_db': {'median': round(float(np.median(marg)), 1), 'p10': round(float(np.percentile(marg, 10)), 1),
                                                 'p5': round(float(np.percentile(marg, 5)), 1), 'pct_ge_8db': round(float(np.mean(marg >= 8) * 100), 1),
                                                 'beds_only_pct_ge_8db': round(float(np.mean(marg_beds >= 8) * 100), 1), 'beds_only_p5': round(float(np.percentile(marg_beds, 5)), 1),
                                                 'note': 'окна 1.5 с с речью; beds_only — без окон, где лежит стинг'},
           'music_rms_db_speech_vs_gaps': {'note': 'окна 100 мс: под речью / в паузах без голоса ≥ 1 с', 'speech_median': round(float(np.median(m2[sp2])), 1), 'gaps_median': round(float(np.median(gapm)), 1) if len(gapm) else None},
           'stings': [{k: v for k, v in s.items() if k in ('kind', 't', 'why', 'vs_voice_db')} for s in stings], 'stings_capped': capped,
           'stops': stops_rep, 'risers': risers, 'forward': fwd, 'sfx_vs_voice_peaks_db': sfx_rep,
           'stings_note': 'vs_voice_db — самое громкое окно 400 мс стинга против медианы окна 400 мс речи (после прижима голосом); цель ≤ −sting_below_voice_db',
           'segments_before_guard': pre_bad, 'guard_extra_db': {'max': round(float(extra.max()), 1), 'pct_time_gt1db': round(float(np.mean(extra > 1) * 100), 1)},
           'beds': log, 'total': total, 'samples': N}
    json.dump(rep, open(OD / 'report.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=float)
    print('\n'.join(log)); print(json.dumps({k: v for k, v in rep.items() if k not in ('beds', 'stings', 'segments_before_guard')}, ensure_ascii=False, indent=1, default=float))
    print('стинги к голосу, дБ:', ' '.join(f"{s['kind']}@{s['t']:.1f}:{s['vs_voice_db']}" for s in stings))


if __name__ == '__main__':
    main()
