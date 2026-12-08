# -*- coding: utf-8 -*-
"""make_narration.py: script.md -> черновик narration.txt для VoiceGen (L006) и сверка слов.

  python production/L006/voice_vg/make_narration.py            — пишет narration_draft.txt (narration.txt не трогает)
  python production/L006/voice_vg/make_narration.py --check    — слова narration.txt == слова script.md (по порядку)

Строка narration.txt = один запрос к VoiceGen:
  {beat=2 spk=NARRATOR speed=92 gap=0.45} текст с метками Cartesia
    beat  — номер бита сценария (## N.)
    spk   — NARRATOR или имя героя сценки (читает тот же голос; имя вслух не идёт, нужно для рта героя в words.json)
    speed — voice_engine_settings.speed (60–150)
    gap   — тишина ПЕРЕД строкой, с
    fit   — (необязательно) подгонка темпа при сборке без пересинтеза: atempo, 0.92–1.08
    cap   — (необязательно) потолок тишины внутри строки, с (по умолчанию 0.6): длиннее — укорачивается при сборке
    take  — (необязательно) номер дубля: меняет хэш кэша, строка пересинтезируется
Что читается: обычный текст и реплики «*NAME:* …». Не читаются: заголовки, все метки [..], {тон: …}, ремарки курсивом без
двоеточия, реплики без слов, *PHONE:* (SFX). «‖» внутри фразы -> <break time="0.5s"/>, между фразами -> +0,5 с к gap.
Черновик расставляет speed/gap по {тон: …}; дальше narration.txt правится руками (пунктуация, <break>, <speed ratio>,
[laughter]) — слова менять нельзя, это ловит --check (кроме написаний из RESPELL).
"""
import os, re, sys
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass
D = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(D, '..', 'script.md')
NARR = os.path.join(D, 'narration.txt')
LAST = 14
PAUSE = '‖'
# написания ради произношения: слово в narration.txt -> слово сценария (сверка и words.json идут по слову сценария)
RESPELL = {}
_rp = os.path.join(D, 'respell.json')
if os.path.exists(_rp):
    import json; RESPELL = json.load(open(_rp, encoding='utf-8'))

CHAR = re.compile(r'^\*([A-Z][A-Z0-9\' ]{1,20})(?:,[^:*]*)?:\*\s*(.*)$')
TONE = re.compile(r'^\{тон:\s*([^}]*)\}\s*$')
HEAD = re.compile(r'^## (\d+)\. ')
CTAGS = re.compile(r'<[^>]+>|\[[a-z]+\]')
PARAMS = re.compile(r'^\{([^}]*)\}\s*(.*)$')

SLOW = ('медленно', 'тяжело', 'тихо', 'тише', 'мягко', 'ниже', 'серьёзно', 'торжественно', 'холодок', 'задумчиво', 'мечтательно')
FAST = ('перечисление', 'быстрее', 'разгон', 'оживлённо', 'живо', 'весело', 'коротко')


def words_only(s):
    s = CTAGS.sub(' ', s).lower().replace('’', "'")
    for a, b in RESPELL.items(): s = re.sub(r'(?<![a-zé\'])' + re.escape(a.lower()) + r'(?![a-zé])', b.lower(), s)
    return re.findall(r"[a-z0-9é']+", s.replace('-', ' '))


def sentences(s):
    res, a = [], 0
    for m in re.finditer(r'(?:(?<=[.?!…])|(?<=[.?!]")|(?<=[.?!] ‖)|(?<=[.?!]" ‖))\s+(?=[A-Z0-9"‖])', s):
        if s[:m.start()].count('"') % 2: continue
        res.append(s[a:m.start()]); a = m.end()
    res.append(s[a:])
    return [x for x in res if x.strip()]


def parse(md):
    """[{beat, spk, tone, tone_new, text(с ‖), scene}] по порядку сценария."""
    a = md.index('\n## 0.'); body = md[a:]
    fin = body.index(f'\n## {LAST}.'); e = body.find('\n---', fin); body = body[:e if e >= 0 else len(body)]
    out, beat, tone, tone_new, scene, pend = [], None, '', False, False, False
    for raw in body.split('\n'):
        s = raw.strip(); h = HEAD.match(s)
        if h: beat = int(h[1]); tone = ''; continue
        if '[ПРЕДСТАВИМ]' in s: scene = True
        if '[/ПРЕДСТАВИМ]' in s: scene = False
        s = re.sub(r'\s*\[[^\]]*\]', '', s).strip()
        t = TONE.match(s)
        if t: tone = t[1].strip(); tone_new = True; continue
        if not s: continue
        if s == PAUSE: pend = True; continue
        m = CHAR.match(s)
        if m:
            if m[1] == 'PHONE' or not re.search(r'[A-Za-z]', m[2]): continue
            out.append(dict(beat=beat, spk=m[1], tone=tone, tone_new=False, text=m[2], scene=True, lead=pend)); pend = False; continue
        if s.startswith('*') and s.endswith('*'): continue                  # ремарка-действие
        out.append(dict(beat=beat, spk='NARRATOR', tone=tone, tone_new=tone_new, text=s, scene=False, lead=pend)); pend = False; tone_new = False
    return out


def script_words(md):
    return [w for x in parse(md) for w in words_only(x['text'].replace(PAUSE, ' '))]


def chunk(text, per_sentence, cap=30):
    ss = sentences(text)
    if per_sentence: return ss
    res, cur = [], ''
    for s in ss:
        if cur and len((cur + ' ' + s).split()) > cap: res.append(cur); cur = s
        else: cur = (cur + ' ' + s).strip()
    if cur: res.append(cur)
    return res


def draft(md):
    lines, prev_beat, prev_scene = [], None, False
    for x in parse(md):
        tone = x['tone']; slow = any(k in tone for k in SLOW); fast = any(k in tone for k in FAST)
        heavy = 'тяжело' in tone
        if x['scene']: speed, gap, per = 98, 0.3, False
        elif heavy: speed, gap, per = 76, 0.9, True
        elif x['beat'] == 6: speed, gap, per = 82, 0.95, True
        elif x['beat'] == 0: speed, gap, per = 86, 0.6, True
        elif slow: speed, gap, per = 84, 0.65, True
        elif 'перечисление' in tone: speed, gap, per = 106, 0.22, False
        elif fast: speed, gap, per = 100, 0.35, False
        else: speed, gap, per = 92, 0.45, False
        parts = [x['text']] if x['scene'] else chunk(x['text'], per)
        for i, p in enumerate(parts):
            g = gap
            lead = p.lstrip().startswith(PAUSE) or (i == 0 and x['lead'])
            p = p.strip().strip(PAUSE).strip()
            if lines and lines[-1]['trail']: lead = True
            trail = False
            if lead: g += 0.45
            if i == 0 and x['scene'] and not prev_scene: g = 0.5
            if i == 0 and not x['scene'] and prev_scene: g = 0.6
            if i == 0 and x['beat'] != prev_beat: g = 1.0 if prev_beat is not None else 0.2
            p = re.sub(r'\s*‖\s*', ' <break time="0.5s"/> ', p).strip()
            lines.append(dict(beat=x['beat'], spk=x['spk'], speed=speed, gap=round(g, 2), text=p, trail=trail))
            prev_beat, prev_scene = x['beat'], x['scene']
    return lines


def fmt(l):
    extra = ''.join(f' {k}={l[k]}' for k in ('fit', 'take') if l.get(k))
    return f"{{beat={l['beat']} spk={l['spk'].replace(' ', '_')} speed={l['speed']} gap={l['gap']}{extra}}} {l['text']}"


def load(path=NARR):
    """narration.txt -> [{n, beat, spk, speed, gap, fit, take, text}]"""
    res = []
    for raw in open(path, encoding='utf-8'):
        s = raw.strip()
        if not s or s.startswith('#'): continue
        m = PARAMS.match(s); assert m, s
        kv = dict(p.split('=', 1) for p in m[1].split())
        res.append(dict(n=len(res) + 1, beat=int(kv['beat']), spk=kv['spk'].replace('_', ' '), speed=int(kv['speed']), gap=float(kv['gap']),
                        fit=float(kv.get('fit', 1)), cap=float(kv.get('cap', 0.6)), take=kv.get('take', ''), text=m[2].strip()))
    return res


if __name__ == '__main__':
    md = open(SCRIPT, encoding='utf-8').read()
    if '--check' in sys.argv:
        import difflib
        ref = script_words(md); L = load(); hyp = [w for l in L for w in words_only(l['text'])]
        ops = [(t, ref[a:b], hyp[c:d]) for t, a, b, c, d in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_opcodes() if t != 'equal']
        for o in ops[:30]: print(o)
        print('script words', len(ref), 'narration words', len(hyp), 'lines', len(L), 'diff', len(ops),
              'chars', sum(len(l['text']) for l in L), 'laughter', sum(l['text'].count('[laughter]') for l in L))
        sys.exit(1 if ops else 0)
    L = draft(md)
    open(os.path.join(D, 'narration_draft.txt'), 'w', encoding='utf-8', newline='\n').write('\n'.join(fmt(l) for l in L) + '\n')
    print('lines', len(L), 'words', len(script_words(md)), 'chars', sum(len(l['text']) for l in L))
