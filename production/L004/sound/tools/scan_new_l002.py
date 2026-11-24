#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
scan_new_l002.py   checks of the new L002 records (lib/ledger.json), in one earshot process:
  1. library_scan.py logic (AudioSet: screams / animals / sirens / laughter), input 48 kHz -> lib/_dl/vocal_scan_new.json
  2. es_rank final match of each built file against its description         -> lib/_dl/rank_final.json

  C:/dev/tools/earshot/.venv/Scripts/python.exe -I sound/tools/scan_new_l002.py
"""
import json
import sys
from pathlib import Path

import soundfile as sf

HERE = Path(__file__).resolve().parent
SND = HERE.parent
sys.path.insert(0, str(HERE))
import library_scan as LS  # noqa: E402
import es_rank_l002  # noqa: E402,F401  (sets the L002 descriptions)
import es_rank  # noqa: E402


def main():
    led = json.loads((SND / "lib" / "ledger.json").read_text(encoding="utf-8"))
    from earshot.models import ast as A
    m = A.get()
    out = {}
    for it in led["files"]:
        f = SND / it["path"]
        x, sr = sf.read(str(f), dtype="float32", always_2d=True)
        assert sr == 48000, f
        dur = len(x) / sr
        r = LS.scan(m, x.mean(1), sr, *((5.0, 5.0) if len(x) > 6 * sr else (max(dur, .5), max(dur, .5))))
        v, why = LS.verdict(f.stem, r)
        out[it["path"]] = {"verdict": v, "why": why, **r}
        if v != "ok" or r["laugh"]["p"] >= .2:
            print("%-6s %s  %s  (laugh %s)" % (v, it["id"], "; ".join(why), r["laugh"]["p"]), flush=True)
    (SND / "lib" / "_dl" / "vocal_scan_new.json").write_text(json.dumps(out, indent=1, ensure_ascii=False),
                                                           encoding="utf-8")
    print("scanned %d, remove %d" % (len(out), sum(v["verdict"] == "remove" for v in out.values())), flush=True)
    from earshot import api
    es_rank.run_final(api)


if __name__ == "__main__":
    main()
