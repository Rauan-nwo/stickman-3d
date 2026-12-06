"""T001 озвучка: Fish «Youtube Bro», эмоции по фразам. Куски -> voice/full.mp3 + voice/timing.json.
Пауза: 0.35 с между фразами одного блока, 0.8 с между блоками (тишина только между предложениями)."""
import sys, os, json, subprocess
sys.path.insert(0, r"C:/dev/projects/youtube-video/production/L004/voice_fish")
import fishlib
VID = "b45d7443cf0348f68a79cd87bae7a604"
D = os.path.dirname(os.path.abspath(__file__))
B = [  # (блок, [фразы с метками])
 ("hook", ["[amused, a little fed up] Your toast comes out pale. You push it down again, [break] and now it's [emphasis] charcoal.",
           "[warm, impressed] This one doesn't do that. Drop in two slices, press one lever, [break] and out come these. [delighted] Golden. [break] Both sides. [break] Edge to edge.",
           "[curious, leaning in] And the moment they're done, it throws them up at you, as if it was [emphasis] watching the bread. [lower, mysterious] But there's no window in there. [break] No eyes.",
           "[intrigued] So how does it [emphasis] know?"]),
 ("frame", ["[playful, confident] You're going to invent it, one problem at a time. [break] And all you have is bread, [break] and a fire."]),
 ("1_fire", ["[casual] So you hold the bread over the flame. [wry] One corner burns, the middle stays white. [matter-of-fact] You need heat that's even, and the same [emphasis] every single time."]),
 ("2_nichrome", ["[thinking it through] So you try electricity. Push current through a thin wire, and the wire fights back. That fight turns into heat. [excited] Push hard enough, and the wire glows.",
                 "[slight letdown] But an ordinary wire glowing in open air doesn't last. The oxygen eats it, and soon it [emphasis] snaps.",
                 "[storytelling] In 1905, an American engineer named Albert Marsh found a mix of nickel and chromium that could glow in air, cool down, and glow again, [emphasis] thousands of times. [proud] Nichrome.",
                 "[knowing, warm] That's why the wires in your toaster glow orange every morning, and still haven't burned out."]),
 ("3_mica", ["[worried] But a hot wire is floppy. It sags, it touches the metal case, and now the whole toaster is [emphasis] live.",
             "[problem-solving] So you flatten it into a ribbon and wind it around a thin sheet of mica, a mineral that doesn't burn, and doesn't carry electricity.",
             "Put one panel on each side of the slot, and the heat hits both faces at once.",
             "[knowing] That's why, when you peek inside, you see zigzags on pale, glassy panels."]),
 ("5_cages", ["[concerned] But now the bread can fall against the glowing wire. And no two slices are the same thickness.",
              "[clever] So you put a cage of wire in front of each panel, hinged at the bottom, with a spring. When the bread goes down, both cages swing in, and squeeze it into the middle. [satisfied] Thin slice or fat bagel, it ends up dead center.",
              "[amused] That's why the cage closes in on your bagel."]),
 ("6_tray", ["[playful warning] Now the toast is done, between two red-hot walls. Reach in, [break] and you burn your fingers.",
             "[casual] So you set the bread on a little tray, and hang the tray on a spring that always wants to pull it up. Add a lever on the side. Push the lever down, and the bread sinks into the heat."]),
 ("7_hook", ["[wry] But let go, and the spring yanks it straight back up. So you add a hook that catches the tray at the bottom. Now it stays down.",
             "[slower, knowing] But now somebody has to let it out again. [break] And people forget.",
             "[storytelling, amused] In 1919, a mechanic in Minnesota named Charles Strite got so tired of burnt toast in his factory cafeteria, that he decided the toaster should let go [emphasis] on its own."]),
 ("8_bimetal", ["[explaining, interested] The old trick was a strip made of two metals stuck together. When it heats up, one metal grows more than the other, and the strip [emphasis] bends.",
                "Put it next to the toast. When things get hot enough, it bends far enough to knock the hook loose, [excited] and the spring throws the toast up."]),
 ("9_magnet", ["[confident] So today's toaster does it differently. When you push the lever, the tray presses two contacts together at the bottom. Power rushes into the wires, [break] and into one more thing: [emphasis] a small electromagnet.",
               "The magnet grabs a steel plate on the tray and holds it down. [leaning in] Meanwhile a tiny timer, a chip smaller than your fingernail, starts to count.",
               "When it's done counting, it cuts the power to the magnet. The magnet lets go, the spring wins, [delighted] and up comes the toast.",
               "[aha, amused] That's why your toaster lever won't stay down when it's unplugged. No power, no magnet. [playful] It simply refuses to toast without electricity."]),
 ("10_dial", ["[conspiratorial] And that dial with the numbers? It doesn't control the heat [emphasis] at all. It only tells the timer how long to count. The cancel button just cuts the magnet early.",
              "[knowing] That's also why the second batch comes out darker. The timer counts the same, but the toaster is already hot."]),
 ("answer", ["[slow, satisfied reveal] So the toaster never looks at your bread. [long-break] It just [emphasis] counts."]),
 ("11_crumbs", ["[light, casual] One problem left. Crumbs fall onto the red-hot wire, and smoke. So you slide a little tray underneath to catch them."]),
 ("finale", ["[building up, rhythmic] Now try it. Two slices go in. [break] The cages squeeze in. The magnet holds. The wires glow, and the timer counts.",
             "[delighted] Then the magnet lets go, and out they come. Golden. [break] Both sides. [break] Edge to edge.",
             "[warm, proud] That's how [emphasis] you invented the toaster."]),
]
GAP_LINE, GAP_BLOCK = 0.35, 0.8
parts, timing, t = [], [], 0.0
sil = lambda d, n: (subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i", f"anullsrc=r=44100:cl=mono", "-t", str(d), "-c:a", "pcm_s16le", n]), n)[1]
os.makedirs(os.path.join(D, "parts"), exist_ok=True)
for bi, (name, lines) in enumerate(B):
    for li, txt in enumerate(lines):
        mp3 = fishlib.synth(txt, VID, 1.0, 0.8, 0.8)
        wav = os.path.join(D, "parts", f"{bi:02d}_{li}.wav")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", mp3, "-ar", "44100", "-ac", "1", wav])
        d = fishlib.probe(wav)
        timing.append({"block": name, "line": li, "start": round(t, 3), "end": round(t + d, 3), "text": txt})
        parts.append(wav); t += d
        g = GAP_BLOCK if li == len(lines) - 1 else GAP_LINE
        parts.append(sil(g, os.path.join(D, "parts", f"sil_{bi:02d}_{li}.wav"))); t += g
        print(f"{name}:{li} {d:.1f}s")
lst = os.path.join(D, "parts", "list.txt")
open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-af", "loudnorm=I=-16:TP=-1.5", "-c:a", "libmp3lame", "-q:a", "2", os.path.join(D, "full.mp3")])
json.dump(timing, open(os.path.join(D, "timing.json"), "w"), indent=1)
print("TOTAL", round(t, 1), "s")
