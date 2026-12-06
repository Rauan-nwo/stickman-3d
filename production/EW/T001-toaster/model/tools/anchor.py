"""Время фразы в озвучке T001 (voice/full_v5.mp3, слова whisper -> voice/words_v5.json).
python tools/anchor.py "push the lever down"  -> start end (секунды) и кадр при 24 fps
В коде: from anchor import at; t0, t1 = at("push the lever down")  # первое вхождение; at(..., n=2) — второе"""
import json, os, re, sys
W = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "voice", "words_v5.json"), encoding="utf-8"))
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
TOK = [norm(w["w"]) for w in W]


def at(phrase, n=1):
    q = [norm(x) for x in phrase.split() if norm(x)]
    hits = [i for i in range(len(TOK) - len(q) + 1) if TOK[i:i + len(q)] == q]
    if len(hits) < n:
        raise KeyError(f"phrase not found ({len(hits)} hits): {phrase}")
    i = hits[n - 1]
    return float(W[i]["s"]), float(W[i + len(q) - 1]["e"])


def frame(t, fps=24):
    return int(round(t * fps)) + 1


if __name__ == "__main__":
    s, e = at(" ".join(sys.argv[1:]))
    print(f"{s:.2f} {e:.2f}  frames {frame(s)}-{frame(e)}")
