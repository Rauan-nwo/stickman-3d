# -*- coding: utf-8 -*-
"""l007_voice.py — EN-озвучка L007, биты 2–13 (строки рассказчика 16–192 + 43 реплики героев из script.md).
Конвейер сцены 1 (scene1/voice/scene1_voice.py): VoiceGen -> Cartesia sonic-3.6; рассказчик Wade 2.0, герои — voice_cast/cast.json.

  python production/L007/voice/l007_voice.py plan       — разбор script.md, сколько символов уйдёт (без запросов)
  python production/L007/voice/l007_voice.py synth      — синтез (что есть в кэше — не трогает)
  python production/L007/voice/l007_voice.py retake     — whisper + передубль несовпавших (до 3 дублей)
  python production/L007/voice/l007_voice.py assemble   — lines/, chars/, beatNN.wav, beatNN_chars.wav, film_voice_2_13.wav, json
Кэш — out/cache/<hash>.mp3, расход — out/ledger.json, дубли — takes.json. Ключ — raw/_secrets/voicegen-api-key.txt (читает vg_voice).
"""
import json, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
L7 = os.path.normpath(os.path.join(D, '..'))
ROOT = os.path.normpath(os.path.join(L7, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'production', 'L006', 'voice_vg'))
import vg_voice as V

OUT = os.path.join(D, 'out'); V.CACHE = os.path.join(OUT, 'cache'); V.LEDGER = os.path.join(OUT, 'ledger.json')
SR = V.SR
WADE = 'fbf7d2ec-ebea-49f2-8889-a482b9b0a7ed'
CAST = json.load(open(os.path.join(L7, 'voice_cast', 'cast.json'), encoding='utf-8'))
S1C = os.path.join(L7, 'scene1', 'voice', 'chars')
TAKES_F = os.path.join(D, 'takes.json')
PROMPT = ('Jay Gould, Jim Fisk, Erie, Vanderbilt, Leupp, Roxbury, Gouldsboro, Corbin, Butterfield, Boutwell, Horace Porter, '
          'Fall River, Speyers, Andrews, Garfield, Josie Mansfield, Stokes, greenbacks, Union Pacific.')

# ---------- подача рассказчика ----------
BEAT_SPEED = {2: 92, 3: 90, 4: 92, 5: 92, 6: 82, 7: 92, 8: 92, 9: 92, 10: 100, 11: 82, 12: 92, 13: 90}
LINE_SPEED = {135: 82, 136: 82, 137: 82, 142: 104, 144: 104, 151: 84, 190: 86, 191: 88, 192: 86}
BEAT_WPM = {3: 150, 6: 125, 10: 165, 11: 125}           # цель темпа зоны (остальные 150); 135–137 — 125
PIPE_BREAK = '0.3s'                                     # «‖»: метка + своя пауза голоса -> 0,4–0,6 с после cap
BREAKS = {151: 'Months. <break time="0.35s"/> Days. <break time="0.35s"/> Minutes. <break time="0.35s"/> Three clocks. <break time="0.3s"/> One second.'}
CAP = 0.7; CAP_PIPE = 0.6
FIT = {**{n: 0.88 for n in (88, 89, 90, 91, 135, 136, 137)}, **{n: 0.9 for n in (190, 191, 192)}}   # atempo: передышки и финал медленнее (speed ниже не замедляет)

# ---------- реплики героев: роль сценария -> голос каста, теги «как:», уровень ----------
ROLE = {'GOULD': 'GOULD', 'FISK': 'FISK', 'GRANT': 'GRANT', 'CORBIN': 'CORBIN', 'JULIA GRANT': 'JULIA', 'BROKER': 'BROKER_GOULD',
        'SPEYERS': 'SPEYER', 'CROWD 1': 'CROWD2', 'CROWD 2': 'CROWD3', 'BOUTWELL': 'OFFICIAL', 'BUTTERFIELD': 'OFFICIAL', 'GARFIELD': 'OFFICIAL'}
# CROWD 1 сценария = «высокий тенор» -> Garrett (в касте CROWD2 «высокий»); CROWD 2 = «средний» -> Colby (CROWD3).
SHOUT, NORM, LOW, WHISP = -16.0, -20.0, -21.0, -23.0
GW = '<emotion value="calm"/><volume ratio="0.55"/><speed ratio="0.9"/>'
# порядковый номер реплики (1..43 в порядке сценария) -> (теги, уровень LUFS, reuse)
CH = {
    1: ('<emotion value="excited"/><volume ratio="1.6"/>', SHOUT, None),            # Colonel Fisk! — зазывала
    2: ('<emotion value="happy"/><volume ratio="1.3"/>', SHOUT, None),              # Back in ten minutes — весело
    3: ('<emotion value="calm"/><volume ratio="0.7"/>', WHISP, None),               # He won't be — сухо
    4: ('<emotion value="calm"/><volume ratio="0.9"/><speed ratio="0.9"/>', NORM, None),   # Corbin вкрадчиво
    5: ('<emotion value="calm"/><volume ratio="0.6"/>', WHISP, None),               # How convenient
    6: ('<emotion value="neutral"/>', NORM, None),                                  # Butterfield сухо
    7: ('<emotion value="calm"/>', NORM, None),                                     # Julia спокойно, твёрдо
    8: ('<emotion value="calm"/><volume ratio="0.65"/>', WHISP, None),              # Think of the farmers
    9: ('<emotion value="tired"/><speed ratio="0.9"/>', LOW, None),                 # Grant …tapped
    10: ('<emotion value="excited"/><volume ratio="1.5"/>', SHOUT, None),           # More champagne
    11: ('<emotion value="tired"/><volume ratio="0.9"/>', LOW, None),               # Grant No.
    12: ('<emotion value="anxious"/><volume ratio="0.7"/>', NORM, None),            # Broker down 100k
    13: (GW, WHISP, None),                                                          # Buy. шёпот
    14: ('<emotion value="excited"/><volume ratio="1.6"/>', SHOUT, None),           # sink a ship
    15: ('<emotion value="tired"/>', LOW, None),                                    # Hold the gold
    16: ('<emotion value="tired"/><volume ratio="0.75"/>', LOW, None),              # Julia. Write to my sister
    17: ('<emotion value="excited"/><volume ratio="1.6"/>', SHOUT, None),           # we own this town
    18: ('<emotion value="calm"/><volume ratio="0.6"/>', WHISP, None),              # Not yet
    19: ('<emotion value="scared"/><volume ratio="0.6"/>', NORM, None),             # Corbin He knows
    20: ('<emotion value="neutral"/><volume ratio="0.7"/>', WHISP, None),           # A hundred thousand. Walk away.
    21: ('<emotion value="excited"/><volume ratio="1.6"/>', SHOUT, None),           # Two hundred, boys (за дверью)
    22: (None, SHOUT, ('07_fisk.wav', 'full')),                                    # пари — файл сцены 1
    23: (None, SHOUT, ('07_fisk.wav', 'tail')),                                    # …Anybody? — тот же дубль
    24: ('<emotion value="anxious"/><volume ratio="0.6"/>', NORM, None),            # Sell? …Now, sir?
    25: (GW, WHISP, None),                                                          # Quietly.
    26: ('<emotion value="neutral"/>', NORM, None),                                 # Boutwell
    27: ('<emotion value="calm"/><volume ratio="0.9"/>', LOW, None),                # Then we sell
    28: ('<emotion value="calm"/><volume ratio="0.65"/><speed ratio="1.15"/>', WHISP, None),  # Jim. Grant knows. We sell.
    29: ('<emotion value="confused"/>', NORM, None),                                # …Both of us?
    30: ('<emotion value="panicked"/><volume ratio="1.5"/>', SHOUT, None),          # Speyers 145
    31: ('<emotion value="panicked"/><volume ratio="1.6"/><speed ratio="1.1"/>', SHOUT, None),  # 150 ещё выше
    32: ('<emotion value="angry"/><volume ratio="1.6"/>', SHOUT, None),             # Crowd shoot that man
    33: ('<emotion value="panicked"/><volume ratio="1.7"/><speed ratio="1.1"/>', SHOUT, None),  # Then shoot! визг
    34: ('<emotion value="excited"/><volume ratio="1.6"/>', SHOUT, None),           # Take all of it! Two hundred!
    35: ('<emotion value="tired"/><volume ratio="0.9"/>', LOW, None),               # Grant Sell.
    36: ('<emotion value="panicked"/><volume ratio="1.5"/>', SHOUT, None),          # Treasury's selling!
    37: ('<emotion value="sad"/><volume ratio="0.8"/>', NORM, None),                # run a saw
    38: ('<emotion value="happy"/>', NORM, None),                                   # My orders? Never gave them.
    39: ('<emotion value="panicked"/><volume ratio="1.5"/>', SHOUT, None),          # You stood right beside me
    40: ('<emotion value="neutral"/>', NORM, None),                                 # Garfield
    41: ('<emotion value="excited"/><volume ratio="1.6"/>', SHOUT, None),           # Buy! через дверь
    42: (None, -20.0, ('05_broker_gould.wav', 'full')),                            # …All of it, sir? — дубль хука
    43: (None, WHISP, ('06_gould.wav', 'full')),                                   # Quietly. — дубль хука
}


def takes():
    return V.jload(TAKES_F, {})


# ---------- разбор сценария ----------
def parse():
    src = open(os.path.join(L7, 'script.md'), encoding='utf-8').read().split('\n')
    i0 = next(i for i, s in enumerate(src) if s.startswith('# Биты 2–13')); i1 = next(i for i, s in enumerate(src) if s.startswith('## Обещание'))
    ev, beat, nch, pend = [], None, 0, []
    for s in src[i0:i1]:
        m = re.match(r'^## Бит (\d+)', s)
        if m: beat = int(m.group(1)); continue
        if beat is None: continue
        m = re.match(r'^(\d+)\. (.*)$', s)
        if m:
            n = int(m.group(1)); t = re.sub(r'\s*\((ф\.|—)[^)]*\)\s*$', '', m.group(2)).strip()
            ev.append({'k': 'line', 'n': n, 'beat': beat, 'text': t, 'remarks': pend}); pend = []; continue
        m = re.match(r'^> (.+?) \[(.*?)\]: «(.*)» \(как: (.*)\)$', s)
        if m:
            nch += 1
            ev.append({'k': 'char', 'i': nch, 'beat': beat, 'role': m.group(1), 'mark': m.group(2), 'text': m.group(3), 'how': m.group(4), 'remarks': pend}); pend = []
            continue
        if s.startswith('['): pend.append(s)
    assert nch == 43, nch
    assert [e['n'] for e in ev if e['k'] == 'line'] == list(range(16, 193))
    return ev


def narr_text(e):
    if e['n'] in BREAKS: return BREAKS[e['n']]
    t = e['text'].replace(' ‖ ', f' <break time="{PIPE_BREAK}"/> ').replace('‖', f'<break time="{PIPE_BREAK}"/>')
    if e['n'] == 192: t = t.replace(f'<break time="{PIPE_BREAK}"/>', '<break time="0.5s"/>')
    return t


def speed_of(e):
    return LINE_SPEED.get(e['n'], BEAT_SPEED[e['beat']])


def ref(t):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t)).strip()


def nclip(e, T):
    V.VOICE = WADE
    return os.path.join(V.CACHE, V.hash_of(narr_text(e), speed_of(e), T.get(f"n{e['n']}", '')) + '.mp3')


def ctext(e):
    return CH[e['i']][0] + e['text']


def cvoice(e):
    return CAST[ROLE[e['role']]]


def cclip(e, T):
    V.VOICE = cvoice(e)['id']
    return os.path.join(V.CACHE, V.hash_of(ctext(e), 100, T.get(f"c{e['i']}", '')) + '.mp3')


def plan():
    ev = parse(); T = takes()
    nn = sum(len(narr_text(e)) for e in ev if e['k'] == 'line')
    nc = sum(len(ctext(e)) for e in ev if e['k'] == 'char' and not CH[e['i']][2])
    todo = sum(len(narr_text(e)) for e in ev if e['k'] == 'line' and not os.path.exists(nclip(e, T))) + \
        sum(len(ctext(e)) for e in ev if e['k'] == 'char' and not CH[e['i']][2] and not os.path.exists(cclip(e, T)))
    print({'narr_chars': nn, 'char_chars': nc, 'todo_chars': todo,
           'words': sum(len(re.findall(r"[A-Za-z0-9']+", ref(e['text'].replace('‖', '')))) for e in ev if e['k'] == 'line')})
    for e in ev:
        if e['k'] == 'char': print(e['i'], e['beat'], e['role'], '->', cvoice(e)['name'], '|', e['text'], '|', e['how'], '| reuse' if CH[e['i']][2] else '')


def synth_one(kind, e, T):
    if kind == 'n':
        V.VOICE = WADE; return V.synth(narr_text(e), speed_of(e), T.get(f"n{e['n']}", ''))
    V.VOICE = cvoice(e)['id']; return V.synth(ctext(e), 100, T.get(f"c{e['i']}", ''))


def synth_all(only=None):
    ev = parse(); T = takes(); os.makedirs(V.CACHE, exist_ok=True)
    print('баланс до', V.balance(), flush=True)
    ns = [e for e in ev if e['k'] == 'line' and not os.path.exists(nclip(e, T)) and (only is None or ('n', e['n']) in only)]
    with ThreadPoolExecutor(4) as ex:                        # рассказчик — один голос, можно параллельно
        for e, p in zip(ns, ex.map(lambda e: synth_one('n', e, T), ns)): print('строка', e['n'], 'ok', flush=True)
    for e in ev:                                             # герои — последовательно (голос глобальный в vg_voice)
        if e['k'] == 'char' and not CH[e['i']][2] and not os.path.exists(cclip(e, T)) and (only is None or ('c', e['i']) in only):
            synth_one('c', e, T); print('реплика', e['i'], e['role'], 'ok', flush=True)
    print('баланс после', V.balance(), flush=True)


def check(p, txt):
    ws = V.asr(p, PROMPT); hyp = ' '.join(w for w, _, _ in ws); x = V.dec(p); a, b, ch, ct = V.trim_bounds(x)
    return {'asr': hyp, 'words': ws, 'diff': V.diff_of(ref(txt), hyp), 'cut_head': bool(ch), 'cut_tail': bool(ct),
            'raw_clip': int((np.abs(x) >= 0.999).sum())}


def verify(ev=None):
    ev = ev or parse(); T = takes(); VF = os.path.join(OUT, 'verify.json'); R = V.jload(VF, {})
    for e in ev:
        if e['k'] == 'line': key, p, txt = f"n{e['n']}", nclip(e, T), narr_text(e)
        elif not CH[e['i']][2]: key, p, txt = f"c{e['i']}", cclip(e, T), e['text']
        else: continue
        h = os.path.basename(p)
        if R.get(key, {}).get('clip') == h: continue
        r = check(p, txt); r['clip'] = h; R[key] = r
        bad = r['diff'] or r['cut_tail'] or r['raw_clip']
        print(key, 'OK' if not bad else ('BAD', r['diff'], r['cut_tail'], r['raw_clip']), '|', r['asr'][:90], flush=True)
    V.jsave(VF, R)
    return R


def bad(r):
    return bool(r['diff'] or r['cut_tail'] or r['raw_clip'])


def retake():
    ev = parse(); R = verify(ev); T = takes(); hist = V.jload(os.path.join(OUT, 'takes_log.json'), {})
    for rnd in (2, 3, 4):                                    # дубль 1 = исходный, ещё до 3 передублей
        badk = [k for k, r in R.items() if bad(r)]
        if not badk: break
        print('передубль', rnd, badk, flush=True)
        for k in badk:
            hist.setdefault(k, {})[T.get(k, '') or '1'] = R[k]['diff'] + (['CUT_TAIL'] if R[k]['cut_tail'] else [])
            T[k] = str(rnd)
        V.jsave(TAKES_F, T)
        only = {(k[0], int(k[1:])) for k in badk}
        synth_all(only); R = verify(ev)
    # если последний дубль хуже какого-то прежнего — вернуть лучший
    for k, h in hist.items():
        if bad(R[k]):
            best = min(h.items(), key=lambda kv: len(kv[1]))
            if len(best[1]) < len(R[k]['diff']): T[k] = '' if best[0] == '1' else best[0]
    V.jsave(TAKES_F, T); V.jsave(os.path.join(OUT, 'takes_log.json'), hist); verify(ev)


# ---------- сборка ----------
def wav_write(p, y, bits=16):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', f'pcm_s{bits}le', p],
                   input=np.asarray(y, np.float32).tobytes(), check=True)


def lufs_of(y):
    tmp = os.path.join(OUT, '_m.wav'); pad = np.concatenate([y, np.zeros(int(0.5 * SR), np.float32)]) if len(y) < 0.5 * SR else y
    wav_write(tmp, pad, 24); I, P = V.loud(tmp); os.remove(tmp); return I


def fade(y, ms=12):
    f = int(ms / 1000 * SR); y = y.astype(np.float32).copy(); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y


def tail_after_pause(y):
    db = V.frames_db(y); db -= db.max(); q = db < -40; last = None; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) * 0.01 >= 0.3 and j < len(q): last = j
            i = j
        else: i += 1
    return y[int(max(0, last * 0.01 - 0.04) * SR):]


def char_audio(e, T, R):
    """-> (y на целевом уровне, инфо)"""
    tags, lvl, reuse = CH[e['i']]
    if reuse:
        y = V.dec(os.path.join(S1C, reuse[0]))
        if reuse[1] == 'tail': y = tail_after_pause(y)
        a, b, _, _ = V.trim_bounds(y); y = fade(y[a:b], 8)
        ws = V.asr_cached(y) if hasattr(V, 'asr_cached') else None
        return y, {'take': 'scene1', 'reuse': f'scene1/voice/chars/{reuse[0]}' + (' (хвост после паузы: «Anybody?»)' if reuse[1] == 'tail' else ''), 'lufs': round(lufs_of(y), 1)}
    x = V.dec(cclip(e, T)); a, b, _, _ = V.trim_bounds(x); y = x[a:b]
    I = lufs_of(y); g = lvl - I; y = y * 10 ** (g / 20); pk = float(np.abs(y).max())
    if pk > 0.89: y = y * 0.89 / pk
    return fade(y, 8), {'take': T.get(f"c{e['i']}", '') or '1', 'lufs': round(lufs_of(y), 1), 'asr': R.get(f"c{e['i']}", {}).get('asr'),
                        'asr_diff': R.get(f"c{e['i']}", {}).get('diff', [])}


def remark_pause(rems):
    """Ремарки перед строкой -> (тишина перед, окно-без-слов или None)"""
    g, win = None, None
    for r in rems:
        if r.startswith('[ТИТР'): g = max(g or 0, 2.0)
        elif 'WHAT IF' in r: g = max(g or 0, 1.4)
        elif 'ПЕРЕДЫШКА' in r: g = max(g or 0, 2.0)
        elif '3–4 с без слов' in r: win = ('gould_reads', 3.5, 'Гулд читает, 3–4 с без слов и музыки (газовый рожок)')
        elif '5 с тишины' in r: win = ('wind', 5.0, '5 с тишины, только ветер')
        elif 'МОРЗЕ: S-E-L-L' in r: win = ('morse_sell', 2.8, 'Морзе S-E-L-L ~2,0 с + 0,8 с полной тишины')
        elif r.startswith('[ЛОК') or r.startswith('[ПЛАШКА') or r.startswith('[Часы') or r.startswith('[GOLD ROOM') or r.startswith('[ПОВТОР') \
                or r.startswith('[ХУК') or r.startswith('[ГРАНТ') or r.startswith('[Счётчики'): g = max(g or 0, 1.1)
    return g, win


def assemble():
    for sub in ('lines', 'chars'): os.makedirs(os.path.join(D, sub), exist_ok=True)
    ev = parse(); R = verify(ev); T = takes()
    # клипы рассказчика
    NL = {}
    for e in ev:
        if e['k'] != 'line': continue
        x = V.dec(nclip(e, T)); a, b, _, _ = V.trim_bounds(x); NL[e['n']] = (x[a:b], a / SR)
    med = float(np.median([V.active_rms_db(y) for y, _ in NL.values()]))
    proc = {}
    for e in ev:
        if e['k'] != 'line': continue
        y, off = NL[e['n']]; gdb = float(np.clip(med - V.active_rms_db(y), -4, 4))
        y, cuts = V.cap_silence(y, CAP_PIPE if '‖' in e['text'] or e['n'] in BREAKS else CAP); fit = FIT.get(e['n'], 1.0); y = fade(V.atempo((y * 10 ** (gdb / 20)).astype(np.float32), fit))
        proc[e['n']] = (y, off, cuts, gdb, fit)
    # базовый зазор по зоне, чтобы темп попал в цель
    zone = lambda e: ('rest' if e['n'] in (135, 136, 137) else 'final' if e['n'] >= 190 else e['beat'])
    tgt = lambda z: 125 if z == 'rest' else 135 if z == 'final' else BEAT_WPM.get(z, 150)
    wc = lambda e: len(re.findall(r"[A-Za-z0-9']+", ref(e['text'].replace('‖', ''))))
    base = {}
    for z in sorted({zone(e) for e in ev if e['k'] == 'line'}, key=str):
        ls = [e for e in ev if e['k'] == 'line' and zone(e) == z]; W = sum(wc(e) for e in ls); S = sum(len(proc[e['n']][0]) / SR for e in ls)
        need = W / tgt(z) * 60 - S; base[z] = float(np.clip(need / max(1, len(ls) - 1), 0.35, 1.6))
    # раскладка по битам
    beats = sorted({e['beat'] for e in ev}); LJ, WJ, BT, chars_meta = [], [], {}, []
    film_n, film_c, t0film = [], [], 0.0
    ce = [e for e in ev if e['k'] == 'char']
    for bt in beats:
        be = [e for e in ev if e['beat'] == bt]; nar, chs, t = [], [], 0.0; first = True; wins = []
        def put(track, y, at):
            n = int(round(at * SR))
            while sum(len(s) for s in track) < n: track.append(np.zeros(n - sum(len(s) for s in track), np.float32))
            track.append(y)
        k = 0; grant2 = False
        while k < len(be):
            e = be[k]; g, win = remark_pause(e['remarks'])
            if any('6 с почти тишины' in r for r in e['remarks']): grant2 = True
            if win:
                t += 0.4 if win[0] != 'morse_sell' else 0.0
                wins.append({'window': win[0], 'beat': bt, 'purpose': win[2], 'start': round(t, 3), 'end': round(t + win[1], 3), 'dur': win[1]}); t += win[1]
            if e['k'] == 'line':
                y, off, cuts, gdb, fit = proc[e['n']]
                prev_char = k > 0 and be[k - 1]['k'] == 'char'
                gap = 0.3 if first else (g if g is not None else (0.15 if prev_char or win else base[zone(e)]))
                if first and g: gap = g
                t += gap; st = t; put(nar, y, st); en = st + len(y) / SR; t = en; first = False
                rt = ref(narr_text(e)); rw = [w for w in rt.split() if re.search(r'[A-Za-z0-9]', w)]
                ws = [(w, st + V.shift(max(0, s - off), cuts) / fit, st + V.shift(max(0, s2 - off), cuts) / fit) for w, s, s2 in R[f"n{e['n']}"]['words']]
                TT = V.align(rw, ws, st, en)
                words = [{'w': re.sub(r"^[^\w']+|[^\w']+$", '', w), 's': round(s, 3), 'e': round(q, 3)} for w, (s, q) in zip(rw, TT)]
                LJ.append({'line': e['n'], 'beat': bt, 'speaker': 'NARRATOR', 'voice': 'Wade 2.0', 'text': rt, 'start': round(st, 3), 'end': round(en, 3),
                           'film_start': round(t0film + st, 3), 'film_end': round(t0film + en, 3), 'gap_before': round(gap, 3), 'speed': speed_of(e), 'fit': fit,
                           'take': T.get(f"n{e['n']}", '') or '1', 'gain_db': round(gdb, 1), 'words': words})
                lp = os.path.join(D, 'lines', f"{e['n']:03d}.wav"); wav_write(lp, y * 0.9 / max(1e-6, float(np.abs(y).max())))
                k += 1
            else:
                # подряд идущие реплики — общий блок окон
                grp = []
                while k < len(be) and be[k]['k'] == 'char': grp.append(be[k]); k += 1
                if first: t += 0.3; first = False
                if grant2:
                    y, info = char_audio(grp[0], T, R); d = len(y) / SR; W6 = 6.0
                    ws0 = t; at = t + 2.0; put(chs, y, at)
                    wins.append({'window': 'grant2', 'beat': bt, 'purpose': '6 с почти тишины; внутри реплика Гранта', 'start': round(ws0, 3), 'end': round(ws0 + W6, 3), 'dur': W6})
                    chars_meta.append(cmeta(grp[0], info, at, at + d, ws0, ws0 + W6, bt, t0film)); t = ws0 + W6; grant2 = False; grp = grp[1:]
                for c in grp:
                    y, info = char_audio(c, T, R); d = len(y) / SR
                    wsta = t; at = t + 0.25; put(chs, y, at); t = at + d + 0.25
                    chars_meta.append(cmeta(c, info, at, at + d, wsta, t, bt, t0film))
                    wins.append({'window': f"char_{c['i']:03d}", 'beat': bt, 'purpose': f"{c['role']}: {c['text']}", 'start': round(wsta, 3), 'end': round(t, 3), 'dur': round(t - wsta, 3)})
        tail = 2.5 if bt == 13 else 0.6
        if bt == 13: wins.append({'window': 'morse_gold', 'beat': 13, 'purpose': 'Морзе G-O-L-D, стоп', 'start': round(t + 0.4, 3), 'end': round(t + tail, 3), 'dur': round(tail - 0.4, 3)})
        t += tail; N = int(round(t * SR))
        yn = np.concatenate(nar) if nar else np.zeros(0, np.float32); yn = np.pad(yn, (0, max(0, N - len(yn))))[:N]
        yc = np.concatenate(chs) if chs else np.zeros(0, np.float32); yc = np.pad(yc, (0, max(0, N - len(yc))))[:N]
        for w in wins: w['film_start'] = round(t0film + w['start'], 3); w['film_end'] = round(t0film + w['end'], 3)
        BT[bt] = {'dur': round(t, 3), 'film_start': round(t0film, 3), 'windows': wins}
        film_n.append(yn); film_c.append(yc); t0film += t
    # громкость: общий гейн рассказчика к −16 LUFS по всему фильму, лимитер −1,5 dBFS
    yN = np.concatenate(film_n); I = lufs_of(yN); g = 10 ** ((-15.4 - I) / 20); yN = yN * g
    tmp = os.path.join(OUT, '_lim_in.wav'); tmo = os.path.join(OUT, '_lim_out.wav'); wav_write(tmp, yN, 24)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'alimiter=limit={10 ** (-1.5 / 20):.4f}:attack=3:release=60:level=disabled',
                    '-ar', str(SR), '-ac', '1', '-f', 'f32le', tmo], check=True)
    yL = np.fromfile(tmo, np.float32)[:len(yN)]; over = int((np.abs(yN) > 10 ** (-1.5 / 20)).sum()); yN = np.pad(yL, (0, len(yN) - len(yL)))
    os.remove(tmp); os.remove(tmo)
    yC = np.concatenate(film_c);
    pos = 0; LU = {}
    for bt, yn, yc in zip(beats, film_n, film_c):
        n = len(yn); wav_write(os.path.join(D, f'beat{bt:02d}.wav'), yN[pos:pos + n]); wav_write(os.path.join(D, f'beat{bt:02d}_chars.wav'), yC[pos:pos + n])
        pos += n
    fw = os.path.join(D, 'film_voice_2_13.wav'); wav_write(fw, yN); wav_write(os.path.join(D, 'film_voice_2_13_chars.wav'), yC)
    wav_write(os.path.join(OUT, 'film_voice_2_13_preview_mix.wav'), np.clip(yN + yC, -0.99, 0.99))
    for c in chars_meta:
        y = yC[int(round(c['film_start'] * SR)):int(round(c['film_end'] * SR))]; wav_write(os.path.join(D, 'chars', c['file']), y)
    # json
    total = len(yN) / SR
    LJout = {'_note': 'биты 2–13; время start/end — внутри beatNN.wav, film_* — в film_voice_2_13.wav (начинается с бита 2). Окна — тишина рассказчика под реплики героев и ремарки; реплики — в beatNN_chars.wav.',
             'beats': BT, 'lines': [{k2: v for k2, v in L.items() if k2 != 'words'} for L in LJ], 'chars': chars_meta}
    V.jsave(os.path.join(D, 'lines.json'), LJout)
    WJ = [{'w': w['w'], 's': round(L['film_start'] + w['s'] - L['start'], 3), 'e': round(L['film_start'] + w['e'] - L['start'], 3), 'sp': 'NARRATOR',
           'line': L['line'], 'beat': L['beat']} for L in LJ for w in L['words']]
    json.dump({'lines': 'lines.json', 'audio': 'film_voice_2_13.wav', 'total': round(total, 3), 'time': 'film (от начала бита 2)', 'words': WJ},
              open(os.path.join(D, 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    # статистика
    def span(ls):
        s, e2 = ls[0]['start'], ls[-1]['end']; w = sum(len(L['words']) for L in ls)
        wdur = sum(w2['dur'] for w2 in BT[ls[0]['beat']]['windows'] if s <= w2['start'] < e2) if len({L['beat'] for L in ls}) == 1 else 0
        return {'from': round(s, 2), 'to': round(e2, 2), 'dur': round(e2 - s, 2), 'words': w, 'wpm': round(w / (e2 - s) * 60, 1),
                'windows_s': round(wdur, 2), 'wpm_no_windows': round(w / (e2 - s - wdur) * 60, 1)}
    st = {'total_s': round(total, 2), 'beats': {}, 'zones': {}}
    for bt in beats:
        ls = [L for L in LJ if L['beat'] == bt]; st['beats'][bt] = {'file_dur': BT[bt]['dur'], **span(ls)}
    for name, a, b in (('rest_135-137', 135, 137), ('count_142', 142, 142), ('count_144', 144, 144), ('final_190-192', 190, 192), ('line_151', 151, 151)):
        st['zones'][name] = span([L for L in LJ if a <= L['line'] <= b])
    allw = sum(len(L['words']) for L in LJ); speech = sum(L['end'] - L['start'] for L in LJ)
    winsum = sum(w['dur'] for b in BT.values() for w in b['windows'])
    st['all'] = {'words': allw, 'wpm_file': round(allw / total * 60, 1), 'wpm_no_windows': round(allw / (total - winsum) * 60, 1), 'wpm_inside_lines': round(allw / speech * 60, 1)}
    st['per_line_wpm'] = {L['line']: round(len(L['words']) / (L['end'] - L['start']) * 60, 1) for L in LJ}
    st['base_gap_by_zone'] = {str(z): round(v, 2) for z, v in base.items()}
    st['lufs'], st['peak_dbfs'] = V.loud(fw); st['limited_samples'] = over
    st['chars_lufs'] = {c['file']: c['lufs'] for c in chars_meta}
    st['issues'] = {k: {'diff': r['diff'], 'cut_tail': r['cut_tail'], 'raw_clip': r['raw_clip']} for k, r in R.items() if bad(r)}
    ws = V.asr(fw, PROMPT); hyp = ' '.join(w for w, _, _ in ws)
    st['final_diff'] = V.diff_of(' '.join(L['text'] for L in LJ), hyp); st['final_asr'] = hyp
    V.jsave(os.path.join(D, 'stats.json'), st)
    print(json.dumps({k: st[k] for k in ('total_s', 'beats', 'zones', 'all', 'lufs', 'peak_dbfs', 'limited_samples', 'issues', 'final_diff')}, ensure_ascii=False, indent=1))


def cmeta(c, info, s, e, ws, we, bt, t0):
    hero = ROLE[c['role']]; v = CAST[hero]
    m = {'n': c['i'], 'file': f"{c['i']:03d}_{c['role'].lower().replace(' ', '')}.wav", 'beat': bt, 'role': c['role'], 'cast': hero, 'voice': v['name'], 'voice_id': v['id'],
         'text': c['text'], 'how': c['how'], 'mark': c['mark'], 'tagged': (CH[c['i']][0] or '') + c['text'] if not CH[c['i']][2] else None,
         'start': round(s, 3), 'end': round(e, 3), 'film_start': round(t0 + s, 3), 'film_end': round(t0 + e, 3),
         'window': [round(ws, 3), round(we, 3)], 'film_window': [round(t0 + ws, 3), round(t0 + we, 3)], 'dur': round(e - s, 3)}
    if 'двер' in c['mark']: m['through_door'] = True
    if 'тот же дубль' in c['mark']: m['same_take'] = True
    if 'what-if' in c['mark']: m['what_if'] = True
    m.update(info); return m


if __name__ == '__main__':
    c = sys.argv[1] if len(sys.argv) > 1 else 'plan'
    {'plan': plan, 'synth': synth_all, 'verify': verify, 'retake': retake, 'assemble': assemble}[c]()
