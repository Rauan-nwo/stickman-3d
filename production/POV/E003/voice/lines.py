# -*- coding: utf-8 -*-
"""E003 озвучка VoiceGen (Cartesia sonic-3). Каст утвердил Рауан 2026-12-05: Хэнк — Darius, Дев — Corey, Кэл — Allen, диспетчер — Dalton; спасатель — Harlan.
Эмоция и громкость по шкале сцены (script.md v2). Выход: lNNN.mp3 + lines.json (слова с таймкодами, faster-whisper). Запуск: python -X utf8 lines.py"""
import os, sys, json, shutil, subprocess
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', '..', 'L007', 'voice_cast'))
import vglib as G
V = {'HANK': '23112795-d54e-4560-9568-791a87c30201', 'DEV': '630ed21c-2c5c-41cf-9d82-10a7fd668370', 'YOU': '9287676d-f0cc-423f-ac03-3b3c7242f091',
     'TOPSIDE': '55f006ff-520f-4413-8c01-b37d4555b194', 'RESCUE': 'a892d232-f705-40d7-bc8d-e368b295ec2a'}
def E(e, v=1.0, s=1.0): return f'<emotion value="{e}"/><volume ratio="{v}"/><speed ratio="{s}"/>'
L = [  # (id, кто, эмоция-разметка, текст)
 # 1 последняя смена — тепло
 (1, 'HANK', E('content', .9, .92), "Forty-one years. Last tag I'll ever hang."),
 (2, 'DEV', E('happy'), "They got you a cake up top. Chocolate."),
 (3, 'HANK', E('content', .85, .95), "You weren't supposed to see it."),
 (4, 'DEV', E('happy', 1, 1.05), "Cal still sleeps with the light on, so we all got secrets."),
 (5, 'YOU', E('frustrated', .9), "One time."),
 (6, 'HANK', E('calm', .9, .92), "Wide end points out. Not for today. For one day."),
 (7, 'HANK', E('content', .9, .95), "And that's our lungs. Fan pushes, pipe breathes. Chamber valve feeds every face on twenty-three."),
 (8, 'DEV', E('happy', .9), "For the museum."),
 # 2 крыша говорит — шёпот → крик
 (9, 'HANK', E('calm', .6, .85), "Hear that?"),
 (10, 'YOU', E('calm', .8), "Hear what?"),
 (11, 'HANK', E('calm', .6, .85), "Roof's talking."),
 (12, 'DEV', E('sarcastic', .9), "Roof's saying happy retirement."),
 (13, 'HANK', E('scared', 1.7, 1.15), "Back. Back! Now!"),
 (14, 'HANK', E('scared', .8, .95), "Cal. Cal!"),
 # 3 что у нас есть — боль, расчёт
 (15, 'DEV', E('scared', .8, .95), "I'm fine. I'm fine. Can't feel my foot... but I'm fine."),
 (16, 'YOU', E('scared', 1.2, 1.1), "We pull it off—"),
 (17, 'HANK', E('angry', 1.2, 1.05), "Don't touch that rock. Sat on him this long, you yank it, the poison hits his heart."),
 (18, 'HANK', E('sad', .8, .9), "Line's cut."),
 (19, 'HANK', E('scared', .7, .88), "Air's not moving. Fan's gone. Hours, not days."),
 (20, 'HANK', E('calm', .85, .95), "Three rescuers. One hour each. Walking hard, less. Chamber seven has a phone. Twenty minutes, if the drift's dry."),
 (21, 'HANK', E('calm', .85, .92), "One to wear. One to swap."),
 (22, 'YOU', E('scared', .8, .9), "That leaves you one. Between two."),
 (23, 'HANK', E('sad', .8, .9), "So walk fast."),
 (24, 'YOU', E('scared', .7, .9), "Me? ... Alone?"),
 (25, 'HANK', E('calm', .85, .9), "You follow the rope. That's all walking out is."),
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
 (33, 'YOU', E('scared', 1.6, 1.18), "Cal Mercer! Twenty-three! Roof came down at the four face! Hank and Dev are behind it, Dev's leg is pinned, the fan's dead, they've got one rescuer between two!"),
 (34, 'TOPSIDE', E('calm', 1.0, 1.05), "Twenty-three four. Copy. We're—"),
 (35, 'YOU', E('scared', 1.4, 1.1), "Hello? Hello?!"),
 # 10 три стука — смех сквозь слёзы
 (36, 'YOU', E('sad', .7, .85), "Four means bring beer, Hank."),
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
]
from faster_whisper import WhisperModel
M = WhisperModel('small', device='cpu', compute_type='int8'); out = {}
for i, who, emo, text in L:
    p = G.synth(emo + text, V[who], take='e003')
    dst = os.path.join(D, f'l{i:03d}.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse', dst], check=True)
    segs, _ = M.transcribe(dst, language='en', word_timestamps=True)
    words = [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)} for s in segs for w in s.words]
    heard = ' '.join(w['w'] for w in words)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst], capture_output=True, text=True).stdout)
    out[f'l{i:03d}'] = {'who': who, 'text': text, 'dur': round(dur, 2), 'words': words, 'heard': heard}
    print(f'l{i:03d} {who:7} {dur:5.2f}s | {heard}', flush=True)
json.dump(out, open(os.path.join(D, 'lines.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
