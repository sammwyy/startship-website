"""Halftone heart with an orbital ring for the sponsorship page."""

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt

from orbit import OUT, clip


def render():
    rng = np.random.default_rng(385)
    y, x = np.indices((290, 390))
    u, v = (x - 195) / 97, (y - 140) / 97
    heart = (u*u + v*v - .84)**3 + u*u*(v-.025)**3 < 0
    depth = distance_transform_edt(heart)
    light = clip(.46 - .47*u - .61*v) * (.64 + .36*np.exp(-depth/8))
    ink = np.where(heart, light + .56*np.exp(-depth/2), .17*np.exp(-distance_transform_edt(~heart)/11))
    a, b = .924*u - .383*v, .383*u + .924*v
    radius = np.hypot(a, b/.23)
    ring = .86*np.exp(-np.abs(radius-1.69)*22) + .64*np.exp(-np.abs(radius-1.83)*75)
    ink = np.where((b > 0) | ~heart, ink * (1 - clip(ring*4)) + ring, ink)
    ink += (rng.random(x.shape) > .9965) * rng.random(x.shape) * ~heart
    for cx, cy, size in [(99, 50, 5), (318, 49, 8), (74, 239, 6), (301, 190, 4)]:
        ink += clip(1 - (np.abs(x-cx)+.4)*(np.abs(y-cy)+.4)/(.4*size))
    grain = ((x + y) % 2)*.48 + .52*rng.random(x.shape)
    value = clip((ink-grain)*3+.5)*clip(ink*10)
    colors = [7, 12, 15] + value[..., None] * [188, 238, 100]
    image = Image.fromarray(colors.astype('uint8')).resize((780, 580), Image.Resampling.NEAREST)
    image.save(OUT / 'heart.webp', lossless=True, method=6)


if __name__ == '__main__':
    render()
