# -*- coding: utf-8 -*-
"""make_prompts.py — промпты GPT-плейтов L004 (10 новых локаций) + пачки jobs_*.json для скилла gpt-image.
  python -X utf8 production/L004/film/staging/plates/gpt/make_prompts.py
Стиль — блоки HEAD/STYLE/REF/CAM дословно из production/L003/film/staging/plates/gpt/make_prompts.py (= L002 make_bg_prompts.py);
референсы материала те же: refs/bg_restaurant_v2.png (утверждённый фон серии) + refs/bg_nvidia_ceo_office.png (L001), -RefMode material.
Оригиналы -> gpt/raw/<имя>.png, затем fit.py -> plates/bg_<имя>.png 1920x1080.
Запуск пачки (3 параллельно, слоты Codex):
  & C:/Users/velar/.claude/skills/gpt-image/scripts/gpt-image.ps1 -Jobs jobs_0.json -WorkDir <эта папка>"""
import json, os, sys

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
NOTEXT = " Absolutely no letters, numbers, words or logos anywhere — all screens, posters, boxes and signs are blank or show only abstract shapes."

P = [
    ("intel71", WARM + " 1971 California, beige and olive tones, fluorescent light mixed with afternoon sun.",
     "MEDIUM-WIDE shot of a small 1971 electronics lab of a young chip company: a long laboratory workbench ACROSS the frame in the middle ground with an old oscilloscope, a soldering station, a microscope and a few loose chips on it, "
     "a tall grey equipment rack with knobs on the left, a big blank chalkboard on the back wall, a window with venetian blinds and palm trees outside on the right, olive-green linoleum floor. "
     "Clear floor between camera and the bench for two people to stand."),
    ("pcstore", "bright 1990s computer superstore at evening — cool fluorescent ceiling light, warm accent spots on the shelves, soft haze, subtle vignette. NO rain.",
     "WIDE shot inside a 1990s computer store: two long display tables in perspective on the left and right, each with a row of beige desktop PCs with CRT monitors and grey laptops (screens glowing plain blue, blank), "
     "tall shelves of blank software boxes along the back wall, hanging blank price banners from the ceiling, a checkout counter at the far back. A wide clear aisle down the middle of the floor, open in the foreground."),
    ("intel_ceo", COLD + " Late afternoon sun through the window, one warm desk lamp.",
     "MEDIUM-WIDE shot of a big-chip-company CEO office in Santa Clara: a large dark walnut desk facing camera with an empty high-back leather chair behind it, a thin monitor and a desk phone on the desk, "
     "a wide window behind showing a sunny Silicon Valley office campus with low blue-glass buildings and a parking lot, a credenza with a framed blank silicon-wafer award and a few books, a tall plant on the left, "
     "a blue-grey carpet. Clear floor in front of the desk for two visitors."),
    ("intel_fab", "chip factory cleanroom — pale yellow safety lighting (the classic yellow photolithography light), cool white tool lights, soft haze, subtle vignette. NO rain.",
     "WIDE shot inside a semiconductor factory cleanroom: a long straight bay receding to a vanishing point, rows of big boxy white and grey process machines along both sides, overhead rails with small wafer-carrier pods hanging from them, "
     "a perforated white raised floor, a white ceiling of filter panels with light strips, the whole room bathed in soft yellow light. Open clear floor in the middle foreground."),
    ("tsmc_fab", "futuristic chip factory — cool cyan and violet light, glowing machine panels, a single magenta laser accent, soft haze, subtle vignette. NO rain.",
     "WIDE shot inside an ultra-modern cleanroom with ONE gigantic EUV lithography machine in the middle ground: a huge white-and-grey box the size of a bus with glowing cyan windows, thick cable bundles and pipes, "
     "a small glowing magenta beam visible through one inspection window, overhead rails with wafer pods, white raised floor, white walls; spotless and bright. Open clear floor in the foreground in front of the machine."),
    ("wwdc", STAGE + " Clean Californian tech-keynote look, mostly dark with one huge glowing screen.",
     "WIDE shot of an empty tech keynote stage in a modern glass-and-wood theater: a gigantic blank widescreen behind the stage glowing soft white-blue (completely blank), a glossy dark stage floor with a thin edge light, "
     "a simple small presenter's table at one side with a laptop, curved rows of empty dark seats visible only at the very bottom corners, a high wooden slatted ceiling with spotlights. Open stage floor across the middle."),
    ("idm_studio", STAGE + " Corporate webcast, blue and white.",
     "WIDE shot of an empty corporate webcast studio set from 2021: a curved wall of big blank blue LED screens behind (abstract wave pattern only, no text), a small round high table in the middle with a glass of water, "
     "two broadcast cameras on tripods at the left and right edges, a dark glossy floor with a circular light ring on it, softboxes on stands. Open floor in front of the table where a presenter stands."),
    ("fab_site", "bright hot desert DAYTIME — Arizona, pale blue sky, ochre and orange ground, strong sun, soft heat haze, subtle vignette. NO rain.",
     "WIDE shot of a giant chip-factory construction site in the Arizona desert: huge unfinished factory buildings with steel frames and white wall panels in the background, three tall construction cranes, "
     "stacks of steel beams and concrete pipes, a chain-link fence with a closed gate on the right, saguaro cactus and red mountains far behind, a flat dusty ground in the foreground with tyre tracks. Open ground in the foreground."),
    ("earnings_call", NIGHT + " Late evening, quiet tension.",
     "MEDIUM-WIDE shot of a corporate conference room late at night used for an investor earnings call: one long table ACROSS the frame in the middle ground with a black conference speakerphone in the centre, "
     "two laptops, papers and coffee cups, a row of empty chairs behind it facing camera, a large blank wall screen behind showing only an abstract dim bar chart, big windows with a dark office campus and a few lit windows. Clear floor in front of the table."),
    ("fab_israel", "NOIR night — deep navy sky, amber warning lights and red beacon glow, sodium street lamps, soft haze, subtle vignette. NO rain, NO fire, NO explosion.",
     "WIDE shot of a large chip-factory complex at night seen from its outer road: long low white factory buildings with tall exhaust stacks and pipes, a few rotating amber warning lights on the roof, "
     "a lit guard booth and a closed boom-barrier gate on the left, a security fence, palm trees and dry Mediterranean hills behind, a wide empty asphalt road in the foreground. Calm but alarming mood — something has gone wrong inside, but nothing is burning."),
]
names = sys.argv[1:]
jobs = []
for name, mood, frame in P:
    if names and name not in names: continue
    open(os.path.join(D, 'prompts', name + '.txt'), 'w', encoding='utf-8').write(HEAD + STYLE.format(mood=mood) + REF + "FRAMING: " + frame + CAM + NOTEXT)
    jobs.append({'out': f'raw/{name}.png', 'promptFile': f'prompts/{name}.txt', 'refs': ['refs/bg_restaurant_v2.png', 'refs/bg_nvidia_ceo_office.png'], 'refMode': 'material'})
N = 3
for i in range(N):
    json.dump(jobs[i::N], open(os.path.join(D, f'jobs_{i}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(jobs))
