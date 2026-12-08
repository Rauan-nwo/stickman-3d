# render_all.py — L006: черновой аниматик (служебная проверка ритма, владельцу не показываем).
#   python -X utf8 production/L006/animatic/render_all.py            # -> animatic/out/animatic_v1.mp4 (960×540, 15 к/с, звук voice_vg_en.mp3)
#   python -X utf8 production/L006/animatic/render_all.py --sheets   # только листы: кадр на план, 40 планов на лист -> animatic/out/sheets/
#   python -X utf8 production/L006/animatic/render_all.py --from 600 --to 700   # кусок (для проверки)
# Плейты — film/staging/plates/bg_*.png (только читаем), герои — стикмены-заглушки с подписью, шаблоны — цветная плашка с названием.
# Камера — по словам колонки «камера»: наезд/отъезд/проезд/пан/тилт/рывок/удар; яркость кадра не модулируется.
import json, os, re, sys, math, subprocess
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); L = os.path.dirname(D)
PL = os.path.join(L, 'film/staging/plates')
T = json.load(open(os.path.join(D, 'timing.json'), encoding='utf8'))
P = json.load(open(os.path.join(PL, 'plates.json'), encoding='utf8'))
WORDS = json.load(open(os.path.join(L, 'out/words.json'), encoding='utf8'))['words']
SH = T['shots']; LINES = T['lines']; TOTAL = T['total']
W, H, FPS = 960, 540, 15
F = lambda s, b=False: ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf' if b else 'C:/Windows/Fonts/arial.ttf', s)
F12, F14, F16, F22, F40, F56 = F(12), F(14, True), F(16), F(22, True), F(40, True), F(56, True)

_cache = {}
def plate(name):
    if name not in _cache:
        p = os.path.join(PL, f'bg_{name}.png')
        im = Image.open(p).convert('RGB')
        if im.size != (1920, 1080):  # зоопарк 1440×1080 (4:3) — в рамку на тёплом поле
            bg = Image.new('RGB', (1920, 1080), (196, 186, 166)); im = im.resize((int(im.width * 1080 / im.height), 1080))
            bg.paste(im, ((1920 - im.width) // 2, 0)); im = bg
        _cache[name] = im
    return _cache[name]

TPL_COL = {'player': (190, 180, 160), 'number': (32, 30, 34), 'site': (226, 228, 232), 'calendar': (214, 200, 170), 'list': (60, 52, 70),
           'pink': (236, 170, 196), 'split': (120, 96, 60), 'card': (200, 180, 140), 'map': (170, 186, 170), 'quote': (40, 38, 44),
           'empty': (200, 170, 120), 'host': (200, 170, 120), 'counter': (40, 44, 52), 'lemon': (240, 214, 120), 'cam43': (120, 130, 120)}
def tcol(name):
    for k, v in TPL_COL.items():
        if name.startswith(k): return v
    return (150, 150, 158)

HERO = [  # ключ в «кто» -> подпись, цвет, стиль головы
    (r'Чад', 'ЧАД', (30, 30, 30), 'hair'), (r'Стив', 'СТИВ', (30, 30, 30), 'spikes'), (r'Карим', 'КАРИМ', (30, 30, 30), 'round'),
    (r'Маск', 'МАСК', (60, 40, 40), 'round'), (r'стюардесс', 'СТЮАРДЕССА', (90, 40, 60), 'hair'), (r'интервьюер', 'ИНТЕРВЬЮЕР', (40, 60, 90), 'round'),
    (r'новичок', 'НОВИЧОК', (40, 70, 60), 'round'), (r'инженер', 'ИНЖЕНЕР', (60, 60, 60), 'round'), (r'юрист', 'ЮРИСТ', (80, 40, 90), 'hair'),
    (r'официантк', 'ОФИЦИАНТКА', (120, 40, 40), 'hair'), (r'трубник', 'ТРУБНИК', (70, 60, 30), 'round'), (r'женщин', 'ЖЕНЩИНА', (100, 50, 80), 'hair'),
    (r'репортёр', 'РЕПОРТЁР', (50, 50, 90), 'round'), (r'moneyman|ведущий', 'ВЕДУЩИЙ', (20, 60, 30), 'round'), (r'подросток', 'ПОДРОСТОК', (40, 80, 120), 'spikes'),
    (r'силуэт|торс|спин|рука в пиджаке|рукав|ноги в туфлях', 'СИЛУЭТ', (15, 15, 15), 'faceless'), (r'секретар', 'СЕКРЕТАРИ', (70, 50, 70), 'hair'),
    (r'крыс', 'КРЫСА', (90, 80, 80), 'rat'), (r'трое', 'ТРОЕ', None, 'three'), (r'сотрудник', 'СТАТИСТЫ', (90, 90, 90), 'round'),
]
SPK = {'CHAD': 'ЧАД', 'STEVE': 'СТИВ', 'JAWED': 'КАРИМ', 'MUSK': 'МАСК', 'FLIGHT ATTENDANT': 'СТЮАРДЕССА', 'INTERVIEWER': 'ИНТЕРВЬЮЕР',
       'NEW HIRE': 'НОВИЧОК', 'ENGINEER': 'ИНЖЕНЕР', 'LAWYER': 'ЮРИСТ', 'WAITRESS': 'ОФИЦИАНТКА', 'PIPE GUY': 'ТРУБНИК', 'WOMAN': 'ЖЕНЩИНА',
       'GOOGLE': 'СИЛУЭТ', 'ALL THREE': '*'}
def heroes(s):
    who = s['who']; out = []
    for rx, lab, col, sty in HERO:
        if re.search(rx, who, re.I):
            if sty == 'three': out += [('ЧАД', (30, 30, 30), 'hair'), ('СТИВ', (30, 30, 30), 'spikes'), ('КАРИМ', (30, 30, 30), 'round')]
            else: out.append((lab, col, sty))
    seen = set(); res = []
    for h in out:
        if h[0] not in seen: seen.add(h[0]); res.append(h)
    return res[:5]

def speaking(t):
    for w in WORDS:
        if w['s'] <= t < w['e']: return w['sp']
        if w['s'] > t: break
    return None
# быстрый поиск слова: индекс по секундам
WIDX = {}
for i, w in enumerate(WORDS): WIDX.setdefault(int(w['s']), i)
def speaking_fast(t):
    i = WIDX.get(int(t) - 1, WIDX.get(int(t), None))
    if i is None:
        return None
    for w in WORDS[max(0, i - 3): i + 40]:
        if w['s'] <= t < w['e']: return w['sp']
    return None
def line_at(t):
    for l in LINES:
        if l['start'] - 0.2 <= t <= l['end'] + 0.3: return l
    return None

def ease(u): return 0.5 - 0.5 * math.cos(math.pi * max(0, min(1, u)))
def camera(s, t):
    """-> (dx, dy, kmul) в долях кадра."""
    u = (t - s['start']) / max(0.01, s['dur']); c = s['cam'].lower(); slow = 0.5 if 'медлен' in c else 1.0
    dx = dy = 0.0; k = 1.0
    if 'наезд' in c and 'отъезд' not in c.split('наезд')[0]: k *= 1 + 0.10 * slow * ease(u)
    elif 'отъезд' in c: k *= 1 + 0.10 * slow * (1 - ease(u))
    if re.search(r'проезд вправо|пан вправо|вип вправо|проезд вдоль|проезд над|проезд за|проезд по', c): dx += (ease(u) - 0.5) * 0.08 * slow
    elif re.search(r'проезд влево|пан влево|проезд к', c): dx -= (ease(u) - 0.5) * 0.08 * slow
    elif 'проезд' in c: dx += (ease(u) - 0.5) * 0.06 * slow
    if 'тилт вниз' in c: dy += (ease(u) - 0.5) * 0.08 * slow
    if 'тилт вверх' in c: dy -= (ease(u) - 0.5) * 0.08 * slow
    if 'дрейф' in c or 'ручной' in c: dx += 0.006 * math.sin(t * 0.9); dy += 0.004 * math.sin(t * 0.6)
    if re.search(r'рывок|удар|толч', c) and s['events']:   # рывок на первом событии: 1.0 -> 1.07 за 5 кадров
        te = s['events'][-1]['t'] if 'итог' in c else s['events'][0]['t']
        if t >= te: k *= 1 + 0.07 * min(1, (t - te) / (5 / FPS))
    if 'статика' in c and 'удар' not in c: dx = dy = 0; k = 1.0
    return dx, dy, k

def bg_plate(s, t):
    loc = s['loc']; base, _, view = loc.partition(':')
    m = re.search(r'\*([\d.]+)', view); zoom = float(m.group(1)) if m else 1.0
    dim = view.endswith('!'); view = re.sub(r'[*!].*$', '', view)
    key = base[:-6] if base.endswith('_night') else base
    v = P[key]['views'].get(view, P[key]['views']['wide'])
    dx, dy, km = camera(s, t)
    k = v['k'] * zoom * km
    cw, ch = 1920 / k, 1080 / k
    cx = v['cx'] + dx * 1920; cy = v['cy'] + dy * 1080
    cx = min(max(cx, cw / 2), 1920 - cw / 2); cy = min(max(cy, ch / 2), 1080 - ch / 2)
    im = plate(base).crop((int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))).resize((W, H), Image.BILINEAR)
    if dim: im = Image.eval(im, lambda x: int(x * 0.55))
    return im

def bg_template(s, t):
    name = s['loc'][2:]; col = tcol(name)
    im = Image.new('RGB', (W, H), col); d = ImageDraw.Draw(im)
    dx, dy, km = camera(s, t)
    # условная рамка плеера / страницы, двигается камерой
    cxp, cyp = W / 2 - dx * W, H / 2 - dy * H; bw, bh = 640 * km, 360 * km
    light = sum(col) > 400
    d.rectangle([cxp - bw / 2, cyp - bh / 2, cxp + bw / 2, cyp + bh / 2], outline=(60, 50, 40) if light else (200, 190, 170), width=3)
    d.line([cxp - bw / 2 + 20, cyp + bh / 2 - 24, cxp + bw / 2 - 20, cyp + bh / 2 - 24], fill=(200, 60, 50), width=4)
    d.text((W / 2, 70), f'ШАБЛОН · {name}', font=F22, fill=(30, 30, 30) if light else (230, 225, 215), anchor='mm')
    return im

def stick(d, x, y, hgt, lab, col, sty, mouth, size):
    if col is None: col = (30, 30, 30)
    hr = hgt * 0.13; hy = y - hgt + hr
    if sty == 'rat':
        d.ellipse([x - hgt * 0.12, y - hgt * 0.08, x + hgt * 0.12, y], fill=col); d.text((x, y + 14), lab, font=F14, fill=(250, 240, 200), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0)); return
    lw = max(3, int(hgt * 0.035))
    d.line([x, hy + hr, x, y - hgt * 0.45], fill=col, width=lw)
    d.line([x, y - hgt * 0.45, x - hgt * 0.14, y], fill=col, width=lw); d.line([x, y - hgt * 0.45, x + hgt * 0.14, y], fill=col, width=lw)
    d.line([x, hy + hr * 1.6, x - hgt * 0.18, y - hgt * 0.55], fill=col, width=lw); d.line([x, hy + hr * 1.6, x + hgt * 0.18, y - hgt * 0.55], fill=col, width=lw)
    if sty == 'hair': d.rectangle([x - hr * 1.15, hy - hr * 0.6, x + hr * 1.15, hy + hr * 1.5], fill=col)
    if sty == 'spikes':
        for a in range(-60, 61, 30):
            r = math.radians(a - 90); d.line([x, hy, x + math.cos(r) * hr * 1.5, hy + math.sin(r) * hr * 1.5], fill=col, width=lw)
    d.ellipse([x - hr, hy - hr, x + hr, hy + hr], fill=(240, 236, 228) if sty != 'faceless' else (15, 15, 15), outline=col, width=lw)
    if sty != 'faceless':
        d.ellipse([x - hr * 0.45, hy - hr * 0.2, x - hr * 0.2, hy + hr * 0.05], fill=(20, 20, 20)); d.ellipse([x + hr * 0.2, hy - hr * 0.2, x + hr * 0.45, hy + hr * 0.05], fill=(20, 20, 20))
        if mouth: d.ellipse([x - hr * 0.25, hy + hr * 0.3, x + hr * 0.25, hy + hr * 0.7], fill=(150, 30, 30))
        else: d.line([x - hr * 0.25, hy + hr * 0.5, x + hr * 0.25, hy + hr * 0.5], fill=(20, 20, 20), width=2)
    if lab == 'КАРИМ' and size != 'К': d.rectangle([x + hgt * 0.16, y - hgt * 0.6, x + hgt * 0.28, y - hgt * 0.52], fill=(60, 60, 70))
    d.text((x, y - hgt - 12 if size == 'К' else y + 14), lab, font=F14, fill=(255, 245, 200), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0))

def wrap(txt, font, width, d):
    out, cur = [], ''
    for w in txt.split():
        if d.textlength(cur + ' ' + w, font=font) > width and cur: out.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    if cur: out.append(cur)
    return out

def frame(t):
    i = next((k for k, s in enumerate(SH) if s['start'] <= t < s['end']), len(SH) - 1); s = SH[i]
    im = bg_template(s, t) if s['loc'].startswith('T:') else bg_plate(s, t)
    d = ImageDraw.Draw(im, 'RGBA')
    # герои
    hs = heroes(s) if s['size'] != 'Д' else []
    sp = speaking_fast(t); spk = SPK.get(sp, None) if sp else None
    if hs:
        hgt = {'О': 150, 'С': 250, 'К': 420, 'Ш': 150}[s['size']]; base = {'О': 430, 'С': 470, 'К': 560, 'Ш': 440}[s['size']]
        n = len(hs)
        for j, (lab, col, sty) in enumerate(hs):
            x = W * (j + 1) / (n + 1)
            stick(d, x, base, hgt, lab, col, sty, spk is not None and (spk == lab or spk == '*') and int(t * 8) % 2 == 0, s['size'])
    # надписи (АКЦЕНТ/СЧЁТЧИК/подписи) — встают на слове с подлётом
    tx = [e for e in s['texts'] if e['t'] <= t]
    for j, e in enumerate(tx[-2:]):
        u = min(1, (t - e['t']) / (5 / FPS)); sc = 1.15 - 0.15 * u
        fs = 44
        while fs > 20 and d.textlength(e['what'], font=F(fs, True)) > 860: fs -= 2
        f = F(int(fs * sc), True); y = 200 + j * 70
        d.text((W / 2, y), e['what'], font=f, fill=(255, 236, 140), anchor='mm', stroke_width=4, stroke_fill=(20, 15, 10))
    # слой reenactment
    if s['L'] in ('P', 'W'):
        d.rectangle([4, 4, W - 5, H - 5], outline=(222, 150, 40), width=12)
        tag = 'REENACTMENT' if s['L'] == 'P' else 'WHAT IF · REENACTMENT'
        d.rectangle([W - 24 - d.textlength(tag, font=F14) - 16, 22, W - 24, 46], fill=(222, 150, 40)); d.text((W - 32, 34), tag, font=F14, fill=(30, 20, 10), anchor='rm')
    # шапка плана
    hud = f"#{s['n']}  b{s['beat']}  {s['size']}  {s['loc']}  · {s['cam']}"
    d.rectangle([0, 0, W, 22], fill=(0, 0, 0, 170)); d.text((8, 4), hud[:120], font=F12, fill=(255, 255, 255))
    d.text((W - 8, 4), f"{int(t // 60)}:{t % 60:04.1f}", font=F12, fill=(255, 230, 120), anchor='ra')
    # что происходит + последнее событие
    d.rectangle([0, H - 86, W, H], fill=(0, 0, 0, 150))
    for j, ln in enumerate(wrap(s['who'], F16, W - 20, d)[:2]): d.text((10, H - 82 + j * 19), ln, font=F16, fill=(235, 235, 235))
    ev = [e for e in s['events'] if e['t'] <= t < e['t'] + 1.6]
    if ev: d.text((10, H - 42), '▶ ' + ev[-1]['what'], font=F14, fill=(255, 210, 90))
    l = line_at(t)
    if l: d.text((W / 2, H - 14), (('' if l['speaker'] == 'NARRATOR' else l['speaker'] + ': ') + l['text'])[:110], font=F12, fill=(170, 200, 255), anchor='mm')
    return im

def sheets():
    od = os.path.join(D, 'out/sheets'); os.makedirs(od, exist_ok=True)
    tw, th = 384, 216
    for p in range(0, len(SH), 40):
        part = SH[p:p + 40]; rows = math.ceil(len(part) / 5)
        sh = Image.new('RGB', (tw * 5, th * rows + 30), (24, 24, 24)); d = ImageDraw.Draw(sh)
        d.text((8, 6), f'L006 аниматик v1 — планы {part[0]["n"]}–{part[-1]["n"]} (кадр на 60 % плана или на первом событии)', font=F16, fill=(255, 255, 255))
        for j, s in enumerate(part):
            ts = [e['t'] + 0.25 for e in s['events'] + s['texts']]
            t = min(max(ts), s['end'] - 0.1) if ts else s['start'] + 0.6 * s['dur']
            im = frame(t).resize((tw, th)); sh.paste(im, ((j % 5) * tw, 30 + (j // 5) * th))
            d.rectangle([(j % 5) * tw, 30 + (j // 5) * th, (j % 5) * tw + tw - 1, 30 + (j // 5) * th + th - 1], outline=(80, 80, 80))
        fn = os.path.join(od, f'sheet_{p // 40 + 1:02d}.png'); sh.save(fn); print(fn)

def video(t0, t1):
    od = os.path.join(D, 'out'); os.makedirs(od, exist_ok=True)
    fn = os.path.join(od, 'animatic_v1.mp4' if (t0, t1) == (0, TOTAL) else f'animatic_part_{int(t0)}_{int(t1)}.mp4')
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
           '-ss', str(t0), '-t', str(t1 - t0), '-i', os.path.join(L, 'out/voice_vg_en.mp3'),
           '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-shortest', fn]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    nf = int(round((t1 - t0) * FPS))
    for k in range(nf):
        pr.stdin.write(frame(t0 + k / FPS).tobytes())
        if k % 1500 == 0: print(f'{k}/{nf}', flush=True)
    pr.stdin.close(); pr.wait(); print(fn)

if __name__ == '__main__':
    a = sys.argv
    if '--sheets' in a: sheets()
    else:
        t0 = float(a[a.index('--from') + 1]) if '--from' in a else 0
        t1 = float(a[a.index('--to') + 1]) if '--to' in a else TOTAL
        video(t0, t1)
        if '--no-sheets' not in a and (t0, t1) == (0, TOTAL): sheets()
