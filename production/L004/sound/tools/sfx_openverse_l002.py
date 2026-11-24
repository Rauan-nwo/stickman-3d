#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
L002: копия sfx_openverse.py с новыми NEEDS (только source=freesound).
sfx_openverse_l002.py search [P]        # query Openverse for every need of priority <= P (default 2), cache JSON
sfx_openverse.py download [P]      # download the first N usable candidates per need (spot 6, amb 4)
sfx_openverse.py landing IDS.json  # fetch the Freesound landing page of each chosen id, record licence + format
sfx_openverse.py status            # calls used today, remaining (last rate-limit headers)

Run with:  python -I sfx_openverse.py ...   (nothing downloaded is ever executed; audio only)

Licences: only CC0 and Public Domain Mark are requested (license=cc0,pdm) and re-checked per item; titles / creators
that look like re-uploads of commercial libraries are dropped. Only generic search words are sent.
Anonymous Openverse: ~20 req/min, 200/day -> one request every 4 s, hard stop at BUDGET calls per day, every
response cached (a cached query is never sent again).

Layout (audio is git-ignored):
    lib/_dl/openverse/cache/<query>.json         raw API responses
    lib/_dl/openverse/<need>/<id8>.<ext>         candidates (each need its own dir)
    lib/_dl/openverse/candidates.json            need -> [{id, title, creator, landing, url, licence, ...}]
    lib/_dl/openverse/landing.json               id -> licence + format read from the landing page
    lib/_dl/openverse/calls.json                 date -> calls sent, last rate-limit headers
"""
import datetime
import html as htmlmod
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent / "lib" / "_dl" / "openverse"
API = "https://api.openverse.org/v1/audio/"
UA = "audio-search-script/1.0"
ALLOWED = {"cc0", "pdm"}
BUDGET = 190
BAD = re.compile(r"(^[A-Z]{1,4}\d{1,3}[-_ ]\d{1,3}[-_ ]|\bPSE_|hollywood\s*edge|sound\s*ideas|\bbbc\b|series\s*6000|"
                 r"sound\s*dogs|soundsnap|audiojungle|pond5|epidemic|artlist|youtube audio library)", re.I)

# need: (priority, kind, queries, min s, max s)   — L002 (20.11.2026), только новые классы
NEEDS = {
    # ---------------- подложки
    "amb_sea": (1, "amb", ["ocean waves calm", "gentle sea waves shore"], 20, 1200),
    "amb_river": (1, "amb", ["mountain stream", "creek flowing water"], 20, 1200),
    "amb_stadium": (1, "amb", ["empty stadium", "night wind open field"], 20, 1200),
    "amb_gym": (1, "amb", ["boxing gym", "punching bag"], 10, 1200),
    "amb_turbine": (1, "amb", ["gas turbine", "generator hum outside"], 20, 1200),
    "amb_city_night": (1, "amb", ["distant city night", "city ambience balcony"], 20, 1200),
    "amb_lecture": (1, "amb", ["audience murmur before", "auditorium ambience"], 20, 1200),
    "amb_exchange": (1, "amb", ["crowd murmur large hall", "reception crowd ambience"], 20, 1200),
    "amb_court": (1, "amb", ["empty hall room tone", "large empty room ambience"], 20, 1200),
    # ---------------- точечные
    "fx_bell_strike": (1, "spot", ["large bell strike", "brass bell hit"], 1, 60),
    "fx_confetti_pop": (1, "spot", ["party popper", "confetti cannon"], 0.1, 30),
    "fx_confetti_fall": (1, "spot", ["confetti", "paper shreds falling"], 0.5, 60),
    "fx_gavel": (1, "spot", ["gavel"], 0.1, 30),
    "fx_boxing_bell": (1, "spot", ["boxing bell"], 0.3, 30),
    "fx_punch_pad": (1, "spot", ["punching mitts", "boxing punches"], 0.3, 60),
    "fx_cork_pop": (1, "spot", ["champagne cork pop", "cork pop"], 0.1, 30),
    "fx_spark": (1, "spot", ["electric spark", "electrical arc crackle"], 0.1, 30),
    "fx_cable_unplug": (1, "spot", ["unplug cable", "plug into socket"], 0.1, 30),
    "fx_tape_rip": (1, "spot", ["packing tape", "duct tape rip"], 0.3, 60),
    "fx_safe_open": (1, "spot", ["safe door open", "vault door"], 0.5, 60),
    "fx_safe_close": (1, "spot", ["safe door close", "heavy metal door close"], 0.3, 60),
    "fx_safe_handle": (1, "spot", ["safe lock mechanism", "safe dial"], 0.3, 60),
    "fx_truck_arrive": (1, "spot", ["truck air brake", "truck arriving"], 1, 90),
    "fx_coins_pour": (1, "spot", ["coins pouring", "coins"], 0.5, 60),
    "fx_shovel_dig": (1, "spot", ["shovel digging", "shovel gravel"], 0.5, 90),
    "fx_paper_flap": (1, "spot", ["newspaper wind", "paper flapping"], 0.5, 60),
    "fx_steam_puff": (1, "spot", ["steam release", "steam hiss"], 0.3, 60),
    "fx_turbine_roar": (1, "spot", ["turbine startup", "jet engine start"], 1.5, 90),
    "fx_fence_rattle": (1, "spot", ["chain link fence", "fence rattle"], 0.3, 60),
    "fx_crowd_cheer": (1, "spot", ["crowd cheering", "applause"], 2, 90),
    "fx_calculator": (1, "spot", ["calculator buttons", "calculator"], 0.3, 60),
    "fx_scroll_unroll": (1, "spot", ["paper unroll", "parchment scroll"], 0.3, 60),
    "fx_paper_fold": (1, "spot", ["paper folding", "fold paper"], 0.2, 60),
    "fx_mug_set": (1, "spot", ["mug on table", "ceramic cup put down"], 0.1, 30),
    "fx_keys_drop": (1, "spot", ["keys drop", "keys dropped on table"], 0.1, 30),
    "fx_metal_clunk": (1, "spot", ["metal cabinet", "metal locker"], 0.2, 60),
    "fx_door_open": (1, "spot", ["door open", "door handle"], 0.3, 60),
    "fx_sand_pour": (1, "spot", ["sand pouring", "hourglass sand"], 0.5, 90),
    "fx_leaves_roll": (1, "spot", ["dry leaves", "tumbleweed"], 0.5, 90),
    "fx_phone_buzz": (1, "spot", ["phone vibrate", "phone vibrating table"], 0.2, 30),
    "fx_typing_phone": (1, "spot", ["touchscreen tapping", "phone typing"], 0.3, 60),
    # ---------------- priority 2: второй круг для слабых выдач (новые ключи, тот же класс)
    "amb_stadium_b": (2, "amb", ["stadium ambience", "parking lot night", "floodlight hum"], 20, 1200),
    "amb_turbine_b": (2, "amb", ["turbine", "power plant", "industrial generator"], 20, 1200),
    "amb_lecture_b": (2, "amb", ["audience waiting", "lecture hall"], 20, 1200),
    "amb_exchange_b": (2, "amb", ["crowd murmur", "gala"], 20, 1200),
    "amb_court_b": (2, "amb", ["church interior", "empty hall"], 20, 1200),
    "fx_bell_strike_b": (2, "spot", ["bell strike", "church bell single", "bell hammer"], 1, 60),
    "fx_boxing_bell_b": (2, "spot", ["boxing ring bell", "fight bell"], 0.3, 30),
    "fx_confetti_fall_b": (2, "spot", ["paper falling", "paper rustle"], 0.5, 60),
    "fx_confetti_pop_b": (2, "spot", ["popper", "cracker pop"], 0.1, 30),
    "fx_gavel_b": (2, "spot", ["judge gavel", "wooden mallet"], 0.1, 30),
    "fx_turbine_roar_b": (2, "spot", ["turbine", "jet engine"], 1.5, 90),
    "fx_cable_unplug_b": (2, "spot", ["unplug", "power plug"], 0.1, 30),
    "fx_safe_open_b": (2, "spot", ["safe open", "safe"], 0.5, 60),
    "fx_typing_phone_b": (2, "spot", ["touch screen"], 0.3, 60),
    # ---------------- priority 3: 2026-11-23 — физические звуки, которые играли синтезом
    "fx_hinge_creak": (3, "spot", ['door creak', 'creaky hinge'], 0.3, 30),
    "fx_page_tear": (3, "spot", ['paper tear', 'tearing paper'], 0.2, 30),
    "fx_paper_crumple": (3, "spot", ['paper crumple', 'crumpling paper'], 0.3, 30),
    "fx_pin_push": (3, "spot", ['thumbtack', 'push pin cork board'], 0.05, 20),
    "fx_boxing_bell2": (3, "spot", ['boxing bell ding', 'ring bell ding'], 0.3, 30),
    "fx_phone_ring": (3, "spot", ['old telephone ring', 'telephone ringing'], 0.5, 30),
    "fx_finger_snap": (3, "spot", ['finger snap', 'snapping fingers'], 0.05, 20),
    "fx_drip": (3, "spot", ['water drop', 'water drip'], 0.1, 20),
    "fx_glass_set": (3, "spot", ['glass on table', 'wine glass'], 0.1, 20),
    "fx_crack": (3, "spot", ['wood crack', 'stick snap'], 0.05, 20),
    "fx_eraser": (3, "spot", ['eraser rubbing', 'whiteboard erase'], 0.3, 30),
    "fx_clip_snap": (3, "spot", ['binder clip', 'clip snap'], 0.05, 20),
    "fx_gate_open": (3, "spot", ['metal gate open', 'iron gate'], 0.5, 30),
    "fx_big_switch": (3, "spot", ['breaker switch', 'big electrical switch'], 0.1, 20),
    "fx_flood_on": (3, "spot", ['stadium lights on', 'light switch heavy'], 0.1, 20),
    "fx_flip_board": (3, "spot", ['split flap display', 'flip board'], 0.3, 30),
    "fx_counter": (3, "spot", ['mechanical counter', 'tally counter clicking'], 0.3, 30),
    "fx_needle": (3, "spot", ['record scratch', 'vinyl scratch'], 0.1, 20),
    "fx_crumble": (3, "spot", ['concrete crumble', 'rubble falling'], 0.3, 30),
    "fx_paper_plane": (3, "spot", ['paper airplane', 'paper swish'], 0.2, 20),
    "fx_power_down": (3, "spot", ['power down', 'electricity shut down'], 0.5, 30),
    "fx_card_flip": (3, "spot", ['card flip', 'flipping a card'], 0.05, 20),
}


def qfile(q):
    return ROOT / "cache" / (re.sub(r"[^a-z0-9]+", "_", q.lower()).strip("_") + ".json")


def calls_load():
    p = ROOT / "calls.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def calls_save(c):
    (ROOT / "calls.json").write_text(json.dumps(c, indent=1), encoding="utf-8")


def get(url, accept="application/json"):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": accept})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read(), dict(r.headers)


def search(prio=2):
    (ROOT / "cache").mkdir(parents=True, exist_ok=True)
    today = datetime.date.today().isoformat()
    c = calls_load()
    day = c.setdefault(today, {"calls": 0, "headers": {}})
    for need, (p, _, queries, _, _) in NEEDS.items():
        if p > prio:
            continue
        for q in queries:
            f = qfile(q)
            if f.exists():
                continue
            if day["calls"] >= BUDGET:
                print("BUDGET reached (%d calls today), stop" % day["calls"])
                calls_save(c)
                return
            url = API + "?" + urllib.parse.urlencode({"q": q, "license": "cc0,pdm", "source": "freesound", "page_size": 20})
            for attempt in range(3):
                try:
                    day["calls"] += 1
                    body, hdr = get(url)
                    f.write_bytes(body)
                    day["headers"] = {k: v for k, v in hdr.items() if "ratelimit" in k.lower()}
                    n = json.loads(body).get("result_count")
                    print("searched %-34s %5s results  [%s]" % (q, n, need), flush=True)
                    break
                except Exception as e:  # back off, never hammer
                    print("  %s: %s (wait)" % (q, e), flush=True)
                    if "429" in str(e):
                        calls_save(c)
                        time.sleep(70 * (attempt + 1))
                    else:
                        time.sleep(15 * (attempt + 1))
            calls_save(c)
            time.sleep(4.0)
    calls_save(c)


def candidates(prio=2):
    out, seen = {}, set()
    for need, (p, kind, queries, lo, hi) in NEEDS.items():
        if p > prio:
            continue
        lists = []
        for q in queries:
            f = qfile(q)
            if f.exists():
                lists.append(json.loads(f.read_text(encoding="utf-8")).get("results", []))
        rows = []
        for i in range(20):  # interleave the queries
            for L in lists:
                if i >= len(L):
                    continue
                r = L[i]
                d = (r.get("duration") or 0) / 1000.0
                txt = "%s %s" % (r.get("title") or "", r.get("creator") or "")
                if (r["id"], need) in seen or r.get("license") not in ALLOWED or not (lo <= d <= hi) \
                        or not r.get("url") or BAD.search(txt) or r.get("mature") \
                        or r.get("source") == "wikimedia_audio":  # 429 on scripted download; mostly word recordings
                    continue
                seen.add((r["id"], need))
                alt = (r.get("alt_files") or [{}])[0]
                rows.append({"id": r["id"], "title": r.get("title"), "creator": r.get("creator"),
                             "landing": r.get("foreign_landing_url"), "url": r["url"], "source": r.get("source"),
                             "licence": r["license"], "licence_version": r.get("license_version"),
                             "licence_url": r.get("license_url"), "duration": d, "filetype": r.get("filetype"),
                             "orig_type": alt.get("filetype"), "orig_sr": alt.get("sample_rate"),
                             "tags": [t.get("name") for t in (r.get("tags") or [])][:12]})
        out[need] = rows
    return out


AMB_BYTES = 5 * 1024 * 1024  # ambience previews: only the first ~5 MB (~5 min of 128 kbit/s mp3), HTTP Range


def fetch(job):
    r, f, partial = job
    if f.exists():
        return r, f, None
    try:
        h = {"User-Agent": UA, "Accept": "*/*"}
        if partial:
            h["Range"] = "bytes=0-%d" % (AMB_BYTES - 1)
        with urllib.request.urlopen(urllib.request.Request(r["url"], headers=h), timeout=300) as resp:
            data = resp.read()
        tmp = f.with_suffix(f.suffix + ".part")
        tmp.write_bytes(data)
        tmp.replace(f)
        return r, f, None
    except Exception as e:
        return r, f, str(e)


def download(prio=2, workers=4):
    from concurrent.futures import ThreadPoolExecutor
    cand = candidates(prio)
    jobs = []
    for need, rows in cand.items():
        if not all(qfile(q).exists() for q in NEEDS[need][2]):
            print("%-18s search not finished, later" % need, flush=True)
            continue
        amb = NEEDS[need][1] == "amb"
        n = 4 if amb else 6
        d = ROOT / need
        d.mkdir(parents=True, exist_ok=True)
        for r in rows[:n + 2]:  # two spares in case a link fails
            ext = (r.get("filetype") or "mp3").lower()
            if ext not in ("mp3", "ogg", "wav", "flac", "oga"):
                ext = "mp3"
            r["partial"] = bool(amb and (r.get("duration") or 0) > 330)
            jobs.append((r, d / ("%s.%s" % (r["id"][:8], ext)), r["partial"]))
        del rows[n + 2:]
    with ThreadPoolExecutor(workers) as ex:
        for r, f, err in ex.map(fetch, jobs):
            if err:
                print("  skip %s: %s" % (r["url"], err), flush=True)
                continue
            r["file"] = str(f.relative_to(ROOT)).replace("\\", "/")
            r["downloaded"] = datetime.date.today().isoformat()
            print("got %-40s %7.0f kB" % (r["file"], f.stat().st_size / 1e3), flush=True)
    (ROOT / "candidates.json").write_text(json.dumps(cand, indent=1, ensure_ascii=False), encoding="utf-8")


def parse_landing(page):
    """licence + original-file facts from a Freesound sound page"""
    t = htmlmod.unescape(page)
    lic = re.findall(r'<a title="Go to the full license text" href="([^"]+)"[^>]*>\s*([^<]+?)\s*</a>', t)
    info = {}
    for key in ("Type", "Duration", "File size", "Sample rate", "Bit depth", "Channels"):
        m = re.search(r'<p class="text-grey no-margins">\s*%s\s*</p>\s*<p class="no-margins">\s*([^<]+?)\s*</p>'
                      % re.escape(key), t)
        if m:
            info[key] = m.group(1).strip()
    title = re.search(r"<title>\s*Freesound - (.+?) by ([^<]+?)\s*</title>", t)
    return {"licence_urls": sorted(set(u for u, _ in lic)), "licence_text": sorted(set(x for _, x in lic)),
            "file": info, "author": title.group(2) if title else None,
            "sound_title": title.group(1) if title else None}


def landing(ids_json):
    ids = json.loads(Path(ids_json).read_text(encoding="utf-8"))  # [{"id":..., "landing": url}, ...]
    p = ROOT / "landing.json"
    out = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
    (ROOT / "landing_html").mkdir(exist_ok=True)
    for it in ids:
        if it["id"] in out:
            continue
        try:
            body, _ = get(it["landing"], accept="text/html")
        except Exception as e:
            print("  fail %s: %s" % (it["landing"], e), flush=True)
            out[it["id"]] = {"error": str(e), "landing": it["landing"]}
            time.sleep(5)
            continue
        page = body.decode("utf-8", "replace")
        (ROOT / "landing_html" / (it["id"][:8] + ".html")).write_text(page, encoding="utf-8")
        r = parse_landing(page)
        r.update(landing=it["landing"], checked=datetime.date.today().isoformat())
        out[it["id"]] = r
        print("%s %-60s %s %s" % (it["id"][:8], it["landing"][-60:], r["licence_text"], r["file"].get("Type")),
              flush=True)
        p.write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
        time.sleep(2.5)
    p.write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    arg = sys.argv[2] if len(sys.argv) > 2 else None
    ROOT.mkdir(parents=True, exist_ok=True)
    if cmd == "search":
        search(int(arg or 2))
    elif cmd == "download":
        download(int(arg or 2))
    elif cmd == "landing":
        landing(arg)
    elif cmd == "status":
        print(json.dumps(calls_load(), indent=1))
    else:
        sys.exit(__doc__)
