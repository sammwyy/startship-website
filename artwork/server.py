"""Small isometric companion to the orbital artwork on the install page."""

import numpy as np
from PIL import Image, ImageDraw

from orbit import OUT, clip, lime


def server():
    sky = np.array([7, 12, 15])
    rng = np.random.default_rng(502)
    y, x = np.indices((192, 406))
    x, y = x - 203, y - 96
    light = np.zeros_like(x, dtype=float)
    for angle, major, minor in [(-.37, 188, 33), (-.37, 165, 28), (-.37, 144, 23)]:
        u = x * np.cos(angle) + y * np.sin(angle)
        v = y * np.cos(angle) - x * np.sin(angle)
        radius = np.hypot(u / major, v / minor)
        light += np.exp(-abs(radius - 1) * 52) * .55
    light += np.where(rng.random(x.shape) > .988, rng.random(x.shape) * .78, 0)
    light *= clip(1.3 - (x / 210)**2 - (y / 106)**2)
    # Each chassis has a diamond-shaped lid and two visible vented faces.
    span = 72
    for height in [20, -11, -42]:
        v = y - height
        roof = abs(x) * .47
        mask = (abs(x) < span) & (v > roof - 34) & (v < 58 - roof)
        front = v + roof - 34
        lid = clip(.25 - x / 190 - v / 95)
        face = np.where(x < 0, .13 - x / 440, .06 + x / 1700)
        shade = np.where(front < 0, lid, face)
        shade = np.where((front > 2) & (front < 4), .02, shade)
        shade = np.where((x < -32) & (x > -65) & (x % 4 < 2) & (front > 7) & (front < 18), 0, shade)
        shade = np.where((x > 4) & (front > 5) & (front < 20) & (front % 4 < 2), .01, shade)
        for dx in (-10, -17, -24):
            shade = np.where(np.hypot(x - dx, front - 12) < 2, 1, shade)
        rim = (abs(front) < 1) | (v < roof - 32) | (abs(x) > 70) | (front > 22) | ((x == 0) & (front > 0))
        light = np.where(mask, np.where(rim, np.where(x < 1, .88, .51), shade), light)
    threshold = .12 + .63 * ((x + y) % 2) + .25 * rng.random(x.shape)
    ink = np.round(clip((light - threshold) * 4 + .44) * 5) / 5
    image = Image.fromarray((sky + (lime - sky) * ink[..., None]).astype('uint8'))
    draw = ImageDraw.Draw(image)
    for i, j in [(116, 46), (94, 145), (305, 129), (337, 44)]:
        draw.line((i - 3, j, i + 3, j), tuple(lime))
        draw.line((i, j - 3, i, j + 3), tuple(lime))
    image.save(OUT / 'server.webp', lossless=True, method=6)


if __name__ == '__main__':
    server()
