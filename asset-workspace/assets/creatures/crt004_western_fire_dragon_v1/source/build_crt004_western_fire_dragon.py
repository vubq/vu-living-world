#!/usr/bin/env python3
"""Borderless Western Fire Dragon (80x80 cell, native 57-61x50-57) — Full 8-Dir x 5-Action x 12-Frame Animator (480 Frames).

Built from 5 exact 192x128-grid recovered 1x masters locked to the 15-color Volcanic Red Dragon palette
(+ 3 Volcanic Fire Breath FX colors = 18 opaque colors total, zero #000000 outlines):
- Aligned 1:1 to VuLivingWorld's 1px = 30cm world scale (~15-18m majestic winged adult Western Fire Dragon)
- 9-part Ball-and-Socket 2px overlapping joint masks + NumPy 3x3 sub-pixel majority-vote warping
- Parabolic bat-wing beats (sy >= 0.76, never negative), verified FORWARD diagonal 4-leg stride
  (dx = +horiz_amp * cos(p)), Threat Roar Flare with glowing fangs & embers, and jagged 8-dir Volcanic Fire Breath!
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

WORKSPACE = Path(__file__).resolve().parents[4]
PIXELFORGE_ROOT = next(
    p / "skills" / "pixelforge"
    for p in Path(__file__).resolve().parents
    if (p / "skills" / "pixelforge").is_dir()
)
sys.path.insert(0, str(PIXELFORGE_ROOT))

from engine import SpriteDocument, hex_to_rgba
from engine.exporters import (
    export_aseprite,
    export_gif,
    export_godot_spriteframes,
    export_per_layer_sheets,
    export_spritesheet,
)
from engine.qa import audit_animation, audit_image

OUT_DIR = WORKSPACE / "assets" / "creatures" / "crt004_western_fire_dragon_v1"
SRC_DIR = OUT_DIR / "source"
PREV_DIR = OUT_DIR / "previews"
GIF_DIR = OUT_DIR / "gifs"
LAYER_DIR = OUT_DIR / "layers"
VAR_DIR = OUT_DIR / "variants"

W, H = 80, 80
NF = 12
SHADOW_RGBA = (18, 16, 10, 74)

DIRS8 = ["down", "down_left", "left", "up_left", "up", "up_right", "right", "down_right"]

CANONICAL_FOR_DIR = {
    "down": ("down", False),
    "down_left": ("down_left", False),
    "left": ("left", False),
    "up_left": ("up_left", False),
    "up": ("up", False),
    "up_right": ("up_left", True),
    "right": ("left", True),
    "down_right": ("down_left", True),
}

# Aligned inside 80x80 so ALL 8 directions share a consistent ground baseline around y = 66!
# Margin safety: >= 4px all around during idle/walk and >= 2px during peak fly/roar/fire_breath.
VIEW_CONFIG = {
    "down": {
        "file": "crt004_western_fire_dragon_master_down.txt",
        "ox": 10, "oy": 15,
        "wing_far_pivot": (21.5, 24.0),
        "wing_near_pivot": (37.5, 24.0),
        "far_wing_sign": -1.0,
        "tail_pivot": (42.0, 40.5),
        "head_anchor": (29.5, 22.0),
        "eye_pts": [(26, 13), (33, 13)],
        "roar_sparks": [(20, 7), (39, 7), (15, 14), (44, 14)],
        "shadow_cx": 29.5, "shadow_cy": 50.0, "shadow_rx": 22.0, "shadow_ry": 5.5,
        "mouth": (29.5, 23.0),
        "fire_dir": (0.0, 1.0),
        "fire_behind": False,
        "leg_hips": {"leg_fl": (37, 50), "leg_fr": (37, 50), "leg_bl": (35, 47), "leg_br": (35, 47)},
    },
    "down_left": {
        "file": "crt004_western_fire_dragon_master_down_left.txt",
        "ox": 13, "oy": 14,
        "wing_far_pivot": (9.5, 21.0),
        "wing_near_pivot": (25.5, 24.0),
        "far_wing_sign": -1.0,
        "tail_pivot": (40.5, 36.5),
        "head_anchor": (19.0, 21.0),
        "eye_pts": [(13, 13)],
        "roar_sparks": [(8, 8), (22, 6), (4, 15), (27, 13)],
        "shadow_cx": 24.0, "shadow_cy": 50.0, "shadow_rx": 23.0, "shadow_ry": 5.8,
        "mouth": (7.5, 19.5),
        "fire_dir": (-0.82, 0.57),
        "fire_behind": False,
        "leg_hips": {"leg_fl": (38, 51), "leg_fr": (38, 49), "leg_bl": (36, 48), "leg_br": (39, 46)},
    },
    "left": {
        "file": "crt004_western_fire_dragon_master_left.txt",
        "ox": 16, "oy": 16,
        "wing_far_pivot": (27.5, 22.5),
        "wing_near_pivot": (27.5, 23.0),
        "far_wing_sign": 1.0,  # Both wings sweep back toward +X in profile view!
        "tail_pivot": (43.5, 36.5),
        "head_anchor": (17.0, 18.0),
        "eye_pts": [(8, 11)],
        "roar_sparks": [(4, 7), (18, 4), (1, 13), (23, 10)],
        "shadow_cx": 27.0, "shadow_cy": 48.5, "shadow_rx": 25.0, "shadow_ry": 5.5,
        "mouth": (1.5, 17.0),
        "fire_dir": (-1.0, 0.10),
        "fire_behind": False,
        "leg_hips": {"leg_fl": (35, 49), "leg_fr": (38, 46), "leg_bl": (35, 49), "leg_br": (38, 46)},
    },
    "up_left": {
        "file": "crt004_western_fire_dragon_master_up_left.txt",
        "ox": 12, "oy": 13,
        "wing_far_pivot": (28.5, 22.0),
        "wing_near_pivot": (20.0, 25.0),
        "far_wing_sign": -1.0,
        "tail_pivot": (37.5, 42.5),
        "head_anchor": (21.0, 18.5),
        "eye_pts": [],
        "roar_sparks": [(14, 5), (27, 4), (10, 11), (32, 10)],
        "shadow_cx": 26.0, "shadow_cy": 50.5, "shadow_rx": 23.0, "shadow_ry": 5.8,
        "mouth": (9.5, 14.5),
        "fire_dir": (-0.78, -0.62),
        "fire_behind": True,
        "leg_hips": {"leg_fl": (40, 47), "leg_fr": (38, 46), "leg_bl": (38, 52), "leg_br": (44, 49)},
    },
    "up": {
        "file": "crt004_western_fire_dragon_master_up.txt",
        "ox": 10, "oy": 13,
        "wing_far_pivot": (20.5, 24.5),
        "wing_near_pivot": (38.5, 24.5),
        "far_wing_sign": -1.0,
        "tail_pivot": (30.5, 44.0),
        "head_anchor": (29.5, 18.0),
        "eye_pts": [],
        "roar_sparks": [(20, 4), (39, 4), (16, 10), (43, 10)],
        "shadow_cx": 29.5, "shadow_cy": 51.5, "shadow_rx": 22.0, "shadow_ry": 5.5,
        "mouth": (29.5, 3.5),
        "fire_dir": (0.0, -1.0),
        "fire_behind": True,
        "leg_hips": {"leg_fl": (41, 51), "leg_fr": (41, 51), "leg_bl": (41, 51), "leg_br": (41, 51)},
    },
}

# 3 Volcanic Fire Breath FX colors (+ 15 master colors = 18 opaque colors total, all L_inf > 8)
EXTRA_FIRE_COLORS = {
    "y": ("#f3b13d", "mid golden-amber flame"),
    "o": ("#ef6b27", "bright orange dragon fire"),
    "e": ("#d63a19", "outer ember red flame edge"),
}

SUB_OFFS = [
    (-0.33, -0.33), (0.0, -0.33), (0.33, -0.33),
    (-0.33,  0.00), (0.0,  0.00), (0.33,  0.00),
    (-0.33,  0.33), (0.0,  0.33), (0.33,  0.33),
]
GRID_Y, GRID_X = np.mgrid[0:H, 0:W].astype(np.float32)

PART_NAMES = (
    "wing_far", "wing_near", "tail", "head", "body",
    "leg_fl", "leg_fr", "leg_bl", "leg_br",
)


def load_master_txt(path: Path) -> tuple[dict[str, str], list[list[str]]]:
    text = path.read_text(encoding="utf-8")
    head, body = text.split("---\n", 1)
    pal = {}
    for line in head.splitlines():
        line = line.strip()
        if not line or "=" not in line:
            continue
        k, rest = line.split("=", 1)
        pal[k.strip()] = rest.strip().split()[0]
    grid = [list(r.rstrip("\r\n")) for r in body.splitlines() if r.strip()]
    return pal, grid


def classify_part(view: str, mx: int, my: int, ch: str) -> str:
    if ch == ".":
        return "empty"
    if view == "down":
        if (my <= 21 and mx <= 20) or (22 <= my <= 26 and mx <= 21) or (27 <= my <= 33 and mx <= 17):
            return "wing_far"
        if (my <= 21 and mx >= 39) or (22 <= my <= 26 and mx >= 38) or (27 <= my <= 31 and mx >= 42) or (32 <= my <= 33 and mx >= 55):
            return "wing_near"
        if my <= 24 and 21 <= mx <= 38:
            return "head"
        if 32 <= my <= 43 and 42 <= mx <= 54:
            return "tail"
        if (34 <= my <= 43 and mx <= 19) or (44 <= my <= 47 and mx <= 18):
            return "leg_bl"
        if 36 <= my <= 50 and 19 <= mx <= 28:
            return "leg_fl"
        if 36 <= my <= 50 and 31 <= mx <= 40:
            return "leg_fr"
        if (34 <= my <= 43 and 41 <= mx <= 43) or (44 <= my <= 47 and 41 <= mx <= 45):
            return "leg_br"
        return "body"
    if view == "down_left":
        if (my <= 12 and mx <= 7) or (13 <= my <= 20 and mx <= 6) or (21 <= my <= 28 and mx <= 10):
            return "wing_far"
        if (my <= 20 and mx >= 26) or (21 <= my <= 27 and mx >= 25):
            return "wing_near"
        if my <= 22 and 7 <= mx <= 25:
            return "head"
        if 30 <= my <= 41 and mx >= 41:
            return "tail"
        if 38 <= my <= 49 and mx <= 14:
            return "leg_fr"
        if 37 <= my <= 51 and 15 <= mx <= 26:
            return "leg_fl"
        if 40 <= my <= 45 and 26 <= mx <= 31:
            return "leg_br"
        if 36 <= my <= 48 and 32 <= mx <= 42:
            return "leg_bl"
        return "body"
    if view == "left":
        if (my == 3 and 26 <= mx <= 29) or (my == 4 and mx >= 27) or (5 <= my <= 22 and mx >= 29) or (22 <= my <= 26 and mx >= 28):
            return "wing_near"
        if 5 <= my <= 21 and 22 <= mx <= 28:
            return "wing_far"
        if my <= 19 and mx <= 23:
            return "head"
        if 32 <= my <= 43 and mx >= 44:
            return "tail"
        if (38 <= my <= 44 and 7 <= mx <= 15) or (my == 45 and 6 <= mx <= 13) or (my == 46 and 6 <= mx <= 11):
            return "leg_fr"
        if (35 <= my <= 44 and 16 <= mx <= 25) or (my == 45 and 14 <= mx <= 23) or (46 <= my <= 49 and 11 <= mx <= 22):
            return "leg_fl"
        if (38 <= my <= 44 and 26 <= mx <= 34) or (45 <= my <= 46 and 26 <= mx <= 32):
            return "leg_br"
        if (35 <= my <= 44 and 35 <= mx <= 45) or (45 <= my <= 49 and 33 <= mx <= 43):
            return "leg_bl"
        return "body"
    if view == "up_left":
        if (15 <= my <= 19 and mx <= 9) or (20 <= my <= 26 and mx <= 18) or (27 <= my <= 39 and mx <= 17) or (40 <= my <= 46 and mx <= 8):
            return "wing_near"
        if (my <= 20 and mx >= 29) or (21 <= my <= 29 and mx >= 28):
            return "wing_far"
        if my <= 19 and 9 <= mx <= 28:
            return "head"
        if 39 <= my <= 49 and mx >= 38:
            return "tail"
        if 38 <= my <= 46 and 9 <= mx <= 20:
            return "leg_fr"
        if 40 <= my <= 43 and 21 <= mx <= 24:
            return "leg_fl"
        if 38 <= my <= 52 and 24 <= mx <= 36:
            return "leg_bl"
        if 46 <= my <= 49 and 35 <= mx <= 41:
            return "leg_br"
        return "body"
    if view == "up":
        if (my <= 21 and mx <= 20) or (22 <= my <= 39 and mx <= 18):
            return "wing_far"
        if (my <= 21 and mx >= 39) or (22 <= my <= 39 and mx >= 41):
            return "wing_near"
        if my <= 18 and 21 <= mx <= 38:
            return "head"
        if (44 <= my <= 51 and 27 <= mx <= 34) or my >= 52:
            return "tail"
        if 41 <= my <= 51 and 17 <= mx <= 27:
            return "leg_bl"
        if 41 <= my <= 51 and 34 <= mx <= 44:
            return "leg_br"
        return "body"
    return "body"


def dilate_mask_into(part_mask: np.ndarray, target_mask: np.ndarray, radius: int = 2) -> np.ndarray:
    """Ball-and-socket 2px overlap: extend part roots into body and body under limbs to prevent any joint crack."""
    mh, mw = part_mask.shape
    out = part_mask.copy()
    for dy in range(-radius, radius + 1):
        for dx in range(-radius, radius + 1):
            if dx * dx + dy * dy > radius * radius + 1:
                continue
            shifted = np.zeros_like(part_mask)
            y0_s, y1_s = max(0, -dy), mh - max(0, dy)
            x0_s, x1_s = max(0, -dx), mw - max(0, dx)
            y0_d, y1_d = max(0, dy), mh - max(0, -dy)
            x0_d, x1_d = max(0, dx), mw - max(0, -dx)
            shifted[y0_d:y1_d, x0_d:x1_d] = part_mask[y0_s:y1_s, x0_s:x1_s]
            out |= (shifted & target_mask)
    return out


class PreparedMaster:
    def __init__(self, view: str, grid: list[list[str]], char_to_id: dict[str, int]):
        self.view = view
        self.mh = len(grid)
        self.mw = len(grid[0])
        self.idx = np.zeros((self.mh, self.mw), dtype=np.int16)
        self.raw_masks = {p: np.zeros((self.mh, self.mw), dtype=bool) for p in PART_NAMES}
        for y in range(self.mh):
            for x in range(self.mw):
                ch = grid[y][x]
                if ch != ".":
                    self.idx[y, x] = char_to_id[ch]
                    part = classify_part(view, x, y, ch)
                    self.raw_masks[part][y, x] = True

        opaque = self.idx > 0
        body_m = self.raw_masks["body"]
        self.masks = {}
        # Body extends 2px under all limbs/wings/head/tail
        self.masks["body"] = dilate_mask_into(body_m, opaque, radius=2)
        # Every limb/wing/head/tail extends 2px into body (and far wing extends under near wing in profile view!)
        for p in PART_NAMES:
            if p == "body":
                continue
            anchor_target = (body_m | self.raw_masks["wing_near"]) if (p == "wing_far" and view == "left") else body_m
            rad = 3 if (p == "wing_far" and view == "left") else 2
            self.masks[p] = dilate_mask_into(self.raw_masks[p], anchor_target, radius=rad)

        cfg = VIEW_CONFIG[view]
        for wkey, pkey in (("wing_far", "wing_far_pivot"), ("wing_near", "wing_near_pivot")):
            ys, xs = np.where(self.masks[wkey])
            px, py = cfg[pkey]
            max_d = float(max(6.0, np.max(np.hypot(xs - px, ys - py)))) if len(xs) else 16.0
            setattr(self, f"{wkey}_max_d", max_d)

        ys_t, xs_t = np.where(self.masks["tail"])
        px_t, py_t = cfg["tail_pivot"]
        self.tail_max_d = float(max(4.0, np.max(np.hypot(xs_t - px_t, ys_t - py_t)))) if len(xs_t) else 10.0


def render_parts_preview(prep_masters: dict[str, PreparedMaster]) -> Image.Image:
    """Mandatory visual inspection map of 9-part segmentation + pivot markers (4x Nearest)."""
    part_colors = {
        "wing_far":  (255, 145, 70, 255),
        "wing_near": (255, 225, 65, 255),
        "head":      (255, 95, 110, 255),
        "body":      (80, 210, 175, 255),
        "tail":      (190, 130, 255, 255),
        "leg_fl":    (95, 165, 255, 255),
        "leg_fr":    (145, 115, 255, 255),
        "leg_bl":    (80, 230, 255, 255),
        "leg_br":    (255, 120, 210, 255),
    }
    cell = 68
    pad = 8
    board = Image.new("RGBA", (pad * 6 + cell * 4 * 5, 345), (20, 22, 26, 255))
    draw = ImageDraw.Draw(board)
    draw.text(
        (12, 8),
        "Western Fire Dragon (crt004) 9-Part Segmentation Map (4x) - White Dots = Wing/Tail/Head Pivots, Cyan = Mouth",
        fill=(245, 238, 200, 255),
    )
    for i, view in enumerate(["down", "down_left", "left", "up_left", "up"]):
        pm = prep_masters[view]
        cfg = VIEW_CONFIG[view]
        im = Image.new("RGBA", (cell, cell), (36, 40, 48, 255))
        px = im.load()
        ox, oy = (cell - pm.mw) // 2, (cell - pm.mh) // 2
        for pname, col in part_colors.items():
            ys, xs = np.where(pm.raw_masks[pname])
            for y, x in zip(ys, xs):
                px[ox + int(x), oy + int(y)] = col
        for k in ("wing_far_pivot", "wing_near_pivot", "tail_pivot", "head_anchor"):
            pt = cfg[k]
            ix, iy = ox + int(round(pt[0])), oy + int(round(pt[1]))
            if 0 <= ix < cell and 0 <= iy < cell:
                px[ix, iy] = (255, 255, 255, 255)
        mx, my = cfg["mouth"]
        ix, iy = ox + int(round(mx)), oy + int(round(my))
        if 0 <= ix < cell and 0 <= iy < cell:
            px[ix, iy] = (0, 255, 255, 255)
        bx = pad + i * (cell * 4 + pad)
        board.paste(im.resize((cell * 4, cell * 4), Image.Resampling.NEAREST), (bx, 38))
        draw.text((bx + 6, 22), f"{view} ({pm.mw}x{pm.mh})", fill=(255, 245, 175, 255))
    lx = 12
    for pname, col in part_colors.items():
        draw.rectangle([lx, 318, lx + 14, 332], fill=col)
        draw.text((lx + 18, 319), pname, fill=(230, 230, 230, 255))
        lx += 100
    return board


def supersampled_vote(
    src_idx: np.ndarray,
    src_mask: np.ndarray,
    map_fn,
    n_colors: int,
    min_votes: int = 4,
    priority_ids: set[int] | None = None,
) -> np.ndarray:
    """3x3 sub-pixel majority-vote warping with structural edge preservation & binary alpha."""
    mh, mw = src_idx.shape
    votes = np.zeros((n_colors, H, W), dtype=np.uint8)
    opaque_hits = np.zeros((H, W), dtype=np.uint8)

    for ox_s, oy_s in SUB_OFFS:
        mx_f, my_f = map_fn(GRID_X + ox_s, GRID_Y + oy_s)
        mx = np.rint(mx_f).astype(np.int32)
        my = np.rint(my_f).astype(np.int32)
        valid = (mx >= 0) & (mx < mw) & (my >= 0) & (my < mh)
        mx_c = np.clip(mx, 0, mw - 1)
        my_c = np.clip(my, 0, mh - 1)
        hit = valid & src_mask[my_c, mx_c]
        cid = np.where(hit, src_idx[my_c, mx_c], 0)
        opaque_hits += hit.astype(np.uint8)
        for c in range(1, n_colors):
            votes[c] += (cid == c).astype(np.uint8)

    weighted = votes.astype(np.int16)
    if priority_ids:
        for pid in priority_ids:
            weighted[pid] += (votes[pid] >= 2).astype(np.int16)

    best_c = np.argmax(weighted[1:], axis=0) + 1
    out = np.where(opaque_hits >= min_votes, best_c, 0).astype(np.int16)
    out[:2, :] = 0
    out[-2:, :] = 0
    out[:, :2] = 0
    out[:, -2:] = 0
    return out


def strip_tiny_specks_np(arr: np.ndarray, min_size: int = 4) -> np.ndarray:
    """Remove any tiny 1-3px detached warp specks while preserving all real anatomy."""
    occ = arr > 0
    if not np.any(occ):
        return arr
    visited = np.zeros_like(occ)
    out = arr.copy()
    ys, xs = np.where(occ)
    for sy, sx in zip(ys, xs):
        if visited[sy, sx]:
            continue
        comp = [(int(sy), int(sx))]
        visited[sy, sx] = True
        idx = 0
        while idx < len(comp):
            cy, cx = comp[idx]
            idx += 1
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    if dx == 0 and dy == 0:
                        continue
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < H and 0 <= nx < W and occ[ny, nx] and not visited[ny, nx]:
                        visited[ny, nx] = True
                        comp.append((ny, nx))
        if len(comp) < min_size:
            for cy, cx in comp:
                out[cy, cx] = 0
    return out


def clean_orphans_np(arr: np.ndarray) -> np.ndarray:
    occ = (arr > 0).astype(np.uint8)
    nb = np.zeros_like(occ)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx == 0 and dy == 0:
                continue
            nb[max(0, dy):H - max(0, -dy), max(0, dx):W - max(0, -dx)] += occ[
                max(0, -dy):H - max(0, dy), max(0, -dx):W - max(0, dx)
            ]
    out = arr.copy()
    out[(arr > 0) & (nb == 0)] = 0
    return out


def heal_enclosed_cracks_np(comp: np.ndarray, body_layer: np.ndarray) -> None:
    """Close any 1px enclosed pinhole (4-neighbor) or deep notch crack (3-neighbor with solid opposing pair)."""
    for _ in range(2):
        occ = comp > 0
        up = np.zeros_like(occ); up[1:, :] = occ[:-1, :]
        dn = np.zeros_like(occ); dn[:-1, :] = occ[1:, :]
        lt = np.zeros_like(occ); lt[:, 1:] = occ[:, :-1]
        rt = np.zeros_like(occ); rt[:, :-1] = occ[:, 1:]
        cracks = (~occ) & ((up & dn & lt & rt) | (up & dn & (lt | rt) & (np.roll(occ, 1, axis=0) & np.roll(occ, -1, axis=0))))
        # Only seal 4-neighbor enclosed pinholes on pass 1 & 2 (safe: never balloons outer silhouette!)
        pinholes = (~occ) & up & dn & lt & rt
        ys, xs = np.where(pinholes)
        for y, x in zip(ys, xs):
            if 2 <= x < W - 2 and 2 <= y < H - 2:
                val = comp[y - 1, x]
                body_layer[y, x] = val
                comp[y, x] = val


def leg_cycle(p: float, horiz_amp: float, lift_amp: float) -> tuple[float, float]:
    """Verified FORWARD quadruped leg stride (docs/04 section 2.4).
    Canonical views face LEFT (-X):
    - Swing phase (sin(p) > 0, p in 0..pi): foot lifts and swings forward from +amp -> -amp.
    - Stance phase (sin(p) <= 0, p in pi..2pi): foot grips ground (dy=0) and pushes back -amp -> +amp!
    """
    sw = math.sin(p)
    dx = horiz_amp * math.cos(p)
    dy = -lift_amp * (sw ** 0.85) if sw > 0 else 0.0
    return (dx, dy)


def paint_dragon_fire(
    fx: np.ndarray,
    mx0: float,
    my0: float,
    vx: float,
    vy: float,
    fi: int,
    cids: dict[str, int],
) -> None:
    """12-frame jagged 8-directional Volcanic Dragon Fire Breath (never clipped, never lollipop-tipped)."""
    vlen = math.hypot(vx, vy) or 1.0
    ux, uy = vx / vlen, vy / vlen
    px_n, py_n = -uy, ux
    order = {0: 0, cids["e"]: 1, cids["o"]: 2, cids["y"]: 3, cids["z"]: 4}

    def put(x: float, y: float, ch: str) -> None:
        ix, iy = int(round(x)), int(round(y))
        if 2 <= ix < W - 2 and 2 <= iy < H - 2:
            cid = cids[ch]
            if order[cid] >= order[int(fx[iy, ix])]:
                fx[iy, ix] = cid

    # F0-F1: Hot ember buildup inside mouth
    if fi in (0, 1):
        rad_s = 1 if fi == 0 else 2
        for s in range(0, rad_s + 1):
            for p in (-1, 0, 1):
                if abs(p) + s <= rad_s:
                    ch = "z" if (s == 0 and p == 0) else ("y" if p == 0 else "o")
                    put(mx0 + ux * s + px_n * p, my0 + uy * s + py_n * p, ch)
        return

    # F2: Initial jet erupting
    if fi == 2:
        for s in range(0, 8):
            rad = 0.95 + math.sin((s / 7.0) * math.pi) * 1.45
            for p in range(-2, 3):
                if abs(p) <= rad:
                    heat = (1.0 - abs(p) / max(0.8, rad) * 0.72) * (1.0 - s / 10.0)
                    ch = "z" if heat > 0.56 else ("y" if heat > 0.34 else ("o" if heat > 0.16 else "e"))
                    put(mx0 + ux * s + px_n * p, my0 + uy * s + py_n * p, ch)
        return

    # F10-F11: Lingering embers drifting forward & dissipating
    if fi in (10, 11):
        drift = 2.8 if fi == 10 else 5.5
        sparks = (
            [(3.5 + drift, -1.0, "y", "o"), (8.0 + drift, 1.1, "o", "e"), (5.5 + drift, 0.2, "o", "e")]
            if fi == 10
            else [(5.5 + drift, 0.5, "o", "e"), (9.0 + drift, -0.8, "o", "e")]
        )
        for dist, lat, c1, c2 in sparks:
            bx, by = mx0 + ux * dist + px_n * lat, my0 + uy * dist + py_n * lat
            if 3 <= bx < W - 3 and 3 <= by < H - 3:
                put(bx, by, c1)
                put(bx + ux, by + uy, c2)
                put(bx + px_n * 0.8, by + py_n * 0.8, c2)
        return

    # F3-F9: Full roaring jagged volcanic flame cone (auto-bounded to stay >= 3px inside 80x80 frame!)
    len_mult = {3: 0.76, 4: 0.94, 5: 1.05, 6: 1.10, 7: 1.04, 8: 0.90, 9: 0.70}[fi]
    target_len = 17.5 * len_mult

    # Compute exact max distance to safe border [3, W-4] x [3, H-4]
    max_len = target_len
    if ux < -1e-4:
        max_len = min(max_len, (mx0 - 3.5) / (-ux))
    elif ux > 1e-4:
        max_len = min(max_len, ((W - 4.5) - mx0) / ux)
    if uy < -1e-4:
        max_len = min(max_len, (my0 - 3.5) / (-uy))
    elif uy > 1e-4:
        max_len = min(max_len, ((H - 4.5) - my0) / uy)
    max_len = max(6.5, max_len)

    wave_phase = fi * 0.95
    steps = int(max_len * 2)
    for si in range(steps + 1):
        s = si * 0.5
        t = s / max_len
        # Swell to t=0.58 then taper sharply into jagged fire tongue
        if t < 0.58:
            base_rad = 1.15 + (t / 0.58) * 3.15
        else:
            u = min(1.0, (t - 0.58) / 0.42)
            base_rad = max(0.35, 4.30 * (max(0.0, 1.0 - u) ** 1.18))
        sway = math.sin(s * 0.55 - wave_phase) * (0.45 + 1.15 * t)
        jag = math.sin(s * 1.45 + fi * 1.9) * 0.65 * (0.35 + t)
        rad = max(0.4, base_rad + jag)

        p_lim = int(math.ceil(rad)) + 1
        for p in range(-p_lim, p_lim + 1):
            dist_c = abs(p - sway * 0.45)
            if dist_c <= rad:
                # Jagged outer licks near tip
                if t > 0.72 and ((int(s * 2) + p + fi) % 3 == 0) and dist_c > rad * 0.62:
                    continue
                heat = (1.0 - (dist_c / max(0.7, rad)) * 0.78) * (1.0 - t * 0.52)
                if heat > 0.56:
                    ch = "z"
                elif heat > 0.35:
                    ch = "y"
                elif heat > 0.17:
                    ch = "o"
                else:
                    ch = "e"
                put(mx0 + ux * s + px_n * (p + sway * 0.35), my0 + uy * s + py_n * (p + sway * 0.35), ch)

    # Detached fiery tongues/embers licking past the main cone
    for ei, (lat_s, d_off) in enumerate(((-1.9, 0.74), (2.1, 0.82), (0.2, 0.94))):
        es = max_len * d_off + ((fi + ei) % 3) * 0.6
        if es < max_len + 1.2:
            ex = mx0 + ux * es + px_n * (lat_s + math.sin(fi * 1.3 + ei) * 0.7)
            ey = my0 + uy * es + py_n * (lat_s + math.sin(fi * 1.3 + ei) * 0.7)
            if 3 <= ex < W - 3 and 3 <= ey < H - 3:
                put(ex, ey, "y" if ei == 2 else "o")
                put(ex + ux * 0.9, ey + uy * 0.9, "e")


def paint_roar_embers(
    fx: np.ndarray,
    spark_pts: list[tuple[int, int]],
    ox: int,
    oy: int,
    hdx_i: int,
    hdy_i: int,
    fi: int,
    cids: dict[str, int],
) -> None:
    """Crackling volcanic fire embers around head/shoulders during peak Roar Flare (F3-F9)."""
    if not (3 <= fi <= 9):
        return
    for idx, (sx, sy) in enumerate(spark_pts):
        if (fi + idx) % 2 != 0:
            continue
        rise = -((fi - 3) * 0.45) - (idx % 2) * 0.6
        drift = math.sin(fi * 1.2 + idx * 1.7) * 1.1
        cx = int(round(ox + hdx_i + sx + drift))
        cy = int(round(oy + hdy_i + sy + rise))
        if 3 <= cx < W - 3 and 3 <= cy < H - 3:
            fx[cy, cx] = cids["z" if fi in (5, 6, 7) else "y"]
            fx[cy + 1, cx] = cids["o"]
            if 3 <= cx + 1 < W - 3:
                fx[cy, cx + 1] = cids["e"]


def build_animated_frame(
    prep_masters: dict[str, PreparedMaster],
    action: str,
    fi: int,
    direction: str,
    cids: dict[str, int],
    n_colors: int,
    priority_ids: set[int],
) -> tuple[dict[str, np.ndarray], set[tuple[int, int]]]:
    view, flip = CANONICAL_FOR_DIR[direction]
    pm = prep_masters[view]
    cfg = VIEW_CONFIG[view]
    ox, oy = cfg["ox"], cfg["oy"]
    ph = (fi / NF) * 2.0 * math.pi
    is_front_or_back = view in ("down", "up")

    # Motion parameters
    body_dy = 0.0
    head_dx = 0.0
    head_dy = 0.0
    wing_rot_deg = 0.0
    wing_sy = 1.0
    wing_arch = 0.0
    tail_dx = 0.0
    tail_dy = 0.0
    shadow_scale = 1.0
    blink = False
    jaw_open = False
    eye_glow_ch = "z"
    fire_active = False
    roar_embers = False
    paw_off = {k: (0.0, 0.0) for k in ("leg_fl", "leg_fr", "leg_bl", "leg_br")}

    if action == "idle":
        br = math.sin(ph)
        body_dy = -0.75 * max(0.0, br)
        head_dy = body_dy - 0.35 * max(0.0, math.sin(ph - 0.4))
        wing_rot_deg = -2.2 * br
        wing_sy = 1.0 + 0.025 * br
        wing_arch = -0.8 * br
        tail_dx = 1.4 * math.sin(ph - 0.5)
        tail_dy = -1.2 * math.cos(ph - 0.5)
        blink = (fi == 10)
        shadow_scale = 1.0 - 0.02 * max(0.0, br)

    elif action == "walk":
        # Heavy rhythmic 4-leg forward march
        body_dy = -1.0 * abs(math.sin(ph))
        head_dx = -0.45 * math.cos(ph) if not is_front_or_back else 0.0
        head_dy = body_dy - 0.45 * math.sin(ph * 2.0 - 0.4)
        wing_rot_deg = -3.8 * math.sin(ph * 2.0)
        wing_sy = 0.98 + 0.03 * math.cos(ph * 2.0)
        wing_arch = -1.2 * math.sin(ph * 2.0)
        tail_dx = 2.2 * math.sin(ph - 0.7)
        tail_dy = -1.5 * math.cos(ph - 0.7)
        shadow_scale = 0.99 - 0.03 * abs(math.sin(ph))

        if is_front_or_back:
            # Subtle vertical marching stomp in front/back views (preserve solid paws)
            s1 = max(0.0, math.sin(ph))
            s2 = max(0.0, math.sin(ph + math.pi))
            paw_off["leg_fl"] = (0.0, -1.6 * s1)
            paw_off["leg_br"] = (0.0, -1.2 * s1)
            paw_off["leg_fr"] = (0.0, -1.6 * s2)
            paw_off["leg_bl"] = (0.0, -1.2 * s2)
        else:
            # Diagonal quadruped gait: FL+BR in phase, FR+BL opposite phase — strictly FORWARD (+cos)
            h_amp = 2.0 if view == "left" else 1.8
            l_amp = 1.8 if view == "left" else 1.6
            paw_off["leg_fl"] = leg_cycle(ph, h_amp, l_amp)
            paw_off["leg_br"] = leg_cycle(ph + 0.35, h_amp * 0.85, l_amp * 0.85)
            paw_off["leg_fr"] = leg_cycle(ph + math.pi, h_amp, l_amp)
            paw_off["leg_bl"] = leg_cycle(ph + math.pi + 0.35, h_amp * 0.85, l_amp * 0.85)

    elif action == "fly":
        # Majestic soaring wingbeats! Keep wing_sy >= 0.84 so wings stay plump with zero pixel loss!
        flap = math.sin(ph)  # +1 = upstroke peak, -1 = downstroke peak
        lift = -4.0 - 1.5 * math.cos(ph)
        body_dy = lift
        head_dx = (-0.7 if not is_front_or_back else 0.0)
        head_dy = lift - 0.5 * math.sin(ph - 0.4)
        # Upstroke: wings rise & stretch (rot -10 deg, sy 1.04, arch -2.4)
        # Downstroke: wings sweep firmly down & curve (rot +15.5 deg, sy 0.84, arch +3.5)
        wing_rot_deg = -10.0 * max(0.0, flap) + 15.5 * max(0.0, -flap)
        wing_sy = 1.04 if flap >= 0 else (1.0 - 0.16 * (-flap))
        wing_arch = -2.4 * max(0.0, flap) + 3.5 * max(0.0, -flap)
        tail_dx = (1.6 if view == "left" else (2.2 if not is_front_or_back else 1.8)) * math.sin(ph - 0.9)
        tail_dy = -1.8 * math.cos(ph - 0.9) + 0.9
        shadow_scale = 0.72 + 0.08 * math.cos(ph)

        # Tuck all 4 legs gracefully backward/upward in flight (rigid paws preserved!)
        tuck_x = 1.5 if not is_front_or_back else 0.0
        tuck_sway = 0.5 * math.sin(ph - 0.6)
        for lk in ("leg_fl", "leg_fr", "leg_bl", "leg_br"):
            paw_off[lk] = (tuck_x + tuck_sway * 0.4, -1.4 + tuck_sway)

    elif action == "roar_flare":
        # Threatening wing-spread & fiery roar!
        roar_env = {0: 0.15, 1: 0.45, 2: 0.80, 3: 1.0, 4: 1.0, 5: 1.0, 6: 0.98, 7: 0.92, 8: 0.78, 9: 0.55, 10: 0.30, 11: 0.10}[fi]
        shake = math.sin(fi * 2.6) * 0.55 * roar_env
        body_dy = -1.5 * roar_env
        head_dx = (0.7 * roar_env if not is_front_or_back else 0.0) + shake * 0.35
        head_dy = -2.2 * roar_env + shake * 0.45
        wing_rot_deg = -12.0 * roar_env + shake * 1.8
        wing_sy = 1.0 + 0.05 * roar_env
        wing_arch = -2.8 * roar_env
        tail_dx = (1.5 if view == "left" else 2.6) * math.sin(ph * 1.5) * roar_env
        tail_dy = -2.2 * roar_env
        jaw_open = (2 <= fi <= 9)
        roar_embers = (3 <= fi <= 9)
        shadow_scale = 1.05 + 0.04 * roar_env

    elif action == "fire_breath":
        # Coiled inhale (F0-F1) -> Explosive volcanic fire breath (F2-F9) -> Recover (F10-F11)
        if fi in (0, 1):
            body_dy = -0.5 * (fi + 1)
            head_dx = 1.0 * (fi + 1) if not is_front_or_back else 0.0
            head_dy = -1.0 * (fi + 1)
            wing_rot_deg = -5.5 * (fi + 1)
            wing_sy = 1.03
            wing_arch = -1.4 * (fi + 1)
            tail_dx = 0.6 if view == "left" else 1.4
            jaw_open = (fi == 1)
        elif 2 <= fi <= 9:
            recoil = math.sin(fi * 2.1) * 0.40
            body_dy = -0.8 + recoil * 0.3
            head_dx = (-1.4 if not is_front_or_back else 0.0) + recoil * 0.35
            head_dy = -0.4 + recoil * 0.35
            wing_rot_deg = -8.0 + recoil * 2.2
            wing_sy = 1.04
            wing_arch = -1.8
            tail_dx = (0.8 if view == "left" else 2.2) * math.sin(ph - 0.5)
            tail_dy = -1.5 * math.cos(ph - 0.5)
            jaw_open = True
        else:
            t_rec = 0.55 if fi == 10 else 0.20
            body_dy = -0.4 * t_rec
            head_dx = (-0.7 * t_rec) if not is_front_or_back else 0.0
            wing_rot_deg = -3.5 * t_rec
            tail_dx = 0.5 * t_rec
            jaw_open = False
        fire_active = True
        shadow_scale = 1.02

    layer_names = ["wing_far", "tail", "legs_back", "body", "legs_front", "head", "wing_near", "fx_fire"]
    layers = {ln: np.zeros((H, W), dtype=np.int16) for ln in layer_names}

    def make_wing_layer(part_name: str, pivot_key: str, side_sign: float) -> np.ndarray:
        if not np.any(pm.masks[part_name]):
            return np.zeros((H, W), dtype=np.int16)
        px_w, py_w = cfg[pivot_key]
        dst_px = ox + px_w
        dst_py = oy + py_w + body_dy
        max_d = getattr(pm, f"{part_name}_max_d")
        arch_scale = 0.65 if (part_name == "wing_far" and view == "left") else 1.0
        rot_scale = 0.78 if (part_name == "wing_far" and view == "left") else 1.0
        ang = math.radians(wing_rot_deg * side_sign * rot_scale)
        ca, sa = math.cos(ang), math.sin(ang)
        inv_sy = 1.0 / max(0.74, wing_sy)

        def wing_map(gx: np.ndarray, gy: np.ndarray):
            rx = gx - dst_px
            ry = gy - dst_py
            # Undo parabolic wingtip arch proportionally to distance from shoulder
            t = np.minimum(1.0, np.hypot(rx, ry) / max_d)
            ry_unarch = ry - (wing_arch * arch_scale) * (t * t)
            # Undo vertical scale & shoulder rotation
            ry_unsc = ry_unarch * inv_sy
            src_rx = rx * ca + ry_unsc * sa
            src_ry = -rx * sa + ry_unsc * ca
            return (px_w + src_rx, py_w + src_ry)

        return strip_tiny_specks_np(
            supersampled_vote(pm.idx, pm.masks[part_name], wing_map, n_colors, min_votes=3, priority_ids=priority_ids),
            min_size=5,
        )

    def make_leg_layer(part_name: str, hip_y: float, foot_y: float, pdx: float, pdy: float) -> np.ndarray:
        """Rigid-paw leg kinematics: bottom 4px (paw + ivory claws) translate rigidly 1:1 with ZERO vertical squashing!
        Only the upper thigh/shin smoothly shears from hip to ankle with min_votes=3 so zero pixels are ever lost."""
        if not np.any(pm.masks[part_name]):
            return np.zeros((H, W), dtype=np.int16)
        paw_h = min(4.0, max(2.0, (foot_y - hip_y) * 0.42))
        ankle_y = foot_y - paw_h
        upper_span = max(2.5, ankle_y - hip_y)

        paw_dy = pdy + (body_dy if action == "fly" else 0.0)
        dst_hip_y = oy + hip_y + body_dy
        dst_ankle_y = oy + ankle_y + paw_dy
        dst_upper_span = max(2.0, dst_ankle_y - dst_hip_y)

        def leg_map(gx: np.ndarray, gy: np.ndarray):
            in_paw = gy >= dst_ankle_y
            # Upper shin smoothly interpolates 0..1 from hip to ankle
            t = np.clip((gy - dst_hip_y) / dst_upper_span, 0.0, 1.0)
            my_upper = hip_y + ((gy - dst_hip_y) / dst_upper_span) * upper_span
            mx_upper = gx - ox - pdx * (t ** 1.1)
            # Rigid 1:1 paw block preserves EVERY white claw pixel and dark sole pixel!
            my_paw = ankle_y + (gy - dst_ankle_y)
            mx_paw = gx - ox - pdx
            return (np.where(in_paw, mx_paw, mx_upper), np.where(in_paw, my_paw, my_upper))

        return strip_tiny_specks_np(
            supersampled_vote(pm.idx, pm.masks[part_name], leg_map, n_colors, min_votes=3, priority_ids=priority_ids),
            min_size=4,
        )

    # 1. Far Wing
    layers["wing_far"] = make_wing_layer("wing_far", "wing_far_pivot", cfg["far_wing_sign"])

    # 2. Tail
    px_t, py_t = cfg["tail_pivot"]
    dst_tx, dst_ty = ox + px_t, oy + py_t + body_dy

    def tail_map(gx: np.ndarray, gy: np.ndarray):
        dist = np.hypot(gx - dst_tx, gy - dst_ty)
        t = np.minimum(1.0, dist / pm.tail_max_d)
        w = t * t
        return (gx - ox - tail_dx * w, gy - oy - body_dy - tail_dy * w)

    layers["tail"] = strip_tiny_specks_np(
        supersampled_vote(pm.idx, pm.masks["tail"], tail_map, n_colors, min_votes=3, priority_ids=priority_ids),
        min_size=4,
    )

    # 3. Back/Far Legs
    hips = cfg["leg_hips"]
    if view == "down":
        l_bl = make_leg_layer("leg_bl", hips["leg_bl"][0], hips["leg_bl"][1], paw_off["leg_bl"][0], paw_off["leg_bl"][1])
        l_br = make_leg_layer("leg_br", hips["leg_br"][0], hips["leg_br"][1], paw_off["leg_br"][0], paw_off["leg_br"][1])
        layers["legs_back"] = np.where(l_bl > 0, l_bl, l_br)
    elif view == "up":
        layers["legs_back"] = np.zeros((H, W), dtype=np.int16)
    else:
        l_fr = make_leg_layer("leg_fr", hips["leg_fr"][0], hips["leg_fr"][1], paw_off["leg_fr"][0], paw_off["leg_fr"][1])
        l_br = make_leg_layer("leg_br", hips["leg_br"][0], hips["leg_br"][1], paw_off["leg_br"][0], paw_off["leg_br"][1])
        layers["legs_back"] = np.where(l_fr > 0, l_fr, l_br)

    # 4. Body (crisp integer Y translation for zero blur!)
    bdy_i = int(round(body_dy))
    for my in range(pm.mh):
        cy = oy + my + bdy_i
        if not (2 <= cy < H - 2):
            continue
        for mx in range(pm.mw):
            if pm.masks["body"][my, mx]:
                cx = ox + mx
                if 2 <= cx < W - 2:
                    layers["body"][cy, cx] = pm.idx[my, mx]

    # 5. Front/Near Legs
    if view == "down":
        l_fl = make_leg_layer("leg_fl", hips["leg_fl"][0], hips["leg_fl"][1], paw_off["leg_fl"][0], paw_off["leg_fl"][1])
        l_fr = make_leg_layer("leg_fr", hips["leg_fr"][0], hips["leg_fr"][1], paw_off["leg_fr"][0], paw_off["leg_fr"][1])
        layers["legs_front"] = np.where(l_fl > 0, l_fl, l_fr)
    elif view == "up":
        l_bl = make_leg_layer("leg_bl", hips["leg_bl"][0], hips["leg_bl"][1], paw_off["leg_bl"][0], paw_off["leg_bl"][1])
        l_br = make_leg_layer("leg_br", hips["leg_br"][0], hips["leg_br"][1], paw_off["leg_br"][0], paw_off["leg_br"][1])
        layers["legs_front"] = np.where(l_bl > 0, l_bl, l_br)
    else:
        l_fl = make_leg_layer("leg_fl", hips["leg_fl"][0], hips["leg_fl"][1], paw_off["leg_fl"][0], paw_off["leg_fl"][1])
        l_bl = make_leg_layer("leg_bl", hips["leg_bl"][0], hips["leg_bl"][1], paw_off["leg_bl"][0], paw_off["leg_bl"][1])
        layers["legs_front"] = np.where(l_fl > 0, l_fl, l_bl)

    # 6. Head, Curved Horns, Eyes & Anatomical Zero-Hole Open Jaw
    hdx_i = int(round(head_dx))
    hdy_i = int(round(head_dy))
    eye_set = set(cfg["eye_pts"])
    for my in range(pm.mh):
        for mx in range(pm.mw):
            if not pm.masks["head"][my, mx]:
                continue
            cid = int(pm.idx[my, mx])
            if (mx, my) in eye_set:
                cid = cids["k"] if blink else cids[eye_glow_ch]
            extra_y = 0
            if jaw_open:
                # Drop ONLY the actual lower chin/jaw pixels (+2px) so upper snout & cheeks stay 100% intact!
                if view == "down" and 26 <= mx <= 33 and 20 <= my <= 23:
                    extra_y = 2
                elif view == "down_left" and 6 <= mx <= 13 and 18 <= my <= 21:
                    extra_y = 2
                elif view == "left" and 0 <= mx <= 10 and 16 <= my <= 19:
                    extra_y = 2
            cx, cy = ox + mx + hdx_i, oy + my + hdy_i + extra_y
            if 2 <= cx < W - 2 and 2 <= cy < H - 2:
                layers["head"][cy, cx] = cid

    if jaw_open:
        jx, jy = ox + hdx_i, oy + hdy_i
        is_fire = (action == "fire_breath")
        roar_peak = (action == "roar_flare" and 4 <= fi <= 7)
        mouth_rows: list[tuple[int, int, str]] = []

        if view == "down":
            # Airtight anatomical open dragon maw (x=25..34, y=19..23):
            # Dark-rimmed cheek hinges (x=25,34), crisp upper ivory fangs (x=27,32), glowing throat, solid dropped chin!
            if is_fire:
                rows_spec = [
                    (19, 25, "DrDkDDkDrD"),
                    (20, 25, "DDBoyyoBDD"),
                    (21, 25, "DDoyzzyoDD"),
                    (22, 26, "DeoyyoeD"),
                    (23, 27, "DRmmmmRD"),
                ]
            else:
                core = "oyyo" if roar_peak else "mRRm"
                mid = "mRRm" if roar_peak else "kmmk"
                rows_spec = [
                    (19, 25, "DrDkDDkDrD"),
                    (20, 25, "DDBkDDkBDD"),
                    (21, 25, f"DDk{core}kDD"),
                    (22, 26, f"Dk{mid}kD"),
                    (23, 27, "DRmmmmRD"),
                ]
            for ry, rx0, pattern in rows_spec:
                for off, ch in enumerate(pattern):
                    mouth_rows.append((rx0 + off, ry, ch))

        elif view == "down_left":
            # Airtight 3/4 open jaw (x=6..15, y=18..21): cheek hinge sealed at x=13..15 (ZERO green hole!),
            # crisp upper fangs (x=8,11) & lower fang (x=9), rich crimson roar throat or white-hot fire throat!
            if is_fire:
                rows_spec = [
                    (18, 6,  "DoByzByoDk"),
                    (19, 7,  "DoyzzyoDkD"),
                    (20, 7,  "DeoyyoDkDD"),
                    (21, 8,  "DRmmRRDD"),
                ]
            else:
                t1 = "oR" if roar_peak else "mR"
                t2 = "yo" if roar_peak else "Rm"
                rows_spec = [
                    (18, 6,  "DDBDkBDkDk"),
                    (19, 7,  f"Dk{t1}{t2}mkDm"),
                    (20, 7,  "DkBkmkDkDD"),
                    (21, 8,  "DRmmRRDD"),
                ]
            for ry, rx0, pattern in rows_spec:
                for off, ch in enumerate(pattern):
                    mouth_rows.append((rx0 + off, ry, ch))

        elif view == "left":
            # Airtight profile open jaw (x=0..12, y=16..20): rear jaw hinge sealed at x=9..12 (ZERO green hole!),
            # 2 sharp upper fangs (x=2,5) + lower canine (x=3), crimson/ember roaring throat or blazing fire throat!
            if is_fire:
                rows_spec = [
                    (16, 1, "DoByzByoDkD"),
                    (17, 1, "DyzzyoeDkRD"),
                    (18, 2, "DoyoeDkDRD"),
                    (19, 3, "DRmmCCRD"),
                ]
            else:
                t1 = "oy" if roar_peak else "Rm"
                t2 = "oR" if roar_peak else "mR"
                rows_spec = [
                    (16, 1, "DDBDkBDkDkD"),
                    (17, 1, f"Dk{t1}{t2}mkDkRD"),
                    (18, 2, "DkBkmkDkDRD"),
                    (19, 3, "DRmmCCRD"),
                ]
            for ry, rx0, pattern in rows_spec:
                for off, ch in enumerate(pattern):
                    mouth_rows.append((rx0 + off, ry, ch))

        for mx, my, ch in mouth_rows:
            cx, cy = jx + mx, jy + my
            if 2 <= cx < W - 2 and 2 <= cy < H - 2:
                layers["head"][cy, cx] = cids[ch]

    # 7. Near Wing (in up_left, near wing extends to -X so side_sign = -1.0; in all other views +1.0!)
    near_sign = -1.0 if view == "up_left" else 1.0
    layers["wing_near"] = make_wing_layer("wing_near", "wing_near_pivot", near_sign)

    # 7b. Heal any 1px enclosed crack between body & limbs/wings
    comp = np.zeros((H, W), dtype=np.int16)
    for ln in ("wing_far", "tail", "legs_back", "body", "legs_front", "head", "wing_near"):
        arr = layers[ln]
        comp = np.where(arr > 0, arr, comp)
    heal_enclosed_cracks_np(comp, layers["body"])

    # 8. Volcanic Fire Breath & Roar Embers
    if fire_active:
        m_x, m_y = cfg["mouth"]
        fvx, fvy = cfg["fire_dir"]
        paint_dragon_fire(layers["fx_fire"], ox + hdx_i + m_x, oy + hdy_i + m_y, fvx, fvy, fi, cids)
        if cfg["fire_behind"]:
            layers["fx_fire"][comp > 0] = 0
        layers["fx_fire"] = clean_orphans_np(layers["fx_fire"])
    elif roar_embers:
        paint_roar_embers(layers["fx_fire"], cfg["roar_sparks"], ox, oy, hdx_i, hdy_i, fi, cids)
        layers["fx_fire"] = clean_orphans_np(layers["fx_fire"])

    if flip:
        for lname in layer_names:
            layers[lname] = layers[lname][:, ::-1].copy()

    # Translucent SE ground shadow (+3px SE offset)
    base_sh_cx = ox + cfg["shadow_cx"]
    sh_cx = (W - 1 - base_sh_cx if flip else base_sh_cx) + 3.0
    sh_cy = oy + cfg["shadow_cy"]
    sh_rx = cfg["shadow_rx"] * shadow_scale
    sh_ry = cfg["shadow_ry"] * shadow_scale
    sh_pts: set[tuple[int, int]] = set()
    for py in range(max(0, int(sh_cy - sh_ry - 2)), min(H, int(sh_cy + sh_ry + 2))):
        for px in range(max(0, int(sh_cx - sh_rx - 2)), min(W, int(sh_cx + sh_rx + 2))):
            if ((px - sh_cx) / sh_rx) ** 2 + ((py - sh_cy) / sh_ry) ** 2 <= 1.0:
                sh_pts.add((px, py))

    return layers, sh_pts


def add_shadow_under(img: Image.Image, sh_pts: set[tuple[int, int]]) -> Image.Image:
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = out.load()
    for x, y in sh_pts:
        px[x, y] = SHADOW_RGBA
    out.alpha_composite(img)
    return out


def make_biome_patch(w: int, h: int, kind: str = "grass") -> Image.Image:
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = im.load()
    if kind == "grass":
        cols = [hex_to_rgba("#507544"), hex_to_rgba("#4c7041"), hex_to_rgba("#557a47")]
        tuft = hex_to_rgba("#385732")
    elif kind == "night":
        cols = [hex_to_rgba("#4a5b8e"), hex_to_rgba("#435383"), hex_to_rgba("#506296")]
        tuft = hex_to_rgba("#32415f")
    else:
        cols = [hex_to_rgba("#ada353"), hex_to_rgba("#a79d4e"), hex_to_rgba("#b4ab58")]
        tuft = hex_to_rgba("#8c8240")
    for y in range(h):
        for x in range(w):
            v = ((x * 37 + y * 17) ^ (x * 13)) % 8
            px[x, y] = cols[0] if v < 4 else (cols[1] if v < 6 else cols[2])
            if (x * 19 + y * 29) % 41 == 0:
                px[x, y] = tuft
    return im


def build_showcase_8dir_board(
    frames_sh: dict[tuple[str, str, int], Image.Image],
    variants_preview: dict[str, Image.Image],
) -> Image.Image:
    bg = (18, 21, 26, 255)
    card = (30, 34, 42, 255)
    board = Image.new("RGBA", (1340, 880), bg)
    draw = ImageDraw.Draw(board)
    draw.text(
        (16, 10),
        "VuLivingWorld - Western Fire Dragon (crt004, Exact 192x128 Recovery, 80x80 Cell, 480 Frames = 8-Dir x 5-Act x 12F)",
        fill=(242, 238, 224, 255),
    )

    dir_labels = ["S (down)", "SW (down_left)", "W (left)", "NW (up_left)", "N (up)", "NE (up_right)", "E (right)", "SE (down_right)"]

    draw.text((16, 34), "1. IDLE TURNAROUND - ALL 8 DIRECTIONS (2x Nearest on Muted Grass):", fill=(245, 228, 150, 255))
    draw.rectangle([16, 52, 1324, 228], fill=card)
    board.alpha_composite(make_biome_patch(648, 84, "grass").resize((1296, 168), Image.Resampling.NEAREST), (22, 56))
    for i, d in enumerate(DIRS8):
        up2 = frames_sh[("idle", d, 0)].resize((W * 2, H * 2), Image.Resampling.NEAREST)
        bx = 24 + i * 162
        board.alpha_composite(up2, (bx, 68))
        draw.text((bx + 20, 58), dir_labels[i], fill=(255, 248, 200, 255))

    draw.text((16, 236), "2. WINGED SOARING FLY - ALL 8 DIRECTIONS (Peak Downstroke F10/12, 2x on Savanna):", fill=(245, 228, 150, 255))
    draw.rectangle([16, 254, 1324, 430], fill=card)
    board.alpha_composite(make_biome_patch(648, 84, "savanna").resize((1296, 168), Image.Resampling.NEAREST), (22, 258))
    for i, d in enumerate(DIRS8):
        up2 = frames_sh[("fly", d, 9)].resize((W * 2, H * 2), Image.Resampling.NEAREST)
        bx = 24 + i * 162
        board.alpha_composite(up2, (bx, 270))
        draw.text((bx + 20, 260), f"{d} (F10)", fill=(255, 248, 200, 255))

    draw.text((16, 438), "3. VOLCANIC FIRE BREATH - ALL 8 DIRECTIONS (Peak F7/12, 2x on Snow Night):", fill=(245, 228, 150, 255))
    draw.rectangle([16, 456, 1324, 632], fill=card)
    board.alpha_composite(make_biome_patch(648, 84, "night").resize((1296, 168), Image.Resampling.NEAREST), (22, 460))
    for i, d in enumerate(DIRS8):
        up2 = frames_sh[("fire_breath", d, 6)].resize((W * 2, H * 2), Image.Resampling.NEAREST)
        bx = 24 + i * 162
        board.alpha_composite(up2, (bx, 472))
        draw.text((bx + 20, 462), dir_labels[i], fill=(255, 248, 200, 255))

    draw.text((16, 640), "4. 1:1 WORLD SCALE FAMILY (4x6 Human -> Dragonkin -> Eastern Dragon -> Western Fire Dragon) + 3 VARIANTS:", fill=(245, 228, 150, 255))
    draw.rectangle([16, 658, 1324, 868], fill=card)
    fam = make_biome_patch(256, 76, "savanna")
    human_p = WORKSPACE / "assets/characters/chr001_human_male_v1/chr001_human_male_with_shadow_sheet.png"
    dk_p = WORKSPACE / "assets/characters/chr002_dragonkin_v1/chr002_dragonkin_with_shadow_sheet.png"
    east_p = WORKSPACE / "assets/creatures/crt003_eastern_dragon_v1/crt003_eastern_dragon_with_shadow_sheet.png"
    if human_p.exists():
        fam.alpha_composite(Image.open(human_p).crop((0, 0, 8, 8)), (8, 62))
    if dk_p.exists():
        fam.alpha_composite(Image.open(dk_p).crop((0, 0, 16, 16)), (22, 56))
    if east_p.exists():
        fam.alpha_composite(Image.open(east_p).crop((0, 0, 64, 64)), (42, 16))
    fam.alpha_composite(frames_sh[("idle", "down", 0)], (104, 2))
    fam.alpha_composite(frames_sh[("idle", "left", 0)], (172, 2))
    board.alpha_composite(fam.resize((768, 204), Image.Resampling.NEAREST), (22, 661))

    for i, (vname, vim) in enumerate(variants_preview.items()):
        up2 = vim.resize((W * 2, H * 2), Image.Resampling.NEAREST)
        bx = 804 + i * 170
        board.alpha_composite(up2, (bx, 692))
        draw.text((bx + 16, 670), vname.upper(), fill=(255, 240, 160, 255))

    return board


def build_movement_review_board(frames_sh: dict[tuple[str, str, int], Image.Image]) -> Image.Image:
    bg = (20, 22, 26, 255)
    card = (32, 35, 42, 255)
    board = Image.new("RGBA", (1480, 740), bg)
    draw = ImageDraw.Draw(board)
    draw.text(
        (16, 10),
        "VuLivingWorld - Western Fire Dragon (crt004) 12-FRAME CYCLES (Forward WALK, Winged FLY, ROAR & FIRE BREATH)",
        fill=(238, 236, 224, 255),
    )

    rows_spec = [
        ("WALK - left (W) 12-Frame Forward Quadruped Stride:", "walk", "left", "savanna"),
        ("FLY - left (W) 12-Frame Parabolic Wingbeats (sy >= 0.76):", "fly", "left", "grass"),
        ("ROAR_FLARE - down_left (SW) 12-Frame Threat Roar:", "roar_flare", "down_left", "savanna"),
        ("FIRE_BREATH - left (W) 12-Frame Volcanic Flame Cone:", "fire_breath", "left", "night"),
    ]
    for r_idx, (title, act, d, biome) in enumerate(rows_spec):
        y0 = 32 + r_idx * 175
        draw.text((16, y0), title, fill=(245, 228, 150, 255))
        draw.rectangle([16, y0 + 16, 1464, y0 + 168], fill=card)
        board.alpha_composite(make_biome_patch(720, 74, biome).resize((1440, 148), Image.Resampling.NEAREST), (20, y0 + 19))
        for fi in range(NF):
            up = frames_sh[(act, d, fi)].resize((int(W * 1.5), int(H * 1.5)), Image.Resampling.NEAREST)
            bx = 22 + fi * 120
            board.alpha_composite(up, (bx, y0 + 42))
            draw.text((bx + 48, y0 + 22), f"F{fi + 1}", fill=(255, 240, 140, 255))
    return board


def build_action_diag_2x(frames_sh: dict[tuple[str, str, int], Image.Image], act: str, biome: str) -> Image.Image:
    """2x diagnostic strip for key directions (down, down_left, left, up_left, up) across frames F1, F4, F7, F10."""
    views = ["down", "down_left", "left", "up_left", "up"]
    picks = [0, 3, 6, 9]
    cw, ch = W * 2, H * 2
    board = Image.new("RGBA", (20 + len(views) * (cw + 8), 34 + len(picks) * (ch + 16)), (18, 21, 26, 255))
    draw = ImageDraw.Draw(board)
    draw.text((12, 8), f"Diagnostic 2x - {act.upper()} (Rows: F1, F4, F7, F10 | Cols: down, down_left, left, up_left, up)", fill=(245, 232, 160, 255))
    for r_i, fi in enumerate(picks):
        for c_i, d in enumerate(views):
            bx = 12 + c_i * (cw + 8)
            by = 30 + r_i * (ch + 16)
            board.alpha_composite(make_biome_patch(W, H, biome).resize((cw, ch), Image.Resampling.NEAREST), (bx, by))
            board.alpha_composite(frames_sh[(act, d, fi)].resize((cw, ch), Image.Resampling.NEAREST), (bx, by))
            draw.text((bx + 4, by + 2), f"{d} F{fi + 1}", fill=(255, 248, 200, 255))
    return board


def main() -> None:
    for sub in (GIF_DIR, LAYER_DIR, VAR_DIR, PREV_DIR):
        if sub.exists():
            for f in sub.glob("*"):
                if f.is_file():
                    f.unlink()
        sub.mkdir(parents=True, exist_ok=True)

    pal_master: dict[str, str] = {}
    raw_masters: dict[str, list[list[str]]] = {}
    for vname, cfg in VIEW_CONFIG.items():
        p, g = load_master_txt(SRC_DIR / cfg["file"])
        if not pal_master:
            pal_master = p
        raw_masters[vname] = g

    full_pal = dict(pal_master)
    for k, (hx, _) in EXTRA_FIRE_COLORS.items():
        full_pal[k] = hx

    id_to_char = ["."] + list(full_pal.keys())
    char_to_id = {ch: i for i, ch in enumerate(id_to_char)}
    n_colors = len(id_to_char)
    rgba_lut = np.zeros((n_colors, 4), dtype=np.uint8)
    for i in range(1, n_colors):
        rgba_lut[i] = hex_to_rgba(full_pal[id_to_char[i]])

    priority_ids = {char_to_id[k] for k in ("M", "k", "D", "B", "I", "d", "w") if k in char_to_id}
    prep_masters = {vname: PreparedMaster(vname, g, char_to_id) for vname, g in raw_masters.items()}

    # Mandatory parts segmentation preview (4x)
    render_parts_preview(prep_masters).save(PREV_DIR / "parts_preview_4x.png")

    actions = [
        ("idle",        [85, 85, 85, 85, 85, 85, 85, 85, 85, 85, 75, 85]),
        ("walk",        [72] * NF),
        ("fly",         [60] * NF),
        ("roar_flare",  [72] * NF),
        ("fire_breath", [75, 70, 65, 65, 65, 70, 70, 70, 70, 70, 75, 80]),
    ]
    rig_layers = ["wing_far", "tail", "legs_back", "body", "legs_front", "head", "wing_near", "fx_fire"]

    doc_clean = SpriteDocument(W, H, default_fps=15)
    doc_clean.palette = [(0, 0, 0, 0)] + [hex_to_rgba(hx) for hx in full_pal.values()]
    doc_clean.ensure_rig_layers(rig_layers)

    ase_doc = SpriteDocument(W, H, default_fps=15)
    ase_doc.palette = list(doc_clean.palette)
    ase_doc.ensure_rig_layers(["shadow"] + rig_layers)
    ase_doc.layers[0].opacity = 74

    frames_clean: dict[tuple[str, str, int], Image.Image] = {}
    frames_sh: dict[tuple[str, str, int], Image.Image] = {}

    gidx = 0
    for act, durs in actions:
        for d in DIRS8:
            s1 = gidx + 1
            for fi in range(NF):
                dur = durs[fi]
                if gidx > 0:
                    doc_clean.add_frame(copy=False, duration_ms=dur)
                    ase_doc.add_frame(copy=False, duration_ms=dur)
                else:
                    doc_clean.frames[0].duration_ms = dur
                    ase_doc.frames[0].duration_ms = dur

                layers, sh_pts = build_animated_frame(
                    prep_masters, act, fi, d, char_to_id, n_colors, priority_ids
                )

                sh_img_cel = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                sh_px = sh_img_cel.load()
                for sx, sy in sh_pts:
                    sh_px[sx, sy] = (18, 16, 10, 255)
                ase_doc.frames[gidx].cels["shadow"] = sh_img_cel

                comp_idx = np.zeros((H, W), dtype=np.int16)
                for lname in rig_layers:
                    arr = layers[lname]
                    cel_im = Image.fromarray(rgba_lut[arr], mode="RGBA")
                    doc_clean.frames[gidx].cels[lname] = cel_im
                    ase_doc.frames[gidx].cels[lname] = cel_im.copy()
                    comp_idx = np.where(arr > 0, arr, comp_idx)

                clean_img = Image.fromarray(rgba_lut[comp_idx], mode="RGBA")
                sh_img = add_shadow_under(clean_img, sh_pts)
                frames_clean[(act, d, fi)] = clean_img
                frames_sh[(act, d, fi)] = sh_img
                gidx += 1

            doc_clean.tag(f"{act}_{d}", s1, gidx)
            ase_doc.tag(f"{act}_{d}", s1, gidx)

    # Save standalone 1x hero PNG (60x51 down view) + 8-dir 1x turnaround strip (640x80)
    hero_grid = raw_masters["down"]
    hero_tight = Image.new("RGBA", (len(hero_grid[0]), len(hero_grid)), (0, 0, 0, 0))
    hp = hero_tight.load()
    for y, row in enumerate(hero_grid):
        for x, ch in enumerate(row):
            if ch != ".":
                hp[x, y] = hex_to_rgba(full_pal[ch])
    hero_tight.save(OUT_DIR / "crt004_western_fire_dragon_60x51_1x.png")

    turn8 = Image.new("RGBA", (W * 8, H), (0, 0, 0, 0))
    for i, d in enumerate(DIRS8):
        turn8.paste(frames_clean[("idle", d, 0)], (i * W, 0))
    turn8.save(OUT_DIR / "crt004_western_fire_dragon_turnaround_8dir_1x.png")

    # 1. Master 80x80 clean binary-alpha spritesheet (12 cols x 40 rows = 480 frames, 960x3200) + JSON
    sheet_path = OUT_DIR / "crt004_western_fire_dragon_sheet.png"
    export_spritesheet(doc_clean, sheet_path, cols=NF, scale=1, json_format="aseprite")

    # 2. Master spritesheet WITH translucent SE ground shadow baked
    sh_sheet = Image.new("RGBA", (W * NF, H * 40), (0, 0, 0, 0))
    row = 0
    for act, _ in actions:
        for d in DIRS8:
            for fi in range(NF):
                sh_sheet.paste(frames_sh[(act, d, fi)], (fi * W, row * H))
            row += 1
    sh_sheet.save(OUT_DIR / "crt004_western_fire_dragon_with_shadow_sheet.png")

    # 2b. Dedicated drop-in 8-dir WALK and FLY sheets (clean + shadow, 960x640)
    for act_name in ("walk", "fly"):
        s_clean = Image.new("RGBA", (W * NF, H * 8), (0, 0, 0, 0))
        s_sh = Image.new("RGBA", (W * NF, H * 8), (0, 0, 0, 0))
        for r_i, d in enumerate(DIRS8):
            for fi in range(NF):
                s_clean.paste(frames_clean[(act_name, d, fi)], (fi * W, r_i * H))
                s_sh.paste(frames_sh[(act_name, d, fi)], (fi * W, r_i * H))
        s_clean.save(OUT_DIR / f"crt004_western_fire_dragon_{act_name}_8dir.png")
        s_sh.save(OUT_DIR / f"crt004_western_fire_dragon_{act_name}_8dir_shadow.png")

    # 3. Native .aseprite binary (9 layers, 40 tags, 480 frames!)
    export_aseprite(ase_doc, OUT_DIR / "crt004_western_fire_dragon.aseprite")

    # 4. Godot 4 .tres SpriteFrames (40 animations x 12 frames!)
    export_godot_spriteframes(sheet_path, sheet_path.with_suffix(".json"), OUT_DIR / "crt004_western_fire_dragon.tres")

    # 5. Per-layer sheets (normalize manifest paths to relative filenames!)
    export_per_layer_sheets(ase_doc, LAYER_DIR, cols=NF)
    manifest_p = LAYER_DIR / "layers_manifest.json"
    if manifest_p.is_file():
        mdata = json.loads(manifest_p.read_text(encoding="utf-8"))
        for layer in mdata.get("layers", []):
            for k in ("sheet", "metadata"):
                if k in layer:
                    layer[k] = Path(layer[k]).name
        manifest_p.write_text(json.dumps(mdata, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # 6. Variants: Obsidian Volcanic (Đen núi lửa) & Imperial Gold (Vàng hoàng kim) — all 480 frames!
    # Every target color has L_inf distance > 8 so near_duplicate_pairs == []!
    variant_maps = {
        "obsidian_volcanic": {
            "#d4593f": "#7d798c", "#c34734": "#686478", "#af392d": "#534f63",
            "#9d302a": "#413e52", "#812525": "#322f40", "#6c1e25": "#242130", "#561822": "#171521",
            "#e0b976": "#f2a449", "#b9884a": "#d4732c", "#916234": "#a84a1e", "#83542e": "#7d2e16",
            "#ece2ce": "#e8e0d5", "#b8a88f": "#ada396", "#736356": "#6b6159",
            "#f7e36e": "#fff078", "#f3b13d": "#ff9e2c", "#ef6b27": "#eb521c", "#d63a19": "#b52112",
        },
        "imperial_gold": {
            "#d4593f": "#f7dc72", "#c34734": "#e3be4b", "#af392d": "#cc9e31",
            "#9d302a": "#b08023", "#812525": "#916219", "#6c1e25": "#734912", "#561822": "#54320c",
            "#e0b976": "#fff2c2", "#b9884a": "#dec78a", "#916234": "#b5985b", "#83542e": "#8f713e",
            "#ece2ce": "#f5f3ed", "#b8a88f": "#c4beb2", "#736356": "#7a7368",
            "#f7e36e": "#fff8b0", "#f3b13d": "#ffd04d", "#ef6b27": "#f58522", "#d63a19": "#cc4114",
        },
    }
    base_arr = np.array(Image.open(sheet_path).convert("RGBA"))
    variants_preview = {"volcanic_red": frames_sh[("idle", "down", 0)]}
    variant_qa = {}
    for vname, cmap in variant_maps.items():
        varr = base_arr.copy()
        for src_hx, dst_hx in cmap.items():
            sr, sg, sb, sa = hex_to_rgba(src_hx)
            dr, dg, db, da = hex_to_rgba(dst_hx)
            m = (
                (base_arr[:, :, 0] == sr)
                & (base_arr[:, :, 1] == sg)
                & (base_arr[:, :, 2] == sb)
                & (base_arr[:, :, 3] == sa)
            )
            varr[m] = (dr, dg, db, da)
        vimg = Image.fromarray(varr, mode="RGBA")
        vp = VAR_DIR / f"crt004_western_fire_dragon_var_{vname}_sheet.png"
        vimg.save(vp)
        variants_preview[vname] = vimg.crop((0, 0, W, H))
        variant_qa[vname] = audit_image(vimg, grid_size=1, max_colors=20)

    # 7. Transparent animated GIFs (40 individual 3x GIFs + combined 8-dir fly showcase GIF)
    for act, durs in actions:
        for d in DIRS8:
            export_gif(
                [frames_clean[(act, d, i)] for i in range(NF)],
                GIF_DIR / f"crt004_western_fire_dragon_{act}_{d}.gif",
                durations_ms=durs,
                scale=3,
            )

    showcase_seq = []
    showcase_durs = []
    for d in DIRS8:
        for fi in range(NF):
            showcase_seq.append(frames_clean[("fly", d, fi)])
            showcase_durs.append(60)
    export_gif(
        showcase_seq,
        GIF_DIR / "crt004_western_fire_dragon_8dir_fly_showcase.gif",
        durations_ms=showcase_durs,
        scale=3,
    )

    # 8. Preview & diagnostic boards
    doc_clean.preview_image(scale=1, cols=NF, grid=False, labels=False).save(PREV_DIR / "contact_sheet_8dir.png")
    build_movement_review_board(frames_sh).save(PREV_DIR / "movement_review_board.png")
    build_showcase_8dir_board(frames_sh, variants_preview).save(PREV_DIR / "showcase_board_8dir.png")
    build_action_diag_2x(frames_sh, "walk", "savanna").save(PREV_DIR / "diag_walk_2x.png")
    build_action_diag_2x(frames_sh, "fly", "grass").save(PREV_DIR / "diag_fly_2x.png")
    build_action_diag_2x(frames_sh, "roar_flare", "savanna").save(PREV_DIR / "diag_roar_flare_2x.png")
    build_action_diag_2x(frames_sh, "fire_breath", "night").save(PREV_DIR / "diag_fire_breath_2x.png")

    # 9. Automated PixelForge QA across ALL 40 action x direction clips + all 3 variants
    qa_sheet = audit_image(Image.open(sheet_path), grid_size=1, max_colors=20)
    anim_issues = {}
    edge_issues = []
    for act, _ in actions:
        for d in DIRS8:
            clip = [frames_clean[(act, d, i)] for i in range(NF)]
            res = audit_animation(clip)
            if not res.get("clean", False):
                anim_issues[f"{act}_{d}"] = res
            for fi, fr in enumerate(clip):
                sil = audit_image(fr, grid_size=1, max_colors=20)["silhouette"]
                if sil.get("touches_edges"):
                    edge_issues.append(f"{act}_{d}_f{fi}:{sil['touches_edges']}")

    print(json.dumps({
        "canvas": f"{W}x{H}",
        "directions": len(DIRS8),
        "frames_per_action": NF,
        "frames": len(doc_clean.frames),
        "palette_colors_used": len(doc_clean.used_colors()),
        "layers": ["shadow"] + rig_layers,
        "sheet_qa_status": qa_sheet["status"],
        "sheet_semi_transparent": qa_sheet["antialiasing"]["semi_transparent_pixels"],
        "sheet_orphans": qa_sheet["orphan_pixels"]["orphan_pixels"],
        "sheet_near_dups": qa_sheet["palette"]["near_duplicate_pairs"],
        "sheet_touches_edges": qa_sheet["silhouette"]["touches_edges"],
        "variants_qa": {
            k: {
                "status": v["status"],
                "colors": v["palette"]["unique_colors"],
                "near_dups": v["palette"]["near_duplicate_pairs"],
                "orphans": v["orphan_pixels"]["orphan_pixels"],
            }
            for k, v in variant_qa.items()
        },
        "all_40_anims_clean": len(anim_issues) == 0,
        "anim_issues": anim_issues,
        "edge_issues_count": len(edge_issues),
        "edge_issues_sample": edge_issues[:10],
    }, indent=2))


if __name__ == "__main__":
    main()
