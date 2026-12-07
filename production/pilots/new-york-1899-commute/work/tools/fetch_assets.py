"""Качает CC0-материалы пилота (Poly Haven, ambientCG) в assets/tex/ (в git не идёт).
Запуск из корня пилота:  python work/tools/fetch_assets.py [--res 2k] [--only id1,id2]
Список — work/tools/assets_list.json. Повторный запуск докачивает только недостающее."""
import json, os, sys, io, zipfile, urllib.request, concurrent.futures as cf, argparse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'tex')
UA = {'User-Agent': 'asset-fetch/1.0'}

def http(url, timeout=120):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read()

def save(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return 0
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = http(url)
    with open(path + '.part', 'wb') as f:
        f.write(data)
    os.replace(path + '.part', path)
    return len(data)

PH_MAPS = {'Diffuse': 'diff', 'nor_gl': 'nor_gl', 'Rough': 'rough', 'Displacement': 'disp', 'AO': 'ao', 'Metal': 'metal'}

def ph_texture(aid, res):
    files = json.loads(http(f'https://api.polyhaven.com/files/{aid}'))
    got, n = {}, 0
    for key, short in PH_MAPS.items():
        if key not in files:
            continue
        r = res if res in files[key] else sorted(files[key])[0]
        fmt = 'jpg' if 'jpg' in files[key][r] else 'png'
        p = os.path.join(OUT, 'polyhaven', aid, f'{aid}_{short}_{r}.{fmt}')
        n += save(files[key][r][fmt]['url'], p)
        got[short] = os.path.relpath(p, ROOT).replace('\\', '/')
    return got, n

def ph_hdri(aid, res):
    files = json.loads(http(f'https://api.polyhaven.com/files/{aid}'))
    r = res if res in files['hdri'] else '4k'
    p = os.path.join(OUT, 'hdri', f'{aid}_{r}.hdr')
    n = save(files['hdri'][r]['hdr']['url'], p)
    return {'hdr': os.path.relpath(p, ROOT).replace('\\', '/')}, n

def ph_model(aid, res):
    files = json.loads(http(f'https://api.polyhaven.com/files/{aid}'))
    r = res if res in files['gltf'] else sorted(files['gltf'])[0]
    g = files['gltf'][r]['gltf']
    base = os.path.join(OUT, 'models', aid)
    n = save(g['url'], os.path.join(base, f'{aid}_{r}.gltf'))
    for rel, inc in g.get('include', {}).items():
        n += save(inc['url'], os.path.join(base, rel))
    return {'gltf': os.path.relpath(os.path.join(base, f'{aid}_{r}.gltf'), ROOT).replace('\\', '/')}, n

ACG_MAPS = {'Color': 'diff', 'NormalGL': 'nor_gl', 'Roughness': 'rough', 'Displacement': 'disp',
            'Metalness': 'metal', 'AmbientOcclusion': 'ao', 'Opacity': 'opacity'}

def acg_texture(aid, res):
    d = os.path.join(OUT, 'ambientcg', aid)
    tag = res.upper()
    got = {}
    if not (os.path.isdir(d) and any(f.endswith('.jpg') for f in os.listdir(d))):
        os.makedirs(d, exist_ok=True)
        data = http(f'https://ambientcg.com/get?file={aid}_{tag}-JPG.zip', timeout=300)
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            for nm in z.namelist():
                if nm.lower().endswith('.jpg') and 'NormalDX' not in nm:
                    with open(os.path.join(d, nm), 'wb') as f:
                        f.write(z.read(nm))
        n = len(data)
    else:
        n = 0
    for f in sorted(os.listdir(d)):
        for key, short in ACG_MAPS.items():
            if f.endswith(f'_{key}.jpg'):
                got[short] = os.path.relpath(os.path.join(d, f), ROOT).replace('\\', '/')
    return got, n

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--res', default='2k')
    ap.add_argument('--only', default='')
    a = ap.parse_args()
    lst = json.load(open(os.path.join(os.path.dirname(__file__), 'assets_list.json'), encoding='utf-8'))
    only = set(filter(None, a.only.split(',')))
    jobs = []
    for it in lst['items']:
        if only and it['id'] not in only:
            continue
        res = it.get('res', a.res)
        fn = {('polyhaven', 'texture'): ph_texture, ('polyhaven', 'hdri'): ph_hdri,
              ('polyhaven', 'model'): ph_model, ('ambientcg', 'texture'): acg_texture}[(it['source'], it['kind'])]
        jobs.append((it, fn, res))
    man_path = os.path.join(OUT, 'manifest.json')
    man = json.load(open(man_path, encoding='utf-8')) if os.path.exists(man_path) else {}
    total = 0
    def run(j):
        it, fn, res = j
        try:
            got, n = fn(it['id'], res)
            return it, got, n, None
        except Exception as e:
            return it, None, 0, repr(e)
    with cf.ThreadPoolExecutor(6) as ex:
        for it, got, n, err in ex.map(run, jobs):
            if err:
                print('FAIL', it['id'], err)
                continue
            total += n
            man[it['id']] = {'source': it['source'], 'kind': it['kind'], 'use': it.get('use', ''), 'files': got}
            print('ok', it['id'], f'{n/1e6:.1f} MB', sorted(got))
    os.makedirs(OUT, exist_ok=True)
    json.dump(man, open(man_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'скачано {total/1e6:.0f} МБ, в манифесте {len(man)} записей -> {man_path}')

if __name__ == '__main__':
    main()
