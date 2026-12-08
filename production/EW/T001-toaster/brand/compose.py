from PIL import Image, ImageDraw, ImageFont, ImageFilter
F = "C:/Windows/Fonts/"
# --- обложка 2560x1440, безопасная зона 1546x423 по центру
b = Image.open("banner_raw.png").convert("RGB"); d = ImageDraw.Draw(b)
big = ImageFont.truetype(F + "seguibl.ttf", 125); sm = ImageFont.truetype(F + "segoeuib.ttf", 42)
x, y = 580, 525
sh = Image.new("RGBA", b.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
for t, fnt, yy in (("SMARTER", big, y), ("INSIDE", big, y + 118)): sd.text((x + 6, yy + 8), t, font=fnt, fill=(0, 20, 60, 140))
b.paste(Image.alpha_composite(b.convert("RGBA"), sh.filter(ImageFilter.GaussianBlur(10))).convert("RGB"))
d = ImageDraw.Draw(b)
d.text((x, y), "SMARTER", font=big, fill="white"); d.text((x, y + 118), "INSIDE", font=big, fill=(255, 140, 40))
d.text((x + 6, y + 268), "How everyday things secretly work", font=sm, fill="white")
b.save("banner_2560x1440.png"); b.save("banner_2560x1440.jpg", quality=92)
g = b.copy(); gd = ImageDraw.Draw(g); gd.rectangle((507, 508, 2053, 931), outline=(0, 255, 0), width=4); g.resize((1280, 720)).save("banner_check.jpg")
# --- аватарка 800x800 (кадр по центру тостера)
a = Image.open("avatar_raw.png").convert("RGB"); w = a.size[0]; c = w
cx, cy = w // 2, w // 2
a = a.crop((cx - c // 2, cy - c // 2, cx + c // 2, cy + c // 2)).resize((800, 800), Image.LANCZOS); a.save("avatar_800.png")
m = Image.new("L", (800, 800), 0); ImageDraw.Draw(m).ellipse((0, 0, 799, 799), fill=255)
pv = Image.new("RGB", (800, 800), (255, 255, 255)); pv.paste(a, mask=m); pv.save("avatar_circle_check.png")
print("ok")
