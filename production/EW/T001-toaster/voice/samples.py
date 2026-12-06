import sys, os, shutil
sys.path.insert(0, r"C:/dev/projects/youtube-video/production/L007/voice_cast")
import vglib
HOOK = ("Your toast comes out pale. You push it down again, and now it's charcoal. "
        "This one doesn't do that. Drop in two slices, press one lever, and out come these. Golden. Both sides. Edge to edge. "
        "And the moment they're done, it throws them up at you, as if it was watching the bread. But there's no window in there. No eyes. "
        "So how does it know?")
V = {"1_Wade": "fbf7d2ec-ebea-49f2-8889-a482b9b0a7ed", "2_Nolan": "65209f8e-6140-4a20-b819-3cc2e21da19b",
     "3_Clive": "b24f41fd-00a3-4cd8-992a-a0c9f13f3ef1", "4_Cole": "3e39e9a5-585c-4f5f-bac6-5e4905c51095"}
for n, v in V.items():
    p = vglib.synth(HOOK, v, 100)
    shutil.copy(p, os.path.join(os.path.dirname(__file__), "samples", n + ".mp3")); print(n, "ok")
