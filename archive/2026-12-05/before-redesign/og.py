"""Draws the social share image (assets/og.png). Run: python3 tools/og.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "assets" / "og.png"
FONT = "/System/Library/Fonts/Supplemental/Georgia.ttf"

img = Image.new("RGB", (1200, 630), "#eef6f1")
d = ImageDraw.Draw(img)
big, small = ImageFont.truetype(FONT, 82), ImageFont.truetype(FONT, 36)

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
            d.line([(cx - 9, y - 6), (cx + 9, y - 42)], fill="#b83a6b", width=7)
        else:
            d.arc([cx - 15, y - 42, cx + 15, y - 12], 0, 180, fill="#0c6b5d", width=4)
        d.text((x, y), text, font=big, fill="#0a4f5c")
        x += d.textlength(text, font=big)

d.text((90, 480), "Sanya Khurana", font=ImageFont.truetype(FONT, 54), fill="#0a4f5c")
d.text((90, 555), "Software developer, author and mentor", font=small, fill="#14343a")
# peacock eye, the same colours as the site artwork
for rx, ry, colour in ((92, 112, "#7aa83f"), (74, 90, "#e0a526"), (56, 70, "#9a6a24"), (42, 52, "#14a3a8"), (26, 34, "#17306e")):
    d.ellipse([1040 - rx, 290 - ry, 1040 + rx, 290 + ry], fill=colour)
img.save(OUT, optimize=True)
print("wrote", OUT)
