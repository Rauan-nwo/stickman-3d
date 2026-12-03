import sys, json, shutil, subprocess
sys.path.insert(0, r'C:/dev/projects/youtube-video/production/L007/voice_cast'); import vglib
from faster_whisper import WhisperModel
V = {'RORY': '630ed21c-2c5c-41cf-9d82-10a7fd668370', 'RAY': 'db69127a-dbaf-4fa9-b425-2fe67680c348', 'DEE': '5abd2130-146a-41b1-bcdb-974ea8e19f56'}
X = [('r25', 'RORY', 'content', "Dee, if the freezer wins, I'm not doing your shift."),
     ('d06', 'DEE', 'happy', "If the freezer wins, I'm haunting this store forever."),
     ('r20', 'RORY', 'scared', "Your glove. Ray, it took your glove."),
     ('y26', 'RAY', 'calm', "Twenty below takes skin. Whatever this is took wool. I'll take the trade."),
     ('r24', 'RORY', 'anxious', "Phone's at thirty-one percent."),
     ('y30', 'RAY', 'calm', "Then stop checking the time. It's always midnight now."),
     ('r21', 'RORY', 'curious', "You did this before? Like... rescue stuff?"),
     ('y27', 'RAY', 'calm', "Thirty winters on the mountain. First rule: you count your people. Every hour. Out loud."),
     ('r22', 'RORY', 'tired', "Okay. One. Two."),
     ('y28', 'RAY', 'calm', "Two. And Dee makes three, when we find her."),
     ('r23', 'RORY', 'sad', "If it's her."),
     ('y29', 'RAY', 'sad', "Yeah. If it's her.")]
L = json.load(open('lines.json', encoding='utf-8')); have = {l['id'] for l in L}
m = WhisperModel('small.en', device='cpu', compute_type='int8')
for lid, who, emo, text in X:
    if lid in have: continue
    p = vglib.synth(f'<emotion value="{emo}"/>' + text, V[who], 100); dst = f'{lid}.mp3'; shutil.copy(p, dst)
    d = float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]))
    s, _ = m.transcribe(dst, word_timestamps=True); ws = [w for x in s for w in x.words]
    print(lid, round(d, 2), '|', ' '.join(w.word.strip() for w in ws))
    L.append({'id': lid, 'who': who, 'text': text, 'emo': emo, 'file': dst, 'dur': round(d, 2), 'words': [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in ws]})
json.dump(L, open('lines.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
