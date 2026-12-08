# -*- coding: utf-8 -*-
"""film/qa.py — приёмка финала L005 (копия L004) по главам (копия L001 film/qa.py).

  python production/L005/film/qa.py sheets <video> <ch,ch> [--every 3]  -> out/qa/ch<N>_p<k>.jpg: КАЖДЫЙ 3-й кадр каждого плана
                                                                          (слои: руки, кромка стола, стулья, передний план)
                                                                       -> out/qa_ch<N>.jpg: на план 3 кадра (начало, рывок/событие, конец)
  python production/L005/film/qa.py opacity <k_dir> <w_dir>           -> out/qa/opacity.jpg + таблица: герои на чёрном и белом
                                                                          (render.mjs --stills ... --set solo=k|w), разница внутри героя
  python production/L005/film/qa.py mouths <ch,ch>                     -> таблица: кто говорит на каком плане (рот только на своих словах)
  ЛЕНТЫ ДВИЖЕНИЙ И АВТОПРОВЕРКИ (ревью раунда 1):
  python production/L005/film/qa.py strips <видео|папка probe> <2,3 | #34,#37> [--out dir] -> out/qa/strips/s<N>_F<кадр>.jpg: на каждое событие
                                                                          плана 10 кадров подряд (−4…+5) одним листом — смотреть движения
  python production/L005/film/qa.py motion <папка probe>               -> кисть-предмет, не дотягивается, появление/исчезновение реквизита за кадр,
                                                                          заглушки ядра, поворот за кадр, проход сквозь, выбитые кадры (код 1 — есть проблемы)
  python production/L005/film/qa.py glitch <видео>                     -> выбитые кадры по всему видео (кадр-сирота, провал яркости на 1 кадр)
  Телеметрию и кадры даёт: node production/L005/film/probe.mjs <film.html> <папка> --shots 34,37 [--around]
"""
import json, os, sys, subprocess, math
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageStat
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass
D = os.path.dirname(os.path.abspath(__file__)); L = os.path.dirname(D); OUT = os.path.join(D, 'out'); QA = os.path.join(OUT, 'qa')
os.makedirs(QA, exist_ok=True)
FPS = 30
TM = json.load(open(os.path.join(L, 'animatic', 'timing.json'), encoding='utf-8')); SH = TM['shots']
for _s in SH: _s.setdefault('ch', _s.get('beat')); _s.setdefault('framing', _s.get('size', ''))   # L006: бит = глава шотлиста
WJ = json.load(open(os.path.join(L, 'animatic', 'words.json'), encoding='utf-8'))['words']
F = ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf', 15); FB = ImageFont.truetype(r'C:\Windows\Fonts\arialbd.ttf', 18)
fmt = lambda t: f'{int(t // 60)}:{t % 60:04.1f}'

def word_at(t):
    for w in WJ:
        if w['s'] - .05 <= t <= w['e'] + .1: return f"{w['sp'][:7]}:{w['w']}"
    return '—'

def frames(video, t0, t1, every, tmp, w=384, h=216, T0=0.0):
    """кадры видео в [t0, t1) с шагом every кадров (ffmpeg select) -> список картинок"""
    os.makedirs(tmp, exist_ok=True)
    for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
    f0, f1 = round(t0 * FPS), round(t1 * FPS)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t0 - T0:.3f}', '-i', video, '-t', f'{t1 - t0:.3f}', '-vf', f"select='not(mod(n\\,{every}))',scale={w}:{h}", '-vsync', '0', os.path.join(tmp, 'f%04d.jpg')], check=True)
    fs = sorted(os.listdir(tmp)); return [(f0 + i * every, Image.open(os.path.join(tmp, f)).copy()) for i, f in enumerate(fs)]

def sheets(video, chs, every=3):
    # видео главы начинается не с 0 фильма: F0 из <видео>.frames.json (final.mjs) -> T0; все времена ниже — время фильма
    fj = video[:-4] + '.frames.json'; T0 = json.load(open(fj, encoding='utf-8'))['F0'] / FPS if os.path.exists(fj) else 0.0
    vend = T0 + float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout) - .07   # экспорт кончается раньше конца главы (граница фразы)
    for ch in chs:
        shots = [s for s in SH if s['ch'] == ch]
        # 1) каждый every-й кадр каждого плана
        tiles = []
        for s in shots:
            if min(s['end'], vend) - max(s['start'], T0) < .1: continue
            for fi, im in frames(video, max(s['start'], T0), min(s['end'], vend), every, os.path.join(QA, f'tmp_{os.getpid()}'), T0=T0):
                tiles.append((s, fi, im))
        cols, w, h, per = 8, 384, 216, 64
        for p in range(0, len(tiles), per):
            part = tiles[p:p + per]; rows = (len(part) + cols - 1) // cols
            c = Image.new('RGB', (cols * w, rows * (h + 20)), (14, 14, 18)); d = ImageDraw.Draw(c)
            for i, (s, fi, im) in enumerate(part):
                x, y = (i % cols) * w, (i // cols) * (h + 20)
                c.paste(im, (x, y + 20)); d.text((x + 3, y + 2), f"#{s['n']} f{fi} {fi / FPS:.2f}s {word_at(fi / FPS)}", fill=(255, 212, 138), font=F)
            c.save(os.path.join(QA, f'ch{ch}_p{p // per + 1}.jpg'), quality=88)
        # 2) на план 3 кадра: начало, рывок/событие, конец (сводный лист главы)
        rows = []
        for s in shots:
            ev = s.get('snap') or (s.get('whip') or {}).get('t') or s['dur'] * .5
            ts = [s['start'] + .05, s['start'] + min(ev + .12, s['dur'] - .1), s['end'] - .07]
            ts = [min(max(q, T0), vend) for q in ts]
            ims = []
            for t in ts:
                tmp = os.path.join(QA, f'one_{os.getpid()}.jpg')
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t - T0:.3f}', '-i', video, '-frames:v', '1', '-vf', 'scale=480:270', tmp], check=True)
                ims.append((t, Image.open(tmp).copy()))
            rows.append((s, ims))
        cols = 2; w, h = 480 * 3, 270 + 26; R = (len(rows) + 1) // 2
        c = Image.new('RGB', (cols * w + 10, R * h), (14, 14, 18)); d = ImageDraw.Draw(c)
        for i, (s, ims) in enumerate(rows):
            x, y = (i % cols) * (w + 10), (i // cols) * h
            d.text((x + 4, y + 3), f"#{s['n']} {fmt(s['start'])} {s['dur']:.1f}s {s['loc']} · {s['framing'][:50]}", fill=(255, 212, 138), font=FB)
            for j, (t, im) in enumerate(ims):
                c.paste(im, (x + j * 480, y + 26)); d.text((x + j * 480 + 4, y + 30), f"{['начало', 'событие', 'конец'][j]} {fmt(t)} «{word_at(t)}»", fill=(255, 255, 255), font=F)
        c.save(os.path.join(OUT, f'qa_ch{ch}.jpg'), quality=88)
        print('ch', ch, 'tiles', len(tiles), '->', os.path.join(OUT, f'qa_ch{ch}.jpg'))

def opacity(kdir, wdir):
    """герой непрозрачен: на чёрном (k) и на белом (w) пиксели героя совпадают; где k тёмный фон — не герой"""
    ks = sorted(f for f in os.listdir(kdir) if f.endswith('.png') or f.endswith('.jpg'))
    rep, tiles = [], []
    for f in ks:
        a = Image.open(os.path.join(kdir, f)).convert('RGB'); b = Image.open(os.path.join(wdir, f.replace('k-', 'w-'))).convert('RGB')
        # маска героя: пиксель «не фон» на обоих (на чёрном не чёрный И на белом не белый)
        ga, gb = a.convert('L'), b.convert('L')
        mask = Image.eval(ImageChops.multiply(ga.point(lambda v: 255 if v > 12 else 0), gb.point(lambda v: 255 if v < 243 else 0)), lambda v: 255 if v else 0)
        diff = ImageChops.difference(a, b).convert('L')
        st = ImageStat.Stat(diff, mask); n = ImageStat.Stat(mask).sum[0] / 255
        bad = Image.eval(ImageChops.multiply(diff.point(lambda v: 255 if v > 40 else 0), mask), lambda v: v)
        nb = ImageStat.Stat(bad).sum[0] / 255
        rep.append((f, int(n), round(st.mean[0], 2) if n else 0, int(nb)))
        t = Image.new('RGB', (3 * 480, 270)); t.paste(a.resize((480, 270)), (0, 0)); t.paste(b.resize((480, 270)), (480, 0)); t.paste(Image.merge('RGB', [bad.resize((480, 270))] * 3), (960, 0)); tiles.append((f, t))
    c = Image.new('RGB', (1440, len(tiles) * 292), (14, 14, 18)); d = ImageDraw.Draw(c)
    for i, (f, t) in enumerate(tiles): c.paste(t, (0, i * 292 + 22)); d.text((4, i * 292 + 3), f'{f}: чёрный фон | белый фон | пиксели героя, которые различаются > 40 (просвечивание)', fill=(255, 212, 138), font=F)
    c.save(os.path.join(QA, 'opacity.jpg'), quality=88)
    print('кадр | пикселей героя | средняя разница внутри героя | пикселей с разницей > 40')
    for r in rep: print(' | '.join(map(str, r)))

def mouths(chs):
    print('план | кадр | кто говорит на плане (интервалы, с от начала плана)')
    for s in SH:
        if s['ch'] not in chs: continue
        ws = [w for w in WJ if s['start'] - .01 <= w['s'] < s['end'] and w['sp'] != 'NARRATOR']
        sp = {}
        for w in ws: sp.setdefault(w['sp'], []).append((round(w['s'] - s['start'], 2), round(w['e'] - s['start'], 2)))
        txt = '; '.join(f"{k}: {v[0][0]}–{v[-1][1]}" for k, v in sp.items()) or 'никто (закадр рассказчика) — рты закрыты'
        print(f"#{s['n']} | {s['framing'][:40]} | {txt}")

# ===================== ленты движений и автопроверки (ведущий, ревью раунда 1) =====================
def event_frames(s):
    """кадры событий плана: s.ev (колонка «событие»), рывок, вип-пан; нет — середина плана"""
    ev = [e['t'] for e in s.get('ev') or []] + ([s['snap']] if s.get('snap') is not None else []) + ([s['whip']['t']] if s.get('whip') else [])
    if not ev: ev = [s['dur'] * .5]
    f0, f1 = int(-(-s['start'] * FPS // 1)), int(-(-s['end'] * FPS // 1))
    out = []
    for t in sorted(set(round(x, 3) for x in ev)):
        F = round((s['start'] + t) * FPS); fr = [F + k for k in range(-4, 6) if f0 <= F + k < f1]
        if fr: out.append((t, F, fr))
    return out

def kick_frames():
    """кадры законной встряски камеры ядра (событие со словом, рывок, удар по слову, вип-пан: +0…0.35 с) — не «выбитые»"""
    K = set()
    for s in SH:
        ts = [e['t'] for e in s.get('ev') or []] + ([s['snap']] if s.get('snap') is not None else []) + [b['t'] for b in s.get('beats') or []] + [b['t'] for b in s.get('snaps') or []] + ([s['whip']['t'] - .15] if s.get('whip') else [])
        for t in ts:
            F = round((s['start'] + t) * FPS); K.update(range(F - 1, F + 12))
    return K

def strips(src, sel, outdir=None):
    """лента движения: на каждое событие плана — 10 кадров подряд (−4…+5) одним листом 5×2 (640×360).
    src — видео главы (mp4 + .frames.json) или папка probe.mjs (F-<кадр>.jpg). sel — главы '2,3' или планы '#34,#37'."""
    outdir = outdir or os.path.join(QA, 'strips'); os.makedirs(outdir, exist_ok=True)
    shots = [s for s in SH if (('#' in sel) and s['n'] in [int(x.strip('#')) for x in sel.split(',')]) or (('#' not in sel) and s['ch'] in [int(x) for x in sel.split(',')])]
    isdir = os.path.isdir(src); T0 = 0.0
    if not isdir:
        fj = src[:-4] + '.frames.json'; T0 = json.load(open(fj, encoding='utf-8'))['F0'] / FPS if os.path.exists(fj) else 0.0
    def grab(F):
        if isdir:
            for ext in ('jpg', 'png'):
                p = os.path.join(src, f'F-{F:05d}.{ext}')
                if os.path.exists(p): return Image.open(p).convert('RGB').resize((640, 360))
            return None
        tmp = os.path.join(QA, f'strip_{os.getpid()}.jpg')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{F / FPS - T0 + .001:.3f}', '-i', src, '-frames:v', '1', '-vf', 'scale=640:360', tmp], check=True)
        return Image.open(tmp).convert('RGB').copy()
    made = []
    for s in shots:
        for t, Fe, fr in event_frames(s):
            ims = [(F, grab(F)) for F in fr]; ims = [(F, im) for F, im in ims if im is not None]
            if not ims: continue
            c = Image.new('RGB', (5 * 640, 2 * 384 + 30), (14, 14, 18)); d = ImageDraw.Draw(c)
            d.text((6, 6), f"#{s['n']} {fmt(s['start'])} · событие {t:.2f} с (F{Fe}) · {s['event'][:120]}", fill=(255, 212, 138), font=FB)
            for i, (F, im) in enumerate(ims):
                x, y = (i % 5) * 640, 30 + (i // 5) * 384
                c.paste(im, (x, y + 22)); d.text((x + 4, y + 3), f"F{F} ({F - Fe:+d}) {word_at(F / FPS)}", fill=(255, 255, 255) if F != Fe else (255, 120, 90), font=FB)
            p = os.path.join(outdir, f"s{s['n']:03d}_F{Fe}.jpg"); c.save(p, quality=88); made.append(p)
    print('лент', len(made), '->', outdir); return made

def motion(pdir, tol=1.0):
    """автопроверки по телеметрии probe.mjs (tl.json) и кадрам (F-*.jpg):
    1) кисть-предмет: предмет в кисти (act.held) дальше 0.5 r кисти от неё; цель кисти дальше длины руки (кисть не дотянулась — предмет не касается);
    2) реквизит (act.track / plane.item): появился или исчез за 1 кадр внутри плана, скачок > 12 % ширины за кадр;
    3) заглушки ядра в финале (фигурки-таблички, окна сплитов, вещи-события, лампа, 3D-прокси, фото без лица, подпись без героя);
    4) герои: поворот лица в обратную сторону быстрее 4 кадров; два героя наложены (> 35 %) на одной глубине, один движется — проход сквозь;
    5) выбитые кадры: кадр резко отличается от обоих соседей, соседи похожи."""
    d = json.load(open(os.path.join(pdir, 'tl.json'), encoding='utf-8')); FR = {int(k): v for k, v in d['frames'].items()}; SHO = {int(k): v for k, v in d['shots'].items()}
    Fs = sorted(FR); bad = []
    def B(F, kind, msg): bad.append((F, SHO.get(F), kind, msg))
    for F in Fs:
        for r in FR[F]:
            if r['k'] == 'h':
                dist = math.dist(r['hand'], r['anchor'])
                if dist > 6: B(F, 'кисть-предмет', f"{r['id']}: предмет в {dist:.0f} px от кисти")
            elif r['k'] == 'p':
                for sd, req in (('L', r.get('reqL')), ('R', r.get('reqR'))):
                    if req:
                        h = r['hl' if sd == 'L' else 'hr']; gap = math.dist(h, req)
                        if gap > max(6, .09 * r['r']) and (r.get('held' + sd)): B(F, 'не дотягивается', f"{r['name']} {sd}: предмет в кисти, цель дальше руки на {gap:.0f} px")
                        elif gap > max(10, .2 * r['r']): B(F, 'не дотягивается', f"{r['name']} {sd}: цель дальше руки на {gap:.0f} px")
            elif r['k'] == 'arm' and not r.get('reach'): B(F, 'не дотягивается', f"рука вставки: кисть {math.dist(r['hand'], r['req']):.0f} px до цели")
            elif r['k'] == 's': B(F, 'заглушка ядра', f"{r['kind']}: {r.get('text', '')}")
    # реквизит: появление/исчезновение за кадр, скачки
    for i in range(1, len(Fs)):
        a, b = Fs[i - 1], Fs[i]
        if b != a + 1 or SHO.get(a) != SHO.get(b): continue
        A = {r['id']: r for r in FR[a] if r['k'] == 'i'}; Bm = {r['id']: r for r in FR[b] if r['k'] == 'i'}
        # переход кисть <-> лежит: предмет, который в соседнем кадре в кисти (k 'h', тот же id), не «исчез» и не «появился»
        HA = {r.get('id') for r in FR[a] if r['k'] == 'h'}; HB = {r.get('id') for r in FR[b] if r['k'] == 'h'}
        for k in A.keys() - Bm.keys():
            if A[k].get('state') not in ('gone',) and k not in HB: B(b, 'исчез за кадр', k)
        for k in Bm.keys() - A.keys():
            if Bm[k].get('state') not in ('enter',) and k not in HA: B(b, 'появился за кадр', k)
        for k in A.keys() & Bm.keys():
            if math.dist(A[k]['P'], Bm[k]['P']) > 1920 * .12: B(b, 'скачок предмета', f"{k}: {math.dist(A[k]['P'], Bm[k]['P']):.0f} px за кадр")
        # герои: поворот лица и проход сквозь
        PA = {r['name']: r for r in FR[a] if r['k'] == 'p'}; PB = {r['name']: r for r in FR[b] if r['k'] == 'p'}
        for nm in PA.keys() & PB.keys():
            p, q = PA[nm], PB[nm]
            if p['view'] != 'front' and q['view'] != 'front' and p['view'] != 'back' and q['view'] != 'back' and p['facing'] != q['facing']: B(b, 'поворот за кадр', f"{nm}: {p['view']}{p['facing']:+d} -> {q['view']}{q['facing']:+d}")
        names = list(PB)
        for x in range(len(names)):
            for y in range(x + 1, len(names)):
                p, q = PB[names[x]], PB[names[y]]
                if abs(p['feet'][1] - q['feet'][1]) > 40 or p.get('pin') == 'seat' or q.get('pin') == 'seat': continue
                w = (p['r'] + q['r']) * .9
                if abs(p['feet'][0] - q['feet'][0]) < w * .65:
                    mv = any(nm in PA and math.dist(PA[nm]['feet'], PB[nm]['feet']) > 1.5 for nm in (names[x], names[y]))
                    if mv: B(b, 'проход сквозь', f"{names[x]} и {names[y]} на одной глубине, наложены")
    # выбитые кадры по картинкам
    ims = {}
    for F in Fs:
        p = os.path.join(pdir, f'F-{F:05d}.jpg')
        if os.path.exists(p): ims[F] = Image.open(p).convert('L').resize((192, 108))
    def diff(a, b): return ImageStat.Stat(ImageChops.difference(ims[a], ims[b])).mean[0]
    KF = kick_frames()
    for F in Fs:
        if F in KF: continue
        if F - 1 in ims and F + 1 in ims and F in ims and SHO.get(F - 1) == SHO.get(F) == SHO.get(F + 1):
            dn, dp, dpn = diff(F - 1, F), diff(F, F + 1), diff(F - 1, F + 1)
            if min(dn, dp) > 6 and min(dn, dp) > 3 * max(dpn, 1.0): B(F, 'выбитый кадр', f"Δ {dn:.1f}/{dp:.1f} при соседях {dpn:.1f}")
    # отчёт: по видам, без повтора одной строки на соседних кадрах
    seen, rows = set(), []
    for F, n, kind, msg in sorted(bad):
        key = (n, kind, msg.split(':')[0])
        if key in seen: continue
        seen.add(key); rows.append((F, n, kind, msg))
    print(f'кадров {len(Fs)}; проблем {len(rows)}')
    for F, n, kind, msg in rows: print(f"  #{n} F{F} [{kind}] {msg}")
    return rows

def glitch(video, chs=None):
    """выбитые кадры по всему видео главы: кадр резко отличается от обоих соседей (соседи похожи) — провал яркости, кадр-сирота"""
    fj = video[:-4] + '.frames.json'; meta = json.load(open(fj, encoding='utf-8')) if os.path.exists(fj) else {'F0': 0, 'all': []}
    cuts = set(); [cuts.update({s['F'], s['F'] - 1}) for s in meta.get('all', [])]; KF = kick_frames()
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', video, '-vf', 'scale=160:90,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    prev2 = prev = None; i = 0; out = []
    import array
    def md(a, b): return sum(abs(x - y) for x, y in zip(a, b)) / len(a)
    while True:
        buf = p.stdout.read(160 * 90)
        if len(buf) < 160 * 90: break
        cur = array.array('B', buf)
        if prev2 is not None:
            F = meta['F0'] + i - 1
            if F not in cuts and F + 1 not in cuts and F not in KF:
                dn, dp, dpn = md(prev2, prev), md(prev, cur), md(prev2, cur)
                if min(dn, dp) > 6 and min(dn, dp) > 3 * max(dpn, 1.0): out.append((F, dn, dp, dpn))
        prev2, prev = prev, cur; i += 1
    print(f'кадров {i}; выбитых {len(out)}')
    for F, dn, dp, dpn in out:
        s = next((q for q in SH if q['start'] * FPS <= F < q['end'] * FPS), None)
        print(f"  F{F} {fmt(F / FPS)} #{s['n'] if s else '?'}: Δ {dn:.1f}/{dp:.1f}, соседи {dpn:.1f}")
    return out

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'sheets': sheets(sys.argv[2], [int(x) for x in sys.argv[3].split(',')], int(sys.argv[sys.argv.index('--every') + 1]) if '--every' in sys.argv else 3)
    elif cmd == 'opacity': opacity(sys.argv[2], sys.argv[3])
    elif cmd == 'mouths': mouths([int(x) for x in sys.argv[2].split(',')])
    elif cmd == 'strips': strips(sys.argv[2], sys.argv[3], sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else None)
    elif cmd == 'motion': sys.exit(1 if motion(sys.argv[2]) else 0)
    elif cmd == 'glitch': glitch(sys.argv[2])
