#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
es_rank_l002.py openverse [need,need]  rank the L002 Openverse candidates (new needs) -> lib/_dl/rank_openverse.json
es_rank_l002.py final                  match every file of lib/ledger.json against its description -> lib/_dl/rank_final.json

Same as es_rank.py, but with the L002 descriptions (es_rank.py itself is left as copied from L001).
Run with the earshot venv python. Reads audio only; nothing downloaded is executed.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import es_rank  # noqa: E402

DESC_L002 = {
    "amb_sea": "calm ocean waves gently washing onto a beach, heard from a seaside window",
    "amb_river": "a mountain stream flowing over rocks in daytime, light wind",
    "amb_stadium": "an empty open air stadium at night, light wind and a faint electrical hum, no crowd",
    "amb_gym": "a boxing gym ambience, punches on heavy bags in the distance, no clear speech",
    "amb_turbine": "the steady low rumble of an industrial gas turbine generator outdoors",
    "amb_city_night": "distant city traffic at night heard from a high window, a steady low hum",
    "amb_lecture": "an audience in an auditorium murmuring quietly before a talk, no clear words",
    "amb_exchange": "a large hall full of people murmuring at a formal event, indistinct crowd",
    "amb_court": "the quiet room tone of a large empty hall with faint reverberant rustles",
    "fx_bell_strike": "a large brass bell struck once with a hammer, long ringing decay",
    "fx_confetti_pop": "a party popper going off with a pop",
    "fx_confetti_fall": "paper confetti falling and rustling",
    "fx_gavel": "a judge's wooden gavel striking a sound block",
    "fx_boxing_bell": "a boxing ring bell ringing ding ding",
    "fx_punch_pad": "boxing gloves punching a trainer's focus mitts",
    "fx_cork_pop": "a champagne cork popping out of a bottle",
    "fx_spark": "a short crackling electric spark",
    "fx_cable_unplug": "an electric plug pulled out of a wall socket",
    "fx_tape_rip": "packing tape ripped off a roll and stuck onto a cardboard box",
    "fx_safe_open": "a heavy metal safe door creaking open",
    "fx_safe_close": "a heavy metal safe door slammed shut with a lock click",
    "fx_safe_handle": "the handle of a safe turned, a metal lock mechanism clicking",
    "fx_truck_arrive": "a large truck pulling up and stopping with an air brake hiss",
    "fx_coins_pour": "a pile of coins poured into a bag",
    "fx_shovel_dig": "a shovel digging into gravel",
    "fx_paper_flap": "a newspaper flapping in the wind",
    "fx_steam_puff": "a short burst of steam released from a pipe",
    "fx_turbine_roar": "a turbine engine spinning up and roaring louder",
    "fx_fence_rattle": "a chain link fence rattling",
    "fx_crowd_cheer": "a crowd cheering and applauding",
    "fx_calculator": "pressing the buttons of a pocket calculator",
    "fx_scroll_unroll": "a long paper scroll being unrolled",
    "fx_paper_fold": "a sheet of paper folded in half",
    "fx_mug_set": "a ceramic mug set down on a wooden table",
    "fx_keys_drop": "a bunch of keys dropped onto a wooden table",
    "fx_metal_clunk": "a metal cabinet bumped, a dull metallic clunk",
    "fx_door_open": "an office door handle turned and the door opening on its hinges",
    "fx_sand_pour": "fine sand pouring in a thin trickle",
    "fx_leaves_roll": "dry leaves and a dry bush rolling across the ground in the wind",
    "fx_phone_buzz": "a mobile phone vibrating on a table",
    "fx_hinge_creak": "a creaking door hinge",
    "fx_page_tear": "a sheet of paper being torn",
    "fx_paper_crumple": "a sheet of paper crumpled into a ball",
    "fx_pin_push": "a thumbtack pushed into a cork board",
    "fx_boxing_bell2": "a boxing ring bell ringing",
    "fx_phone_ring": "an old desk telephone ringing",
    "fx_finger_snap": "a single finger snap",
    "fx_drip": "a single water drop falling",
    "fx_glass_set": "a glass set down on a wooden table",
    "fx_crack": "wood cracking",
    "fx_eraser": "an eraser rubbing on a board",
    "fx_clip_snap": "a metal binder clip snapping shut",
    "fx_gate_open": "a metal gate swinging open",
    "fx_big_switch": "a heavy electrical breaker switch thrown",
    "fx_flood_on": "large floodlights switching on with a clunk",
    "fx_flip_board": "a split-flap departure board flipping",
    "fx_counter": "a mechanical counter ticking",
    "fx_needle": "a record needle scratch",
    "fx_crumble": "concrete crumbling and falling",
    "fx_paper_plane": "a paper airplane flying past",
    "fx_power_down": "electrical equipment powering down",
    "fx_card_flip": "a cardboard card flipped over",
    "fx_typing_phone": "fingers tapping on a smartphone touch screen",
}

for _k in [k for k in DESC_L002 if k + "_b" not in DESC_L002]:
    DESC_L002[_k + "_b"] = DESC_L002[_k]
es_rank.DESC.clear()
es_rank.DESC.update(DESC_L002)
es_rank.SHARE.clear()
es_rank.AMB_KINDS.clear()
DESC = es_rank.DESC

if __name__ == "__main__":
    from earshot import api
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "openverse":
        es_rank.run_openverse(api, set(sys.argv[2].split(",")) if len(sys.argv) > 2 else None)
    elif cmd == "final":
        es_rank.run_final(api)
    else:
        sys.exit(__doc__)
