# -*- coding: utf-8 -*-
"""make_prompts.py — промпты GPT-плейтов L003 (16 новых локаций) + пачки jobs_*.json для скилла gpt-image.
  python -X utf8 production/L003/film/staging/plates/gpt/make_prompts.py
Стиль — блоки HEAD/STYLE/REF дословно из production/L002/prompts/make_bg_prompts.py (как L001/L002);
референсы материала: refs/bg_restaurant_v2.png (утверждённый фон серии) + refs/bg_nvidia_ceo_office.png (L001), -RefMode material.
Оригиналы -> gpt/raw/<имя>.png, затем fit.py -> plates/bg_<имя>.png 1920x1080."""
import json, os

D = os.path.dirname(os.path.abspath(__file__))
HEAD = "Background plate for a 2D-animated documentary, 16:9 landscape, 1920x1080 or larger. NO characters, NO people, NO text.\n\n"
STYLE = ("STYLE: hand-painted 2D animation background, like a high-end animated series or a modern cartoon film — cel-shaded flat colour fills with 2–3 tone steps of soft shading, clean simple shapes, smooth gradients, NO photographic textures, NO realistic fabric weave "
         "or reflections, NO film grain noise. Clean slightly-rounded forms that match flat 2D stick figures with thick dark outlines. "
         "Dark ink outlines on all shapes. Mood: {mood}\n\n")
REF = ("REFERENCE: the attached image is the approved background of this series. Match its painted style exactly — same outline weight, "
       "same flat cel fills, same haze — so this plate looks like the same animated world. Do NOT copy its content or layout. No signage with "
       "readable letters, no logos, no brand marks, no people, no silhouettes of people. Screens and boards are blank or show only abstract "
       "shapes (text is added later).\n\n")
NIGHT = "NOIR night — deep navy and teal shadows, warm amber practical lights, a few neon accents, soft glow around lights, gentle haze, subtle vignette. NO rain."
WARM = "warm nostalgic DAYTIME flashback — soft golden sunlight, cream and honey tones, gentle haze, subtle vignette; still the same painted world. NO rain."
COLD = "cold corporate — steel-blue and slate shadows, cool white light, one or two warm accents, gentle haze, subtle vignette. NO rain."
STAGE = "broadcast stage — deep indigo and violet shadows, bright cool stage spotlights with soft glow, warm gold accents, gentle haze. NO rain."
CAM = (" Camera at standing eye level (about 1.6 m), centred, straight-on one-point perspective, horizon a little above the middle of the frame, like the "
       "attached office plate. The whole lower third of the frame is open, clear floor where standing characters will be composited — no furniture "
       "or objects cut off at the bottom edge. Completely EMPTY room: no people, no figures, no silhouettes, no mannequins, no clothes on chairs.")

P = [
    ("boardroom", NIGHT + " Cool green accent light strip.",
     "WIDE shot of the board room of a big Silicon Valley chip company at night: one long dark wooden conference table running straight AWAY from camera toward a floor-to-ceiling glass wall with a night campus and lit low buildings beyond; "
     "five or six empty black high-back leather chairs along EACH long side of the table, all turned in toward the table, and one larger empty chair at the far head of the table. "
     "A big blank white whiteboard on the left wall in perspective. Pendant lamps over the table. The table ends at about 70% of frame height, so a strip of open floor stays in front of it."),
    ("congress", COLD + " Warm wood.",
     "WIDE shot of a US congressional hearing room: in the background a raised curved wooden dais with a row of seven empty high-back leather chairs and small microphones, a large blank wall with heavy blue drapes, tall windows, a wall clock (no numbers needed). "
     "In the MIDDLE GROUND, facing the dais with its front toward camera, a separate small witness table covered in a green cloth with one empty chair behind it, two microphones and a blank white name card standing on it. "
     "No flags with stars, no seals, no emblems. Open carpet floor in front of the witness table."),
    ("sega", NIGHT + " Neon city glow through the window.",
     "MEDIUM-WIDE shot of a Japanese video-game company executive office in Tokyo, 1993: a large dark wood desk facing camera with an empty executive leather chair behind it, a beige early-90s computer monitor and a few game cartridge boxes (blank) on the desk, "
     "a big window behind showing a Tokyo night with neon signs as abstract coloured shapes (no letters), a low bookshelf with binders, a framed blank poster. Clear floor in front of the desk for two visitors."),
    ("nvidia90s", WARM + " Fluorescent office light mixed with sun.",
     "MEDIUM-WIDE shot of a cramped tiny startup office in 1993 California: beige carpet, beige walls, a big blank white whiteboard on the back wall, a paper wall calendar with a blank page next to it, two cheap desks with beige CRT monitors, "
     "a grey cubicle partition on the left, a long low wooden bench against the right wall, cardboard boxes, a window with blinds. Clear carpet floor in the centre."),
    ("kitchen", NIGHT + " Warm cosy home light.",
     "MEDIUM-WIDE shot of an ordinary modern home kitchen at night: upper and lower cabinets along the back wall, a white fridge on the right, a flat TV mounted on the wall at the left (black blank screen), a window with a dark city behind it, "
     "a small kitchen table in the middle ground with a mug on it, a hanging lamp above it. Clear tiled floor in front."),
    ("hp", COLD + " Sterile.",
     "WIDE shot down a corporate executive corridor in 2010: a long straight hallway receding to a closed door at the far end with a small blank plaque, glass meeting-room walls along the right side, grey carpet, recessed ceiling lights in a row, a potted plant, framed blank art on the left wall."),
    ("hp_board", COLD + " Overcast daylight.",
     "WIDE shot of a 2010 corporate board room: one long light-grey table placed ACROSS the frame (parallel to the bottom edge) in the middle ground, five empty black office chairs behind it facing camera, "
     "a wide window wall behind with a grey suburban office park and parking lots. Clear carpet floor between camera and the table."),
    ("intel", COLD + " Yellow cleanroom glow from below.",
     "WIDE shot of an executive meeting room in 2018 with a large interior glass wall at the back overlooking a chip factory cleanroom far below, lit in yellow light, with machines and white tubes as simple shapes; "
     "one long dark table placed ACROSS the frame in the middle ground with five empty black chairs behind it facing camera; a closed door on the left wall with a small blank plaque. Clear floor in front of the table."),
    ("michelin", NIGHT + " Hot amber heat lamps.",
     "WIDE shot of a three-Michelin-star restaurant kitchen at the pass: a long polished steel pass counter ACROSS the frame in the middle ground under a row of glowing heat lamps with small elegant plated dishes on it, "
     "behind it the cooking line with copper pans hanging, stoves, white tiled walls, a ticket rail (blank tickets). Clear tiled floor between camera and the pass."),
    ("michelin_rev", NIGHT + " Warm dining room glow.",
     "MEDIUM shot of the reverse view from a fine-dining kitchen: a cream tiled wall with a big rectangular service window into a dark elegant dining room with candle-lit round tables (empty, no guests), city lights through far windows; "
     "a steel ledge under the window. Clear tiled floor in front of the wall."),
    ("ship", "NOIR stormy night at sea — deep navy and teal, a lightning flash, heavy dark waves, cold spray, one warm amber lantern, gentle haze, subtle vignette.",
     "MEDIUM-WIDE shot on the open wooden deck of an old sailing ship in a storm: a big wooden ship's wheel on a short pedestal at the centre of the frame, a mast with ropes on the left, a hanging lantern, a railing and huge waves and a dark sky with lightning behind. "
     "Wet planks floor in front. The wheel stands free with open deck around it so a sailor can stand right behind it."),
    ("press", STAGE + " Dramatic, quiet, final.",
     "WIDE shot of an empty tech-company press conference stage, the final emotional image of the film: a long table across the stage covered with a dark navy cloth to the floor, two microphones and two water glasses on it, "
     "a single EMPTY black leather executive chair in the exact centre behind the table, lit by ONE warm spotlight beam from above cutting through the haze; the rest of the stage falls into darkness. "
     "Behind: a big dark backdrop panel with a thin glowing green line (NO letters, NO logo), stage truss with lights, dark red side curtains, two empty camera tripods in the foreground corners. Open stage floor in front of the table."),
    ("apple85", WARM + " 1980s, wood panelling, late afternoon sun.",
     "WIDE shot of a 1985 corporate board room: wood-panelled walls, one long wooden table ACROSS the frame in the middle ground, five empty brown leather chairs behind it facing camera, "
     "a wide window with blinds and Californian hills, a beige early personal computer on a side cabinet, framed blank pictures. Orange-brown carpet in front."),
    ("apple11", NIGHT + " Calm minimal, warm desk lamp.",
     "MEDIUM-WIDE shot of a minimalist tech executive office: a long light wood desk facing camera with an empty chair behind it and a thin silver monitor (blank), a big window behind with a dusk sky and low hills, "
     "a white bookshelf, a closed door on the right wall with a small blank plaque. Light wood floor in front."),
    ("oval", WARM + " Bright formal daylight.",
     "WIDE shot of a stylized presidential oval office: curved cream walls, three tall windows with golden drapes behind a heavy dark wooden desk facing camera with an empty leather chair, two plain flags on poles without any symbols, "
     "a navy oval rug on the floor WITHOUT any seal or emblem, two cream sofas at the sides. NO seals, NO coat of arms, NO eagles. Open floor in front of the desk."),
    ("tsmc", WARM + " Taiwan, humid haze.",
     "MEDIUM-WIDE shot of a 2013 executive office in Taiwan: a wooden desk facing camera with an empty chair behind it, a big window behind with green hills and a white low factory campus, a tall bookshelf with books on the right, "
     "a small potted plant, a tea cup. Wooden floor in front."),
]
jobs = []
for name, mood, frame in P:
    open(os.path.join(D, 'prompts', name + '.txt'), 'w', encoding='utf-8').write(HEAD + STYLE.format(mood=mood) + REF + "FRAMING: " + frame + CAM)
    jobs.append({'out': f'raw/{name}.png', 'promptFile': f'prompts/{name}.txt', 'refs': ['refs/bg_restaurant_v2.png', 'refs/bg_nvidia_ceo_office.png'], 'refMode': 'material'})
for i in range(4):
    json.dump(jobs[i::4], open(os.path.join(D, f'jobs_{i}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(jobs))
