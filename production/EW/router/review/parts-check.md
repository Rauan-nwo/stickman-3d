# parts.json — fine check (arithmetic)

Inspector: fresh, built nothing. Root space of parts.json throughout (metres). Scripts:
C:/Users/velar/AppData/Local/Temp/claude/s/381023345999/scratchpad/chk.py and fix.py.
envelope_check.py: 0 problems (coarse pass only).

## Verdict: FIX FIRST

The end pose of the cut does not match the reference: at cut_x = -0.045 the plane slices
the logo (logo spans x -0.1248..-0.0252) and the power icon (x -0.032), and both should
stay covered. The vent grid sticks 0.015 out past the right edge of the cover. A5 and A0
reach x ±0.2246, outside their envelope and the file bounds, and A5's tip is already
inside the cutter at frame 40. The A2 cable starts inside an RF shield. Each of these is
a hard clash or a wrong picture, and each fix below is a few numbers. Everything else is
minor or needs a number written in.

## Findings (most serious first)

### 1. MOTION: the cut at -0.045 slices the logo and the power icon (the reference keeps both covered)
- Logo: centre x -0.075, ring 0.047 + 0.0028 = 0.0498, so x -0.1248..-0.0252. The cut at -0.045 removes the right 0.020 of the ring, disc and two tiles.
- Power icon: centre -0.032 ± 0.00325, so -0.0353..-0.0288. It sits entirely right of the cut, so it is cut away.
- Antennas at the end pose. A0 (paddle x -0.2246..-0.1508) and A1 (-0.1383..-0.093) are white. A2 (hinge -0.039..-0.011, paddle -0.0441..-0.013), A3, A4 and A5 are glass. That gives 4 glass and 2 white, as in the reference, but A2's paddle tip clears the plane by only 0.0009 (-0.0441 vs -0.045).
- The plane also crosses long slot k=3 (-0.060..-0.042), leaving a 0.003 sliver.
- The cut plane goes through no hinge (A1 ends at -0.091, A2 starts at -0.039).
- **Fix (one consistent set):**
  - cut end x **-0.034**
  - logo centre **(-0.082, -0.035, 0.056)**; ring major r **0.040**, minor 0.0028; disc r **0.039**; tiles **0.012 x 0.008 x 0.0025** at r **0.022**
  - status icons centres **x = -0.046 + 0.027k** (k = 0..5, so -0.046..0.089)
  - A2 hinge x **-0.010** (tilt unchanged, -5/-2)
  - long slots **0.014 x 0.0035** at **x = -0.118 + 0.018k**
- **Re-check of the fix:**
  - Logo x -0.1248..-0.0392 clears the cut by 0.0052.
  - Power icon max -0.04275 clears it by 0.00875.
  - A2 hinge starts at -0.024 and the A2 paddle min is -0.0293, so A2 clears by 0.0048 and stays glass. A1 stays white.
  - Long slot k=4 spans -0.053..-0.039 (clears by 0.005). Slot gaps are 0.004.
  - Tiles: inner edge at r 0.018, the chord at 60 deg is 0.018 against a tile length of 0.012, and the outer corner sits at r 0.0267 against the disc's 0.039, so nothing overlaps.
  - Logo left edge -0.1248 is inside the groove at -0.139.

### 2. FIT: the vent grid runs off the cover
- 9 columns at pitch 0.017 from 0.0215 put the last centre at 0.1575. The slot ends at **0.165**, while the cover edge is 0.150, the flat top ends at 0.142 and the groove is at 0.141.
- The rows run y 0.0545..0.1005, crossing the groove's back edge at y 0.080 (row 3 reaches 0.0795 against the groove's 0.0794).
- The groove note says the back strip (0.030 deep) holds the slots, but 7 rows at pitch 0.007 need 0.046.
- **Fix:**
  - slot **0.010 x 0.004**, pitch x **0.0135**, pitch y 0.007
  - first centre **(0.019, 0.074)**, so the whole grid sits inside the top panel
  - groove inset **0.011** from left/right/front (see #9)
- **Re-check:** x 0.014..0.132 and y 0.030..0.076. That clears the groove at x 0.139 and the groove back edge at y 0.080 by 0.004 or more. The gaps between slots are 0.0035 and 0.003. The count is still 63.

### 3. FIT: the side antennas are outside the envelope and bounds; z is ambiguous
- A0 and A5 at 18 deg side tilt reach x **±0.2246**, but the 40_antennas envelope and the file bounds stop at ±0.20.
- If the 0.205 paddle does NOT include the 0.016 neck, the reach is ±0.2295 and A1–A4 reach z **0.2549**, over the bounds max of 0.25.
- **Fix:**
  - state "paddle 0.205 measured from hinge centre, neck included"; then z max = 0.2390
  - set the 40_antennas envelope x to **[-0.235, 0.235]** and bounds x to **[-0.24, 0.24]**
- **Re-check:** 0.2246 < 0.235 and 0.2390 < 0.25.

### 4. MOTION: A5 is already glass at frame 40
- The cutter starts at left face +0.17, but A5's paddle spans x 0.1508..0.2246. The upper part of A5 is glass from the first frame, and from frame 0 if the key at 40 is held.
- **Fix:** start the left face at **+0.235** (the default is +0.25, which is fine).
- **Re-check:** 0.235 > 0.2246 + 0.002.

### 5. CLASH: the A2 cable starts inside RF shield k=4 and runs through jack 3
- Shield k=4: x -0.0245..-0.0095, y 0.054..0.066, top z 0.0136. The cable starts at (-0.02, 0.06, z 0.0076), inside it.
- The straight plan path to the hinge crosses jack 3 (x -0.026..-0.010, y 0.080..0.100, top 0.0186).
- With the fixes in #1/#7, route the cable through the gap between jacks 3 and 4:
  - start **(0.002, 0.0705)**, which clears shield 4 (y max 0.066) by 0.0033
  - go straight in +Y at x 0.002, between jack 3 (max -0.006) and jack 4 (min 0.010); clearance 0.0068 each side of the 0.0012 tube
  - after y 0.101, bend to the A2 hinge at x -0.010
- A3 cable start (0.05, 0.03) clears BGA1 (x max 0.0473) by only 0.0015 at z 0.0076 (tube bottom 0.0064 < BGA top 0.0072), and its path grazes small IC 15. **Fix:** start **(0.052, 0.030)**.
- All three cables at z 0.0076 pass over small ICs (top 0.0070): A3 over ic15, A4 over ic7 and ic32. **Fix:** cable start centre z **0.0090** (clears 0.0070 by 0.0008); between y 0.080 and 0.100 the centre z must be ≥ **0.0198**, unless the cable runs in the jack gap.
- Cable end, written out: hinge centre minus 0.008 in Y is (x, 0.106, 0.034). That point is inside the cover cavity (inner face 0.1075) and inside the barrel (barrel y min 0.1035), so the cables do NOT pass through any wall. Below z 0.020 the tube must keep y ≤ 0.1058 to clear the tray wall at 0.107. The phrase "bottom of hinges" contradicts "-Y side"; **replace it with "end point (hinge_x, 0.106, 0.034)"**.
- The end point's y + r = 0.1072 exceeds the 50_pcb envelope y max of 0.105. **Fix:** set envelope y max **0.108**.

### 6. CLASH: jack 0 sits on the back-left standoff and mounting hole
- Jack 0 spans x -0.128..-0.112, y 0.080..0.100. The standoff is at (-0.127, 0.087), r 0.003, so they overlap by 0.004.
- **Fix:** jacks **and rear ports** at **x = -0.110 + 0.032k**.
- **Re-check:** jacks at -0.118..-0.102, -0.086..-0.070, -0.054..-0.038, -0.022..-0.006, 0.010..0.026. Standoff max x -0.124, so clearance 0.006. The ports move with the jacks.
- The port z centre of 0.0105 does not match the jack centre of 0.0056 + 0.0065 = 0.0121. **Fix:** port z centre **0.0121** (port 0.0061..0.0181 inside jack 0.0056..0.0186).

### 7. CLASH: shield 0 overlaps small IC 6 from the layout
- Small IC 6 is at x -0.0934 ± 0.0044, so its max is -0.0890. Shield 0's min is -0.0925, an overlap of 0.0035.
- **Fix:** shields at **x = -0.080 + 0.017k**.
- **Re-check:** shield 0 starts at -0.0875, clearing IC 6 by 0.0015. Shield 4 ends at -0.0045 and the A2 cable start at 0.002 - 0.0012, so it clears by 0.0053. Behind the left BGA (y max 0.0526) the gap is still 0.0014.
- There are also overlaps inside pcb_layout.json itself (generator output):
  - inductor vs small IC 38 (0.0015) and vs small IC 42 (0.0058)
  - small IC pairs 1/5 (0.0007), 14/18 (0.0044), 20/24 (0.0038), 22/23 (0.0013)
  - 251 SMD parts sit under ICs, shields, inductors or LEDs
- Builder rule needed: **skip any small_ic / smd whose footprint overlaps a larger part (priority: shield > bga/cpu > inductor > small_ic > smd)**.

### 8. Front icons and side slots run into the top bevel
- The top bevel of 0.008 starts at z 0.048.
- Icons at z 0.046 ± 0.00325 reach 0.04925, 0.00125 into the bevel. **Fix:** z **0.0445** (0.04125..0.04775, above the step at 0.040).
- Side slots at z 0.045 ± 0.004 reach 0.049. **Fix:** z **0.0440** (0.040..0.048).
- The icon range is inconsistent: "-0.032 to +0.115, pitch 0.027" gives a last icon at 0.103, not 0.115. It is replaced by the #1 set (-0.046..0.089).
- Icon width is missing; assume ≤ 0.0065.

### 9. Groove too close to the bevel
- Inset 0.009 with width 0.0012 puts the outer groove edge at 0.0084 in, only 0.0004 from where the 0.008 bevel starts.
- **Fix:** inset **0.011** (groove at x ±0.139, front y -0.099).
- **Re-check:** clearance to the bevel is 0.0024, to the vents 0.007 and to the logo 0.014.

### 10. BUILDABLE: tray bevel against the wall and floor
- Edge bevel 0.004 > wall 0.003, and the floor at z 0.0035 above a body bottom of 0.003 is only **0.0005** thick.
- A 0.004 chamfer at the bottom edge cuts into the cavity. At 0.003 in, the chamfer stands at 0.004 high, above the 0.0035 floor top. A round bevel leaves 0.0004.
- **Fix:** bottom outer bevel **0.003** and top outer bevel **0.0015**.
- Build the tray as a solid with an inner box subtracted: x ±0.147, y ±0.107, z 0.0035..0.021, plan r 0.007. Do not use solidify.

### 11. Tray and cover corner radii differ
- 0.010 vs 0.012 leaves a 0.0008 step at the corners of the seam.
- **Fix:** tray corner r **0.012**.

### 12. Hinge burial is described two ways
- 40_antennas talks about a "0.012-deep socket notch"; the interfaces say "no notches, overlap ≤ 0.011".
- Actual overlap with the cover: A1–A4 0.110 - 0.1035 = **0.0065**; A0/A5 0.150 - 0.1455 = **0.0045**.
- **Fix:** delete the notch sentence.
- Note: the barrels reach 0.004 past the cover's inner face (0.1075) into the cavity. Inside the cut these stubs show; accept this, since the cables end in them.
- The A1–A4 paddle/neck front face (y 0.1085 at the bottom) overlaps the cover wall by 0.0015 for z 0.034..~0.050. Add this to the allowed overlap in the interfaces.

### 13. Glow lip
- Width 0.004 > wall 0.003: the lip overhangs the inner face by 0.001.
- **Fix:** width **0.003**.
- The lip z 0.020..0.0235 overlaps the cover wall at 0.0215..0.0235. That is fine because the lip is intersect-only and the cover is removed in the cut, but after intersecting with the cutter (z ≥ 0.0215) only a 0.002 tall strip remains. Intended?

### 14. Counts and layout against parts.json
- vent 7 x 9 = 63: OK.
- smd: parts.json says 1400, layout has **1356**. Set count 1356.
- LEDs: parts.json has y -0.088, x -0.090..0.090 at pitch 0.030. The layout has y -0.0817, x -0.0864..0.0594 at pitch 0.0243. They disagree.
- Jacks: the layout has x -0.108..-0.0378 at pitch 0.0176 and y 0.0836, against parts.json's pitch 0.034 (or 0.032 after the fix). The jack footprints on the PCB texture will not sit under the jack bodies.
- **Fix:** one source must win. Recommend regenerating the layout's jacks and LEDs from parts.json.
- A2–A4 get cables. Reference r_5 shows cables to A2, A4 and the right side A5. This is a design choice to note, not an error.

## Contacts confirmed
- Feet top 0.003 = tray bottom.
- Standoffs 0.0035–0.0040 meet the floor (0.0035) and the board bottom (0.0040).
- Tray top 0.020 and cover bottom 0.0215 leave the intended 0.0015 seam.
- Hinge bottoms at 0.0235 = glow lip top.
- Collar (0.140–0.146) touches the sleeve end (0.1425).
- Jack back face at 0.100 against tray inner face at 0.107 leaves a 0.007 gap (as specified).
- The tallest PCB part (jack top 0.0186) sits under the cover's inner top at 0.0535 and under the seam at 0.020, so nothing touches the cover.
- The board (±0.135, ±0.095) sits inside the tray's inner faces (±0.147, ±0.107).

## Missing numbers (builder would guess)
- Logo z stack: ring centre z, disc top z, tile and cube z (only "0.0008 recess").
- Paddle section corner radius; neck width and section; whether the 0.205 includes the neck (#3).
- Cable Bezier control points (only start, end and rules from #5).
- Split-shadow band recess depth and whose geometry it is.
- Icon width; side slot "vertical-ish" angle.
- Mounting hole inset (assume 0.008 = standoffs).
- Draft direction of the tray walls (assume inward going up).
- Hinge rounded-end radius.
- Small IC count (44 in the layout) and pin-row length.

## Could not check
- Visual match of proportions and vent pattern against r_3.5 and r_5 beyond rough reading; frames are perspective and have no scale.
- Cable paths after the Bezier is built; only straight plan lines and endpoints were checked.
- SMD vs SMD overlaps among the 1356 parts; not checked, and they are hidden at this scale.
