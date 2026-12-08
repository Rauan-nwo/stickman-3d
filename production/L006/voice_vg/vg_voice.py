# -*- coding: utf-8 -*-
"""vg_voice.py — английская озвучка L006 через VoiceGen (Cartesia Sonic 3.6, голос Wade 2.0), построчно, с кэшем.

  python production/L006/voice_vg/vg_voice.py balance
  python production/L006/voice_vg/vg_voice.py probe "<текст>" ["<текст>" …] [--speed 92]  — проба написаний (whisper + длительность)
  python production/L006/voice_vg/vg_voice.py synth [n n-m …]     — синтез строк narration.txt (что есть в кэше — не трогает)
  python production/L006/voice_vg/vg_voice.py verify [n …]        — faster-whisper small.en по каждой строке -> out/vg_verify.json
  python production/L006/voice_vg/vg_voice.py retake [n …]        — передубль строк с расхождениями (до 3 дублей, берётся лучший)
  python production/L006/voice_vg/vg_voice.py assemble            — сборка: out/voice_vg_en.wav/.mp3, out/lines_vg.json, out/words.json
  python production/L006/voice_vg/vg_voice.py stats               — темп по битам, F0, стыки, громкость -> out/vg_stats.json

Кэш: out/vg_cache/<hash>.mp3, hash = тело запроса (текст, голос, speed, модель) + номер дубля. Правка одной строки
пересинтезирует только её. Дубль строки — voice_vg/takes.json {ключ строки: номер дубля}. Расход — out/vg_ledger.json.
Ключ API читается из raw/_secrets/voicegen-api-key.txt и уходит только на api.qw1voicegencore.pro.
"""
import difflib, hashlib, json, os, re, subprocess, sys, threading, time, urllib.error, urllib.request, uuid
from concurrent.futures import ThreadPoolExecutor
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import make_narration as MN
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass

OUT = os.path.normpath(os.path.join(D, '..', 'out')); CACHE = os.path.join(OUT, 'vg_cache'); SR = 44100
B = 'https://api.qw1voicegencore.pro'
KEYFILE = os.path.normpath(os.path.join(D, '..', '..', '..', 'raw', '_secrets', 'voicegen-api-key.txt'))
VOICE, SOURCE, MODEL = 'fbf7d2ec-ebea-49f2-8889-a482b9b0a7ed', 'cartesia', 'sonic-3.6'      # Wade 2.0
TAKES = os.path.join(D, 'takes.json'); VERIFY = os.path.join(OUT, 'vg_verify.json'); LEDGER = os.path.join(OUT, 'vg_ledger.json')
LOCK = threading.Lock()
PYIN_PY = r'C:/dev/tools/sound-venv/Scripts/python.exe'
F0_PY = os.path.normpath(os.path.join(D, '..', 'voice_test', 'f0_pyin.py'))


def jload(p, default):
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else default


def jsave(p, o):
    json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


# ---------- сеть ----------
def _key():
    return open(KEYFILE, encoding='utf-8').read().strip()


def http(method, path, body=None):
    assert path.startswith('/')
    req = urllib.request.Request(B + path, data=json.dumps(body).encode() if body is not None else None, method=method,
                                 headers={'Authorization': 'Bearer ' + _key(), 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0'})
    return json.loads(urllib.request.urlopen(req, timeout=120).read())


def balance():
    p = http('GET', '/api/v1/client/me')['character_package']
    return {'total': p['total'], 'used': p['used'], 'remaining': p['remaining'], 'expires_at': p['expires_at']}


def body_of(text, speed):
    return {'text': text, 'voice_id': VOICE, 'voice_source': SOURCE, 'voice_engine': 'cartesia', 'model_id': MODEL,
            'voice_engine_settings': {'speed': speed, 'volume': 100}, 'filename': 'v.mp3'}


def hash_of(text, speed, take=''):
    return hashlib.sha1((json.dumps(body_of(text, speed), sort_keys=True, ensure_ascii=False) + '|' + str(take or '')).encode()).hexdigest()[:16]


def synth(text, speed, take=''):
    os.makedirs(CACHE, exist_ok=True)
    body = body_of(text, speed); h = hash_of(text, speed, take); p = os.path.join(CACHE, h + '.mp3')
    if os.path.exists(p): return p
    rid = str(uuid.uuid5(uuid.NAMESPACE_URL, 'l006-vgfull-' + h))
    for attempt in range(4):
        try:
            tk = http('POST', '/api/v1/client/tasks', {**body, 'client_task_id': rid})['task']
            t0 = time.time()
            while tk['status'] in ('queued', 'running'):
                if time.time() - t0 > 600: raise RuntimeError('timeout')
                time.sleep(1.5); tk = http('GET', '/api/v1/client/tasks/' + tk['task_id'])['task']
            if tk['status'] != 'done': raise RuntimeError(tk.get('error_message') or tk['status'])
            u = tk.get('public_download_url')                     # S3: без Authorization, иначе 400
            if u:
                a = urllib.request.urlopen(urllib.request.Request(u if u.startswith('http') else B + u), timeout=120).read()
            else:
                d = tk['download_url']; assert not d.startswith('http') or d.startswith(B)
                a = urllib.request.urlopen(urllib.request.Request(d if d.startswith('http') else B + d,
                                           headers={'Authorization': 'Bearer ' + _key(), 'User-Agent': 'Mozilla/5.0'}), timeout=120).read()
            open(p, 'wb').write(a)
            with LOCK:
                L = jload(LEDGER, []); L.append({'hash': h, 'chars': len(text), 'billed': tk.get('result_chars_count'), 'take': str(take or ''),
                                                 'text': text[:60], 'at': time.strftime('%Y-%m-%d %H:%M:%S')}); jsave(LEDGER, L)
            return p
        except urllib.error.HTTPError as e:
            msg = e.read()[:300].decode('utf-8', 'replace'); print('  retry', e.code, msg, flush=True)
            if e.code in (400, 401, 403, 404, 422): raise RuntimeError(f'{e.code} {msg}')
            if e.code == 409: rid = str(uuid.uuid4())
            time.sleep(4 * (attempt + 1))
        except Exception as e:
            print('  retry', repr(e)[:200], flush=True); time.sleep(4 * (attempt + 1))
    raise RuntimeError('не озвучено: ' + text[:60])


# ---------- строки и дубли ----------
def lkey(l):
    return hashlib.sha1(f"{l['text']}|{l['speed']}".encode()).hexdigest()[:12]


def take_of(l, takes=None):
    takes = jload(TAKES, {}) if takes is None else takes
    return l['take'] or takes.get(lkey(l), '')


def clip_of(l, takes=None):
    return os.path.join(CACHE, hash_of(l['text'], l['speed'], take_of(l, takes)) + '.mp3')


def pick(L, args):
    if not args: return L
    S = set()
    for a in args:
        if '-' in a: x, y = a.split('-'); S |= set(range(int(x), int(y) + 1))
        else: S.add(int(a))
    return [l for l in L if l['n'] in S]


def synth_lines(ls, takes=None):
    takes = jload(TAKES, {}) if takes is None else takes
    todo = [l for l in ls if not os.path.exists(clip_of(l, takes))]
    print('к синтезу', len(todo), 'строк,', sum(len(l['text']) for l in todo), 'символов', flush=True)
    def one(l):
        try: synth(l['text'], l['speed'], take_of(l, takes)); return None
        except Exception as e: return (l['n'], str(e)[:200])
    with ThreadPoolExecutor(4) as ex: errs = [r for r in ex.map(one, todo) if r]
    for e in errs: print('ОШИБКА', e)
    return errs


# ---------- звук ----------
def dec(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def frames_db(x, hop_s=0.01):
    hop = int(hop_s * SR); n = len(x) // hop
    return 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)


def trim_bounds(x, thr=-42.0, pad_a=0.03, pad_b=0.07):
    """Границы речи: порог от пика клипа. Возвращает (a, b) в отсчётах и флаги обрыва в начале/конце сырого клипа."""
    db = frames_db(x); db -= db.max(); hop = int(0.01 * SR)
    on = np.where(db > thr)[0]
    a = max(0, on[0] * hop - int(pad_a * SR)); b = min(len(x), (on[-1] + 1) * hop + int(pad_b * SR))
    cut_tail = bool(on[-1] >= len(db) - 2 and db[-1] > -25)      # речь упирается в конец файла громко
    cut_head = bool(on[0] == 0 and db[0] > -20)
    return a, b, cut_head, cut_tail


def active_rms_db(x):
    db = frames_db(x); loud = db[db > db.max() - 30]
    return float(10 * np.log10(np.mean(10 ** (loud / 10))))


def atempo(x, r):
    if abs(r - 1) < 0.004: return x
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={r:.4f}',
                          '-f', 'f32le', '-'], input=x.tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


# ---------- whisper ----------
NUMW = set('''zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen
twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion point half dollars dollar bucks percent and a
first second third ninth twenty-third'''.split())
EQUIV = {'ok': 'okay', 'hmm': 'hm', 'resume': 'résumé', 'advisor': 'adviser', 'tgi': 'tgi', 'mr': 'mr', 'ma\'am': 'maam', 'mam': 'maam',
         'utube': 'u tube', 'youtubes': "youtube's", 'nah': 'nah', 'na': 'nah', 'ceo': 'ceo', 'am': 'am', 'ikea': 'ikea'}


def norm(s):
    s = MN.CTAGS.sub(' ', s).lower().replace('’', "'").replace('$', ' dollars ').replace('%', ' percent ')
    s = s.replace('a.m.', 'am').replace('a .m.', 'am').replace('t.g.i.', 'tgi').replace('mr. beast', 'mrbeast').replace('mr beast', 'mrbeast').replace('pay pal', 'paypal')
    s = s.replace('my space', 'myspace').replace('power point', 'powerpoint').replace('light bulb', 'lightbulb').replace('you tube', 'youtube')
    s = s.replace('u-tube', 'u tube').replace('e-mail', 'email').replace('cell phones', 'cellphones').replace('halftime', 'half time')
    s = s.replace('soul mate', 'soulmate').replace('crossbar', 'cross bar').replace('craig\'s list', 'craigslist').replace('x.com', 'x dot com')
    s = s.replace('.com', ' dot com').replace('tgif', 'tgi').replace("tgi friday's", "tgi friday's").replace('nice watch', 'nicewatch').replace('nice-watch', 'nicewatch')
    w = re.findall(r"[a-z0-9é']+", s.replace('-', ' ').replace(',', ''))
    w = [EQUIV.get(x, x).replace('é', 'e') for x in w]
    return ' '.join(w).split()


def numlike(w):
    return w in NUMW or bool(re.search(r'\d', w))


def collapse(ws):
    """Числа (цифрами или словами) -> один знак '#': whisper пишет «$1.65 billion», в тексте «one point six five billion dollars»."""
    res = []
    for w in ws:
        if numlike(w) and w not in ('a', 'and', 'second', 'first', 'one'):
            if not res or res[-1] != '#': res.append('#')
        elif w in ('a', 'and', 'one') and res and res[-1] == '#': continue
        else: res.append(w)
    return res


_WM = None
def whisper():
    global _WM
    if _WM is None:
        from faster_whisper import WhisperModel
        _WM = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=8)
    return _WM


def asr(p, prompt=None):
    segs, _ = whisper().transcribe(p, language='en', beam_size=5, word_timestamps=True, condition_on_previous_text=False,
                                   initial_prompt=prompt)
    return [(w.word.strip(), round(w.start, 3), round(w.end, 3)) for s in segs for w in s.words]


PROMPT = "Jawed Karim, Chad Hurley, Steve Chen, PayPal, Sequoia, Denny's, MySpace, Palm Pilots, résumé, Igor, YouTube, MrBeast, Ikea, Craigslist."


def ref_text(l):
    t = MN.CTAGS.sub(' ', l['text'])
    for a, b in MN.RESPELL.items(): t = re.sub(r'(?<![A-Za-zé\'])' + re.escape(a) + r'(?![A-Za-zé])', b, t)
    return re.sub(r'\s+', ' ', t).strip()


def diff_of(ref, hyp):
    r, h = collapse(norm(ref)), collapse(norm(hyp)); out = []
    for tag, a, b, c, d in difflib.SequenceMatcher(None, r, h, autojunk=False).get_opcodes():
        if tag == 'equal': continue
        x, y = ' '.join(r[a:b]), ' '.join(h[c:d])
        if x == 'hm' and not y: continue                         # whisper часто не пишет «Hm?»
        sq = lambda z: z.replace(' ', '').replace("'", '')
        if sq(x) == sq(y): continue
        if (x, y) in (('one', ''), ('one', '#'), ('in #', 'into'), ('a', ''), ('u tube', 'youtube'), ('which cat', 'witchcat')): continue
        out.append(f'{x!r} -> {y!r}')
    return out


def verify_lines(ls, takes=None, force=False):
    takes = jload(TAKES, {}) if takes is None else takes; V = jload(VERIFY, {})
    for l in ls:
        p = clip_of(l, takes); h = os.path.basename(p)[:-4]
        if not os.path.exists(p): print('нет клипа', l['n']); continue
        if h in V and not force: V[h]['diff'] = diff_of(ref_text(l), V[h]['asr']); continue
        ws = asr(p, PROMPT); x = dec(p); a, b, ch, ct = trim_bounds(x)
        hyp = ' '.join(w for w, _, _ in ws)
        V[h] = {'asr': hyp, 'words': ws, 'diff': diff_of(ref_text(l), hyp), 'raw_dur': round(len(x) / SR, 3), 'a': round(a / SR, 3), 'b': round(b / SR, 3),
                'cut_head': ch, 'cut_tail': ct, 'rms': round(active_rms_db(x[a:b]), 1)}
        jsave(VERIFY, V)
    return V


def bad_of(v):
    return len(v['diff']) + (2 if v['cut_tail'] else 0)


def show(ls, V, takes, only_bad=True):
    n = 0
    for l in ls:
        v = V.get(os.path.basename(clip_of(l, takes))[:-4])
        if not v: continue
        if only_bad and not bad_of(v): continue
        n += 1
        print(f"{l['n']:3d} take={take_of(l, takes) or 1} {v['diff']}{' CUT_TAIL' if v['cut_tail'] else ''}{' cut_head' if v['cut_head'] else ''}\n      ref: {ref_text(l)}\n      asr: {v['asr']}", flush=True)
    print('строк с замечаниями:', n, 'из', len(ls))


def retake(ls, max_takes=3):
    takes = jload(TAKES, {}); V = verify_lines(ls, takes)
    hist = jload(os.path.join(OUT, 'vg_takes_log.json'), {})
    for rnd in range(2, max_takes + 1):
        bad = []
        for l in ls:
            if l['take']: continue
            k = lkey(l); tried = hist.setdefault(k, {})
            cur = str(take_of(l, takes) or 1); v = V.get(os.path.basename(clip_of(l, takes))[:-4])
            if v: tried[cur] = bad_of(v)
            if tried and min(tried.values()) == 0: takes[k] = min(tried, key=lambda t: (tried[t], int(t))); takes[k] = '' if takes[k] == '1' else takes[k]; continue
            if len(tried) >= max_takes or str(rnd) in tried: continue
            bad.append(l)
        if not bad: break
        print(f'дубль {rnd}:', [l['n'] for l in bad], flush=True)
        t2 = dict(takes)
        for l in bad: t2[lkey(l)] = str(rnd)
        synth_lines(bad, t2); verify_lines(bad, t2); V = verify_lines(ls, t2)
        for l in bad:
            v = V.get(os.path.basename(clip_of(l, t2))[:-4])
            if v: hist[lkey(l)][str(rnd)] = bad_of(v)
        takes = t2
    for l in ls:                                                  # лучший дубль
        tried = hist.get(lkey(l))
        if tried and not l['take']:
            best = min(tried, key=lambda t: (tried[t], int(t))); takes[lkey(l)] = '' if best == '1' else best
    takes = {k: v for k, v in takes.items() if v}
    jsave(TAKES, takes); jsave(os.path.join(OUT, 'vg_takes_log.json'), hist)
    V = verify_lines(ls, takes); show(ls, V, takes)


def cap_silence(y, cap, thr=-45.0):
    """Тишину внутри клипа длиннее cap укорачивает до cap (вырез из середины, фейды 6 мс). Возвращает (y, [(t_выреза, сколько_с)]).
    <break time> у Cartesia складывается с собственной паузой голоса: метка 0,5 с даёт ~1,0 с тишины."""
    db = frames_db(y); db -= db.max(); hop = int(0.01 * SR); q = db < thr; cuts = []; i = 0; n = len(q)
    while i < n:
        if q[i]:
            j = i
            while j < n and q[j]: j += 1
            d = (j - i) * 0.01
            if i > 0 and j < n and d > cap + 0.03: cuts.append(((i + j) / 2 * 0.01 - (d - cap) / 2, d - cap))
            i = j
        else: i += 1
    if not cuts: return y, []
    out, pos, f = [], 0, int(0.006 * SR)
    for t, d in cuts:
        a, b = int(t * SR), int((t + d) * SR); seg = y[pos:a].copy(); seg[-f:] *= np.linspace(1, 0, f); out.append(seg); pos = b
        y = y.copy(); y[b:b + f] *= np.linspace(0, 1, f)
    out.append(y[pos:])
    return np.concatenate(out), cuts


def shift(t, cuts):
    return t - sum(min(d, max(0.0, t - c)) for c, d in cuts)


# ---------- сборка ----------
def align(ref_words, ws, t0, t1):
    """Слова сценария (ref_words) <- тайминги слов whisper ws[(w,s,e)] на отрезке [t0,t1]; несовпавшие — интерполяция."""
    rn = [(''.join(norm(w)) or '#') for w in ref_words]; hn = [(''.join(norm(w)) or '#') for w, _, _ in ws]
    T = [None] * len(ref_words)
    for tag, a, b, c, d in difflib.SequenceMatcher(None, rn, hn, autojunk=False).get_opcodes():
        if tag == 'equal':
            for i in range(b - a): T[a + i] = (ws[c + i][1], ws[c + i][2])
        elif tag == 'replace' and d > c:
            s, e = ws[c][1], ws[d - 1][2]; n = b - a
            for i in range(n): T[a + i] = (s + (e - s) * i / n, s + (e - s) * (i + 1) / n)
    i = 0
    while i < len(T):
        if T[i] is None:
            j = i
            while j < len(T) and T[j] is None: j += 1
            s = T[i - 1][1] if i else t0; e = T[j][0] if j < len(T) else t1; n = j - i
            for k in range(n): T[i + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
            i = j
        else: i += 1
    return [(min(max(s, t0), t1), min(max(e, t0), t1)) for s, e in T]


def assemble():
    os.makedirs(OUT, exist_ok=True)
    L = MN.load(); takes = jload(TAKES, {}); V = verify_lines(L, takes)
    clips = []
    for l in L:
        p = clip_of(l, takes); v = V[os.path.basename(p)[:-4]]; x = dec(p); a, b, _, _ = trim_bounds(x)
        clips.append((l, v, x[a:b], a / SR))
    med = float(np.median([active_rms_db(y) for l, v, y, _ in clips if len(y) > SR]))
    parts, t, lines, joints = [], 0.0, [], []; ncut = 0; scut = 0.0
    for l, v, y, off in clips:
        g = float(np.clip(med - active_rms_db(y), -4, 4)) if len(y) > 0.5 * SR else 0.0
        y, cuts = cap_silence(y, l['cap']); ncut += len(cuts); scut += sum(d for _, d in cuts)
        y = y * 10 ** (g / 20); y = atempo(y, l['fit'])
        f = int(0.012 * SR); y = y.copy(); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
        parts.append(np.zeros(int(round(l['gap'] * SR)), np.float32)); t += len(parts[-1]) / SR
        st, en = t, t + len(y) / SR; joints.append(st)
        text = ref_text(l); rw = [w for w in text.split() if re.search(r"[A-Za-z0-9]", w)]
        ws = [(w, st + shift(max(0, s - off), cuts) / l['fit'], st + shift(max(0, e - off), cuts) / l['fit']) for w, s, e in v['words']]
        T = align(rw, ws, st, en)
        lines.append({'line': l['n'], 'beat': l['beat'], 'speaker': l['spk'], 'voice': 'Wade 2.0', 'text': text, 'start': round(st, 3), 'end': round(en, 3),
                      'gap': l['gap'], 'speed': l['speed'], 'fit': l['fit'], 'gain_db': round(g, 1),
                      'words': [{'w': re.sub(r"^[^\w']+|[^\w']+$", '', w), 's': round(s, 3), 'e': round(e, 3)} for w, (s, e) in zip(rw, T)]})
        parts.append(y.astype(np.float32)); t = en
    parts.append(np.zeros(int(0.5 * SR), np.float32))
    y = np.concatenate(parts)
    tmp = os.path.join(OUT, 'voice_vg_en_raw.wav'); wav = os.path.join(OUT, 'voice_vg_en.wav'); mp3 = os.path.join(OUT, 'voice_vg_en.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', tmp], input=y.tobytes(), check=True)
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True,
                       encoding='utf-8', errors='replace').stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
    # усиление до −16 LUFS + мягкий лимитер с потолком −1,8 dBFS (длительность не меняется — тайминги слов остаются точными)
    af = f'volume={-16.0 - I + 0.3:.2f}dB,alimiter=limit={10 ** (-1.8 / 20):.4f}:attack=3:release=60:level=disabled'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s16le', wav], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-b:a', '192k', mp3], check=True)
    os.remove(tmp)
    jsave(os.path.join(OUT, 'lines_vg.json'), lines)
    words = {'lines': 'out/lines_vg.json', 'audio': 'out/voice_vg_en.mp3', 'total': round(len(y) / SR, 3),
             'words': [{'w': w['w'], 's': w['s'], 'e': w['e'], 'sp': l['speaker'], 'line': l['line'], 'beat': l['beat']} for l in lines for w in l['words']]}
    json.dump(words, open(os.path.join(OUT, 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'укорочено пауз внутри строк: {ncut}, всего {scut:.1f} с')
    print(f'собрано: {len(y) / SR:.1f} с = {int(len(y) / SR // 60)}:{len(y) / SR % 60:04.1f}, строк {len(lines)}, слов {len(words["words"])}', flush=True)
    return lines


def loud(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True,
                       encoding='utf-8', errors='replace').stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1])


def stats(f0=True):
    lines = jload(os.path.join(OUT, 'lines_vg.json'), []); wav = os.path.join(OUT, 'voice_vg_en.wav'); x = dec(wav)
    total = len(x) / SR; nw = sum(len(l['words']) for l in lines)
    def span(ls, nxt=None):
        a = ls[0]['start']; b = ls[-1]['end']; w = sum(len(l['words']) for l in ls)
        return {'from': round(a, 2), 'to': round(b, 2), 'dur': round(b - a, 2), 'words': w, 'wpm': round(w / (b - a) * 60, 1)}
    res = {'total_s': round(total, 2), 'words': nw, 'wpm_total': round(nw / (lines[-1]['end'] - lines[0]['start']) * 60, 1), 'beats': {}, 'zones': {}}
    for b in sorted({l['beat'] for l in lines}): res['beats'][b] = span([l for l in lines if l['beat'] == b])
    def zone(name, a, b): res['zones'][name] = span([l for l in lines if a <= l['line'] <= b])
    Z = jload(os.path.join(D, 'zones.json'), {})
    for k, (a, b) in Z.items(): zone(k, a, b)
    # стыки: скачок сигнала на границе строки и тишина перед строкой
    db = frames_db(x, 0.005); clicks = []
    for l in lines:
        for t in (l['start'], l['end']):
            i = int(t * SR); seg = x[max(0, i - 64):i + 64]
            if len(seg) > 2 and np.abs(np.diff(seg)).max() > 0.08: clicks.append((l['line'], round(t, 2), round(float(np.abs(np.diff(seg)).max()), 3)))
    res['clicks'] = clicks
    res['lufs'], res['peak_dbfs'] = loud(wav); res['lufs_mp3'], res['peak_mp3'] = loud(os.path.join(OUT, 'voice_vg_en.mp3'))
    if f0 and os.path.exists(PYIN_PY):
        tmpd = os.path.join(OUT, 'vg_f0tmp'); os.makedirs(tmpd, exist_ok=True); files = {}
        for b, s in res['beats'].items():
            p = os.path.join(tmpd, f'beat{b}.wav'); files[p] = b
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s['from']), '-to', str(s['to']), '-i', wav, '-ar', '16000', p], check=True)
        r = subprocess.run([PYIN_PY, F0_PY, *files], capture_output=True, text=True, encoding='utf-8', errors='replace')
        try:
            for p, st in json.loads(r.stdout.strip().splitlines()[-1]).items(): res['beats'][files[p]].update(st or {})
        except Exception: print('f0: нет результата', r.stderr[-300:])
        for p in files: os.remove(p)
        os.rmdir(tmpd)
    jsave(os.path.join(OUT, 'vg_stats.json'), res)
    print(f"всего {total:.1f} с ({int(total // 60)}:{total % 60:04.1f}), слов {nw}, темп {res['wpm_total']}, LUFS {res['lufs']}, пик {res['peak_dbfs']}, щелчки {len(clicks)}")
    for b, s in res['beats'].items(): print(f"  бит {b:2d}: {s['from']:7.1f}–{s['to']:7.1f}  {s['dur']:6.1f} с  {s['words']:4d} сл  {s['wpm']:5.1f} сл/мин  f0 sd {s.get('f0_sd_st')} размах {s.get('f0_range_st')} мед {s.get('f0_median_hz')}")
    for k, s in res['zones'].items(): print(f"  зона {k}: {s['dur']} с, {s['words']} сл, {s['wpm']} сл/мин")
    return res


if __name__ == '__main__':
    a = sys.argv[1:]; cmd = a[0] if a else 'balance'
    if cmd == 'balance': print(balance())
    elif cmd == 'probe':
        sp = int(a[a.index('--speed') + 1]) if '--speed' in a else 92
        for t in [x for x in a[1:] if not x.startswith('--') and not x.isdigit()]:
            p = synth(t, sp); x = dec(p); i, j, _, _ = trim_bounds(x); ws = asr(p)
            print(f'{(j - i) / SR:5.2f} с | {t}\n        asr: ' + ' '.join(f'{w}[{e - s:.2f}]' for w, s, e in ws), '\n        file:', p, flush=True)
    elif cmd == 'synth': synth_lines(pick(MN.load(), a[1:])); print(balance())
    elif cmd == 'verify':
        L = pick(MN.load(), [x for x in a[1:] if not x.startswith('--')]); takes = jload(TAKES, {})
        V = verify_lines(L, takes, force='--force' in a); show(L, V, takes, only_bad='--all' not in a)
    elif cmd == 'retake': retake(pick(MN.load(), a[1:])); print(balance())
    elif cmd == 'assemble': assemble(); stats(f0='--nof0' not in a)
    elif cmd == 'stats': stats()
