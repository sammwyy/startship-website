"""Draw a native 400x128 pixel meadow, using only the Python standard library.

Every mark is authored on this small grid. Clustered checker dithering is placed
only in the terrace shadows; there is no photo, high-resolution source, noise,
continuous lighting, error-diffusion filter, or resampling step.
"""
from pathlib import Path
import struct
import zlib

WIDTH, HEIGHT = 400, 128
OUT = Path(__file__).resolve().parents[1] / 'public' / 'mission.png'
PALETTE = ('f6f8ef', 'e2edce', 'c7d9ab', 'a9c18b', '7e9b63', 'e3dcef', 'f4ded0', 'efe1b0')


def chunk(kind, data):
    return struct.pack('!I', len(data)) + kind + data + struct.pack('!I', zlib.crc32(kind + data))


def draw():
    pixels = bytearray(WIDTH * HEIGHT)

    def dot(x, y, ink):
        if 0 <= x < WIDTH and 0 <= y < HEIGHT:
            pixels[y * WIDTH + x] = ink

    def rect(x, y, width, height, ink):
        for row in range(y, y + height):
            for column in range(x, x + width):
                dot(column, row, ink)

    # Hand-placed stepped contours. The quiet center sits behind the dashboard.
    for points, ink in (
        ((96, 92, 86, 82, 76, 72, 70, 74, 78, 86, 92, 96, 94, 90, 84, 76, 66, 62, 66, 72), 1),
        ((106, 102, 98, 100, 104, 112, 116, 116, 114, 110, 108, 110, 110, 106, 100, 92, 86, 84, 88, 96), 2),
        ((120, 116, 116, 122, 124, 126, 128, 128, 126, 124, 122, 120, 120, 118, 114, 110, 108, 108, 112, 118), 3),
    ):
        for step, top in enumerate(points):
            rect(step * 20, top, 20, HEIGHT - top, ink)
            # A two-pixel shadow transition with intentional checker clusters.
            for y in range(top, min(top + 4, HEIGHT)):
                for x in range(step * 20, (step + 1) * 20):
                    if (x + y) % 2 == 0:
                        dot(x, y, ink - 1)

    # Tiny stems and four-pixel flowers, never sprinkled over the copy.
    for x, y, ink in ((9, 107, 5), (31, 113, 6), (58, 110, 7), (354, 100, 5), (381, 104, 6), (392, 118, 7)):
        rect(x, y, 1, 5, 4)
        rect(x - 1, y - 2, 3, 3, ink)
        dot(x, y - 1, 7 if ink != 7 else 6)
        dot(x + 1, y + 3, 4)
    return pixels


def render():
    pixels = draw()
    rows = b''.join(b'\0' + pixels[y * WIDTH:(y + 1) * WIDTH] for y in range(HEIGHT))
    png = b'\x89PNG\r\n\x1a\n'
    png += chunk(b'IHDR', struct.pack('!IIBBBBB', WIDTH, HEIGHT, 8, 3, 0, 0, 0))
    png += chunk(b'PLTE', bytes.fromhex(''.join(PALETTE)))
    png += chunk(b'IDAT', zlib.compress(rows, 9))
    png += chunk(b'IEND', b'')
    OUT.write_bytes(png)
    print(f'{OUT.name}: {WIDTH}×{HEIGHT}, {len(PALETTE)} inks, {len(png):,} bytes')


if __name__ == '__main__':
    render()
