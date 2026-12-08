# -*- coding: utf-8 -*-
"""make_clean.py — «пустые» варианты плейтов для 2,5D (L005): тот же рисунок, но убрана мебель/предметы, которые режутся в отдельные слои.
Из них берётся фон ПОД вырезанными предметами (inpaint тем же рисунком и стилем: стена, пол, окно продолжаются за столом) — при движении
камеры в 3D за слоем нет дыры (QA D19). Используется только внутри масок предметов (+ запас), остальное — исходный плейт пиксель в пиксель.
  python -X utf8 production/L005/film/staging/plates/gpt/make_clean.py [имя ...]   -> jobs_c0..2.json
Запуск (3 параллельно): & C:/Users/velar/.claude/skills/gpt-image/scripts/gpt-image.ps1 -Jobs jobs_c0.json -WorkDir <эта папка>
Затем: python -X utf8 ../make_25d.py (подгонка 1672×941 -> 1920×1080 и совмещение с плейтом — внутри)."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__))
KEEP = ("Repaint the attached image as the SAME background plate: keep the identical camera, framing, perspective, lighting, colours and composition — "
        "every wall, window, curtain, lamp, object and its exact position, size and outline stays exactly where it is, as if it were the same drawing. "
        "Keep the same hand-painted cel-shaded 2D style with dark ink outlines and flat colour fills. Make ONLY this change: REMOVE ")
TAIL = (" Nothing new may appear in their place: no other furniture, no rugs, no objects, no shadows of the removed objects. "
        "NO people, NO figures, NO text, no letters or numbers anywhere. 16:9 landscape.")
C = [
    ("hunt_office_clean", "raw/hunt_office.png",
     "the big wooden desk with everything on it (the three telephones, the paper stacks, the brass desk lamp, the small tray) and the brown leather office chair "
     "behind the desk. Where they stood, continue what is behind them naturally: the floor tiles with the same pattern and warm sunlight patches continue across "
     "the empty floor up to the wall, and the wood-panelled lower wall under the window with its skirting line continues behind where the desk and chair were. "
     "Keep the window, blinds, city view, the horse painting, the potted plant, the cabinet with the decanter, glasses and horse statue, and the ceiling lights exactly as they are."),
    ("hunt_office_night_clean", "raw/hunt_office_night.png",
     "the big wooden desk with everything on it (the three telephones, the paper stacks, the brass desk lamp, the small tray) and the leather office chair "
     "behind the desk. Where they stood, continue what is behind them naturally: the dark floor tiles continue across the empty floor up to the wall, and the "
     "wood-panelled lower wall under the window with its skirting line continues behind where the desk and chair were. Keep the night lighting and mood exactly as they are. "
     "Keep the window, blinds, night city view, the horse painting, the potted plant, the cabinet with the decanter and horse statue, and the ceiling lights exactly as they are."),
    ("bache_clean", "raw/bache.png",
     "ALL the office desks with their chairs, computer terminals, telephones, desk lamps, paper stacks and ashtrays in the NEAREST TWO ROWS on both sides of the aisle, "
     "the teletype machine with its paper strip at the far left, and the brown pillar with the round wall clock at the far left edge. Where they stood, continue what "
     "is behind them naturally: the same smooth grey-teal office floor with soft light reflections continues across the empty space, and the far office (the distant "
     "rows of desks near the windows, the filing cabinets, the wall lamps, the plant, the night city windows, the wall chart on the right) stays and continues behind. "
     "Keep the ceiling with its fluorescent light panels and the smoke wisps exactly as they are."),
    ("comex_board_clean", "raw/comex_board.png",
     "the long wooden boardroom table with everything on it (papers, glasses, carafes, ashtrays), the six brown leather chairs behind it and the tall leather "
     "armchair of the chairman at the right. Where they stood, continue what is behind them naturally: the dark teal floor with its warm lamp reflection continues across "
     "the empty room up to the back wall, and the back wall with its closed blinds and the side wood panelling continue down to the floor with a simple skirting line. "
     "Keep the green hanging lamp, the wall sconces, the painting, the small cabinet with the monitor and telephone at the left, and the smoke wisps exactly as they are."),
    ("boca_clean", "raw/boca.png",
     "the long banquet table with its white tablecloth and everything on it (cups, papers, pens, glass jugs) and the eight red upholstered chairs behind it. "
     "Where they stood, continue what is behind them naturally: the polished reddish ballroom floor continues across the empty room up to the wall, and the three tall "
     "arched windows with the balustrade, palms and sunset view, the cream pilasters and the red wall continue down to the floor. Keep the chandeliers, wall sconces "
     "and the two potted palms at the sides exactly as they are."),
    ("town80_clean", "raw/town80.png",
     "the black street lamp post, both leafy trees on the sidewalk, the blue mailbox and both parked cars (the green car at the left and the beige car at the right). "
     "Where they stood, continue what is behind them naturally: the shop fronts, windows, awnings, brick and cream facades and doors continue, the sidewalk slabs and "
     "the curb continue, and the asphalt street continues with the same soft tree shadows. Keep the silver shop with its striped awning, the empty sign board, the barber pole, "
     "the sky, the hills and the church spire exactly as they are."),
    ("smelter_clean", "raw/smelter.png",
     "the long wooden workbench with all the silverware on it (the pile of spoons and forks, teapots, sugar bowl, trays, plates) and the glowing crucible on its "
     "wooden stand. Where they stood, continue what is behind them naturally: the dark brick wall continues down to the floor, and the dark concrete floor with the warm "
     "glow reflections continues across the empty space. Keep the window, the hanging lamp, the tools and apron on the wall rack, the shelf with the scales and weights, "
     "the brick furnace with its fire and the bench with the ingot moulds exactly as they are."),
    ("living71_clean", "raw/living71.png",
     "the dining table with its tablecloth and all the food and dishes on it, the three green dining chairs behind it, and the wooden television set with its cabinet, "
     "the flower vase and the bowl on top of it. Where they stood, continue what is behind them naturally: the patterned orange 1970s wallpaper continues down to the "
     "floor with a simple skirting line, the orange shag rug and the wooden floor continue across the empty space, and the window with its curtains continues. "
     "Keep the floor lamp, the framed picture, the shelf and cabinet at the right exactly as they are."),
    ("congress_clean", "refs/l3_congress.png",
     "the green-draped witness table with its microphones and name card, the black witness chair behind it, AND the long wooden committee dais with all the black chairs "
     "and microphones behind it. Where they stood, continue what is behind them naturally: the dark blue carpet continues across the empty room up to the back wall, "
     "and the wood-panelled back wall, the tall windows with the blue curtains and the night city view, and the wall clock continue down to the floor with a simple "
     "skirting line. Keep the curtains, windows, the wall clock, the sconces and the two potted plants exactly as they are."),
    ("congress_clean_dais", "refs/l3_congress.png",
     "ONLY the green-draped witness table in the front with its two microphones and the name card, and the black witness chair behind it. Where they stood, continue "
     "what is behind them naturally: the long wooden committee dais with its panelled front continues behind, and the dark blue carpet continues in front of the dais. "
     "Keep the dais, all the committee chairs and microphones on it, the curtains, windows, clock, sconces and plants exactly as they are."),
    # 2-я волна (посадка за столом «одна глубина» + швы ближних слоёв): столы/кафедры, за которыми сидят, и ближние предметы старых слоёв параллакса
    ("hl_office_clean", "raw/hl_office.png",
     "the wooden desk with everything on it (telephone, papers, lamp, brown paper bag) and the office chair behind the desk. Where they stood, continue what is "
     "behind them naturally: the floor with the same pattern and sunlight continues up to the wall, and the wood-panelled wall under the big map continues down "
     "to the floor with its skirting line. Keep the map, the window, the plant, the side table, the coat stand and everything else exactly as they are."),
    ("mex_office_clean", "raw/mex_office_v2.png",
     "the big carved wooden desk with everything on it (telephone, papers, pen holder, folder) and the leather office chair behind the desk. Where they stood, "
     "continue what is behind them naturally: the floor continues up to the wall, and the cream wall with the painting continues down to the floor with its "
     "skirting line. Keep the flag, the bookcase, the window with shutters, the plant, the ceiling fan, the sconces exactly as they are."),
    ("joiner_shack_clean", "raw/joiner_shack.png",
     "the wooden table with the map, the lantern and everything on it, and the two wooden chairs at the table. Where they stood, continue what is behind them "
     "naturally: the plank floor continues up to the back wall, and the plank wall with the window continues down to the floor. Keep the stove, the oil lamp "
     "on the wall, the hat, the rope, the window exactly as they are."),
    ("court88_clean", "raw/court88.png",
     "the judge's raised wooden bench (the high desk in the middle with the lamp and the gavel) and the judge's chair behind it. Where they stood, continue "
     "what is behind them naturally: the panelled back wall with the round emblem, the two flags and the wall lamps continue down to the floor, and the floor "
     "continues. Keep the tall windows, the flags, the emblem, the side tables in front, the railings exactly as they are."),
    ("comex_floor_near_clean", "raw/comex_floor.png",
     "ONLY the nearest foreground objects: the telephone counter with the telephones in the bottom-left corner and the brass railing with its posts in the "
     "bottom-right corner. Where they stood, continue what is behind them naturally: the trading floor with the scattered paper tickets continues. Keep the "
     "trading pit ring, the price board, the booths, the ceiling lights and everything else exactly as they are."),
    ("vault_near_clean", "raw/vault.png",
     "ONLY the two nearest shelving racks with gold bars at the very left edge and the very right edge of the picture. Where they stood, continue what is "
     "behind them naturally: the vault floor with the yellow line, the further racks along the aisle and the dark walls continue. Keep the aisle, the ceiling "
     "lamps, the round vault door at the end and all the other racks exactly as they are."),
    # 3-я волна: убраны ТОЛЬКО стулья за столом (стол и всё на нём остаются) — точная маска стула (видимая часть), чтобы низ спинки не попадал
    # в слой столешницы и не ложился поверх сидящего (2026-11-26, тест посадки)
    ("hunt_office_chairs_clean", "raw/hunt_office.png",
     "ONLY the brown leather office chair behind the desk. Keep the desk/table and EVERYTHING standing on it (telephones, lamps, papers, dishes, glasses, microphones) exactly as they are, even where "
     "they overlap the removed chairs. Where the chairs were, continue the wall, window, curtains and floor behind them naturally."),
    ("hl_office_chairs_clean", "raw/hl_office.png",
     "ONLY the office chair behind the desk. Keep the desk/table and EVERYTHING standing on it (telephones, lamps, papers, dishes, glasses, microphones) exactly as they are, even where "
     "they overlap the removed chairs. Where the chairs were, continue the wall, window, curtains and floor behind them naturally."),
    ("mex_office_chairs_clean", "raw/mex_office_v2.png",
     "ONLY the leather office chair behind the desk. Keep the desk/table and EVERYTHING standing on it (telephones, lamps, papers, dishes, glasses, microphones) exactly as they are, even where "
     "they overlap the removed chairs. Where the chairs were, continue the wall, window, curtains and floor behind them naturally."),
    ("joiner_shack_chairs_clean", "raw/joiner_shack.png",
     "ONLY the two wooden chairs behind the table. Keep the desk/table and EVERYTHING standing on it (telephones, lamps, papers, dishes, glasses, microphones) exactly as they are, even where "
     "they overlap the removed chairs. Where the chairs were, continue the wall, window, curtains and floor behind them naturally."),
    ("living71_chairs_clean", "raw/living71.png",
     "ONLY the three green dining chairs behind the table. Keep the desk/table and EVERYTHING standing on it (telephones, lamps, papers, dishes, glasses, microphones) exactly as they are, even where "
     "they overlap the removed chairs. Where the chairs were, continue the wall, window, curtains and floor behind them naturally."),
    ("comex_board_chairs_clean", "raw/comex_board.png",
     "ONLY the six brown leather chairs behind the long table and the tall leather armchair at the right end. Keep the desk/table and EVERYTHING standing on it (telephones, lamps, papers, dishes, glasses, microphones) exactly as they are, even where "
     "they overlap the removed chairs. Where the chairs were, continue the wall, window, curtains and floor behind them naturally."),
    ("boca_chairs_clean", "raw/boca.png",
     "ONLY the eight red upholstered chairs behind the banquet table. Keep the desk/table and EVERYTHING standing on it (telephones, lamps, papers, dishes, glasses, microphones) exactly as they are, even where "
     "they overlap the removed chairs. Where the chairs were, continue the wall, window, curtains and floor behind them naturally."),
    ("congress_chairs_clean", "refs/l3_congress.png",
     "ONLY the black chairs: the witness chair behind the green witness table AND all the black committee chairs behind the long wooden dais. Keep the desk/table and EVERYTHING standing on it (telephones, lamps, papers, dishes, glasses, microphones) exactly as they are, even where "
     "they overlap the removed chairs. Where the chairs were, continue the wall, window, curtains and floor behind them naturally."),
]
names = [a for a in sys.argv[1:]]
jobs = []
for name, ref, what in C:
    if names and name not in names: continue
    open(os.path.join(D, 'prompts', name + '.txt'), 'w', encoding='utf-8').write(KEEP + what + TAIL)
    jobs.append({'out': f'raw/{name}.png', 'promptFile': f'prompts/{name}.txt', 'refs': [ref], 'refMode': 'match'})
pre = 'jobs_d' if names else 'jobs_c'
for i in range(3):
    json.dump(jobs[i::3], open(os.path.join(D, f'{pre}{i}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(jobs), 'jobs')
