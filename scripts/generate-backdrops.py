"""Draw the dithered landscapes behind the home page project cards.

Usage: python3 scripts/generate-backdrops.py   (needs numpy and pillow)

One image pixel is shown as a 2x2 CSS pixel block, matching the pixel dog.
"""
from pathlib import Path

import numpy as np
from PIL import Image

W, H = 288, 192
OUT = Path(__file__).resolve().parent.parent / "public" / "home"
Y, X = np.mgrid[0:H, 0:W]


def bayer(n):
    if n == 1:
        return np.zeros((1, 1))
    b = bayer(n // 2)
    return np.block([[4 * b, 4 * b + 2], [4 * b + 3, 4 * b + 1]])


THRESH = np.tile((bayer(8) + 0.5) / 64, (H // 8, W // 8))


def ramp(t, colors):
    """Dither a 0..1 field across a list of hex colors."""
    pal = np.array([[int(c[i : i + 2], 16) for i in (1, 3, 5)] for c in colors])
    v = np.clip(t, 0, 1) * (len(pal) - 1)
    idx = np.floor(v).astype(int)
    idx = np.clip(idx + (v - idx > THRESH), 0, len(pal) - 1)
    return pal[idx]


def ridge(rng, base, amp, rough=0.55, octaves=6):
    x = np.arange(W)
    y = np.full(W, float(base))
    for o in range(octaves):
        n = 2 ** (o + 1) + 1
        y += np.interp(x, np.linspace(0, W, n), rng.uniform(-1, 1, n)) * amp * rough**o
    return y


def paint(img, mask, colors, t):
    img[mask] = ramp(t, colors)[mask]


def clouds(img, rng, spots, colors):
    for cx, cy, w in spots:
        field = np.full((H, W), -1.0)
        for _ in range(16):
            dx = rng.normal(0, w * 0.4)
            r = max(4, w * 0.3 * (1 - abs(dx) / (w * 1.4)) * rng.uniform(0.6, 1.1))
            field = np.maximum(field, 1 - np.hypot(X - cx - dx, (Y - cy + r * 0.55) * 1.15) / r)
        mask = (field > 0) & (Y < cy)
        paint(img, mask, colors, 1 - (cy - Y) / (w * 0.6))


def pines(img, rng, ground, n, size, colors):
    for x0 in np.sort(rng.integers(-4, W + 4, n)):
        h = int(rng.uniform(*size))
        foot = ground[np.clip(x0, 0, W - 1)] + 3
        d = Y - (foot - h)
        tier = (d % 7) / 7
        half = d / h * h * 0.24 * (0.62 + 0.38 * tier)
        mask = (d >= 0) & (Y <= foot) & (np.abs(X - x0) <= half)
        paint(img, mask, colors, 0.55 + (X - x0) / (h * 0.4))


def lake():
    rng = np.random.default_rng(11)
    img = ramp(Y / 125, ["#2f6fc4", "#4c8fdc", "#86b9ec", "#cfe4f4"])
    clouds(img, rng, [(52, 86, 58), (214, 74, 74), (140, 104, 40)], ["#ffffff", "#f4f3ea", "#c9dcf0", "#9fc4ea"])
    for base, amp, cols in [(108, 16, ["#7da4cf", "#5f8bbd"]), (119, 12, ["#48759f", "#2f5a84"])]:
        r = ridge(rng, base, amp)
        paint(img, Y > r, cols, (Y - r) / 30)
    shore = 134
    wave = np.sin(X * 0.21 + Y * 1.9) * np.sin(Y * 0.8) * 0.16
    paint(img, Y >= shore, ["#8fbfe6", "#3f7fc0", "#265c9c", "#1b4478"], (Y - shore) / (H - shore) + wave)
    left = np.interp(np.arange(W), [0, 40, 78], [118, 126, 140]) + rng.uniform(-1, 1, W)
    paint(img, (Y > left) & (Y < 141) & (X < 78), ["#26463b", "#162c2a"], (Y - 118) / 22)
    pines(img, rng, np.where(np.arange(W) < 70, left, 400), 60, (18, 46), ["#13292a", "#28513f"])
    return img


def desert():
    rng = np.random.default_rng(4)
    img = ramp(Y / 130, ["#8f4a73", "#c9616b", "#ec8a68", "#f7b77c"])
    paint(img, np.hypot(X - 226, Y - 92) < 25, ["#fff0b8", "#fbd27c"], (Y - 67) / 50)
    for base, amp, cols in [
        (106, 10, ["#d8745f", "#c2605c"]),
        (124, 13, ["#a94e56", "#8f3f50"]),
        (146, 10, ["#7a3448", "#5c2840"]),
        (170, 8, ["#48203a", "#2f152c"]),
    ]:
        r = ridge(rng, base, amp)
        # Step the ridge so it reads as mesa rather than mountain
        r = np.round(r / 7) * 7 + (r - np.round(r / 7) * 7) * 0.25
        paint(img, Y > r, cols, (Y - r) / 28 + np.sin(Y * 0.9) * 0.12)
    return img


def forest():
    rng = np.random.default_rng(8)
    img = ramp(Y / 120, ["#86aa9c", "#a9c4b0", "#d3dec4", "#eeeed6"])
    for base, amp, n, size, cols in [
        (92, 20, 70, (8, 16), ["#9dbba6", "#89ab98"]),
        (118, 14, 80, (14, 28), ["#668f7c", "#527b6b"]),
        (146, 12, 70, (24, 44), ["#365f50", "#284c42"]),
        (178, 8, 44, (36, 74), ["#17332c", "#0f2521"]),
    ]:
        r = ridge(rng, base, amp)
        pines(img, rng, r, n, size, cols[::-1])
        mist = (Y - r) / 34
        paint(img, Y > r, [cols[1], cols[0], "#b9ccb6"] if base < 150 else cols, mist)
    return img


OUT.mkdir(parents=True, exist_ok=True)
for name, draw in {"lake": lake, "desert": desert, "forest": forest}.items():
    im = Image.fromarray(draw().astype("uint8")).quantize(48, dither=Image.Dither.NONE)
    im.save(OUT / f"{name}.png", optimize=True)
