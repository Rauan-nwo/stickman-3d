# -*- coding: utf-8 -*-
"""make_prompts.py — промпты GPT-плейтов L006 (облик «Garage 2005») + пачки jobs_*.json для скилла gpt-image.
  python -X utf8 production/L006/film/staging/plates/gpt/make_prompts.py [имя ...]
Блоки HEAD / STYLE / REF / PALETTE — из пробы облика (style-test/plates/gpt/prompt_garage.txt). Референс каждого нового плейта —
утверждённый плейт гаража refs/l6_garage.png (-RefMode material): один мир.
Оригиналы -> gpt/raw/<имя>.png, затем fit.py -> plates/bg_<имя>.png 1920x1080.
Запуск (3 параллельно): & C:/Users/velar/.claude/skills/gpt-image/scripts/gpt-image.ps1 -Jobs jobs_0.json -WorkDir <эта папка>
Варианты тем же рисунком (ночь, «пустые» под 2,5D) — make_variants.py."""
import json, os, sys

D = os.path.dirname(os.path.abspath(__file__))
HEAD = "Background plate for a 2D-animated documentary, 16:9 landscape, 1920x1080 or larger. NO characters, NO people, NO text.\n\n"
STYLE = ("STYLE: hand-painted 2D animation background, like a high-end animated series or a modern cartoon film — cel-shaded flat colour fills with 2–3 tone steps "
         "of soft shading, clean simple shapes, smooth gradients, NO photographic textures, NO realistic fabric weave or reflections, NO film grain noise. "
         "Clean slightly-rounded forms that match flat 2D stick figures with thick dark outlines. Dark ink outlines on all shapes.\n\n")
REF = ("REFERENCE: the attached image is an approved background of this series (a garage office). Match its painted style exactly — same outline weight, same flat "
       "cel fills, same warm soft haze, same level of detail — so this plate looks like the same animated world. Do NOT copy its content or layout.\n\n")
PAL = ("PALETTE AND LIGHT (\"Garage 2005\"): dominant colours honey amber, warm terracotta, caramel wood, cream, dusty olive; shadows are warm deep brown-plum "
       "(NOT navy). {light} Soft glow around lights, gentle warm haze, subtle vignette. Calm, comfortable to look at for a long time.\n\n")
DESK = (" Camera at seated eye level, straight-on, close framing. {table} runs across the WHOLE width of the frame in the lower third: we see its flat front "
        "panel going down to the bottom edge of the frame and its top surface from slightly above; the top is almost EMPTY ({ontop}) because objects and "
        "characters are added later. NO chairs. Directly behind it there is a clear band of space and simple wall where seated characters will be composited "
        "(their heads will be at 30–55% of the frame height) — keep that band free of lamps and busy details.")
STAND = (" Camera at standing eye level (about 1.6 m), close framing: a standard door would be almost as tall as the whole frame, furniture is big in the frame. "
         "The lower third of the frame is open, clear floor where standing characters (about 70% of the frame height) will be composited — nothing cut off at the bottom edge.")
NOTEXT = ("\n\nAbsolutely no letters, numbers, words, signs or logos anywhere — all screens, posters, boxes, papers and boards are blank or show only abstract shapes. "
          "No brand marks. No people, no figures, no silhouettes of people, no clothes on furniture. No famous landmarks.")

# (имя, свет, сцена)
P = [
 ("dennys_booth",
  "Night, 3 a.m. ONE main light source: a yellow pendant diner lamp over the table throwing one warm pool of light onto the middle of the table; everything else is dim warm plum. A soft pink-red neon glow comes through the window.",
  "MEDIUM shot of a window booth in a cheap 24-hour American roadside diner at 3 a.m., 2006." + DESK.format(
      table="A diner table with a pale cream laminate top and a ribbed chrome edge",
      ontop="only a chrome napkin dispenser, a glass sugar pourer and two plain squeeze bottles, one red and one yellow, grouped at the far right end") +
  " Behind the table, across the whole width, the padded backrest of a booth bench in worn terracotta-red vinyl with vertical channel stitching; its top edge is a straight "
  "horizontal line at about the middle of the frame height. Above the backrest: a wide diner window with a simple metal frame; through it a dark empty parking lot at night, "
  "one distant street lamp with an amber halo at the far right, a low roofline, a deep plum-violet night sky; at the top-left of the window the soft pink-red glow of a neon sign "
  "that is outside the frame (glow only, no tubes, no letters). At the top centre a single yellow pendant lamp with a round metal shade hangs from the ceiling, high, in the top "
  "sixth of the frame. At the far right edge a strip of wall with cream tiles."),
 ("paypal_office",
  "Daytime interior. ONE main light source: a row of pale warm-white fluorescent ceiling panels running down the middle of the ceiling; small cool pale-cyan glows from CRT monitors. Colours stay warm (beige, caramel, olive carpet), shadows brown-plum.",
  "MEDIUM-WIDE shot of a chaotic dot-com start-up office in California in the year 2000, like a college dorm that happens to be an office. Camera at standing eye level, "
  "one-point perspective with the vanishing point near the centre, close framing: the nearest desks are big in the frame. Two rows of plain cheap desks run away from the camera "
  "along the left and the right side; on the desks beige CRT monitors (screens blank, glowing pale cyan), beige keyboards, tangles of cable, stacks of flat pizza boxes, soda cans, "
  "takeaway cups. UNDER the desks, clearly visible on the carpet: rolled-out sleeping bags with pillows (one dusty olive, one terracotta, one blue-grey) and pairs of sneakers — "
  "people sleep under their desks here. A few empty office chairs pushed aside. Far end of the room: a wall with a blank whiteboard, a water cooler, a door, a window with "
  "blinds and daylight. A wide clear aisle of worn carpet runs down the middle and across the whole lower third of the frame, where standing characters (about 70% of the "
  "frame height) will be composited — nothing cut off at the bottom edge except the near corners of the two nearest desks at the far left and far right edges."),
 ("pizza_office",
  "Evening. Warm bottom, cold top: ONE main light source — a warm amber pendant lamp over the desk (plus orange oven glow rising from the stairwell at the left); the upper part of the room near the ceiling is in cool blue-grey shadow with tiny cyan LED glows from a server rack.",
  "MEDIUM shot of a cramped start-up office on the second floor above a pizzeria in a small California town, late 2005." + DESK.format(
      table="A long cheap flat-pack desk of pale birch wood",
      ontop="only a couple of loose paper sheets and one paper coffee cup near the far right end") +
  " Back wall details placed HIGH or at the sides, not in the centre: at the far left — the top of a narrow staircase with a wooden railing coming up from below, with warm orange "
  "light glowing up out of the stairwell; left-centre high — a blank whiteboard with only one abstract rising curve; right — a tall window with a simple frame showing a dusk "
  "sky and, below the sill, the warm red-orange glow of a shop sign that is outside the frame (glow only, no letters); far right corner — a tall open metal server rack full of "
  "beige and black computers with tiny cyan and green lights and hanging cables, reaching the ceiling. Exposed ventilation duct along the ceiling, a few flat cardboard boxes "
  "stacked against the wall. At the top centre a simple pendant lamp with a metal shade hangs high, in the top sixth of the frame."),
 ("dennys_parking",
  "Night, 3 a.m. ONE main light source: a tall street lamp throwing one amber pool of light onto the asphalt and the car hood; the rest of the lot is dark warm plum.",
  "MEDIUM-WIDE night shot of the parking lot outside a cheap 24-hour roadside diner, 2006. Camera at standing eye level, close framing. Right half: the front of one parked plain "
  "mid-2000s sedan seen three-quarter from the front, big in the frame, its flat hood at about waist height (papers will be placed on the hood later) — a generic car with NO badge, "
  "NO emblem, a blank licence plate. Background: the low diner building with a row of warm yellow lit windows with empty booths inside as simple shapes, a flat roof and on the roof "
  "one long blank rectangular light-box sign glowing warm cream — completely blank (text is added later). One tall street lamp stands at the left-centre. Faint parking lines, "
  "a deep plum-violet night sky, two dark palm silhouettes far away. The left half and the whole bottom of the frame are open, clear asphalt where standing characters "
  "(about 70% of the frame height) will be composited."),
 ("dorm_pa",
  "Late afternoon, autumn 1999, warm nostalgic. ONE main light source: golden sunlight entering through the window on the right and falling across the desk.",
  "MEDIUM shot of a small student bedroom in a Pennsylvania college town, autumn 1999." + DESK.format(
      table="A plain wooden student desk",
      ontop="only an open magazine lying flat at the far left end, its pages blank with abstract picture blocks, and a jar of pencils and markers at the far right end") +
  " Back wall details placed HIGH or at the sides: left — a single bed with a plaid blanket and an OPEN old suitcase half packed with clothes lying on it; centre-high — a pinboard "
  "with blank sheets and abstract design sketches (circles, rounded rectangles), one blank poster; right — a window with a simple frame showing autumn trees with orange leaves and "
  "a red-brick building under a pale golden sky. A beige desktop computer tower on the floor in the far right corner, a shelf with books with blank spines."),
 ("illinois",
  "Daytime, 1997. ONE main light source: soft daylight from the big window on the right.",
  "MEDIUM shot of a university admissions office in the American Midwest, 1997." + DESK.format(
      table="A wooden reception counter with a panelled front",
      ontop="only a small brass service bell and a tray of blank envelopes at the far left end") +
  " Back wall details placed HIGH or at the sides: left — wooden pigeon-hole mail shelves full of blank envelopes and two beige filing cabinets; centre-high — two blank framed "
  "diplomas and a round wall clock with a plain face without numbers; right — a big window showing a red-brick campus building with white columns, a green lawn and bare trees "
  "under a pale sky. A potted plant, a ceiling lamp that is switched off."),
 ("paypal_kitchen",
  "Interior, 2002. ONE main light source: a single fluorescent ceiling fixture at the top centre giving pale warm-white light; colours stay warm (cream cupboards, caramel counter, olive wall).",
  "MEDIUM shot of a tiny office kitchenette in a start-up office, 2002." + DESK.format(
      table="A kitchen counter with a caramel laminate top and plain cream cupboard doors below",
      ontop="only a drip coffee machine with a glass pot at the far left end and a stack of paper cups at the far right end").replace("seated eye level", "standing chest level").replace("seated characters", "standing characters") +
  " Back wall details placed HIGH or at the sides: wall cupboards along the top; at the far right a beige fridge with blank magnets and blank sticky notes; at the far left a microwave "
  "on a shelf and a water cooler; centre-high — a corkboard with blank paper sheets; a small window with blinds. A stack of flat pizza boxes on top of the fridge."),
 ("plane",
  "Night flight. ONE main light source: the warm reading light above the aisle seat throwing one warm cone of light onto that seat; the rest of the cabin is dim warm plum; a faint cool moonlight glow in the oval window.",
  "MEDIUM shot inside the business-class cabin of an airliner in the year 2000, at night during the flight. Camera at seated eye level in the cabin, looking straight at one row "
  "that faces the camera. Left half: by an oval window, a pair of wide beige-leather seats facing the camera, EMPTY, big in the frame (a seated character is composited later on "
  "the aisle seat); their lower part is hidden behind the tall back of a seat of the row in front, which runs along the bottom-left edge of the frame as a dark warm foreground shape. "
  "Right half: the aisle with clear patterned carpet going back, where a standing flight attendant and a trolley will be composited later — nothing in the aisle. "
  "Behind: more empty seat rows receding, overhead bins with a row of small round reading lights, a curtain at the far end. Generic airliner, NO airline logos."),
 ("pizza_stairs",
  "Evening. ONE main light source: the orange glow of a brick pizza oven at the lower left; the top of the stairs is cooler and dimmer with a pale light behind a door.",
  "MEDIUM-WIDE shot of a narrow interior staircase that leads from a small pizzeria up to an office on the second floor, California, 2005. Camera at standing eye level at the bottom "
  "of the stairs, close framing. Lower left: an arched opening into the pizzeria kitchen with a brick pizza oven glowing orange inside, a wooden pizza peel leaning on the wall, a stack "
  "of flat blank pizza boxes. The wooden stairs with a simple handrail go up from the centre to the upper right, to a small landing with a plain office door with a frosted-glass panel "
  "lit pale cool from inside. Walls of warm painted brick and cream plaster, one blank framed picture. The lower third of the frame at the foot of the stairs is open, clear tiled floor "
  "where standing characters (about 70% of the frame height) will be composited."),
 ("sequoia",
  "Daytime, 2005. ONE main light source: a row of warm recessed ceiling spotlights above the table; the office behind the glass is lit softer and a little cooler.",
  "MEDIUM shot of the conference room of a venture-capital firm in Silicon Valley, 2005." + DESK.format(
      table="A long polished dark-walnut conference table",
      ontop="only a glass water carafe with two glasses at the far right end") +
  " The whole back wall of the room is a floor-to-ceiling GLASS wall with thin dark metal mullions dividing it into four big panes. Through the glass we see an open-plan office: "
  "three secretary desks in a row, each with a beige CRT monitor seen from behind or from the side (screens glowing pale cyan), empty office chairs, potted plants, filing cabinets, "
  "a plain wall with one blank framed picture. Calm, expensive, wood and cream."),
 ("server",
  "Cold location: ONE main light source — a cold blue-white ceiling light strip above the aisle; the racks are dark with hundreds of tiny cyan and green lights; one small warm amber lamp at the far end. Shadows are deep slate-plum.",
  "MEDIUM-WIDE shot inside a rented data-centre cage, 2006. Camera at standing eye level, deep one-point perspective with the vanishing point near the centre, close framing. "
  "An aisle between two rows of tall black server racks that reach the ceiling, on the left and on the right, packed with flat servers with hundreds of tiny cyan and green lights; "
  "thick bundles of cables in overhead trays; perforated metal floor tiles. At the far end of the aisle a wire-mesh cage door with one small warm amber lamp above it. "
  "A clear open aisle floor runs down the middle and across the lower third of the frame where standing characters (about 70% of the frame height) will be composited."),
 ("label",
  "Dusk, 2006. ONE main light source: the orange-to-plum dusk sky behind the huge windows, back-lighting the room so that anyone behind the desk reads as a dark silhouette; one small warm desk lamp at the far left.",
  "MEDIUM shot of the huge corner office of a music-company executive high in a skyscraper, 2006." + DESK.format(
      table="A massive glossy dark-mahogany executive desk",
      ontop="only a small gold desk lamp at the far left end") +
  " Behind the desk: floor-to-ceiling windows across most of the back wall with a panorama of generic box-shaped skyscrapers at dusk, their windows lit amber, the sky going from "
  "orange at the horizon to plum at the top. At the far left a strip of dark wood wall with three framed plain gold discs (blank, no labels) and a big loudspeaker; at the far right "
  "a tall plant and a low cabinet with a blank trophy. Intimidating, expensive."),
 ("ohio",
  "Daytime, 2006. ONE main light source: shafts of dusty daylight from high industrial windows at the upper left.",
  "MEDIUM shot of the shop floor of a small family company that builds pipe-making machines in Ohio, 2006." + DESK.format(
      table="A battered grey-green steel workshop desk",
      ontop="only an old beige CRT monitor with a beige computer tower beside it at the far right end, the screen blank and glowing pale cyan, and a roll of blank drawings at the far left end") +
  " Behind: the factory floor — big grey-green tube-rolling and pipe-bending machines with rollers and wheels, racks of long steel pipes, stacks of short pipe sections with round "
  "openings, a chain hoist with a hook, an oil drum; a brick wall with high industrial windows at the upper left. Honest, dusty, old-fashioned."),
 ("windows3",
  "Night. Each of the three windows is lit from inside by its own warm lamp; outside walls are dim under a plum-violet night sky.",
  "A flat frontal composition divided into three equal vertical panels side by side, seen from OUTSIDE at night, like three windows of three different homes placed next to each "
  "other. LEFT panel: the pale stone wall of a big classical mansion with one tall elegant window with a small stone balcony; inside, warm golden light, a chandelier and heavy curtains. "
  "MIDDLE panel: the white stucco wall of a big modern California mansion with one wide window; inside, warm light, a designer floor lamp and an indoor palm. RIGHT panel: the plain "
  "red-brick wall of a student dormitory with one small simple window; inside, a small desk lamp glowing, the corner of a bunk bed and a bookshelf. Each window is large — about 60% "
  "of the frame height — and the lower-middle part of each window shows empty lit interior where a character seen waist-up will be composited later. Thin dark gaps separate the three panels."),
 ("stanford_dorm",
  "Night, 2006. ONE main light source: a desk lamp at the far left end of the desk, switched on, throwing one warm pool of light; the rest of the room is dim warm plum.",
  "MEDIUM shot of a small graduate student dorm room at a California university, night, 2006." + DESK.format(
      table="A narrow plain dormitory desk",
      ontop="only a simple desk lamp at the far left end and a stack of thick textbooks with blank spines at the far right end") +
  " Back wall details placed HIGH or at the sides: left — a narrow single bed with a plain blanket and a backpack hanging on a wall hook above it; centre-high — a blank pinboard and "
  "a shelf of textbooks with blank spines; right — a window showing a night campus: an arcade of sandstone arches with a red-tile roof, two palm silhouettes, a plum night sky. Modest and small."),
]

def text(name, light, scene): return HEAD + STYLE + REF + PAL.format(light=light) + "SCENE: " + scene + NOTEXT

if __name__ == '__main__':
    os.makedirs(os.path.join(D, 'prompts'), exist_ok=True); os.makedirs(os.path.join(D, 'raw'), exist_ok=True)
    want = set(sys.argv[1:]); jobs = [[], [], []]
    for i, (n, l, s) in enumerate(P):
        if want and n not in want: continue
        open(os.path.join(D, 'prompts', n + '.txt'), 'w', encoding='utf-8').write(text(n, l, s))
        jobs[i % 3].append({"out": f"raw/{n}.png", "promptFile": f"prompts/{n}.txt", "refs": ["refs/l6_garage.png"], "refMode": "material"})
    for i, j in enumerate(jobs): json.dump(j, open(os.path.join(D, f'jobs_{i}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print([len(j) for j in jobs])
