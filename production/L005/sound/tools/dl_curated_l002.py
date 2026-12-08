#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
dl_curated_l002.py      download the hand-picked Openverse candidates of L002 (picked by title from the cached search
                        results of sfx_openverse_l002.py; no API calls), write lib/_dl/openverse/candidates.json

Run with:  python -I dl_curated_l002.py   (audio only, nothing downloaded is executed)
CURATED: need -> Openverse id8 in order of preference; ids are looked up in the rows of <need> and <need>_b.
SpliceSound / company accounts are left out on purpose (rule: no commercial-library uploads).
"""
import datetime
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sfx_openverse_l002 as S  # noqa: E402

CURATED = {
    "amb_sea": ["dd67fa77", "bec31077", "4c6a3491", "4062c213", "be423167"],
    "amb_river": ["01fbd559", "a18ab5e0", "009439ef", "25d297f7", "c070873e"],
    "amb_stadium": ["8ac8f669", "f1ff2cc0", "f05b17b2", "8b06a939", "6085b27b"],
    "amb_gym": ["6b90d8ac", "351cbc81", "97fedd23", "ffabae5d"],
    "amb_turbine": ["f6e53149", "d2ec5616", "792f0b49", "71f6d617", "710fe9d5"],
    "amb_city_night": ["2aae10a2", "dd85e3a5", "0194d4d0", "598417fb", "b5b34bb6"],
    "amb_lecture": ["d3130175", "d042ffd6", "e4caea31", "1360ccd4", "7cea2d1d"],
    "amb_exchange": ["1126f600", "5d01b603", "f18b5f62", "22094b27", "b22a8754"],
    "amb_court": ["64c1cd81", "a96295b8", "0eb06fee", "d3542e1c", "eb6212a9"],
    "fx_bell_strike": ["3ed8c39b", "0d70737b", "c93c73bd", "b210c533", "aa46a01a", "9905ffd1", "8eb0b960"],
    "fx_confetti_pop": ["58dc81d4", "2872ef13", "1f1a3bcc", "4d644e9b"],
    "fx_confetti_fall": ["7da73505", "5d066a46", "3fa976f5", "a0c230f8", "3defbdb7"],
    "fx_gavel": ["3ea88ccb", "04f06253", "3cb936b9", "c8ba0668", "a67aa589"],
    "fx_punch_pad": ["72033178", "519a1a24", "d1417441", "865c3e31", "efc8051f"],
    "fx_cork_pop": ["881df2d2", "b3cd53c9", "6cf0b7a6", "d800a4a6", "647bc34a"],
    "fx_spark": ["762b7d14", "54fc8ab1", "0949f756", "b4d605a4", "8ad1a9f1"],
    "fx_cable_unplug": ["2fa7004a", "9afc5f8a", "5f9e4b83", "c432196e", "230511d8"],
    "fx_tape_rip": ["c3758084", "29932aa5", "09d9796c", "a14b6385", "3e5d3622"],
    "fx_safe_open": ["9d56234e", "3a9c0fac", "afa66cb2", "b86be7f2", "8452e4cf"],
    "fx_safe_close": ["c980f9b8", "c4bd2f51", "36924bfe", "fa6d2e2b", "74e925d4"],
    "fx_safe_handle": ["8cdb1f62", "4a893dc5", "ea471375", "1bb6045c", "eec6458c"],
    "fx_truck_arrive": ["dce4be93", "e7cdc073", "7658646b", "6b5284ff", "923741d6"],
    "fx_coins_pour": ["40b9f284", "34d3cd27", "6b689584", "3a374eff", "a4e7034b"],
    "fx_shovel_dig": ["3f4501af", "a4e025bd", "f1dfd9db", "1c859edc", "38a27676"],
    "fx_paper_flap": ["066a17f8", "84593d59", "42823d57", "c81847da", "06998a0f"],
    "fx_steam_puff": ["d25c1633", "ed8fe0a7", "7f419fa8", "e5b1ab93"],
    "fx_turbine_roar": ["523d623f", "a4e62dec", "9e1ec06e", "27dff1b4", "1e96cc0a"],
    "fx_fence_rattle": ["d1b67a87", "2d4ec4a0", "6e1fbc10", "cd7b3f01", "294ac79c"],
    "fx_crowd_cheer": ["9f869849", "c80ae9c9", "2bbf964c", "bfb7ab87", "4eea677a"],
    "fx_calculator": ["a563022d", "90caa2d9", "87f448e3"],
    "fx_scroll_unroll": ["0a4fef7b", "209ac9fd", "3a7fa5ad", "17d0c11e", "13d7a12e"],
    "fx_paper_fold": ["ab91e5fa", "c0e63c29", "48102964", "d6c805bc", "9ce06fd3"],
    "fx_mug_set": ["8b391d72", "13ae7dbc", "e78bbaa6", "60e800f0", "7f284308"],
    "fx_keys_drop": ["69fe15ee", "13d02f46", "fd746e4e", "08d0c8a1", "ad9a291d", "5b616090"],
    "fx_metal_clunk": ["e4b4616b", "75c8ba09", "c38c09da", "e305c929", "6562eadb"],
    "fx_door_open": ["513265be", "280aa9ae", "e7a0eda3", "3d8244bd", "3cf412d9"],
    "fx_sand_pour": ["3d4a4c00", "87c37944", "01004776", "d97330e3", "fc65f21e"],
    "fx_leaves_roll": ["c7443c32", "b0d9eb46", "c5123c47", "fd1f6d39"],
    "fx_phone_buzz": ["c6fbf4f4", "b9eb1705", "ef80fe25", "91dfe5e2", "1791d0a3"],
    "fx_typing_phone": ["2c1e5d2a", "fc30bf57", "063f7abf", "840c4363", "b42e5fb5"],
}


def main():
    cand = S.candidates(2)
    out, jobs = {}, []
    anyrow = {r["id"][:8]: r for rows_ in cand.values() for r in rows_}
    for need, ids in CURATED.items():
        rows = dict(anyrow)  # an id found under another need (e.g. a punch from the gym search) is allowed
        rows.update({r["id"][:8]: r for n in (need, need + "_b") for r in cand.get(n, [])})
        amb = S.NEEDS[need][1] == "amb"
        d = S.ROOT / need
        d.mkdir(parents=True, exist_ok=True)
        out[need] = []
        for i in ids:
            r = dict(rows[i])
            ext = (r.get("filetype") or "mp3").lower()
            if ext not in ("mp3", "ogg", "wav", "flac", "oga"):
                ext = "mp3"
            r["partial"] = bool(amb and (r.get("duration") or 0) > 330)
            f = d / ("%s.%s" % (i, ext))
            # a file the stopped generic download already fetched under another need dir is reused
            old = [p for p in S.ROOT.glob("*/%s.%s" % (i, ext)) if p != f and not p.name.endswith(".part")]
            if not f.exists() and old:
                f.write_bytes(old[0].read_bytes())
            out[need].append(r)
            jobs.append((r, f, r["partial"]))
    with ThreadPoolExecutor(4) as ex:
        for r, f, err in ex.map(S.fetch, jobs):
            if err:
                print("  skip %s: %s" % (r["url"], err), flush=True)
                continue
            r["file"] = str(f.relative_to(S.ROOT)).replace("\\", "/")
            r["downloaded"] = datetime.date.today().isoformat()
            print("got %-40s %7.0f kB" % (r["file"], f.stat().st_size / 1e3), flush=True)
    (S.ROOT / "candidates.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()
