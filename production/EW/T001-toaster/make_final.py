"""T001 финальная склейка: кадры renders/full_v1 (1280x720 при 67%) -> апскейл 1080p, озвучка voice/full_v5.mp3,
вшитые субтитры как у Hidden Mechanic (мелкий белый текст внизу, фразы по 3–7 слов, время из voice/words_v5.json).
python make_final.py [frames_dir] [out.mp4]"""
import json, os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__))
FR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, "model", "renders", "full_v1")
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(D, "out", "T001_v1.mp4")
os.makedirs(os.path.dirname(OUT), exist_ok=True)
W = json.load(open(os.path.join(D, "voice", "words_v5.json"), encoding="utf-8"))

# фразы: режем на знаках препинания и не длиннее 7 слов
phr, cur = [], []
for w in W:
    cur.append(w)
    t = w["w"]
    if re.search(r"[.,?!:;]$", t) and len(cur) >= 2 or len(cur) >= 7:
        phr.append(cur); cur = []
if cur: phr.append(cur)
ts = lambda s: f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"
ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1920", "PlayResY: 1080", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: HM,Segoe UI Semibold,54,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,2.4,1.5,2,60,60,64,1", "",
       "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for i, p in enumerate(phr):
    s = float(p[0]["s"]); e = float(p[-1]["e"]) + 0.15
    if i + 1 < len(phr): e = min(e, float(phr[i + 1][0]["s"]))
    txt = " ".join(x["w"] for x in p).strip()
    ass.append(f"Dialogue: 0,{ts(s)},{ts(e)},HM,,0,0,0,,{txt}")
sub = os.path.join(D, "out", "subs.ass")
open(sub, "w", encoding="utf-8").write("\n".join(ass) + "\n")
subpath = sub.replace("\\", "/").replace(":", "\\:")
cmd = ["ffmpeg", "-y", "-loglevel", "error", "-framerate", "24", "-i", os.path.join(FR, "f%04d." + os.environ.get("FEXT","png")),
       "-i", (os.path.join(D, "audio", "mix.wav") if os.path.exists(os.path.join(D, "audio", "mix.wav")) else os.path.join(D, "voice", "full_v5.mp3")),
       "-vf", (f"scale=3840:2160:flags=lanczos,ass='{subpath}'" if os.environ.get("OUT4K") else f"scale=1920:1080:flags=lanczos,unsharp=5:5:0.4,ass='{subpath}'"),
       "-c:v", "libx264", "-crf", ("16" if os.environ.get("OUT4K") else "17"), "-preset", "slow", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "192k", "-shortest", OUT]
subprocess.run(cmd, check=True)
print("OK", OUT, len(phr), "subtitle lines")
