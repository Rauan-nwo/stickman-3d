# -*- coding: utf-8 -*-
"""vglib.py — клиент VoiceGen L006 (voice_vg/vg_voice.py) с голосом на вызов; кэш и учёт расхода — в L007/voice_cast/out/."""
import os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', 'L006', 'voice_vg'))
import vg_voice as V
V.OUT = os.path.join(D, 'out'); V.CACHE = os.path.join(V.OUT, 'vg_cache'); V.LEDGER = os.path.join(V.OUT, 'vg_ledger.json')
os.makedirs(V.CACHE, exist_ok=True)
def synth(text, voice, speed=100, take=''):
    V.VOICE = voice                        # body_of/hash_of берут голос отсюда; вызывать последовательно
    return V.synth(text, speed, take)
def clean(t): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t)).strip()
def loud(p): return V.loud(p)
