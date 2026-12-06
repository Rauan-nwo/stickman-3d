"""tex_10: printed white marks on the +X end cap -> tex/10_cap.png (white on transparent; alpha = print mask).
Mapping (used by parts/10_body.py): u = (y + 0.0865) / 0.173, v = (z - 0.018) / 0.1735, cap face at x 0.150."""
import math, os
from PIL import Image, ImageDraw, ImageFont

N = 2048
Y0, YS, Z0, ZS = -0.0865, 0.173, 0.018, 0.1735
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIAL = (0.030, 0.090)
NUM_R, A0, STEP = 0.0235, 225.0, -54.0     # 1 at lower-left, 6 at lower-right (clockwise over the top)


def px(y, z):
    return ((y - Y0) / YS * N, (1 - (z - Z0) / ZS) * N)


def text(d, s, y, z, h):
    f = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", max(8, int(h / ZS * N)))
    x, yy = px(y, z)
    d.text((x, yy), s, font=f, fill=(255, 255, 255, 255), anchor="mm")


def main():
    im = Image.new("RGBA", (N, N), (255, 255, 255, 0))
    d = ImageDraw.Draw(im)
    for i in range(6):
        a = math.radians(A0 + STEP * i)
        text(d, str(i + 1), DIAL[0] + NUM_R * math.cos(a), DIAL[1] + NUM_R * math.sin(a), 0.0055)
    # tick dots between numerals on a thin arc
    for k in range(26):
        a = math.radians(A0 + STEP * 5 * k / 25)
        x, yy = px(DIAL[0] + 0.0182 * math.cos(a), DIAL[1] + 0.0182 * math.sin(a))
        r = 6 if k % 5 == 0 else 3
        d.ellipse((x - r, yy - r, x + r, yy + r), fill=(255, 255, 255, 255))
    for y, s in ((0.012, "CANCEL"), (0.032, "BAGEL"), (0.052, "DEFROST")):
        text(d, s, y, 0.0435, 0.0026)
    text(d, "TOAST", -0.020, 0.0335, 0.0030)
    text(d, "BROWNING", DIAL[0], 0.1205, 0.0030)
    out = os.path.join(HERE, "tex", "10_cap.png")
    im.save(out)
    print("wrote", out)


if __name__ == "__main__":
    main()
