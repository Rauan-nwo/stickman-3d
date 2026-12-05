# Router study: how a pass is decided

Written before round 1. Not changed to fit a result; only the owner moves the bar.

## The bar
Put beside the reference frame by frame, a viewer puts both in the same league, and the router itself (shape, details, cutaway, board, glass antennas) reads as the same object at the same level of detail.

## The feel
A cosy evening living room in warm practical light. A clean, new, warm-grey plastic router sits on a honey-brown wooden console; soft pillowy edges catch highlights. The cover slices away to reveal a dense dark-green circuit board crowded with tiny components and chips; the antennas on that side become frosted glass with a thin glowing orange outline and brass parts inside. The camera glides back to reveal a tidy, colourful room. Then thin glowing white-blue rings ripple outward through the air and across every surface. Stylised but rich: soft global illumination, gentle depth of field, saturated accents (orange, navy, teal).

## Check A: built right
| # | Test | Pass |
|---|---|---|
| A1 | Every section inside its envelope | envelope OK for all |
| A2 | Counts | 6 antennas, 63+5 vent slots, 6 logo tiles, 6 status icons, 5 jacks, 7 LEDs, 3 cables, >=1000 SMD parts |
| A3 | Assembly | no floating object, no unintended overlap |
| A4 | Cut at 3.5 s+ | logo + power icon stay covered; antennas A0,A1 white; A2-A5 glass; board visible right of cut |
| A5 | Match | an inspector lists differences in design from refs/r_0.5, r_3.5, r_5: none that a viewer would notice at playback size |

## Check B: blind (the pass)
Two fresh judges, files from tools/blind_sheet.py only, plus the feel paragraph: large pairs at 0.5, 3.5, 5, 10 s; the cut moment 1.7-3.5 s frame by frame; the whole shot at 4 fps.
Criteria: B1 Detail, B2 Materials, B3 Light, B4 The cutaway reveal (board density, glass antennas, cut edge), B5 Air and lens, B6 Set, B7 Motion.
**Pass:** both judges "same league" or better for ours, ours within 1 point overall, no criterion more than 2 under. A judge picking ours as the professional's or under 65% sure counts as a pass.

## Known limits
Reference is a YouTube-compressed download; ours is clean — the sheets JPEG both. A pass means "ready to show the owner".
