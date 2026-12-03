import os, sys, shutil
sys.path.insert(0, r'C:/dev/projects/youtube-video/production/L007/voice_cast')
import vglib
KIRA = '57dcab65-68ac-45a6-8480-6c4c52ec1cd1'
L = {
 'ivy_mimic': ('<emotion value="content"/>Rory? There you are. Come on... we have to go.', 95),
 'ivy_real':  ('<emotion value="scared"/><volume ratio="0.5"/>Rory... don\'t. That\'s not me.', 88),
}
for k, (t, sp) in L.items():
    p = vglib.synth(t, KIRA, sp); shutil.copy(p, k + os.path.splitext(p)[1]); print(k, p)
