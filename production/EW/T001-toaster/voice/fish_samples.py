import sys, os, shutil
sys.path.insert(0, r"C:/dev/projects/youtube-video/production/L004/voice_fish")
import fishlib
T = ("[amused, a little fed up] Your toast comes out pale. You push it down again, [break] and now it's [emphasis] charcoal. "
     "[break] [warm, impressed] This one doesn't do that. Drop in two slices, press one lever, [break] and out come these. "
     "[delighted] Golden. [break] Both sides. [break] Edge to edge. "
     "[curious, leaning in] And the moment they're done, it throws them up at you, as if it was [emphasis] watching the bread. "
     "[lower, mysterious] But there's no window in there. [break] No eyes. [long-break] [intrigued] So how does it [emphasis] know?")
V = {"D_EngagingStoryteller": "cae6bd9461f74fdb8aa965ad74faa391", "E_WarmStoryteller": "5c8dc6a69c0b4edfb32634db6384bf34",
     "F_YouTubeEnergetic": "b78489dbaa124671bacbc6de9f9df06d", "G_YouTuber": "f0ed86eba72d437598e0ebb844673cc1",
     "H_YoutubeBro": "b45d7443cf0348f68a79cd87bae7a604", "I_InkExplainer": "c35257bbca054bc5ab4e47f09f7245eb",
     "J_EducationalStoryteller": "ccbf574905db4a42a0062039f6603f00"}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "samples")
for n, v in V.items():
    try:
        p = fishlib.synth(T, v, 1.0, 0.8, 0.8)
        shutil.copy(p, os.path.join(out, n + ".mp3")); print(n, "ok", round(fishlib.probe(p), 1), "s")
    except Exception as e:
        print(n, "FAIL", str(e)[:120])
