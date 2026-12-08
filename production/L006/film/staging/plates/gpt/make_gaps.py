# -*- coding: utf-8 -*-
"""make_gaps.py — доделка плейтов L006 перед постановкой (2026-11-30): кабинка с обратной точки, крупный план стола, зал суда силуэтом,
офис над пиццерией «в паутине». Блоки стиля — из make_prompts.py (один мир, палитра «Garage 2005», без надписей и логотипов).
  python -X utf8 production/L006/film/staging/plates/gpt/make_gaps.py [имя ...]   -> prompts/<имя>.txt, jobs_g0..2.json
Запуск: & C:/Users/velar/.claude/skills/gpt-image/scripts/gpt-image.ps1 -Jobs jobs_g0.json -WorkDir <эта папка>; затем fit.py <имя>."""
import json, os, sys
from make_prompts import HEAD, STYLE, REF, PAL, DESK, NOTEXT
from make_variants import KEEP
D = os.path.dirname(os.path.abspath(__file__))
REF2 = ("REFERENCES: the FIRST attached image is an approved background of this series (a garage office) — match its painted style exactly: same outline weight, "
        "same flat cel fills, same warm soft haze, same level of detail. The SECOND attached image is the SAME diner booth of this film seen from the other side: "
        "reuse its exact table (pale cream laminate top, ribbed chrome edge), its terracotta-red vinyl bench with vertical channel stitching, its yellow pendant lamp "
        "and its cream wall tiles, so both plates are clearly one place. Do NOT copy the layout of either image.\n\n")
NIGHT = ("Night, 3 a.m. ONE main light source: a yellow pendant diner lamp over the table throwing one warm pool of light onto the middle of the table; "
         "everything else is dim warm plum-brown.")
P = [
 ("dennys_booth_rev", ["refs/l6_garage.png", "raw/dennys_booth.png"], "material", HEAD + STYLE + REF2 + PAL.format(light=NIGHT) + "SCENE: " +
  "REVERSE ANGLE of the diner booth: MEDIUM shot from the window side of the table, looking across the table at the OPPOSITE bench and into the diner interior." + DESK.format(
      table="The same diner table with a pale cream laminate top and a ribbed chrome edge",
      ontop="completely empty, only the warm pool of lamp light in its middle") +
  " Behind the table, across the whole width, the padded backrest of the opposite booth bench in worn terracotta-red vinyl with vertical channel stitching; its top edge is a "
  "straight horizontal line at about 45% of the frame height. The bench is EMPTY. Above and behind the backrest: the dim interior of the diner far away and out of focus — a long "
  "counter with a row of round chrome stools, a kitchen pass-through window glowing dull amber, a coffee machine, a pie display case, shelves — all small, soft and dark "
  "plum-brown, much darker than the table. The upper third of the frame is in deep warm shadow. At the top centre the same yellow pendant lamp with a round metal shade hangs "
  "from the ceiling, high, in the top sixth of the frame. NO window in this view." + NOTEXT),
 ("dennys_table_cu", ["refs/l6_garage.png", "raw/dennys_booth.png"], "material", HEAD + STYLE + REF2 + PAL.format(light=NIGHT) + "SCENE: " +
  "CLOSE-UP of the diner table top seen from above at a steep angle (camera looks down about 50 degrees), as an insert shot for a plate of food that will be added later. "
  "The pale cream laminate table top fills almost the whole frame; its surface is EMPTY and clean, with one soft warm pool of lamp light in the centre fading to warm "
  "plum-brown shadow toward the corners, and a few faint soft reflections. Along the BOTTOM edge of the frame runs the near ribbed chrome edge of the table, straight and "
  "horizontal. Along the TOP edge of the frame, a narrow band (top eighth) shows the far edge of the table and behind it the seat cushion and the start of the backrest of the "
  "terracotta-red vinyl bench. At the far right edge, partly cropped by the frame, a chrome napkin dispenser and a glass sugar pourer. Nothing else on the table: "
  "no plate, no cutlery, no cups, no menu, no hands." + NOTEXT),
 ("courtroom", ["refs/l6_garage.png"], "material", HEAD + STYLE + REF + PAL.format(light=
  "BACKLIT SILHOUETTE scene. ONE main light source: three very tall arched windows in the back wall glowing warm honey-amber with soft haze; everything in front of them is a "
  "dark warm brown-plum silhouette with only a thin amber rim light on the top edges.") + "SCENE: " +
  "WIDE shot of an EMPTY courtroom drawn as a SILHOUETTE: camera at standing eye level in the central aisle, symmetrical one-point perspective. In the back, centred, the high "
  "judge's bench — a big dark wooden block with a tall empty high-backed chair behind it and a small gavel on top — all in dark silhouette against the three tall glowing "
  "windows. To its left a lower witness stand, also a silhouette. In the middle distance two plain counsel tables (left and right of the aisle), each with two empty chairs seen "
  "from behind, as dark shapes with amber rim light. In the foreground at the left and right edges, the dark ends of public gallery benches and a low wooden rail (bar) with a "
  "gap in the centre. The central aisle floor is open and clear, with long soft window-light streaks on it; the lower third of the frame is open floor where standing figures "
  "will be composited. Plain wall panelling. NO flags, NO seals, NO emblems, NO eagles, NO scales of justice, NO portraits, NO pictures on the walls." + NOTEXT),
 ("pizza_office_web", ["raw/pizza_office.png"], "match", KEEP +
  "the office has been ABANDONED for twenty years. The pendant lamp is switched OFF and dusty; the room is dim, lit only by weak grey-amber evening light from the window, "
  "colours faded and dusty but still warm brown-plum. Thick grey-white COBWEBS: big webs in both upper corners of the room, webs hanging from the ceiling duct and from the "
  "dead lamp, webs between the shelves of the server rack (all its lights are OFF and dark), a web across one corner of the whiteboard (the drawn arrow on it is faded), "
  "thin web strands from the cardboard boxes to the wall and from the stair railing. A layer of dust on the desk top; the paper cup and the papers are still there, dusty. "
  "The orange glow from the stairwell and the red shop-sign glow under the window are gone. Everything else — desk, boxes, whiteboard, window with blinds, server rack, railing, "
  "duct — stays exactly in place with the same outlines. NO people, NO figures, NO spiders, NO text, no letters or numbers anywhere. 16:9 landscape."),
]
if __name__ == '__main__':
    want = set(sys.argv[1:]); jobs = [[], [], []]; k = 0
    for n, refs, mode, txt in P:
        if want and n not in want: continue
        open(os.path.join(D, 'prompts', n + '.txt'), 'w', encoding='utf-8').write(txt)
        jobs[k % 3].append({"out": f"raw/{n}.png", "promptFile": f"prompts/{n}.txt", "refs": refs, "refMode": mode}); k += 1
    for i, j in enumerate(jobs): json.dump(j, open(os.path.join(D, f'jobs_g{i}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print([len(j) for j in jobs])
