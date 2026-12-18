#!/usr/bin/env python3
"""Exact 192x128 grid recovery for Western Fire Dragon (crt004_western_fire_dragon_v1).

Recovers the 5 canonical 1x views (down, down_left, left, up_left, up) from the user's
Gemini 2000x1333 5-angle concept sheet on solid magenta #FF00FF, locks all opaque pixels
to the 15-color Volcanic Red Dragon palette (docs/01 section 4.4) with zero #000000 outlines
and clean eye separation (z = #f7e36e), and saves the 5 master .txt files in source/.
"""

from __future__ import annotations

import math
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

SRC_DIR = Path(__file__).resolve().parent

PAL = {
    "r": "#d4593f",
    "C": "#c34734",
    "R": "#af392d",
    "m": "#9d302a",
    "M": "#812525",
    "k": "#6c1e25",
    "D": "#561822",
    "G": "#e0b976",
    "g": "#b9884a",
    "b": "#916234",
    "w": "#83542e",
    "B": "#ece2ce",
    "I": "#b8a88f",
    "d": "#736356",
    "z": "#f7e36e",
}


def hex_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def redmean_dist(c1: tuple[int, int, int], c2: tuple[int, int, int]) -> float:
    rmean = (c1[0] + c2[0]) * 0.5
    dr = c1[0] - c2[0]
    dg = c1[1] - c2[1]
    db = c1[2] - c2[2]
    return math.sqrt((2 + rmean / 256.0) * dr * dr + 4 * dg * dg + (2 + (255 - rmean) / 256.0) * db * db)


def recover(raw_image: Path) -> None:
    pal_rgb = {k: hex_rgb(v) for k, v in PAL.items()}
    body_keys = [k for k in PAL if k != "z"]

    im = Image.open(raw_image).convert("RGB")
    arr = np.array(im)
    H, W, _ = arr.shape
    GW, GH = 192, 128
    cw, ch = W / GW, H / GH

    grid_rgb = np.zeros((GH, GW, 3), dtype=np.uint8)
    for gy in range(GH):
        y0 = int(round(gy * ch + ch * 0.25))
        y1 = int(round((gy + 1) * ch - ch * 0.25))
        for gx in range(GW):
            x0 = int(round(gx * cw + cw * 0.25))
            x1 = int(round((gx + 1) * cw - cw * 0.25))
            patch = arr[y0:y1, x0:x1]
            grid_rgb[gy, gx] = np.median(patch.reshape(-1, 3), axis=0).astype(np.uint8)

    r, g, b = grid_rgb[:, :, 0].astype(int), grid_rgb[:, :, 1].astype(int), grid_rgb[:, :, 2].astype(int)
    is_bg = (r > 180) & (b > 180) & (g < 100) & (np.abs(r - b) < 80)
    is_fringe = ((r > 130) & (b > 120) & (g < np.minimum(r, b) - 38)) | ((b > r + 15) & (b > g + 25))
    fg = ~(is_bg | is_fringe)

    labeled, _ = ndimage.label(fg)
    comps = []
    for i, sl in enumerate(ndimage.find_objects(labeled), 1):
        if sl is None:
            continue
        ys, xs = sl
        area = int((labeled[sl] == i).sum())
        if area > 100:
            comps.append((ys.start, xs.start, ys.stop, xs.stop, area, i))

    top = sorted([c for c in comps if c[0] < 64], key=lambda c: c[1])
    bot = sorted([c for c in comps if c[0] >= 64], key=lambda c: c[1])
    assert len(top) == 3 and len(bot) == 2, f"Expected 5 views, got {len(top)}+{len(bot)}"

    view_comps = {"down": top[0], "down_left": top[1], "left": top[2], "up_left": bot[0], "up": bot[1]}
    for view, (y0, x0, y1, x1, _, cid) in view_comps.items():
        vh, vw = y1 - y0, x1 - x0
        mask = labeled[y0:y1, x0:x1] == cid
        char_grid = [["." for _ in range(vw)] for _ in range(vh)]
        for y in range(vh):
            for x in range(vw):
                if not mask[y, x]:
                    continue
                rgb = tuple(int(v) for v in grid_rgb[y0 + y, x0 + x])
                if view in ("down", "down_left", "left") and y < int(vh * 0.40):
                    rr, gg, bb = rgb
                    if rr >= 215 and gg >= 185 and bb <= 120 and (gg - bb) >= 85:
                        char_grid[y][x] = "z"
                        continue
                char_grid[y][x] = min(body_keys, key=lambda k: redmean_dist(rgb, pal_rgb[k]))

        # Surgical master cleanups verified by 4x visual inspection
        if view == "down" and len(char_grid) == 52:
            char_grid = char_grid[:51]
        if view == "left":
            char_grid[11][8] = "z"

        lines = [f"{k} = {v}" for k, v in PAL.items()]
        lines.append("---")
        lines.extend("".join(row) for row in char_grid)
        out_txt = SRC_DIR / f"crt004_western_fire_dragon_master_{view}.txt"
        out_txt.write_text("\n".join(lines) + "\n", encoding="utf-8")
        print(f"Saved {out_txt.name} ({len(char_grid[0])}x{len(char_grid)})")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise SystemExit("Usage: recover_crt004_western_fire_dragon.py <gemini_5views.jpg>")
    recover(Path(sys.argv[1]))
