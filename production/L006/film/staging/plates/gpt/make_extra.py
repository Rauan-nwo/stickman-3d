# -*- coding: utf-8 -*-
"""make_extra.py — недостающие плейты L006 по шотлисту (2026-11-30): квартира женщины (№81–82), квартира Стива для версии «вечеринка» (№62–63),
улица у бара для победного ролика (№190–192; вывеска пустая — надпись BAR & GRILL кодом, extras.barSign), ночной гараж тем же рисунком (№90, 92–94, 109).
Блоки стиля — из make_prompts.py (один мир, палитра «Garage 2005», без надписей и логотипов).
  python -X utf8 production/L006/film/staging/plates/gpt/make_extra.py [имя ...]   -> prompts/<имя>.txt, jobs_x0..2.json
Запуск: & C:/Users/velar/.claude/skills/gpt-image/scripts/gpt-image.ps1 -Jobs jobs_x0.json -WorkDir <эта папка>; затем fit.py <имя>."""
import json, os, sys
from make_prompts import HEAD, STYLE, REF, PAL, STAND, NOTEXT
from make_variants import KEEP, TAIL
D = os.path.dirname(os.path.abspath(__file__))
P = [
 ("woman_apt", ["refs/l6_garage.png"], "material", HEAD + STYLE + REF + PAL.format(light=
  "Evening. ONE main light source: a floor lamp with a cream fabric shade in the back left corner throwing a warm honey pool on the wall and floor; the rest is soft warm brown-plum.") + "SCENE: " +
  "WIDE shot of a small cosy rented studio apartment of a young woman in Los Angeles, 2005." + STAND +
  " Back wall: plain warm cream-terracotta wall with a window with half-open blinds at the right showing a dusk sky and one palm tree silhouette; a small bookshelf with books "
  "and a potted plant; two empty picture frames with abstract shapes. At the LEFT, against the back wall, a small simple wooden desk with a desk lamp (off) and an EMPTY top "
  "(a laptop is added later) and NO chair. In the back left corner the floor lamp. At the RIGHT edge a strip of kitchenette: the end of a counter with a kettle. "
  "In the middle and right the floor is open warm wooden boards with a small plain rug — clear empty floor, wide enough for a person to walk across the room from the desk to the right side. "
  "NO sofa in the foreground, NO trash bin, NO laptop, NO computer." + NOTEXT),
 ("steve_apt", ["refs/l6_garage.png"], "material", HEAD + STYLE + REF + PAL.format(light=
  "Night, a small house party. ONE main light source: a string of warm yellow party bulbs hanging in a shallow arc along the top of the back wall, giving a festive honey glow; corners are warm brown-plum.") + "SCENE: " +
  "WIDE shot of the living room of a young engineer's rented apartment in San Francisco, winter 2005, during a small dinner party." + STAND +
  " Back wall: a window at the left with a dark plum night sky and a few distant city lights; a worn caramel sofa against the back wall in the centre with two cushions; "
  "a low coffee table in front of the sofa with a few plain glasses, a bowl of chips and paper plates; at the right a tall shelf with a small stereo, books and plain boxes, "
  "and beside it a doorway to a dark hallway. A few plain paper streamers. The lower third of the frame is open clear wooden floor in front of the coffee table. "
  "NO television showing pictures, NO posters with faces, NO bottles with labels." + NOTEXT),
 ("bar_street", ["refs/l6_garage.png"], "material", HEAD + STYLE + REF + PAL.format(light=
  "Late sunny afternoon, golden hour. ONE main light source: low warm sun from the upper left, long soft shadows on the pavement; shadows warm brown-plum.") + "SCENE: " +
  "WIDE street-level shot of the sidewalk in front of a casual suburban American bar-and-grill restaurant in California, 2006. Camera at standing eye level (about 1.6 m) on the sidewalk, "
  "looking straight at the facade. The single-storey restaurant facade fills the upper two thirds of the frame: warm terracotta brick, large dark windows with a warm amber glow inside, "
  "a wooden double door in the centre-right, a plain dusty-olive green fabric awning (one solid colour, NO stripes) over the windows. Above the awning, centred, a big long rectangular "
  "sign board with a cream face and a dark wooden frame — the sign board is completely BLANK and EMPTY (lettering is added later), about 40% of the frame width, fully visible, "
  "not cropped, straight-on. Two wall lanterns by the door, two potted shrubs, one palm tree at the left edge. The lower third of the frame is wide open clean pale sidewalk "
  "with a kerb line at the very bottom — clear space where two standing characters (about 70% of the frame height) will be composited. NO cars, NO parking signs, NO menu boards, "
  "NO red-and-white stripes." + NOTEXT),
 ("garage_night", ["refs/l6_garage.png"], "match", KEEP +
  "change the time to deep NIGHT: the window behind the blinds shows a dark plum night sky with no sunset, the room is dim in warm deep brown-plum shadow, colours darker and "
  "less saturated. ONE main light source: the CRT monitor at the right glows pale cyan and throws a soft cold glow on the side table, the nearby wall and the right end of the desk. "
  "The far left of the room is the darkest. Everything else — desk, mug, paper sheets, shelves with boxes, whiteboard, window with blinds, garage door, ceiling pipe — stays "
  "exactly in place with the same outlines." + TAIL),
]
if __name__ == '__main__':
    want = set(sys.argv[1:]); jobs = [[], [], []]; k = 0
    for n, refs, mode, txt in P:
        if want and n not in want: continue
        open(os.path.join(D, 'prompts', n + '.txt'), 'w', encoding='utf-8').write(txt)
        jobs[k % 3].append({"out": f"raw/{n}.png", "promptFile": f"prompts/{n}.txt", "refs": refs, "refMode": mode}); k += 1
    for i, j in enumerate(jobs): json.dump(j, open(os.path.join(D, f'jobs_x{i}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print([len(j) for j in jobs])
