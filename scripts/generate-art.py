"""Generate the no-JavaScript dither fallback and the social preview."""

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


media = Path(__file__).resolve().parents[1] / "static" / "media"
size = 560
bayer = (0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5)
art = Image.new("RGB", (size, size), "#080808")
draw = ImageDraw.Draw(art)

# Match Dither.svelte at rest, including its ordered threshold and brand colors.
for y in range(0, size, 3):
    for x in range(0, size, 3):
        px, py = (x - size / 2) / 222, (y - size / 2) / 222
        distance = px * px + py * py
        if distance > 1:
            continue
        z = math.sqrt(1 - distance)
        folds = math.sin(px * 13 + py * 7 + math.sin(py * 8) * 1.6)
        light = max(0, -px * 0.38 - py * 0.48 + z * 0.8)
        value = light * (0.28 + 0.72 * ((folds + 1) / 2) ** 1.7)
        threshold = (bayer[(y // 3 % 4) * 4 + x // 3 % 4] + 0.5) / 16
        if value < threshold:
            continue
        color = "#bef264" if value > 0.68 else "#8db449" if value > 0.35 else "#53692c"
        draw.rectangle((x, y, x + 1, y + 1), fill=color)

art.save(media / "orbit.webp", lossless=True)
card = Image.new("RGB", (1200, 630), "#080808")
card.paste(art, (640, 35))
draw = ImageDraw.Draw(card)
label = ImageFont.truetype("DejaVuSans.ttf", 18)
headline = ImageFont.truetype("DejaVuSans.ttf", 78)
draw.text((68, 64), "startship", font=ImageFont.truetype("DejaVuSans-Bold.ttf", 28), fill="#bef264")
draw.text((64, 200), "Your code.", font=headline, fill="#f4f4f1")
draw.text((64, 290), "Your universe.", font=headline, fill="#bef264")
draw.text((68, 476), "Deploy on infrastructure you actually own.", font=label, fill="#aaaaaa")
draw.text((68, 552), "startship.sh", font=label, fill="#888888")
card.save(media / "og.jpg", quality=90, optimize=True)
