# E001 v2 «The Temperature Won't Stop Dropping»: озвучка VoiceGen (каст утверждён 2026-12-03) + проверка whisper -> lines.json
import os, sys, json, shutil, subprocess, re
sys.path.insert(0, r'C:/dev/projects/youtube-video/production/L007/voice_cast'); import vglib
from faster_whisper import WhisperModel
V = {'RORY': '630ed21c-2c5c-41cf-9d82-10a7fd668370', 'RAY': 'db69127a-dbaf-4fa9-b425-2fe67680c348', 'DEE': '5abd2130-146a-41b1-bcdb-974ea8e19f56', 'ALERT': '83ae58a1-7e97-4b94-b03f-e4cc0a10d8af'}
L = [
 ('h1', 'RAY', 'determined', "Forty seconds. After that it's ten degrees colder, and that door has cost us more heat than we can make back."),
 ('h2', 'RORY', 'anxious', "And if it takes fifty?"),
 ('h3', 'RAY', 'calm', "Then I'm carrying two of you."),
 ('a1', 'DEE', 'content', "Ring it up. I've earned gum."),
 ('a2', 'RAY', 'content', "You've earned a broom."),
 ('a3', 'RORY', 'content', "Dollar twenty-nine. No employee discount for attitude."),
 ('a4', 'DEE', 'happy', "Then I'm paying in attitude."),
 ('a5', 'RAY', 'calm', "Twenty-three years of night shifts. You know what never happens at midnight?"),
 ('a6', 'RORY', 'content', "Customers."),
 ('a7', 'RAY', 'content', "I stand corrected."),
 ('b1', 'RAY', 'curious', "Huh."),
 ('b2', 'RORY', 'curious', "What?"),
 ('b3', 'RAY', 'curious', "It was four below when I clocked in."),
 ('b4', 'RORY', 'confused', "Minus twenty-seven. The app's broken."),
 ('b5', 'RAY', 'calm', "Then so's the window."),
 ('b6', 'DEE', 'content', "It's December in Hollis. It's supposed to be cold."),
 ('b7', 'RAY', 'anxious', "Cold, sure. Not falling. You can watch that number move."),
 ('c1', 'ALERT', 'neutral', "Emergency alert. Hollis County. Extreme cold. Temperatures may reach one hundred forty-eight below zero by morning. Go to the nearest public shelter now, or stay indoors. Do not travel"),
 ('c2', 'RORY', 'confused', "A hundred forty-eight below. That's not a real number."),
 ('c3', 'RAY', 'calm', "Coldest this country ever measured was eighty below. Alaska, nineteen seventy-one."),
 ('c4', 'DEE', 'determined', "Shelter's the high school. Ten minutes. I'm going."),
 ('c5', 'RAY', 'calm', "Ten minutes in what?"),
 ('c6', 'DEE', 'angry', "In my car, Ray."),
 ('c7', 'RORY', 'anxious', "It won't go through. Everybody's calling everybody."),
 ('d1', 'RAY', 'calm', "That's a diesel. It's turning to wax in the lines."),
 ('d2', 'RAY', 'anxious', "Don't run. Don't run, don't run."),
 ('d3', 'RORY', 'scared', "He's sitting down. Why is he just sitting down?"),
 ('d4', 'RAY', 'calm', "The cold won't freeze your lungs. It makes you cough till you can't stand. Nose, not mouth. Slow."),
 ('d5', 'DEE', 'sad', "My car's the same age as his."),
 ('e1', 'RAY', 'calm', "Wet glove on cold steel. It sticks. Don't touch that handle with anything you want to keep."),
 ('e2', 'RORY', 'content', "Noted. Keeping my skin."),
 ('e3', 'RAY', 'determined', "Scarves. Aisle five. Two of everything. Walk, don't run."),
 ('f1', 'RAY', 'calm', "In through the nose. Slow. And you count out loud, so I can hear you're still thinking."),
 ('f2', 'DEE', 'anxious', "And if you two don't come back?"),
 ('f3', 'RAY', 'calm', "Then you close this door, and you keep what heat you've got."),
 ('f4', 'DEE', 'angry', "That's a terrible plan."),
 ('f5', 'RAY', 'tired', "Thirty winters pulling people off a mountain. Every plan is terrible. You pick the one you can do twice."),
 ('g1', 'DEE', 'anxious', "That's the roof units. Power's dropping. The heat just died."),
 ('g2', 'RAY', 'calm', "She's right. Every second that door's open, we lose what's left."),
 ('g3', 'RORY', 'anxious', "He's moving, Ray."),
 ('g4', 'RAY', 'sad', "He is."),
 ('g5', 'RAY', 'determined', "Forty seconds. After that it's ten degrees colder, and that door has cost us more heat than we can make back."),
 ('g6', 'RORY', 'anxious', "And if it takes fifty?"),
 ('g7', 'RAY', 'calm', "Then I'm carrying two of you. Your call, kid. I'm not making it for you."),
]
m = WhisperModel('small.en', device='cpu', compute_type='int8'); out = []; bad = 0
NUM = {'forty': '40', 'fifty': '50', 'ten': '10', 'two': '2', 'four': '4', 'eighty': '80', 'thirty': '30', 'five': '5'}
norm = lambda s: [NUM.get(w, w) for w in re.sub(r"[^a-z0-9 ]", ' ', s.lower().replace('twenty-three', '23').replace('twenty-seven', '27').replace('twenty-nine', '29').replace('one hundred forty-eight', '148').replace('a hundred forty-eight', '148').replace('nineteen seventy-one', '1971').replace('dollar', '$1').replace("'", '')).split()]
for lid, who, emo, text in L:
    p = vglib.synth(f'<emotion value="{emo}"/>' + text, V[who], 92 if who == 'ALERT' else 100); dst = f'{lid}.mp3'; shutil.copy(p, dst)
    d = float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]))
    s, _ = m.transcribe(dst, word_timestamps=True); ws = [w for x in s for w in x.words]; hyp = ' '.join(w.word.strip() for w in ws)
    a, b = norm(text), norm(hyp); miss = [w for w in a if w not in b and len(w) > 2]
    if len(miss) > 1: bad += 1; print('ПРОВЕРИТЬ', lid, miss, '|', hyp)
    out.append({'id': lid, 'who': who, 'text': text, 'emo': emo, 'file': dst, 'dur': round(d, 2), 'words': [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in ws]})
json.dump(out, open('lines.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'реплик,', round(sum(o['dur'] for o in out), 1), 'с речи; под вопросом:', bad)
