#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""voicegen_sfx.py — L003: недостающие классы звука через VoiceGen SFX (платный доступ Рауана; ключ raw/_secrets/voicegen-api-key.txt — не печатать).
Пишет lib/_dl/voicegen/<id>.mp3 -> lib/rec/foley/<id>.wav (48 кГц, 24 бит). download_url — пресайн, качается БЕЗ заголовка авторизации."""
import json, subprocess, sys, time, urllib.request
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]; ROOT = HERE.parents[2]
KEY = (ROOT / 'raw/_secrets/voicegen-api-key.txt').read_text().strip(); BASE = 'https://api.qw1voicegencore.pro'
JOBS = [
 ('vg_sizzle_01', 'fry.sizzle', 'Close-up of food frying and sizzling in a hot pan on a grill, no voices', 4),
 ('vg_flame_01', 'flame.burst', 'Sudden fireball whoosh of a kitchen pan flambe flame bursting up, no voices', 2),
 ('vg_wave_01', 'wave.crash', 'Big ocean wave crashing hard against a ship hull in a storm, no voices', 3),
 ('vg_press_01', 'press.run', 'Old newspaper printing press starting up and running, rhythmic mechanical clatter, no voices', 5),
 ('vg_drawer_01', 'drawer.slide', 'Wooden desk drawer sliding open then shut, close', 1.5),
 ('vg_shredder_01', 'shredder', 'Office paper shredder shredding a sheet of paper', 2.5),
 ('vg_scissors_01', 'scissors.snip', 'Single sharp scissors snip cutting paper, close', 0.8),
 ('vg_blinds_01', 'blinds.rattle', 'Venetian window blinds being pulled up with a rattle', 1.5),
 ('vg_cash_pour_01', 'cash.pour', 'Stack of paper banknotes pouring and fluttering onto a pile, no coins', 2),
 ('vg_spray_01', 'spray.stencil', 'Short spray paint can hiss through a stencil', 1),
 ('vg_curtain_01', 'curtain.drop', 'Heavy stage curtain whooshing down and dropping to the floor', 1.5),
 ('vg_neon_01', 'neon.on', 'Neon sign flickering on with electric buzz and clicks', 2),
]
def req(method, url, body=None, auth=True):
    h = {'Content-Type': 'application/json', 'User-Agent': 'sound-tool/1.0'}
    if auth: h['Authorization'] = 'Bearer ' + KEY
    r = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, headers=h, method=method)
    with urllib.request.urlopen(r, timeout=120) as f: return f.read()
dl = HERE / 'lib/_dl/voicegen'; rec = HERE / 'lib/rec/foley'
only = set(sys.argv[1:])
for vid, cls, text, dur in JOBS:
    if only and vid not in only: continue
    wav = rec / f'{vid}.wav'
    if wav.exists(): print('есть', vid); continue
    try:
        t = json.loads(req('POST', BASE + '/api/v1/client/media/sfx', {'text': text, 'duration_seconds': dur, 'prompt_influence': .5, 'name': vid, 'client_request_id': 'l003-' + vid}))
        tid = t['id']
        while t['status'] in ('queued', 'running'):
            time.sleep(3); t = json.loads(req('GET', BASE + f'/api/v1/client/media/tasks/{tid}'))
        if not t.get('files'): print('ошибка', vid, t['status'], t.get('error_message')); continue
        mp3 = dl / f'{vid}.mp3'; mp3.write_bytes(req('GET', t['files'][0]['download_url'], auth=False))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(mp3), '-ar', '48000', '-c:a', 'pcm_s24le', str(wav)], check=True)
        print('ok', vid, cls)
    except Exception as e: print('ошибка', vid, type(e).__name__, str(e)[:200])
