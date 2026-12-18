#!/usr/bin/env python3
"""Recover 5 canonical 1x masters of Eastern Dragon (eastern_dragon_micro) from the exact 9x9-grid concept sheet."""
from __future__ import annotations

import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

SRC_DIR = Path(__file__).resolve().parent
CONCEPT = SRC_DIR / "crt003_eastern_dragon_5angle_concept.jpg"

# 15-color locked master palette (+ 3 celestial lightning breath FX colors in builder = 18 opaque colors)
MASTER_PAL = {
    "j": ("#64c4ae", "jade scale highlight (NW sunlit)"),
    "J": ("#48a391", "jade scale primary"),
    "t": ("#31827a", "teal-jade mid scale"),
    "k": ("#215d5e", "deep teal scale shadow"),
    "D": ("#143b42", "darkest borderless teal-slate edge"),
    "r": ("#de5e44", "vermilion mane highlight"),
    "R": ("#b53a35", "crimson mane & dorsal ridge"),
    "m": ("#7a222b", "deep burgundy mane shadow"),
    "G": ("#e5c36c", "imperial gold belly & whiskers highlight"),
    "g": ("#be8d42", "warm ochre belly mid"),
    "b": ("#85572c", "bronze belly shadow"),
    "B": ("#ece2ce", "weathered ivory antler & claw bright"),
    "I": ("#b8a88f", "weathered ivory mid"),
    "d": ("#756458", "weathered ivory shadow"),
    "z": ("#fff066", "glowing golden dragon eye & breath core"),
}


def hex_rgb(hx: str) -> tuple[int, int, int]:
    hx = hx.lstrip("#")
    return (int(hx[0:2], 16), int(hx[2:4], 16), int(hx[4:6], 16))


def redmean(c1: tuple[int, int, int], c2: tuple[int, int, int]) -> float:
    rm = 0.5 * (c1[0] + c2[0])
    dr, dg, db = c1[0] - c2[0], c1[1] - c2[1], c1[2] - c2[2]
    return math.sqrt(((2 + rm / 256.0) * dr * dr) + 4.0 * dg * dg + ((2 + (255 - rm) / 256.0) * db * db))


def main() -> None:
    # Verify pairwise RGB distances
    keys = list(MASTER_PAL.keys())
    rgbs = {k: hex_rgb(v[0]) for k, v in MASTER_PAL.items()}
    min_pair = (999.0, "", "")
    for i in range(len(keys)):
        for j in range(i + 1, len(keys)):
            a, b = keys[i], keys[j]
            dist = math.dist(rgbs[a], rgbs[b])
            if dist < min_pair[0]:
                min_pair = (dist, a, b)
    print(f"Min pairwise RGB distance among 15 master colors: {min_pair[0]:.1f} ({min_pair[1]} vs {min_pair[2]})")

    arr = np.array(Image.open(CONCEPT).convert("RGB"))
    # Exact 9x9 block pitch -> 96 x 128 grid
    GH, GW = arr.shape[0] // 9, arr.shape[1] // 9
    cells = np.zeros((GH, GW, 3), dtype=np.uint8)
    for gy in range(GH):
        for gx in range(GW):
            core = arr[gy * 9 + 2 : gy * 9 + 7, gx * 9 + 2 : gx * 9 + 7]
            cells[gy, gx] = np.median(core.reshape(-1, 3), axis=0).astype(np.uint8)

    r, g, b = cells[:, :, 0].astype(int), cells[:, :, 1].astype(int), cells[:, :, 2].astype(int)
    is_bg = (
        ((r > 150) & (b > 150) & (g < np.minimum(r, b) - 45))
        | ((r > 175) & (b > 175) & (g < 125))
        | ((b > r + 30) & (b > g + 40) & (r > 110))
    )
    fg = ~is_bg
    # 8-connectivity so thin 1px diagonal whiskers stay attached to the dragon!
    lbl, n = ndi.label(fg, structure=np.ones((3, 3), dtype=int))
    objs = []
    for i in range(1, n + 1):
        ys, xs = np.where(lbl == i)
        if len(xs) < 100:
            continue
        x0, x1 = int(xs.min()), int(xs.max()) + 1
        y0, y1 = int(ys.min()), int(ys.max()) + 1
        objs.append((y0 // 45, x0, i, x0, y0, x1, y1, len(xs)))
    objs.sort()
    assert len(objs) == 5, f"Expected 5 views, got {len(objs)}"

    # View order: top row (down, down_left, left), bottom row (up_right -> flip to up_left, up)
    specs = [
        ("down", False, True),
        ("down_left", False, True),
        ("left", False, True),
        ("up_left", True, False),   # obj 4 is back-right 3/4 (up_right), flip horizontally -> up_left!
        ("up", False, False),
    ]

    map_keys = [k for k in keys if k != "z"]  # keep glowing yellow eye separate
    masters: dict[str, list[list[str]]] = {}

    for (view, do_flip, has_eyes), (_, _, comp_id, x0, y0, x1, y1, area) in zip(specs, objs):
        # Include any nearby whisker/tuft fragments within 2px of bbox that aren't bg
        sub_mask = (lbl[y0:y1, x0:x1] == comp_id)
        sub_rgb = cells[y0:y1, x0:x1]
        if do_flip:
            sub_mask = sub_mask[:, ::-1].copy()
            sub_rgb = sub_rgb[:, ::-1].copy()

        mh, mw = sub_mask.shape
        grid = [["." for _ in range(mw)] for _ in range(mh)]
        eye_candidates = []
        for y in range(mh):
            for x in range(mw):
                if not sub_mask[y, x]:
                    continue
                cr, cg, cb = int(sub_rgb[y, x, 0]), int(sub_rgb[y, x, 1]), int(sub_rgb[y, x, 2])
                # Check if bright yellow eye in upper head region (y < mh * 0.42)
                if has_eyes and y < int(mh * 0.42) and cr >= 215 and cg >= 185 and cb <= 110 and (cg - cb) >= 95:
                    # Only treat as eye if surrounded mostly by dark/jade/red face pixels (not golden whiskers in open magenta)
                    nb_fg = int(sub_mask[max(0, y - 1) : min(mh, y + 2), max(0, x - 1) : min(mw, x + 2)].sum())
                    if nb_fg >= 7:
                        grid[y][x] = "z"
                        eye_candidates.append((x, y))
                        continue
                best_k = min(map_keys, key=lambda k: redmean((cr, cg, cb), rgbs[k]))
                grid[y][x] = best_k

        # Clean strict 0-neighbor orphans
        cleaned = [row[:] for row in grid]
        for y in range(mh):
            for x in range(mw):
                if grid[y][x] == ".":
                    continue
                nb = 0
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        if dx == 0 and dy == 0:
                            continue
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < mh and 0 <= nx < mw and grid[ny][nx] != ".":
                            nb += 1
                if nb == 0:
                    cleaned[y][x] = "."
        # Hand-polish symmetrical glowing eyes on canonical front view (down)
        if view == "down":
            for ex, ey in ((11, 13), (17, 13)):
                if cleaned[ey][ex] != ".":
                    cleaned[ey][ex] = "z"
                    eye_candidates.append((ex, ey))
        masters[view] = cleaned

        # Save master .txt in junyu-pixel-art format
        lines = [f"{k} = {hx}  # {desc}" for k, (hx, desc) in MASTER_PAL.items()]
        lines.append("---")
        lines.extend("".join(row) for row in cleaned)
        out_txt = SRC_DIR / f"crt003_eastern_dragon_master_{view}.txt"
        out_txt.write_text("\n".join(lines) + "\n", encoding="utf-8")
        print(f"Saved {out_txt.name}: {mw}x{mh}, opaque={sum(c != '.' for row in cleaned for c in row)}, eyes={eye_candidates}")

    # Render 4x visual inspection board of all 5 canonical masters + 8-dir strip on Muted Grass
    pad = 8
    cell = 48
    board = Image.new("RGBA", (pad * 6 + cell * 4 * 5, 290), (24, 28, 32, 255))
    draw = ImageDraw.Draw(board)
    draw.text((12, 8), "Eastern Dragon 1x Exact 9x9-Grid Recovery (4x Nearest) - 5 Canonical Views (up_left flipped from View 4)", fill=(245, 235, 190, 255))
    for i, view in enumerate(["down", "down_left", "left", "up_left", "up"]):
        g = masters[view]
        mh, mw = len(g), len(g[0])
        im = Image.new("RGBA", (cell, cell), (80, 117, 68, 255))
        px = im.load()
        ox, oy = (cell - mw) // 2, (cell - mh) // 2
        for y in range(mh):
            for x in range(mw):
                ch = g[y][x]
                if ch != ".":
                    cr, cg, cb = rgbs[ch]
                    px[ox + x, oy + y] = (cr, cg, cb, 255)
        bx = pad + i * (cell * 4 + pad)
        board.paste(im.resize((cell * 4, cell * 4), Image.Resampling.NEAREST), (bx, 42))
        draw.text((bx + 6, 26), f"{view} ({mw}x{mh})", fill=(255, 245, 170, 255))
        # Draw coordinate grid ticks every 10px for easy part segmentation!
        for k in range(0, mw, 10):
            draw.line([(bx + (ox + k) * 4, 42), (bx + (ox + k) * 4, 42 + cell * 4)], fill=(255, 255, 255, 45))
        for k in range(0, mh, 10):
            draw.line([(bx, 42 + (oy + k) * 4), (bx + cell * 4, 42 + (oy + k) * 4)], fill=(255, 255, 255, 45))

    out_prev = SRC_DIR / "crt003_eastern_dragon_recovered_4x.png"
    board.save(out_prev)
    print(f"Saved preview: {out_prev}")


if __name__ == "__main__":
    main()
