import subprocess
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8'); t = 0
for line in open('list.txt'):
    if 'samples/' not in line: continue
    f = line.split("'")[1]; d = float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
    s, _ = m.transcribe(f); txt = ' '.join(x.text.strip() for x in s)
    print(f'{int((t + .8) // 60)}:{(t + .8) % 60:04.1f}  {f[8:]:22s} {d:4.1f}s | {txt[:110]}'); t += .8 + d
