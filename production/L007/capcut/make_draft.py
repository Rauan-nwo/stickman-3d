"""L007 -> черновик CapCut: видео v4 (без звука) + звуковой микс + субтитры текстовыми клипами.
Шаблон структуры — существующий черновик Рауана 1123 (CapCut 9.x, в нём есть text/audio/video-треки).
Запуск: python production/L007/capcut/make_draft.py
"""
import json, copy, uuid, shutil, os, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]                       # production/L007
DRAFTS = Path(os.environ['LOCALAPPDATA']) / 'CapCut/User Data/Projects/com.lveditor.draft'
TPL = DRAFTS / '1123'
NAME = 'L007-gould-v4'
DST = DRAFTS / NAME
VIDEO = (ROOT / 'out/L007_full_v4_subs.mp4').resolve()   # караоке-субтитры как в L006 уже прожжены
AUDIO = (ROOT / 'film/sound/score_v2/L007_full_mix_v2.wav').resolve()
S1_LEN = 77.181
US = 1_000_000

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]).decode().strip())

# ---------- субтитры ----------
def chunks_from_words(words, max_words=7, max_gap=.6):
    out, cur = [], []
    for w in words:
        if cur and (len(cur) >= max_words or w['s'] - cur[-1]['e'] > max_gap or cur[-1]['line'] != w['line'] or re.search(r'[.!?]$', cur[-1]['w'])):
            out.append(cur); cur = []
        cur.append(w)
    if cur: out.append(cur)
    return [(c[0]['s'], c[-1]['e'], ' '.join(x['w'] for x in c)) for c in out]

def chunks_from_lines(lines, words, off=0, max_words=7):
    """Текст строки (с пунктуацией) режется на фразы ≤ max_words по знакам препинания; время — по словам этой строки."""
    out = []
    for L in lines:
        ws = [w for w in words if w.get('line') == L['line']]
        toks = L['text'].replace('—', ' — ').split()
        toks = [t for t in toks if t != '—']
        if not ws or not toks: continue
        groups, cur = [], []
        for t in toks:
            cur.append(t)
            if len(cur) >= max_words or re.search(r'[.!?,;:]$', t): groups.append(cur); cur = []
        if cur: groups.append(cur)
        # короткий хвост (1 слово) приклеиваем к предыдущей фразе
        if len(groups) > 1 and len(groups[-1]) == 1: last = groups.pop(); groups[-1] += last
        i = 0
        for g in groups:
            a = ws[min(i, len(ws) - 1)]['s']; i += len(g); b = ws[min(i, len(ws)) - 1]['e']
            out.append((a + off, b + off, ' '.join(g)))
    return out

subs = []
# сцена 1: рассказчик (строки 11–15 сдвинуты на +0,93) + герои
s1w = json.load(open(ROOT / 'scene1/voice/words.json', encoding='utf-8'))['words']
s1l = json.load(open(ROOT / 'scene1/voice/lines.json', encoding='utf-8')); s1l = s1l['lines'] if isinstance(s1l, dict) else s1l
s1l = [l for l in s1l if l.get('speaker', 'NARRATOR') == 'NARRATOR' and 'line' in l and 'text' in l]
for w in s1w:
    if w['line'] >= 11: w['s'] += .93; w['e'] += .93
subs += chunks_from_lines(s1l, s1w)
for c in json.load(open(ROOT / 'scene1/sound/cues.json', encoding='utf-8'))['chars']:
    if c.get('kind') != 'bg': subs.append((c['start'], c['end'], c['text']))
# биты 2–13: рассказчик v2 (время от начала бита 2) + герои
v2 = json.load(open(ROOT / 'voice_v2/words.json', encoding='utf-8'))['words']
v2l = json.load(open(ROOT / 'voice_v2/lines.json', encoding='utf-8')); v2l = v2l['lines'] if isinstance(v2l, dict) else v2l
subs += chunks_from_lines(v2l, v2, off=S1_LEN)
for c in json.load(open(ROOT / 'voice/lines.json', encoding='utf-8'))['chars']:
    subs.append((c['film_start'] + S1_LEN, c['film_end'] + S1_LEN, c['text']))
subs.sort()
# без наложений: каждый субтитр заканчивается не позже начала следующего
clean = []
for i, (a, b, t) in enumerate(subs):
    nb = subs[i + 1][0] if i + 1 < len(subs) else b
    b = min(max(b, a + .5), nb - .02) if nb > a + .1 else b
    if b - a > .15: clean.append((a, b, t))
subs = clean
srt = ROOT / 'capcut/L007_subs_en.srt'
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f'{int(h):02}:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)):03}'
srt.write_text('\n'.join(f'{i+1}\n{ts(a)} --> {ts(b)}\n{t}\n' for i, (a, b, t) in enumerate(subs)), encoding='utf-8')

# ---------- черновик ----------
if DST.exists(): shutil.rmtree(DST)
shutil.copytree(TPL, DST, ignore=shutil.ignore_patterns('*.bak'))
d = json.load(open(TPL / 'draft_content.json', encoding='utf-8'))
M = d['materials']
allmat = {m['id']: (k, m) for k, lst in M.items() if isinstance(lst, list) for m in lst if isinstance(m, dict) and 'id' in m}
nid = lambda: str(uuid.uuid4()).upper()

def seg_tpl(kind):
    t = next(t for t in d['tracks'] if t['type'] == kind); return t, t['segments'][0]

new_mats = {k: [] for k, v in M.items() if isinstance(v, list)}
def clone_refs(seg):
    refs = []
    for r in seg.get('extra_material_refs', []):
        if r in allmat:
            k, m = allmat[r]; m2 = copy.deepcopy(m); m2['id'] = nid(); new_mats[k].append(m2); refs.append(m2['id'])
    return refs

tracks = []
VD, AD = dur(VIDEO), dur(AUDIO)
# видео
t0, s0 = seg_tpl('video'); vm = copy.deepcopy(allmat[s0['material_id']][1])
vm.update(id=nid(), path=str(VIDEO).replace('\\', '/'), material_name=VIDEO.name, duration=int(VD * US), has_audio=False, width=1920, height=1080)
new_mats['videos'].append(vm)
vs = copy.deepcopy(s0); vs.update(id=nid(), material_id=vm['id'], target_timerange={'start': 0, 'duration': int(VD * US)}, source_timerange={'start': 0, 'duration': int(VD * US)}, extra_material_refs=clone_refs(s0))
vs['volume'] = 0.0   # звук видео заглушён — звук идёт отдельной дорожкой
vt = copy.deepcopy(t0); vt.update(id=nid(), segments=[vs]); tracks.append(vt)
# звук
t1, s1s = seg_tpl('audio'); am = copy.deepcopy(allmat[s1s['material_id']][1])
am.update(id=nid(), path=str(AUDIO).replace('\\', '/'), name=AUDIO.name, duration=int(AD * US), type='extract_music', music_id='', category_name='local', wave_points=[])
new_mats['audios'].append(am)
as_ = copy.deepcopy(s1s); as_.update(id=nid(), material_id=am['id'], target_timerange={'start': 0, 'duration': int(AD * US)}, source_timerange={'start': 0, 'duration': int(AD * US)}, extra_material_refs=clone_refs(s1s))
at = copy.deepcopy(t1); at.update(id=nid(), segments=[as_]); tracks.append(at)
# субтитры
t2, s2 = seg_tpl('text'); tm0 = allmat[s2['material_id']][1]
tsegs = []
for a, b, text in subs:
    tm = copy.deepcopy(tm0); tm['id'] = nid()
    c = json.loads(tm['content']); c['text'] = text
    st = c['styles'][0]; st['range'] = [0, len(text)]; st['size'] = 7.5; st['fill']['content']['solid']['color'] = [1, 1, 1]
    c['styles'] = [st]; tm['content'] = json.dumps(c, ensure_ascii=False)
    tm['global_alpha'] = 1.0; tm['has_shadow'] = True; tm['border_width'] = 0.08; tm['border_color'] = '#000000'
    new_mats['texts'].append(tm)
    sg = copy.deepcopy(s2); sg.update(id=nid(), material_id=tm['id'], target_timerange={'start': int(a * US), 'duration': int((b - a) * US)}, extra_material_refs=clone_refs(s2))
    sg['clip'] = {'alpha': 1.0, 'flip': {'horizontal': False, 'vertical': False}, 'rotation': 0.0, 'scale': {'x': 1.0, 'y': 1.0}, 'transform': {'x': 0.0, 'y': -0.8}}   # шаблон 1123 был повёрнут — сброс
    tsegs.append(sg)
WITH_TEXT = '--text' in __import__('sys').argv   # текстовые клипы — только по флагу (субтитры уже в видео)
if WITH_TEXT:
    tt = copy.deepcopy(t2); tt.update(id=nid(), segments=tsegs); tracks.append(tt)
else:
    new_mats['texts'] = []

for k in new_mats: M[k] = new_mats[k]
d['tracks'] = tracks; d['duration'] = int(max(VD, AD) * US); d['name'] = NAME   # id черновика = id папки Timelines, не менять
txt = json.dumps(d, ensure_ascii=False)
(DST / 'draft_content.json').write_text(txt, encoding='utf-8')
for tl in (DST / 'Timelines').glob('*/draft_content.json'): tl.write_text(txt, encoding='utf-8')
meta = json.load(open(TPL / 'draft_meta_info.json', encoding='utf-8'))
meta.update(draft_fold_path=str(DST).replace('\\', '/'), draft_name=NAME, draft_id=nid(), tm_duration=int(max(VD, AD) * US))
(DST / 'draft_meta_info.json').write_text(json.dumps(meta, ensure_ascii=False), encoding='utf-8')
print('draft:', DST, '| subs:', len(subs), '| srt:', srt, '| video', round(VD, 2), 'audio', round(AD, 2))
