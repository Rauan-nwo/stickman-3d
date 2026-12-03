# Огибающая голоса -> открытость рта по кадрам (30 fps), lips.json для scene1.js
import json, numpy as np, soundfile as sf
FPS, DUR = 30, 20.0; N = int(FPS * DUR)
def env(name, cut=None):
    x, sr = sf.read(f'voice/{name}.wav', dtype='float32', always_2d=True); x = x[:, 0]
    if cut: x = x[:int(cut * sr)]
    hop = sr // FPS; e = np.array([np.sqrt((x[i:i + hop] ** 2).mean()) for i in range(0, len(x) - hop, hop)])
    db = 20 * np.log10(e + 1e-6); k = np.clip((db + 42) / 26, 0, 1)        # -42 dB -> закрыт, -16 dB -> открыт
    k = np.convolve(k, [.25, .5, .25], 'same'); return k
def lay(track, k, t0): i = int(round(t0 * FPS)); track[i:i + len(k)] = np.maximum(track[i:i + len(k)], k[:N - i])
mim, real = np.zeros(N), np.zeros(N)
lay(mim, env('ivy_mimic'), 2.8); lay(mim, env('ivy_mimic', 2.12) * 1.15, 11.6); lay(real, env('ivy_real') * .7, 7.6)
json.dump({'mimic': np.round(mim, 2).tolist(), 'real': np.round(real, 2).tolist()}, open('lips.json', 'w'))
print('ok', round(mim.max(), 2), round(real.max(), 2), int((mim > .06).sum()), int((real > .06).sum()))
