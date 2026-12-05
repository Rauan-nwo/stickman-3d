# -*- coding: utf-8 -*-
"""Пробы живых голосов E003 (замечание Рауана 2026-12-05: «звучит как ИИ»): кандидаты по рисунку героев × модели, ключевые эмоциональные реплики."""
import os, sys, json, shutil, subprocess, urllib.request
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', '..', 'L007', 'voice_cast'))
import vglib as G
G.V.KEYFILE = os.path.normpath(os.path.join(D, '..', '..', '..', '..', 'raw', '_secrets', 'voicegen-api-key.old.txt'))
OUT = os.path.join(D, 'cast2')
E = lambda e, v=1.0, s=1.0: f'<emotion value="{e}"/><volume ratio="{v}"/><speed ratio="{s}"/>'
LINES = {
 'HANK': [('pride', E('proud', .9, .9), "Forty-one years... Last tag I'll ever hang."), ('scream', E('angry', 2.0, 1.2), "Back! BACK! NOW!")],
 'DEV': [('pain', E('hurt', .8, .88), "I'm fine. I'm fine... Can't feel my foot, but I'm fine.")],
 'CAL': [('laughcry', E('affectionate', .85, .88), "[laughter] Four... Four means bring beer, Hank. [laughter]"), ('panic', E('panicked', 1.5, 1.08), "Come on... come on. No. No, no, no!")],
}
CAND = {
 'HANK': [('0_now', '23112795-d54e-4560-9568-791a87c30201', 'cartesia'), ('1_mountain', 'Q4oILuo4P8VeXtE6FMLI', 'elevenlabs'), ('2_alder_raspy', 'nTMUXLFSfbWmdKKy7nDC', 'elevenlabs'), ('3_cole_gritty', 'Tw2LVqLUUWkxqrCfFOpw', 'elevenlabs')],
 'DEV': [('0_now', '630ed21c-2c5c-41cf-9d82-10a7fd668370', 'cartesia'), ('1_pete_laidback', '4m3xt3xfssayzO1e9shv', 'elevenlabs'), ('2_wade_backwoods', '9XNfIsDIvdnSURk8DW4z', 'elevenlabs')],
 'CAL': [('0_now', '9287676d-f0cc-423f-ac03-3b3c7242f091', 'cartesia'), ('1_jett_gritty', '6IwYbsNENZgAB1dtBZDp', 'elevenlabs'), ('2_dorian_expressive', 'PBHwEnXdzx0yfhIO2UCH', 'elevenlabs')],
}
import threading, copy
G.V.time.sleep  # noqa
done = []
def run(who, name, vid, src):
    model = 'sonic-3.6' if name.startswith('0_') else 'sonic-preview'
    for tag, emo, text in LINES[who]:
        dst = os.path.join(OUT, f'{who}_{tag}_{name}_{model}.mp3')
        if os.path.exists(dst): continue
        body = {'text': emo + text, 'voice_id': vid, 'voice_source': src, 'voice_engine': 'cartesia', 'model_id': model, 'voice_engine_settings': {'speed': 100, 'volume': 100}, 'filename': 'v.mp3'}
        try:
            tk = G.V.http('POST', '/api/v1/client/tasks', body)['task']; t0 = G.V.time.time()
            while tk['status'] in ('queued', 'running'):
                if G.V.time.time() - t0 > 420: raise RuntimeError('timeout 420s')
                G.V.time.sleep(2); tk = G.V.http('GET', '/api/v1/client/tasks/' + tk['task_id'])['task']
            if tk['status'] != 'done': raise RuntimeError(tk.get('error_message') or tk['status'])
            open(dst, 'wb').write(urllib.request.urlopen(tk['public_download_url'], timeout=120).read()); print('ok', os.path.basename(dst), flush=True)
        except Exception as ex: print('ERR', who, name, tag, str(ex)[:120], flush=True)
TH = [threading.Thread(target=run, args=(w, n, v, s_)) for w, cs in CAND.items() for n, v, s_ in cs if 'cole' not in n]
[t.start() for t in TH]; [t.join() for t in TH]
