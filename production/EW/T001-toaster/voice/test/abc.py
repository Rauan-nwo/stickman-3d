import sys, os, shutil
sys.path.insert(0, r"C:/dev/projects/youtube-video/production/L004/voice_fish")
import fishlib
J = "ccbf574905db4a42a0062039f6603f00"
A = ("Your toast comes out pale. You push it down again, and now it's charcoal. "
     "This one doesn't do that. Drop in two slices, press one lever, and out come these. Golden. Both sides. Edge to edge. "
     "And the moment they're done, it throws them up at you, as if it was watching the bread. But there's no window in there. No eyes. "
     "So how does it know?")
Bt = ("[conversational, friendly] Your toast comes out pale. You push it down again, and now it's charcoal. "
      "This one doesn't do that. Drop in two slices, press one lever, and out come these. Golden. Both sides. Edge to edge. "
      "And the moment they're done, it throws them up at you, as if it was watching the bread. But there's no window in there. No eyes. "
      "So how does it know?")
C = ("[amused, a little fed up] Your toast comes out pale. You push it down again, [break] and now it's [emphasis] charcoal. "
     "[warm, impressed] This one doesn't do that. Drop in two slices, press one lever, [break] and out come these. [delighted] Golden. [break] Both sides. [break] Edge to edge. "
     "[curious, leaning in] And the moment they're done, it throws them up at you, as if it was [emphasis] watching the bread. [lower, mysterious] But there's no window in there. [break] No eyes. [long-break] [intrigued] So how does it [emphasis] know?")
d = os.path.dirname(os.path.abspath(__file__))
for n, t, tp in (("a_notags", A, 0.7), ("b_light", Bt, 0.7), ("c_heavy", C, 0.8)):
    p = fishlib.synth(t, J, 1.0, tp, tp); shutil.copy(p, os.path.join(d, n + ".mp3")); print(n, round(fishlib.probe(p), 1))
