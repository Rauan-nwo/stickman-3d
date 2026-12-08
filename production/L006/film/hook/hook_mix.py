# -*- coding: utf-8 -*-
"""film/hook/hook_mix.py — звук холодного хука (стиль микса фильма: sound/mix_full.py, synth.py) и склейка с фильмом.
  python production/L006/film/hook/hook_mix.py
-> film/out/final/hook_cold.mp4 (картинка hook_pic.mp4 + звук), film/out/final/L006_full_sound_v2.mp4 (хук + L006_full_sound.mp4)."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
from pedalboard import Pedalboard, HighpassFilter, Compressor, Reverb
D = os.path.dirname(os.path.abspath(__file__)); SND = os.path.normpath(os.path.join(D, '..', '..', 'sound')); sys.path.insert(0, SND)
import synth as S
SR = S.SR; FIN = os.path.normpath(os.path.join(D, '..', 'out', 'final')); M = pyln.Meter(SR); rng = np.random.default_rng(7)
V2 = os.environ.get('HOOKV') == '2'; OFF = 1.0 if V2 else 0.0
HW = json.load(open(os.path.join(D, 'hook_words.json'), encoding='utf-8')); DUR = round((HW['dur'] + OFF) * 30) / 30; N = int(DUR * SR)
wt = lambda k, fb: next((w['s'] for w in HW['words'] if k in w['w'].lower()), fb) + OFF
tYT, tTw, tBroke, tAnd, tNum, tHere, tStart = wt('youtube', 1.7), wt('20', 2.98), wt('broke', 5.08), wt('and', 6.08), wt('$', 7.94), wt('here', 10.58), wt('start', 11.5)

def load(p, ss=0, t=None):
    a = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(t)] if t else []) + ['-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(a, capture_output=True).stdout, np.float32).reshape(-1, 2).T.copy()
def lufs(x):
    try: return M.integrated_loudness(x.T.astype(np.float64))
    except Exception: return -70
def put(buf, x, t, g=1.0):
    x = np.vstack([x, x]) if x.ndim == 1 else x; i = int(t * SR); n = min(x.shape[1], buf.shape[1] - i)
    if n > 0: buf[:, i:i + n] += g * x[:, :n]
nn = lambda s: np.arange(int(s * SR)) / SR
def impact():
    t = nn(1.8); f = 40 + 40 * np.exp(-t / 0.05)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5) + sosfilt(butter(2, 900, 'low', fs=SR, output='sos'), rng.normal(0, 1, len(t))) * np.exp(-t / 0.06) * 0.6
    return Pedalboard([Reverb(room_size=0.7, wet_level=0.25)])(np.vstack([x, x]).astype(np.float32), SR)
def rewind(d=1.6):
    t = nn(d); f = 700 + 1800 * t / d
    return ((np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + sosfilt(butter(2, [800, 4000], 'band', fs=SR, output='sos'), rng.normal(0, 1, len(t)))) * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 24 * t))) * np.sin(np.pi * t / d) ** 0.5).astype(np.float32)

# голос
v = load(os.path.join(D, 'hook_voice.wav')); v = np.pad(v, ((0, 0), (int(OFF * SR), 0)))[:, :N]; v = np.pad(v, ((0, 0), (0, N - v.shape[1])))
v = Pedalboard([HighpassFilter(80), Compressor(threshold_db=-22, ratio=2.5, attack_ms=8, release_ms=120)])(v, SR); v *= 10 ** ((-16 - lufs(v)) / 20)
# музыка: тема фильма (стем full_music.wav, первые секунды фильма) под голос, стоп-тишина перед цифрой
mus = load(os.path.join(SND, 'out', 'stems', 'full_music.wav'), 0, DUR)[:, :N]; mus = np.pad(mus, ((0, 0), (0, N - mus.shape[1])))
g = np.ones(N); tt = np.arange(N) / SR
g *= np.clip(1 - (tt - (tAnd + 0.4)) / 0.15, 0, 1) + np.clip((tt - (tNum + 0.05)) / 0.4, 0, 1)   # тишина ~[tAnd+.55, tNum]
mus *= np.clip(g, 0, 1)[None]
# SFX
sfx = np.zeros((2, N), np.float32)
if V2:
    w = sosfilt(butter(2, [300, 3000], 'band', fs=SR, output='sos'), rng.normal(0, 1, int(.8 * SR))) * np.linspace(0, 1, int(.8 * SR)) ** 2; put(sfx, w.astype(np.float32), 0.0, 0.5)   # whoosh влёта значка
    put(sfx, impact(), 0.8, 0.6)                                          # касание значка
    for k in range(14): put(sfx, S.tick(0.5, 2600 + 300 * (k % 4)), tNum + 0.15 + k * 0.07, 0.35)   # звон монет
    sh = sosfilt(butter(2, [2000, 8000], 'band', fs=SR, output='sos'), rng.normal(0, 1, int(1.2 * SR))) * np.exp(-np.linspace(0, 3, int(1.2 * SR))); put(sfx, sh.astype(np.float32) * .2, tNum + .1)   # шелест пачек
else: put(sfx, impact(), 0.0, 0.55)                                       # удар на старте
put(sfx, S.tick(0.8, 2349), tYT - 0.2, 0.6)                               # щелчок рамки плеера
for k in range(int((tAnd - tTw) / 0.5)): put(sfx, S.muted(50, 0.5) if hasattr(S, 'muted') else S.tick(0.4, 900), tTw + k * 0.5, 0.5)   # пульс под «almost broke»
put(sfx, impact(), tNum - 0.05, 0.7); lg, _ = S.logo('short'); put(sfx, lg.astype(np.float32), tNum - 0.05, 0.6)   # удар + logo:short на цифре
put(sfx, rewind(1.6), tHere - 0.3, 0.18)                                  # свист перемотки
# баланс: голос ≥ 13 дБ над музыкой+SFX на словах
def rms(x, a, b): s = x[:, int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9)
mus *= 10 ** ((-16 - 15 - lufs(mus)) / 20) if lufs(mus) > -69 else 1
mix = v + mus + sfx
gap = rms(v, OFF + 0.3, tAnd) - rms(mus, OFF + 0.3, tAnd)
base = mix.copy(); gdb = -14 - lufs(base)
for _ in range(6): y = 0.89 * np.tanh(base * 10 ** (gdb / 20) / 0.89); gdb += -14 - lufs(y)
mix = (0.89 * np.tanh(base * 10 ** (gdb / 20) / 0.89)).astype(np.float32)
out_w = os.path.join(D, 'hook2_mix.wav' if V2 else 'hook_mix.wav'); sf.write(out_w, mix.T, SR, subtype='PCM_24')
print(f'хук {DUR:.2f} c, LUFS {lufs(mix):.1f}, пик {20 * np.log10(np.abs(mix).max()):.1f} dBFS, голос над музыкой {gap:.1f} дБ')
pic = os.path.join(FIN, 'hook2_pic.mp4' if V2 else 'hook_pic.mp4'); hook = os.path.join(FIN, 'hook_cold_v2.mp4' if V2 else 'hook_cold.mp4'); full = os.path.join(FIN, 'L006_full_sound.mp4'); v2 = os.path.join(FIN, 'L006_full_sound_v3.mp4' if V2 else 'L006_full_sound_v2.mp4')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pic, '-i', out_w, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', hook], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', hook, '-i', full, '-filter_complex', '[0:v]fps=30,format=yuv420p,setsar=1[v0];[1:v]fps=30,format=yuv420p,setsar=1[v1];[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]',
                '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '256k', v2], check=True)
def seg_lufs(p, ss, t): x = load(p, ss, t); return lufs(x)
print(f'стык: хук последние 3 с {seg_lufs(v2, DUR - 3, 3):.1f} LUFS, фильм первые 3 с {seg_lufs(v2, DUR, 3):.1f} LUFS; фильм 0–3 с отдельно {seg_lufs(full, 0, 3):.1f}')
