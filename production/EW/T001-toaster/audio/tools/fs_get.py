# Download Freesound HQ previews after reading the licence on each sound page. python -I fs_get.py <assets_dir> id:category:name ...
import sys, re, json, urllib.request, os, time, html
UA = {"User-Agent": "Mozilla/5.0"}
out_dir = sys.argv[1]; res = []
for spec in sys.argv[2:]:
    sid, cat, name = spec.split(":")
    s = urllib.request.urlopen(urllib.request.Request(f"https://freesound.org/s/{sid}/", headers=UA), timeout=30)
    url = s.geturl(); t = s.read().decode("utf-8", "replace")
    lic = "CC0 1.0" if re.search(r'publicdomain/zero/1\.0|Creative Commons 0', t) else None
    au = re.search(r'/people/([^/]+)/sounds/', url).group(1)
    title = html.unescape(re.search(r'<title>(.*?)</title>', t, re.S).group(1)).strip()
    hq = re.search(r'https://cdn\.freesound\.org/previews/[^"]+-hq\.(?:ogg|mp3)', t)
    if not hq: lq = re.search(r'https://cdn\.freesound\.org/previews/[^"]+-lq\.(ogg|mp3)', t); hq = lq.group(0).replace("-lq.", "-hq.") if lq else None
    else: hq = hq.group(0)
    hq = hq.replace(".mp3", ".ogg") if hq else None
    if not lic or not hq: print("SKIP", sid, lic, hq); continue
    os.makedirs(os.path.join(out_dir, cat), exist_ok=True)
    fn = f"{cat}/{name}_{au}_{sid}.ogg"; p = os.path.join(out_dir, fn)
    if not os.path.exists(p):
        with open(p, "wb") as f: f.write(urllib.request.urlopen(urllib.request.Request(hq, headers=UA), timeout=60).read())
    print("OK", fn, "|", title[:80])
    res.append({"file": fn, "category": cat, "id": int(sid), "title": title, "author": au, "url": url, "licence": lic})
    time.sleep(1)
mp = os.path.join(out_dir, "manifest_raw.json"); old = json.load(open(mp, encoding="utf-8")) if os.path.exists(mp) else []
d = {r["file"]: r for r in old + res}; json.dump(list(d.values()), open(mp, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
