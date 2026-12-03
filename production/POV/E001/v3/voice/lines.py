# E001 v3 «−148°F: 12 Hours Locked Inside a Supermarket»: реплики берутся прямо из ../../script_v3.md (текст в одном месте),
# озвучка VoiceGen, проверка whisper -> lines.json [{id, who, text, sec (раздел сценария), file, dur, words}]
import os, sys, json, shutil, subprocess, re
sys.path.insert(0, r'C:/dev/projects/youtube-video/production/L007/voice_cast'); import vglib
from faster_whisper import WhisperModel
V = {'RORY': '630ed21c-2c5c-41cf-9d82-10a7fd668370', 'RAY': 'db69127a-dbaf-4fa9-b425-2fe67680c348', 'DEE': '5abd2130-146a-41b1-bcdb-974ea8e19f56',
     'ALERT': '83ae58a1-7e97-4b94-b03f-e4cc0a10d8af', 'TOM': sys.argv[1] if len(sys.argv) > 1 else '7d444628-dd13-442b-b687-71a6baf0c07e'}   # Том: Joseph (рабочий выбор)
L, sec, n = [], '', 0
for ln in open('../../script_v3.md', encoding='utf-8'):
    ln = ln.strip()
    if ln.startswith('## '): sec = ln[3:]
    if ln.startswith('## Проверка'): break
    m = re.match(r'^(RAY|RORY \(YOU\)|DEE|TOM|ALERT): (.+)$', ln)
    if m: n += 1; L.append((f'l{n:03d}', m.group(1).split()[0], m.group(2).replace('…', '... '), sec))
def emo(who, text, sec):
    late = not sec.startswith(('0:27', '1:20'))
    if who == 'ALERT': return 'neutral'
    if who == 'TOM': return 'tired'
    if '!' in text: return 'scared' if who != 'RAY' else 'determined'
    if sec.startswith(('5:30', '11:25', '12:15')): return 'content' if who != 'RAY' else 'calm'
    if sec.startswith(('8:40', '0:00')): return 'scared' if who != 'RAY' else 'tired'
    if who == 'RAY': return 'calm'
    if who == 'DEE': return 'anxious' if late else 'content'
    return ('anxious' if late else 'content')
m = WhisperModel('small.en', device='cpu', compute_type='int8'); out = []; bad = []
for lid, who, text, sec in L:
    e = emo(who, text, sec); p = vglib.synth(f'<emotion value="{e}"/>' + text, V[who], 92 if who in ('ALERT', 'TOM') else 100); dst = f'{lid}.mp3'; shutil.copy(p, dst)
    d = float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]))
    s, _ = m.transcribe(dst, word_timestamps=True); ws = [w for x in s for w in x.words]; hyp = ' '.join(w.word.strip() for w in ws)
    nw = len(re.findall(r"[A-Za-z0-9']+", text)); hw = len(re.findall(r"[A-Za-z0-9']+", hyp))
    if abs(nw - hw) > max(2, nw * .34) or d > nw * .9 + 2.5: bad.append((lid, who, text, hyp, d))
    out.append({'id': lid, 'who': who, 'text': text, 'sec': sec, 'emo': e, 'file': dst, 'dur': round(d, 2), 'words': [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in ws]})
json.dump(out, open('lines.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'реплик,', round(sum(o['dur'] for o in out), 1), 'с речи')
for b in bad: print('ПРОВЕРИТЬ', b[0], b[1], f'{b[4]:.1f}s |', b[2], '=>', b[3])
