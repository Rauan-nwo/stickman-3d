"""L006 — свои инструменты и тема «гаража» (numpy + pedalboard), 48 кГц стерео.

Инструменты: FM-электропиано (2 пары операторов, «тайн», тремоло), пэд (расстроенные пилы + фильтр),
щипковая гитара (Karplus-Strong), челеста, тик-пульс, мягкие ударные. Гуманизация: тайминг ±12 мс,
динамика ±10 %. Плёнка: wow/flutter + лёгкое насыщение. Всё — код, сэмплов нет.
"""
import numpy as np
from scipy.signal import lfilter, butter, sosfilt
from pedalboard import Pedalboard, Reverb, Chorus, Compressor, LowpassFilter, HighpassFilter, Distortion, PeakFilter, Gain

SR = 48000
RNG = np.random.default_rng(6)

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def zeros(sec): return np.zeros((2, int(sec * SR) + 1), np.float32)

def add(buf, x, t, pan=0.0, g=1.0):
    """x mono или (2,n); t в секундах."""
    i = int(round(t * SR))
    if i >= buf.shape[1]: return
    if x.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        x = np.vstack([x * l * 1.414, x * r * 1.414])
    if i < 0: x = x[:, -i:]; i = 0
    n = min(x.shape[1], buf.shape[1] - i)
    buf[:, i:i + n] += g * x[:, :n]

# ---------- инструменты ----------
def epiano(m, dur, vel=0.8):
    f = mtof(m); rel = 0.25; n = int((dur + rel + 0.1) * SR); t = np.arange(n) / SR
    tau = np.interp(m, [36, 96], [3.2, 0.7])
    env = np.exp(-t / tau) * np.minimum(1, t / 0.003)
    off = t > dur; env[off] *= np.exp(-(t[off] - dur) / 0.09)
    I = (1.6 * vel + 0.2) * np.exp(-t / 0.35) + 0.25 * vel
    out = 0
    for det, ph in ((1.0, 0.0), (1.0021, 1.3)):
        out = out + np.sin(2 * np.pi * f * det * t + ph + I * np.sin(2 * np.pi * f * det * t))
    tine = 0.22 * vel * np.sin(2 * np.pi * f * 13.9 * t) * np.exp(-t / 0.025)
    thump = 0.15 * vel * np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t / 0.08)
    return ((out * 0.5 + tine + thump) * env * vel * (0.9 + 0.1 * RNG.random())).astype(np.float32)

def celesta(m, dur, vel=0.7):
    f = mtof(m); n = int(2.2 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.3) + 0.12 * np.sin(2 * np.pi * f * 6.73 * t) * np.exp(-t / 0.12)
    return (x * np.exp(-t / 0.9) * np.minimum(1, t / 0.002) * vel * 0.6).astype(np.float32)

def pluck(m, dur, vel=0.7, bright=0.5):
    f = mtof(m); N = int(SR / f); n = int((dur + 1.2) * SR)
    exc = np.zeros(n); burst = RNG.uniform(-1, 1, N)
    burst = lfilter([bright, 1 - bright], [1], burst); exc[:N] = burst
    a = np.zeros(N + 2); a[0] = 1; a[N] = -0.4985; a[N + 1] = -0.4985
    y = lfilter([1], a, exc)
    t = np.arange(n) / SR; y *= np.where(t > dur, np.exp(-(t - dur) / 0.08), 1)
    y = sosfilt(butter(2, 3500, 'low', fs=SR, output='sos'), y)
    return (y / (np.abs(y).max() + 1e-9) * vel * 0.7).astype(np.float32)

def saw(f, t):
    return 2 * ((f * t) % 1) - 1

def pad(ms, dur, vel=0.5, cutoff=1400):
    n = int((dur + 2.0) * SR); t = np.arange(n) / SR
    env = np.minimum(1, t / 1.4) * np.where(t > dur, np.exp(-(t - dur) / 0.7), 1)
    L = np.zeros(n); R = np.zeros(n)
    for m in ms:
        f = mtof(m)
        for k, d in enumerate((-0.11, -0.04, 0.03, 0.09, 0.0)):
            s = saw(f * 2 ** (d / 12), t + RNG.random())
            (L if k % 2 else R)[:] += s
            if k == 4: L[:] += s * 0.5; R[:] += s * 0.5
    sos = butter(2, cutoff, 'low', fs=SR, output='sos')
    L = sosfilt(sos, L) * env; R = sosfilt(sos, R) * env
    g = vel * 0.08 / max(1, len(ms)) ** 0.5
    return np.vstack([L, R]).astype(np.float32) * g

def tick(vel=0.5, f=3000):
    n = int(0.06 * SR); t = np.arange(n) / SR
    x = RNG.uniform(-1, 1, n) * np.exp(-t / 0.004) + 0.6 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012)
    x = sosfilt(butter(2, [f * 0.6, f * 1.6], 'band', fs=SR, output='sos'), x)
    return (x / (np.abs(x).max() + 1e-9) * vel).astype(np.float32)

def muted(m, vel=0.5):  # приглушённое пиано на одной ноте — пульс
    x = epiano(m, 0.09, vel * 0.8)
    return sosfilt(butter(2, 1800, 'low', fs=SR, output='sos'), x).astype(np.float32)

def kick(vel=0.7):
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 48 + 70 * np.exp(-t / 0.03); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t / 0.12) * vel).astype(np.float32)

def shaker(vel=0.3):
    n = int(0.09 * SR); t = np.arange(n) / SR
    x = sosfilt(butter(2, 6000, 'high', fs=SR, output='sos'), RNG.uniform(-1, 1, n))
    return (x * np.sin(np.pi * np.minimum(1, t / 0.09)) ** 2 * vel).astype(np.float32)

def rim(vel=0.4):
    n = int(0.08 * SR); t = np.arange(n) / SR
    x = sosfilt(butter(2, [1500, 2600], 'band', fs=SR, output='sos'), RNG.uniform(-1, 1, n)) * np.exp(-t / 0.015)
    return (x / (np.abs(x).max() + 1e-9) * vel).astype(np.float32)

def bass(m, dur, vel=0.6):
    f = mtof(m); n = int((dur + 0.2) * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    env = np.minimum(1, t / 0.01) * np.exp(-t / 1.5) * np.where(t > dur, np.exp(-(t - dur) / 0.06), 1)
    return (x * env * vel * 0.5).astype(np.float32)

# ---------- обработка ----------
def fx(buf, room=0.5, wet=0.22, chorus=True, tape=0.0, lp=9000):
    chain = [HighpassFilter(40)]
    if chorus: chain.append(Chorus(rate_hz=0.6, depth=0.15, mix=0.35))
    if tape: chain.append(Distortion(drive_db=tape))
    chain += [LowpassFilter(lp), Reverb(room_size=room, damping=0.6, wet_level=wet, dry_level=1 - wet * 0.6, width=1.0),
              Compressor(threshold_db=-18, ratio=2.0, attack_ms=20, release_ms=200)]
    y = Pedalboard(chain)(buf.astype(np.float32), SR)
    return y

def wow(buf, depth_ms=1.2, rate=0.55, flutter=0.15):
    n = buf.shape[1]; t = np.arange(n) / SR
    d = (depth_ms * np.sin(2 * np.pi * rate * t) + flutter * np.sin(2 * np.pi * 6.3 * t)) * SR / 1000 + depth_ms * SR / 1000 + 2
    idx = np.clip(np.arange(n) - d, 0, n - 1)
    return np.vstack([np.interp(idx, np.arange(n), buf[c]) for c in range(2)]).astype(np.float32)

def hum(t): return (RNG.random() - 0.5) * 2 * t

# ---------- тема ----------
KEY = 62  # D
THEME = [(0, 1.0), (4, 1.0), (9, 1.5), (7, 0.5), (2, 2.0)]  # D F# B A E (ступени в полутонах от D)
PROG = [[50, 57, 62, 66], [47, 54, 62, 66], [43, 50, 59, 62, 66], [45, 52, 57, 61, 64]]  # Dadd, Bm7, Gmaj7, A6
PROG_MIN = [[47, 54, 59, 62], [43, 50, 59, 62], [50, 57, 62, 66], [45, 52, 57, 61]]

def theme_line(buf, t0, bpm, inst='ep', notes=5, transpose=0, minor=False, vel=0.75, pan=0.1):
    b = 60 / bpm; t = t0
    for i, (deg, d) in enumerate(THEME[:notes]):
        if minor and deg == 4: deg = 3
        m = KEY + 12 + deg + transpose
        v = vel * (1.0 - 0.06 * i) * (0.92 + 0.16 * RNG.random())
        th = t + hum(0.012)
        if inst == 'ep': add(buf, epiano(m, d * b * 0.95, v), th, pan)
        elif inst == 'cel': add(buf, celesta(m + 12, d * b, v), th, pan)
        elif inst == 'pl': add(buf, pluck(m, d * b, v, 0.7), th, pan)
        t += d * b
    return t

def piece(kind, dur, theme_at=(), seed=0):
    """Одна вариация длиной dur с. theme_at — абсолютные (от начала куска) моменты входа темы."""
    global RNG; RNG = np.random.default_rng(seed + 11)
    bpm = {'pulse': 96, 'azart': 104, 'office': 100, 'hope': 80, 'gloom': 70, 'press': 96, 'win': 104, 'memory': 84}[kind]
    b = 60 / bpm; bar = 4 * b; buf = zeros(dur + 3); nb = int(np.ceil(dur / bar))
    prog = PROG_MIN if kind in ('gloom', 'press') else PROG
    for k in range(nb):
        T = k * bar; ch = prog[k % 4]; phrase = k // 4
        if kind == 'pulse':
            add(buf, pad([c + 12 for c in ch[1:]], bar, 0.45, 900 + 150 * (k % 4)), T)
            for s in range(8):
                add(buf, muted(KEY + 7, 0.55 if s % 2 == 0 else 0.38), T + s * b / 2 + hum(0.006), -0.2)
                if k >= 2 and s % 2: add(buf, tick(0.12, 3100), T + s * b / 2 + hum(0.004), 0.35)
            if k % 2 == 0: add(buf, epiano(ch[0] + 12, bar * 0.9, 0.45), T + hum(0.01), -0.1)
            if k >= 1: add(buf, bass(ch[0] - 12, bar * 0.9, 0.5), T)
        elif kind in ('azart', 'win'):
            add(buf, pad([c + 12 for c in ch[1:]], bar, 0.35 if kind == 'azart' else 0.5, 1600), T)
            arp = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 12]
            for s in range(8):
                add(buf, pluck(arp[s % 4], b / 2, 0.42 + 0.1 * (s % 2 == 0), 0.6), T + s * b / 2 + hum(0.01), 0.3 - 0.6 * (s % 2))
            if k >= 1: add(buf, bass(ch[0] - 12, bar * 0.45, 0.55), T); add(buf, bass(ch[0] - 12, bar * 0.4, 0.45), T + 2.5 * b)
            if k >= 2:
                for s in range(4): add(buf, kick(0.45 if s % 2 == 0 else 0.0), T + s * b)
                for s in range(8): add(buf, shaker(0.13 if s % 2 else 0.08), T + s * b / 2 + hum(0.008), 0.25)
            if phrase % 2 == 1 or kind == 'win':
                for s in (1, 3): add(buf, rim(0.16), T + s * b + hum(0.006), -0.3)
            if k % 4 == 3: add(buf, epiano(ch[3] + 12, b * 1.8, 0.4), T + 2 * b, -0.15)
        elif kind == 'office':
            add(buf, pad([c + 12 for c in ch[1:]], bar, 0.42, 1100 + 300 * (phrase % 2)), T)
            for s in (0, 1.5, 2.5): add(buf, epiano(ch[0] + 24 if s else ch[1] + 12, b * 0.8, 0.34 + 0.06 * (s == 0)), T + s * b + hum(0.012), -0.2)
            if s and k % 2: add(buf, epiano(ch[3] + 12, b, 0.3), T + 3 * b + hum(0.01), 0.2)
            add(buf, bass(ch[0] - 12, bar * 0.7, 0.45), T)
            if phrase >= 1:
                for s in range(8): add(buf, shaker(0.07 + 0.04 * (s % 2)), T + s * b / 2 + hum(0.008), 0.3)
            if phrase >= 2 and phrase % 2 == 0:
                for s in range(4): add(buf, pluck(ch[(s + 1) % len(ch)] + 24, b, 0.22, 0.4), T + (s + 0.5) * b + hum(0.01), 0.45)
        elif kind == 'hope':
            for s, c in enumerate(ch): add(buf, epiano(c, bar * 0.95 - s * 0.03, 0.4), T + s * 0.03 + hum(0.008), -0.1 + 0.07 * s)
            if k >= 1: add(buf, pad([c + 12 for c in ch[1:]], bar, 0.25, 900), T)
        elif kind == 'gloom':
            add(buf, epiano(ch[0], bar, 0.35), T); add(buf, epiano(ch[2], bar * 0.5, 0.25), T + 2 * b + hum(0.02))
        elif kind == 'press':
            sub = 2 if phrase == 0 else 4
            for s in range(4 * sub): add(buf, muted(KEY + 7, 0.4 + 0.1 * (s % sub == 0)), T + s * b / sub + hum(0.004), -0.15)
            add(buf, pad([ch[0] - 12, ch[0]], bar, 0.6, 400 + 200 * phrase), T)
        elif kind == 'memory':
            for s in range(4): add(buf, celesta(ch[(s % 3) + 1] + 24, b, 0.35), T + s * b + hum(0.01), 0.3 * np.sin(s))
            add(buf, pad([c + 12 for c in ch[1:]], bar, 0.3, 1000), T)
    inst = {'hope': 'ep', 'memory': 'cel', 'azart': 'pl', 'win': 'ep', 'office': 'ep', 'pulse': 'ep', 'gloom': 'ep', 'press': 'ep'}[kind]
    for ta, nn in theme_at:
        theme_line(buf, ta, bpm, inst, nn, minor=kind in ('gloom', 'press'), vel=0.8)
    room = {'hope': 0.6, 'memory': 0.75, 'gloom': 0.7}.get(kind, 0.5)
    y = fx(buf, room=room, wet=0.24, tape=4 if kind in ('hope', 'gloom', 'memory') else 2)
    y = wow(y, 1.0 if kind in ('hope', 'gloom', 'memory') else 0.5)
    n = int(dur * SR); y = y[:, :n + int(0.03 * SR)]
    return y, bpm

# ---------- звуковой логотип: модем → счётчик → первая нота ----------
def logo(kind='full'):
    global RNG; RNG = np.random.default_rng(42)
    L = {'full': 2.3, 'short': 1.2, 'tick': 0.6}[kind]; buf = zeros(L + 2.5); t0 = 0.0
    if kind != 'tick':
        dt = 0.07
        for i, (a, b2) in enumerate([(697, 1209), (770, 1336), (852, 1477), (941, 1336)][: 4 if kind == 'full' else 2]):
            n = int(dt * SR); t = np.arange(n) / SR
            x = (np.sin(2 * np.pi * a * t) + np.sin(2 * np.pi * b2 * t)) * np.sin(np.pi * t / dt) ** 0.5 * 0.25
            add(buf, x.astype(np.float32), t0 + i * (dt + 0.02), 0.0)
        t0 += 4 * 0.09 if kind == 'full' else 0.2
        dur = 0.75 if kind == 'full' else 0.35; n = int(dur * SR); t = np.arange(n) / SR
        car = np.sin(2 * np.pi * np.cumsum(1800 + 300 * np.sin(2 * np.pi * 3 * t)) / SR) * 0.18
        nz = sosfilt(butter(2, [900, 3200], 'band', fs=SR, output='sos'), RNG.uniform(-1, 1, n)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 37 * t))) * 0.35
        x = (car * (t < dur * 0.45) + nz * (t >= dur * 0.35)) * np.minimum(1, (dur - t) / 0.05)
        add(buf, x.astype(np.float32), t0, -0.1); t0 += dur
    for j in range(2 if kind == 'tick' else 1):  # щелчок механического счётчика: щелчок + деревянный корпус
        n = int(0.12 * SR); t = np.arange(n) / SR
        x = RNG.uniform(-1, 1, n) * np.exp(-t / 0.003) * 0.6 + np.sin(2 * np.pi * 1150 * t) * np.exp(-t / 0.02) * 0.5 + np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.03) * 0.3
        add(buf, x.astype(np.float32), t0 + j * 0.11, 0.05)
    t0 += 0.13 + (0.11 if kind == 'tick' else 0)
    add(buf, epiano(KEY + 12, 1.6, 0.7), t0, 0.1); add(buf, celesta(KEY + 24, 1.5, 0.35), t0, 0.1)
    y = fx(buf, room=0.45, wet=0.2, chorus=False, lp=11000)
    return y, t0  # t0 — где звучит первая нота темы

if __name__ == '__main__':
    import soundfile as sf, os
    os.makedirs('out/stems', exist_ok=True)
    for k in ('pulse', 'azart', 'office', 'hope', 'gloom', 'press', 'win', 'memory'):
        y, _ = piece(k, 30, theme_at=[(4.8, 5)]); sf.write(f'out/stems/demo_{k}.wav', y.T, SR)
    for k in ('full', 'short', 'tick'):
        y, _ = logo(k); sf.write(f'out/stems/logo_{k}.wav', y.T, SR)
    print('ok')
