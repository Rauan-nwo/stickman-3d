# -*- coding: utf-8 -*-
"""make_prompts.py — промпты GPT-плейтов L005 (20 новых локаций) + пачки jobs_*.json для скилла gpt-image.
  python -X utf8 production/L005/film/staging/plates/gpt/make_prompts.py [имя ...]
Стиль — блоки HEAD/STYLE/REF/CAM/NOTEXT дословно из production/L004/film/staging/plates/gpt/make_prompts.py (= L002/L003).
Референсы материала: refs/bg_restaurant_v2.png (утверждённый фон серии) + плейт L004 той же «температуры»:
  прошлое и день — refs/bg_intel71.png (тёплая дневная версия стиля), ночь и интерьеры с лампами — refs/bg_earnings_call.png; -RefMode material.
Новое против L004: CAM_PAN (панорамы под пролёт: L01, L04) и CAM_DEPTH (глубина под проезд: L07 хранилище, L15 зал COMEX) —
явные ближний / средний / дальний планы, чтобы plates/make_layers.py разрезал плейт на слои для параллакса.
Варианты (ночь офиса, пустой зал вечером) — make_variants.py: тот же плейт как референс (match), меняется только свет.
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
CAM = (" Camera at standing eye level (about 1.6 m), centred, straight-on one-point perspective, horizon a little above the middle of the frame, like the "
       "attached office plate. The whole lower third of the frame is open, clear floor where standing characters will be composited — no furniture "
       "or objects cut off at the bottom edge. Completely EMPTY room: no people, no figures, no silhouettes, no mannequins, no clothes on chairs.")
# L005: панорама под медленный боковой пролёт камеры — три ясных полосы глубины (слои для параллакса режет make_layers.py)
CAM_PAN = (" WIDE establishing panorama for a slow sideways camera fly-over: camera about 3 m above the ground, horizon at about 40% from the top of the frame. "
           "Three clearly separated depth bands: a far band (sky and the distant horizon with tiny far-away shapes), a middle band with the main subjects, "
           "and an open near band of plain ground along the bottom of the frame (nothing cut off by the bottom edge, no big objects in the bottom quarter). "
           "Completely EMPTY of people, figures, silhouettes and animals.")
# L005: глубина под проезд камеры вперёд/вдоль — точка схода в центре, ближние края, средний план, дальний торец
CAM_DEPTH = (" Camera at standing eye level (about 1.6 m), deep one-point perspective with the vanishing point near the centre of the frame, built for a camera dolly "
             "move along the space: clear near / middle / far separation — near elements at the left and right edges of the frame, the middle ground with the main "
             "objects, and a distinct far end of the space around the vanishing point. A clear walkable floor down the middle and in the lower third where standing "
             "characters will be composited — nothing cut off at the bottom edge. Completely EMPTY: no people, no figures, no silhouettes, no mannequins.")
NOTEXT = " Absolutely no letters, numbers, words or logos anywhere — all screens, posters, boxes and signs are blank or show only abstract shapes."
# L005, перегенерация (2026-11-25): у 6 плейтов в окнах проступил город с референса (колесо обозрения, Marina Bay, башня с шаром Reunion 1978 в кабинете 1960-х).
# Всем промптам — запрет узнаваемых сооружений; у перегенерированных — референсы без города в окне (свои плейты L005 + L004).
NOLAND = " No famous landmarks of any city: NO Ferris wheel, NO observation tower, NO ball-topped tower, NO domed stadium, NO Marina Bay towers."

REF_DAY = ['refs/bg_restaurant_v2.png', 'refs/bg_intel71.png']
REF_NIGHT = ['refs/bg_restaurant_v2.png', 'refs/bg_earnings_call.png']
REF_DAY2 = ['refs/bg_intel71.png', 'refs/l5_texas30.png']          # перегенерация: без города-референса
REF_NIGHT2 = ['refs/l5_comex_floor.png', 'refs/l5_vault.png']

# (имя, настроение, кадр, камера, референсы)
P = [
    # L15 — главный плейт: торговый зал серебра COMEX, 27.03.1980 (хук, гл. 9, пауза гл. 10 — вариант «пустой вечером» в make_variants.py)
    ("comex_floor", "tense trading day in 1980 — cold fluorescent white-green light, deep teal shadows, warm amber glow from the big price board, a haze of cigarette smoke, subtle vignette. NO rain.",
     "WIDE shot of the 1980 New York commodity exchange trading floor for silver: a vast low-ceilinged hall with rows of fluorescent light panels; two round tiered trading rings "
     "(circular pits with three wooden steps going down and a brass railing around the top edge) — one big ring in the middle ground on the left half, a second ring further back on the right; "
     "a huge wall-wide electromechanical price board high on the back wall made of rows of small dark cells with glowing amber segments (no readable digits); "
     "long counters of telephone booths along both side walls with many beige and black 1970s desk telephones, some receivers hanging off the hook on coiled cords; "
     "crumpled paper order slips and tickets scattered all over the floor everywhere; round wall clocks with plain faces; a few small CRT quote monitors on posts showing only green abstract lines; "
     "no modern computers. Near foreground: the edge of a telephone counter at the far left edge and a brass railing post at the far right edge for depth. "
     "A clear open aisle of ticket-strewn floor runs through the middle and across the lower third.", CAM_DEPTH, REF_NIGHT),
    # L06 — офис братьев Хант (Даллас, 1973–1980), основной; ночной вариант — make_variants.py
    ("hunt_office", "late afternoon in the 1970s — golden low sun through the window, long shadows, brown, amber and walnut tones, one warm desk lamp, gentle haze, subtle vignette. NO rain.",
     "MEDIUM-WIDE shot of an oil family's business office in Dallas in the late 1970s: a large dark-walnut desk facing camera with an empty high-back leather swivel chair behind it, "
     "THREE desk telephones on the desk (beige and black multi-line push-button office phones of the 1970s with coiled cords), stacks of papers and a brass desk lamp; "
     "wood-panelled walls with one framed painting of a racehorse; a wide window behind the desk showing a 1970s downtown skyline of plain box-shaped glass and concrete office towers in late sun (no observation tower, no ball-topped tower); "
     "a side credenza with a whiskey decanter and a small brass horse statuette. Clear floor in front of the desk for two visitors.", CAM, REF_DAY2),
    # L07 — хранилище слитков (склад биржи и швейцарское — один плейт, меняются свет и таблички): глубина под проезд
    ("vault", "cold steel bullion vault — blue-grey and gunmetal tones, cool white caged lamps with soft glow, bright silver highlights on the bars, one warm amber lamp at the far end, gentle haze, subtle vignette. NO rain.",
     "DEEP perspective view down a long straight aisle of a high-security bullion vault in the 1970s: tall steel shelving racks on both sides receding to a vanishing point, every shelf stacked with "
     "neat piles of shiny silver bullion bars on wooden pallets; a thick round steel vault door standing open at the far end of the aisle; caged lamps hanging from the ceiling in a row; "
     "a smooth concrete floor with two painted yellow lines down the middle. The nearest racks are cut by the left and right frame edges.", CAM_DEPTH, REF_NIGHT),
    # L01 — Восточный Техас 1930, вышки, пыль, закат: панорама под пролёт
    ("texas30", "warm nostalgic flashback at golden SUNSET — dusty orange and rose sky, long violet shadows, honey light, floating dust haze, subtle vignette; still the same painted world. NO rain.",
     "WIDE panoramic view across an East Texas oil boom field in 1930: dozens of tall wooden oil derricks (timber lattice towers) standing among dark pine trees on rolling red-dirt land — "
     "three or four big derricks in the middle band, many smaller ones receding to the horizon; a rutted dirt road winding from the foreground into the distance; a small wooden shack, "
     "a round wooden storage tank and a 1920s Model-A style truck in the middle band; oil-stained ground; no modern equipment, no power lines.", CAM_PAN, REF_DAY),
    # L04 — Ливийская пустыня 1961/1973: вышка, палатки — панорама под пролёт
    ("libya61", "hot desert golden hour — ochre, amber and burnt orange sand, pale hazy sky, long blue shadows, shimmering heat haze, subtle vignette. NO rain.",
     "WIDE panoramic view of an oil exploration camp in the Libyan Sahara desert in 1961: one tall steel lattice drilling rig in the middle band slightly right of centre, "
     "a small camp of canvas army-style tents, two 1950s desert trucks and a water tanker, stacked drill pipes on the sand, a thin pipeline on stands; rolling orange dunes "
     "receding to a flat hazy horizon with NOTHING on it — no city, no buildings, no towers on the horizon, only dunes and sky; a few dry desert shrubs; the near band is plain wind-rippled sand.", CAM_PAN, REF_DAY2),
    # L02 — контора-сарай бурильщика «Дэда» Джойнера, 1930
    ("joiner_shack", "warm night flashback — honey and amber kerosene light, deep brown and indigo shadows, dusty haze, subtle vignette. NO rain.",
     "MEDIUM-WIDE shot inside the small wooden plank shack office of an old wildcat oil driller in East Texas, 1930: a rough wooden table ACROSS the middle ground with a glowing kerosene lantern, "
     "a big hand-drawn lease map spread on it (only abstract lines and parcels), a tin coffee cup and a pencil; two simple wooden chairs behind the table facing camera; rough plank walls with "
     "a blank paper notice on a nail, a felt hat on a peg, a pick and a coil of rope; a small window showing a wooden oil derrick against a dusky sky outside; a pot-bellied iron stove in the corner; "
     "worn plank floor. Clear floor in front of the table.", CAM, REF_NIGHT),
    # L03 — кабинет Х. Л. Ханта, Даллас, 1960-е (скромный: обед в бумажном пакете)
    ("hl_office", WARM + " Dallas, 1960s, afternoon sun through venetian blinds.",
     "MEDIUM-WIDE shot of a conservative old oilman's office in Dallas in the 1960s, modest and old-fashioned, not luxurious: a plain dark-wood desk facing camera with an empty wooden swivel chair, "
     "a black rotary telephone, a green desk blotter and a brass lamp on the desk; wood-panelled walls; a big framed map with abstract state outlines (no text) and a small model of an oil derrick on a side table; "
     "a coat stand with a hat; a window with venetian blinds showing low 1960s brick and concrete office buildings and green trees in afternoon sun (no towers of any kind). Clear floor in front of the desk.", CAM, REF_DAY2),
    # L05 — американская гостиная 1971: ламповый ТВ, ужин
    ("living71", "warm 1971 evening at home — orange, mustard and avocado tones, warm lamp light, a cool blue-grey glow from the TV screen, gentle haze, subtle vignette. NO rain.",
     "MEDIUM-WIDE shot of an American family living-dining room in 1971 in the evening: a big wooden console television set with a rounded CRT screen glowing pale blue-grey (blank) at the left side, "
     "angled toward the table; a family dinner table ACROSS the middle ground set with plates, a big bowl of mashed potatoes, a casserole dish, glasses and a jug; three chairs behind the table facing camera; "
     "orange-and-brown patterned wallpaper, a shag carpet, a floor lamp with a fringed shade, a window with drawn curtains. Clear floor in front of the table.", CAM, REF_NIGHT),
    # L08 — аэродром ночью, 1974: грузовые самолёты, прожекторы
    ("airfield", NIGHT + " Floodlights cut bright cones through the haze.",
     "WIDE shot of an airfield apron at night in 1974: two big four-engine cargo jet airliners of the 1960s–70s (long narrow fuselage, swept wings, engines hanging under the wings, plain unmarked livery) "
     "parked in the middle ground with their side cargo doors open and lit inside; tall floodlight masts casting bright cones; wooden crates and pallets stacked near the planes; a boxy armoured van and a forklift; "
     "behind the planes only flat dark open countryside, a low hangar and a few distant runway lights under a night sky — NO city skyline at all; a wide empty tarmac with painted lines in the foreground.", CAM, REF_NIGHT2),
    # L09 — номер отеля 1979: переговоры с саудовскими партнёрами
    ("hotel79", "warm luxurious dusk in 1979 — gold, cream and caramel tones, warm brass lamps, a violet-blue dusk sky in the windows, gentle haze, subtle vignette. NO rain.",
     "MEDIUM-WIDE shot of a luxurious hotel suite in 1979 used for a private business meeting: a low glass-and-brass coffee table in the middle ground with an elegant silver coffee pot, small coffee cups and a plate of dates; "
     "two long beige sofas at the left and right facing each other across the table and one armchair at the back facing camera; a thick cream carpet; tall windows with heavy gold curtains behind, "
     "showing a generic city at dusk with low buildings and a few plain box-shaped towers (no observation tower, no dome, no water, no Ferris wheel); brass floor lamps; a vase of flowers. Clear floor in front of the table.", CAM, REF_NIGHT2),
    # L10 — кабинет мексиканского чиновника, 1974 (флаг без герба)
    ("mex_office", "warm afternoon — terracotta, cream and dark-wood tones, warm sunlight through shutters in slanted beams, gentle haze, subtle vignette. NO rain.",
     "MEDIUM-WIDE shot of a government official's office in Mexico City in 1974: a heavy carved dark-wood desk facing camera with an empty high-back leather chair, a black telephone, a closed folder and an ink stand on the desk; "
     "behind the desk a flag on a pole with three vertical stripes green, white and red, the white stripe completely PLAIN with no emblem at all; a tall window with half-open wooden shutters; "
     "white plaster walls, a ceiling fan, a dark bookcase. Clear floor in front of the desk.", CAM, REF_DAY),
    # L11 — улица городка 1980: скупка серебра, очередь (вывеска пустая — «WE BUY SILVER» кодом)
    ("town80", WARM + " Sunny small-town afternoon in 1980, blue sky, brick red and cream.",
     "WIDE shot of a small-town American main street in 1980 on a sunny afternoon, seen straight on from across the street: a row of two-storey brick storefronts; the storefront in the centre has a big BLANK signboard above its window "
     "(plain, text is added later) and a shop window full of silver teapots, trays and candlesticks; a wide sidewalk in front along the whole frame where a line of people could queue; "
     "a few boxy 1970s American sedans parked at the curb at the left and right edges; a street lamp, a mailbox, a striped barber pole, two small trees.", CAM, REF_DAY),
    # L12 — плавильная мастерская 1980: печь, тигель, ложки
    ("smelter", "industrial night — dark brick and soot shadows, an intense orange furnace glow, a few sparks, smoky haze, subtle vignette. NO rain.",
     "MEDIUM-WIDE shot inside a small precious-metal smelting workshop in 1980: a glowing brick furnace at the right with its door open and orange fire inside; a large clay crucible glowing white-orange on a stand; "
     "a row of steel ingot moulds; a heavy wooden workbench ACROSS the middle ground piled with old silver spoons, forks, teapots and trays; tongs, a leather apron and gloves hanging on the brick wall; "
     "a scale on a shelf. Clear floor in front of the workbench.", CAM, REF_NIGHT),
    # L13 — английская фабрика плёнки (Ilford, 1980), серый цех
    ("film_factory", "cold grey overcast England — slate grey, cold blue-green shadows, pale white window light, gentle haze, bleak mood, subtle vignette. NO rain.",
     "WIDE shot inside a grey English photographic-film factory in 1980: long rows of big grey film-coating machines with large rolls of film; conveyor tables with stacks of small plain cardboard film boxes (no labels); "
     "high industrial windows with overcast grey daylight; steel roof trusses; a time clock with a rack of punch cards on the left wall (blank); a wide concrete floor aisle in the foreground.", CAM, REF_DAY),
    # L16 — закрытый зал правления COMEX (1979–80): длинный стол, дым, жалюзи
    ("comex_board", NIGHT + " Thick cigarette smoke hanging under a low lamp.",
     "MEDIUM-WIDE shot of a closed exchange boardroom in 1979 at night: one long dark-wood conference table ACROSS the frame in the middle ground with full ashtrays, papers, water carafes and glasses; "
     "a row of empty leather chairs behind it facing camera and one bigger chair at the head of the table on the right; venetian blinds closed on the windows behind with only thin horizontal lines of faint city light between the slats (nothing recognisable behind them); "
     "a low green-shaded lamp over the table; wood-panelled walls. Clear floor in front of the table.", CAM, REF_NIGHT2),
    # L17 — боксёрский ринг (метафора «новые правила»), прожектор
    ("ring", "dramatic arena darkness — black and deep blue, ONE warm white spotlight cone from above with soft glow, haze in the beam, subtle vignette. NO rain.",
     "WIDE shot of an empty boxing ring in a dark arena: the square ring with three ropes and padded corner posts in the middle ground, raised on a platform, its canvas floor brightly lit by one strong spotlight cone from above; "
     "everything around falls into darkness; rows of empty seats barely visible in the dark; a stool in one corner; a haze of smoke in the light beam.", CAM, REF_NIGHT),
    # L18 — офис брокеров Bache, 1980: ряды столов, телефоны, телетайп
    ("bache", "tense 1980 office day — cold fluorescent green-white light, teal shadows, warm desk-lamp accents, cigarette smoke haze, subtle vignette. NO rain.",
     "WIDE shot of a 1980 New York brokerage-firm office floor: rows of grey metal desks receding in perspective on both sides of a central aisle, each desk with a beige multi-line push-button telephone, "
     "a small green-screen quote terminal (CRT showing only abstract green lines), stacks of paper and ashtrays; a teletype machine with a long paper strip spilling out on the left; a round wall clock; "
     "fluorescent ceiling panels; tall windows with Manhattan buildings at the back. A clear aisle down the middle.", CAM, REF_NIGHT),
    # L19 — витрина ювелирного на Пятой авеню, 1980 (без логотипа, без копии фасада)
    ("tiffany", "cool New York morning — blue-grey shadows, pale gold sunlight on stone, warm glow inside the display windows, gentle haze, subtle vignette. NO rain.",
     "WIDE shot of a grand generic jewellery store facade on Fifth Avenue, New York, in 1980, early morning: a polished dark granite facade with tall bronze-framed display windows showing silver tea sets, trays and jewellery on velvet stands; "
     "a heavy bronze door in the centre; a plain BLANK band above the door (no letters, no emblem, no clock, no statue); a wide sidewalk in the foreground; "
     "a yellow 1970s taxi parked at the curb at one edge; a street lamp; hints of neighbouring Fifth Avenue stone buildings.", CAM, REF_DAY),
    # L20 — бальный зал отеля во Флориде (Бока-Ратон, 1980): съезд банкиров
    ("boca", "Florida dusk — coral, rose and teal, warm chandelier light, a pink-violet sky in the windows, gentle haze, subtle vignette. NO rain.",
     "MEDIUM-WIDE shot of a Mediterranean-revival hotel ballroom in Florida in 1980 in the evening, set up for a private bankers' meeting: one long table with a white tablecloth ACROSS the middle ground with papers, pens, "
     "water pitchers and coffee cups; empty chairs behind it facing camera; crystal chandeliers; tall arched windows behind showing palm trees and a dusky pink-violet sky; cream and coral walls; potted palms. "
     "Clear floor in front of the table.", CAM, REF_NIGHT),
    # L23 — аукцион лошадей, Кентукки, 1988: ринг, трибуны
    ("auction", "warm Kentucky evening indoors — honey wood, deep green and burgundy, warm spotlights over the ring, gentle haze, subtle vignette. NO rain.",
     "WIDE shot of an empty thoroughbred horse auction pavilion in Kentucky in 1988: a small round sale ring with a low polished wooden rail and a wood-chip floor in the middle ground; curved tiers of empty cushioned seats rising around it like an amphitheatre; "
     "a raised wooden auctioneer's rostrum with a gavel and a microphone behind the ring; a big dark bid-display board above it (blank, no digits); warm spotlights over the ring. Clear floor in front of the ring rail.", CAM, REF_DAY),
]

ORDER = [p[0] for p in P]
if __name__ == '__main__':
    names = sys.argv[1:]
    jobs = []
    for name, mood, frame, cam, refs in P:
        if names and name not in names: continue
        open(os.path.join(D, 'prompts', name + '.txt'), 'w', encoding='utf-8').write(HEAD + STYLE.format(mood=mood) + REF + "FRAMING: " + frame + cam + NOTEXT + NOLAND)
        jobs.append({'out': f'raw/{name}.png', 'promptFile': f'prompts/{name}.txt', 'refs': refs, 'refMode': 'material'})
    N = 3
    for i in range(N):
        json.dump(jobs[i::N], open(os.path.join(D, f'jobs_{i}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(jobs))
