#!/usr/bin/env python3
"""VuLivingWorld Terrain Tileset Builder (Dual-Grid v2.0) — til003_forest_swamp_floor_v1.

Top-down 3/4 borderless micro-pixel forest & swamp ground tileset at 1 pixel = 30 cm (16x16 tile = 4.8m x 4.8m).
Universal Multi-Layer Dual-Grid + Transparent Walkway Overlay architecture:
  Atlas size: 128 x 192 px (8 cols x 12 rows = 96 tiles):
    Row 0      (0..7):   temperate_forest_floor (4 seamless mossy woodland + 4 roots/mushrooms/ferns/leaves)
    Row 1      (8..15):  tropical_jungle_floor (4 deep emerald jungle + 4 fronds/orchids/mossy log/stones)
    Row 2      (16..23): swamp_mud_and_bog (16..17 wet mud, 18..19 murky bog, 20..21 duckweed/hummock, 22 alpha stepping stones, 23 alpha planks)
    Rows 3..4  (24..39): temperate_forest_dual (16-tile 4-corner Dual-Grid TL=1,TR=2,BR=4,BL=8, TRANSPARENT alpha!)
    Rows 5..6  (40..55): tropical_jungle_dual (16-tile 4-corner Dual-Grid, TRANSPARENT alpha!)
    Rows 7..8  (56..71): swamp_mud_dual (16-tile 4-corner Dual-Grid 3/4 glossy mud bank, TRANSPARENT alpha!)
    Rows 9..10 (72..87): swamp_bog_dual (16-tile 4-corner Dual-Grid murky marsh + duckweed rim, TRANSPARENT alpha!)
    Row 11     (88..95): swamp_walkway_overlay (8-tile TRANSPARENT boardwalk H/V/cross/4 bends + stepping stones — works on ANY biome!)

4 Seasonal Variants (28 locked hue-shifted colors each, ZERO #000000, exact G0..G4 match til001):
  summer (default), spring, autumn (fallen leaf carpet!), winter (frosted pines & icy marsh!)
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

OUT_DIR = WORKSPACE / "assets" / "tiles" / "til003_forest_swamp_floor_v1"
TIL001_DIR = WORKSPACE / "assets" / "tiles" / "til001_plains_grass_savanna_v1"
TIL002_DIR = WORKSPACE / "assets" / "tiles" / "til002_water_river_sea_v1"
V1_CHR_DIR = WORKSPACE / "assets" / "characters" / "chr001_human_male_v1"
PREV_DIR = OUT_DIR / "previews"
VAR_DIR = OUT_DIR / "variants"

TILE = 16
COLS = 8
ROWS = 12
ATLAS_W = COLS * TILE   # 128
ATLAS_H = ROWS * TILE   # 192

SEASON_PALETTES = {
    "summer": {
        "label": "Mùa Hạ (Mặc định · rừng rêu, rừng rậm & đầm lầy)",
        "colors": {
            "G0": "#7aa556", "G1": "#5c844a", "G2": "#507544", "G3": "#41633d", "G4": "#2d4832",
            "T0": "#486f34", "T1": "#335630", "T2": "#234028", "T3": "#152a1c",
            "J0": "#468255", "J1": "#296045", "J2": "#1c4839", "J3": "#11322b",
            "U0": "#8d6d4d", "U1": "#6b4f38", "U2": "#4e3727", "U3": "#352318",
            "S0": "#92b878", "S1": "#608c68", "S2": "#3f6956", "S3": "#2a4a43", "S4": "#1b3332",
            "R0": "#a9aba0", "R1": "#767d77",
            "A0": "#f0e3bd", "A1": "#d97054", "A2": "#e2b24c", "A3": "#c974a8",
        },
    },
    "spring": {
        "label": "Mùa Xuân (Rêu non, dương xỉ xanh & hoa rừng)",
        "colors": {
            "G0": "#8ec060", "G1": "#6b9c4f", "G2": "#5b8949", "G3": "#4a7342", "G4": "#315435",
            "T0": "#54843a", "T1": "#3b6534", "T2": "#274b2b", "T3": "#17331f",
            "J0": "#4c915c", "J1": "#2d6d4c", "J2": "#1e513e", "J3": "#12382e",
            "U0": "#947454", "U1": "#70533c", "U2": "#523a29", "U3": "#37251a",
            "S0": "#a2c982", "S1": "#6a9a74", "S2": "#457460", "S3": "#2d524a", "S4": "#1c3837",
            "R0": "#b2b4aa", "R1": "#7c847e",
            "A0": "#f7f0cf", "A1": "#e07b6e", "A2": "#edc958", "A3": "#d984c4",
        },
    },
    "autumn": {
        "label": "Mùa Thu (Thảm lá rụng vàng đỏ & đầm lầy sẫm)",
        "colors": {
            "G0": "#ab984f", "G1": "#897b3f", "G2": "#796d38", "G3": "#645a30", "G4": "#453e22",
            "T0": "#a37039", "T1": "#7d542d", "T2": "#5e3d22", "T3": "#402817",
            "J0": "#557d47", "J1": "#365c3b", "J2": "#244432", "J3": "#152e26",
            "U0": "#8a6646", "U1": "#644630", "U2": "#462f20", "U3": "#2d1d14",
            "S0": "#a6b376", "S1": "#688264", "S2": "#456153", "S3": "#2c4440", "S4": "#1b2e2f",
            "R0": "#a8a397", "R1": "#74736c",
            "A0": "#f4ce6a", "A1": "#d96a30", "A2": "#b53c2e", "A3": "#e8deb8",
        },
    },
    "winter": {
        "label": "Mùa Đông (Rừng thông phủ tuyết & đầm lầy đóng sương)",
        "colors": {
            "G0": "#edf4fc", "G1": "#d9e6f4", "G2": "#c6d6e8", "G3": "#a6bbd6", "G4": "#758fb3",
            "T0": "#8ea9b5", "T1": "#607f8f", "T2": "#456070", "T3": "#2d4354",
            "J0": "#588773", "J1": "#355f50", "J2": "#21443c", "J3": "#122c28",
            "U0": "#8a7b6d", "U1": "#66584e", "U2": "#483d37", "U3": "#302724",
            "S0": "#cce0dc", "S1": "#92b5b2", "S2": "#64898c", "S3": "#355d60", "S4": "#1c333d",
            "R0": "#b8c3ce", "R1": "#7d8b99",
            "A0": "#f5ecd8", "A1": "#c46868", "A2": "#d6b06b", "A3": "#99b8dc",
        },
    },
}


def hhash(x: int, y: int, seed: int = 0) -> int:
    n = (x * 374761393 + y * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return n ^ (n >> 16)


def make_grid(fill: str | None = "T1") -> list[list[str | None]]:
    return [[fill for _ in range(TILE)] for _ in range(TILE)]


def put(g: list[list[str | None]], x: int, y: int, col: str | None, wrap: bool = True) -> None:
    if wrap:
        g[y % TILE][x % TILE] = col
    elif 0 <= x < TILE and 0 <= y < TILE:
        g[y][x] = col


def paint_patch(g: list[list[str | None]], cx: int, cy: int, col: str, pts: list[tuple[int, int]]) -> None:
    for dx, dy in pts:
        put(g, cx + dx, cy + dy, col, wrap=False)


def dual_grid_sdf(mask: int, x: int, y: int, wave_amp: float = 0.036) -> float:
    """Identical shared Dual-Grid SDF matching til001 & til002 pixel-for-pixel!"""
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


def build_dual_layer_tile(
    mask: int,
    base: list[list[str | None]],
    rim_light: str,
    rim_mid: str,
    rim_dark: str,
    rim_deep: str,
    wave_amp: float = 0.036,
    seed: int = 10,
    accent: str | None = None,
) -> list[list[str | None]]:
    if mask == 0:
        return make_grid(None)
    if mask == 15:
        return [[base[y][x] for x in range(TILE)] for y in range(TILE)]

    sdf = [[dual_grid_sdf(mask, x, y, wave_amp=wave_amp) for x in range(TILE)] for y in range(TILE)]
    g = make_grid(None)

    def inside(ix: int, iy: int) -> bool:
        if 0 <= ix < TILE and 0 <= iy < TILE:
            return sdf[iy][ix] > 0.0
        return dual_grid_sdf(mask, ix, iy, wave_amp=wave_amp) > 0.0

    for y in range(TILE):
        for x in range(TILE):
            if sdf[y][x] <= 0.0:
                continue
            s_out = not inside(x, y + 1)
            s2_out = not inside(x, y + 2)
            n_out = not inside(x, y - 1)
            e_out = not inside(x + 1, y)
            w_out = not inside(x - 1, y)
            hv = hhash(x, y, seed + mask * 13) & 7

            if s_out:
                g[y][x] = rim_deep if (hv < 6 or e_out) else rim_dark
            elif s2_out and not n_out:
                g[y][x] = accent if (accent and hv == 0) else (rim_dark if hv < 5 else rim_light)
            elif n_out or w_out:
                g[y][x] = accent if (accent and hv == 0) else (rim_light if hv < 5 else rim_mid)
            elif e_out:
                g[y][x] = rim_dark if hv < 5 else rim_mid
            else:
                g[y][x] = base[y][x]
    return g


# ---------------------------------------------------------------------------
# Row 0: Temperate Woodland Moss Floor (0..3 seamless + 4..7 landmarks)
# ---------------------------------------------------------------------------

def build_temperate_forest(variant: int, autumn: bool = False, winter: bool = False) -> list[list[str | None]]:
    g = make_grid("T1")
    dapples = [
        [(2, 2, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1),(3,1)]),
         (9, 10, [(1,0),(2,0),(3,0),(0,1),(1,1),(2,1),(1,2)])],
        [(8, 3, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1),(3,1),(2,2)]),
         (2, 10, [(0,0),(1,0),(2,0),(1,1),(2,1),(3,1)])],
        [(4, 6, [(1,0),(2,0),(3,0),(0,1),(1,1),(2,1),(3,1),(4,1),(1,2),(2,2)]),
         (10, 2, [(0,0),(1,0),(2,0),(1,1)])],
        [(2, 5, [(0,0),(1,0),(2,0),(1,1),(2,1)]),
         (8, 11, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1),(3,1)])],
    ]
    hollows = [
        [(10, 4, [(0,0),(1,0),(2,0),(1,1),(2,1)]), (3, 12, [(0,0),(1,0),(2,0),(1,1)])],
        [(2, 4, [(0,0),(1,0),(1,1),(2,1)]), (9, 12, [(0,0),(1,0),(2,0),(1,1)])],
        [(11, 10, [(0,0),(1,0),(2,0),(1,1)]), (2, 2, [(0,0),(1,0),(1,1)])],
        [(11, 4, [(0,0),(1,0),(2,0),(1,1)]), (4, 11, [(0,0),(1,0),(2,0),(2,1)])],
    ]
    for cx, cy, pts in dapples[variant % 4]:
        paint_patch(g, cx, cy, "T0", pts)
    for cx, cy, pts in hollows[variant % 4]:
        paint_patch(g, cx, cy, "T2", pts)

    spots = [[(4, 3), (11, 11)], [(9, 4), (3, 11)], [(5, 7), (11, 3)], [(3, 6), (10, 12)]][variant % 4]
    for sx, sy in spots:
        if autumn:
            put(g, sx, sy, "A0" if (sx + sy) % 2 == 0 else "A1", False)
            put(g, sx + 1, sy, "A1" if (sx + sy) % 2 == 0 else "A2", False)
            put(g, sx + 1, sy + 1, "T3", False)
        elif winter:
            put(g, sx, sy, "G1", False); put(g, sx + 1, sy, "G2", False); put(g, sx + 1, sy + 1, "T3", False)
        else:
            put(g, sx, sy, "T0", False); put(g, sx + 1, sy + 1, "T3", False)

    if variant == 4:
        for dx, dy, col in [
            (0, 1, "U0"), (1, 1, "U1"), (2, 2, "U0"), (3, 2, "U1"), (4, 2, "U2"), (5, 3, "U1"), (6, 3, "U2"),
            (1, 2, "U2"), (2, 3, "U2"), (3, 3, "U3"), (4, 3, "U3"), (5, 4, "T3"), (6, 4, "T3"),
            (3, 1, "U0"), (4, 0, "U1"), (5, 0, "U2"), (4, 1, "U2"), (5, 1, "T3"),
        ]:
            put(g, 4 + dx, 5 + dy, col, False)
    elif variant == 5:
        for dx, dy, col in [
            (1, 0, "A1"), (2, 0, "A1"), (0, 1, "A1"), (1, 1, "A0"), (2, 1, "A1"), (3, 1, "U2"),
            (1, 2, "A0"), (2, 2, "U0"), (1, 3, "T3"), (2, 3, "T3"), (3, 3, "T3"),
            (5, 3, "A1"), (6, 3, "A1"), (5, 4, "A0"), (6, 4, "T3"),
            (-2, 4, "A0"), (-1, 4, "A0"), (-2, 5, "U0"), (-1, 5, "T3"),
        ]:
            put(g, 5 + dx, 5 + dy, col, False)
    elif variant == 6:
        for dx, dy, col in [
            (2, 0, "G0"), (3, 0, "G1"),
            (0, 1, "G0"), (1, 1, "G1"), (2, 1, "G1"), (3, 1, "T2"), (4, 1, "G0"), (5, 1, "G1"),
            (1, 2, "T2"), (2, 2, "T3"), (3, 2, "G1"), (4, 2, "T2"),
            (0, 3, "G1"), (1, 3, "T2"), (2, 3, "G0"), (3, 3, "T3"), (4, 3, "G1"), (5, 3, "T3"),
            (2, 4, "T3"), (3, 4, "T3"),
        ]:
            put(g, 5 + dx, 5 + dy, col, False)
    elif variant == 7:
        for dx, dy, col in [
            (0, 0, "A0"), (1, 0, "A2"), (1, 1, "T3"),
            (4, 1, "A1"), (5, 1, "A2"), (5, 2, "T3"),
            (2, 4, "U0"), (3, 4, "U1"), (4, 5, "U2"), (5, 5, "T3"),
            (7, 4, "A2"), (8, 4, "A0"), (8, 5, "T3"),
            (1, 7, "A1"), (2, 7, "A0"), (2, 8, "T3"),
            (6, 7, "A0"), (7, 7, "A1"), (7, 8, "T3"),
        ]:
            put(g, 3 + dx, 3 + dy, col, False)
    return g


# ---------------------------------------------------------------------------
# Row 1: Deep Humid Tropical Jungle Floor (0..3 seamless + 4..7 landmarks)
# ---------------------------------------------------------------------------

def build_tropical_jungle(variant: int) -> list[list[str | None]]:
    g = make_grid("J1")
    dapples = [
        [(2, 3, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1),(3,1)]),
         (9, 10, [(0,0),(1,0),(2,0),(1,1),(2,1),(3,1)])],
        [(8, 2, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1),(2,2)]),
         (3, 10, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1)])],
        [(4, 5, [(1,0),(2,0),(3,0),(0,1),(1,1),(2,1),(3,1),(1,2),(2,2)]),
         (10, 11, [(0,0),(1,0),(2,0),(1,1)])],
        [(3, 4, [(0,0),(1,0),(2,0),(1,1),(2,1)]),
         (8, 10, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1),(3,1)])],
    ]
    depths = [
        [(10, 4, [(0,0),(1,0),(2,0),(1,1),(2,1)]), (3, 12, [(0,0),(1,0),(2,0),(1,1)])],
        [(2, 5, [(0,0),(1,0),(2,0),(1,1)]), (10, 12, [(0,0),(1,0),(2,0),(1,1)])],
        [(11, 4, [(0,0),(1,0),(2,0),(1,1)]), (2, 11, [(0,0),(1,0),(2,0),(1,1)])],
        [(11, 5, [(0,0),(1,0),(1,1),(2,1)]), (3, 12, [(0,0),(1,0),(2,0),(1,1)])],
    ]
    for cx, cy, pts in dapples[variant % 4]:
        paint_patch(g, cx, cy, "J0", pts)
    for cx, cy, pts in depths[variant % 4]:
        paint_patch(g, cx, cy, "J2", pts)

    spots = [[(4, 4), (11, 11)], [(9, 3), (4, 11)], [(5, 6), (11, 12)], [(4, 5), (9, 11)]][variant % 4]
    for sx, sy in spots:
        put(g, sx, sy, "J0", False); put(g, sx + 1, sy + 1, "J3", False)

    if variant == 4:
        for dx, dy, col in [
            (2, 0, "J0"), (3, 0, "G0"), (4, 0, "J0"),
            (0, 1, "G0"), (1, 1, "J0"), (2, 1, "J0"), (3, 1, "J2"), (4, 1, "J0"), (5, 1, "J2"),
            (0, 2, "J0"), (1, 2, "J2"), (2, 2, "J3"), (3, 2, "J0"), (4, 2, "J2"), (5, 2, "J3"),
            (1, 3, "J0"), (2, 3, "J0"), (3, 3, "J3"), (4, 3, "J3"),
            (1, 4, "J3"), (2, 4, "J3"),
        ]:
            put(g, 5 + dx, 5 + dy, col, False)
    elif variant == 5:
        for dx, dy, col in [
            (0, 1, "J3"), (1, 1, "J2"), (2, 1, "J3"),
            (0, 0, "A3"), (1, 0, "A0"), (2, 0, "A3"),
            (5, 3, "J3"), (6, 3, "J2"), (5, 2, "A1"), (6, 2, "A2"),
            (1, 6, "J3"), (2, 6, "J2"), (1, 5, "A3"), (2, 5, "A0"),
        ]:
            put(g, 4 + dx, 4 + dy, col, False)
    elif variant == 6:
        for dx, dy, col in [
            (0, 0, "U0"), (1, 0, "G0"), (2, 0, "G1"), (3, 0, "U0"), (4, 0, "U0"), (5, 0, "G0"), (6, 0, "U1"),
            (0, 1, "U1"), (1, 1, "U1"), (2, 1, "G1"), (3, 1, "U1"), (4, 1, "U1"), (5, 1, "U2"), (6, 1, "U2"),
            (0, 2, "U2"), (1, 2, "U2"), (2, 2, "U2"), (3, 2, "U3"), (4, 2, "U3"), (5, 2, "U3"), (6, 2, "J3"),
            (1, 3, "J3"), (2, 3, "J3"), (3, 3, "J3"), (4, 3, "J3"), (5, 3, "J3"),
        ]:
            put(g, 4 + dx, 6 + dy, col, False)
    elif variant == 7:
        for dx, dy, col in [
            (1, 0, "R0"), (2, 0, "G0"), (3, 0, "J0"),
            (0, 1, "R0"), (1, 1, "R1"), (2, 1, "R1"), (3, 1, "J3"),
            (0, 2, "R1"), (1, 2, "J3"), (2, 2, "J3"),
            (4, 3, "G0"), (5, 3, "J0"), (6, 4, "G0"), (7, 4, "J3"),
        ]:
            put(g, 4 + dx, 5 + dy, col, False)
    return g


# ---------------------------------------------------------------------------
# Row 2: Wet Peat Mud, Murky Bog Water, Duckweed/Hummock & Transparent Crossings
# ---------------------------------------------------------------------------

def build_wet_mud(variant: int) -> list[list[str | None]]:
    g = make_grid("U1")
    highlights = [
        [(3, 3, [(0,0),(1,0),(2,0),(1,1)]), (9, 10, [(0,0),(1,0),(2,0),(3,0),(2,1)])],
        [(8, 3, [(0,0),(1,0),(2,0),(3,0),(1,1)]), (3, 11, [(0,0),(1,0),(2,0)])],
    ]
    puddles = [
        [(10, 4, [(0,0),(1,0),(2,0),(1,1),(2,1)]), (3, 11, [(0,0),(1,0),(2,0),(1,1)])],
        [(2, 5, [(0,0),(1,0),(2,0),(1,1)]), (9, 11, [(0,0),(1,0),(2,0),(1,1),(2,1)])],
    ]
    for cx, cy, pts in highlights[variant % 2]:
        paint_patch(g, cx, cy, "U0", pts)
    for cx, cy, pts in puddles[variant % 2]:
        paint_patch(g, cx, cy, "U2", pts)
    if variant == 0:
        put(g, 4, 3, "S1", False); put(g, 5, 3, "U0", False)
        put(g, 11, 5, "U3", False); put(g, 4, 12, "U3", False)
    else:
        put(g, 9, 3, "S1", False); put(g, 10, 3, "U0", False)
        put(g, 3, 6, "U3", False); put(g, 10, 12, "U3", False)
    return g


def build_bog_water(variant: int) -> list[list[str | None]]:
    g = make_grid("S2")
    for y in range(TILE):
        for x in range(TILE):
            hw = math.sin((y / TILE) * math.tau * 2.0 + 0.55 * math.sin((x / TILE) * math.tau))
            if hw < -0.58:
                g[y][x] = "S3"
    for rx, ry, ln in [(2, 3, 4), (10, 7, 4), (3, 11, 5), (10, 14, 4)]:
        for i in range(ln):
            put(g, rx + i, ry, "S1" if i != ln // 2 else "S0", wrap=True)
    if variant == 1:
        put(g, 6, 6, "S0", False); put(g, 7, 6, "S1", False); put(g, 7, 7, "S4", False)
        put(g, 11, 10, "S4", False); put(g, 12, 10, "S3", False)
    return g


def build_bog_duckweed(variant: int) -> list[list[str | None]]:
    g = build_bog_water(variant)
    if variant == 0:
        for dx, dy, col in [
            (1, 0, "S0"), (2, 0, "S0"), (3, 0, "S1"),
            (0, 1, "S0"), (1, 1, "G0"), (2, 1, "S0"), (3, 1, "S1"), (4, 1, "S3"),
            (1, 2, "S1"), (2, 2, "S1"), (3, 2, "S4"),
            (6, 5, "S0"), (7, 5, "G0"), (8, 5, "S1"), (7, 6, "S4"),
            (-1, 6, "S0"), (0, 6, "S1"), (0, 7, "S3"),
        ]:
            put(g, 4 + dx, 4 + dy, col, False)
    else:
        for dx, dy, col in [
            (1, 0, "G0"), (3, 0, "S0"),
            (1, 1, "T0"), (2, 1, "G0"), (3, 1, "T0"),
            (0, 2, "T0"), (1, 2, "T1"), (2, 2, "T1"), (3, 2, "T2"), (4, 2, "S3"),
            (0, 3, "U1"), (1, 3, "U2"), (2, 3, "U2"), (3, 3, "S4"),
            (1, 4, "S4"), (2, 4, "S4"), (6, 4, "S0"), (7, 4, "S1"),
        ]:
            put(g, 5 + dx, 5 + dy, col, False)
    return g


def build_stepping_stones_alpha() -> list[list[str | None]]:
    """TRANSPARENT mossy stepping stones overlay (works over Bog, Mud, Shallow Water, Forest!)."""
    g = make_grid(None)
    for sx, sy in [(2, 3), (8, 6), (4, 11)]:
        for dx, dy, col in [
            (1, 0, "R0"), (2, 0, "G0"),
            (0, 1, "R0"), (1, 1, "R1"), (2, 1, "R1"), (3, 1, "U3"),
            (1, 2, "R1"), (2, 2, "U3"), (3, 2, "U3"),
        ]:
            put(g, sx + dx, sy + dy, col, False)
    return g


def build_boardwalk_alpha(mode: str) -> list[list[str | None]]:
    """TRANSPARENT wooden swamp boardwalk overlay (H, V, cross, ne, se, sw, nw) — works on ANY biome/water!"""
    g = make_grid(None)

    def draw_v_segment(y0: int, y1: int) -> None:
        # Side support rails + cross planks
        for y in range(y0, y1):
            put(g, 4, y, "U2", False); put(g, 11, y, "U3", False)
            plank_row = y % 4
            if plank_row == 3:
                put(g, 4, y, "U3", False); put(g, 11, y, "U3", False)
                continue
            for x in range(3, 13):
                if plank_row == 0:
                    put(g, x, y, "U0" if (x + y) % 3 != 0 else "R0", False)
                elif plank_row == 1:
                    put(g, x, y, "U1" if x != 12 else "U2", False)
                else:
                    put(g, x, y, "U2" if x < 11 else "U3", False)

    def draw_h_segment(x0: int, x1: int) -> None:
        for x in range(x0, x1):
            put(g, x, 4, "U2", False); put(g, x, 11, "U3", False)
            plank_col = x % 4
            if plank_col == 3:
                put(g, x, 4, "U3", False); put(g, x, 11, "U3", False)
                continue
            for y in range(3, 13):
                if plank_col == 0:
                    put(g, x, y, "U0" if (x + y) % 3 != 0 else "R0", False)
                elif plank_col == 1:
                    put(g, x, y, "U1" if y != 12 else "U2", False)
                else:
                    put(g, x, y, "U2" if y < 11 else "U3", False)

    def draw_hub() -> None:
        for y in range(3, 13):
            for x in range(3, 13):
                if x in (3, 12) or y in (3, 12):
                    put(g, x, y, "U2" if (x == 3 or y == 3) else "U3", False)
                elif (x + y) % 3 == 0:
                    put(g, x, y, "U0", False)
                else:
                    put(g, x, y, "U1", False)
        # Corner wooden posts
        for px, py in [(4, 4), (11, 4), (4, 11), (11, 11)]:
            put(g, px, py, "R0", False); put(g, px, py + 1, "U3", False)

    if mode == "h":
        draw_h_segment(0, 16)
    elif mode == "v":
        draw_v_segment(0, 16)
    elif mode == "cross":
        draw_h_segment(0, 16)
        draw_v_segment(0, 16)
        draw_hub()
    elif mode == "ne":
        draw_v_segment(0, 12); draw_h_segment(4, 16); draw_hub()
    elif mode == "se":
        draw_v_segment(4, 16); draw_h_segment(4, 16); draw_hub()
    elif mode == "sw":
        draw_v_segment(4, 16); draw_h_segment(0, 12); draw_hub()
    elif mode == "nw":
        draw_v_segment(0, 12); draw_h_segment(0, 12); draw_hub()
    return g


# ---------------------------------------------------------------------------
# Rows 3..10: Universal Transparent Dual-Grid Layers (Forest, Jungle, Mud, Bog)
# ---------------------------------------------------------------------------

def build_temperate_dual(mask: int, autumn: bool = False, winter: bool = False) -> list[list[str | None]]:
    return build_dual_layer_tile(
        mask, build_temperate_forest(mask % 4, autumn=autumn, winter=winter),
        rim_light="T0", rim_mid="T1", rim_dark="T2", rim_deep="T3",
        wave_amp=0.036, seed=501,
        accent=("A1" if autumn else ("G1" if winter else None)),
    )


def build_jungle_dual(mask: int) -> list[list[str | None]]:
    return build_dual_layer_tile(
        mask, build_tropical_jungle(mask % 4),
        rim_light="J0", rim_mid="J1", rim_dark="J2", rim_deep="J3",
        wave_amp=0.038, seed=607,
    )


def build_mud_dual(mask: int) -> list[list[str | None]]:
    return build_dual_layer_tile(
        mask, build_wet_mud(mask % 2),
        rim_light="U0", rim_mid="U1", rim_dark="U2", rim_deep="U3",
        wave_amp=0.036, seed=709,
    )


def build_bog_dual(mask: int) -> list[list[str | None]]:
    return build_dual_layer_tile(
        mask, build_bog_water(mask % 2),
        rim_light="S1", rim_mid="S2", rim_dark="S3", rim_deep="S4",
        wave_amp=0.036, seed=811,
        accent="S0",
    )


# ---------------------------------------------------------------------------
# Assemble 96-Tile Atlas & Render
# ---------------------------------------------------------------------------

def build_season_atlas(season: str) -> tuple[Image.Image, list[tuple[str, int, int]]]:
    autumn = (season == "autumn")
    winter = (season == "winter")
    pal = {k: hex_to_rgba(v) for k, v in SEASON_PALETTES[season]["colors"].items()}
    tiles: list[list[list[str | None]]] = []
    tags: list[tuple[str, int, int]] = []

    def add_group(name: str, group_tiles: list[list[list[str | None]]]) -> None:
        start = len(tiles)
        tiles.extend(group_tiles)
        tags.append((name, start, len(tiles) - 1))

    add_group("temperate_forest_floor", [build_temperate_forest(i, autumn=autumn, winter=winter) for i in range(8)])
    add_group("tropical_jungle_floor", [build_tropical_jungle(i) for i in range(8)])
    add_group("swamp_mud_and_bog", [
        build_wet_mud(0), build_wet_mud(1),
        build_bog_water(0), build_bog_water(1),
        build_bog_duckweed(0), build_bog_duckweed(1),
        build_stepping_stones_alpha(), build_boardwalk_alpha("v"),
    ])
    add_group("temperate_forest_dual", [build_temperate_dual(m, autumn=autumn, winter=winter) for m in range(16)])
    add_group("tropical_jungle_dual", [build_jungle_dual(m) for m in range(16)])
    add_group("swamp_mud_dual", [build_mud_dual(m) for m in range(16)])
    add_group("swamp_bog_dual", [build_bog_dual(m) for m in range(16)])
    add_group("swamp_walkway_overlay", [
        build_boardwalk_alpha("h"), build_boardwalk_alpha("v"),
        build_boardwalk_alpha("cross"), build_boardwalk_alpha("ne"),
        build_boardwalk_alpha("se"), build_boardwalk_alpha("sw"),
        build_boardwalk_alpha("nw"), build_stepping_stones_alpha(),
    ])
    assert len(tiles) == COLS * ROWS == 96

    img = Image.new("RGBA", (ATLAS_W, ATLAS_H), (0, 0, 0, 0))
    px = img.load()
    for idx, grid in enumerate(tiles):
        ox = (idx % COLS) * TILE
        oy = (idx // COLS) * TILE
        for y in range(TILE):
            row = grid[y]
            for x in range(TILE):
                key = row[x]
                if key is not None:
                    px[ox + x, oy + y] = pal[key]
    return img, tags


def build_aseprite_json(image_name: str, tags: list[tuple[str, int, int]]) -> dict:
    tile_names = []
    for i in range(8): tile_names.append(f"temperate_forest_{i:02d}")
    for i in range(8): tile_names.append(f"tropical_jungle_{i:02d}")
    tile_names.extend([
        "wet_mud_00", "wet_mud_01", "bog_water_00", "bog_water_01",
        "bog_duckweed_00", "bog_hummock_01", "stepping_stones_alpha", "bog_planks_v_alpha",
    ])
    for m in range(16): tile_names.append(f"temperate_forest_dual_m{m:02d}")
    for m in range(16): tile_names.append(f"tropical_jungle_dual_m{m:02d}")
    for m in range(16): tile_names.append(f"swamp_mud_dual_m{m:02d}")
    for m in range(16): tile_names.append(f"swamp_bog_dual_m{m:02d}")
    for suf in ["h", "v", "cross", "ne", "se", "sw", "nw", "stones"]:
        tile_names.append(f"swamp_walkway_{suf}")

    frames = []
    for idx, name in enumerate(tile_names):
        c, r = idx % COLS, idx // COLS
        frames.append({
            "filename": name,
            "frame": {"x": c * TILE, "y": r * TILE, "w": TILE, "h": TILE},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": TILE, "h": TILE},
            "sourceSize": {"w": TILE, "h": TILE},
            "duration": 1000,
        })

    return {
        "frames": frames,
        "meta": {
            "app": "VuLivingWorld PixelForge Forest & Swamp Builder",
            "version": "2.0",
            "image": image_name,
            "format": "RGBA8888",
            "size": {"w": ATLAS_W, "h": ATLAS_H},
            "scale": "1",
            "tile_size": {"w": TILE, "h": TILE},
            "world_scale": "1px=30cm (4.8m x 4.8m per tile)",
            "dual_grid_bitmask": "TL=1, TR=2, BR=4, BL=8 (transparent alpha overlays, offset -8,-8px)",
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
        '[ext_resource type="Texture2D" path="res://til003_forest_swamp_floor_sheet.png" id="1_atlas"]',
        "",
        '[sub_resource type="TileSetAtlasSource" id="TileSetAtlasSource_til003"]',
        'resource_name = "til003_forest_swamp_floor"',
        'texture = ExtResource("1_atlas")',
        "texture_region_size = Vector2i(16, 16)",
    ]
    for r in range(ROWS):
        for c in range(COLS):
            lines.append(f"{c}:{r}/0 = 0")
    lines.extend([
        "",
        "[resource]",
        "tile_size = Vector2i(16, 16)",
        'sources/0 = SubResource("TileSetAtlasSource_til003")',
        "",
    ])
    path.write_text("\n".join(lines), encoding="utf-8")


def write_aseprite_source(atlases: dict[str, Image.Image], palette: dict[str, str], out_path: Path) -> None:
    ase_doc = SpriteDocument(ATLAS_W, ATLAS_H, default_fps=1)
    ase_doc.palette = [hex_to_rgba(v) for v in palette.values()]
    ase_doc.ensure_rig_layers(["terrain"])
    for fi, sk in enumerate(["summer", "spring", "autumn", "winter"]):
        if fi > 0:
            ase_doc.add_frame(copy=False, duration_ms=1000)
        else:
            ase_doc.frames[0].duration_ms = 1000
        ase_doc.frames[fi].cels["terrain"] = atlases[sk].copy()
        ase_doc.tag(sk, fi + 1, fi + 1)
    export_aseprite(ase_doc, out_path)


# ---------------------------------------------------------------------------
# Previews: Multi-Biome Dual-Grid (EVEN Grass->Bog, Grass->Jungle, Dirt Road through Forest & Mud!)
# ---------------------------------------------------------------------------

def load_til001_season(season: str) -> Image.Image:
    p = (TIL001_DIR / "til001_plains_grass_savanna_sheet.png") if season == "summer" else (
        TIL001_DIR / "variants" / f"til001_plains_grass_savanna_var_{season}_sheet.png"
    )
    return Image.open(p).convert("RGBA")


def compose_forest_diorama(forest_atlas: Image.Image, land_atlas: Image.Image) -> Image.Image:
    """14x8 Dual-Grid Forest/Jungle/Swamp diorama proving ANY pair transitions smoothly + transparent roads/boardwalks!"""
    mw, mh = 14, 8
    # Intentionally includes direct skips (G touching U/B/J, U touching J) + roads across Grass->Forest->Mud!
    base = [
        "GGGGFFFFFFFFJJ",
        "GGGGFFFFFFFJJJ",
        "GGGGFFFFFFJJJJ",
        "GGGGGGFFFFJJJJ",
        "GGGGFFFUUUJJJJ",
        "GGUUFFUUBBUUJJ",
        "GGBBUFUBBBUUFF",
        "GGBBUUUBBBUUFF",
    ]
    over = [
        ".D............",
        ".D............",
        ".DDDDDDD......",
        ".......D......",
        ".......DK.....",
        "........KKKK..",
        "........K.....",
        "..............",
    ]
    prio = {"B": 0, "U": 1, "G": 2, "F": 3, "J": 4}
    def bcell(x: int, y: int) -> str:
        return base[max(0, min(mh - 1, y))][max(0, min(mw - 1, x))]
    def ocell(x: int, y: int) -> str:
        return over[max(0, min(mh - 1, y))][max(0, min(mw - 1, x))]
    def fcrop(idx: int) -> Image.Image:
        return forest_atlas.crop(((idx % 8) * TILE, (idx // 8) * TILE, ((idx % 8) + 1) * TILE, ((idx // 8) + 1) * TILE))
    def lcrop(idx: int) -> Image.Image:
        return land_atlas.crop(((idx % 8) * TILE, (idx // 8) * TILE, ((idx % 8) + 1) * TILE, ((idx // 8) + 1) * TILE))

    out = Image.new("RGBA", (mw * TILE, mh * TILE), (0, 0, 0, 255))

    def stamp_dual(crop_img: Image.Image, dx: int, dy: int) -> None:
        px_x, px_y = dx * TILE - 8, dy * TILE - 8
        sx0, sy0 = max(0, -px_x), max(0, -px_y)
        sx1, sy1 = min(TILE, mw * TILE - px_x), min(TILE, mh * TILE - px_y)
        if sx1 > sx0 and sy1 > sy0:
            out.alpha_composite(crop_img.crop((sx0, sy0, sx1, sy1)), (px_x + sx0, px_y + sy0))

    # 1. Lowest base: Swamp Bog (B)
    for y in range(mh):
        for x in range(mw):
            h = hhash(x, y, 61)
            out.paste(fcrop(20 + (h % 2) if (x + y) % 3 == 0 else (18 + h % 2)), (x * TILE, y * TILE))

    # 2. Stacked Dual-Grid layers: Mud (1) -> Grass (2) -> Temperate Forest (3) -> Tropical Jungle (4)
    specs = [
        ("U", 1, fcrop, 56, lambda x, y: 16 + (hhash(x, y, 23) % 2)),
        ("G", 2, lcrop, 24, lambda x, y: (4 + hhash(x, y, 31) % 4) if hhash(x, y, 31) % 6 == 0 else (hhash(x, y, 31) % 4)),
        ("F", 3, fcrop, 24, lambda x, y: (4 + hhash(x, y, 41) % 4) if hhash(x, y, 41) % 5 in (0, 2) else (hhash(x, y, 41) % 4)),
        ("J", 4, fcrop, 40, lambda x, y: 8 + ((4 + hhash(x, y, 47) % 4) if hhash(x, y, 47) % 4 == 0 else (hhash(x, y, 47) % 4))),
    ]
    for code, pr, crop_fn, dual_start, solid_fn in specs:
        for dy in range(mh + 1):
            for dx in range(mw + 1):
                cs = [(dx - 1, dy - 1), (dx, dy - 1), (dx, dy), (dx - 1, dy)]
                if not any(bcell(*c) == code for c in cs):
                    continue
                m = sum((1 << i) for i, c in enumerate(cs) if prio[bcell(*c)] >= pr)
                if m == 0:
                    continue
                tid = solid_fn(dx, dy) if m == 15 else (dual_start + m)
                stamp_dual(crop_fn(tid), dx, dy)

    # 3. Transparent Overlays: Dirt Road (til001) & Swamp Boardwalk (til003)!
    for y in range(mh):
        for x in range(mw):
            ov = ocell(x, y)
            if ov == "D":
                dm = 0
                if ocell(x, y - 1) in ("D", "K"): dm |= 1
                if ocell(x + 1, y) in ("D", "K"): dm |= 2
                if ocell(x, y + 1) in ("D", "K"): dm |= 4
                if ocell(x - 1, y) in ("D", "K"): dm |= 8
                out.alpha_composite(lcrop(88 + dm), (x * TILE, y * TILE))
            elif ov == "K":
                kn = ocell(x, y - 1) in ("K", "D")
                ke = ocell(x + 1, y) in ("K", "D")
                ks = ocell(x, y + 1) in ("K", "D")
                kw = ocell(x - 1, y) in ("K", "D")
                cnt = int(kn) + int(ke) + int(ks) + int(kw)
                if cnt >= 3: tid = 90
                elif kn and ke: tid = 91
                elif ks and ke: tid = 92
                elif ks and kw: tid = 93
                elif kn and kw: tid = 94
                elif kn or ks: tid = 89
                elif ke or kw: tid = 88
                else: tid = 95
                out.alpha_composite(fcrop(tid), (x * TILE, y * TILE))

    v1_sh = V1_CHR_DIR / "chr001_human_male_with_shadow_sheet.png"
    if v1_sh.is_file():
        chr_sheet = Image.open(v1_sh).convert("RGBA")
        for px_pos, py_pos, row_i in [(20, 34, 6), (112, 34, 0), (186, 44, 2), (132, 82, 6)]:
            out.alpha_composite(chr_sheet.crop((0, row_i * 8, 8, (row_i + 1) * 8)), (px_pos, py_pos))
    return out


def build_4season_diorama(atlases: dict[str, Image.Image]) -> Image.Image:
    board = Image.new("RGBA", (1400, 860), (18, 22, 26, 255))
    draw = ImageDraw.Draw(board)
    draw.text((20, 14), "til003 v2.0 Dual-Grid Rung & Dam lay - Diorama 4 Mua (bo cong 100% moi cap Co/Rung/Nhiet doi/Bun/Dam lay + Duong & Cau van trong suot!)", fill=(242, 236, 214, 255))
    order = [
        ("spring", "1. MUA XUAN (Reu non, duong xi & hoa rung)"),
        ("summer", "2. MUA HA (Mac dinh - rung on doi, nhiet doi & dam lay)"),
        ("autumn", "3. MUA THU (Tham la vang do rung phu nen rung)"),
        ("winter", "4. MUA DONG (Rung thong suong gia & dam lay dong bang)"),
    ]
    for i, (sk, title) in enumerate(order):
        col, row = i % 2, i // 2
        bx, by = 20 + col * 688, 46 + row * 406
        draw.rectangle([bx - 2, by - 2, bx + 674, by + 398], fill=(28, 34, 40, 255), outline=(66, 78, 92, 255))
        draw.text((bx + 6, by + 2), title, fill=(232, 224, 196, 255))
        mp = compose_forest_diorama(atlases[sk], load_til001_season(sk))
        board.alpha_composite(mp.resize((14 * 16 * 3, 8 * 16 * 3), Image.Resampling.NEAREST), (bx, by + 16))
    return board


def build_showcase_board(atlases: dict[str, Image.Image]) -> Image.Image:
    board = Image.new("RGBA", (1140, 700), (20, 25, 30, 255))
    draw = ImageDraw.Draw(board)
    draw.text((20, 14), "til003 v2.0 Dual-Grid - Atlas 96 o 16x16 (128x192 | 3x Nearest) & 4 Bien the Mua", fill=(244, 238, 216, 255))

    ax, ay = 24, 52
    chk = Image.new("RGBA", (ATLAS_W * 3, ATLAS_H * 3), (32, 38, 46, 255))
    cpx = chk.load()
    for yy in range(chk.height):
        for xx in range(chk.width):
            if ((xx // 12) + (yy // 12)) % 2 == 0:
                cpx[xx, yy] = (42, 50, 60, 255)
    board.alpha_composite(chk, (ax, ay))
    draw.rectangle([ax - 2, ay - 2, ax + ATLAS_W * 3 + 2, ay + ATLAS_H * 3 + 2], outline=(82, 96, 114, 255))
    board.alpha_composite(atlases["summer"].resize((ATLAS_W * 3, ATLAS_H * 3), Image.Resampling.NEAREST), (ax, ay))

    labels = [
        "R0: temperate_forest_floor (opaque)",
        "R1: tropical_jungle_floor (opaque)",
        "R2: swamp mud/bog + alpha stones/planks",
        "R3-4: temperate_forest_dual (alpha)",
        "R5-6: tropical_jungle_dual (alpha)",
        "R7-8: swamp_mud_dual (alpha)",
        "R9-10: swamp_bog_dual (alpha)",
        "R11: swamp_walkway_overlay (alpha)",
    ]
    for ry, lbl in zip([0, 1, 2, 3.5, 5.5, 7.5, 9.5, 11], labels):
        draw.text((ax + ATLAS_W * 3 + 16, int(ay + ry * 48 + 16)), lbl, fill=(196, 210, 224, 255))

    sx0, sy0 = 830, 52
    draw.text((sx0, sy0), "4 Bien the Mua (2x):", fill=(238, 224, 176, 255))
    for i, sk in enumerate(["spring", "summer", "autumn", "winter"]):
        yy = sy0 + 22 + i * 150
        draw.text((sx0, yy), f"{sk}", fill=(208, 220, 232, 255))
        crop = atlases[sk].crop((0, 0, 128, 64)).resize((256, 128), Image.Resampling.NEAREST)
        board.alpha_composite(crop, (sx0, yy + 14))
    return board


def build_seam_check(atlas: Image.Image) -> Image.Image:
    board = Image.new("RGBA", (640, 660), (20, 24, 30, 255))
    draw = ImageDraw.Draw(board)
    draw.text((16, 12), "til003 v2.0 Zero-Seam Check (6x6 tiles @ 3x Nearest)", fill=(242, 236, 214, 255))
    blocks = [
        ("Temperate Forest Floor (R0 c0..3)", [0, 1, 2, 3]),
        ("Tropical Jungle Floor (R1 c0..3)", [8, 9, 10, 11]),
        ("Wet Peat Mud (R2 c0..1)", [16, 17]),
        ("Murky Swamp Bog (R2 c2..3)", [18, 19]),
    ]
    for idx, (label, tids) in enumerate(blocks):
        bx, by = 20 + (idx % 2) * 308, 44 + (idx // 2) * 308
        draw.text((bx, by), label, fill=(210, 222, 234, 255))
        patch = Image.new("RGBA", (6 * TILE, 6 * TILE), (0, 0, 0, 255))
        for ty in range(6):
            for tx in range(6):
                tid = tids[hhash(tx, ty, 71 + idx) % len(tids)]
                c, r = tid % COLS, tid // COLS
                patch.paste(atlas.crop((c * TILE, r * TILE, (c + 1) * TILE, (r + 1) * TILE)), (tx * TILE, ty * TILE))
        board.alpha_composite(patch.resize((6 * TILE * 3, 6 * TILE * 3), Image.Resampling.NEAREST), (bx, by + 16))
    return board


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PREV_DIR.mkdir(parents=True, exist_ok=True)
    VAR_DIR.mkdir(parents=True, exist_ok=True)

    atlases: dict[str, Image.Image] = {}
    qa_summary = {}

    for season in SEASON_PALETTES:
        img, tags = build_season_atlas(season)
        atlases[season] = img
        if season == "summer":
            png_name = "til003_forest_swamp_floor_sheet.png"
            png_path = OUT_DIR / png_name
            json_path = OUT_DIR / "til003_forest_swamp_floor_sheet.json"
        else:
            png_name = f"til003_forest_swamp_floor_var_{season}_sheet.png"
            png_path = VAR_DIR / png_name
            json_path = VAR_DIR / f"til003_forest_swamp_floor_var_{season}_sheet.json"
        img.save(png_path, "PNG", optimize=True)
        json_path.write_text(json.dumps(build_aseprite_json(png_name, tags), indent=2), encoding="utf-8")

        qa = audit_image(img, max_colors=32)
        qa_summary[season] = {
            "status": qa["status"],
            "semi_transparent_pixels": qa["antialiasing"]["semi_transparent_pixels"],
            "orphan_pixels": qa["orphan_pixels"]["orphan_pixels"],
            "unique_colors": qa["palette"]["unique_colors"],
            "near_duplicate_pairs": qa["palette"]["near_duplicate_pairs"],
        }

    write_aseprite_source(atlases, SEASON_PALETTES["summer"]["colors"], OUT_DIR / "til003_forest_swamp_floor.aseprite")
    write_godot4_tileset_tres(OUT_DIR / "til003_forest_swamp_floor.tres")

    build_showcase_board(atlases).save(PREV_DIR / "showcase_board.png", "PNG", optimize=True)
    build_4season_diorama(atlases).save(PREV_DIR / "diorama_4seasons.png", "PNG", optimize=True)
    build_seam_check(atlases["summer"]).save(PREV_DIR / "seam_check_6x6.png", "PNG", optimize=True)

    print(json.dumps({
        "tiles": COLS * ROWS,
        "atlas_size": f"{ATLAS_W}x{ATLAS_H}",
        "seasons": list(SEASON_PALETTES.keys()),
        "qa": qa_summary,
    }, indent=2))


if __name__ == "__main__":
    main()
