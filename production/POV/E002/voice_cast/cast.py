# Пробы голосов E002: кандидаты на роль, реплики из сценария -> samples/ + cast_reel.mp3
import os, sys, shutil, subprocess
sys.path.insert(0, r'C:/dev/projects/youtube-video/production/L007/voice_cast'); import vglib
os.makedirs('samples', exist_ok=True)
ROLES = {
 'sam': ('<emotion value="scared"/>Marco\'s on sixty-five. He\'s stuck. ... I\'m going. You don\'t have to.', [
   ('Henry', '87286a8d-7ea7-4235-a41a-dd9fa6630feb'), ('Keith', '9fa83ce3-c3a8-4523-accc-173904582ced'), ('Carson', '86e30c1d-714b-4074-a1f2-1cb6b552fb49')]),
 'theo': ('<emotion value="calm"/>Stop. Back of your hand. Not the palm. ... Every closed door is a wall the smoke has to beat.', [
   ('Martin', 'dcddf1f4-b114-4b5d-9158-895cbba0e406'), ('Rupert', '0ad65e7f-006c-47cf-bd31-52279d487913'), ('Luke', '8e14933d-ecd7-402b-9505-795130d69b35')]),
 'dana': ('<emotion value="angry"/>Stay? In a burning building? ... Four hundred dollars. I\'m not leaving them.', [
   ('Jacqueline', '9626c31c-bec5-4cca-baa8-f8ba9e84c8bc'), ('Bethany', 'f9846bf1-f1df-4502-b07d-d1d6bfe7a107'), ('Danica', '8d221fd0-24b1-4b60-abb2-6f383f299272')]),
 'marco': ('<emotion value="content"/>Took you long enough. ... Bagel. It\'s a little smoked.', [
   ('Cory', '41468051-3a85-4b68-92ad-64add250d369'), ('Parker', '30894953-bcce-41fe-892c-15ce19c843ff')]),
 'nine11': ('<emotion value="calm"/>Nine-one-one. What\'s your emergency? ... Then stay where you are. Close every door.', [
   ('Paige', '86faee7e-bf54-4293-bd90-076138544609'), ('Simone', 'aedba0db-d65d-408e-b146-72f62c2ce30c'), ('Skylar', 'db6b0ed5-d5d3-463d-ae85-518a07d3c2b4')]),
 'reyes': ('<emotion value="determined"/>This stair\'s filling below sixty-six. Somebody wedged a door. Cross over at seventy. Take B.', [
   ('Derek', '68fb6747-b6ea-4c44-a18e-4e29921424d3'), ('Steve', 'f96dc0b1-7900-4894-a339-81fb46d515a7')]),
}
lst = []
for role, (text, cands) in ROLES.items():
    for name, vid in cands:
        out = f'samples/{role}__{name}.mp3'
        if not os.path.exists(out): shutil.copy(vglib.synth(text, vid, 100), out)
        lst.append(out); print(out)
with open('list.txt', 'w') as f:
    for o in lst: f.write(f"file 'silence.mp3'\nfile '{o}'\n")
subprocess.run(['ffmpeg', '-v', '0', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '0.8', '-q:a', '4', 'silence.mp3'], check=True)
subprocess.run(['ffmpeg', '-v', '0', '-y', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-ar', '44100', '-ac', '1', 'cast_reel.mp3'], check=True)
t = 0.0
with open('reel_times.txt', 'w', encoding='utf8') as f:
    for o in lst:
        d = float(subprocess.run(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', o], capture_output=True, text=True).stdout or 0); t += .8
        f.write(f'{int(t // 60)}:{t % 60:04.1f}  {os.path.basename(o)[:-4]}\n'); t += d
print('reel ok')
