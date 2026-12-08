# -*- coding: utf-8 -*-
"""v2_voice.py — L007, переозвучка рассказчика всего фильма (строки 1–192) голосом Wade 2.0 с режиссурой интонаций
по ../voice_audition/marks.md (вариант A пробы). Реплики героев и окна под них не трогаются.

Жёсткое правило: каждая строка встаёт в СТАРОЕ начало (scene1/voice/lines.json, voice/lines.json) и вписывается в старую
длительность строки — atempo 0,88–1,12 и/или паузы между предложениями / на «‖» / на метках. Длины битов — старые.

  python v2_voice.py marks     — marks_full.json + marks_full.md (разметка на весь фильм, без запросов)
  python v2_voice.py plan      — сколько символов уйдёт
  python v2_voice.py synth     — синтез (кэш out/cache)
  python v2_voice.py retake    — whisper по сырым клипам, до 2 передублей
  python v2_voice.py assemble  — подгонка в старые окна, lines/, scene1_voice.wav, beatNN.wav, film_voice_v2.wav, json
VoiceGen -> Cartesia sonic-3.6, клиент production/L006/voice_vg/vg_voice.py (ключ читает он сам).
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
L7 = os.path.normpath(os.path.join(D, '..'))
ROOT = os.path.normpath(os.path.join(L7, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'production', 'L006', 'voice_vg'))
import vg_voice as V

OUT = os.path.join(D, 'out'); V.CACHE = os.path.join(OUT, 'cache'); V.LEDGER = os.path.join(OUT, 'ledger.json')
SR = V.SR
WADE = 'fbf7d2ec-ebea-49f2-8889-a482b9b0a7ed'; V.VOICE = WADE
TAKES_F = os.path.join(D, 'takes.json')
PROMPT = ('Jay Gould, Jim Fisk, New York, 1869, Gold Room, Erie, Vanderbilt, Leupp, Roxbury, Corbin, Butterfield, Boutwell, Horace Porter, '
          'Fall River, Speyers, Andrews, Garfield, Josie Mansfield, Stokes, greenbacks, Union Pacific, Treasury.')
S1 = os.path.join(L7, 'scene1', 'voice'); VO = os.path.join(L7, 'voice')

# ---------- режиссура ----------
# настроение -> (emotion, сдвиг speed к старой строке, gain дБ при сборке, префикс-метка)
MOOD = {
    'N': ('neutral', 0, 0.0, ''),                                  # рассказ
    'T': ('serious', -4, -0.5, ''),                                # тихая угроза
    'M': ('mysterious', -6, -2.0, '<volume ratio="0.8"/>'),       # тайна, понижение
    'R': ('excited', 6, 1.5, ''),                                  # подъём, ускорение
    'D': ('determined', 4, 1.0, ''),                               # напор
    'W': ('contemplative', -6, -1.0, ''),                          # тепло, передышка
    'H': ('sad', -8, -1.5, ''),                                    # тяжесть после краха
    'Q': ('curious', -2, 0.0, ''),                                 # вопрос зрителю
    'P': ('content', 2, 0.5, ''),                                  # личный голос, ирония
}
MOODS = '''
1M 2T 3R 4M 5M 6T 7H 8T 9W 10R 11R 12R 13R 14T 15P
16W 17N 18N 19T 20M 21N 22N 23H 24M 25Q 26M 27N 28N 29R 30R 31P 32M 33T 34T 35Q 36P 37P 38P 39P 40N 41P 42D 43Q
44D 45N 46N 47N 48M 49D 50P 51D 52T 53M 54T 55T 56T 57Q
58M 59N 60N 61M 62P 63M 64T 65T 66N 67N 68N 69Q 70M 71M 72T 73N 74Q
75M 76N 77P 78N 79R 80N 81T 82P 83M 84W 85M 86Q 87M
88W 89W 90Q 91M
92R 93R 94T 95R 96R 97T 98T 99M 100N 101Q 102M 103M 104W 105M 106R
107R 108R 109P 110P 111M 112T 113M 114T
115T 116M 117N 118M 119M 120H 121T 122N 123R 124M 125W 126P 127M 128M 129N 130P 131T 132Q 133M 134T 135W 136W 137M
138T 139N 140R 141D 142R 143R 144R 145T 146D 147R 148D 149M 150T 151W 152T 153H 154H 155Q 156N 157M 158H 159M
160H 161H 162H 163W 164H 165H 166H 167Q
168T 169N 170M 171P 172T 173T 174N 175N 176H 177Q 178Q 179R 180T 181Q
182W 183H 184H 185H 186M 187H 188T 189M 190W 191P 192M'''
MOOD_OF = {int(m[:-1]): m[-1] for m in MOODS.split()}
# правки поверх настроения: emotion / speed (абсолютный) / gain / soft (хвост тише) / text (метки; слова не трогать)
B = lambda s: f'<break time="{s}s"/>'
OV = {
    1: {'text': f'New York. {B(0.4)} Friday, September 24th, 1869.', 'gain': 0},
    2: {'text': f'In this room, {B(0.2)} men are screaming for gold.', 'gain': 1.0, 'speed': 94},
    4: {'text': f"Behind that door sits his partner, Jay Gould. {B(0.3)} <volume ratio=\"0.8\"/> He isn't screaming. {B(0.25)} <volume ratio=\"0.6\"/> He's whispering.", 'gain': -1.0},
    5: {'text': f"<volume ratio=\"0.7\"/> And by most accounts, what he's whispering is: {B(0.6)} <speed ratio=\"0.8\"/> sell.", 'soft': -5},
    6: {'text': f'Only one of these two men knows that the President of the United States is about to {B(0.3)} ruin them both.'},
    7: {'emo': 'calm', 'text': f'He decided {B(0.2)} not to tell the other one.'},
    8: {'text': f'Rewind ninety minutes. {B(0.35)} Gold is at one forty-five. {B(0.35)} By noon, fortunes will be gone.'},
    15: {'text': f'Okay. {B(0.4)} <emotion value="happy"/> Let\'s start with the quiet one.'},
    20: {'text': f'And remember this farm. {B(0.3)} We\'re coming back to it.'},
    24: {'text': f'And Gould? {B(0.5)} He buys up the partnership\'s property. {B(0.3)} Cheap.'},
    33: {'text': f'And the legislature… {B(0.5)} makes the new shares legal.'},
    52: {'text': f'So who\'s the mark? Not one rich fool. {B(0.3)} The whole market.'},
    62: {'text': f'His salary? Eight thousand. {B(0.5)} A year.'},
    65: {'text': f'And Porter says no. {B(0.5)} In writing.'},
    88: {'emo': 'contemplative', 'text': f'Pause. {B(0.6)} Back in the Gold Room, the board says one fifty.', 'gain': -1.0},
    89: {'emo': 'calm', 'gain': -1.0},
    90: {'text': f'And here\'s a question for you. {B(0.3)} If the President of the United States had just told you no — {B(0.3)} would you stop?'},
    91: {'emo': 'content', 'text': f'Most people would. {B(0.6)} <volume ratio="0.85"/> But Jay Gould kept buying.', 'gain': -0.5},
    105: {'text': f'That\'s the letter from the First Lady. You\'ve seen the envelope. {B(0.5)} Jay Gould hasn\'t.'},
    108: {'text': f'On paper, the ring makes about one and three-quarter million dollars. {B(0.5)} In a day.'},
    113: {'text': f'And from Corbin — {B(0.3)} to Jay Gould.'},
    114: {'text': f'The game is blown. And the chain has one more link. Jim Fisk. {B(0.5)} Right?'},
    120: {'emo': 'calm', 'speed': 96},
    126: {'text': f'Nice moment. Partners. {B(0.5)} Now watch it again.'},
    128: {'text': f'A note, passed to a broker. {B(0.3)} <volume ratio="0.7"/> One word on it.'},
    136: {'text': f'Gould knows about the letter. Grant knows what he\'ll do tomorrow. And Jim Fisk? {B(0.5)} Jim Fisk knows the price is going up.'},
    145: {'text': f'One fifty-five. {B(0.3)} You know this number. This is where we came in.'},
    148: {'text': f'And Fisk has a list. About two hundred and fifty brokers he means to force to settle — {B(0.25)} at one sixty.'},
    149: {'text': f'<volume ratio="0.7"/> And in Washington, a quiet man finally says {B(0.4)} one word.', 'gain': -3.0},
    150: {'emo': 'serious', 'gain': -0.5},
    151: {'emo': 'contemplative', 'text': f'Months. {B(0.35)} Days. {B(0.35)} Minutes. {B(0.4)} Three clocks. {B(0.5)} One second.'},
    153: {'gain': -1.0},
    154: {'gain': -2.0, 'speed': 98},
    80: {'speed': 98}, 165: {'speed': 88}, 166: {'soft': -3, 'speed': 86}, 167: {'speed': 86},
    159: {'text': f'But hold that sympathy. {B(0.5)} You\'ll want it back.'},
    171: {'emo': 'content', 'text': f'He declares his orders "off." He blames his own brokers. He just… {B(0.35)} doesn\'t pay.'},
    176: {'text': f'Condemned — {B(0.3)} on paper. In our sources, that\'s where it ends.'},
    187: {'text': f'Jay Gould dies in eighteen ninety-two, at fifty-six. {B(0.3)} Tuberculosis.'},
    190: {'emo': 'contemplative', 'text': f'One of them shouted, {B(0.25)} and became a legend. {B(0.5)} One of them whispered, {B(0.25)} and died with seventy-two million.'},
    191: {'emo': 'content', 'gain': 0.5},
    192: {'emo': 'mysterious', 'text': f'And if you think nobody would try this again… {B(0.6)} A century later, two brothers from Texas tried it with silver.', 'gain': -1.0},
}
PIPE = 0.5    # «‖» без своей правки -> break 0,5 с


# ---------- источники ----------
def old_lines():
    s1 = [x for x in json.load(open(os.path.join(S1, 'lines.json'), encoding='utf-8')) if 'line' in x]
    vo = json.load(open(os.path.join(VO, 'lines.json'), encoding='utf-8'))
    return {x['line']: x for x in s1 + vo['lines']}, vo


def script_lines():
    out = {}
    for s in open(os.path.join(L7, 'script.md'), encoding='utf-8').read().split('\n'):
        m = re.match(r'^(\d+)\. (.*)$', s)
        if m and 1 <= int(m.group(1)) <= 192 and int(m.group(1)) not in out:
            out[int(m.group(1))] = re.sub(r'\s*\((ф\.|—)[^)]*\)\s*$', '', m.group(2)).strip()
    assert sorted(out) == list(range(1, 193)), len(out)
    return out


def ref(t):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t.replace('‖', ' '))).strip()


def words_of(t):
    return re.findall(r"[A-Za-z0-9']+", ref(t))


def build_marks():
    OL, _ = old_lines(); SC = script_lines(); M = []
    for n in range(1, 193):
        o = OL[n]; mo = MOOD_OF[n]; emo, ds, gain, pre = MOOD[mo]; ov = OV.get(n, {})
        text = ov.get('text') or SC[n].replace(' ‖ ', f' {B(PIPE)} ').replace('‖', B(PIPE))
        if pre and '<volume' not in text: text = pre + ' ' + text
        assert words_of(text) == words_of(SC[n]), (n, text)               # слова сценария не менялись
        assert words_of(o['text']) == words_of(SC[n]), (n, 'старая озвучка != сценарий')
        M.append({'n': n, 'beat': o['beat'], 'mood': mo, 'emo': ov.get('emo', emo), 'speed': int(ov.get('speed', o['speed'] + ds)),
                  'gain': ov.get('gain', gain), 'soft': ov.get('soft', 0), 'text': text,
                  'old_start': o['start'], 'old_end': o['end'], 'old_dur': round(o['end'] - o['start'], 3), 'old_speed': o['speed']})
    return M


MOOD_RU = {'N': 'рассказ', 'T': 'тихая угроза', 'M': 'тайна / понижение', 'R': 'подъём', 'D': 'напор', 'W': 'тепло / передышка',
           'H': 'тяжесть', 'Q': 'вопрос зрителю', 'P': 'личный голос / ирония'}


def marks():
    M = build_marks()
    json.dump({'_doc': 'Разметка рассказчика L007 на весь фильм (v2). n — строка script.md; mood — класс подачи; emo — <emotion>; speed — '
               'voice_engine_settings.speed; gain — громкость строки при сборке, дБ к медиане; soft — хвост после последней паузы тише на N дБ; '
               'text — слова script.md с метками Cartesia; old_* — старое окно строки (в него вписывается новая).',
               'moods': {k: {'emo': v[0], 'speed_delta': v[1], 'gain': v[2], 'prefix': v[3], 'ru': MOOD_RU[k]} for k, v in MOOD.items()},
               'lines': M}, open(os.path.join(D, 'marks_full.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    md = ['# L007 — карта разметки рассказчика на весь фильм (v2)', '',
          'Машинная версия — `marks_full.json` (её читает `v2_voice.py`). Принципы — `../voice_audition/marks.md` (вариант A пробы, Wade 2.0).',
          'Слова — из `../script.md`, не менялись (скрипт сверяет). Метки вслух не читаются.', '',
          '## Классы подачи', '', '| класс | что | emotion | speed к старой строке | gain, дБ | метка |', '|---|---|---|---|---|---|']
    for k, v in MOOD.items():
        md.append(f'| {k} | {MOOD_RU[k]} | {v[0]} | {v[1]:+d} | {v[2]:+.1f} | `{v[3]}` |')
    md += ['', 'Ограничение картинки: строка встаёт в старое начало и вписывается в старую длительность (atempo 0,88–1,12, паузы между',
           'предложениями / на метках). Поэтому speed — от старой строки ± класс, а не абсолютные 74–102 пробы: окна старой озвучки на',
           '~180 сл/мин внутри строки, медленная подача пробы в них не влезает. Контраст держат класс, метки пауз и громкость.', '',
           '## Строки', '', '| стр. | бит | класс | emotion | speed (было) | gain | окно, с | текст с метками |', '|---|---|---|---|---|---|---|---|']
    for m in M:
        t = m['text'].replace('|', '\\|')
        md.append(f"| {m['n']} | {m['beat']} | {m['mood']} | {m['emo']} | {m['speed']} ({m['old_speed']}) | {m['gain']:+.1f}"
                  f"{' soft ' + str(m['soft']) if m['soft'] else ''} | {m['old_dur']:.2f} | {t} |")
    md += ['', '## Sources', '- `production/L007/script.md`', '- `production/L007/voice_audition/marks.md`',
           '- `raw/research/2026-11-24-toples-delivery-study.md`', '- `raw/research/2026-12-01-thriller-doc-story-craft.md`', '']
    open(os.path.join(D, 'marks_full.md'), 'w', encoding='utf-8').write('\n'.join(md))
    print('marks:', len(M), 'строк;', {k: sum(1 for m in M if m['mood'] == k) for k in MOOD})


def load_marks():
    return json.load(open(os.path.join(D, 'marks_full.json'), encoding='utf-8'))['lines']


def full_text(m):
    return f'<emotion value="{m["emo"]}"/> ' + m['text']


def takes():
    return V.jload(TAKES_F, {})


def clip(m, T=None):
    T = takes() if T is None else T
    return os.path.join(V.CACHE, V.hash_of(full_text(m), m['speed'], T.get(str(m['n']), '')) + '.mp3')


def plan():
    M = load_marks(); T = takes()
    print({'chars_all': sum(len(full_text(m)) for m in M), 'todo': sum(len(full_text(m)) for m in M if not os.path.exists(clip(m, T)))})


def synth(only=None):
    M = load_marks(); T = takes(); os.makedirs(V.CACHE, exist_ok=True)
    todo = [m for m in M if not os.path.exists(clip(m, T)) and (only is None or m['n'] in only)]
    print('баланс до', V.balance(), '| к синтезу', len(todo), sum(len(full_text(m)) for m in todo), flush=True)
    with ThreadPoolExecutor(4) as ex:
        for m, _ in zip(todo, ex.map(lambda m: V.synth(full_text(m), m['speed'], T.get(str(m['n']), '')), todo)):
            print('строка', m['n'], flush=True)
    print('баланс после', V.balance(), flush=True)


def check_raw(m, T):
    p = clip(m, T); ws = V.asr(p, PROMPT); hyp = ' '.join(w for w, _, _ in ws); x = V.dec(p); a, b, ch, ct = V.trim_bounds(x)
    return {'clip': os.path.basename(p), 'asr': hyp, 'words': ws, 'diff': V.diff_of(ref(m['text']), hyp), 'cut_tail': bool(ct),
            'raw_clip': int((np.abs(x) >= 0.999).sum())}


def verify():
    M = load_marks(); T = takes(); VF = os.path.join(OUT, 'verify.json'); R = V.jload(VF, {})
    for m in M:
        k = str(m['n'])
        if R.get(k, {}).get('clip') == os.path.basename(clip(m, T)): continue
        R[k] = check_raw(m, T); r = R[k]
        if r['diff'] or r['cut_tail'] or r['raw_clip']: print(k, 'BAD', r['diff'], r['cut_tail'], r['raw_clip'], '|', r['asr'], flush=True)
        V.jsave(VF, R)
    return R


def bad(r):
    return bool(r['diff'] or r['cut_tail'] or r['raw_clip'])


def retake():
    R = verify(); T = takes(); hist = V.jload(os.path.join(OUT, 'takes_log.json'), {})
    for rnd in (2, 3):                                            # до 2 передублей
        badk = [k for k, r in R.items() if bad(r)]
        if not badk: break
        print('передубль', rnd, badk, flush=True)
        for k in badk:
            hist.setdefault(k, {})[T.get(k, '') or '1'] = R[k]['diff'] + (['CUT_TAIL'] if R[k]['cut_tail'] else [])
            T[k] = str(rnd)
        V.jsave(TAKES_F, T); synth({int(k) for k in badk}); R = verify()
    for k, h in hist.items():                                      # последний хуже прежнего — вернуть лучший
        if bad(R[k]):
            best = min(h.items(), key=lambda kv: len(kv[1]))
            if len(best[1]) < len(R[k]['diff']): T[k] = '' if best[0] == '1' else best[0]
    V.jsave(TAKES_F, T); V.jsave(os.path.join(OUT, 'takes_log.json'), hist); R = verify()
    print('остались', {k: r['diff'] for k, r in R.items() if bad(r)})


# ---------- подгонка в старое окно ----------
def pauses(y, thr=-45.0, min_s=0.12):
    """внутренние паузы: [(a, b)] в отсчётах"""
    db = V.frames_db(y); db -= db.max(); q = db < thr; out = []; i = 0; n = len(q)
    while i < n:
        if q[i]:
            j = i
            while j < n and q[j]: j += 1
            if i > 0 and j < n and (j - i) * 0.01 >= min_s: out.append((i * int(0.01 * SR), j * int(0.01 * SR)))
            i = j
        else: i += 1
    return out


def resize_pauses(y, P, new):
    """паузы P[(a,b)] -> длины new (с); вырез/вставка тишины из середины паузы. -> (y, карта времени [(t_old, t_new)])"""
    out, pos, mp, t_new, f = [], 0, [(0.0, 0.0)], 0.0, int(0.006 * SR)
    for (a, b), nl in zip(P, new):
        mid = (a + b) // 2; old = b - a; want = int(round(nl * SR)); d = want - old
        seg = y[pos:mid].copy()
        out.append(seg); t_new += len(seg) / SR; mp.append((mid / SR, t_new))
        if d >= 0:
            out.append(np.zeros(d, np.float32)); t_new += d / SR; nxt = mid
        else:
            nxt = mid - d                                             # пропускаем -d отсчётов тишины
            if len(out[-1]) > f: out[-1][-f:] *= np.linspace(1, 0, f)
        mp.append((nxt / SR, t_new)); pos = nxt
    tail = y[pos:].copy(); out.append(tail); t_new += len(tail) / SR; mp.append((len(y) / SR, t_new))
    return np.concatenate(out).astype(np.float32), mp


def tmap(t, mp):
    xs, ys = zip(*mp); return float(np.interp(t, xs, ys))


def fit_line(y, T, text):
    """-> (y, info). Строка вписывается в T секунд: темп 0,88–1,12, паузы — только существующие (между предложениями/метки)."""
    P = pauses(y); L = len(y) / SR; plen = [(b - a) / SR for a, b in P]
    nat = [min(p, 0.75) for p in plen]                                # естественный потолок паузы
    S = L - sum(plen)                                                 # чистая речь
    def total(r, ps): return S / r + sum(ps) / r
    info = {'natural': round(L, 3), 'target': round(T, 3), 'pauses_in': [round(p, 2) for p in plen]}
    ps = nat[:]; r = 1.0
    if total(1.0, ps) > T:
        # 1) темп до 1,06; 2) паузы до 0,3; 3) темп до 1,12; 4) паузы до 0,15
        for rmax, floor in ((1.06, None), (1.06, 0.3), (1.12, 0.3), (1.12, 0.15)):
            if floor is not None:
                need = total(r, ps) * r - T * r                       # лишнее до темпа, с
                room = sum(max(0, p - floor) for p in ps)
                if room > 0:
                    k = min(1.0, need / room); ps = [p - max(0, p - floor) * k for p in ps]
            r = min(rmax, max(1.0, total(1.0, ps) / T))
            if total(r, ps) <= T + 1e-3: break
    else:
        extra = T - total(1.0, ps)
        # тяжёлые/медленные строки: сначала паузы (до +0,35 с каждой, не больше 0,9), потом темп до 0,94, остаток — тишина в конце
        add = [min(0.35, 0.9 - p) if p < 0.9 else 0 for p in ps]
        if sum(add) > 0:
            k = min(1.0, extra / sum(add)); ps = [p + a * k for p, a in zip(ps, add)]
        r = max(0.94, total(1.0, ps) / T) if total(1.0, ps) < T else 1.0
    y2, mp = resize_pauses(y, P, ps) if P else (y, [(0.0, 0.0), (L, L)])
    y2 = V.atempo(y2.astype(np.float32), r)
    over = len(y2) / SR - T
    if over > 0:                                                      # хвост trim_bounds (до 0,07 с тишины) — срезать до окна
        cut = y2[int(T * SR):]
        if len(cut) and (len(cut) <= int(0.075 * SR) or 20 * np.log10(np.abs(cut).max() + 1e-9) < 20 * np.log10(np.abs(y2).max() + 1e-9) - 35):
            y2 = y2[:int(T * SR)]
        over = len(y2) / SR - T
    info.update({'atempo': round(r, 3), 'pauses_out': [round(p, 2) for p in ps], 'out': round(len(y2) / SR, 3), 'over': round(over, 3)})
    return y2, mp, r, info


def fade(y, ms=12):
    f = int(ms / 1000 * SR); y = y.astype(np.float32).copy(); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y


def soften_tail(y, db_gain):
    db = V.frames_db(y); db -= db.max(); q = db < -40; last = None; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) * 0.01 >= 0.2 and j < len(q): last = j
            i = j
        else: i += 1
    if last is None: return y
    a = int((last * 0.01 - 0.05) * SR); g = np.ones(len(y), np.float32); f = int(0.03 * SR)
    g[a:] = 10 ** (db_gain / 20); g[max(0, a - f):a] = np.linspace(1, 10 ** (db_gain / 20), a - max(0, a - f))
    return y * g


def wav_write(p, y, bits=16):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', f'pcm_s{bits}le', p],
                   input=np.asarray(y, np.float32).tobytes(), check=True)


def wav_read(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def master(y, name):
    """−16 LUFS, лимитер −1,5 dBFS (как в старой озвучке) — та же длина"""
    tmp = os.path.join(OUT, f'_{name}_raw.wav'); tmo = os.path.join(OUT, f'_{name}_m.f32')
    wav_write(tmp, y, 24); I, _ = V.loud(tmp); g = -16.0 - I
    for _ in range(3):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'volume={g:.2f}dB,alimiter=limit={10 ** (-1.5 / 20):.4f}:attack=3:release=60:level=disabled',
                        '-ar', str(SR), '-ac', '1', '-f', 'f32le', tmo], check=True)
        yo = np.fromfile(tmo, np.float32)[:len(y)]; yo = np.pad(yo, (0, len(y) - len(yo)))
        wav_write(tmp.replace('_raw', '_chk'), yo, 24); I2, _ = V.loud(tmp.replace('_raw', '_chk'))
        if abs(I2 + 16) <= 0.1: break
        g += -16.0 - I2
    over = int((np.abs(y * 10 ** (g / 20)) > 10 ** (-1.5 / 20)).sum())
    for f in (tmp, tmo, tmp.replace('_raw', '_chk')): os.path.exists(f) and os.remove(f)
    return yo, over


def assemble():
    M = load_marks(); T = takes(); R = verify(); OL, VOJ = old_lines()
    os.makedirs(os.path.join(D, 'lines'), exist_ok=True)
    raw = {}
    for m in M:
        x = V.dec(clip(m, T)); a, b, _, _ = V.trim_bounds(x); raw[m['n']] = (x[a:b], a / SR)
    med = float(np.median([V.active_rms_db(y) for y, _ in raw.values()]))
    # границы: следующее старое начало в том же файле (scene1 / биты 2–13) или окно героя
    S1W = [x for x in json.load(open(os.path.join(S1, 'lines.json'), encoding='utf-8')) if 'window' in x]
    LJ, fits = [], {}
    for m in M:
        n = m['n']; y, off = raw[n]; Tt = m['old_dur']
        y2, mp, r, info = fit_line(y, Tt, m['text'])
        g = float(np.clip(med - V.active_rms_db(y), -4, 4)) + m['gain']
        y2 = y2 * 10 ** (g / 20)
        if m['soft']: y2 = soften_tail(y2, m['soft'])
        y2 = fade(y2)
        info['gain_db'] = round(g, 2); fits[n] = info
        st = OL[n]['start']; en = st + len(y2) / SR
        rw = [w for w in ref(m['text']).split() if re.search(r'[A-Za-z0-9]', w)]
        ws = [(w, st + tmap(max(0, s - off), mp) / r, st + tmap(max(0, e - off), mp) / r) for w, s, e in R[str(n)]['words']]
        TT = V.align(rw, ws, st, en)
        L = {k: v for k, v in OL[n].items()}
        L.update({'voice': 'Wade 2.0 (v2)', 'end': round(en, 3), 'speed': m['speed'], 'emotion': m['emo'], 'mood': m['mood'], 'fit': r,
                  'gain_db': round(g, 1), 'take': T.get(str(n), '') or '1', 'old_end': OL[n]['end'],
                  'words': [{'w': re.sub(r"^[^\w']+|[^\w']+$", '', w), 's': round(s, 3), 'e': round(e, 3)} for w, (s, e) in zip(rw, TT)]})
        if 'film_start' in L: L['film_end'] = round(L['film_start'] + en - st, 3)
        L['_y'] = y2; LJ.append(L)
    # ---- сцена 1
    n_s1 = len(wav_read(os.path.join(S1, 'scene1_voice.wav')))
    y1 = np.zeros(n_s1, np.float32)
    for L in LJ:
        if L['beat'] <= 1:
            a = int(round(L['start'] * SR)); y1[a:a + len(L['_y'])] += L['_y'][:n_s1 - a]
    # ---- биты 2–13
    beats = sorted(VOJ['beats'], key=int); blen = {b: len(wav_read(os.path.join(VO, f'beat{int(b):02d}.wav'))) for b in beats}
    nb = sum(blen.values()); y2a = np.zeros(nb, np.float32); bstart = {}; pos = 0
    for b in beats: bstart[int(b)] = pos; pos += blen[b]
    for L in LJ:
        if L['beat'] >= 2:
            a = bstart[L['beat']] + int(round(L['start'] * SR)); y2a[a:a + len(L['_y'])] += L['_y']
    y1m, over1 = master(y1, 's1'); y2m, over2 = master(y2a, 'b')
    wav_write(os.path.join(D, 'scene1_voice.wav'), y1m)
    for b in beats: wav_write(os.path.join(D, f'beat{int(b):02d}.wav'), y2m[bstart[int(b)]:bstart[int(b)] + blen[b]])
    film = np.concatenate([y1m, y2m]); wav_write(os.path.join(D, 'film_voice_v2.wav'), film)
    # строки — из мастера (тот же уровень, что в фильме)
    for L in LJ:
        base = y1m if L['beat'] <= 1 else y2m; o = 0 if L['beat'] <= 1 else bstart[L['beat']]
        a = o + int(round(L['start'] * SR)); wav_write(os.path.join(D, 'lines', f"{L['line']:03d}.wav"), base[a:a + len(L['_y'])])
    # ---- проверки окон
    issues = []
    allL = sorted(LJ, key=lambda L: (L['beat'] > 1, L.get('film_start', L['start'])))
    for i, L in enumerate(LJ):
        over = L['end'] - L['old_end']
        nxt = [x for x in LJ if x['beat'] == L['beat'] and x['start'] > L['start']]
        lim = min([x['start'] for x in nxt], default=None)
        wins = [(w['start'], w['end']) for w in (S1W if L['beat'] <= 1 else VOJ['beats'][str(L['beat'])]['windows']) if w['start'] >= L['start']]
        lim2 = min([w[0] for w in wins] + ([lim] if lim else []), default=None)
        if over > 0.005:
            issues.append({'line': L['line'], 'over_s': round(over, 3), 'free_after_s': round(lim2 - L['old_end'], 3) if lim2 else None,
                           'hits_next': bool(lim2 and L['end'] > lim2 - 0.05)})
    # ---- json
    clean = lambda L: {k: v for k, v in L.items() if k not in ('_y', 'words')}
    s1old = json.load(open(os.path.join(S1, 'lines.json'), encoding='utf-8')); s1new = []
    byn = {L['line']: L for L in LJ}
    for x in s1old:
        if 'line' in x: s1new.append(clean(byn[x['line']]))
        else: s1new.append(x)
    V.jsave(os.path.join(D, 'scene1_lines.json'), s1new)
    json.dump({'lines': 'scene1_lines.json', 'audio': 'scene1_voice.wav', 'total': round(n_s1 / SR, 3),
               'words': [{'w': w['w'], 's': w['s'], 'e': w['e'], 'sp': 'NARRATOR', 'line': L['line'], 'beat': L['beat']} for L in LJ if L['beat'] <= 1 for w in L['words']]},
              open(os.path.join(D, 'scene1_words.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    LO = {'_note': VOJ['_note'].replace('film_voice_2_13.wav', 'film_voice_2_13 (= film_voice_v2.wav с отметки ' + f'{n_s1 / SR:.3f} с)') +
          ' v2: голос рассказчика переозвучен, начала строк и окна — старые.',
          'beats': VOJ['beats'], 'lines': [clean(L) for L in LJ if L['beat'] >= 2], 'chars': VOJ['chars']}
    V.jsave(os.path.join(D, 'lines.json'), LO)
    W2 = [{'w': w['w'], 's': round(L['film_start'] + w['s'] - L['start'], 3), 'e': round(L['film_start'] + w['e'] - L['start'], 3), 'sp': 'NARRATOR',
           'line': L['line'], 'beat': L['beat']} for L in LJ if L['beat'] >= 2 for w in L['words']]
    json.dump({'lines': 'lines.json', 'audio': 'beat02..13 (подряд = film_voice_2_13)', 'total': round(nb / SR, 3), 'time': 'film (от начала бита 2)', 'words': W2},
              open(os.path.join(D, 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    off1 = n_s1 / SR
    json.dump({'audio': 'film_voice_v2.wav', 'total': round(len(film) / SR, 3), 'time': 'от начала сцены 1',
               'words': [{**w, 's': w['s'], 'e': w['e']} for L in LJ if L['beat'] <= 1 for w in [{'w': q['w'], 's': q['s'], 'e': q['e'], 'line': L['line'], 'beat': L['beat']} for q in L['words']]] +
                        [{'w': w['w'], 's': round(w['s'] + off1, 3), 'e': round(w['e'] + off1, 3), 'line': w['line'], 'beat': w['beat']} for w in W2]},
              open(os.path.join(D, 'film_words.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    V.jsave(os.path.join(OUT, 'fits.json'), fits)
    rep = {'n_s1': n_s1, 'blen': {int(b): v for b, v in blen.items()}, 'over_limiter': [over1, over2], 'issues': issues,
           'atempo_range': [min(f['atempo'] for f in fits.values()), max(f['atempo'] for f in fits.values())],
           'raw_bad': {k: r['diff'] for k, r in R.items() if bad(r)}}
    V.jsave(os.path.join(OUT, 'assemble.json'), rep)
    print(json.dumps(rep, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    c = sys.argv[1] if len(sys.argv) > 1 else 'plan'
    {'marks': marks, 'plan': plan, 'synth': synth, 'verify': verify, 'retake': retake, 'assemble': assemble}[c]()
