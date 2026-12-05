# -*- coding: utf-8 -*-
"""E003 озвучка VoiceGen (Cartesia sonic-3). Каст утвердил Рауан 2026-12-05: Хэнк — Darius, Дев — Corey, Кэл — Allen, диспетчер — Dalton; спасатель — Harlan.
Эмоция и громкость по шкале сцены (script.md v2). Выход: lNNN.mp3 + lines.json (слова с таймкодами, faster-whisper). Запуск: python -X utf8 lines.py"""
import os, sys, json, shutil, subprocess, re
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', '..', 'L007', 'voice_cast'))
import vglib as G
if os.environ.get('VG_OLDKEY'): G.V.KEYFILE = os.path.normpath(os.path.join(D, '..', '..', '..', '..', 'raw', '_secrets', 'voicegen-api-key.old.txt'))   # пакет astral (до 2026-12-16)
# 2026-12-05 Рауан: «звучит как ИИ» → живые голоса по рисунку (ElevenLabs-каталог через VoiceGen, модель sonic-preview); прошлый каст — lines_v2.py
V = {'HANK': 'Q4oILuo4P8VeXtE6FMLI',   # Matthew Schmitz — Warm Mountain Man: пожилой, тёплый, с песком в голосе
     'DEV': '4m3xt3xfssayzO1e9shv',    # Mr. Pete — laid back Southern: шутник, говорит вразвалку
     'YOU': '6IwYbsNENZgAB1dtBZDp',    # Jett — молодой, с хрипотцой
     'TOPSIDE': '55f006ff-520f-4413-8c01-b37d4555b194', 'RESCUE': 'a892d232-f705-40d7-bc8d-e368b295ec2a'}
SRC = {'HANK': 'elevenlabs', 'DEV': 'elevenlabs', 'YOU': 'elevenlabs', 'TOPSIDE': 'cartesia', 'RESCUE': 'cartesia'}
MODEL = {'TOPSIDE': 'sonic-3.6', 'RESCUE': 'sonic-3.6'}   # остальные — sonic-preview (живее)
def E(e, v=1.0, s=1.0): return f'<emotion value="{e}"/><volume ratio="{v}"/><speed ratio="{s}"/>'
def B(sec): return f'<break time="{sec}s"/>'
# эмоция может меняться внутри реплики (E(...) посреди текста) — как у живого человека: начал с одного, сорвался в другое
L = [  # (id, кто, разметка-начала, текст с внутренней разметкой)
 # 1 последняя смена — тепло, подначки
 (1, 'HANK', E('proud', .95, .88), "Forty-one years." + B(.5) + E('content', .85, .85) + "Last tag I'll ever hang."),
 (2, 'DEV', E('excited', 1.1, 1.05), "They got you a cake up top!" + B(.2) + E('joking/comedic', 1.05, 1.0) + "Chocolate."),
 (3, 'HANK', E('affectionate', .85, .92), "[laughter] You weren't supposed to see it."),
 (4, 'DEV', E('joking/comedic', 1.05, 1.05), "Cal still sleeps with the light on," + B(.15) + "[laughter] so we all got secrets."),
 (5, 'YOU', E('frustrated', 1.0, 1.08), "One time! [laughter]"),
 (6, 'HANK', E('contemplative', .85, .88), "Wide end points out." + B(.4) + "Not for today..." + B(.3) + E('affectionate', .8, .85) + "For one day."),
 (7, 'HANK', E('confident', 1.0, .98), "And that's our lungs." + B(.25) + "Fan pushes, pipe breathes." + B(.2) + "Chamber valve feeds every face on twenty-three."),
 (8, 'DEV', E('joking/comedic', 1.0), "For the museum. [laughter]"),
 # 2 крыша говорит — шёпот → крик
 (9, 'HANK', E('alarmed', .5, .8), "Hear that?"),
 (10, 'YOU', E('confused', .75, .95), "Hear... what?"),
 (11, 'HANK', E('scared', .5, .8), "Roof's talking."),
 (12, 'DEV', E('sarcastic', .95, 1.0), "[laughter] Roof's saying" + B(.1) + "happy retirement."),
 (13, 'HANK', E('angry', 2.0, 1.25), "Back!" + B(.05) + "BACK!" + B(.05) + "NOW!"),
 (14, 'HANK', E('panicked', 1.8, 1.12), "Cal!" + B(.3) + "CAL!"),
 # 3 что у нас есть — боль, расчёт, страх под контролем
 (15, 'DEV', E('hurt', .7, .85), "I'm fine..." + B(.3) + "I'm fine." + B(.4) + E('joking/comedic', .65, .85) + "Can't feel my foot..." + B(.2) + "[laughter] but I'm fine."),
 (16, 'YOU', E('panicked', 1.5, 1.18), "We pull it— we pull it off—"),
 (17, 'HANK', E('angry', 1.6, 1.1), "Don't touch that rock!" + B(.3) + E('determined', 1.0, .95) + "Sat on him this long... you yank it, the poison hits his heart."),
 (18, 'HANK', E('resigned', .65, .85), "Line's cut."),
 (19, 'HANK', E('anxious', .65, .82), "Air's not moving." + B(.4) + "Fan's gone..." + B(.5) + E('sad', .6, .8) + "Hours, not days."),
 (20, 'HANK', E('determined', .95, 1.0), "Three rescuers. One hour each." + B(.2) + "Walking hard, less." + B(.35) + "Chamber seven has a phone." + B(.2) + "Twenty minutes, if the drift's dry."),
 (21, 'HANK', E('affectionate', .75, .85), "One to wear." + B(.3) + "One to swap."),
 (22, 'YOU', E('anxious', .8, .9), "That leaves you one..." + B(.4) + E('sad', .7, .85) + "Between two."),
 (23, 'HANK', E('sympathetic', .8, .88), "So walk fast."),
 (24, 'YOU', E('scared', .65, .85), "Me?" + B(.5) + "Alone?"),
 (25, 'HANK', E('affectionate', .8, .85), "You follow the rope." + B(.35) + "That's all walking out is."),
 # 4 уход — нежно, по-отцовски
 (26, 'HANK', E('calm', .8, .92), "Mouthpiece in. Nose clip on." + B(.25) + "Gets hot..." + B(.15) + "hot means it's working." + B(.25) + "Don't take it out to talk."),
 (27, 'HANK', E('calm', .8, .9), "Mark every turn."),
 (28, 'HANK', E('content', .85, .9), "Three knocks on the pipe." + B(.3) + "Still breathing."),
 (29, 'DEV', E('joking/comedic', .8, .95), "And four?"),
 (30, 'HANK', E('happy', .8, .92), "[laughter] Four means bring beer."),
 # 7 метка
 (31, 'YOU', E('sad', .4, .8), "Hank..."),
 # 8 камера 7 — паника на одном дыхании
 (32, 'TOPSIDE', E('calm', 1.0), "Seven, who's on?"),
 (33, 'YOU', E('panicked', 1.7, 1.15), "Cal Mercer! Twenty-three!" + B(.1) + "Roof came down at the four face!" + B(.1) + "Hank and Dev are behind it," + B(.05) + "Dev's leg is pinned," + B(.05) + "the fan's dead," + B(.1) + E('scared', 1.5, 1.05) + "they've got one rescuer between two!"),
 (34, 'TOPSIDE', E('calm', 1.0, 1.05), "Twenty-three four. Copy. We're—"),
 (35, 'YOU', E('scared', 1.0, 1.0), "Hello?" + B(.5) + E('panicked', 1.5, 1.05) + "Hello?!" + B(.3) + E('angry', 1.9, 1.1) + "HELLO?!"),
 # 10 три стука — смех сквозь слёзы
 (36, 'YOU', E('sad', .7, .85), "[laughter] Four..." + B(.4) + E('affectionate', .8, .85) + "Four means bring beer, Hank. [laughter]"),
 # 11 дни
 (37, 'RESCUE', E('calm', .9, .95), "We got your note, Cal. We're coming for all three."),
 # 12 наверх — тепло, тихо
 (38, 'DEV', E('happy', .9), "[laughter] Told you." + B(.2) + "Chocolate."),
 (39, 'HANK', E('content', .8, .86), "Forty-one years..." + B(.3) + "and one day."),
 (40, 'HANK', E('affectionate', .75, .86), "You followed the rope."),
 (41, 'YOU', E('sad', .7, .88), "You marked it." + B(.3) + "In ninety-one."),
 (42, 'HANK', E('calm', .75, .85), "Somebody marked it for me, too." + B(.4) + "That's the job." + B(.3) + E('affectionate', .75, .82) + "You mark it for the next one."),
 # 13 рифма
 (43, 'YOU', E('calm', .8, .88), "Wide end. Points out." + B(.3) + "Not for today." + B(.2) + "For one day."),
 # часть 2: Кэл один, сам с собой (глухо, через мундштук)
 (50, 'YOU', E('scared', .7, .9), "Okay." + B(.3) + "Okay..." + B(.4) + E('determined', .8, .9) + "Let's go."),
 (51, 'YOU', E('scared', .7, .92), "Don't stop." + B(.2) + "Keep walking." + B(.3) + "Keep walking."),
 (52, 'YOU', E('anxious', .9, 1.0), "Come on..." + B(.2) + "come on." + B(.3) + E('panicked', 1.5, 1.12) + "No. No, no, no!"),
 (53, 'YOU', E('angry', 1.1, 1.0), "Damn it." + B(.3) + E('scared', .8, .92) + "I can't see a thing."),
 (54, 'YOU', E('confused', .8, .9), "Wide end..." + B(.3) + "points out." + B(.3) + E('panicked', 1.2, 1.1) + "Wrong way. Wrong way!"),
 (55, 'YOU', E('anxious', .7, .9), "The cart." + B(.3) + "I passed the cart." + B(.3) + E('calm', .7, .85) + "Okay... okay."),
 (56, 'YOU', E('anxious', .85, .98), "Chemlight." + B(.2) + "Hank gave me a chemlight..." + B(.3) + "Where is it..." + B(.3) + "pocket..." + B(.4) + E('excited', 1.1, 1.0) + "There!"),
 # часть 4: дни в камере
 (57, 'YOU', E('anxious', .7, .9), "Come on, Hank..." + B(.5) + "Come on." + B(.4) + E('scared', .6, .85) + "Please."),
 (58, 'YOU', E('sad', .6, .82), "[laughter] There you are." + B(.3) + "There you are."),
 (59, 'YOU', E('calm', .55, .8), "In..." + B(.2) + "two, three." + B(.4) + "Out..." + B(.2) + "two, three." + B(.4) + E('sad', .55, .8) + "Slow, Cal. Slow."),
 (60, 'YOU', E('confused', .6, .85), "Hank..." + B(.3) + E('excited', 1.2, 1.05) + "You hear that?" + B(.2) + "[laughter] You hear that?!"),
 (61, 'YOU', E('determined', 1.6, 1.05), "Three alive!" + B(.2) + "Three! We're here!"),
]
from faster_whisper import WhisperModel
M = WhisperModel('small', device='cpu', compute_type='int8'); out = {}
for i, who, emo, text in L:
    G.V.SOURCE, G.V.MODEL = SRC[who], MODEL.get(who, 'sonic-preview')
    try: p = G.synth(emo + text, V[who], take='e003v3')
    except Exception as ex:   # нет знаков — остаётся прошлый дубль
        old = json.load(open(os.path.join(D, 'lines_v2.json'), encoding='utf8')); out[f'l{i:03d}'] = old[f'l{i:03d}']; shutil.copy(os.path.join(D, 'v2', f'l{i:03d}.mp3'), os.path.join(D, f'l{i:03d}.mp3')); print(f'l{i:03d} прошлый дубль:', str(ex)[:120]); continue
    text = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', re.sub(r'\[[a-z]+\] ?', '', text))).strip()   # метки смеха и разметка — не в субтитры
    dst = os.path.join(D, f'l{i:03d}.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse', dst], check=True)
    segs, _ = M.transcribe(dst, language='en', word_timestamps=True)
    words = [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)} for s in segs for w in s.words]
    heard = ' '.join(w['w'] for w in words)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst], capture_output=True, text=True).stdout)
    out[f'l{i:03d}'] = {'who': who, 'text': text, 'dur': round(dur, 2), 'words': words, 'heard': heard}
    print(f'l{i:03d} {who:7} {dur:5.2f}s | {heard}', flush=True)
json.dump(out, open(os.path.join(D, 'lines.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
