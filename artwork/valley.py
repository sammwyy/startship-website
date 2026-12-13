"""Offline halftone panorama for the Startship masthead."""

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter1d

from orbit import OUT, band, clip, noise, rng


W, H = 2000, 900
y, x = np.indices((H, W), dtype=np.float32) * .8


def world():
    dx, dy = (x - 1178) / 192, (y - 298) / 192
    r = np.hypot(dx, dy)
    z = np.sqrt(clip(1 - r*r))
    u, v = .935*dx - .355*dy, .355*dx + .935*dy
    lat = .98*v - .19*z
    lon = np.arctan2(u, z + .19*v)
    lat += .026*noise(lon, lat*2, .41) + .008*noise(lon, lat*4, .14)
    clouds = .065*band(lat, 20) + .033*band(lat, 63) + .022*band(lat, 170)
    clouds += .03*noise(lon, lat*5, .06) + .08*noise(lon, lat*5, .35)
    sun = clip(-.79*dx - .62*dy - .14*z)
    brightness = (.86 + clouds)*sun**.65 + .025*z
    brightness += (.27 + .72*sun)*np.exp(-6*z)
    brightness += .065*(1-sun)*clip(dx + dy)
    brightness *= 1 - .75*clip((lat-.045)*48)*clip((.23-lat)*65)

    # The far half of the rings disappears behind the disk.
    d = np.hypot(u, v / .185)
    rings = np.interp(d, [0, 1.18, 1.21, 1.37, 1.39, 1.7, 1.72, 1.74, 1.91, 1.96, 2],
                      [0, 0, .08, .19, .5, .82, 0, .52, .19, .12, 0])
    rings *= 1 + .29*band(d, 138) + .16*band(d, 23)
    for radius, width, power in [(1.32, .004, .54), (1.8, .007, .4), (2.02, .006, .29), (2.2, .003, .35)]:
        rings += power*(abs(d-radius) < width)
    rings *= 1 - .93*clip((u-.7)*7)*clip((.97-abs(v/.185+.08))*8)
    halo = np.exp(-abs(r-1)*4)*(.05+.19*sun) + .055*np.exp(-r*.9)
    stars = (rng.random(x.shape) > .9983) * rng.random(x.shape)**2
    backdrop = np.where(r < 1, brightness, halo + stars)
    return clip(backdrop + np.where((r > 1) | (v > 0), rings, 0))


def mountains(image):
    # Draw successive ridges into the same depth buffer, then add valley mist.
    profiles = [
        [450, 502, 537, 558, 528, 473, 433, 493, 517, 453, 463, 461, 375],
        [506, 556, 617, 635, 597, 515, 524, 583, 525, 533, 485, 433, 409],
        [554, 611, 647, 659, 644, 599, 596, 615, 587, 529, 495, 519, 469],
        [591, 673, 687, 704, 686, 660, 630, 665, 625, 568, 544, 569, 495],
    ]
    for n, profile in enumerate(profiles):
        base = np.interp(x[0], [0, 120, 320, 540, 687, 828, 900, 1050, 1180, 1272, 1370, 1460, 1600], profile)
        size = 260
        row, col = np.indices((size, W))
        terrain = np.zeros_like(col, dtype=float)
        for scale in (148, 84, 48, 25, 12, 6, 3, 1.5):
            terrain += noise(col + n*4051, row + n*133, scale) * scale**.74
        strength = (.26 + .35*clip((x[0]-660)/190)) * (1 - n*.095)
        profile = base + terrain*strength + row*.39
        gradient = np.gradient(gaussian_filter1d(profile, 1, axis=1), axis=1)
        highlight = clip(-gradient * np.sign(x[0] - 1090) * .9 + .09)**1.4
        shade = (.24*highlight + [.17, .08, .022, .002][n]) * (1-n*.2)
        shade *= np.exp(-row*.018)
        image[y >= profile[-1]] = 0
        for line in range(size):
            height = np.round(profile[line]*1.25).astype(int)
            for offset in range(5):
                iy = height + offset
                mask = iy < H
                image[iy[mask], col[line, mask]] = shade[line, mask]
        # Air between the ridges catches light from below the horizon.
        if n < 3:
            image += (.24 - n*.064)*np.exp(-abs((base+42-y)/69)**1.5)
    return image


def observatory(draw):
    dark = (7, 14, 16)
    draw.polygon([(1644, 688), (1653, 676), (1666, 674), (1682, 671), (1705, 680),
                  (1715, 679), (1733, 670), (1749, 685), (1762, 718), (1644, 726)], dark)
    for left, top, scale in [(1341, 489, 1), (1380, 507, .7)]:
        def pt(a, b):
            return round((left+a*scale)*1.25), round((top+b*scale)*1.25)
        draw.polygon([pt(-9, 64), pt(-3, -6), pt(3, -6), pt(9, 64)], dark)
        draw.line([pt(0, -6), pt(-13, -23)], dark, 4)
        draw.line([pt(-28, -5), pt(-20, -32), pt(10, -37)], dark, 1)
        draw.line([pt(-20, -32), pt(-9, -18)], dark, 2)
        draw.ellipse([pt(-22, -34), pt(-18, -30)], dark)
        arc = [(d, 1-(d/25)**2*11) for d in np.arange(-25, 26)]
        dish = [pt(.8*a+.6*b-7, -.6*a+.8*b-9) for a, b in arc]
        draw.polygon(dish, dark)
        draw.line([dish[0], dish[-1]], (162, 187, 116), 1)
        draw.rectangle([pt(-14, 14), pt(14, 58)], dark)
        for i in range(-9, 12, 5):
            draw.rectangle([pt(i, 16), pt(i+2, 17)], (212, 247, 153))
    draw.line([(1612, 699), (1612, 579)], dark, 2)
    draw.line([(1591, 694), (1612, 611), (1631, 680)], dark)
    draw.ellipse((1610, 578, 1614, 582), (240, 255, 195))


def render():
    disk = world()
    light = np.exp(-((x-1130)/470)**2-((y-506)/142)**2)
    field = disk + light*(.56 - .42*disk)
    field = mountains(field)
    field *= clip((720-y)/57)*(.14+.86*clip((x-552)/405)) * clip(y/108)
    field = clip(field + .014*light)
    # Two inks in the shadows, warm chartreuse on the sunlit side.
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
    grain = (np.tile((bayer + .5) / 16, (H//4, W//4)) - .5) * .37
    grain += rng.normal(0, .044, x.shape)
    ink = clip(field + grain*clip(field*8))**.82
    colors = np.array([[7, 12, 15], [14, 28, 31], [36, 67, 59], [105, 148, 91],
                       [184, 237, 108], [227, 255, 173]])
    rgb = np.stack([np.interp(ink, [0, .1, .25, .49, .76, 1], channel) for channel in colors.T], axis=-1)
    image = Image.fromarray(rgb.astype('uint8'))
    draw = ImageDraw.Draw(image)
    observatory(draw)
    for px, py, length in [(860, 155, 5), (756, 349, 3), (979, 221, 2), (1360, 124, 4),
                           (1530, 337, 6), (616, 68, 3), (1435, 401, 2), (983, 380, 4)]:
        i, j = int(px*1.25), int(py*1.25)
        for d in range(-length, length+1):
            c = tuple((colors[-1]*(1-abs(d/(length+1))**1.2)).astype(int))
            draw.point((i+d, j), c)
            draw.point((i, j+d), c)
    image.save(OUT / 'valley.webp', quality=88, method=6)
    # The print around the dashboard uses the same landscape with reversed ink.
    palette = np.array([[225, 239, 195], [205, 230, 159], [145, 182, 129], [250, 253, 224]])
    paper = np.stack([np.interp(ink[:, 700:], [0, .26, .55, 1], c) for c in palette.T], axis=-1)
    Image.fromarray(paper.astype('uint8')).save(OUT / 'paper.webp', quality=80, method=6)


if __name__ == '__main__':
    render()
