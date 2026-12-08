# -*- coding: utf-8 -*-
"""make_variants.py — варианты плейтов L006 тем же рисунком (референс — сам плейт, -RefMode match):
  «пустые» под 2,5D (убрана мебель, которая режется в отдельные слои; из них берётся фон ПОД предметами) и ночные версии.
  python -X utf8 production/L006/film/staging/plates/gpt/make_variants.py [имя ...]  -> jobs_v0..2.json, prompts/<имя>.txt
Запуск: & C:/Users/velar/.claude/skills/gpt-image/scripts/gpt-image.ps1 -Jobs jobs_v0.json -WorkDir <эта папка>"""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__))
KEEP = ("Repaint the attached image as the SAME background plate: keep the identical camera, framing, perspective, lighting, colours and composition — "
        "every wall, window, lamp, object and its exact position, size and outline stays exactly where it is, as if it were the same drawing. "
        "Keep the same hand-painted cel-shaded 2D style with dark ink outlines and flat colour fills. Make ONLY this change: ")
TAIL = (" Nothing new may appear: no other furniture, no rugs, no new objects, no shadows of removed objects. "
        "NO people, NO figures, NO text, no letters or numbers anywhere. 16:9 landscape.")
V = [
 ("garage_clean", "refs/l6_garage.png",
  "REMOVE the long wooden desk in the foreground together with the mug and the paper sheets on it. Where it stood, continue what is behind it naturally: the brick wall and "
  "the wood panelling continue down to a simple skirting line, and below it a plain warm concrete garage floor fills the bottom of the frame; the metal shelving unit with its "
  "boxes continues down to the floor on its legs; the small side table with the CRT monitor at the right stands on the floor on its legs. Keep the shelves, the whiteboard, "
  "the window with blinds and dusk view, the CRT monitor, the garage door and the ceiling pipe exactly as they are."),
 ("dennys_booth_clean", "raw/dennys_booth.png",
  "REMOVE the diner table in the foreground together with everything on it (napkin dispenser, sugar pourer, bottles). Where it stood, continue what is behind it naturally: "
  "the padded red vinyl booth backrest continues down into the bench seat cushion, and below the seat the dark floor of the diner fills the bottom of the frame. "
  "Keep the booth backrest, the window with the night view and neon glow, the pendant lamp and the walls exactly as they are."),
 ("pizza_office_clean", "raw/pizza_office.png",
  "REMOVE the long desk in the foreground together with everything on it (papers, cup). Where it stood, continue what is behind it naturally: the back wall continues down to "
  "a simple skirting line and a plain worn wooden floor fills the bottom of the frame; the staircase railing, the server rack and the boxes continue down to the floor. "
  "Keep the stairwell with its orange glow, the whiteboard, the window, the server rack, the pendant lamp and the ceiling duct exactly as they are."),
 ("paypal_office_clean", "raw/paypal_office.png",
  "REMOVE the two NEAREST desks at the left and right edges of the frame together with everything on and under them (monitors, boxes, sleeping bags, shoes) and any chairs "
  "standing next to them. Where they stood, continue what is behind them naturally: the same worn carpet continues across the empty floor, and the further desks, the side "
  "walls and the far wall continue behind. Keep the further desks, the far wall, the ceiling lights and everything else exactly as they are."),
 ("paypal_office_night", "raw/paypal_office.png",
  "change the time to deep NIGHT: the ceiling fluorescent panels are switched OFF, the window at the far end shows a dark plum night sky, the room is dim in warm deep "
  "brown-plum shadow. ONE main light source: a single CRT monitor on the nearest right-hand desk glows pale cyan and lights the desk around it; two or three other monitors "
  "far away glow very faintly. Everything else — desks, sleeping bags, boxes, chairs — stays exactly in place."),
 ("pizza_office_night", "raw/pizza_office.png",
  "change the time to late NIGHT, the office is empty and closed: the pendant lamp is switched OFF and dark, the orange glow from the stairwell and the shop-sign glow under "
  "the window are gone (the pizzeria downstairs is closed), the window shows a dark plum night sky. ONE main light source: the server rack at the right, whose many tiny cyan "
  "and green lights throw a cold pale-cyan glow over the right part of the room; the rest is dim deep plum shadow. Everything else stays exactly in place."),
]
if __name__ == '__main__':
    want = set(sys.argv[1:]); jobs = [[], [], []]; k = 0
    for n, ref, ch in V:
        if want and n not in want: continue
        open(os.path.join(D, 'prompts', n + '.txt'), 'w', encoding='utf-8').write(KEEP + ch + TAIL)
        jobs[k % 3].append({"out": f"raw/{n}.png", "promptFile": f"prompts/{n}.txt", "refs": [ref], "refMode": "match"}); k += 1
    for i, j in enumerate(jobs): json.dump(j, open(os.path.join(D, f'jobs_v{i}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print([len(j) for j in jobs])
