#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
select_l002.py [--apply]   checks -> which new L002 records stay; with --apply: lib/picks.json filtered, dropped wavs
                           deleted (only files listed in lib/ledger.json), lib/_dl/select_l002.json written.
Rules: AudioSet verdict ok (lib/_dl/vocal_scan_new.json); Whisper empty (lib/_dl/bed_log*.txt) — beds and spots;
beds: hiss false; earshot final z >= 2.5 (lib/_dl/rank_final.json). A class with nothing >= 2.5 keeps its best
record with z >= 2.0, marked weak. Beds: best 2, spots: best 3, by final z.
Then rebuild (build_lib_l002.py) and write the palette (palette_l002.py).
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SND = HERE.parent
LIB = SND / "lib"
DL = LIB / "_dl"


def bed():
    out = {}
    for f in sorted(DL.glob("bed_log*.txt")):
        for line in f.read_text(encoding="utf-8", errors="replace").splitlines():
            n, _, j = line.partition(" ")
            if n.endswith(".wav") and j.startswith("{"):
                out[n[:-4]] = json.loads(j)
    return out


def main():
    led = json.loads((LIB / "ledger.json").read_text(encoding="utf-8"))["files"]
    fin = json.loads((DL / "rank_final.json").read_text(encoding="utf-8"))
    voc = json.loads((DL / "vocal_scan_new.json").read_text(encoding="utf-8"))
    bs = bed()
    by_cls, why = {}, {}
    for it in led:
        i, amb = it["id"], it["category"] == "amb"
        z = fin[i]["z"]
        b = bs.get(i)
        bad = []
        if voc[it["path"]]["verdict"] != "ok":
            bad.append("AudioSet: " + "; ".join(voc[it["path"]]["why"]))
        if b is None:
            if it["duration_s"] >= 0.2:
                bad.append("no bed scan")
        else:
            if b.get("whisper"):
                bad.append("speech: %r" % b["whisper"][:60])
            if amb and b["hiss"]:
                bad.append("hiss (high %.1f dB, flat %.2f)" % (b["high"], b["flat_high"]))
        if z < 2.0:
            bad.append("earshot z %.2f" % z)
        why[i] = bad
        if not bad:
            by_cls.setdefault(it["class"], []).append((z, i))
    keep, weak = [], []
    for c, rows in by_cls.items():
        rows.sort(reverse=True)
        n = 2 if c.startswith("amb.") else 3
        good = [r for r in rows if r[0] >= 2.5][:n]
        if not good:
            good = rows[:1]
            weak += [r[1] for r in good]
        keep += [r[1] for r in good]
        for z, i in rows:
            if i not in [g[1] for g in good] and not why[i]:
                why[i] = ["surplus (z %.2f)" % z] if z >= 2.5 else ["earshot z %.2f < 2.5" % z]
    classes = sorted({it["class"] for it in led})
    for c in classes:
        ks = [it["id"] for it in led if it["class"] == c and it["id"] in keep]
        print("%-16s keep %s" % (c, ", ".join("%s(%.2f%s)" % (k, fin[k]["z"], " weak" if k in weak else "") for k in
                                               sorted(ks, key=lambda k: -fin[k]["z"])) or "—"))
        for it in led:
            if it["class"] == c and it["id"] not in keep:
                print("%16s drop %s: %s" % ("", it["id"], "; ".join(why[it["id"]])))
    if "--apply" in sys.argv:
        picks = json.loads((LIB / "picks.json").read_text(encoding="utf-8"))
        (DL / "picks_before_select.json").write_text(json.dumps(picks, indent=1, ensure_ascii=False), encoding="utf-8")
        for it in led:
            if it["id"] not in keep:
                (SND / it["path"]).unlink(missing_ok=True)
        picks = [p for p in picks if p["id"] in keep]
        for p in picks:
            if p["id"] in weak:
                p["note"] = (p.get("note", "") + " weak: best of its class, final z < 2.5").strip()
        (LIB / "picks.json").write_text(json.dumps(picks, indent=1, ensure_ascii=False), encoding="utf-8")
        (DL / "select_l002.json").write_text(json.dumps({"keep": keep, "weak": weak, "why_dropped": {
            k: v for k, v in why.items() if k not in keep}}, indent=1, ensure_ascii=False), encoding="utf-8")
        print("kept %d of %d" % (len(picks), len(led)))


if __name__ == "__main__":
    main()
