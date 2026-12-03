# Все реплики E001 (утверждённый каст 2026-12-03): озвучка VoiceGen + проверка whisper -> lines.json
import os, sys, json, shutil, subprocess
sys.path.insert(0, r'C:/dev/projects/youtube-video/production/L007/voice_cast'); import vglib
V = {'RORY': '630ed21c-2c5c-41cf-9d82-10a7fd668370', 'RAY': 'db69127a-dbaf-4fa9-b425-2fe67680c348', 'DEE': '5abd2130-146a-41b1-bcdb-974ea8e19f56',
     'MOM': '9329fbdb-e285-4fba-95ec-592e15f14476', 'ALERT': '83ae58a1-7e97-4b94-b03f-e4cc0a10d8af'}
L = [
 ('a01', 'ALERT', 'neutral', "Extreme cold warning. Temperatures are falling faster than"),
 ('r01', 'RORY', 'confused', "That's... not a real number."),
 ('y01', 'RAY', 'calm', "Twenty-three years of night shifts. You know what never happens at midnight?"),
 ('r02', 'RORY', 'content', "Customers."),
 ('y02', 'RAY', 'content', "Customers. You're learning."),
 ('d01', 'DEE', 'content', "Ray, the freezer's making that noise again."),
 ('y03', 'RAY', 'calm', "That freezer's older than you, Dee. Kick it."),
 ('d02', 'DEE', 'happy', "Kicked it. It kicked back."),
 ('y04', 'RAY', 'curious', "Huh."),
 ('r03', 'RORY', 'curious', "What?"),
 ('y05', 'RAY', 'curious', "The parking lot lights. They're... fogging. From the outside."),
 ('r04', 'RORY', 'confused', "Is that guy okay? He's just... standing there."),
 ('y06', 'RAY', 'calm', "Been standing there since I looked. Hasn't moved."),
 ('r05', 'RORY', 'content', "Maybe he forgot where he parked."),
 ('y07', 'RAY', 'sad', "His keys are in the door, kid."),
 ('r06', 'RORY', 'anxious', "I'm calling nine one one."),
 ('r07', 'RORY', 'anxious', "No signal. That's... we're in town, there's always signal."),
 ('y08', 'RAY', 'calm', "Don't touch the doors."),
 ('r08', 'RORY', 'confused', "Why?"),
 ('y09', 'RAY', 'content', "Because I'm about to, and I want one of us to have fingers."),
 ('y10', 'RAY', 'tired', "Okay. We're not going out the front."),
 ('a02', 'ALERT', 'neutral', "Shelter in place. Do not open doors or windows. Do not go outside for any reason. Do not answer"),
 ('r09', 'RORY', 'anxious', "Do not answer what?"),
 ('y11', 'RAY', 'calm', "The phone? The door? Doesn't say."),
 ('y12', 'RAY', 'scared', "It comes in where it's open."),
 ('r10', 'RORY', 'anxious', "It? It's weather, Ray."),
 ('y13', 'RAY', 'calm', "Weather doesn't aim."),
 ('y14', 'RAY', 'anxious', "Dee. Dee, come up front. Now."),
 ('y15', 'RAY', 'anxious', "Dee."),
 ('r11', 'RORY', 'anxious', "The freezer. She was at the freezer."),
 ('y16', 'RAY', 'calm', "Walk. Don't run. Running makes noise."),
 ('r12', 'RORY', 'scared', "Noise for who?"),
 ('d03', 'DEE', 'sad', "Rory? Is that you? I'm outside. Around the front. I'm so cold."),
 ('r13', 'RORY', 'scared', "She's outside? How is she outside?"),
 ('y17', 'RAY', 'sad', "The loading door. When I opened it."),
 ('r14', 'RORY', 'angry', "For two seconds!"),
 ('y18', 'RAY', 'sad', "Long enough."),
 ('y19', 'RAY', 'scared', "Freezer. Now."),
 ('y20', 'RAY', 'tired', "Freezer's warmer than the store. That's a first."),
 ('r15', 'RORY', 'tired', "You said twenty-three years nothing happens at midnight."),
 ('y21', 'RAY', 'content', "I said customers don't."),
 ('r16', 'RORY', 'sad', "My mom's alone at home."),
 ('y22', 'RAY', 'calm', "Then your mom's smart, and she's staying in. Like us."),
 ('m01', 'MOM', 'anxious', "Rory? Rory, can you hear me"),
 ('r17', 'RORY', 'scared', "Mom! Mom, are you okay? Stay inside, don't open"),
 ('m02', 'MOM', 'scared', "Listen to me. Stay where you are. Don't let anyone in. Even if it sounds like me."),
 ('r18', 'RORY', 'scared', "What? Mom"),
 ('d04', 'DEE', 'sad', "Rory? It's me. Please. It's so cold. Let me in."),
 ('d05', 'DEE', 'sad', "Let me in."),
 ('y23', 'RAY', 'scared', "Don't."),
 ('y24', 'RAY', 'determined', "Store's got food for a month and a back room with no windows. We lock this place down. Tonight."),
 ('r19', 'RORY', 'determined', "My mom is out there. Ten minutes on foot. I can make it before it gets worse."),
 ('y25', 'RAY', 'calm', "You heard her. Don't let anyone in. Doesn't say anything about going out."),
]
WHISPER = {'y15', 'y19', 'y16', 'r12', 'y23'}
out = []
for lid, who, emo, text in L:
    tag = f'<emotion value="{emo}"/>' + ('<volume ratio="0.6"/>' if lid in WHISPER else '')
    p = vglib.synth(tag + text, V[who], 92 if who == 'ALERT' else 100)
    dst = f'{lid}.mp3'; shutil.copy(p, dst)
    d = float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]))
    out.append({'id': lid, 'who': who, 'text': text, 'emo': emo, 'file': dst, 'dur': round(d, 2)})
json.dump(out, open('lines.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'реплик, всего', round(sum(o['dur'] for o in out), 1), 'с')
