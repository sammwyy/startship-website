"""Two-ink topographic print. Run with Python 3; no third-party dependencies.

Render continuous lighting first, then quantize with serpentine Floyd–Steinberg
error diffusion. Every output pixel is one of two inks, not a noise overlay or
repeating CSS dot screen. PNG is written losslessly with the standard library.
"""

import math
from pathlib import Path
import struct
import zlib

WIDTH, HEIGHT = 2000, 680
OUT = Path(__file__).resolve().parents[1] / "public" / "mission.png"
INKS = bytes((182, 204, 157, 246, 248, 239))


def clamp(value):
    return max(0.0, min(1.0, value))


def tone(x, y):
    # A broad topographic landscape, not a cropped poster. The center stays
    # quiet so the actual dashboard, rather than decoration, is the subject.
    shade = 1.0
    for ridge in range(5):
        profile = 240 + ridge * 68
        profile += 105 * math.sin(x / 390 + ridge * .65)
        profile += 34 * math.sin(x / 127 + ridge * .43)
        if y > profile:
            depth = y - profile
            light = .84 - ridge * .095
            shade = light + .1 * (1 - math.exp(-depth / 52))
            shade += .04 * math.sin(x / 19 + y / 36) * math.exp(-depth / 100)
    # Leave real unprinted paper above the ridgeline and at the outer edges.
    fade = clamp((HEIGHT - y) / 130)
    return clamp(1 - (1 - shade) * fade)


def diffuse(field):
    """Mirror the 7/16, 3/16, 5/16, 1/16 kernel on alternating rows."""
    pixels = bytearray(WIDTH * HEIGHT)
    for y in range(HEIGHT):
        direction = 1 if y % 2 == 0 else -1
        columns = range(WIDTH) if direction == 1 else range(WIDTH - 1, -1, -1)
        for x in columns:
            old = field[y][x]
            ink = int(old >= .5)
            pixels[y * WIDTH + x] = ink
            error = old - ink
            for ox, oy, weight in ((direction, 0, 7), (-direction, 1, 3), (0, 1, 5), (direction, 1, 1)):
                nx, ny = x + ox, y + oy
                if 0 <= nx < WIDTH and ny < HEIGHT:
                    field[ny][nx] += error * weight / 16
    return pixels


def chunk(kind, data):
    return struct.pack('!I', len(data)) + kind + data + struct.pack('!I', zlib.crc32(kind + data))


def render():
    field = [[tone(x, y) for x in range(WIDTH)] for y in range(HEIGHT)]
    pixels = diffuse(field)
    rows = b''.join(b'\0' + pixels[y * WIDTH:(y + 1) * WIDTH] for y in range(HEIGHT))
    png = b'\x89PNG\r\n\x1a\n'
    png += chunk(b'IHDR', struct.pack('!IIBBBBB', WIDTH, HEIGHT, 8, 3, 0, 0, 0))
    png += chunk(b'PLTE', INKS)
    png += chunk(b'IDAT', zlib.compress(rows, 9))
    png += chunk(b'IEND', b'')
    OUT.write_bytes(png)
    print(f'{OUT.name}: {WIDTH}×{HEIGHT}, two inks, {len(png):,} bytes')


if __name__ == '__main__':
    render()
