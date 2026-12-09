"""Generate the landing's original two-ink ordered-dither artwork (Pillow)."""
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

media = Path(__file__).resolve().parents[1] / "static" / "media"
lime, ink, paper = "#bef264", "#171b15", "#f7f8f2"
size = 960
art = Image.new("RGB", (size, size), lime)
draw = ImageDraw.Draw(art)
bayer = ((0, 48, 12, 60, 3, 51, 15, 63), (32, 16, 44, 28, 35, 19, 47, 31),
         (8, 56, 4, 52, 11, 59, 7, 55), (40, 24, 36, 20, 43, 27, 39, 23),
         (2, 50, 14, 62, 1, 49, 13, 61), (34, 18, 46, 30, 33, 17, 45, 29),
         (10, 58, 6, 54, 9, 57, 5, 53), (42, 26, 38, 22, 41, 25, 37, 21))
cx, cy, radius = 480, 460, 266
angle = math.radians(-29)
cos, sin = math.cos(angle), math.sin(angle)

def ring(front):
    for py in range(70, 850, 2):
        for px in range(0, size, 2):
            dx, dy = px - cx, py - cy
            u, v = dx * cos + dy * sin, -dx * sin + dy * cos
            r = math.hypot(u / 442, v / 132)
            if .83 < r < 1 and (v > 0) == front:
                density = .88 if .85 < r < .89 or .975 < r else .30
                threshold = (bayer[py // 2 % 8][px // 2 % 8] + .5) / 64
                draw.rectangle((px, py, px + 1, py + 1), fill=ink if threshold < density else lime)

ring(False)
for py in range(cy - radius, cy + radius, 2):
    for px in range(cx - radius, cx + radius, 2):
        x, y = (px - cx) / radius, (py - cy) / radius
        r = x*x + y*y
        if r >= 1:
            continue
        z = math.sqrt(1 - r)
        light = max(0, -.52*x - .56*y + .64*z)
        cloud = math.sin(20*(y + .22*x) + 3*math.sin(5*x + z))
        brightness = min(.98, max(.015, .04 + .96*light + .055*cloud))
        threshold = (bayer[py // 2 % 8][px // 2 % 8] + .5) / 64
        draw.rectangle((px, py, px + 1, py + 1), fill=lime if brightness > threshold else ink)
ring(True)

for x, y in ((128, 205), (808, 208), (164, 772), (790, 719)):
    draw.line((x-8, y, x+8, y), fill=ink, width=1)
    draw.line((x, y-8, x, y+8), fill=ink, width=1)
art.save(media / "orbit.webp", lossless=True)

card = Image.new("RGB", (1200, 630), paper)
card.paste(art.resize((630, 630)), (620, 0))
draw = ImageDraw.Draw(card)
label = ImageFont.truetype("DejaVuSansMono.ttf", 17)
headline = ImageFont.truetype("DejaVuSans-Bold.ttf", 70)
draw.text((55, 62), "STARTSHIP / OPEN-SOURCE DEPLOYMENT", font=label, fill=ink)
draw.text((50, 205), "Ship on your", font=headline, fill=ink)
draw.text((50, 290), "own terms.", font=headline, fill=ink)
draw.rectangle((55, 433, 256, 480), fill=lime)
draw.text((73, 446), "STARTSHIP.SH", font=label, fill=ink)
card.save(media / "og.jpg", quality=92, optimize=True)
