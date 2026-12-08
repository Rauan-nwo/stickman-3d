# -*- coding: utf-8 -*-
"""vg_test.py — проба голоса рассказчика L006 через VoiceGen (REST, синтез Cartesia Sonic).

  python production/L006/voice_test/vg_test.py balance          — остаток пакета
  python production/L006/voice_test/vg_test.py probe            — проба рычагов на короткой фразе -> out_vg/probe.json
  python production/L006/voice_test/vg_test.py build [V1 V2 …]  — синтез вариантов + склейка + loudnorm −16 LUFS
  python production/L006/voice_test/vg_test.py check            — faster-whisper small.en, темп, паузы, F0 -> out_vg/report.json

Всё под системным Python (numpy, faster-whisper), сеть — urllib. Ключ: raw/_secrets/voicegen-api-key.txt, уходит только
на api.qw1voicegencore.pro. Каждый запрос кешируется в out_vg/cache/<hash>.mp3 (+ .json с ответом задачи без ссылок):
повторный запуск символы не тратит. Расход пишется в out_vg/ledger.json.

Вариант = список кусков (seg): каждый кусок — отдельный запрос, края обрезаются по тишине, куски склеиваются с паузой gap.
Теги Cartesia внутри текста (<break time="0.5s"/>, <emotion value="…"/>, <speed ratio="…"/>, [laughter]) сервис пропускает
к модели; слова пробы не меняются — проверяется assert-ом.
"""
import hashlib, json, os, re, subprocess, sys, time, urllib.error, urllib.request, uuid
import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass
OUT = os.path.join(D, 'out_vg'); CACHE = os.path.join(OUT, 'cache'); SR = 44100
B = 'https://api.qw1voicegencore.pro'
KEYFILE = os.path.normpath(os.path.join(D, '..', '..', '..', 'raw', '_secrets', 'voicegen-api-key.txt'))
PLAIN = ("In nineteen ninety-nine, a design student in Pennsylvania reads about a tiny startup that beams money between "
         "Palm Pilots. He sends a résumé. They fly him out, sit him down, and say: okay — draw us a logo. He draws it. "
         "Two days later, Chad Hurley is the first designer at PayPal. He's also sleeping on a friend's floor and "
         "borrowing money for pizza. So what do you think happens to a kid like that when the company sells for one and "
         "a half billion dollars? Hm? Well. Not what you'd expect.")
WORDS = len([w for w in PLAIN.split() if re.search(r'\w', w)])
TAGS = re.compile(r'<[^>]+>|\[[a-z]+\]')


def words_only(s):
    """Слова без тегов и пунктуации — чтобы сверить, что текст пробы не тронут."""
    return re.findall(r"[a-zé']+", TAGS.sub(' ', s).lower().replace('’', "'"))


# ---------- сеть ----------
def _key():
    return open(KEYFILE, encoding='utf-8').read().strip()


def http(method, path, body=None):
    assert path.startswith('/')                                   # ключ — только на домен VoiceGen
    req = urllib.request.Request(B + path, data=json.dumps(body).encode() if body is not None else None, method=method,
                                 headers={'Authorization': 'Bearer ' + _key(), 'Content-Type': 'application/json',
                                          'User-Agent': 'Mozilla/5.0'})
    return json.loads(urllib.request.urlopen(req, timeout=120).read())


def balance():
    p = http('GET', '/api/v1/client/me')['character_package']
    return {'total': p['total'], 'used': p['used'], 'remaining': p['remaining'], 'expires_at': p['expires_at']}


def synth(text, voice, source, speed=100, model='sonic-3.6', extra=None, preset=None, take=''):
    """Один запрос -> путь к mp3 в кеше. extra — доп. поля voice_engine_settings, preset — settings_preset."""
    os.makedirs(CACHE, exist_ok=True)
    body = {'text': text, 'voice_id': voice, 'voice_source': source, 'voice_engine': 'cartesia', 'model_id': model,
            'voice_engine_settings': {'speed': speed, 'volume': 100, **(extra or {})}, 'filename': 'v.mp3'}
    if preset: body['settings_preset'] = preset
    h = hashlib.sha1((json.dumps(body, sort_keys=True, ensure_ascii=False) + '|' + take).encode()).hexdigest()[:16]
    p = os.path.join(CACHE, h + '.mp3')
    if os.path.exists(p): return p
    rid = str(uuid.uuid5(uuid.NAMESPACE_URL, 'l006-vg-' + h))    # тот же запрос -> тот же id (без дубля списания)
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
            meta = {k: v for k, v in tk.items() if 'url' not in k.lower() and not isinstance(v, (list,)) or k == 'voice_engine_settings'}
            meta = {k: v for k, v in meta.items() if 'url' not in k.lower()}
            json.dump({'request': body, 'take': take, 'task': meta}, open(p[:-4] + '.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            lp = os.path.join(OUT, 'ledger.json'); L = json.load(open(lp, encoding='utf-8')) if os.path.exists(lp) else []
            L.append({'hash': h, 'chars': len(text), 'voice': voice, 'at': time.strftime('%Y-%m-%d %H:%M:%S')})
            json.dump(L, open(lp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            return p
        except urllib.error.HTTPError as e:
            msg = e.read()[:400].decode('utf-8', 'replace'); print('  retry', e.code, msg, flush=True)
            if e.code in (400, 401, 403, 404, 422): raise RuntimeError(f'{e.code} {msg}')
            if e.code == 409: rid = str(uuid.uuid4())
            time.sleep(4 * (attempt + 1))
        except Exception as e:
            print('  retry', repr(e), flush=True); time.sleep(4 * (attempt + 1))
    raise RuntimeError('не озвучено: ' + text[:60])


# ---------- звук ----------
def dec(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def trim(x, thr=-45.0, pad=0.03):
    hop = int(0.01 * SR); n = len(x) // hop
    db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
    on = np.where(db > thr)[0]
    a = max(0, on[0] * hop - int(pad * SR)); b = min(len(x), (on[-1] + 1) * hop + int(pad * SR))
    y = x[a:b].copy(); f = int(0.008 * SR)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y


def pauses(x, min_dur=0.25, thr=-40.0):
    """Тишина (ниже thr дБ от пика) дольше min_dur внутри записи: [(t, dur)]."""
    hop = int(0.01 * SR); n = len(x) // hop
    db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9); db -= db.max()
    on = np.where(db > thr)[0]; res = []; i = on[0]
    while i < on[-1]:
        if db[i] < thr:
            j = i
            while j < on[-1] and db[j] < thr: j += 1
            if (j - i) * 0.01 >= min_dur: res.append((round(i * 0.01, 2), round((j - i) * 0.01, 2)))
            i = j
        else: i += 1
    return res


PYIN_PY = r'C:/dev/tools/sound-venv/Scripts/python.exe'       # там librosa; в системном Python её нет


def f0_stats(paths):
    """Высота тона (librosa.pyin, 55–400 Гц) для списка файлов -> {путь: {медиана Гц, sd и размах 5–95 % в полутонах}}."""
    paths = list(paths)
    if not paths or not os.path.exists(PYIN_PY): return {}
    r = subprocess.run([PYIN_PY, os.path.join(D, 'f0_pyin.py'), *paths], capture_output=True, text=True, encoding='utf-8', errors='replace')
    try: return json.loads(r.stdout.strip().splitlines()[-1])
    except Exception: print('f0: нет результата', r.stderr[-300:]); return {}


def rms_db(x):
    return round(float(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)), 1)


def loudnorm(y, dst):
    wav = dst[:-4] + '_tmp.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', wav], input=y.tobytes(), check=True)
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    m = json.loads(e[e.rindex('{'):e.rindex('}') + 1])
    af = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', af, '-ar', str(SR), '-ac', '1', '-b:a', '192k', dst], check=True)
    os.remove(wav)


# ---------- варианты ----------
def load_variants():
    return json.load(open(os.path.join(D, 'vg_variants.json'), encoding='utf-8'))


def build(k, v):
    segs = v['segs']
    assert words_only(' '.join(s['text'] for s in segs)) == words_only(PLAIN), k       # слова пробы не менялись
    parts, t, lines = [], 0.0, []
    for i, s in enumerate(segs, 1):
        mp3 = synth(s['text'], v['id'], v['source'], s.get('speed', v['speed']), v.get('model', 'sonic-3.6'),
                    extra=s.get('extra', v.get('extra')), take=s.get('take', ''))
        x = trim(dec(mp3)); g = s.get('gap', 0.3) if i > 1 else 0.15
        parts += [np.zeros(int(g * SR), np.float32), x]; t += g
        lines.append({'seg': i, 'start': round(t, 3), 'end': round(t + len(x) / SR, 3), 'words': len(words_only(s['text']))})
        t += len(x) / SR
    parts.append(np.zeros(int(0.3 * SR), np.float32))
    loudnorm(np.concatenate(parts), os.path.join(OUT, v['file']))
    json.dump(lines, open(os.path.join(OUT, f'lines_{k}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    dur = lines[-1]['end'] - lines[0]['start']
    print(f"{k} {v['file']}: {dur:.2f} с, {WORDS / dur * 60:.0f} сл/мин", flush=True)


def norm(s):
    s = s.lower().replace('é', 'e').replace('1999', 'nineteen ninety nine').replace('1.5', 'one and a half').replace('$', ' dollars ')
    s = s.replace('hmm', 'hm').replace('ok ', 'okay ').replace('ok,', 'okay,').replace('ok.', 'okay.')
    return re.sub(r"[^a-z' ]+", ' ', s.replace('-', ' ')).split()


def whisper():
    from faster_whisper import WhisperModel
    return WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=8)


def asr(wm, p):
    segs, _ = wm.transcribe(p, language='en', beam_size=5, word_timestamps=True, condition_on_previous_text=False)
    return [w for s in segs for w in s.words]


def check(only=None):
    import difflib
    wm = whisper(); rp = os.path.join(OUT, 'report.json')
    rep = json.load(open(rp, encoding='utf-8')) if os.path.exists(rp) else {}
    for k, v in load_variants().items():
        p = os.path.join(OUT, v['file'])
        if not os.path.exists(p) or (only and k not in only): continue
        ws = asr(wm, p); hyp = ' '.join(w.word.strip() for w in ws); ref, h = norm(PLAIN), norm(hyp)
        diff = [f"{tag}: {' '.join(ref[a:b])!r} -> {' '.join(h[c:d])!r}"
                for tag, a, b, c, d in difflib.SequenceMatcher(None, ref, h, autojunk=False).get_opcodes() if tag != 'equal']
        x = dec(p); lines = json.load(open(os.path.join(OUT, f'lines_{k}.json'), encoding='utf-8'))
        dur = lines[-1]['end'] - lines[0]['start']; ps = pauses(x)
        # пауза перед «Well.» — по тишине у начала последнего куска (он начинается с «Well.»), а не по границам whisper
        near = [d for t, d in pauses(x, 0.1) if abs(t + d - lines[-1]['start']) < 0.2]
        gap_well = max(near) if near else 0.0
        e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True,
                           text=True, encoding='utf-8', errors='replace').stderr
        speech = dur - sum(d for _, d in pauses(x, 0.15))
        rep[k] = {'file': v['file'], 'voice': v['voice'], 'id': v['id'], 'source': v['source'], 'model': v.get('model', 'sonic-3.6'),
                  'speed': v['speed'], 'chars': sum(len(s['text']) for s in v['segs']), 'words': WORDS,
                  'file_dur': round(len(x) / SR, 2), 'dur': round(dur, 2), 'wpm': round(WORDS / dur * 60),
                  'wpm_speech_only': round(WORDS / speech * 60), 'pauses_ge_0.25': ps, 'pause_total': round(sum(d for _, d in ps), 2),
                  'pause_before_well': gap_well, **(f0_stats([p]).get(p) or {}),
                  'lufs': float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), 'peak_dbfs': float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1]),
                  'asr': hyp, 'diff': diff}
        print(k, json.dumps({a: b for a, b in rep[k].items() if a != 'id'}, ensure_ascii=False), flush=True)
    json.dump(rep, open(rp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


# ---------- проба рычагов ----------
PROBE = "So what do you think happens to a kid like that? Hm? Well. Not what you'd expect."


def probe(voice, source, cases, name, text=PROBE):
    wm = whisper(); res = {}; files = {}
    for label, c in cases.items():
        try:
            mp3 = synth(c.get('text', text), voice, source, c.get('speed', 100), c.get('model', 'sonic-3.6'),
                        extra=c.get('extra'), preset=c.get('preset'), take=c.get('take', ''))
        except Exception as e:
            res[label] = {'error': str(e)[:300]}; print(label, res[label], flush=True); continue
        x = trim(dec(mp3)); ws = asr(wm, mp3); meta = json.load(open(mp3[:-4] + '.json', encoding='utf-8'))['task']
        vs = dict(meta.get('voice_engine_settings') or {}); vs.pop('cartesia_merged_mp3_path', None)
        files[mp3] = label
        res[label] = {'dur': round(len(x) / SR, 2), 'pauses': pauses(x, 0.2), 'rms_db': rms_db(x),
                      'asr': ' '.join(w.word.strip() for w in ws), 'settings_back': vs,
                      'chars_sent': len(c.get('text', text)), 'chars_billed': meta.get('result_chars_count')}
    for p, st in f0_stats(files).items(): res[files[p]].update(st or {})
    for label, r in res.items(): print(label, json.dumps(r, ensure_ascii=False), flush=True)
    pp = os.path.join(OUT, 'probe.json'); allp = json.load(open(pp, encoding='utf-8')) if os.path.exists(pp) else {}
    allp[name] = res; json.dump(allp, open(pp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); a = sys.argv[1:]
    if not a or a[0] == 'balance': print(balance())
    elif a[0] == 'probe':
        P = json.load(open(os.path.join(D, 'vg_probe.json'), encoding='utf-8'))
        for name in (a[1:] or list(P)): probe(P[name]['id'], P[name]['source'], P[name]['cases'], name, P[name].get('text', PROBE))
    elif a[0] == 'build':
        V = load_variants()
        for k in (a[1:] or list(V)): build(k, V[k])
    elif a[0] == 'check': check(a[1:])
