# T001 — события звука: кадр (24 fps, кадр 1 = 0.000 с) по тем же якорям и смещениям, что в model/parts/9*_seg*.py.
# python events.py -> events.json  (имя, кадр, время, звук, что в кадре)
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "model", "tools"))
from anchor import at, frame

F = lambda p, n=1: frame(at(p, n)[0])
t = lambda f: (f - 1) / 24.0
EV = []   # (name, frame, sound, note)
def e(name, f, snd, note=""): EV.append((name, f, snd, note))

# ---------- A: хук, огонь ----------
f_pale, f_push, f_char, f_press, f_these = F("pale"), F("you push it down again"), F("charcoal"), F("press one lever"), F("these")
f_inv, f_fire, f_even = F("you're going to invent it"), F("and a fire"), F("even and the same every single time")
f_out = f_even + 8
e("A lever down (open)", 1 + 11, "lever", "carriage hits bottom")
e("A pop pale", f_pale, "pop", "carriage 1->0 starts")
e("A lever down again", f_push + 10, "lever", "carriage bottom")
e("A pop charcoal", f_char, "pop", "")
e("A lever down 3rd", f_press + 10, "lever", "")
e("A pop golden", f_these, "pop_slow", "slow pop 12 fr")
e("A ding golden", f_these + 12, "ding", "toast fully up")
e("A toaster flies apart", f_inv + 2, "whoosh", "parts fly up")
e("A burner ignites", f_fire, "ignite", "flame grows 8 fr")
e("A blow-out", f_out, "blowout", "flame shrinks 10 fr")
e("A toaster reassembles", f_even + 20, "whoosh", "parts back")
HUM = [(1 + 13, f_pale), (f_push + 18, f_char), (f_press + 16, f_these)]
CRACKLE = [(f_fire, f_out + 10)]

# ---------- B: нихром ----------
B = {k: F(p) for k, p in dict(push="push current through", glows="the wire glows", oxy="the oxygen eats", snap="snaps",
     cool="cool down and glow again", why="that's why the wires", floppy="a hot wire is floppy", sags="sags",
     live="now the whole toaster is live", panel="one panel on each side", peek="when you peek inside",
     cage="a cage of wire", squeeze="swing in and squeeze", bagel="thin slice or fat bagel").items()}
e("B wire snaps + spark", B["snap"], "spark", "spark light peaks snap+1")
e("B sag touches wall", B["sags"] + 14, "spark_small", "sag complete")
e("B toaster live flash 1", B["live"] + 3, "zap", "red flash")
e("B toaster live flash 2", B["live"] + 13, "zap_small", "2nd flash")
e("B dive into slot", B["peek"] - 4, "whoosh_soft", "camera dives")
for k in range(2): e(f"B guard {k + 1} lands", B["cage"] + k * 6 + 20, "metal_tick", "guard drops in")
e("B guards squeeze slice", B["squeeze"] + 16, "metal_tick", "")
e("B guards squeeze bagel", B["bagel"] + 46, "metal_tick", "")
HUM += [(B["push"] + 6, B["snap"]), (B["cool"] + 10, B["cool"] + 22), (B["cool"] + 54, B["cool"] + 66),
        (B["floppy"] + 8, B["live"] + 30), (B["panel"] + 30, 2632 - 14)]

# ---------- C: лоток, пружина, крючок, биметалл (fr = frame) ----------
C = {k: F(p) for k, p in dict(between="between two", tray="a little tray", spr="a spring that always wants to pull it up",
     lev="add a lever on the side", push="push the lever down", let="the spring yanks it straight back up",
     hook="a hook that catches the tray", pop1="let go on its own", reload="one metal grows more than the other",
     put="put it next to the toast", knock="knock the hook loose", pop2="the spring throws the toast up").items()}
e("C tray flies in", C["tray"], "whoosh_soft", "racks fly in")
e("C spring parts fly in", C["spr"] + 8, "whoosh_soft", "rod/spring")
e("C bread jumps up (spring)", C["spr"] + 30, "pop", "")
e("C lever flies in", C["lev"], "whoosh_soft", "")
e("C lever pushed down", C["push"] + 16, "lever", "carriage down push+2..+18")
e("C spring yanks up", C["let"], "pop", "")
e("C hook flies in", C["hook"], "whoosh_soft", "")
e("C lever down, hook catches", C["hook"] + 22 + 15, "lever", "carriage down hk+22..+38")
e("C pops on its own", C["pop1"], "pop", "")
e("C bimetal knocks hook", C["knock"] + 1, "metal_tick", "hook knocked")
e("C spring throws toast", C["pop2"], "pop", "")
HUM += [(C["between"] + 22, C["pop1"] + 6), (C["put"], C["pop2"] + 4)]
SMOKE = []

# ---------- D: сегодняшний тостер ----------
D = {k: F(p) for k, p in dict(lever="when you push the lever", contacts="two contacts together at the bottom",
     power="power rushes into the wires", magnet="a small electromagnet", plate="grabs a steel plate", count="starts to count",
     cut="cuts the power to the magnet", spring="the spring wins", unplug="when it's unplugged", nopower="no power no magnet",
     refuse="refuses to toast", dial="that dial with the numbers", howlong="how long to count", cancel="the cancel button",
     darker="second batch comes out darker", counts="it just counts", crumbs="crumbs", tray="slide a little tray underneath",
     slices="two slices go in", cages="the cages squeeze in", holds="the magnet holds",
     glow="the wires glow and the timer counts", out="out they come golden").items()}
e("D lever down", D["lever"] + 13, "lever", "carriage down lever..+14")
e("D contacts close spark", D["contacts"] + 12, "spark_small", "spark visible +12..+19")
e("D plate clacks to magnet", D["plate"] + 1, "magnet", "plate moves plate-1..+2")
for i in range(4): e(f"D count digit {i + 1}", D["count"] + i * 15, "tick", "digit appears")
e("D power cut (magnet off)", D["cut"], "relay", "magnet glow off")
e("D spring wins, pop", D["spring"], "pop", "")
e("D plug pulled", D["unplug"] + 1, "plug", "plug slides out unplug..+10")
for k, fd in enumerate((D["unplug"] + 16, D["nopower"] + 6)):
    e(f"D try lever {k + 1} down", fd + 5, "lever_soft", "down fd..fd+6")
    e(f"D try lever {k + 1} back up", fd + 8, "pop_short", "up fd+8..+11")
e("D refuses: hop lands", D["refuse"] + 8, "metal_tick", "hop")
e("D plug back in", D["refuse"] + 39, "plug_in", "plug back refuse+30..+40")
for k in range(3): e(f"D dial click {k + 1}", D["howlong"] + 3 + k * 6, "tick", "dial turns howlong..+18")
e("D lever down (dial demo)", D["dial"] + 41, "lever", "carriage dial+30..+42")
e("D cancel button", D["cancel"] + 6, "button", "button in cancel+4..+8")
e("D cancel pop", D["cancel"] + 10, "pop", "")
for k in range(2): e(f"D dial click darker {k + 1}", D["darker"] + 3 + k * 6, "tick", "dial turns darker..+12")
for i in range(3): e(f"D 3-2-1 digit {3 - i}", D["counts"] + i * 12, "tick", "digit appears")
e("D lever down (crumbs)", D["crumbs"] - 5, "lever_soft", "carriage crumbs-10..-4")
e("D crumbs fall", D["crumbs"], "crumbs", "crumbs fall crumbs..+22")
e("D crumbs sizzle on wire", D["crumbs"] + 14, "sizzle", "smoke")
e("D crumb tray out", D["tray"], "slide", "tray slides out")
e("D crumb tray in", D["tray"] + 47, "metal_tick", "tray closed")
e("D slices go in", D["slices"] + 3, "whoosh_soft", "slices fly in")
e("D final lever down", D["cages"] + 3, "lever", "carriage down slices+15..cages+4")
e("D magnet holds", D["holds"] + 5, "magnet", "magnet 0->1 holds..+6")
for i in range(3): e(f"D final count {i + 1}", D["glow"] + 20 + i * 12, "tick", "digit appears")
e("D final pop golden", D["out"], "pop_slow", "carriage out..+6")
e("D final ding", D["out"] + 6, "ding", "toast up")
HUM += [(D["power"] + 10, D["cut"] + 20), (D["dial"] + 70, D["cancel"] + 18), (D["crumbs"] + 4, D["tray"] - 2),
        (D["glow"] + 12, D["out"] + 6)]

if __name__ == "__main__":
    out = dict(events=[dict(name=n, frame=f, t=round(t(f), 3), sound=s, note=no) for n, f, s, no in EV],
               hum=[[round(t(a), 3), round(t(b), 3)] for a, b in HUM], crackle=[[round(t(a), 3), round(t(b), 3)] for a, b in CRACKLE],
               anchors=dict(how=at("so how does it know")[0], counts=at("it just counts")[0], out=at("out they come golden")[0],
                            end=at("that's how you invented the toaster")[0]))
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "events.json"), "w"), indent=1)
    for x in out["events"]: print(f'{x["frame"]:5d} {x["t"]:7.2f}  {x["sound"]:12s} {x["name"]}')
