# parts.json check — T001 toaster (arithmetic only)

Coarse pass (`tools/envelope_check.py`): 0 problems. The script reports three overlapping envelope pairs, which are expected because the body is hollow. The fine pass below finds problems that the coarse pass cannot catch.

## Verdict: FIX FIRST

## Findings, most serious first

### 1. The mechanism at the +X end does not fit and its parts overlap
- The shell is x [-0.140, 0.140] and the end cap is 0.140..0.150. Several internals sit inside the 0.010-thick cap: latch at x 0.140, magnet at 0.142, contacts at 0.145, PCB at 0.147. The PCB at 0.147 leaves 0.003 to the cap face. That is less than one cap wall (about 0.0015) plus the chip, capacitor and pot body, which need at least 0.005.
- Magnet coil r 0.008 at x 0.142 spans x 0.134..0.150. The guide rod (x 0.138, r 0.003) spans 0.135..0.141. The spring (r 0.005 around the rod) spans x 0.133..0.143. The slider sheet at x 0.135 cuts straight through the spring and touches the rod surface.
- The latch at (y -0.015, z 0.050) sits in the path of the lever stem (y -0.020, z 0.045..0.120). They collide at the bottom of the stroke.
- There is 0.075 of free space between the panel ends (x 0.065) and the shell (0.140). Replacement layout, checked below:
  - slider sheet: x 0.110, 0.0015 thick, with a bushing around the rod
  - rod: x 0.120, y 0, r 0.003, z 0.025..0.175
  - spring: r 0.005 → x 0.115..0.125. It sits above the slider between the slider and a top stop at z 0.175, so it stretches when the slider goes down.
  - magnet core: (0.122, 0.020, 0.030), axis vertical, length 0.018 → pole face at z 0.039. Footprint x 0.114..0.130, y 0.012..0.028. This clears the rod and spring, which reach only to y 0.005.
  - contacts: (0.125, -0.040, 0.040)
  - latch: (0.128, -0.060, 0.050). This keeps it clear of the stem at y -0.030..-0.010 and of the contacts at y -0.040.
  - PCB: x 0.134 with components facing -X (space 0.126..0.134). Board centre y 0.030, z 0.080, so it covers y 0.005..0.055 and z 0.050..0.110. That puts it behind the dial (z 0.074..0.106) and the buttons (y 0.006..0.058, z 0.049..0.061). The magnet top (z 0.039) and contacts (z 0.040) stay below the board's lowest edge (z 0.050).
  - pot shaft: 0.134 → 0.150, length 0.016

### 2. Bread at the up position breaks its own envelope and the bounds
At carriage_up the slice spans z 0.120..0.235. The 60_bread envelope max is 0.170, the global bounds max is 0.20 and the body max is 0.195. The bagel spans 0.120..0.210.
- Fix: set the 60_bread envelope max z to 0.240 and the bounds max z to 0.240.
- How far the bread sticks out: 0.235 - 0.190 = 0.045, which is 39% of the slice. That is enough to grab, so keep carriage_up at 0.120.

### 3. The slot centre is not midway between the elements
The panels are at y 0 and 0.058, so the midpoint is 0.029. The slot centre is 0.032 and the guards at 0.004 and 0.054 also have midpoint 0.029. A 0.013 slice centred on 0.032 occupies 0.0255..0.0385, so the gap to the inner guard is 0.0215 and the gap to the outer guard is 0.0155. The two faces would brown unevenly and the guards would close asymmetrically.
- Fix: move the outer panels to y ±0.064 and the outer guards to ±0.060. The midpoint then becomes (0.004+0.060)/2 = 0.032, which matches the slot centre.
- Check: the panel at 0.064 is still inside the shell inner wall at 0.0838, and the internals envelope (0.083) still holds. The slot opening 0.014..0.050 is narrower than the 0.004..0.060 gap between guards, so the guards stay hidden under the slot lips.
- Note that the item text "faces at y = ±0.054 and ±0.004" describes the guard positions, not the faces.

### 4. Guard closed angle is missing; the number below is computed
The hinge is at z 0.030. The guard height is not given; I propose a top crossbar at 0.120 from the hinge, so z 0.150. After fix 3:
- Slice face is at 0.0215 from the guard. Subtract the wire radius 0.0007 → 0.0208. atan(0.0208/0.120) = **9.8°**.
- Bagel (0.022 thick) face is at 0.021 → 0.0163 → atan(0.0163/0.120) = **7.7°**.
- Define guard_close = 1 as 10°, clamped to whichever face the guard touches first.
- At 10° the guard top rises to z 0.030 + 0.120·cos10° = 0.148, which stays below the slot top.
- At the tine height (z 0.045) the guard has moved only 0.015·tan10° = 0.0026, so it stays out of the tines (see 6).
- Bagel 0.021..0.043 fits inside the slot 0.014..0.050 and between the open guards 0.004..0.060.

### 5. Crumb tray motion leaves the bounds; the base is undefined
- The lip at y -0.087 moves out by 0.10 to -0.187. The bounds min y is -0.10. Fix: set the bounds min y to -0.19, or state that the tray-out pose is a shot-only exception.
- The tray's y extent is missing. Proposed: y -0.087..0.080.
- The tray sits at z 0.008..0.016, below the shell bottom (0.018). Nothing is defined between the feet top (0.006) and z 0.018. A base plinth is needed: x ±0.140, y ±0.085, z 0.006..0.018, open at the front for the tray, with a slotted floor above the tray.

### 6. Missing numbers a builder would have to guess
- Tine length in y. Proposed: 0.030, centred on the slot (y 0.017..0.047). That clears the guards at 0.004 and 0.060. The 7 tines at 0.018 pitch span 0.108 under a 0.110 slice, which is fine.
- Carriage arms from x 0.065 to the slider: their path in y and z.
- Slider sheet height, y extent and tab positions. It must span y -0.040..0.032.
- Offset from slider foot to tine level. The magnet pole is at 0.039 and the plate is 0.002 thick, so the plate bottom is at tine z - 0.006. Contact tab: closes at tine z 0.045 with a gap of 0.004 when up.
- Lever stem width and length. Proposed: 0.012 (y) × 0.004 (z).
- Lever knob x extent. A depth of 0.030 ending at 0.172 starts at 0.142, inside the cap. Use x 0.150..0.172 (depth 0.022). This stays within the body envelope 0.175.
- Leaf-spring length and width; the dial potentiometer size.
- Thermal fuse position.
- Element-panel bracket and chassis-frame sizes.
- The 0.004 chrome lip: inside or outside the 0.036 slot width?
- The cord runs 0.5 m on the counter, which leaves the bounds (min x -0.16). Declare it shot-only.

### 7. Passes (no change)
- Zigzag: 11 runs at 0.010 pitch span 0.100 on a 0.130 panel, leaving 0.015 margins.
- Guard wires: 5 at 0.030 pitch span 0.120 on 0.130, leaving 0.005 margins.
- Bread 0.110 wide in a 0.130 slot.
- Bread at the down position spans z 0.045..0.160. The panel top is 0.150, so the top 0.010 of the slice is not toasted. This is acceptable and matches real toasters.
- Cap controls:
  - Lever knob: y -0.040..0.000, z 0.038..0.127.
  - Dial: y 0.014..0.046, z 0.074..0.106.
  - Buttons: y 0.006..0.058 at z 0.049..0.061. That leaves 0.006 to the knob at the bottom of its stroke and 0.008 between buttons.
  - Everything is within the cap's y range of ±0.085.
- Feet at ±0.120/±0.065 with r 0.008 sit inside the shell footprint.
