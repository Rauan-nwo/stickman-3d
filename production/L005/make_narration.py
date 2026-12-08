# -*- coding: utf-8 -*-
"""make_narration.py: narration.txt из script.md (строка = фраза рассказчика или реплика «[ИМЯ] текст»).

  python production/L005/make_narration.py [script.md] [narration.txt]     — пишет narration.txt
  python production/L005/make_narration.py --check                         — сверка: narration.txt == сборка из script.md
  python production/L005/make_narration.py --cues                          — строки с режиссурой сценария: тон {…} и паузы ‖

L005: текст глав 0–14 (Hook…Ending, до «---» после главы 14 или до конца файла). Вырезаются все метки в квадратных
скобках сценария: [ФЧ…]/[атриб…]/[🔎…]/[расчёт…]/[≈…] (как в L004) и новые [спорно…]/[версия конкурента…]/[ЛОК …]/
[КАДР …]/[АКЦЕНТ …] — по всему тексту главы, а не по строке (метка [ЛОК …] главы 6 занимает две строки); строка, где были
только метки, становится пустой. Строки «{тон: …}» — режиссура (в текст не идут); «‖» — пауза 0,4–0,6 с (в текст не идёт;
см. cues()); реплика героя — «*NAME:* текст» (NAME может быть из нескольких слов: «*MEXICO OFFICIAL:*»; ремарка в скобках
у имени отбрасывается); строки абзаца склеиваются. Абзац рассказчика режется на фразы по . ? ! (за которыми пробел и
заглавная буква или цифра; внутри цитаты "…" не режется); реплика — одна строка «[NAME] текст».
Глава 10 «ПАУЗА» — без текста (строк не даёт). Глава 6 «ПЕРЕДЫШКА — moneyman»: в заголовке главы есть «— moneyman», поэтому
абзацы этой главы читает MONEYMAN (ведущий, строки «[MONEYMAN] фраза») — до метки тона со словом «смена»
(«{тон: смена, «But…» — новый трек}»), после неё снова рассказчик («But somebody else was doing the math, too.»).
"""
import os, re, sys
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass
D = os.path.dirname(os.path.abspath(__file__))
SPK = re.compile(r'^([A-Z][A-Z0-9_ ]{1,20}):\s+(.*)$')

TAGS = re.compile(r'[ \t]*\[(?:ФЧ|атриб|🔎|расчёт|≈|спорно|версия конкурента|ЛОК|КАДР|АКЦЕНТ)[^\]]*\]')   # [^\]] ловит и перевод строки
TONE = re.compile(r'^\{тон:\s*([^}]*)\}\s*$')
PAUSE = '‖'
CHAR = re.compile(r'^\*([A-Z][A-Z0-9_ ]{1,20})(?: \([^)]*\))?:\*\s+(.*)$')   # *NAME:* / *AIDE (напевает):*


LAST = 14                # номер последней главы (Ending)
HOST_CH = '— moneyman'   # в заголовке главы: её абзацы читает ведущий MONEYMAN
HOST_END = 'смена'       # слово в {тон: …}, после которого снова рассказчик


def _chapter_bodies(md, heads=False):
    a = md.index('\n## 0.'); body = md[a:]
    fin = body.index(f'\n## {LAST}.'); e = body.find('\n---', fin)
    body = body[:e if e >= 0 else len(body)]
    parts = re.split(r'\n(## \d+\. [^\n]*)', body)[1:]
    hs, bs = parts[0::2], parts[1::2]
    return list(zip(hs, bs)) if heads else bs


def chapters(md):
    """Главы «## N. …» от Hook до Ending. Возвращает [[строки главы], …] (чистый текст)."""
    return [[x['text'] for x in build_body(b, h)] for h, b in _chapter_bodies(md, heads=True)]


def cues(md):
    """Те же строки с режиссурой: [{text, chapter, tone, pause_before, pauses_inside}] — tone — последняя метка {тон: …}
    перед строкой, pause_before — «‖» стоял между этой строкой и предыдущей, pauses_inside — «‖» внутри строки
    (текст со знаком ‖ на месте паузы — в поле 'marked')."""
    res = []
    for n, (h, b) in enumerate(_chapter_bodies(md, heads=True)):
        for x in build_body(b, h): x['chapter'] = n; res.append(x)
    return res


def build(md):
    return [l for ch in chapters(md) for l in ch]


def build_body(body, head=''):
    out, para, st = [], [], {'tone': None, 'tone_new': False, 'who': 'MONEYMAN' if HOST_CH in head else None}
    def flush():
        if para:
            for s in sentences(' '.join(para)): add(s, st['who'])
            para.clear()
    def add(marked, spk=None):
        lead = marked.lstrip().startswith(PAUSE)
        m = marked.strip().lstrip(PAUSE).strip()
        text = re.sub(r'\s+', ' ', m.replace(PAUSE, ' ')).strip()
        text = re.sub(r'\s+([,.?!;:])', r'\1', text)
        if not text:
            if out: out[-1]['pause_after'] = True
            return
        full = f'[{spk}] {text}' if spk else text
        out.append({'text': full, 'marked': m, 'speaker': spk or 'NARRATOR', 'tone': st['tone'], 'tone_new': st['tone_new'],
                    'pause_before': lead or (bool(out) and out[-1].get('pause_after', False)), 'pauses_inside': m.count(PAUSE)})
        st['tone_new'] = False
    for raw in TAGS.sub('', body).split('\n'):   # метки — по всей главе (метка [ЛОК …] может занимать две строки)
        s = raw.strip()
        t = TONE.match(s)
        if t:
            flush(); st['tone'] = t[1].strip(); st['tone_new'] = True
            if st['who'] and HOST_END in st['tone']: st['who'] = None
            continue
        if not s or s.startswith('#') or s.startswith('<!--'): flush(); continue
        m = CHAR.match(s)
        if m: flush(); add(m[2], m[1]); continue
        para.append(s)
    flush()
    for x in out:   # «‖» в конце фразы — пауза перед следующей
        if x['marked'].endswith(PAUSE):
            x['marked'] = x['marked'].rstrip(PAUSE).strip(); x['pauses_inside'] -= 1
            i = out.index(x)
            if i + 1 < len(out): out[i + 1]['pause_before'] = True
    return out


def sentences(s):
    """Фразы по . ? ! (и по ." ?" !" после закрытой цитаты, и через «‖»); внутри цитаты "…" и после инициала «H.» не режем."""
    res, a = [], 0
    for m in re.finditer(r'(?:(?<=[.?!])|(?<=[.?!]")|(?<=[.?!] ‖)|(?<=[.?!]" ‖))\s+(?=[A-Z0-9"“‖])', s):
        if s[:m.start()].count('"') % 2: continue
        if re.search(r'(?:^|\s)[A-Z]\.$', s[:m.start()]): continue   # L005: инициалы «H. L. Hunt» не режем
        res.append(s[a:m.start()]); a = m.end()
    res.append(s[a:])
    return [x for x in res if x.strip()]


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    sc = args[0] if args else os.path.join(D, 'script.md'); nt = args[1] if len(args) > 1 else os.path.join(D, 'narration.txt')
    md = open(sc, encoding='utf-8').read()
    if '--cues' in sys.argv:
        for i, x in enumerate(cues(md), 1):
            print(f"{i:3d} ch{x['chapter']:<2d} {'‖' if x['pause_before'] else ' '} {('{'+x['tone']+'}') if x['tone_new'] else '':28s} {x['marked']}")
        sys.exit(0)
    lines = build(md)
    if '--check' in sys.argv:
        old = [l.rstrip('\n') for l in open(nt, encoding='utf-8') if l.strip()]
        bad = [(i, a, b) for i, (a, b) in enumerate(zip(old, lines)) if a != b]
        print('lines', len(old), len(lines), 'diff', len(bad) + abs(len(old) - len(lines)))
        for i, a, b in bad[:5]: print(i, repr(a), '|', repr(b))
        sys.exit(1 if bad or len(old) != len(lines) else 0)
    open(nt, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
    print('narration lines', len(lines))
