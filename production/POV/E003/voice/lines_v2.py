# -*- coding: utf-8 -*-
"""E003 озвучка VoiceGen (Cartesia sonic-3). Каст утвердил Рауан 2026-12-05: Хэнк — Darius, Дев — Corey, Кэл — Allen, диспетчер — Dalton; спасатель — Harlan.
Эмоция и громкость по шкале сцены (script.md v2). Выход: lNNN.mp3 + lines.json (слова с таймкодами, faster-whisper). Запуск: python -X utf8 lines.py"""
import os, sys, json, shutil, subprocess, re
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', '..', 'L007', 'voice_cast'))
import vglib as G
if os.environ.get('VG_OLDKEY'): G.V.KEYFILE = os.path.normpath(os.path.join(D, '..', '..', '..', '..', 'raw', '_secrets', 'voicegen-api-key.old.txt'))   # пакет astral (до 2026-12-16)
V = {'HANK': '23112795-d54e-4560-9568-791a87c30201', 'DEV': '630ed21c-2c5c-41cf-9d82-10a7fd668370', 'YOU': '9287676d-f0cc-423f-ac03-3b3c7242f091',
     'TOPSIDE': '55f006ff-520f-4413-8c01-b37d4555b194', 'RESCUE': 'a892d232-f705-40d7-bc8d-e368b295ec2a'}
def E(e, v=1.0, s=1.0): return f'<emotion value="{e}"/><volume ratio="{v}"/><speed ratio="{s}"/>'
L = [  # (id, кто, эмоция-разметка, текст)
 # 1 последняя смена — тепло
 (1, 'HANK', E('proud', .95, .9), "Forty-one years... Last tag I'll ever hang."),
 (2, 'DEV', E('excited', 1.1, 1.05), "They got you a cake up top! Chocolate."),
 (3, 'HANK', E('affectionate', .85, .92), "[laughter] You weren't supposed to see it."),
 (4, 'DEV', E('joking/comedic', 1.05, 1.05), "Cal still sleeps with the light on, [laughter] so we all got secrets."),
 (5, 'YOU', E('frustrated', .95, 1.0), "One time!"),
 (6, 'HANK', E('contemplative', .9, .9), "Wide end points out. Not for today... For one day."),
 (7, 'HANK', E('confident', 1.0, .98), "And that's our lungs. Fan pushes, pipe breathes. Chamber valve feeds every face on twenty-three."),
 (8, 'DEV', E('joking/comedic', 1.0), "For the museum. [laughter]"),
 # 2 крыша говорит — шёпот → крик
 (9, 'HANK', E('alarmed', .55, .82), "Hear that?"),
 (10, 'YOU', E('confused', .8, .95), "Hear what?"),
 (11, 'HANK', E('anxious', .55, .82), "Roof's talking."),
 (12, 'DEV', E('sarcastic', .95, 1.0), "[laughter] Roof's saying happy retirement."),
 (13, 'HANK', E('angry', 2.0, 1.2), "Back! BACK! NOW!"),
 (14, 'HANK', E('panicked', 1.7, 1.1), "Cal! CAL!"),
 # 3 что у нас есть — боль, расчёт
 (15, 'DEV', E('hurt', .75, .88), "I'm fine... I'm fine. Can't feel my foot... but I'm fine."),
 (16, 'YOU', E('panicked', 1.4, 1.15), "We pull it off—"),
 (17, 'HANK', E('angry', 1.5, 1.08), "Don't touch that rock! Sat on him this long, you yank it, the poison hits his heart."),
 (18, 'HANK', E('resigned', .7, .88), "Line's cut."),
 (19, 'HANK', E('anxious', .7, .85), "Air's not moving. Fan's gone... Hours, not days."),
 (20, 'HANK', E('determined', .95, 1.0), "Three rescuers. One hour each. Walking hard, less. Chamber seven has a phone. Twenty minutes, if the drift's dry."),
 (21, 'HANK', E('affectionate', .8, .88), "One to wear. One to swap."),
 (22, 'YOU', E('anxious', .85, .92), "That leaves you one... Between two."),
 (23, 'HANK', E('sympathetic', .85, .9), "So walk fast."),
 (24, 'YOU', E('scared', .7, .88), "Me? ... Alone?"),
 (25, 'HANK', E('affectionate', .85, .88), "You follow the rope. That's all walking out is."),
 # 4 уход — нежно, по-отцовски
 (26, 'HANK', E('calm', .8, .92), "Mouthpiece in. Nose clip on. Gets hot, hot means it's working. Don't take it out to talk."),
 (27, 'HANK', E('calm', .8, .92), "Mark every turn."),
 (28, 'HANK', E('content', .85, .92), "Three knocks on the pipe. Still breathing."),
 (29, 'DEV', E('happy', .8), "And four?"),
 (30, 'HANK', E('happy', .8, .95), "Four means bring beer."),
 # 7 метка
 (31, 'YOU', E('sad', .45, .85), "Hank..."),
 # 8 камера 7 — паника на одном дыхании
 (32, 'TOPSIDE', E('calm', 1.0), "Seven, who's on?"),
 (33, 'YOU', E('panicked', 1.7, 1.15), "Cal Mercer! Twenty-three! Roof came down at the four face! Hank and Dev are behind it, Dev's leg is pinned, the fan's dead, they've got one rescuer between two!"),
 (34, 'TOPSIDE', E('calm', 1.0, 1.05), "Twenty-three four. Copy. We're—"),
 (35, 'YOU', E('panicked', 1.6, 1.05), "Hello? ... Hello?! HELLO?!"),
 # 10 три стука — смех сквозь слёзы
 (36, 'YOU', E('affectionate', .85, .88), "[laughter] Four... Four means bring beer, Hank. [laughter]"),
 # 11 дни
 (37, 'RESCUE', E('calm', .9, .95), "We got your note, Cal. We're coming for all three."),
 # 12 наверх — тепло, тихо
 (38, 'DEV', E('happy', .9), "Told you. Chocolate."),
 (39, 'HANK', E('content', .8, .88), "Forty-one years and one day."),
 (40, 'HANK', E('content', .75, .88), "You followed the rope."),
 (41, 'YOU', E('sad', .75, .9), "You marked it. In ninety-one."),
 (42, 'HANK', E('calm', .75, .85), "Somebody marked it for me, too. That's the job. You mark it for the next one."),
 # 13 рифма
 (43, 'YOU', E('calm', .8, .88), "Wide end. Points out. Not for today. For one day."),
 # часть 2: Кэл один, говорит сам с собой (глухо, через мундштук)
 (50, 'YOU', E('determined', .8, .9), "Okay. Okay... Let's go."),
 (51, 'YOU', E('scared', .75, .9), "Don't stop. Keep walking. Keep walking."),
 (52, 'YOU', E('panicked', 1.1, 1.08), "Come on... come on. No. No, no, no!"),
 (53, 'YOU', E('scared', .9, .95), "Damn it. I can't see a thing."),
 (54, 'YOU', E('anxious', .8, .9), "Wide end... points out. Wrong way. Wrong way!"),
 (55, 'YOU', E('anxious', .75, .9), "The cart. I passed the cart. Okay... okay."),
 (56, 'YOU', E('anxious', .85, .95), "Chemlight. Hank gave me a chemlight... Where is it... pocket... There!"),
]
from faster_whisper import WhisperModel
M = WhisperModel('small', device='cpu', compute_type='int8'); out = {}
for i, who, emo, text in L:
    try: p = G.synth(emo + text, V[who], take='e003')
    except Exception as ex:   # нет знаков — остаётся прошлый дубль
        old = json.load(open(os.path.join(D, 'lines_v1.json'), encoding='utf8')); out[f'l{i:03d}'] = old[f'l{i:03d}']; shutil.copy(os.path.join(D, 'v1', f'l{i:03d}.mp3'), os.path.join(D, f'l{i:03d}.mp3')); print(f'l{i:03d} старый дубль'); continue
    text = re.sub(r'\[[a-z]+\] ?', '', text).strip()   # метки смеха — не в субтитры
    dst = os.path.join(D, f'l{i:03d}.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse', dst], check=True)
    segs, _ = M.transcribe(dst, language='en', word_timestamps=True)
    words = [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)} for s in segs for w in s.words]
    heard = ' '.join(w['w'] for w in words)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst], capture_output=True, text=True).stdout)
    out[f'l{i:03d}'] = {'who': who, 'text': text, 'dur': round(dur, 2), 'words': words, 'heard': heard}
    print(f'l{i:03d} {who:7} {dur:5.2f}s | {heard}', flush=True)
json.dump(out, open(os.path.join(D, 'lines.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
