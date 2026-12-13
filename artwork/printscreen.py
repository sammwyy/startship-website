"""Ordered halftone using a small shared palette of inks."""

import numpy as np
from PIL import Image


NIGHT = [
    (7, 12, 15), (17, 35, 35), (47, 83, 68),
    (126, 171, 95), (192, 243, 111), (232, 255, 187),
]
SCREEN = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])


def halftone(field, stops, palette=NIGHT, cell=1):
    """Choose between adjacent inks rather than adding noise to the RGB image."""
    height, width = field.shape
    row, col = np.ogrid[:height, :width]
    threshold = (SCREEN[(row // cell) % 4, (col // cell) % 4] + .5) / 16
    tone = np.interp(field, stops, np.arange(len(palette)))
    indices = np.floor(tone + threshold).astype(np.uint8)
    return Image.fromarray(np.array(palette, dtype=np.uint8)[indices])
