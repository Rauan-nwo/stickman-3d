# E002 v2 «отец и сын»: реплики прямо из ../script_v2.md, озвучка VoiceGen, проверка whisper -> lines.json. Готовые файлы не переозвучиваются.
# Каст: Сэм — Henry, Тео — Rupert, Дана — Jacqueline, 911 — Paige, Рейес — Steve (утверждены 2026-12-04); Миа — Connie +4 полутона (детского голоса в каталоге нет); Роза — Kira.
import os, sys, json, shutil, subprocess, re
sys.path.insert(0, r'C:/dev/projects/youtube-video/production/L007/voice_cast'); import vglib
from faster_whisper import WhisperModel
V = {'SAM': '87286a8d-7ea7-4235-a41a-dd9fa6630feb', 'THEO': '0ad65e7f-006c-47cf-bd31-52279d487913', 'DANA': '9626c31c-bec5-4cca-baa8-f8ba9e84c8bc',
     '911': '86faee7e-bf54-4293-bd90-076138544609', 'REYES': 'f96dc0b1-7900-4894-a339-81fb46d515a7', 'MIA': '8d8ce8c9-44a4-46c4-b10f-9a927b99a853', 'ROSA': '57dcab65-68ac-45a6-8480-6c4c52ec1cd1'}
# ElevenLabs (с 2026-12-04, VoiceGen лежал): готовые голоса каталога, модель eleven_v3 с тегами эмоций
EL = {'SAM': 'bIHbv24MWmeRgasZH58o', 'THEO': 'pqHfZKP75CvOlQylNhV4', 'DANA': 'EXAVITQu4vr4xnSDxMaL', '911': 'hpp4J3VqNfWAUOO0d1Us', 'REYES': 'nPczCjzI2devNBz1zQrb', 'MIA': 'cgSgspJ2msm6clMCkdW9', 'ROSA': 'XrExE9yKIg1WjnnlVkGX'}
TAG = {'content': 'warmly', 'anxious': 'nervously', 'calm': 'calmly', 'determined': 'firmly', 'angry': 'angry', 'scared': 'scared', 'tired': 'tired', 'sad': 'sad', 'excited': 'excited', 'neutral': ''}
import urllib.request
# режиссура голоса (ElevenLabs v3): номер реплики -> (пометки, текст для исполнения или None). Субтитры остаются по сценарию.
PERF = {4: ('[teasing]', None), 7: ('[annoyed sigh]', "Dad... Nobody cares."), 8: ('[quietly, hurt]', None), 9: ('[horrified whisper]', "Sixty... That's floor sixty."),
 12: ('[panicked, fast]', "Calder Tower! Fire on sixty. We're on eighty!"), 14: ('[nervous]', None), 17: ('[frustrated]', "We just... sit here?!"), 20: ('[small scared voice]', None),
 23: ('[sniffles]', None), 26: ('[angry]', "When is that?!"), 28: ('[shouting, angry]', "Dad! She's a KID!"), 29: ('[quietly, ashamed]', None), 31: ('[determined]', None), 32: ('[firm]', None),
 33: ('[bitter, shouting after them]', "Call me when you're both DEAD!"), 36: ('[breathless, scared]', None), 37: ('[breathless, firm]', None), 38: ('[breathless, angry]', None),
 40: ('[angry, breathless]', None), 41: ('[breathless, tired]', None), 42: ('[shouting]', "Yeah?! Did any of them have a kid on sixty-five?!"), 43: ('[urgent, muffled]', None), 46: ('[urgent]', None),
 47: ('[shouting, outraged]', "He's going UP?! What the hell?!"), 53: ('[laughs in disbelief]', "You brought the dumplings? Into a FIRE? Are you out of your mind?!"), 54: ('[chuckles warmly]', None),
 57: ('[softly, emotional]', None), 58: ('[panicked]', "Windows! It's climbing the outside!"), 59: ('[coughing, scared]', None), 60: ('[coughing, tired]', None), 61: ('[coughing, firm]', None),
 62: ('[muffled, coughing]', None), 63: ('[coughing, whispering]', None), 64: ('[scared, calling out]', "Dad?"), 65: ('[screaming]', "DAAAD!"), 66: ('[weak, coughing]', None),
 67: ('[crying, panicked]', None), 69: ('[weak, gentle]', None), 70: ('[crying]', "No... No! I'm not leaving you here!"), 71: ('[weak, smiling]', None), 72: ('[crying]', None), 73: ('[softly]', None),
 74: ('[crying, whispering]', "Right behind me... You promised."), 75: ('[shouting]', "Mia?! MIAAA!"), 76: ('[timid]', None), 85: ('[crying, panicked]', "I don't! I never listened!"), 86: ('[weak, gentle]', None),
 91: ('[steady, breathless]', None), 93: ('[clear, urgent]', None), 96: ('[voice breaking]', None), 99: ('[excited, shouting]', "They see us! They SEE us!"), 100: ('[softly]', None),
 101: ('[holding back tears]', None), 102: ('[shouting through a door]', "Fire department! Sixty-five twelve! How many?!"), 103: ('[shouting, relieved]', "Two! TWO of us!"), 104: ('[desperate, fast]', None),
 105: ('[gently]', None), 110: ('[screaming, crying]', "MIAAA!"), 111: ('[stunned, crying]', None), 112: ('[tired, warm]', None), 113: ('[laughing through tears]', None), 119: ('[chuckles]', None), 120: ('[warm, smiling]', None)}
def el_synth(text, who, e, dst, n=0):
    key = open(r'C:/dev/projects/youtube-video/raw/_secrets/voice-api-key.txt').read().strip()
    body = json.dumps({'text': (PERF[n][0] + ' ' + (PERF[n][1] or text)) if n in PERF else ((f'[{TAG[e]}] ' if TAG.get(e) else '') + text), 'model_id': 'eleven_v3', 'voice_settings': {'stability': .5}}).encode()
    rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{EL[who]}?output_format=mp3_44100_128', body, {'xi-api-key': key, 'Content-Type': 'application/json'})
    open(dst, 'wb').write(urllib.request.urlopen(rq, timeout=120).read())
CHILD = 1.19   # +4 полутона вместе с формантами: взрослый голос -> ребёнок
L, sec, n = [], '', 0
for ln in open('../script_v2.md', encoding='utf-8'):
    ln = ln.strip()
    if ln.startswith('## Что поменялось'): break
    if ln.startswith('## '): sec = ln[3:]
    m = re.match(r'^(SAM \(YOU\)|THEO|DANA|MIA|911|REYES|ROSA): (.+)$', ln)
    if m: n += 1; L.append((f'l{n:03d}', m.group(1).split()[0], m.group(2).replace('…', '... ').replace('—', ', '), sec))
# эмоция: по сцене (план чувств сценария) и по самой реплике
SEC = {'0:00': {'*': 'content'}, '0:50': {'*': 'anxious', '911': 'calm', 'MIA': 'content', 'THEO': 'calm'}, '2:20': {'*': 'determined', 'DANA': 'angry'},
       '2:35': {'*': 'determined', 'SAM': 'angry'}, '4:10': {'*': 'content'}, '5:40': {'*': 'determined'}, '5:55': {'*': 'scared', 'THEO': 'tired'}, '7:05': {'*': 'sad'},
       '7:20': {'*': 'anxious', 'MIA': 'content', 'THEO': 'tired'}, '8:25': {'*': 'determined', 'MIA': 'content', '911': 'calm'}, '9:40': {'*': 'sad', 'MIA': 'content', 'REYES': 'calm'},
       '10:20': {'*': 'content', 'ROSA': 'scared', 'THEO': 'tired'}}
OVR = {"Dad. Nobody cares.": 'angry', "He's going up. What the hell?!": 'angry', "You brought the dumplings? Into a fire? Are you out of your mind?!": 'excited', "Sixty. That's floor sixty.": 'scared', "The procedure says we stay.": 'tired', "Dad. She's a kid.": 'angry', "Then you carry one.": 'sad',
       "Windows. It's climbing the outside.": 'scared', "Somebody opened a door. The pressure's gone.": 'anxious', "Sixty-five is the next way in. Two flights.": 'tired',
       "That's all I ever wanted. One person. One thing.": 'sad', "They see us!": 'excited', "Two! Two of us!": 'excited', "They're cold.": 'sad', "...Dad.": 'sad', "Dad?": 'scared', "DAD!": 'scared',
       "There is now.": 'sad', "Right behind me. You promised.": 'sad', "...Yeah. He's right behind me.": 'sad', "I'll bring people.": 'content', "Call me when you're both dead.": 'angry'}
def emo(who, text, sec):
    if text in OVR: return OVR[text]
    for k, d in SEC.items():
        if sec.startswith(k): return d.get(who, d['*'])
    return 'neutral'
def child(src, dst): subprocess.run(['ffmpeg', '-v', '0', '-y', '-i', src, '-af', f'asetrate=44100*{CHILD},aresample=44100,atempo={1 / CHILD:.4f}', '-q:a', '2', dst], check=True)
if len(sys.argv) > 1 and sys.argv[1] == 'miatest':   # проба голоса девочки: 3 голоса × 2 высоты
    for nm, vid in [('Connie', V['MIA']), ('Cathy', 'e8e5fffb-252c-436d-b842-8879b84445b6'), ('Kira', '57dcab65-68ac-45a6-8480-6c4c52ec1cd1')]:
        raw = vglib.synth('<emotion value="content"/>Is this the fire man? Mom said call the number on the card. It smells like a toaster.', vid, 100)
        for k in (1.19, 1.26): CHILD = k; child(raw, f'mia_test/{nm}_{int(round((k - 1) * 100))}.mp3')
    sys.exit()
m = WhisperModel('small.en', device='cpu', compute_type='int8'); out = []; bad = []
for lid, who, text, sec in L:
    e = emo(who, text, sec); dst = f'{lid}.mp3'
    if not os.path.exists(dst):
        p = f'_raw_{lid}.mp3'; el_synth(text, who, e, p, int(lid[1:]))
        if who == 'MIA': child(p, dst)
        else: shutil.copy(p, dst)
        os.remove(p)
    d = float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]))
    s, _ = m.transcribe(dst, word_timestamps=True); ws = [w for x in s for w in x.words]; hyp = ' '.join(w.word.strip() for w in ws)
    nw = len(re.findall(r"[A-Za-z0-9']+", text)); hw = len(re.findall(r"[A-Za-z0-9']+", hyp))
    if abs(nw - hw) > max(2, nw * .34) or d > nw * .9 + 2.5: bad.append((lid, who, text, hyp, d))
    out.append({'id': lid, 'who': who, 'text': text, 'sec': sec, 'emo': e, 'file': dst, 'dur': round(d, 2), 'words': [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in ws]})
json.dump(out, open('lines.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'реплик,', round(sum(o['dur'] for o in out), 1), 'с речи')
for b in bad: print('ПРОВЕРИТЬ', b[0], b[1], f'{b[4]:.1f}s |', b[2], '=>', b[3])
