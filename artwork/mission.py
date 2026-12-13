"""Two-ink orbital print. Run with Python 3; no third-party dependencies.

Render continuous lighting first, then quantize with serpentine Floyd–Steinberg
error diffusion. Every output pixel is one of two inks, not a noise overlay or
repeating CSS dot screen. PNG is written losslessly with the standard library.
"""

import math
from pathlib import Path
import struct
import zlib

WIDTH, HEIGHT = 800, 900
OUT = Path(__file__).resolve().parents[1] / "public" / "mission.png"
INKS = bytes((17, 31, 25, 199, 239, 139))


def clamp(value):
    return max(0.0, min(1.0, value))


def tone(x, y):
    dx, dy = (x - 416) / 210, (y - 382) / 210
    u, v = .91 * dx - .415 * dy, .415 * dx + .91 * dy
    radius = math.hypot(dx, dy)
    # A grazing light and atmospheric limb describe the solid sphere.
    shade = .025 + .08 * math.exp(-abs(radius - 1) * 9)
    if radius < 1:
        z = math.sqrt(1 - radius * radius)
        light = clamp(-.63 * dx - .51 * dy + .45 * z)
        latitude = v * .9 - z * .21
        clouds = math.sin(latitude * 54 + math.sin(u * 7) * .8)
        clouds += .45 * math.sin(latitude * 143 + u * 3)
        shade = .065 + light ** .8 * (.73 + .045 * clouds)
        shade += .2 * math.exp(-z * 13)
    # Ring plane, with the rear half correctly occluded by the globe.
    ring = math.hypot(u, v / .255)
    if (radius >= 1 or v > 0) and 1.22 < ring < 1.92:
        grain = .5 + .5 * math.sin(ring * 370)
        density = .56 + .24 * grain
        density *= 1 - .7 * clamp((u - .6) * 5)
        if 1.59 < ring < 1.66:
            density *= .12
        shade = density
    # Silhouetted dunes anchor the print; distant ridges catch the same light.
    for ridge, base in enumerate((715, 766, 827)):
        height = base + 22 * math.sin(x / 125 + ridge * 2)
        height += 12 * math.sin(x / 59 + ridge)
        if y > height:
            distance = y - height
            shade = (.21 - ridge * .065) * math.exp(-distance / 42)
            shade += .018 * (.5 + .5 * math.sin(x * .12 + y * .25))
    # Sparse stars are part of the source image, before error diffusion.
    for sx, sy, size in ((92, 139, 2), (641, 110, 2), (708, 557, 1), (167, 570, 1)):
        if abs(x - sx) + abs(y - sy) <= size:
            shade = .95
    return clamp(shade)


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
