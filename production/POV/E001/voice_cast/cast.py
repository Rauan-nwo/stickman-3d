# Пробы голосов E001: по 3 кандидата на роль, реплика из сценария -> samples/ + cast_reel.mp3
import os, sys, shutil, subprocess
sys.path.insert(0, r'C:/dev/projects/youtube-video/production/L007/voice_cast'); import vglib
os.makedirs('samples', exist_ok=True)
ROLES = {
 'rory': ("<emotion value=\"anxious\"/>No signal. That's — we're in town, there's always signal. ... Do not answer what?", [
   ('Corey', '630ed21c-2c5c-41cf-9d82-10a7fd668370'), ('Henry', '87286a8d-7ea7-4235-a41a-dd9fa6630feb'), ('Keith', '9fa83ce3-c3a8-4523-accc-173904582ced')]),
 'ray': ("<emotion value=\"calm\"/>Twenty-three years of night shifts. You know what never happens at midnight? ... Weather doesn't aim.", [
   ('Clint', 'db69127a-dbaf-4fa9-b425-2fe67680c348'), ('Griffin', 'c99d36f3-5ffd-4253-803a-535c1bc9c306'), ('Harlan', 'a892d232-f705-40d7-bc8d-e368b295ec2a')]),
 'dee': ("<emotion value=\"sad\"/>Rory? It's me. Please. It's so cold. Let me in.", [
   ('Kira', '57dcab65-68ac-45a6-8480-6c4c52ec1cd1'), ('Jo', '5abd2130-146a-41b1-bcdb-974ea8e19f56'), ('Madison', 'a5def41e-2e73-433f-92f7-5f1d99fef05d')]),
 'mom': ("<emotion value=\"scared\"/>Listen to me. Stay where you are. Don't let anyone in. Even if it sounds like me.", [
   ('Rory-mother', '9329fbdb-e285-4fba-95ec-592e15f14476'), ('Janet', '58fbaf73-d7de-4e82-a6b3-118180e7057c'), ('Marian', '26403c37-80c1-4a1a-8692-540551ca2ae5')]),
 'alert': ("<emotion value=\"neutral\"/>Shelter in place. Do not open doors or windows. Do not go outside for any reason. Do not answer", [
   ('Allen', '9287676d-f0cc-423f-ac03-3b3c7242f091'), ('Eden', '83ae58a1-7e97-4b94-b03f-e4cc0a10d8af')]),
}
lst = []
for role, (text, cands) in ROLES.items():
    for name, vid in cands:
        p = vglib.synth(text, vid, 100); out = f'samples/{role}__{name}.mp3'; shutil.copy(p, out); lst.append(out); print(out)
# сводка: перед каждым сэмплом 0.8 с тишины
with open('list.txt', 'w') as f:
    for o in lst: f.write(f"file 'silence.mp3'\nfile '{o}'\n")
subprocess.run(['ffmpeg', '-v', '0', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '0.8', '-q:a', '4', 'silence.mp3'], check=True)
subprocess.run(['ffmpeg', '-v', '0', '-y', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-ar', '44100', '-ac', '1', 'cast_reel.mp3'], check=True)
print('reel ok')
