# Freesound search (CC0 filter) -> id, author, title, duration. Usage: python -I fs_search.py "query" ["query"...]
import sys, re, urllib.request, urllib.parse, html, time
UA = {"User-Agent": "Mozilla/5.0"}
def search(q):
    u = "https://freesound.org/search/?" + urllib.parse.urlencode({"q": q, "f": 'license:"Creative Commons 0"', "s": "Relevance"})
    t = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read().decode("utf-8", "replace")
    out = []
    for blk in t.split('class="bw-search__result')[1:]:
        m = re.search(r'/people/([^/]+)/sounds/(\d+)/', blk); ti = re.search(r'title="([^"]+)"', blk)
        d = re.search(r'(\d+:\d+(?:\.\d+)?)\s*<', blk) or re.search(r'data-duration="([\d.]+)"', blk)
        pv = re.search(r'https://cdn\.freesound\.org/previews/[^"]+-lq\.mp3', blk)
        if m: out.append((m.group(2), m.group(1), html.unescape(ti.group(1)) if ti else "", d.group(1) if d else "?", pv.group(0) if pv else ""))
    return out
for q in sys.argv[1:]:
    print("##", q)
    for r in search(q)[:10]: print("  ", r[0], r[1], "|", r[2], "|", r[3])
    time.sleep(1.5)
