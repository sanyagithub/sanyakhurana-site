"""Draws the social share image (assets/og.png). Run: python3 tools/og.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "assets" / "og.png"
FONT = "/System/Library/Fonts/Supplemental/Georgia.ttf"

img = Image.new("RGB", (1200, 630), "#fffaf2")
d = ImageDraw.Draw(img)
big, small = ImageFont.truetype(FONT, 82), ImageFont.truetype(FONT, 31)

# (text, stressed) per syllable, one list per printed line
lines = [
    [("I ", 0), ("write ", 1), ("the ", 0), ("code ", 1), ("that ", 0)],
    [("lis", 1), ("tens ", 0), ("to ", 1), ("the ", 0), ("line.", 1)],
]
for row, line in enumerate(lines):
    x, y = 90, 130 + row * 150
    for text, up in line:
        w = d.textlength(text.strip(), font=big)
        cx = x + w / 2
        if up:
            d.line([(cx - 9, y - 6), (cx + 9, y - 42)], fill="#c70f2b", width=7)
        else:
            d.arc([cx - 15, y - 42, cx + 15, y - 12], 0, 180, fill="#c70f2b", width=4)
        d.text((x, y), text, font=big, fill="#1d1636")
        x += d.textlength(text, font=big)

d.text((90, 480), "Sanya Khurana", font=ImageFont.truetype(FONT, 54), fill="#1d1636")
d.text((90, 555), "Software developer, author, poet, singer and mentor", font=small, fill="#1d1636")
# the real feather, leaning at the right
plume = Image.open(OUT.parent / "feather.webp").convert("RGBA")
plume.thumbnail((420, 640), Image.LANCZOS)
plume = plume.rotate(-14, expand=True, resample=Image.BICUBIC)
img.paste(plume, (1200 - plume.width + 20, 10), plume)
img.save(OUT, optimize=True)
print("wrote", OUT)
