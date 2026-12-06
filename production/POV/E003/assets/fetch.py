# -*- coding: utf-8 -*-
"""E003: скачать тяжёлые исходники, которые не лежат в git.
  • фототекстуры CC0 (Poly Haven) → assets/tex/<id>/{diff,nor,rough,ao}.jpg — id берутся из set_mine.js (pbr('<id>', …))
  • настоящие записи CC0 (Freesound) → audio/assets/<cat>/<file> — по audio/assets/manifest.json (страница звука → HQ-превью)
Запуск из production/POV/E003:  python -X utf8 assets/fetch.py"""
import json, os, re, urllib.request
H = {'User-Agent': 'Mozilla/5.0'}
D = os.path.dirname(os.path.abspath(__file__)); E = os.path.dirname(D)
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=120).read()
# текстуры
ids = sorted(set(re.findall(r"pbr\('([a-z0-9_]+)'", open(os.path.join(E, 'set_mine.js'), encoding='utf8').read())))
for i in ids:
    os.makedirs(os.path.join(D, 'tex', i), exist_ok=True); d = json.loads(get(f'https://api.polyhaven.com/files/{i}'))
    for key, name in [('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough'), ('AO', 'ao')]:
        dst = os.path.join(D, 'tex', i, name + '.jpg')
        if key in d and not os.path.exists(dst): open(dst, 'wb').write(get(d[key]['2k']['jpg']['url']))
    print('tex', i)
# звуки
for m in json.load(open(os.path.join(E, 'audio', 'assets', 'manifest.json'), encoding='utf-8')):
    dst = os.path.join(E, 'audio', 'assets', m['file'])
    if os.path.exists(dst) or 'freesound.org' not in m.get('url', ''): continue
    os.makedirs(os.path.dirname(dst), exist_ok=True); page = get(m['url']).decode('utf8', 'replace')
    ext = os.path.splitext(dst)[1].lstrip('.'); pv = re.findall(r'https://cdn\.freesound\.org/previews/[^"]*-hq\.' + ('ogg' if ext == 'ogg' else 'mp3'), page)
    if pv: open(dst, 'wb').write(get(pv[0])); print('snd', m['file'])
    else: print('нет превью', m['url'])
