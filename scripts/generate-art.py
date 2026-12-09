import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


media = Path(__file__).resolve().parents[1] / "static" / "media"
size = 680
center = (339, 327)
radius = 192
palette = [(31, 42, 24), (58, 84, 38), (92, 135, 54), (146, 199, 70), (190, 242, 100)]
bayer = ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5))
art = Image.new("RGBA", (size, size))
draw = ImageDraw.Draw(art)

for distance in (236, 276):
    left, top = (center[0] - distance, center[1] - distance)
    right, bottom = (center[0] + distance, center[1] + distance)
    draw.ellipse((left, top, right, bottom), outline=(77, 103, 62, 105))
draw.line((51, center[1], 628, center[1]), fill=(68, 83, 56, 100))
draw.line((center[0], 46, center[0], 607), fill=(68, 83, 56, 100))

for px in range(0, size, 4):
    for py in range(0, size, 4):
        x, y = (px - center[0]) / radius, (py - center[1]) / radius
        r = math.hypot(x, y)
        threshold = (bayer[py // 4 % 4][px // 4 % 4] + 0.5) / 16
        if r < 1:
            z = math.sqrt(1 - r * r)
            light = max(0, -0.49 * x - 0.62 * y + 0.58 * z)
            bands = math.sin(19 * (y + 0.42 * x - 0.32 * z) + 3 * math.sin(3 * x + z))
            value = min(4, 0.22 + 3.45 * light + 0.36 * bands + 0.15 * r)
            step = min(4, int(value) + (value % 1 > threshold))
            color = palette[step]
            draw.rectangle((px, py, px + 2, py + 2), fill=(*color, 255))
        else:
            glow = max(0, 1 - (r - 1) * 2.0) * max(0, -0.5 * x - 0.34 * y)
            if glow * 0.37 > threshold:
                draw.point((px, py), fill=(126, 173, 77, 140))

for i in range(2200):
    angle = i * math.tau / 2200
    horizontal, vertical = 295 * math.cos(angle), 91 * math.sin(angle)
    x = center[0] + 0.87 * horizontal + 0.493 * vertical
    y = center[1] - 0.493 * horizontal + 0.87 * vertical
    if math.hypot(x - center[0], y - center[1]) < radius and vertical < 0:
        continue
    if i % 7 < 4:
        draw.point((x, y), fill=(173, 216, 111, 230))
    if i % 170 < 6:
        draw.rectangle((x, y, x + 2, y + 2), fill=(214, 252, 166, 255))

art.save(media / "orbit.webp", lossless=True)

card = Image.new("RGB", (1200, 630), (16, 18, 14))
card.paste(art, (551, -24), art)
draw = ImageDraw.Draw(card)
draw.rectangle((30, 30, 1169, 599), outline="#3c4934", width=2)
label = ImageFont.truetype("DejaVuSansMono.ttf", 21)
headline = ImageFont.truetype("DejaVuSans-Bold.ttf", 76)
draw.text((84, 104), "STARTSHIP / STARTSHIP.SH", font=label, fill="#bef264")
draw.text((79, 193), "Ship on your", font=headline, fill="#f3f4ed")
draw.text((79, 272), "own terms.", font=headline, fill="#bef264")
draw.text((84, 444), "OPEN-SOURCE DEPLOYMENT PLATFORM", font=label, fill="#afb4a9")
card.save(media / "og.jpg", quality=90, optimize=True)
