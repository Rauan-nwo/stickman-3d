"""Счётчик года и населения для кадра макета -> ASS-подписи.
  python work/city/counter.py <shot> <out.ass>
Год берётся из ключей кадра (work/city/shots.json), население — линейно между точками ряда
(raw/research/2026-12-08-ny-timeline-factcheck.md). ВНИМАНИЕ к ряду: до 1790 — оценки, не сверены;
1890–1897 продолжены прежним темпом (город в старых границах), скачок в 1898 — объединение пяти районов
(значение 1898–1899 получено обратным продолжением темпа 1900–1910). Между переписями — интерполяция."""
import json, os, sys

POP = [(1609, 0), (1625, 200), (1656, 1000), (1664, 1500), (1698, 4937), (1723, 7248), (1756, 13046), (1771, 21863),
       (1786, 23614), (1790, 33131), (1800, 60515), (1810, 96373), (1820, 123706), (1830, 202589), (1840, 312710),
       (1850, 515547), (1860, 813669), (1870, 942292), (1880, 1206299), (1890, 1515301), (1897.99, 1762000),
       (1898, 3171000), (1900, 3437202), (1910, 4766883), (1920, 5620048), (1930, 6930446), (1940, 7454995),
       (1950, 7891957), (1960, 7783314), (1970, 7894798), (1980, 7071639), (1990, 7322564), (2000, 8008278),
       (2010, 8175133), (2020, 8804190), (2025, 8600000), (2026, 8600000)]

def pop(y):
    if y <= POP[0][0]:
        return POP[0][1]
    for (y0, p0), (y1, p1) in zip(POP, POP[1:]):
        if y <= y1:
            return p0 + (p1 - p0) * (y - y0) / (y1 - y0)
    return POP[-1][1]

def fmt(p):
    p = int(round(p, -2 if p < 100000 else -3))
    return f'{p:,}'

def year_at(keys, t):
    for k0, k1 in zip(keys, keys[1:]):
        if t <= k1['t']:
            return k0['year'] + (k1['year'] - k0['year']) * (t - k0['t']) / (k1['t'] - k0['t'])
    return keys[-1]['year']

def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f'{h}:{m:02d}:{s:05.2f}'

if __name__ == '__main__':
    shot, out = sys.argv[1], sys.argv[2]
    here = os.path.dirname(os.path.abspath(__file__))
    spec = json.load(open(os.path.join(here, 'shots.json'), encoding='utf-8'))[shot]
    fps = spec['fps']; n = int(round(spec['keys'][-1]['t'] * fps))
    head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Year,Bahnschrift,150,&H00F2F6FA,&H00FFFFFF,&H5A000000,&H78000000,-1,0,0,0,100,100,2,0,1,0,3,1,90,90,150,1
Style: Pop,Bahnschrift,46,&H00DCE6EE,&H00FFFFFF,&H5A000000,&H78000000,0,0,0,0,100,100,3,0,1,0,2,1,96,90,96,1
Style: Lab,Bahnschrift,26,&H0096C8E6,&H00FFFFFF,&H5A000000,&H78000000,0,0,0,0,100,100,6,0,1,0,2,1,98,90,300,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    # имя места по годам: до голландцев — Mannahatta (имя ленапе), 1625–1664 New Amsterdam, дальше New York
    names = [(-1e9, 'MANNAHATTA'), (1625, 'NEW AMSTERDAM'), (1664, 'NEW YORK')]
    yrs = [year_at(spec['keys'], f / fps) for f in range(n)]
    for i, (y0, nm) in enumerate(names):
        y1 = names[i + 1][0] if i + 1 < len(names) else 1e9
        fr = [f for f in range(n) if y0 <= yrs[f] < y1]
        if fr:
            ev.append(f"Dialogue: 0,{ts(fr[0] / fps)},{ts((fr[-1] + 1) / fps)},Lab,,0,0,0,,{nm}")
    prev = None; start = 0
    rows = []
    for f in range(n):
        y = year_at(spec['keys'], f / fps)
        rows.append((int(y), fmt(pop(y))))
    for f in range(n + 1):
        cur = rows[f] if f < n else None
        if cur != prev:
            if prev is not None:
                a, b = ts(start / fps), ts(f / fps)
                ev.append(f"Dialogue: 1,{a},{b},Year,,0,0,0,,{prev[0]}")
                ev.append(f"Dialogue: 1,{a},{b},Pop,,0,0,0,,{prev[1]}  PEOPLE" if prev[1] != '0' else f"Dialogue: 1,{a},{b},Pop,,0,0,0,, ")
            prev, start = cur, f
    open(out, 'w', encoding='utf-8').write(head + '\n'.join(ev) + '\n')
    print(out, len(ev), 'events')
