#!/usr/bin/env python3
"""VuLivingWorld Animated Water Terrain Tileset Builder (Dual-Grid v2.0) — til002_water_river_sea_v1.

Top-down 3/4 borderless micro-pixel animated water tileset at 1 pixel = 30 cm (16x16 tile = 4.8m x 4.8m).
Universal Multi-Layer Dual-Grid + Animated Shore Foam architecture:
  Atlas size: 512 x 128 px (4 animation frames side-by-side x [8 cols x 8 rows = 64 tiles per frame] = 256 tile-frames):
    Row 0      (0..7):   water_surfaces (0..1 shallow turquoise, 2..3 calm lake, 4..5 deep sea, 6 alpha lily pads, 7 alpha river stones)
    Row 1      (8..15):  river_currents (8..11 directional N/E/S/W 4px/frame, 12..13 rapids V/H, 14 river bend eddy, 15 ocean whitecap)
    Rows 2..3  (16..31): shallow_dual (16-tile 4-corner Dual-Grid TL=1,TR=2,BR=4,BL=8, TRANSPARENT alpha — bathymetry over deep sea!)
    Rows 4..5  (32..47): shore_foam_dual (16-tile 4-corner Dual-Grid where bit=1 is LAND, TRANSPARENT alpha — universal animated foam/ice rim around ANY land biome!)
    Rows 6..7  (48..63): lake_dual (16-tile 4-corner Dual-Grid, TRANSPARENT alpha — cerulean lake / winter glacial ice shelf!)

4 Seasonal Variants (25 locked hue-shifted colors each, ZERO #000000, exact G0..G4 & D0..D4 match til001):
  summer (default), spring, autumn, winter (frozen translucent river/shore ice + dark arctic open sea!)
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw

WORKSPACE = Path(__file__).resolve().parents[4]
PIXELFORGE_ROOT = next(
    p / "skills" / "pixelforge"
    for p in Path(__file__).resolve().parents
    if (p / "skills" / "pixelforge").is_dir()
)
sys.path.insert(0, str(PIXELFORGE_ROOT))

from engine import SpriteDocument, hex_to_rgba
from engine.exporters import export_aseprite
from engine.qa import audit_image

OUT_DIR = WORKSPACE / "assets" / "tiles" / "til002_water_river_sea_v1"
TIL001_DIR = WORKSPACE / "assets" / "tiles" / "til001_plains_grass_savanna_v1"
V1_CHR_DIR = WORKSPACE / "assets" / "characters" / "chr001_human_male_v1"
PREV_DIR = OUT_DIR / "previews"
VAR_DIR = OUT_DIR / "variants"

TILE = 16
COLS = 8
ROWS = 8
ANIM_FRAMES = 4
FRAME_W = COLS * TILE         # 128
FRAME_H = ROWS * TILE         # 128
ATLAS_W = FRAME_W * ANIM_FRAMES  # 512
ATLAS_H = FRAME_H             # 128
FRAME_DUR_MS = 260

SEASON_PALETTES = {
    "summer": {
        "label": "Mùa Hạ (Mặc định · nước ngọc lam & biển sâu)",
        "colors": {
            "G0": "#7aa556", "G1": "#5c844a", "G2": "#507544", "G3": "#41633d", "G4": "#2d4832",
            "D0": "#d1ba8b", "D1": "#b69969", "D2": "#977b50", "D3": "#785e3c", "D4": "#564129",
            "B0": "#3b2c1d",
            "W0": "#a5ebe3", "W1": "#68c7c7", "W2": "#45a4b5", "W3": "#3180a4",
            "W4": "#24618d", "W5": "#1c4976", "W6": "#14345a",
            "F0": "#eff9fa", "F1": "#c4e5e8",
            "S0": "#c0beb4", "S1": "#848a89", "S2": "#4d595d",
            "P0": "#f3a8b8", "P1": "#efc958", "P2": "#d66f5a",
        },
    },
    "spring": {
        "label": "Mùa Xuân (Nước suối trong & hoa sen sớm)",
        "colors": {
            "G0": "#8ec060", "G1": "#6b9c4f", "G2": "#5b8949", "G3": "#4a7342", "G4": "#315435",
            "D0": "#d4bf92", "D1": "#b89f72", "D2": "#9a8057", "D3": "#7d6543", "D4": "#5c472e",
            "B0": "#3d2d1e",
            "W0": "#b4f2e8", "W1": "#74d4ce", "W2": "#4eb2be", "W3": "#368dad",
            "W4": "#286b95", "W5": "#1e517c", "W6": "#153a60",
            "F0": "#f4fcfd", "F1": "#cbecee",
            "S0": "#c6c4ba", "S1": "#898f8e", "S2": "#505d61",
            "P0": "#f7b3cc", "P1": "#f4d762", "P2": "#e07e78",
        },
    },
    "autumn": {
        "label": "Mùa Thu (Nước lam trầm & lá vàng trôi)",
        "colors": {
            "G0": "#ab984f", "G1": "#897b3f", "G2": "#796d38", "G3": "#645a30", "G4": "#453e22",
            "D0": "#caad7d", "D1": "#ae9062", "D2": "#90734a", "D3": "#765b3a", "D4": "#553f27",
            "B0": "#382819",
            "W0": "#a5d8d6", "W1": "#67aeb2", "W2": "#488c9c", "W3": "#346e88",
            "W4": "#275473", "W5": "#1e405e", "W6": "#162d47",
            "F0": "#ebf3f4", "F1": "#bfd9dc",
            "S0": "#bbb6aa", "S1": "#818482", "S2": "#4c5457",
            "P0": "#f0c86a", "P1": "#df7f3a", "P2": "#b84834",
        },
    },
    "winter": {
        "label": "Mùa Đông (Sông bờ đóng băng & biển Bắc cực)",
        "colors": {
            "G0": "#edf4fc", "G1": "#d9e6f4", "G2": "#c6d6e8", "G3": "#a6bbd6", "G4": "#758fb3",
            "D0": "#c4b49c", "D1": "#a89780", "D2": "#8b7a66", "D3": "#6f604e", "D4": "#544739",
            "B0": "#3b322b",
            "W0": "#e4f5fc", "W1": "#a9d6eb", "W2": "#84b9d6", "W3": "#5d8fb5",
            "W4": "#3c6991", "W5": "#23466d", "W6": "#152f4f",
            "F0": "#f8fdff", "F1": "#c9ebfa",
            "S0": "#aeb9c7", "S1": "#748294", "S2": "#435061",
            "P0": "#c87272", "P1": "#d9b778", "P2": "#87b5e0",
        },
    },
}


def hhash(x: int, y: int, seed: int = 0) -> int:
    n = (x * 374761393 + y * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return n ^ (n >> 16)


def make_grid(fill: str | None = "W1") -> list[list[str | None]]:
    return [[fill for _ in range(TILE)] for _ in range(TILE)]


def put(g: list[list[str | None]], x: int, y: int, col: str | None, wrap: bool = True) -> None:
    if wrap:
        g[y % TILE][x % TILE] = col
    elif 0 <= x < TILE and 0 <= y < TILE:
        g[y][x] = col


def dual_grid_sdf(mask: int, x: int, y: int, wave_amp: float = 0.036) -> float:
    """Identical shared Dual-Grid SDF matching til001 & til003 pixel-for-pixel!"""
    u = (x + 0.5) / TILE
    v = (y + 0.5) / TILE
    if mask == 0:  return -1.0
    if mask == 15: return 1.0
    if mask == 3:  return (0.5 - v) + wave_amp * math.sin(math.tau * u)
    if mask == 12: return (v - 0.5) + wave_amp * math.sin(math.tau * u)
    if mask == 9:  return (0.5 - u) + wave_amp * math.sin(math.tau * v)
    if mask == 6:  return (u - 0.5) + wave_amp * math.sin(math.tau * v)
    if mask == 1:  return (0.5 - math.hypot(u, v)) + wave_amp * 0.65 * math.sin(4.0 * math.atan2(v, u))
    if mask == 2:  return (0.5 - math.hypot(1.0 - u, v)) + wave_amp * 0.65 * math.sin(4.0 * math.atan2(v, 1.0 - u))
    if mask == 4:  return (0.5 - math.hypot(1.0 - u, 1.0 - v)) + wave_amp * 0.65 * math.sin(4.0 * math.atan2(1.0 - v, 1.0 - u))
    if mask == 8:  return (0.5 - math.hypot(u, 1.0 - v)) + wave_amp * 0.65 * math.sin(4.0 * math.atan2(1.0 - v, u))
    if mask == 14: return (math.hypot(u, v) - 0.5) - wave_amp * 0.65 * math.sin(4.0 * math.atan2(v, u))
    if mask == 13: return (math.hypot(1.0 - u, v) - 0.5) - wave_amp * 0.65 * math.sin(4.0 * math.atan2(v, 1.0 - u))
    if mask == 11: return (math.hypot(1.0 - u, 1.0 - v) - 0.5) - wave_amp * 0.65 * math.sin(4.0 * math.atan2(1.0 - v, 1.0 - u))
    if mask == 7:  return (math.hypot(u, 1.0 - v) - 0.5) - wave_amp * 0.65 * math.sin(4.0 * math.atan2(1.0 - v, u))
    if mask == 5:  return max(0.5 - math.hypot(u, v), 0.5 - math.hypot(1.0 - u, 1.0 - v))
    if mask == 10: return max(0.5 - math.hypot(1.0 - u, v), 0.5 - math.hypot(u, 1.0 - v))
    return -1.0


def draw_h_ripple(g: list[list[str | None]], x: int, y: int, length: int, hi: str, sh: str | None = None, glint: str | None = None) -> None:
    for i in range(length):
        col = glint if (glint and i == length // 2) else hi
        put(g, x + i, y, col, wrap=True)
    if sh:
        for i in range(1, max(2, length - 1)):
            put(g, x + i, y + 1, sh, wrap=True)


# ---------------------------------------------------------------------------
# Row 0: Water Surfaces (0..5 opaque, 6..7 transparent overlays!)
# ---------------------------------------------------------------------------

def build_shallow_water(variant: int, frame: int, winter: bool = False) -> list[list[str | None]]:
    if winter:
        g = make_grid("W1")
        for y in range(TILE):
            for x in range(TILE):
                diag = (x + y) % 16
                if diag in (3, 4) and (x - y) % 4 != 0:
                    g[y][x] = "W0"
                elif diag == 12 and (x + y * 2) % 3 == 0:
                    g[y][x] = "W2"
        if variant == 0:
            if frame in (0, 1):
                put(g, 5, 5, "F0", False); put(g, 6, 5, "W0", False)
            put(g, 10, 11, "W2", False); put(g, 11, 11, "W2", False); put(g, 12, 12, "W2", False)
        else:
            if frame in (2, 3):
                put(g, 10, 4, "F0", False); put(g, 11, 4, "W0", False)
            put(g, 4, 10, "W2", False); put(g, 5, 11, "W2", False); put(g, 6, 11, "W2", False)
        return g

    g = make_grid("W1")
    dx = frame * 2
    phase = (frame / ANIM_FRAMES) * math.tau
    for y in range(TILE):
        for x in range(TILE):
            hwave = math.sin((y / TILE) * math.tau * 2.0 + 0.5 * math.sin((x / TILE) * math.tau - phase))
            if hwave < -0.58:
                g[y][x] = "W2"
    draw_h_ripple(g, (2 + dx) % TILE, 2, 5, "W0", "W2", "F1" if frame in (0, 1) else None)
    draw_h_ripple(g, (10 + dx) % TILE, 6, 4, "W0", None, None)
    draw_h_ripple(g, (4 + dx) % TILE, 10, 5, "W0", "W2", "F1" if frame in (2, 3) else None)
    draw_h_ripple(g, (12 + dx) % TILE, 14, 4, "W0", None, None)
    if variant == 1:
        gx = 5 + (frame % 3) * 2
        put(g, gx, 7, "F0", False); put(g, gx + 1, 7, "W0", False)
    return g


def build_lake_water(variant: int, frame: int, winter: bool = False) -> list[list[str | None]]:
    if winter:
        g = make_grid("W2")
        for y in range(TILE):
            for x in range(TILE):
                diag = (x + y * 2) % 16
                if diag in (3, 4) and (x % 3 != 0):
                    g[y][x] = "W1"
                elif diag == 12:
                    g[y][x] = "W3"
        gx = 4 + (frame * 2) % 8 if variant == 0 else 7 + (frame * 2) % 6
        gy = 5 if variant == 0 else 10
        put(g, gx, gy, "W0", False); put(g, gx + 1, gy, "F1", False)
        return g

    g = make_grid("W3")
    phase = (frame / ANIM_FRAMES) * math.tau
    dx = frame * 2
    for y in range(TILE):
        for x in range(TILE):
            hwave = math.sin((y / TILE) * math.tau * 2.0 + 0.6 * math.cos((x / TILE) * math.tau - phase))
            if hwave < -0.62:
                g[y][x] = "W4"
    draw_h_ripple(g, (1 + dx) % TILE, 3, 5, "W2", "W4", "W0" if frame in (0, 2) else "W1")
    draw_h_ripple(g, (9 + dx) % TILE, 7, 4, "W2", None, "W1")
    draw_h_ripple(g, (3 + dx) % TILE, 11, 5, "W2", "W4", "W0" if frame in (1, 3) else "W1")
    draw_h_ripple(g, (11 + dx) % TILE, 15, 4, "W2", None, None)
    if variant == 1:
        sx = 4 + (frame * 2) % 7
        put(g, sx, 6, "W0", False); put(g, sx + 1, 6, "W1", False)
    return g


def build_deep_sea(variant: int, frame: int, winter: bool = False) -> list[list[str | None]]:
    g = make_grid("W5")
    phase = (frame / ANIM_FRAMES) * math.tau
    dx = frame * 2
    for y in range(TILE):
        for x in range(TILE):
            swell = math.sin((y / TILE) * math.tau * 2.0 + 0.65 * math.sin((x / TILE) * math.tau - phase))
            if swell > 0.56:
                g[y][x] = "W4"
            elif swell < -0.52:
                g[y][x] = "W6"
    hi = "W3" if not winter else "W2"
    glint = ("W2" if variant == 0 else "W1") if not winter else ("W1" if variant == 0 else "W0")
    draw_h_ripple(g, (2 + dx) % TILE, 3, 5, hi, "W6", glint)
    draw_h_ripple(g, (10 + dx) % TILE, 11, 5, hi, "W6", glint if frame % 2 == 0 else hi)
    return g


def build_lily_pads_overlay(frame: int, winter: bool = False) -> list[list[str | None]]:
    """TRANSPARENT overlay: bobbing lily pads & lotus (floats over Shallow Water, Lake, or Swamp Bog!)."""
    g = make_grid(None)
    bob = 1 if frame in (1, 2) else 0
    if winter:
        for dx, dy, col in [
            (0, 0, "G4"), (1, 0, "P0"), (2, 0, "G4"),
            (0, 1, "W3"), (1, 1, "W2"), (2, 1, "W3"),
            (5, 4, "P1"), (6, 4, "P0"), (5, 5, "W3"), (6, 5, "W3"),
        ]:
            put(g, 4 + dx, 5 + dy, col, False)
        return g

    pad_y = 4 + bob
    for dx, dy, col in [
        (1, 0, "G0"), (2, 0, "G0"), (3, 0, "G1"),
        (0, 1, "G0"), (1, 1, "G1"), (2, 1, "P0"), (3, 1, "G2"), (4, 1, "G2"),
        (0, 2, "G1"), (1, 2, "G2"), (2, 2, "P1"), (3, 2, "G3"),
        (1, 3, "G3"), (2, 3, "G3"), (3, 3, "W3"),
        (1, 4, "W3"), (2, 4, "W3"),
    ]:
        put(g, 3 + dx, pad_y + dy, col, False)
    pad2_y = 10 + (1 - bob)
    for dx, dy, col in [
        (0, 0, "G0"), (1, 0, "G1"),
        (0, 1, "G2"), (1, 1, "G3"), (2, 1, "G2"),
        (1, 2, "W3"), (2, 2, "W3"),
    ]:
        put(g, 10 + dx, pad2_y + dy, col, False)
    return g


def build_submerged_stones_overlay(frame: int, winter: bool = False) -> list[list[str | None]]:
    """TRANSPARENT overlay: river boulders with animated foam ring (sits over Shallow Water, River, or Lake!)."""
    g = make_grid(None)
    for dx, dy, col in [
        (1, 0, "S0"), (2, 0, "S0"),
        (0, 1, "S0"), (1, 1, "S1"), (2, 1, "S1"), (3, 1, "S2"),
        (0, 2, "S1"), (1, 2, "S2"), (2, 2, "S2"), (3, 2, "W3"),
    ]:
        put(g, 5 + dx, 5 + dy, col, False)
    if winter:
        put(g, 4, 6, "F0", False); put(g, 5, 8, "F1", False); put(g, 6, 8, "F1", False)
    else:
        if frame % 2 == 0:
            put(g, 4, 6, "F0", False); put(g, 4, 7, "F1", False)
            put(g, 6, 8, "F0", False); put(g, 7, 8, "F1", False)
        else:
            put(g, 4, 7, "F1", False); put(g, 5, 8, "F0", False)
            put(g, 6, 8, "F1", False); put(g, 7, 8, "F0", False)
    for dx, dy, col in [(0, 0, "W2"), (1, 0, "S2"), (0, 1, "S2"), (1, 1, "W4")]:
        put(g, 11 + dx, 11 + dy, col, False)
    return g


# ---------------------------------------------------------------------------
# Row 1: Directional Flowing Rivers (N/E/S/W), Rapids, River Eddy & Ocean Crest
# ---------------------------------------------------------------------------

def build_river_flow(direction: str, frame: int, winter: bool = False) -> list[list[str | None]]:
    if winter:
        g = build_shallow_water(0, frame, winter=True)
        shift = (frame * 4) % TILE
        for i in range(TILE):
            pos = (i + shift) % TILE
            if direction in ("N", "S"):
                yy = (TILE - 1 - pos) if direction == "N" else pos
                for xx in (6, 7, 8, 9):
                    g[yy][xx] = "W3" if xx in (7, 8) else "W2"
                if i % 6 == 0:
                    g[yy][7] = "W0"; g[yy][8] = "F1"
            else:
                xx = (TILE - 1 - pos) if direction == "W" else pos
                for yy in (6, 7, 8, 9):
                    g[yy][xx] = "W3" if yy in (7, 8) else "W2"
                if i % 6 == 0:
                    g[7][xx] = "W0"; g[8][xx] = "F1"
        return g

    # Exact W1 anchor tone matching shallow_water -> ZERO seam where rivers meet bays/lakes!
    g = make_grid("W1")
    shift = (frame * 4) % TILE
    for y in range(TILE):
        for x in range(TILE):
            if direction == "E":   u, v = (x - shift) % TILE, y
            elif direction == "W": u, v = (x + shift) % TILE, y
            elif direction == "S": u, v = (y - shift) % TILE, x
            else:                  u, v = (y + shift) % TILE, x
            band = math.sin((v / TILE) * math.tau + 0.55 * math.sin((u / TILE) * math.tau))
            if band < -0.25:
                g[y][x] = "W2"
            if (v == 2 and u in (1, 2, 3, 4)) or (v == 10 and u in (9, 10, 11, 12)):
                g[y][x] = "W0" if u in (2, 3, 10, 11) else "F1"
            elif (v == 6 and u in (7, 8, 9)) or (v == 14 and u in (14, 15, 0)):
                g[y][x] = "F0" if u in (8, 15) else "W0"
    return g


def build_rapids(variant: int, frame: int, winter: bool = False) -> list[list[str | None]]:
    g = build_river_flow("S" if variant == 0 else "E", frame, winter=winter)
    rocks = [(3, 4), (10, 9)] if variant == 0 else [(4, 9), (10, 3)]
    for rx, ry in rocks:
        put(g, rx, ry, "S0", False); put(g, rx + 1, ry, "S0", False)
        put(g, rx, ry + 1, "S1", False); put(g, rx + 1, ry + 1, "S2", False); put(g, rx + 2, ry + 1, "S2", False)
        s_off = (frame % 2)
        if variant == 0:
            put(g, rx - 1, ry + 1, "F0", False)
            put(g, rx, ry + 2, "F0", False); put(g, rx + 1, ry + 2, "F0", False)
            put(g, rx + s_off, ry + 3, "F1", False); put(g, rx + 1 + s_off, ry + 3, "W0", False)
        else:
            put(g, rx + 2, ry, "F0", False)
            put(g, rx + 3, ry + s_off, "F0", False); put(g, rx + 3, ry + 1, "F1", False)
            put(g, rx + 4, ry + 1, "W0", False)
    return g


def build_river_eddy(frame: int, winter: bool = False) -> list[list[str | None]]:
    """Tile 14: Gentle airy river bend current (W1 anchor matching river & shallow water, zero whirlpool artifact!)."""
    g = build_shallow_water(0, frame, winter=winter)
    if winter:
        put(g, 7, 7, "W2", False); put(g, 8, 7, "W2", False); put(g, 7, 8, "W2", False); put(g, 8, 8, "W2", False)
        return g
    # Subtle animated diagonal current shimmer arcs for smooth river bends & confluences
    s = (frame * 2) % 6
    for dx, dy, col in [
        (0, 0, "W0"), (1, 0, "F1"), (2, 1, "W0"), (3, 1, "W2"),
        (5, 4, "W0"), (6, 4, "F0"), (7, 5, "W0"),
    ]:
        put(g, (3 + dx + s) % TILE, (4 + dy + (frame % 2)) % TILE, col, True)
    return g


def build_wave_crest(frame: int, winter: bool = False) -> list[list[str | None]]:
    """Tile 15: Deep ocean tile with animated breaking whitecap crest."""
    g = build_deep_sea(1, frame, winter=winter)
    shift = (frame * 2) % 8
    y0 = 4 + (frame % 2)
    x0 = 3 + shift // 2
    for dx, dy, col in [
        (0, 1, "W1"), (1, 0, "F1"), (2, 0, "F0"), (3, 0, "F0"), (4, 0, "F1"), (5, 1, "W1"),
        (1, 1, "W0"), (2, 1, "W0"), (3, 1, "W1"), (4, 1, "W2"),
        (2, 2, "W5"), (3, 2, "W5"),
    ]:
        if 1 <= x0 + dx <= 14 and 1 <= y0 + dy <= 14:
            put(g, x0 + dx, y0 + dy, col, False)
    x1 = 10 - shift // 2
    y1 = 11 - (frame % 2)
    for dx, col in [(0, "W0"), (1, "F1"), (2, "W0")]:
        if 1 <= x1 + dx <= 14:
            put(g, x1 + dx, y1, col, False)
    return g


# ---------------------------------------------------------------------------
# Rows 2..3: Shallow Turquoise Dual-Grid (TRANSPARENT alpha over Deep Sea!)
# ---------------------------------------------------------------------------

def build_shallow_dual(mask: int, frame: int, winter: bool = False) -> list[list[str | None]]:
    if mask == 0:
        return make_grid(None)
    shallow = build_shallow_water(mask % 2, frame, winter=winter)
    if mask == 15:
        return shallow

    g = make_grid(None)
    phase = (frame / ANIM_FRAMES) * math.tau
    for y in range(TILE):
        for x in range(TILE):
            d = dual_grid_sdf(mask, x, y, wave_amp=0.036)
            if d <= 0.0:
                continue
            if winter:
                # Crisp glacial ice shelf edge meeting dark Arctic sea!
                if d < 0.08:
                    g[y][x] = "W3" if (x + y) % 3 == 0 else "W2"
                elif d < 0.16:
                    g[y][x] = "F0" if (x + y) % 3 != 0 else "W0"
                else:
                    g[y][x] = shallow[y][x]
            else:
                # Smooth 3-tier bathymetry fade (W4 -> W3 -> W2 -> shallow turquoise W1)
                ripple = 0.025 * math.sin((x + y) * 0.7 + phase)
                dd = d + ripple
                if d < 0.07:
                    g[y][x] = "W4"
                elif dd < 0.15:
                    g[y][x] = "W3"
                elif dd < 0.24:
                    g[y][x] = "W2"
                else:
                    g[y][x] = shallow[y][x]
    return g


# ---------------------------------------------------------------------------
# Rows 4..5: Universal Animated Shore Foam Dual-Grid (bit=1 is LAND, drawn on water side!)
# ---------------------------------------------------------------------------

def build_shore_foam_dual(mask: int, frame: int, winter: bool = False) -> list[list[str | None]]:
    """TRANSPARENT universal animated shore foam & wet waterline hugging ANY land Dual-Grid contour!
    Bits TL=1, TR=2, BR=4, BL=8 denote LAND. Drawn RIGHT BEFORE land Dual-Grid layers:
    the land edge covers sdf > 0, leaving a crisp waterline + breathing animated foam on sdf <= 0!
    """
    if mask == 0 or mask == 15:
        return make_grid(None)

    g = make_grid(None)
    sdf = [[dual_grid_sdf(mask, x, y, wave_amp=0.036) for x in range(TILE)] for y in range(TILE)]
    # Gentle breathing foam pulse (zero in winter when frozen!)
    breath = 0.0 if winter else 0.036 * math.sin((frame / ANIM_FRAMES) * math.tau)
    outer_limit = -0.18 - breath

    for y in range(TILE):
        for x in range(TILE):
            d = sdf[y][x]
            # Cover water band outside land (-0.18..0) AND 1px tuck inside land (+0.05) so zero gap!
            if d > 0.055 or d < outer_limit:
                continue
            # Check whether land lies to the North (water is South -> deeper shadow reflection!)
            d_north = sdf[max(0, y - 1)][x] if y > 0 else dual_grid_sdf(mask, x, -1, wave_amp=0.036)
            land_is_north = d_north > d + 0.015

            if winter:
                # Frosted glacial shore-ice collar clinging to every coastline!
                if d >= -0.04:
                    g[y][x] = "F0" if (x + y) % 3 != 0 else "W0"
                elif d >= -0.11:
                    g[y][x] = "W0" if (x + y) % 2 == 0 else "F1"
                else:
                    g[y][x] = "W2"
            else:
                if d >= -0.055:
                    # Wet dark waterline & bank reflection right beneath land lip
                    g[y][x] = "B0" if (land_is_north and d >= -0.025) else ("W3" if land_is_north else "F0")
                elif d >= -0.125 - breath * 0.7:
                    # Crisp animated lapping sea foam!
                    shimmer = (x + y + frame) % 4
                    g[y][x] = "F0" if shimmer != 0 else "F1"
                else:
                    # Soft outer bubble halo transitioning into water
                    g[y][x] = "F1" if (x + y + frame) % 2 == 0 else "W0"
    return g


# ---------------------------------------------------------------------------
# Rows 6..7: Calm Lake / Winter Ice Dual-Grid (TRANSPARENT alpha!)
# ---------------------------------------------------------------------------

def build_lake_dual(mask: int, frame: int, winter: bool = False) -> list[list[str | None]]:
    if mask == 0:
        return make_grid(None)
    lake = build_lake_water(mask % 2, frame, winter=winter)
    if mask == 15:
        return lake

    g = make_grid(None)
    for y in range(TILE):
        for x in range(TILE):
            d = dual_grid_sdf(mask, x, y, wave_amp=0.036)
            if d <= 0.0:
                continue
            if winter:
                if d < 0.08:
                    g[y][x] = "W4"
                elif d < 0.15:
                    g[y][x] = "W0" if (x + y) % 2 == 0 else "W1"
                else:
                    g[y][x] = lake[y][x]
            else:
                if d < 0.09:
                    g[y][x] = "W4"
                else:
                    g[y][x] = lake[y][x]
    return g


# ---------------------------------------------------------------------------
# Assemble 4-Frame Animated Atlas (512 x 128 = 4 x [8x8])
# ---------------------------------------------------------------------------

def build_season_atlas(season: str) -> tuple[Image.Image, list[Image.Image], list[tuple[str, int, int]]]:
    winter = (season == "winter")
    pal = {k: hex_to_rgba(v) for k, v in SEASON_PALETTES[season]["colors"].items()}
    tags = [
        ("water_surfaces", 0, 7),
        ("river_currents", 8, 15),
        ("shallow_dual", 16, 31),
        ("shore_foam_dual", 32, 47),
        ("lake_dual", 48, 63),
    ]

    full_atlas = Image.new("RGBA", (ATLAS_W, ATLAS_H), (0, 0, 0, 0))
    frame_imgs: list[Image.Image] = []

    for f in range(ANIM_FRAMES):
        grids: list[list[list[str | None]]] = []
        grids.extend([
            build_shallow_water(0, f, winter),
            build_shallow_water(1, f, winter),
            build_lake_water(0, f, winter),
            build_lake_water(1, f, winter),
            build_deep_sea(0, f, winter),
            build_deep_sea(1, f, winter),
            build_lily_pads_overlay(f, winter),
            build_submerged_stones_overlay(f, winter),
        ])
        grids.extend([
            build_river_flow("N", f, winter),
            build_river_flow("E", f, winter),
            build_river_flow("S", f, winter),
            build_river_flow("W", f, winter),
            build_rapids(0, f, winter),
            build_rapids(1, f, winter),
            build_river_eddy(f, winter),
            build_wave_crest(f, winter),
        ])
        grids.extend([build_shallow_dual(m, f, winter) for m in range(16)])
        grids.extend([build_shore_foam_dual(m, f, winter) for m in range(16)])
        grids.extend([build_lake_dual(m, f, winter) for m in range(16)])
        assert len(grids) == COLS * ROWS == 64

        fimg = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
        px = fimg.load()
        for idx, grid in enumerate(grids):
            ox = (idx % COLS) * TILE
            oy = (idx // COLS) * TILE
            for y in range(TILE):
                row = grid[y]
                for x in range(TILE):
                    key = row[x]
                    if key is not None:
                        px[ox + x, oy + y] = pal[key]
        frame_imgs.append(fimg)
        full_atlas.paste(fimg, (f * FRAME_W, 0))

    return full_atlas, frame_imgs, tags


def build_aseprite_json(image_name: str, tags: list[tuple[str, int, int]]) -> dict:
    base_names = [
        "shallow_00", "shallow_01", "lake_00", "lake_01",
        "deep_sea_00", "deep_sea_01", "lily_pads_alpha", "submerged_stones_alpha",
        "river_n", "river_e", "river_s", "river_w",
        "rapids_v", "rapids_h", "river_eddy", "wave_crest_deep",
    ]
    for m in range(16): base_names.append(f"shallow_dual_m{m:02d}")
    for m in range(16): base_names.append(f"shore_foam_dual_m{m:02d}")
    for m in range(16): base_names.append(f"lake_dual_m{m:02d}")

    frames = []
    for f in range(ANIM_FRAMES):
        fx_off = f * FRAME_W
        for idx, name in enumerate(base_names):
            c, r = idx % COLS, idx // COLS
            frames.append({
                "filename": f"{name}_f{f}",
                "frame": {"x": fx_off + c * TILE, "y": r * TILE, "w": TILE, "h": TILE},
                "rotated": False,
                "trimmed": False,
                "spriteSourceSize": {"x": 0, "y": 0, "w": TILE, "h": TILE},
                "sourceSize": {"w": TILE, "h": TILE},
                "duration": FRAME_DUR_MS,
            })

    return {
        "frames": frames,
        "meta": {
            "app": "VuLivingWorld PixelForge Animated Water Builder",
            "version": "2.0",
            "image": image_name,
            "format": "RGBA8888",
            "size": {"w": ATLAS_W, "h": ATLAS_H},
            "scale": "1",
            "tile_size": {"w": TILE, "h": TILE},
            "world_scale": "1px=30cm (4.8m x 4.8m per tile)",
            "animation_frames": ANIM_FRAMES,
            "frame_duration_ms": FRAME_DUR_MS,
            "frame_stride_px": FRAME_W,
            "dual_grid_bitmask": "TL=1, TR=2, BR=4, BL=8 (offset -8,-8px; shore_foam bit=1 means LAND)",
            "frameTags": [
                {"name": name, "from": frm, "to": to, "direction": "forward"}
                for name, frm, to in tags
            ],
        },
    }


def write_godot4_tileset_tres(path: Path) -> None:
    lines = [
        '[gd_resource type="TileSet" load_steps=3 format=3]',
        "",
        '[ext_resource type="Texture2D" path="res://til002_water_river_sea_sheet.png" id="1_atlas"]',
        "",
        '[sub_resource type="TileSetAtlasSource" id="TileSetAtlasSource_til002"]',
        'resource_name = "til002_water_river_sea"',
        'texture = ExtResource("1_atlas")',
        "texture_region_size = Vector2i(16, 16)",
    ]
    for r in range(ROWS):
        for c in range(COLS):
            lines.append(f"{c}:{r}/animation_columns = {ANIM_FRAMES}")
            lines.append(f"{c}:{r}/animation_separation = Vector2i({COLS - 1}, 0)")
            lines.append(f"{c}:{r}/animation_speed = {round(1000.0 / FRAME_DUR_MS, 2)}")
            lines.append(f"{c}:{r}/animation_frames_count = {ANIM_FRAMES}")
            for fi in range(ANIM_FRAMES):
                lines.append(f"{c}:{r}/animation_frame_{fi}/duration = {FRAME_DUR_MS / 1000.0}")
            lines.append(f"{c}:{r}/0 = 0")
    lines.extend([
        "",
        "[resource]",
        "tile_size = Vector2i(16, 16)",
        'sources/0 = SubResource("TileSetAtlasSource_til002")',
        "",
    ])
    path.write_text("\n".join(lines), encoding="utf-8")


def write_aseprite_source(frame_imgs: list[Image.Image], palette: dict[str, str], out_path: Path) -> None:
    ase_doc = SpriteDocument(FRAME_W, FRAME_H, default_fps=4)
    ase_doc.palette = [hex_to_rgba(v) for v in palette.values()]
    ase_doc.ensure_rig_layers(["water"])
    for fi in range(ANIM_FRAMES):
        if fi > 0:
            ase_doc.add_frame(copy=False, duration_ms=FRAME_DUR_MS)
        else:
            ase_doc.frames[0].duration_ms = FRAME_DUR_MS
        ase_doc.frames[fi].cels["water"] = frame_imgs[fi].copy()
    ase_doc.tag("water_loop", 1, ANIM_FRAMES)
    export_aseprite(ase_doc, out_path)


# ---------------------------------------------------------------------------
# Previews: True Multi-Layer Dual-Grid Winding River Delta + Island + 4 Seasons!
# ---------------------------------------------------------------------------

def load_til001_season(season: str) -> Image.Image:
    p = (TIL001_DIR / "til001_plains_grass_savanna_sheet.png") if season == "summer" else (
        TIL001_DIR / "variants" / f"til001_plains_grass_savanna_var_{season}_sheet.png"
    )
    return Image.open(p).convert("RGBA")


def compose_water_diorama_frame(water_frame: Image.Image, land_atlas: Image.Image) -> Image.Image:
    """14x8 Dual-Grid River Delta & Island diorama: winding river, curved banks, savanna+sand+grass shores + foam!"""
    mw, mh = 14, 8
    layout = [
        "GGGGGRRGGSSSSS",
        "GGGGRRQGGGSSSS",
        "GGGGGRGGGGGGSS",
        "GGGAAALLGGGGGG",
        "GGAAALLLLLAAGG",
        "GGALLLGLLLLLAG",
        "GLLLLLOOOLLLLG",
        "LLLOOOOOOOOLLL",
    ]
    over = [
        "..............",
        ".........CC...",
        ".........C....",
        ".........C....",
        "..............",
        "..............",
        "..............",
        "..............",
    ]
    prio = {"O": 0, "L": 1, "R": 1, "Q": 1, "A": 2, "S": 3, "G": 4}
    def cell(x: int, y: int) -> str:
        return layout[max(0, min(mh - 1, y))][max(0, min(mw - 1, x))]
    def is_water(ch: str) -> bool:
        return ch in ("O", "L", "R", "Q")
    def wcrop(idx: int) -> Image.Image:
        return water_frame.crop(((idx % 8) * TILE, (idx // 8) * TILE, ((idx % 8) + 1) * TILE, ((idx // 8) + 1) * TILE))
    def lcrop(idx: int) -> Image.Image:
        return land_atlas.crop(((idx % 8) * TILE, (idx // 8) * TILE, ((idx % 8) + 1) * TILE, ((idx // 8) + 1) * TILE))

    out = Image.new("RGBA", (mw * TILE, mh * TILE), (0, 0, 0, 255))

    def stamp_dual(crop_img: Image.Image, dx: int, dy: int) -> None:
        px_x, px_y = dx * TILE - 8, dy * TILE - 8
        sx0, sy0 = max(0, -px_x), max(0, -px_y)
        sx1, sy1 = min(TILE, mw * TILE - px_x), min(TILE, mh * TILE - px_y)
        if sx1 > sx0 and sy1 > sy0:
            out.alpha_composite(crop_img.crop((sx0, sy0, sx1, sy1)), (px_x + sx0, px_y + sy0))

    # 1. Base Deep Sea
    for y in range(mh):
        for x in range(mw):
            h = hhash(x, y, 71)
            out.paste(wcrop(15 if h % 9 == 0 else (4 + h % 2)), (x * TILE, y * TILE))

    # 2. Shallow Water Dual-Grid (prio >= 1)
    for dy in range(mh + 1):
        for dx in range(mw + 1):
            cs = [(dx - 1, dy - 1), (dx, dy - 1), (dx, dy), (dx - 1, dy)]
            if not any(prio[cell(*c)] >= 1 for c in cs):
                continue
            m = sum((1 << i) for i, c in enumerate(cs) if prio[cell(*c)] >= 1)
            if m == 15:
                stamp_dual(wcrop(hhash(dx, dy, 19) % 2), dx, dy)
            elif m:
                stamp_dual(wcrop(16 + m), dx, dy)

    # 3. Directional Flowing River (R) & Rapids (Q) + Floating Lily Pads / Stones on water cells
    for y in range(mh):
        for x in range(mw):
            ch = cell(x, y)
            if ch == "R":
                rn = cell(x, y - 1) in ("R", "Q")
                rs = cell(x, y + 1) in ("R", "Q")
                re = cell(x + 1, y) in ("R", "Q")
                rw = cell(x - 1, y) in ("R", "Q")
                if (rn or rs) and not (re or rw):
                    out.paste(wcrop(10), (x * TILE, y * TILE))
                elif (re or rw) and not (rn or rs):
                    out.paste(wcrop(9), (x * TILE, y * TILE))
                else:
                    out.paste(wcrop(14), (x * TILE, y * TILE))  # bend eddy!
            elif ch == "Q":
                out.paste(wcrop(12), (x * TILE, y * TILE))
            elif ch == "L":
                if (x, y) == (5, 4):
                    out.alpha_composite(wcrop(6), (x * TILE, y * TILE))
                elif (x, y) == (4, 5):
                    out.alpha_composite(wcrop(7), (x * TILE, y * TILE))

    # 4. Universal Animated Shore Foam Dual-Grid (where ANY land prio >= 2 meets ANY water!)
    for dy in range(mh + 1):
        for dx in range(mw + 1):
            cs = [(dx - 1, dy - 1), (dx, dy - 1), (dx, dy), (dx - 1, dy)]
            lm = sum((1 << i) for i, c in enumerate(cs) if not is_water(cell(*c)))
            if 0 < lm < 15:
                stamp_dual(wcrop(32 + lm), dx, dy)

    # 5. Stacked Land Dual-Grid layers from til001 (Alluvial Sand 2 -> Savanna 3 -> Grass 4)!
    for code, pr, dual_base, pick_solid in [
        ("A", 2, 56, lambda x, y: 16 + (hhash(x, y, 23) % 2)),
        ("S", 3, 40, lambda x, y: 8 + (hhash(x, y, 29) % 4)),
        ("G", 4, 24, lambda x, y: (4 + (hhash(x, y, 37) % 4)) if hhash(x, y, 37) % 7 == 0 else (hhash(x, y, 37) % 4)),
    ]:
        for dy in range(mh + 1):
            for dx in range(mw + 1):
                cs = [(dx - 1, dy - 1), (dx, dy - 1), (dx, dy), (dx - 1, dy)]
                if not any(cell(*c) == code for c in cs):
                    continue
                m = sum((1 << i) for i, c in enumerate(cs) if prio[cell(*c)] >= pr)
                if m == 0:
                    continue
                tid = pick_solid(dx, dy) if m == 15 else (dual_base + m)
                stamp_dual(lcrop(tid), dx, dy)

    # 6. Cobblestone road overlay from til001!
    for y in range(mh):
        for x in range(mw):
            if over[y][x] == "C":
                cm = 0
                if y > 0 and over[y - 1][x] == "C": cm |= 1
                if x < mw - 1 and over[y][x + 1] == "C": cm |= 2
                if y < mh - 1 and over[y + 1][x] == "C": cm |= 4
                if x > 0 and over[y][x - 1] == "C": cm |= 8
                out.alpha_composite(lcrop(104 + cm), (x * TILE, y * TILE))

    v1_sh = V1_CHR_DIR / "chr001_human_male_with_shadow_sheet.png"
    if v1_sh.is_file():
        chr_sheet = Image.open(v1_sh).convert("RGBA")
        for px_pos, py_pos, row_i in [(148, 34, 0), (44, 62, 6), (176, 32, 2), (32, 22, 7)]:
            out.alpha_composite(chr_sheet.crop((0, row_i * 8, 8, (row_i + 1) * 8)), (px_pos, py_pos))
    return out


def build_4season_diorama(season_frames: dict[str, list[Image.Image]]) -> Image.Image:
    board = Image.new("RGBA", (1400, 860), (18, 22, 28, 255))
    draw = ImageDraw.Draw(board)
    draw.text((20, 14), "til002 v2.0 Dual-Grid Water + Universal Animated Shore Foam - Diorama 4 Mua (bo cong 100% tren Co/Cat/Thao nguyen + Dao 1 o!)", fill=(242, 236, 214, 255))
    order = [
        ("spring", "1. MUA XUAN (Nuoc suoi trong + bo bot song)"),
        ("summer", "2. MUA HA (Mac dinh - cua song, dao 1 o & bien sau)"),
        ("autumn", "3. MUA THU (Nuoc lam tram & song uon khuc)"),
        ("winter", "4. MUA DONG (Song/bo dong bang + vien bang ven bo)"),
    ]
    for i, (sk, title) in enumerate(order):
        col, row = i % 2, i // 2
        bx, by = 20 + col * 688, 46 + row * 406
        draw.rectangle([bx - 2, by - 2, bx + 674, by + 398], fill=(28, 34, 42, 255), outline=(66, 78, 92, 255))
        draw.text((bx + 6, by + 2), title, fill=(232, 224, 196, 255))
        mp = compose_water_diorama_frame(season_frames[sk][0], load_til001_season(sk))
        board.alpha_composite(mp.resize((14 * 16 * 3, 8 * 16 * 3), Image.Resampling.NEAREST), (bx, by + 16))
    return board


def build_showcase_board(summer_frames: list[Image.Image], winter_frames: list[Image.Image]) -> Image.Image:
    board = Image.new("RGBA", (1160, 620), (20, 25, 32, 255))
    draw = ImageDraw.Draw(board)
    draw.text((20, 14), "til002 v2.0 Dual-Grid - 64 o 16x16 x 4 khung song (512x128) | Shallow Dual + Universal Shore Foam + Lake/Ice Dual", fill=(244, 238, 216, 255))

    ax, ay = 24, 52
    chk = Image.new("RGBA", (FRAME_W * 4, FRAME_H * 4), (30, 38, 48, 255))
    cpx = chk.load()
    for yy in range(chk.height):
        for xx in range(chk.width):
            if ((xx // 16) + (yy // 16)) % 2 == 0:
                cpx[xx, yy] = (40, 48, 60, 255)
    board.alpha_composite(chk, (ax, ay))
    draw.rectangle([ax - 2, ay - 2, ax + 514, ay + 514], outline=(82, 96, 114, 255))
    board.alpha_composite(summer_frames[0].resize((FRAME_W * 4, FRAME_H * 4), Image.Resampling.NEAREST), (ax, ay))

    labels = [
        "R0: shallow / lake / deep / alpha lily & stone",
        "R1: river N/E/S/W, rapids, bend eddy, crest",
        "R2-3: shallow_dual (alpha bathymetry)",
        "R4-5: shore_foam_dual (universal shore foam!)",
        "R6-7: lake_dual (lake / winter glacial ice)",
    ]
    for ry, lbl in zip([0, 1, 2.5, 4.5, 6.5], labels):
        draw.text((552, int(ay + ry * 64 + 22)), lbl, fill=(196, 210, 224, 255))

    wx, wy = 840, 52
    draw.text((wx, wy), "Mua Dong (Bang song & bien):", fill=(190, 224, 248, 255))
    board.alpha_composite(winter_frames[0].resize((FRAME_W * 2, FRAME_H * 2), Image.Resampling.NEAREST), (wx, wy + 20))
    draw.text((wx, wy + 292), "4 khung song dong (f0..f3):", fill=(238, 224, 176, 255))
    for fi in range(ANIM_FRAMES):
        crop = summer_frames[fi].crop((0, 0, 128, 32)).resize((256, 64), Image.Resampling.NEAREST)
        board.alpha_composite(crop, (wx, wy + 314 + fi * 66))
    return board


def build_seam_check(water_frame: Image.Image) -> Image.Image:
    board = Image.new("RGBA", (640, 660), (20, 24, 30, 255))
    draw = ImageDraw.Draw(board)
    draw.text((16, 12), "til002 v2.0 Zero-Seam Check (6x6 tiles @ 3x Nearest, Frame 0)", fill=(242, 236, 214, 255))
    blocks = [
        ("Shallow Water (R0 c0..1)", [0, 1]),
        ("Calm Lake (R0 c2..3)", [2, 3]),
        ("Deep Sea (R0 c4..5)", [4, 5]),
        ("Flowing River E (R1 c1)", [9]),
    ]
    for idx, (label, tids) in enumerate(blocks):
        bx, by = 20 + (idx % 2) * 308, 44 + (idx // 2) * 308
        draw.text((bx, by), label, fill=(210, 222, 234, 255))
        patch = Image.new("RGBA", (6 * TILE, 6 * TILE), (0, 0, 0, 255))
        for ty in range(6):
            for tx in range(6):
                tid = tids[hhash(tx, ty, 51 + idx) % len(tids)]
                c, r = tid % COLS, tid // COLS
                patch.paste(water_frame.crop((c * TILE, r * TILE, (c + 1) * TILE, (r + 1) * TILE)), (tx * TILE, ty * TILE))
        board.alpha_composite(patch.resize((6 * TILE * 3, 6 * TILE * 3), Image.Resampling.NEAREST), (bx, by + 16))
    return board


def save_animated_diorama_gif(summer_frames: list[Image.Image], land_atlas: Image.Image, out_path: Path) -> None:
    gif_frames = [
        compose_water_diorama_frame(fimg, land_atlas).resize((14 * 16 * 2, 8 * 16 * 2), Image.Resampling.NEAREST).convert("P", palette=Image.Palette.ADAPTIVE)
        for fimg in summer_frames
    ]
    gif_frames[0].save(out_path, save_all=True, append_images=gif_frames[1:], duration=FRAME_DUR_MS, loop=0, optimize=False)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PREV_DIR.mkdir(parents=True, exist_ok=True)
    VAR_DIR.mkdir(parents=True, exist_ok=True)

    season_frames: dict[str, list[Image.Image]] = {}
    qa_summary = {}

    for season in SEASON_PALETTES:
        full_atlas, frames, tags = build_season_atlas(season)
        season_frames[season] = frames
        if season == "summer":
            png_name = "til002_water_river_sea_sheet.png"
            png_path = OUT_DIR / png_name
            json_path = OUT_DIR / "til002_water_river_sea_sheet.json"
        else:
            png_name = f"til002_water_river_sea_var_{season}_sheet.png"
            png_path = VAR_DIR / png_name
            json_path = VAR_DIR / f"til002_water_river_sea_var_{season}_sheet.json"
        full_atlas.save(png_path, "PNG", optimize=True)
        json_path.write_text(json.dumps(build_aseprite_json(png_name, tags), indent=2), encoding="utf-8")

        qa = audit_image(full_atlas, max_colors=32)
        qa_summary[season] = {
            "status": qa["status"],
            "semi_transparent_pixels": qa["antialiasing"]["semi_transparent_pixels"],
            "orphan_pixels": qa["orphan_pixels"]["orphan_pixels"],
            "unique_colors": qa["palette"]["unique_colors"],
            "near_duplicate_pairs": qa["palette"]["near_duplicate_pairs"],
        }

    write_aseprite_source(season_frames["summer"], SEASON_PALETTES["summer"]["colors"], OUT_DIR / "til002_water_river_sea.aseprite")
    write_godot4_tileset_tres(OUT_DIR / "til002_water_river_sea.tres")

    build_showcase_board(season_frames["summer"], season_frames["winter"]).save(PREV_DIR / "showcase_board.png", "PNG", optimize=True)
    build_4season_diorama(season_frames).save(PREV_DIR / "diorama_4seasons.png", "PNG", optimize=True)
    build_seam_check(season_frames["summer"][0]).save(PREV_DIR / "seam_check_6x6.png", "PNG", optimize=True)
    save_animated_diorama_gif(season_frames["summer"], load_til001_season("summer"), PREV_DIR / "water_delta_animated.gif")

    print(json.dumps({
        "tiles_per_frame": COLS * ROWS,
        "animation_frames": ANIM_FRAMES,
        "atlas_size": f"{ATLAS_W}x{ATLAS_H}",
        "seasons": list(SEASON_PALETTES.keys()),
        "qa": qa_summary,
    }, indent=2))


if __name__ == "__main__":
    main()
