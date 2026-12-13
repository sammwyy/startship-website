"""Render the static hero artwork offline with Python, NumPy, SciPy and Pillow."""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, zoom

OUT = Path(__file__).resolve().parents[1] / "public"
rng = np.random.default_rng(493)
size = (960, 480)
y, x = np.indices(size[::-1]) * (1600 / size[0])
sky = np.array([8, 10, 10])
lime = np.array([195, 250, 110])


def clip(v):
    return np.clip(v, 0, 1)


def noise(u, v, scale):
    return map_coordinates(rng.normal(size=(512, 512)), [u / scale, v / scale],
                           order=1, mode="wrap")


def band(lat, scale):
    return np.interp(lat * scale, np.arange(-1000, 1000), rng.normal(size=2000))


def planet():
    # Screen coordinates rotated into the planet's equatorial plane.
    a = np.deg2rad(27)
    c, s = np.cos(a), np.sin(a)
    dx, dy = (x - 1180) / 230, (y - 341) / 230
    u, v = dx * c - dy * s, dx * s + dy * c
    radius = np.hypot(u, v)
    z = np.sqrt(clip(1 - radius**2))
    lat = v * .97 - z * .24
    lon = np.arctan2(u, z * .97 + v * .24)
    lat += .013 * noise(lon, lat * 2, .29) + .004 * noise(lon, lat, .05)
    clouds = .047 * band(lat, 14) + .038 * band(lat, 43) + .025 * band(lat, 155)
    clouds += .017 * noise(lon, lat * 6, .048)
    light = clip(-.81 * dx - .54 * dy + .18 * z)
    shade = (.86 + clouds) * light**.82 + .03 * z
    shade += (.33 + .5 * light) * np.exp(-8 * z)
    shade += .075 * (1 - light) * clip(dx + dy + .4)
    shade += .06 * clip(-dx + .3) * (1 - light)
    shade *= 1 - .78 * clip((lat - .055) * 65) * clip((.24 - lat) * 55)
    haze = .065 * np.exp(-np.abs(radius - 1) * 6) * clip(.54 - .33 * dx - .45 * dy)
    image = np.where(radius < 1, shade, haze)

    # Rings have separate optical densities, a gap, and a cast shadow.
    r = np.hypot(u, v / .24)
    density = np.interp(r, [0, 1.13, 1.14, 1.32, 1.33, 1.58, 1.62, 1.63,
                            1.68, 1.69, 1.79, 1.91, 1.92, 2, 2.01, 2.02],
                        [0, 0, .03, .24, .68, .94, .88, 0, 0, .59, .48,
                         .23, 0, 0, .13, 0])
    density *= 1 + .23 * band(r, 170) + .18 * band(r, 54)
    density += .74 * (np.abs(r - 1.945) < .005) + .43 * (np.abs(r - 1.3) < .006)
    density += .3 * (np.abs(r - 1.155) < .005) + .19 * (np.abs(r - 2.13) < .004)
    density *= 1 - .78 * clip((u - .6) * 8) * clip((.98 - np.abs(v / .24 + .1)) * 7)
    visible = (radius >= 1) | (v > 0)
    background = image * (1 - clip(density * 3))
    return np.where(visible, background + density, image)


def ridges(valley=False):
    # Project a rough height map back to front. Light grazes the left faces.
    w, h = size
    depth, col = np.indices((512, w))
    height = np.zeros_like(col, dtype=float)
    for scale in [128, 64, 32, 16, 8, 4, 2, 1]:
        height += zoom(rng.normal(size=(512 // scale, w // scale + 1)),
                       scale, order=1)[:, :w] * scale**.77
    edges = np.interp(x[0], [0, 180, 470, 700, 890, 1020, 1190, 1330, 1460, 1600],
                      [64, 22, 5, 24, 35, 24, 47, 66, 95, 141])
    if valley:
        edges = 40 + 185 * np.abs(x[0] / 800 - 1)**2
    height = height * (.21 + edges / 340) + edges
    elevation = height - depth * .25 + 12
    dz, du = np.gradient(height)
    strength = clip((du * .74 - dz * .38 + .23) / np.sqrt(1 + du**2 + dz**2))
    strength *= clip((elevation + 3) / (edges + 14)) ** 1.5
    strength *= .66 * clip(.54 + x[0] / 3500)
    color = np.zeros((h, w))
    silhouette = np.full(w, h)
    for row in range(512):
        level = np.round(h - elevation[row]).astype(int)
        for offset in range(5):
            valid = (level + offset < h) & (level >= 0)
            color[level[valid] + offset, col[row, valid]] = strength[row, valid]
        silhouette = np.minimum(silhouette, level)
    color += .16 * np.exp(-np.abs(y * .6 - silhouette) / 11) * clip(x / 760)
    return color


def dither(value, transparent=False):
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
    threshold = np.tile((bayer + .5) / 16, (size[1] // 4, size[0] // 4))
    threshold = .82 * threshold + .18 * rng.random(x.shape)
    ink = clip((value - threshold) * 5 + .48) * clip(value * 15)
    ink = np.round(ink * 4) / 4
    colors = sky + (lime - sky) * ink[..., None]
    if transparent:
        colors = np.dstack((colors, 255 * (ink > 0)))
    return Image.fromarray(colors.astype("uint8")).resize((1920, 960), Image.Resampling.NEAREST)


def render():
    disk, terrain = planet(), ridges()
    planet_layer = dither(clip(disk), transparent=True)
    image = dither(clip(terrain))
    draw = ImageDraw.Draw(image)
    for _ in range(980):
        px, py = rng.uniform([0, 0], [1600, 800])
        if np.hypot(px - 1180, py - 341) < 235:
            continue
        power = rng.random()**2 * .8 + .16
        power *= .35 + .65 * clip((px - 460) / 430)
        color = tuple((sky + (lime - sky) * power).astype(int))
        i, j = int(px * 1.2), int(py * 1.2)
        r = int(rng.uniform(1, 2.3))
        draw.rectangle((i, j, i + r - 1, j + r - 1), color)
    for px, py, r in [(728, 268, 5), (991, 83, 4), (802, 645, 3), (948, 590, 7),
                      (1462, 406, 6), (1386, 85, 3), (259, 67, 3), (1512, 548, 3),
                      (1568, 329, 2), (844, 181, 8), (610, 535, 3), (1190, 650, 3)]:
        i, j = int(px * 1.2), int(py * 1.2)
        for d in range(-r, r + 1):
            color = tuple((sky + (lime - sky) * (1 - abs(d / (r + 1)) ** 1.7)).astype(int))
            draw.line((i + d, j, i + d, j + 1), color)
            draw.line((i, j + d, i + 1, j + d), color)
    for px, py, length in [(806, 357, 105), (1365, 537, 191), (1489, 445, 66)]:
        for d in range(length):
            i, j = int(px * 1.2) + d, int(py * 1.2 - .51 * d)
            color = tuple((sky + (lime - sky) * .88 * (1 - d / length) ** 3).astype(int))
            draw.line((i, j, i, j + int(d < 6)), color)
    image.paste(planet_layer, mask=planet_layer)
    image.save(OUT / "orbit.webp", lossless=True, method=6)
    horizon = dither(clip(ridges(valley=True)))
    horizon.crop((0, 480, 1920, 960)).save(OUT / "horizon.webp", lossless=True, method=6)


if __name__ == "__main__":
    render()
