# E002 «You're on the 80th Floor. The Fire Is on the 60th.»: реплики берутся прямо из ../script.md (текст в одном месте),
# озвучка VoiceGen, проверка whisper -> lines.json [{id, who, text, sec (раздел сценария), file, dur, words}]. Готовые файлы не переозвучиваются.
import os, sys, json, shutil, subprocess, re
sys.path.insert(0, r'C:/dev/projects/youtube-video/production/L007/voice_cast'); import vglib
from faster_whisper import WhisperModel
# каст утверждён Рауаном 2026-12-04: Henry, Rupert, Jacqueline, Cory, Paige, Steve
V = {'SAM': '87286a8d-7ea7-4235-a41a-dd9fa6630feb', 'THEO': '0ad65e7f-006c-47cf-bd31-52279d487913', 'DANA': '9626c31c-bec5-4cca-baa8-f8ba9e84c8bc',
     'MARCO': '41468051-3a85-4b68-92ad-64add250d369', '911': '86faee7e-bf54-4293-bd90-076138544609', 'REYES': 'f96dc0b1-7900-4894-a339-81fb46d515a7'}
L, sec, n = [], '', 0
for ln in open('../script.md', encoding='utf-8'):
    ln = ln.strip()
    if ln.startswith('## '): sec = ln[3:]
    if ln.startswith('## Проверка'): break
    m = re.match(r'^(SAM \(YOU\)|THEO|DANA|MARCO|911|REYES): (.+)$', ln)
    if m: n += 1; L.append((f'l{n:03d}', m.group(1).split()[0], m.group(2).replace('…', '... ').replace('—', ', '), sec))
def emo(who, text, sec):
    early = sec.startswith('0:25'); valley = sec.startswith(('4:50', '10:55')); pit = sec.startswith(('0:00', '6:30', '8:05', '8:50', '9:20'))
    if who == '911': return 'calm'
    if who == 'REYES': return 'determined'
    if who == 'THEO': return 'determined' if ('!' in text or pit) else 'calm'
    if early or valley: return 'content'
    if who == 'MARCO': return 'tired'
    if '!' in text or pit: return 'scared'
    return 'angry' if who == 'DANA' and '?' in text else 'anxious'
m = WhisperModel('small.en', device='cpu', compute_type='int8'); out = []; bad = []
for lid, who, text, sec in L:
    e = emo(who, text, sec); dst = f'{lid}.mp3'
    if not os.path.exists(dst): shutil.copy(vglib.synth(f'<emotion value="{e}"/>' + text, V[who], 96 if who in ('911', 'THEO') else 100), dst)
    d = float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]))
    s, _ = m.transcribe(dst, word_timestamps=True); ws = [w for x in s for w in x.words]; hyp = ' '.join(w.word.strip() for w in ws)
    nw = len(re.findall(r"[A-Za-z0-9']+", text)); hw = len(re.findall(r"[A-Za-z0-9']+", hyp))
    if abs(nw - hw) > max(2, nw * .34) or d > nw * .9 + 2.5: bad.append((lid, who, text, hyp, d))
    out.append({'id': lid, 'who': who, 'text': text, 'sec': sec, 'emo': e, 'file': dst, 'dur': round(d, 2), 'words': [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in ws]})
json.dump(out, open('lines.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'реплик,', round(sum(o['dur'] for o in out), 1), 'с речи')
for b in bad: print('ПРОВЕРИТЬ', b[0], b[1], f'{b[4]:.1f}s |', b[2], '=>', b[3])
