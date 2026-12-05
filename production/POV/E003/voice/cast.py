# -*- coding: utf-8 -*-
"""E003 каст: 3 кандидата на роль, эмоциональная дорожка (спокойно → страх/надрыв), сводка cast_reel.mp3. Запуск системным python."""
import os, sys, subprocess
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', '..', 'L007', 'voice_cast'))
import vglib as G
E = lambda e, t, v=None, s=None: f'<emotion value="{e}"/>' + (f'<volume ratio="{v}"/>' if v else '') + (f'<speed ratio="{s}"/>' if s else '') + t
ROLES = {
 'HANK (61, last shift)': (['c99d36f3-5ffd-4253-803a-535c1bc9c306', 'Griffin'], ['23112795-d54e-4560-9568-791a87c30201', 'Darius'], ['3d83e30f-c31b-4f26-b442-7075feafa53a', 'Wade']),
 'DEV (joker, pinned)':  (['630ed21c-2c5c-41cf-9d82-10a7fd668370', 'Corey'], ['9fa83ce3-c3a8-4523-accc-173904582ced', 'Keith'], ['5fc5c797-12c5-4f2b-ac9b-d4e53c08098f', 'Wyatt']),
 'CAL (YOU, 19)':        (['83ae58a1-7e97-4b94-b03f-e4cc0a10d8af', 'Eden'], ['9287676d-f0cc-423f-ac03-3b3c7242f091', 'Allen'], ['86e30c1d-714b-4074-a1f2-1cb6b552fb49', 'Carson']),
 'TOPSIDE (radio)':      (['55f006ff-520f-4413-8c01-b37d4555b194', 'Dalton'], ['a892d232-f705-40d7-bc8d-e368b295ec2a', 'Harlan'], ['5ee9feff-1265-424a-9d7f-8e4d431a12c7', 'Ronald']),
}
LINES = {
 'HANK (61, last shift)': [E('content', 'Forty-one years. Last tag I\'ll ever hang.', .9, .92), E('calm', 'Hear that? ... Roof\'s talking.', .7, .85), E('scared', 'Back. Back! Now!', 1.6, 1.15), E('sad', 'One to wear, one to swap. ... So walk fast.', .8, .9)],
 'DEV (joker, pinned)':  [E('happy', 'They got you a cake up top, Hank. Chocolate.', 1.0), E('sarcastic', 'Roof\'s saying happy retirement.', .9), E('scared', 'I\'m fine. I\'m fine. I can\'t feel my foot... but I\'m fine.', .8, .95)],
 'CAL (YOU, 19)':        [E('frustrated', 'One time.', .9), E('scared', 'Me? ... Alone?', .7, .9), E('scared', 'Cal Mercer! Twenty-three! The roof came down! They\'ve got one rescuer between two!', 1.5, 1.15), E('sad', 'Four means bring beer, Hank.', .7, .85)],
 'TOPSIDE (radio)':      [E('calm', 'Seven, who\'s on? ... Twenty-three four. Copy. We\'re—', 1.0)],
}
os.makedirs(os.path.join(D, 'cast'), exist_ok=True); parts = []; txt = []
for role, cands in ROLES.items():
    for i, (vid, name) in enumerate(cands, 1):
        clips = [G.synth(t, vid, take='e003cast') for t in LINES[role]]
        out = os.path.join(D, 'cast', f'{role.split()[0]}_{i}_{name}.mp3')
        args = ['ffmpeg', '-y', '-loglevel', 'error']; f = ''
        for k, c in enumerate(clips): args += ['-i', c]; f += f'[{k}]aresample=44100,aformat=channel_layouts=mono,apad=pad_dur=0.6[a{k}];'
        f += ''.join(f'[a{k}]' for k in range(len(clips))) + f'concat=n={len(clips)}:v=0:a=1,loudnorm=I=-18[o]'
        subprocess.run(args + ['-filter_complex', f, '-map', '[o]', out], check=True); parts.append(out); txt.append(f'{len(parts):2d}. {role} — вариант {i}: {name}')
        print(txt[-1], flush=True)
L = os.path.join(D, 'cast', 'list.txt'); open(L, 'w').write(''.join(f"file '{p.replace(os.sep, '/')}'\n" for p in parts))
beep = os.path.join(D, 'cast', '_gap.mp3'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '1.2', beep], check=True)
open(L, 'w').write(''.join(f"file '{p.replace(os.sep, '/')}'\nfile '{beep.replace(os.sep, '/')}'\n" for p in parts))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', L, '-ar', '44100', os.path.join(D, 'cast_reel.mp3')], check=True)
open(os.path.join(D, 'cast_reel.txt'), 'w', encoding='utf8').write('\n'.join(txt) + '\n')
