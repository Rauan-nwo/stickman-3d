#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
pick_l002.py [--drop id8,id8]   earshot ranking + Freesound licence -> lib/picks.json (only the new L002 records)

Per need: candidates whose landing page states CC0 / Public Domain, sorted by earshot z; the best K (ambience 3,
spot 4) with z >= ZMIN. Spot: files up to 4 s (bell / cheer up to 16 s) whole, longer ones cut to the earshot
"find" segment with the best z (longer files without one are skipped). Ambience: up to 60 s loop from the steadiest stretch.
File names never reuse a name already in lib/rec (L001 copies): amb_<name>_NN / <class_with_underscores>_NN.
--drop: Openverse id8 excluded after a check (screams, speech, hiss, wrong sound).
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIB = HERE.parent / "lib"
DL = LIB / "_dl"
sys.path.insert(0, str(HERE))
from build_lib_l002 import CLASS, OK_LICENCE  # noqa: E402
from dl_curated_l002 import CURATED  # noqa: E402

ZMIN = 1.0
WHOLE = {"fx_bell_strike", "fx_crowd_cheer"}  # keep the whole file: the ring-out / the whole cheer matter


def main():
    drop = set()
    if "--drop" in sys.argv:
        drop = set(sys.argv[sys.argv.index("--drop") + 1].split(","))
    rank = json.loads((DL / "rank_openverse.json").read_text(encoding="utf-8"))
    land = json.loads((DL / "openverse" / "landing.json").read_text(encoding="utf-8"))
    land = {k[:8]: v for k, v in land.items()}
    taken = {p.stem for p in (LIB / "rec").rglob("*.wav")}
    old = json.loads((LIB / "picks.json").read_text(encoding="utf-8")) if (LIB / "picks.json").exists() else []
    keep_ids = {(p["need"], p["ov"]): p["id"] for p in old}  # stable names across re-runs
    taken -= set(keep_ids.values())
    picks, report = [], []
    # 2026-11-23: утверждённые записи старых потребностей не пересматриваются (берутся из прежнего picks.json как есть);
    # заново отбираются только потребности priority 3 (физические звуки, игравшие синтезом).
    from sfx_openverse_l002 import NEEDS
    P3 = [k for k, v in NEEDS.items() if v[0] == 3]
    for need in list(CURATED) + P3:
        if need in CURATED and any(p["need"] == need for p in old):
            picks.extend(p for p in old if p["need"] == need)
            continue
        if need not in rank:
            report.append("%-18s no ranking" % need)
            continue
        amb = need.startswith("amb_")
        rows = []
        for x in rank[need]["results"]:
            id8 = Path(x["path"]).stem
            L = land.get(id8, {})
            lic = L.get("licence_text") or []
            ok = bool(lic) and all(any(k in t.lower() for k in OK_LICENCE) for t in lic)
            if not ok or id8 in drop or (x.get("z") or -9) < ZMIN:
                continue
            rows.append((x, id8))
        rows.sort(key=lambda t: -(max([t[0]["z"]] + [s["z"] for s in t[0].get("find", [])])))
        n = 0
        for x, id8 in rows:
            if n >= (3 if amb else 4):
                break
            p = {"need": need, "cat": "amb" if amb else "foley", "ov": id8, "class": CLASS[need]}
            if amb:
                if x["dur"] < 16:
                    continue
                p["len"] = int(min(60, x["dur"] - 4))
            else:
                f = sorted(x.get("find", []), key=lambda s: -s["z"])
                if x["dur"] <= 4.0 or (need in WHOLE and x["dur"] <= 16):
                    pass  # a short file is one event: keep it whole (bell decay, the whole cheer)
                elif f:
                    p["start"], p["end"] = round(f[0]["start"], 2), round(f[0]["end"], 2)
                else:
                    continue
            base = ("amb_" + need[4:]) if amb else CLASS[need].replace(".", "_")
            if (need, id8) in keep_ids:
                p["id"] = keep_ids[(need, id8)]
            else:
                k = 1
                while "%s_%02d" % (base, k) in taken:
                    k += 1
                p["id"] = "%s_%02d" % (base, k)
            taken.add(p["id"])
            picks.append(p)
            n += 1
            report.append("%-18s %-22s %s z %.2f %s" % (need, p["id"], id8, x["z"],
                                                       ("seg %s-%s" % (p.get("start"), p.get("end"))) if "start" in p else ""))
        if n == 0:
            report.append("%-18s NOTHING (ranked %d, usable %d)" % (need, len(rank[need]["results"]), len(rows)))
    (LIB / "picks.json").write_text(json.dumps(picks, indent=1, ensure_ascii=False), encoding="utf-8")
    print("\n".join(report))
    print("picks:", len(picks))


if __name__ == "__main__":
    main()
