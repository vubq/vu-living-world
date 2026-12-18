#!/usr/bin/env python3
"""Borderless Eastern Dragon (64x64 cell, native ~30-40x36-41) — Full 8-Dir x 5-Action x 12-Frame Animator (480 Frames).

Built from 5 exact 9x9-grid recovered 1x masters locked to the 15-color Azure-Jade Eastern Dragon palette
(+ 3 Celestial Storm/Lightning breath FX colors = 18 opaque colors total):
- Aligned 1:1 to VuLivingWorld's 1px = 30cm world scale (~11-12.5m mythic wingless Loong / Thanh Long)
- Ball-and-socket 2px overlapping joint masks + NumPy 3x3 sub-pixel majority-vote warping
- Sinuous traveling-wave celestial flight (wingless Eastern Dragon undulation), verified FORWARD prowl walk
  (dx = +horiz_amp * cos(p)), Imperial Roar with crackling antler lightning, and jagged 8-dir Celestial Storm Breath!
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

WORKSPACE = Path(__file__).resolve().parents[4]
PIXELFORGE_ROOT = next(p / "skills" / "pixelforge" for p in Path(__file__).resolve().parents if (p / "skills" / "pixelforge").is_dir())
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

OUT_DIR = WORKSPACE / "assets" / "creatures" / "crt003_eastern_dragon_v1"
SRC_DIR = OUT_DIR / "source"
PREV_DIR = OUT_DIR / "previews"
GIF_DIR = OUT_DIR / "gifs"
LAYER_DIR = OUT_DIR / "layers"
VAR_DIR = OUT_DIR / "variants"

W, H = 64, 64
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

# Aligned inside 64x64 so ALL 8 directions share a consistent ground baseline around y = 52!
VIEW_CONFIG = {
    "down": {
        "file": "crt003_eastern_dragon_master_down.txt",
        "ox": 17, "oy": 14,
        "tail_pivot": (21.5, 25.5),
        "head_anchor": (14.5, 19.0),
        "eye_pts": [(11, 13), (17, 13)],
        "antler_sparks": [(7, 1), (21, 1), (4, 5), (24, 5)],
        "shadow_cx": 14.5, "shadow_cy": 37.5, "shadow_rx": 13.5, "shadow_ry": 3.8,
        "mouth": (14.5, 19.5),
        "fire_dir": (0.0, 1.0),
        "fire_behind": False,
        "leg_hips": {"leg_fl": (31, 37), "leg_fr": (31, 37), "leg_bl": (31, 37), "leg_br": (31, 37)},
    },
    "down_left": {
        "file": "crt003_eastern_dragon_master_down_left.txt",
        "ox": 15, "oy": 13,
        "tail_pivot": (29.0, 22.0),
        "head_anchor": (11.0, 18.0),
        "eye_pts": [(9, 13)],
        "antler_sparks": [(8, 1), (17, 1), (5, 4), (19, 5)],
        "shadow_cx": 17.5, "shadow_cy": 37.5, "shadow_rx": 15.0, "shadow_ry": 4.0,
        "mouth": (3.5, 16.5),
        "fire_dir": (-0.82, 0.57),
        "fire_behind": False,
        "leg_hips": {"leg_fl": (30, 35), "leg_fr": (31, 38), "leg_bl": (29, 34), "leg_br": (29, 34)},
    },
    "left": {
        "file": "crt003_eastern_dragon_master_left.txt",
        "ox": 14, "oy": 14,
        "tail_pivot": (33.5, 21.5),
        "head_anchor": (11.0, 17.5),
        "eye_pts": [(7, 12)],
        "antler_sparks": [(13, 1), (17, 0), (8, 4), (20, 4)],
        "shadow_cx": 19.5, "shadow_cy": 36.5, "shadow_rx": 16.5, "shadow_ry": 4.0,
        "mouth": (2.0, 15.5),
        "fire_dir": (-1.0, 0.12),
        "fire_behind": False,
        "leg_hips": {"leg_fl": (30, 34), "leg_fr": (31, 37), "leg_bl": (30, 34), "leg_br": (30, 37)},
    },
    "up_left": {
        "file": "crt003_eastern_dragon_master_up_left.txt",
        "ox": 15, "oy": 16,
        "tail_pivot": (29.0, 22.0),
        "head_anchor": (10.5, 16.0),
        "eye_pts": [],
        "antler_sparks": [(10, 0), (16, 0), (6, 3), (19, 3)],
        "shadow_cx": 17.5, "shadow_cy": 34.5, "shadow_rx": 15.0, "shadow_ry": 4.0,
        "mouth": (3.0, 11.5),
        "fire_dir": (-0.75, -0.66),
        "fire_behind": True,
        "leg_hips": {"leg_fl": (28, 32), "leg_fr": (28, 32), "leg_bl": (30, 35), "leg_br": (30, 35)},
    },
    "up": {
        "file": "crt003_eastern_dragon_master_up.txt",
        "ox": 16, "oy": 11,
        "tail_pivot": (15.5, 34.0),
        "head_anchor": (15.5, 16.5),
        "eye_pts": [],
        "antler_sparks": [(8, 0), (22, 0), (6, 3), (24, 3)],
        "shadow_cx": 15.0, "shadow_cy": 39.0, "shadow_rx": 13.5, "shadow_ry": 3.8,
        "mouth": (15.0, 3.5),
        "fire_dir": (0.0, -1.0),
        "fire_behind": True,
        "leg_hips": {"leg_fl": (32, 37), "leg_fr": (32, 37), "leg_bl": (32, 37), "leg_br": (32, 37)},
    },
}

# 3 Celestial Storm / Jade-Lightning Breath colors (+ 15 master colors = 18 opaque colors total)
EXTRA_BREATH_COLORS = {
    "y": ("#9ef7ff", "celestial bright cyan-white inner lightning"),
    "o": ("#3fc4eb", "azure storm plasma mid"),
    "e": ("#2073ba", "outer celestial indigo aura"),
}

SUB_OFFS = [(-0.33, -0.33), (0.0, -0.33), (0.33, -0.33),
            (-0.33,  0.00), (0.0,  0.00), (0.33,  0.00),
            (-0.33,  0.33), (0.0,  0.33), (0.33,  0.33)]
GRID_Y, GRID_X = np.mgrid[0:H, 0:W].astype(np.float32)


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
        if (9 <= my <= 21 and mx >= 22) or (22 <= my <= 26 and mx >= 22):
            return "tail"
        if my <= 20:
            return "head"
        if my >= 32 and mx <= 13:
            return "leg_fl"
        if my >= 32 and mx >= 16:
            return "leg_fr"
        return "body"
    if view == "down_left":
        if (my <= 17 and mx >= 25) or (18 <= my <= 24 and mx >= 29):
            return "tail"
        if (my <= 23 and mx <= 5) or (my <= 20 and mx <= 19):
            return "head"
        if my >= 31 and mx <= 10:
            return "leg_fl"
        if my >= 32 and 11 <= mx <= 20:
            return "leg_fr"
        if my >= 30 and mx >= 21:
            return "leg_br"
        return "body"
    if view == "left":
        if (my <= 20 and mx >= 29) or (21 <= my <= 25 and mx >= 33):
            return "tail"
        if my <= 20 and mx <= 21:
            return "head"
        if my >= 31 and mx <= 9:
            return "leg_fl"
        if my >= 32 and 10 <= mx <= 19:
            return "leg_fr"
        if my >= 31 and 20 <= mx <= 26:
            return "leg_bl"
        if my >= 31 and mx >= 27:
            return "leg_br"
        return "body"
    if view == "up_left":
        if (my <= 20 and mx >= 24) or (21 <= my <= 25 and mx >= 28):
            return "tail"
        if my <= 20 and mx <= 19:
            return "head"
        if my >= 29 and mx <= 11:
            return "leg_fl"
        if my >= 31 and 14 <= mx <= 25:
            return "leg_br"
        return "body"
    if view == "up":
        if my <= 18:
            return "head"
        if my >= 33:
            return "tail"
        return "body"
    return "body"


def dilate_mask_into_body(part_mask: np.ndarray, body_mask: np.ndarray, radius: int = 2) -> np.ndarray:
    out = part_mask.copy()
    cur = part_mask.copy()
    for _ in range(radius):
        nb = np.zeros_like(cur)
        nb[1:, :] |= cur[:-1, :]
        nb[:-1, :] |= cur[1:, :]
        nb[:, 1:] |= cur[:, :-1]
        nb[:, :-1] |= cur[:, 1:]
        added = nb & body_mask & (~out)
        out |= added
        cur = added
    return out


class PreparedMaster:
    def __init__(self, view: str, grid: list[list[str]], char_to_id: dict[str, int]):
        self.view = view
        self.mh = len(grid)
        self.mw = len(grid[0])
        self.idx = np.zeros((self.mh, self.mw), dtype=np.int16)
        parts = ["tail", "head", "body", "leg_fl", "leg_fr", "leg_bl", "leg_br"]
        self.raw_masks = {p: np.zeros((self.mh, self.mw), dtype=bool) for p in parts}
        for y in range(self.mh):
            for x in range(self.mw):
                ch = grid[y][x]
                if ch != ".":
                    self.idx[y, x] = char_to_id[ch]
                    self.raw_masks[classify_part(view, x, y, ch)][y, x] = True

        body_m = self.raw_masks["body"]
        all_limbs = np.zeros_like(body_m)
        for p in ("tail", "head", "leg_fl", "leg_fr", "leg_bl", "leg_br"):
            all_limbs |= self.raw_masks[p]
        self.masks: dict[str, np.ndarray] = {}
        self.masks["body"] = dilate_mask_into_body(body_m, all_limbs, radius=2)
        for p in ("tail", "head", "leg_fl", "leg_fr", "leg_bl", "leg_br"):
            self.masks[p] = dilate_mask_into_body(self.raw_masks[p], body_m, radius=2)

        cfg = VIEW_CONFIG[view]
        ys_t, xs_t = np.where(self.masks["tail"])
        px_t, py_t = cfg["tail_pivot"]
        self.tail_max_d = float(max(4.0, np.max(np.hypot(xs_t - px_t, ys_t - py_t)))) if len(xs_t) else 8.0


def render_parts_preview(prep_masters: dict[str, PreparedMaster]) -> Image.Image:
    """Mandatory visual inspection map of part segmentation + pivot markers (4x Nearest)."""
    part_colors = {
        "head":   (255, 110, 110, 255),
        "body":   (80, 210, 175, 255),
        "tail":   (255, 195, 70, 255),
        "leg_fl": (110, 165, 255, 255),
        "leg_fr": (175, 125, 255, 255),
        "leg_bl": (90, 225, 255, 255),
        "leg_br": (255, 130, 220, 255),
    }
    cell = 48
    pad = 8
    board = Image.new("RGBA", (pad * 6 + cell * 4 * 5, 270), (20, 22, 26, 255))
    draw = ImageDraw.Draw(board)
    draw.text((12, 8), "Eastern Dragon Parts Segmentation Map (4x) - White Dots = Tail Pivot & Head Anchor, Cyan = Mouth", fill=(245, 238, 200, 255))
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
        # Mark pivots
        for pt, col in ((cfg["tail_pivot"], (255, 255, 255, 255)), (cfg["head_anchor"], (255, 255, 255, 255)), (cfg["mouth"], (0, 255, 255, 255))):
            ix, iy = ox + int(round(pt[0])), oy + int(round(pt[1]))
            if 0 <= ix < cell and 0 <= iy < cell:
                px[ix, iy] = col
        bx = pad + i * (cell * 4 + pad)
        board.paste(im.resize((cell * 4, cell * 4), Image.Resampling.NEAREST), (bx, 40))
        draw.text((bx + 6, 24), f"{view} ({pm.mw}x{pm.mh})", fill=(255, 245, 175, 255))
    # Legend
    lx = 12
    for pname, col in part_colors.items():
        draw.rectangle([lx, 244, lx + 14, 258], fill=col)
        draw.text((lx + 18, 245), pname, fill=(230, 230, 230, 255))
        lx += 92
    return board


def supersampled_vote(
    src_idx: np.ndarray,
    src_mask: np.ndarray,
    map_fn,
    n_colors: int,
    min_votes: int = 4,
    priority_ids: set[int] | None = None,
) -> np.ndarray:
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


def clean_orphans_np(arr: np.ndarray) -> np.ndarray:
    occ = (arr > 0).astype(np.uint8)
    nb = np.zeros_like(occ)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx == 0 and dy == 0:
                continue
            nb[max(0, dy):H - max(0, -dy), max(0, dx):W - max(0, -dx)] += occ[max(0, -dy):H - max(0, dy), max(0, -dx):W - max(0, dx)]
    out = arr.copy()
    out[(arr > 0) & (nb == 0)] = 0
    return out


def heal_enclosed_cracks_np(comp: np.ndarray, body_layer: np.ndarray) -> None:
    occ = comp > 0
    up = np.zeros_like(occ); up[1:, :] = occ[:-1, :]
    dn = np.zeros_like(occ); dn[:-1, :] = occ[1:, :]
    lt = np.zeros_like(occ); lt[:, 1:] = occ[:, :-1]
    rt = np.zeros_like(occ); rt[:, :-1] = occ[:, 1:]
    cracks = (~occ) & up & dn & lt & rt
    ys, xs = np.where(cracks)
    for y, x in zip(ys, xs):
        if 2 <= x < W - 2 and 2 <= y < H - 2:
            body_layer[y, x] = comp[y - 1, x]


def paint_celestial_breath(
    fx: np.ndarray,
    mx0: float,
    my0: float,
    vx: float,
    vy: float,
    fi: int,
    cids: dict[str, int],
) -> None:
    """12-frame jagged 8-directional Celestial Storm / Jade-Lightning Breath."""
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

    if fi in (0, 1):
        rad_s = 1 if fi == 0 else 2
        for s in range(0, rad_s + 1):
            for p in (-1, 0, 1):
                if abs(p) + s <= rad_s:
                    ch = "z" if (s == 0 and p == 0) else ("y" if p == 0 else "o")
                    put(mx0 + ux * s + px_n * p, my0 + uy * s + py_n * p, ch)
        return

    if fi == 2:
        for s in range(0, 7):
            rad = 0.9 + math.sin((s / 6.0) * math.pi) * 1.25
            for p in range(-2, 3):
                if abs(p) <= rad:
                    heat = (1.0 - abs(p) / max(0.8, rad) * 0.7) * (1.0 - s / 9.0)
                    ch = "z" if heat > 0.56 else ("y" if heat > 0.34 else ("o" if heat > 0.16 else "e"))
                    put(mx0 + ux * s + px_n * p, my0 + uy * s + py_n * p, ch)
        return

    if fi in (10, 11):
        drift = 2.5 if fi == 10 else 5.0
        sparks = [(3.5 + drift, -0.8, "y", "o"), (7.5 + drift, 0.9, "o", "e")] if fi == 10 else [(5.0 + drift, 0.4, "o", "e")]
        for dist, lat, c1, c2 in sparks:
            bx, by = mx0 + ux * dist + px_n * lat, my0 + uy * dist + py_n * lat
            if 3 <= bx < W - 3 and 3 <= by < H - 3:
                put(bx, by, c1)
                put(bx + ux, by + uy, c2)
                put(bx + px_n * 0.8, by + py_n * 0.8, c2)
        return

    len_mult = {3: 0.78, 4: 0.96, 5: 1.04, 6: 1.08, 7: 1.02, 8: 0.90, 9: 0.72}[fi]
    target_len = 14.5 * len_mult
    max_len = target_len
    if ux < -0.05:
        max_len = min(max_len, (mx0 - 3.0) / abs(ux))
    elif ux > 0.05:
        max_len = min(max_len, (W - 4.0 - mx0) / abs(ux))
    if uy < -0.05:
        max_len = min(max_len, (my0 - 3.0) / abs(uy))
    elif uy > 0.05:
        max_len = min(max_len, (H - 4.0 - my0) / abs(uy))
    max_len = max(6.5, min(max_len, target_len))

    wave_phase = fi * 1.1
    steps = int(max_len * 2.5) + 1
    for i in range(steps):
        dist = i * 0.4
        t = dist / max(1.0, max_len)
        env = (0.85 + (t / 0.54) * 2.0) if t < 0.54 else (2.85 * max(0.0, (1.0 - (t - 0.54) / 0.46) ** 0.75))
        # Serpentine crackling lightning zig-zag wave
        whip = math.sin(dist * 0.85 - wave_phase) * (0.35 + 1.05 * t) + 0.35 * math.sin(dist * 2.3 + fi * 1.9) * t
        rad = max(0.35, env + 0.35 * math.sin(dist * 1.9 - wave_phase * 1.7))
        cx_f = mx0 + ux * dist + px_n * whip
        cy_f = my0 + uy * dist + py_n * whip
        ir = int(math.ceil(rad)) + 1
        for p_i in range(-ir * 2, ir * 2 + 1):
            p = p_i * 0.5
            d = abs(p) / max(0.5, rad)
            if d <= 1.0:
                heat = (1.0 - d * 0.85) * (1.0 - t * 0.42)
                ch = "z" if heat > 0.56 else ("y" if heat > 0.34 else ("o" if heat > 0.16 else "e"))
                put(cx_f + px_n * p, cy_f + py_n * p, ch)


def paint_antler_sparks(
    fx: np.ndarray,
    sparks: list[tuple[int, int]],
    ox: int,
    oy: int,
    hdx: int,
    hdy: int,
    fi: int,
    cids: dict[str, int],
) -> None:
    """Crackling celestial lightning sparks dancing around antlers during Roar Flare peak."""
    if fi not in (4, 5, 6, 7, 8):
        return
    for idx, (ax, ay) in enumerate(sparks):
        if (idx + fi) % 2 != 0:
            continue
        cx = ox + hdx + ax + (1 if (fi + idx) % 3 == 0 else -1)
        cy = oy + hdy + ay - (1 if fi in (5, 6, 7) else 0)
        if 3 <= cx < W - 3 and 3 <= cy < H - 3:
            fx[cy, cx] = cids["z"] if fi in (5, 6) else cids["y"]
            fx[cy, cx + (1 if idx % 2 == 0 else -1)] = cids["o"]
            fx[cy - 1, cx] = cids["y"]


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
    cfg = VIEW_CONFIG[view]
    pm = prep_masters[view]
    ox, oy = cfg["ox"], cfg["oy"]
    is_front_or_back = view in ("down", "up")

    phase = 2.0 * math.pi * fi / NF
    c1 = math.cos(phase)

    upper_dy = 0.0
    head_dx, head_dy = 0.0, 0.0
    tail_dx, tail_dy = 0.0, 0.0
    body_wave_amp = 0.0
    body_wave_phase = phase
    jaw_open = False
    blink = False
    eye_glow_ch = "z"
    fire_active = False
    roar_sparks = False
    shadow_scale = 1.0

    paw_off = {"leg_fl": (0.0, 0.0), "leg_fr": (0.0, 0.0), "leg_bl": (0.0, 0.0), "leg_br": (0.0, 0.0)}

    if action == "idle":
        upper_dy = 0.55 * (1.0 - c1)
        head_dy = 0.70 * (1.0 - math.cos(phase - 0.35))
        body_wave_amp = 0.45
        tail_dx = 1.3 * math.sin(phase - 0.55)
        tail_dy = 1.0 * math.cos(phase - 0.35)
        eye_glow_ch = "G" if fi in (4, 5, 6, 7) else "z"
        blink = (fi == 10)

    elif action == "walk":
        # Verified FORWARD sinuous prowl stride (dx = +horiz_amp * cos(p))!
        bob = math.cos(2.0 * phase)
        upper_dy = 0.65 * bob
        head_dx = 0.0 if is_front_or_back else (-0.45 - 0.45 * math.sin(2.0 * phase))
        head_dy = 0.65 * math.cos(2.0 * phase - 0.3)
        body_wave_amp = 0.85
        body_wave_phase = 2.0 * phase
        tail_dx = 1.5 * math.sin(phase)
        tail_dy = 1.1 * math.cos(2.0 * phase)

        def leg_cycle(p: float, horiz_amp: float, lift_amp: float) -> tuple[float, float]:
            sw = math.sin(p)
            dx = horiz_amp * math.cos(p)
            dy = -lift_amp * (sw ** 0.85) if sw > 0 else 0.0
            return (dx, dy)

        if is_front_or_back:
            paw_off["leg_fl"] = leg_cycle(phase, 0.0, 1.8)
            paw_off["leg_fr"] = leg_cycle(phase + math.pi, 0.0, 1.8)
        else:
            paw_off["leg_fl"] = leg_cycle(phase, 1.6, 1.9)
            paw_off["leg_br"] = leg_cycle(phase + 0.25, 1.5, 1.7)
            paw_off["leg_fr"] = leg_cycle(phase + math.pi, 1.6, 1.9)
            paw_off["leg_bl"] = leg_cycle(phase + math.pi + 0.25, 1.4, 1.6)

    elif action == "fly":
        # Wingless Eastern Dragon Celestial Serpentine Cloud-Weaving Flight!
        hover = -5.0 - 2.0 * math.sin(phase - 0.8)  # -3.0 .. -7.0 px airborne glide!
        upper_dy = hover
        head_dx = (0.9 * math.sin(phase)) if is_front_or_back else (-1.0 - 0.55 * math.sin(phase - 0.6))
        head_dy = hover + 1.1 * math.sin(phase - 0.9)
        body_wave_amp = 1.95
        body_wave_phase = phase
        tail_dx = (2.2 * math.sin(phase - 1.6)) if is_front_or_back else (1.4 + 1.6 * math.sin(phase - 1.4))
        tail_dy = 2.3 * math.sin(phase - 1.8)

        tuck_y = hover - 1.6 + 0.5 * math.sin(phase - 1.0)
        tuck_x = 0.0 if is_front_or_back else 1.8
        paw_off["leg_fl"] = (tuck_x, tuck_y)
        paw_off["leg_fr"] = (tuck_x + (0.0 if is_front_or_back else 0.5), tuck_y)
        paw_off["leg_bl"] = (tuck_x, tuck_y)
        paw_off["leg_br"] = (tuck_x + (0.0 if is_front_or_back else 0.5), tuck_y)
        shadow_scale = 0.72 + 0.10 * math.sin(phase - 0.8)

    elif action == "roar_flare":
        roar_env = [0.0, -0.35, -0.25, 0.55, 0.92, 1.00, 0.96, 1.00, 0.82, 0.45, 0.15, 0.0][fi]
        upper_dy = -1.2 * roar_env
        head_dx = 0.0 if is_front_or_back else (-1.0 * roar_env)
        head_dy = -2.0 * roar_env
        body_wave_amp = 0.7 * max(0.0, roar_env)
        tail_dx = 1.8 * roar_env
        tail_dy = -1.8 * roar_env
        jaw_open = fi in (3, 4, 5, 6, 7, 8)
        roar_sparks = True
        shadow_scale = 1.0 + 0.08 * max(0.0, roar_env)

    elif action == "fire_breath":
        f_env = [0.30, 0.55, 0.85, 0.98, 1.00, 0.95, 1.00, 0.96, 0.85, 0.65, 0.30, 0.0][fi]
        recoil = -0.6 if fi in (0, 1) else (0.65 * f_env)
        upper_dy = 0.55 * recoil
        head_dx = 0.0 if is_front_or_back else (0.8 if fi == 0 else (-1.0 * f_env))
        head_dy = -0.7 if fi == 0 else (0.45 * f_env)
        body_wave_amp = 0.9 * f_env
        body_wave_phase = phase * 1.5
        tail_dx = 1.5 * f_env
        tail_dy = -1.2 * f_env
        jaw_open = fi in (1, 2, 3, 4, 5, 6, 7, 8, 9)
        fire_active = True

    layer_names = ["tail", "legs_far", "body", "legs_near", "head", "fx_breath"]
    layers: dict[str, np.ndarray] = {k: np.zeros((H, W), dtype=np.int16) for k in layer_names}

    def make_leg_layer(part_name: str, hip_y: int, foot_y: int, pdx: float, pdy: float) -> np.ndarray:
        if not np.any(pm.masks[part_name]):
            return np.zeros((H, W), dtype=np.int16)
        span_y = max(2.0, float(foot_y - hip_y))
        dst_hip_y = oy + hip_y + upper_dy
        dst_foot_y = oy + foot_y + pdy
        dst_span_y = max(2.0, dst_foot_y - dst_hip_y)

        def map_fn(gx: np.ndarray, gy: np.ndarray):
            t = (gy - dst_hip_y) / dst_span_y
            tc = np.clip(t, 0.0, 1.0)
            my = hip_y + t * span_y
            mx = gx - ox - pdx * (tc ** 1.15)
            return (mx, my)

        return clean_orphans_np(supersampled_vote(pm.idx, pm.masks[part_name], map_fn, n_colors, min_votes=4, priority_ids=priority_ids))

    # 1. Tail (serpentine plume whip)
    px_t, py_t = cfg["tail_pivot"]
    dst_tx, dst_ty = ox + px_t, oy + py_t + upper_dy

    def tail_map(gx: np.ndarray, gy: np.ndarray):
        dist = np.hypot(gx - dst_tx, gy - dst_ty)
        t = np.minimum(1.0, dist / pm.tail_max_d)
        w = t * t
        return (gx - ox - tail_dx * w, gy - oy - upper_dy - tail_dy * w)

    layers["tail"] = clean_orphans_np(supersampled_vote(pm.idx, pm.masks["tail"], tail_map, n_colors, min_votes=4, priority_ids=priority_ids))

    # 2. Far Legs
    hips = cfg["leg_hips"]
    l_fl = make_leg_layer("leg_fl", hips["leg_fl"][0], hips["leg_fl"][1], paw_off["leg_fl"][0], paw_off["leg_fl"][1])
    l_bl = make_leg_layer("leg_bl", hips["leg_bl"][0], hips["leg_bl"][1], paw_off["leg_bl"][0], paw_off["leg_bl"][1])
    layers["legs_far"] = np.where(l_fl > 0, l_fl, l_bl)

    # 3. Body (smooth 3x3 supersampled traveling serpentine wave!)
    hax, hay = cfg["head_anchor"]
    if body_wave_amp > 0.05:
        if is_front_or_back:
            def body_map(gx: np.ndarray, gy: np.ndarray):
                my = gy - oy - upper_dy
                dist_y = np.maximum(0.0, my - hay)
                ramp = np.minimum(1.0, dist_y / 10.0)
                dx_w = body_wave_amp * ramp * np.sin(dist_y * 0.28 - body_wave_phase)
                return (gx - ox - dx_w, my)
        else:
            def body_map(gx: np.ndarray, gy: np.ndarray):
                mx = gx - ox
                dist_x = np.maximum(0.0, mx - hax)
                ramp = np.minimum(1.0, dist_x / 10.0)
                dy_w = body_wave_amp * ramp * np.sin(dist_x * 0.26 - body_wave_phase)
                return (mx, gy - oy - upper_dy - dy_w)
        layers["body"] = clean_orphans_np(supersampled_vote(pm.idx, pm.masks["body"], body_map, n_colors, min_votes=4, priority_ids=priority_ids))
    else:
        udy_i = int(round(upper_dy))
        for my in range(pm.mh):
            cy = oy + my + udy_i
            if not (2 <= cy < H - 2):
                continue
            for mx in range(pm.mw):
                if pm.masks["body"][my, mx]:
                    cx = ox + mx
                    if 2 <= cx < W - 2:
                        layers["body"][cy, cx] = pm.idx[my, mx]

    # 4. Near Legs
    l_fr = make_leg_layer("leg_fr", hips["leg_fr"][0], hips["leg_fr"][1], paw_off["leg_fr"][0], paw_off["leg_fr"][1])
    l_br = make_leg_layer("leg_br", hips["leg_br"][0], hips["leg_br"][1], paw_off["leg_br"][0], paw_off["leg_br"][1])
    layers["legs_near"] = np.where(l_fr > 0, l_fr, l_br)

    # 5. Head, Antlers, Whiskers & Glowing Open Jaw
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
                if view == "left" and mx <= 7 and my >= 16:
                    extra_y = 2
                elif view == "down" and 11 <= mx <= 18 and my >= 18:
                    extra_y = 2
                elif view == "down_left" and mx <= 9 and my >= 17:
                    extra_y = 2
            cx, cy = ox + mx + hdx_i, oy + my + hdy_i + extra_y
            if 2 <= cx < W - 2 and 2 <= cy < H - 2:
                layers["head"][cy, cx] = cid

    if jaw_open:
        jx, jy = ox + hdx_i, oy + hdy_i
        mouth_glow: list[tuple[int, int, str]] = []
        if view == "left":
            mouth_glow = [
                (1, 16, "o"), (2, 16, "B"), (3, 16, "z"), (4, 16, "y"), (5, 16, "o"),
                (1, 17, "e"), (2, 17, "y"), (3, 17, "z"), (4, 17, "o"), (5, 17, "D"),
            ]
        elif view == "down":
            mouth_glow = [
                (12, 18, "B"), (13, 18, "z"), (14, 18, "y"), (15, 18, "z"), (16, 18, "B"),
                (12, 19, "o"), (13, 19, "y"), (14, 19, "z"), (15, 19, "y"), (16, 19, "o"),
            ]
        elif view == "down_left":
            mouth_glow = [
                (2, 17, "o"), (3, 17, "B"), (4, 17, "z"), (5, 17, "y"), (6, 17, "B"),
                (2, 18, "e"), (3, 18, "y"), (4, 18, "z"), (5, 18, "o"), (6, 18, "D"),
            ]
        for mx, my, ch in mouth_glow:
            cx, cy = jx + mx, jy + my
            if 2 <= cx < W - 2 and 2 <= cy < H - 2:
                layers["head"][cy, cx] = cids[ch]

    # 5b. Heal any 1px enclosed crack between body & limbs
    comp = np.zeros((H, W), dtype=np.int16)
    for ln in ("tail", "legs_far", "body", "legs_near", "head"):
        arr = layers[ln]
        comp = np.where(arr > 0, arr, comp)
    heal_enclosed_cracks_np(comp, layers["body"])

    # 6. Celestial Storm Breath & Roar Antler Sparks
    if fire_active:
        m_x, m_y = cfg["mouth"]
        fvx, fvy = cfg["fire_dir"]
        paint_celestial_breath(layers["fx_breath"], ox + hdx_i + m_x, oy + hdy_i + m_y, fvx, fvy, fi, cids)
        if cfg["fire_behind"]:
            layers["fx_breath"][comp > 0] = 0
        layers["fx_breath"] = clean_orphans_np(layers["fx_breath"])
    elif roar_sparks:
        paint_antler_sparks(layers["fx_breath"], cfg["antler_sparks"], ox, oy, hdx_i, hdy_i, fi, cids)
        layers["fx_breath"] = clean_orphans_np(layers["fx_breath"])

    if flip:
        for lname in layer_names:
            layers[lname] = layers[lname][:, ::-1].copy()

    # Translucent SE ground shadow (+2px SE offset)
    base_sh_cx = ox + cfg["shadow_cx"]
    sh_cx = (W - 1 - base_sh_cx if flip else base_sh_cx) + 2.5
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
    board = Image.new("RGBA", (1180, 790), bg)
    draw = ImageDraw.Draw(board)
    draw.text((16, 10), "VuLivingWorld - Eastern Dragon (Thanh Long 1x Exact 9x9 Recovery, 64x64 Cell, 480 Frames = 8-Dir x 5-Act x 12F)", fill=(242, 238, 224, 255))

    dir_labels = ["S (down)", "SW (down_left)", "W (left)", "NW (up_left)", "N (up)", "NE (up_right)", "E (right)", "SE (down_right)"]

    draw.text((16, 34), "1. IDLE TURNAROUND - ALL 8 DIRECTIONS (2x Nearest on Muted Grass):", fill=(245, 228, 150, 255))
    draw.rectangle([16, 52, 1164, 200], fill=card)
    board.alpha_composite(make_biome_patch(568, 70, "grass").resize((1136, 140), Image.Resampling.NEAREST), (22, 56))
    for i, d in enumerate(DIRS8):
        up2 = frames_sh[("idle", d, 0)].resize((W * 2, H * 2), Image.Resampling.NEAREST)
        bx = 26 + i * 141
        board.alpha_composite(up2, (bx, 68))
        draw.text((bx + 16, 58), dir_labels[i], fill=(255, 248, 200, 255))

    draw.text((16, 208), "2. CELESTIAL SERPENTINE FLY - ALL 8 DIRECTIONS (Peak Hover F7/12, 2x on Savanna):", fill=(245, 228, 150, 255))
    draw.rectangle([16, 226, 1164, 374], fill=card)
    board.alpha_composite(make_biome_patch(568, 70, "savanna").resize((1136, 140), Image.Resampling.NEAREST), (22, 230))
    for i, d in enumerate(DIRS8):
        up2 = frames_sh[("fly", d, 6)].resize((W * 2, H * 2), Image.Resampling.NEAREST)
        bx = 26 + i * 141
        board.alpha_composite(up2, (bx, 242))
        draw.text((bx + 16, 232), f"{d} (F7)", fill=(255, 248, 200, 255))

    draw.text((16, 382), "3. CELESTIAL STORM BREATH - ALL 8 DIRECTIONS (Peak F7/12, 2x on Snow Night):", fill=(245, 228, 150, 255))
    draw.rectangle([16, 400, 1164, 548], fill=card)
    board.alpha_composite(make_biome_patch(568, 70, "night").resize((1136, 140), Image.Resampling.NEAREST), (22, 404))
    for i, d in enumerate(DIRS8):
        up2 = frames_sh[("fire_breath", d, 6)].resize((W * 2, H * 2), Image.Resampling.NEAREST)
        bx = 26 + i * 141
        board.alpha_composite(up2, (bx, 416))
        draw.text((bx + 16, 406), dir_labels[i], fill=(255, 248, 200, 255))

    draw.text((16, 556), "4. 1:1 WORLD SCALE FAMILY (4x6 Human -> Dragonkin -> Young -> Eastern Dragon -> Elder) + 3 VARIANTS:", fill=(245, 228, 150, 255))
    draw.rectangle([16, 574, 1164, 776], fill=card)
    fam = make_biome_patch(236, 66, "savanna")
    human_p = WORKSPACE / "assets/characters/chr001_human_male_v1/chr001_human_male_with_shadow_sheet.png"
    dk_p = WORKSPACE / "assets/characters/chr002_dragonkin_v1/chr002_dragonkin_with_shadow_sheet.png"
    young_p = WORKSPACE / "assets/creatures/crt002_young_red_dragon_v1/crt002_young_red_dragon_with_shadow_sheet.png"
    elder_p = WORKSPACE / "assets/creatures/crt001_elder_red_dragon_v1/crt001_elder_red_dragon_with_shadow_sheet.png"
    if human_p.exists():
        fam.alpha_composite(Image.open(human_p).crop((0, 0, 8, 8)), (6, 52))
    if dk_p.exists():
        fam.alpha_composite(Image.open(dk_p).crop((0, 0, 16, 16)), (20, 47))
    if young_p.exists():
        fam.alpha_composite(Image.open(young_p).crop((0, 2 * 52, 52, 3 * 52)), (38, 16))
    fam.alpha_composite(frames_sh[("idle", "down", 0)], (86, 6))
    fam.alpha_composite(frames_sh[("idle", "left", 0)], (134, 6))
    if elder_p.exists():
        fam.alpha_composite(Image.open(elder_p).crop((0, 2 * 72, 72, 3 * 72)), (172, -4))
    board.alpha_composite(fam.resize((708, 198), Image.Resampling.NEAREST), (22, 576))

    for i, (vname, vim) in enumerate(variants_preview.items()):
        up2 = vim.resize((W * 2, H * 2), Image.Resampling.NEAREST)
        bx = 742 + i * 140
        board.alpha_composite(up2, (bx, 616))
        draw.text((bx + 14, 590), vname.upper(), fill=(255, 240, 160, 255))

    return board


def build_movement_review_board(frames_sh: dict[tuple[str, str, int], Image.Image]) -> Image.Image:
    bg = (20, 22, 26, 255)
    card = (32, 35, 42, 255)
    board = Image.new("RGBA", (1220, 680), bg)
    draw = ImageDraw.Draw(board)
    draw.text((16, 10), "VuLivingWorld - Eastern Dragon 12-FRAME CYCLES (Forward WALK, Serpentine FLY, ROAR & BREATH)", fill=(238, 236, 224, 255))

    rows_spec = [
        ("WALK - left (W) 12-Frame Forward Prowl:", "walk", "left", "savanna"),
        ("FLY - left (W) 12-Frame Serpentine Cloud-Weave:", "fly", "left", "grass"),
        ("ROAR_FLARE - down_left (SW) 12-Frame Imperial Roar:", "roar_flare", "down_left", "savanna"),
        ("FIRE_BREATH - left (W) 12-Frame Celestial Storm Breath:", "fire_breath", "left", "night"),
    ]
    for r_idx, (title, act, d, biome) in enumerate(rows_spec):
        y0 = 32 + r_idx * 160
        draw.text((16, y0), title, fill=(245, 228, 150, 255))
        draw.rectangle([16, y0 + 16, 1204, y0 + 154], fill=card)
        board.alpha_composite(make_biome_patch(590, 66, biome).resize((1180, 132), Image.Resampling.NEAREST), (20, y0 + 19))
        for fi in range(NF):
            up = frames_sh[(act, d, fi)].resize((int(W * 1.5), int(H * 1.5)), Image.Resampling.NEAREST)
            bx = 22 + fi * 98
            board.alpha_composite(up, (bx, y0 + 40))
            draw.text((bx + 36, y0 + 22), f"F{fi+1}", fill=(255, 240, 140, 255))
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
    for k, (hx, _) in EXTRA_BREATH_COLORS.items():
        full_pal[k] = hx

    id_to_char = ["."] + list(full_pal.keys())
    char_to_id = {ch: i for i, ch in enumerate(id_to_char)}
    n_colors = len(id_to_char)
    rgba_lut = np.zeros((n_colors, 4), dtype=np.uint8)
    for i in range(1, n_colors):
        rgba_lut[i] = hex_to_rgba(full_pal[id_to_char[i]])

    priority_ids = {char_to_id[k] for k in ("k", "D", "m", "B", "I", "d", "b") if k in char_to_id}
    prep_masters = {vname: PreparedMaster(vname, g, char_to_id) for vname, g in raw_masters.items()}

    # Mandatory parts segmentation preview (4x)
    render_parts_preview(prep_masters).save(PREV_DIR / "parts_preview_4x.png")

    actions = [
        ("idle",        [85, 85, 85, 85, 85, 85, 85, 85, 85, 85, 75, 85]),
        ("walk",        [70] * NF),
        ("fly",         [60] * NF),
        ("roar_flare",  [72] * NF),
        ("fire_breath", [75, 70, 65, 65, 65, 70, 70, 70, 70, 70, 75, 80]),
    ]
    rig_layers = ["tail", "legs_far", "body", "legs_near", "head", "fx_breath"]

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

    # Save standalone 1x hero PNG (40x38) + 8-dir 1x turnaround strip (512x64)
    hero_grid = raw_masters["left"]
    hero_tight = Image.new("RGBA", (len(hero_grid[0]), len(hero_grid)), (0, 0, 0, 0))
    hp = hero_tight.load()
    for y, row in enumerate(hero_grid):
        for x, ch in enumerate(row):
            if ch != ".":
                hp[x, y] = hex_to_rgba(full_pal[ch])
    hero_tight.save(OUT_DIR / "crt003_eastern_dragon_40x38_1x.png")

    turn8 = Image.new("RGBA", (W * 8, H), (0, 0, 0, 0))
    for i, d in enumerate(DIRS8):
        turn8.paste(frames_clean[("idle", d, 0)], (i * W, 0))
    turn8.save(OUT_DIR / "crt003_eastern_dragon_turnaround_8dir_1x.png")

    # 1. Master 64x64 clean binary-alpha spritesheet (12 cols x 40 rows = 480 frames, 768x2560) + JSON
    sheet_path = OUT_DIR / "crt003_eastern_dragon_sheet.png"
    export_spritesheet(doc_clean, sheet_path, cols=NF, scale=1, json_format="aseprite")

    # 2. Master spritesheet WITH translucent SE ground shadow baked
    sh_sheet = Image.new("RGBA", (W * NF, H * 40), (0, 0, 0, 0))
    row = 0
    for act, _ in actions:
        for d in DIRS8:
            for fi in range(NF):
                sh_sheet.paste(frames_sh[(act, d, fi)], (fi * W, row * H))
            row += 1
    sh_sheet.save(OUT_DIR / "crt003_eastern_dragon_with_shadow_sheet.png")

    # 2b. Dedicated drop-in 8-dir WALK and FLY sheets (clean + shadow, 768x512)
    for act_name in ("walk", "fly"):
        s_clean = Image.new("RGBA", (W * NF, H * 8), (0, 0, 0, 0))
        s_sh = Image.new("RGBA", (W * NF, H * 8), (0, 0, 0, 0))
        for r_i, d in enumerate(DIRS8):
            for fi in range(NF):
                s_clean.paste(frames_clean[(act_name, d, fi)], (fi * W, r_i * H))
                s_sh.paste(frames_sh[(act_name, d, fi)], (fi * W, r_i * H))
        s_clean.save(OUT_DIR / f"crt003_eastern_dragon_{act_name}_8dir.png")
        s_sh.save(OUT_DIR / f"crt003_eastern_dragon_{act_name}_8dir_shadow.png")

    # 3. Native .aseprite binary (7 layers, 40 tags, 480 frames!)
    export_aseprite(ase_doc, OUT_DIR / "crt003_eastern_dragon.aseprite")

    # 4. Godot 4 .tres SpriteFrames (40 animations x 12 frames!)
    export_godot_spriteframes(sheet_path, sheet_path.with_suffix(".json"), OUT_DIR / "crt003_eastern_dragon.tres")

    # 5. Per-layer sheets (fix manifest paths to relative filenames!)
    export_per_layer_sheets(ase_doc, LAYER_DIR, cols=NF)
    manifest_p = LAYER_DIR / "layers_manifest.json"
    if manifest_p.is_file():
        mdata = json.loads(manifest_p.read_text(encoding="utf-8"))
        for layer in mdata.get("layers", []):
            for k in ("sheet", "metadata"):
                if k in layer:
                    layer[k] = Path(layer[k]).name
        manifest_p.write_text(json.dumps(mdata, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # 6. Variants: Imperial Gold (Hoàng Long) & Crimson Cloud (Xích Long) — all 480 frames!
    variant_maps = {
        "imperial_gold": {
            "#64c4ae": "#f5d76e", "#48a391": "#dfb045", "#31827a": "#bd882c",
            "#215d5e": "#8f5e1e", "#143b42": "#5c3912",
            "#e5c36c": "#f2e5bd", "#be8d42": "#d1ba86", "#85572c": "#9c8152",
            "#9ef7ff": "#ffe27a", "#3fc4eb": "#f59d2a", "#2073ba": "#c9441e",
        },
        "crimson_cloud": {
            "#64c4ae": "#dc6047", "#48a391": "#bc3f33", "#31827a": "#982b2a",
            "#215d5e": "#701d24", "#143b42": "#4a121c",
            "#de5e44": "#f2cf72", "#b53a35": "#cc9d3e", "#7a222b": "#8f6424",
            "#9ef7ff": "#f7c74a", "#3fc4eb": "#ef6b27", "#2073ba": "#b82e18",
        },
    }
    base_arr = np.array(Image.open(sheet_path).convert("RGBA"))
    variants_preview = {"azure_jade": frames_sh[("idle", "down", 0)]}
    for vname, cmap in variant_maps.items():
        varr = base_arr.copy()
        for src_hx, dst_hx in cmap.items():
            sr, sg, sb, sa = hex_to_rgba(src_hx)
            dr, dg, db, da = hex_to_rgba(dst_hx)
            m = (base_arr[:, :, 0] == sr) & (base_arr[:, :, 1] == sg) & (base_arr[:, :, 2] == sb) & (base_arr[:, :, 3] == sa)
            varr[m] = (dr, dg, db, da)
        vimg = Image.fromarray(varr, mode="RGBA")
        vimg.save(VAR_DIR / f"crt003_eastern_dragon_var_{vname}_sheet.png")
        variants_preview[vname] = vimg.crop((0, 0, W, H))

    # 7. Transparent animated GIFs (40 individual 3x GIFs + combined 8-dir serpentine fly showcase GIF)
    for act, durs in actions:
        for d in DIRS8:
            export_gif(
                [frames_clean[(act, d, i)] for i in range(NF)],
                GIF_DIR / f"crt003_eastern_dragon_{act}_{d}.gif",
                durations_ms=durs,
                scale=3,
            )

    showcase_seq = []
    showcase_durs = []
    for d in DIRS8:
        for fi in range(NF):
            showcase_seq.append(frames_clean[("fly", d, fi)])
            showcase_durs.append(60)
    export_gif(showcase_seq, GIF_DIR / "crt003_eastern_dragon_8dir_fly_showcase.gif", durations_ms=showcase_durs, scale=3)

    # 8. Preview boards
    doc_clean.preview_image(scale=1, cols=NF, grid=False, labels=False).save(PREV_DIR / "contact_sheet_8dir.png")
    build_movement_review_board(frames_sh).save(PREV_DIR / "movement_review_board.png")
    build_showcase_8dir_board(frames_sh, variants_preview).save(PREV_DIR / "showcase_board_8dir.png")

    # 9. Automated PixelForge QA across ALL 40 action x direction clips
    qa_sheet = audit_image(Image.open(sheet_path), grid_size=1, max_colors=20)
    anim_issues = {}
    for act, _ in actions:
        for d in DIRS8:
            res = audit_animation([frames_clean[(act, d, i)] for i in range(NF)])
            if not res.get("clean", False):
                anim_issues[f"{act}_{d}"] = res
    print(json.dumps({
        "canvas": f"{W}x{H}",
        "directions": len(DIRS8),
        "frames_per_action": NF,
        "frames": len(doc_clean.frames),
        "palette_colors_used": len(doc_clean.used_colors()),
        "layers": ["shadow"] + rig_layers,
        "sheet_qa": qa_sheet,
        "all_40_anims_clean": len(anim_issues) == 0,
        "anim_issues": anim_issues,
    }, indent=2))


if __name__ == "__main__":
    main()
