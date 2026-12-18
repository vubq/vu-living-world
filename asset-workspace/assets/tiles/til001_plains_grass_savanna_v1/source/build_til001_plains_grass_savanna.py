#!/usr/bin/env python3
"""VuLivingWorld Terrain Tileset Builder (Dual-Grid v2.0) — til001_plains_grass_savanna_v1.

Top-down 3/4 borderless micro-pixel ground tileset at 1 pixel = 30 cm (16x16 tile = 4.8m x 4.8m).
Universal Multi-Layer Dual-Grid + Transparent Overlay architecture:
  Atlas size: 128 x 240 px (8 cols x 15 rows = 120 tiles):
    Row 0      (0..7):    grass_base (4 seamless meadow swells + 4 wildflowers/clover/hummock/mossy stones)
    Row 1      (8..15):   savanna_base (4 wind-swept golden savanna swells + 4 dry tuft/earth/sandstone/scrub)
    Row 2      (16..23):  soil_and_roads_base (alluvial silt 0..1, plowed loam H/V 2..3, worn dirt 4..5, irregular cobble 6..7)
    Rows 3..4  (24..39):  grass_dual (16-tile 4-corner Dual-Grid TL=1,TR=2,BR=4,BL=8, TRANSPARENT alpha!)
    Rows 5..6  (40..55):  savanna_dual (16-tile 4-corner Dual-Grid, TRANSPARENT alpha!)
    Rows 7..8  (56..71):  alluvial_dual (16-tile 4-corner Dual-Grid, TRANSPARENT alpha!)
    Rows 9..10 (72..87):  plowed_dual (16-tile 4-corner Dual-Grid farmland overlay, TRANSPARENT alpha!)
    Rows 11..12(88..103): dirt_path_overlay (16-tile 4-bit Wang N=1,E=2,S=4,W=8, TRANSPARENT alpha — works on ANY biome!)
    Rows 13..14(104..119):cobble_road_overlay (16-tile 4-bit Wang N=1,E=2,S=4,W=8, TRANSPARENT alpha — works on ANY biome!)

4 Seasonal Palettes (28 hue-shifted colors each, ZERO #000000, NW sunlight, 0 near-duplicates, 0 semi-transparent):
  summer (default), spring, autumn, winter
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

OUT_DIR = WORKSPACE / "assets" / "tiles" / "til001_plains_grass_savanna_v1"
V1_CHR_DIR = WORKSPACE / "assets" / "characters" / "chr001_human_male_v1"
PREV_DIR = OUT_DIR / "previews"
VAR_DIR = OUT_DIR / "variants"

TILE = 16
COLS = 8
ROWS = 15
ATLAS_W = COLS * TILE   # 128
ATLAS_H = ROWS * TILE   # 240

# 28 hue-shifted, studio-tuned colors per season (warm-in-light / cool-in-shadow, ZERO #000000, ZERO near-duplicates)
SEASON_PALETTES = {
    "summer": {
        "label": "Mùa Hạ (Mặc định · chuẩn docs/01)",
        "colors": {
            "G0": "#7aa556", "G1": "#5c844a", "G2": "#507544", "G3": "#41633d", "G4": "#2d4832",
            "M0": "#8fa150", "M1": "#6e8647",
            "V0": "#c8be6e", "V1": "#ada353", "V2": "#978a42", "V3": "#6e5f2e",
            "D0": "#d1ba8b", "D1": "#b69969", "D2": "#977b50", "D3": "#785e3c", "D4": "#564129",
            "F0": "#6e462c", "F1": "#4e301d", "F2": "#331e12",
            "C0": "#ccc7b8", "C1": "#a5a297", "C2": "#81827c", "C3": "#5f6362", "C4": "#3d4243",
            "A0": "#f4ecc4", "A1": "#e4b24d", "A2": "#d17165", "A3": "#759bc2",
        },
    },
    "spring": {
        "label": "Mùa Xuân (Cỏ non & hoa nở)",
        "colors": {
            "G0": "#8ec060", "G1": "#6b9c4f", "G2": "#5b8949", "G3": "#4a7342", "G4": "#315435",
            "M0": "#9ab358", "M1": "#79954d",
            "V0": "#c6cc72", "V1": "#acb258", "V2": "#939846", "V3": "#6c7131",
            "D0": "#d4bf92", "D1": "#b89f72", "D2": "#9a8057", "D3": "#7d6543", "D4": "#5c472e",
            "F0": "#6b432b", "F1": "#4c2e1c", "F2": "#321c10",
            "C0": "#cfccc0", "C1": "#a8a79f", "C2": "#848682", "C3": "#626666", "C4": "#414648",
            "A0": "#faf5dc", "A1": "#f0c954", "A2": "#e688a6", "A3": "#7ab5e3",
        },
    },
    "autumn": {
        "label": "Mùa Thu (Đồng cỏ hổ phách & lá rụng)",
        "colors": {
            "G0": "#ab984f", "G1": "#897b3f", "G2": "#796d38", "G3": "#645a30", "G4": "#453e22",
            "M0": "#b48c46", "M1": "#8f703a",
            "V0": "#d4aa5c", "V1": "#bd9045", "V2": "#a37837", "V3": "#765425",
            "D0": "#caad7d", "D1": "#ae9062", "D2": "#90734a", "D3": "#765b3a", "D4": "#553f27",
            "F0": "#653d25", "F1": "#472918", "F2": "#2e190e",
            "C0": "#c2bcb0", "C1": "#9d988e", "C2": "#7b7872", "C3": "#5a5956", "C4": "#3c3d3d",
            "A0": "#f0cc76", "A1": "#de7d38", "A2": "#bc4933", "A3": "#7c8c9c",
        },
    },
    "winter": {
        "label": "Mùa Đông (Tuyết dịu & sương giá)",
        "colors": {
            "G0": "#edf4fc", "G1": "#d9e6f4", "G2": "#c6d6e8", "G3": "#a6bbd6", "G4": "#758fb3",
            "M0": "#c8d0d6", "M1": "#aab4bc",
            "V0": "#e0d8c2", "V1": "#c8c1ad", "V2": "#aca695", "V3": "#827e71",
            "D0": "#c4b49c", "D1": "#a89780", "D2": "#8b7a66", "D3": "#6f604e", "D4": "#544739",
            "F0": "#604b48", "F1": "#443433", "F2": "#2c2021",
            "C0": "#bac7d6", "C1": "#93a3b5", "C2": "#708093", "C3": "#505f71", "C4": "#35404e",
            "A0": "#f7fbff", "A1": "#dfb876", "A2": "#bd6b6b", "A3": "#7eb4e2",
        },
    },
}


def hhash(x: int, y: int, seed: int = 0) -> int:
    n = (x * 374761393 + y * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return n ^ (n >> 16)


def make_grid(fill: str | None = "G2") -> list[list[str | None]]:
    return [[fill for _ in range(TILE)] for _ in range(TILE)]


def put(g: list[list[str | None]], x: int, y: int, col: str | None, wrap: bool = True) -> None:
    if wrap:
        g[y % TILE][x % TILE] = col
    elif 0 <= x < TILE and 0 <= y < TILE:
        g[y][x] = col


def periodic_field(x: int, y: int, phase_x: float = 0.0, phase_y: float = 0.0) -> float:
    ax = (x / TILE) * math.tau + phase_x
    ay = (y / TILE) * math.tau + phase_y
    w1 = math.sin(ax + 0.4 * math.cos(ay)) * math.cos(ay - 0.3 * math.sin(ax))
    w2 = 0.45 * math.sin(2.0 * ax - ay + 0.7) + 0.35 * math.cos(ax + 2.0 * ay - 0.5)
    return 0.65 * w1 + 0.35 * w2


def dual_grid_sdf(mask: int, x: int, y: int, wave_amp: float = 0.036) -> float:
    """Exact C0 edge-continuous signed distance field (>0 inside, <=0 outside) for 4-corner Dual-Grid.
    Bits: TL=1, TR=2, BR=4, BL=8.
    All 16 masks lock cleanly to pixel boundary 7|8 at all 4 tile edges -> ZERO seam, ZERO square corner!
    """
    u = (x + 0.5) / TILE
    v = (y + 0.5) / TILE

    if mask == 0:
        return -1.0
    if mask == 15:
        return 1.0

    # Straight edges (wave vanishes strictly at u in {0, 1} / v in {0, 1})
    if mask == 3:   # TL + TR (top)
        return (0.5 - v) + wave_amp * math.sin(math.tau * u)
    if mask == 12:  # BL + BR (bottom)
        return (v - 0.5) + wave_amp * math.sin(math.tau * u)
    if mask == 9:   # TL + BL (left)
        return (0.5 - u) + wave_amp * math.sin(math.tau * v)
    if mask == 6:   # TR + BR (right)
        return (u - 0.5) + wave_amp * math.sin(math.tau * v)

    # Convex outer corners (smooth quarter-circle radius 0.5)
    if mask == 1:   # TL
        ang = math.atan2(v, u)
        return (0.5 - math.hypot(u, v)) + wave_amp * 0.65 * math.sin(4.0 * ang)
    if mask == 2:   # TR
        ang = math.atan2(v, 1.0 - u)
        return (0.5 - math.hypot(1.0 - u, v)) + wave_amp * 0.65 * math.sin(4.0 * ang)
    if mask == 4:   # BR
        ang = math.atan2(1.0 - v, 1.0 - u)
        return (0.5 - math.hypot(1.0 - u, 1.0 - v)) + wave_amp * 0.65 * math.sin(4.0 * ang)
    if mask == 8:   # BL
        ang = math.atan2(1.0 - v, u)
        return (0.5 - math.hypot(u, 1.0 - v)) + wave_amp * 0.65 * math.sin(4.0 * ang)

    # Concave inner bays (exact inverse of missing corner)
    if mask == 14:  # missing TL
        ang = math.atan2(v, u)
        return (math.hypot(u, v) - 0.5) - wave_amp * 0.65 * math.sin(4.0 * ang)
    if mask == 13:  # missing TR
        ang = math.atan2(v, 1.0 - u)
        return (math.hypot(1.0 - u, v) - 0.5) - wave_amp * 0.65 * math.sin(4.0 * ang)
    if mask == 11:  # missing BR
        ang = math.atan2(1.0 - v, 1.0 - u)
        return (math.hypot(1.0 - u, 1.0 - v) - 0.5) - wave_amp * 0.65 * math.sin(4.0 * ang)
    if mask == 7:   # missing BL
        ang = math.atan2(1.0 - v, u)
        return (math.hypot(u, 1.0 - v) - 0.5) - wave_amp * 0.65 * math.sin(4.0 * ang)

    # Diagonal saddles (opposing rounded quarter-circles)
    if mask == 5:   # TL + BR
        return max(0.5 - math.hypot(u, v), 0.5 - math.hypot(1.0 - u, 1.0 - v))
    if mask == 10:  # TR + BL
        return max(0.5 - math.hypot(1.0 - u, v), 0.5 - math.hypot(u, 1.0 - v))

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
) -> list[list[str | None]]:
    """Render a 16x16 transparent-background Dual-Grid terrain tile with 3/4 NW-lit relief."""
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
                # South-facing 3/4 raised lip shadow overhang!
                g[y][x] = rim_deep if (hv < 6 or e_out) else rim_dark
            elif s2_out and not n_out:
                # 1px above south edge: shaded lower bevel transitioning into sunlit grass/turf crest
                g[y][x] = rim_dark if hv < 5 else rim_light
            elif n_out or w_out:
                # Sunlit NW upper edge highlight!
                g[y][x] = rim_light if hv < 5 else rim_mid
            elif e_out:
                # Subtle cool eastern slope
                g[y][x] = rim_dark if hv < 5 else rim_mid
            else:
                g[y][x] = base[y][x]
    return g


def draw_grass_tuft(g: list[list[str | None]], x: int, y: int, style: int = 0, wrap: bool = True) -> None:
    if style == 0:
        put(g, x, y, "G0", wrap); put(g, x + 1, y, "G1", wrap); put(g, x + 2, y, "G0", wrap)
        put(g, x + 1, y + 1, "G3", wrap); put(g, x + 2, y + 1, "G3", wrap)
    elif style == 1:
        put(g, x, y, "G0", wrap); put(g, x + 1, y, "G0", wrap)
        put(g, x - 1, y + 1, "G1", wrap); put(g, x, y + 1, "G1", wrap)
        put(g, x + 1, y + 1, "G3", wrap); put(g, x + 2, y + 1, "G3", wrap)
    else:
        put(g, x, y, "G0", wrap); put(g, x + 1, y, "G1", wrap); put(g, x + 1, y + 1, "G3", wrap)


def draw_savanna_tuft(g: list[list[str | None]], x: int, y: int, style: int = 0, wrap: bool = True) -> None:
    if style == 0:
        put(g, x, y, "V0", wrap); put(g, x + 2, y, "V0", wrap)
        put(g, x + 1, y + 1, "V0", wrap); put(g, x + 2, y + 1, "V2", wrap)
        put(g, x + 1, y + 2, "V3", wrap); put(g, x + 2, y + 2, "V3", wrap)
    else:
        put(g, x, y, "V0", wrap); put(g, x + 1, y, "V0", wrap)
        put(g, x + 1, y + 1, "V2", wrap); put(g, x + 2, y + 1, "V3", wrap)


def paint_soft_patch(g: list[list[str | None]], cx: int, cy: int, col: str, pts: list[tuple[int, int]]) -> None:
    for dx, dy in pts:
        put(g, cx + dx, cy + dy, col, wrap=False)


# ---------------------------------------------------------------------------
# Row 0: Lush Meadow Grass (0..3 organic swells + 4..7 hand-drawn landmarks)
# ---------------------------------------------------------------------------

def build_grass_base(variant: int) -> list[list[str | None]]:
    g = make_grid("G2")
    swells_g1 = [
        [(2, 2, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1),(3,1),(4,1),(2,2),(3,2)]),
         (9, 10, [(1,0),(2,0),(3,0),(0,1),(1,1),(2,1),(3,1),(1,2),(2,2)])],
        [(8, 3, [(1,0),(2,0),(3,0),(4,0),(0,1),(1,1),(2,1),(3,1),(1,2),(2,2)]),
         (2, 10, [(0,0),(1,0),(2,0),(1,1),(2,1),(3,1),(2,2)])],
        [(4, 6, [(1,0),(2,0),(3,0),(4,0),(0,1),(1,1),(2,1),(3,1),(4,1),(5,1),(1,2),(2,2),(3,2),(4,2)]),
         (10, 2, [(0,0),(1,0),(2,0),(1,1),(2,1)])],
        [(2, 5, [(0,0),(1,0),(2,0),(1,1),(2,1),(3,1)]),
         (8, 11, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1),(3,1),(4,1)])],
    ]
    folds_g3 = [
        [(10, 4, [(0,0),(1,0),(2,0),(1,1),(2,1)]), (3, 12, [(0,0),(1,0),(2,0),(1,1)])],
        [(2, 4, [(0,0),(1,0),(1,1),(2,1)]), (9, 12, [(0,0),(1,0),(2,0),(1,1),(2,1)])],
        [(11, 10, [(0,0),(1,0),(2,0),(1,1)]), (2, 2, [(0,0),(1,0),(1,1)])],
        [(11, 4, [(0,0),(1,0),(2,0),(1,1)]), (4, 11, [(0,0),(1,0),(2,0),(2,1)])],
    ]
    for cx, cy, pts in swells_g1[variant % 4]:
        paint_soft_patch(g, cx, cy, "G1", pts)
    for cx, cy, pts in folds_g3[variant % 4]:
        paint_soft_patch(g, cx, cy, "G3", pts)

    tuft_layouts = [
        [(3, 3, 0), (11, 11, 2)],
        [(9, 4, 1), (3, 11, 2)],
        [(5, 7, 0), (11, 3, 2)],
        [(3, 6, 2), (9, 12, 1)],
        [(2, 3, 2), (11, 12, 2)],
        [(2, 4, 2), (12, 11, 2)],
        [(2, 3, 2), (12, 12, 2)],
        [(2, 11, 2), (11, 3, 2)],
    ]
    for tx, ty, st in tuft_layouts[variant]:
        draw_grass_tuft(g, tx, ty, st, wrap=False)

    if variant == 4:
        for dx, dy, col in [
            (0, 1, "G4"), (1, 1, "G3"), (2, 1, "G4"), (1, 2, "G3"),
            (0, 0, "A0"), (1, 0, "A1"), (2, 0, "A0"),
            (5, 4, "G4"), (6, 4, "G3"), (5, 3, "A2"), (6, 3, "A0"),
            (-2, 6, "G4"), (-1, 6, "G3"), (-2, 5, "A3"), (-1, 5, "A0"),
        ]:
            put(g, 6 + dx, 5 + dy, col, wrap=False)
    elif variant == 5:
        for dx, dy, col in [
            (0, 3, "G4"), (1, 3, "G4"), (2, 3, "G4"), (3, 3, "G3"),
            (0, 2, "G3"), (1, 2, "G1"), (2, 2, "G3"), (3, 2, "G1"),
            (0, 1, "G0"), (1, 1, "G0"), (2, 1, "G1"), (3, 1, "G0"),
            (1, 0, "G0"), (3, 0, "A0"),
            (-2, 5, "G3"), (-1, 5, "G1"), (-2, 4, "G0"),
        ]:
            put(g, 6 + dx, 5 + dy, col, wrap=False)
    elif variant == 6:
        for dx, dy, col in [
            (1, 0, "G0"), (2, 0, "G0"), (3, 0, "G1"),
            (0, 1, "G0"), (1, 1, "G1"), (2, 1, "G1"), (3, 1, "G2"), (4, 1, "G3"),
            (0, 2, "G1"), (1, 2, "G2"), (2, 2, "G3"), (3, 2, "G3"), (4, 2, "G4"),
            (1, 3, "G3"), (2, 3, "G4"), (3, 3, "G4"),
        ]:
            put(g, 5 + dx, 6 + dy, col, wrap=False)
    elif variant == 7:
        for dx, dy, col in [
            (0, 0, "C0"), (1, 0, "C1"), (2, 0, "G1"),
            (0, 1, "C1"), (1, 1, "C2"), (2, 1, "C3"),
            (0, 2, "G3"), (1, 2, "C3"), (2, 2, "G4"), (3, 2, "G4"),
            (4, 3, "C0"), (5, 3, "C2"), (4, 4, "C3"), (5, 4, "G4"),
        ]:
            put(g, 5 + dx, 5 + dy, col, wrap=False)
    return g


# ---------------------------------------------------------------------------
# Row 1: Wind-Swept Golden Savanna (0..3 seamless swells + 4..7 landmarks)
# ---------------------------------------------------------------------------

def build_savanna_base(variant: int) -> list[list[str | None]]:
    g = make_grid("V1")
    swells_v0 = [
        [(2, 3, [(0,0),(1,0),(2,0),(3,0),(4,0),(1,1),(2,1),(3,1)]),
         (7, 11, [(0,0),(1,0),(2,0),(3,0),(4,0),(5,0),(1,1),(2,1),(3,1),(4,1)])],
        [(7, 2, [(0,0),(1,0),(2,0),(3,0),(4,0),(5,0),(1,1),(2,1),(3,1)]),
         (2, 9, [(0,0),(1,0),(2,0),(3,0),(4,0),(1,1),(2,1),(3,1)])],
        [(3, 6, [(1,0),(2,0),(3,0),(4,0),(5,0),(0,1),(1,1),(2,1),(3,1),(4,1),(5,1),(6,1)]),
         (8, 12, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1)])],
        [(2, 4, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1)]),
         (6, 9, [(0,0),(1,0),(2,0),(3,0),(4,0),(5,0),(1,1),(2,1),(3,1),(4,1)])],
    ]
    hollows_v2 = [
        [(9, 5, [(0,0),(1,0),(2,0),(3,0),(1,1),(2,1)]), (2, 12, [(0,0),(1,0),(2,0),(1,1)])],
        [(2, 4, [(0,0),(1,0),(2,0),(1,1),(2,1)]), (9, 12, [(0,0),(1,0),(2,0),(3,0),(1,1)])],
        [(10, 3, [(0,0),(1,0),(2,0),(1,1)]), (2, 11, [(0,0),(1,0),(2,0),(3,0),(1,1)])],
        [(10, 5, [(0,0),(1,0),(2,0),(1,1)]), (3, 12, [(0,0),(1,0),(2,0),(3,0),(2,1)])],
    ]
    for cx, cy, pts in swells_v0[variant % 4]:
        paint_soft_patch(g, cx, cy, "V0", pts)
    for cx, cy, pts in hollows_v2[variant % 4]:
        paint_soft_patch(g, cx, cy, "V2", pts)

    tufts = [
        [(3, 4, 0), (10, 11, 1)], [(8, 3, 1), (3, 10, 0)],
        [(4, 7, 0), (10, 12, 1)], [(8, 10, 1), (3, 4, 1)],
        [(2, 3, 1), (11, 12, 1)], [(2, 11, 1), (11, 3, 1)],
        [(3, 3, 1), (11, 11, 1)], [(2, 11, 1), (11, 3, 1)],
    ]
    for tx, ty, st in tufts[variant]:
        draw_savanna_tuft(g, tx, ty, st, wrap=False)

    if variant == 4:
        for dx, dy, col in [
            (0, 0, "A0"), (2, 0, "V0"), (4, 0, "A1"),
            (0, 1, "V0"), (1, 1, "V0"), (2, 1, "A1"), (3, 1, "V0"),
            (1, 2, "V2"), (2, 2, "V2"), (3, 2, "V3"),
            (1, 3, "V3"), (2, 3, "V3"), (3, 3, "V3"),
        ]:
            put(g, 6 + dx, 6 + dy, col, wrap=False)
    elif variant == 5:
        for dx, dy, col in [
            (1, 0, "D0"), (2, 0, "D0"), (3, 0, "D1"),
            (0, 1, "D0"), (1, 1, "D1"), (2, 1, "D2"), (3, 1, "D1"), (4, 1, "D2"),
            (0, 2, "D1"), (1, 2, "D2"), (2, 2, "D3"), (3, 2, "D2"), (4, 2, "V2"),
            (1, 3, "D3"), (2, 3, "D3"), (3, 3, "V3"),
        ]:
            put(g, 5 + dx, 6 + dy, col, wrap=False)
    elif variant == 6:
        for dx, dy, col in [
            (1, 0, "D0"), (2, 0, "C0"), (3, 0, "C1"),
            (0, 1, "C0"), (1, 1, "C1"), (2, 1, "C2"), (3, 1, "C3"),
            (1, 2, "C3"), (2, 2, "V3"), (3, 2, "V3"),
            (5, 3, "D0"), (6, 3, "C2"), (6, 4, "V3"),
        ]:
            put(g, 4 + dx, 5 + dy, col, wrap=False)
    elif variant == 7:
        for dx, dy, col in [
            (1, 0, "M0"), (2, 0, "A1"), (3, 0, "M0"),
            (0, 1, "M0"), (1, 1, "M1"), (2, 1, "M0"), (3, 1, "A2"), (4, 1, "M1"),
            (1, 2, "M1"), (2, 2, "V3"), (3, 2, "V3"),
        ]:
            put(g, 5 + dx, 6 + dy, col, wrap=False)
    return g


# ---------------------------------------------------------------------------
# Row 2: Alluvial Silt, Sculpted Plowed Loam, Worn Dirt, Bespoke Cobblestone
# ---------------------------------------------------------------------------

def build_alluvial_soil(variant: int) -> list[list[str | None]]:
    g = make_grid("D1")
    ph = 0.0 if variant == 0 else 2.6
    for y in range(TILE):
        for x in range(TILE):
            wave = math.sin((y / TILE) * math.tau * 2.0 + 0.7 * math.sin((x / TILE) * math.tau + ph))
            swell = 0.35 * math.cos((x / TILE) * math.tau - ph)
            v = wave + swell
            if v > 0.55:
                g[y][x] = "D0"
            elif v < -0.45:
                g[y][x] = "D2"
            elif v < -0.88:
                g[y][x] = "D3"
    pebbles = [(4, 5), (12, 12)] if variant == 0 else [(10, 4), (3, 11)]
    for px, py in pebbles:
        put(g, px, py, "C0", True)
        put(g, px + 1, py, "C2", True)
        put(g, px + 1, py + 1, "D3", True)
    return g


def build_plowed_soil(vertical: bool = False) -> list[list[str | None]]:
    g = make_grid("F1")
    for y in range(TILE):
        for x in range(TILE):
            u, v = (x, y) if vertical else (y, x)
            clod_h = hhash(u // 4, v, 91 if not vertical else 97)
            phase = u % 4
            if phase == 0:
                g[y][x] = "D3" if clod_h % 7 == 0 else ("F1" if clod_h % 5 == 0 else "F0")
            elif phase == 1:
                g[y][x] = "F0" if (clod_h % 6 == 0) else "F1"
            elif phase == 2:
                g[y][x] = "F2" if (clod_h % 3 == 0) else "F1"
            else:
                g[y][x] = "F1" if (clod_h % 8 == 0) else "F2"
    return g


def build_dirt_fill(variant: int) -> list[list[str | None]]:
    g = make_grid("D1")
    ph = 0.7 if variant == 0 else 3.4
    for y in range(TILE):
        for x in range(TILE):
            f = periodic_field(x, y, ph, ph * 0.7)
            if f > 0.30:
                g[y][x] = "D0"
            elif f < -0.22:
                g[y][x] = "D2"
            elif f < -0.62:
                g[y][x] = "D3"
    pebs = [(3, 4), (11, 9), (7, 13)] if variant == 0 else [(5, 2), (12, 7), (2, 12)]
    for px, py in pebs:
        put(g, px, py, "C1", True)
        put(g, px + 1, py + 1, "D3", True)
    return g


COBBLE_ID_MAP = [
    [ 0, 1, 1, 1, 0, 2, 2, 2, 2, 0, 3, 3, 3, 0, 4, 4],
    [ 4, 1, 1, 1, 0, 2, 2, 2, 2, 0, 3, 3, 3, 0, 4, 4],
    [ 4, 1, 1, 1, 0, 2, 2, 2, 0, 0, 3, 3, 3, 0, 4, 4],
    [ 0, 0, 0, 0, 5, 5, 5, 0, 6, 6, 6, 6, 0, 0, 0, 0],
    [ 7, 7, 0, 5, 5, 5, 5, 0, 6, 6, 6, 6, 0, 8, 8, 0],
    [ 7, 7, 0, 5, 5, 5, 5, 0, 6, 6, 6, 6, 0, 8, 8, 8],
    [ 7, 7, 0, 5, 5, 5, 0, 0, 0, 0, 0, 0, 0, 8, 8, 8],
    [ 0, 0, 0, 0, 0, 0, 9, 9, 9, 9, 0,10,10,10, 0, 0],
    [11,11,11, 0,12,12, 9, 9, 9, 9, 0,10,10,10, 0,11],
    [11,11,11, 0,12,12, 9, 9, 9, 9, 0,10,10,10, 0,11],
    [11,11,11, 0,12,12, 0, 0, 0, 0, 0,10,10, 0, 0,11],
    [ 0, 0, 0, 0, 0, 0,13,13,13, 0,14,14,14,14, 0, 0],
    [ 0,15,15,15,15, 0,13,13,13, 0,14,14,14,14, 0, 0],
    [16,15,15,15,15, 0,13,13,13, 0,14,14,14,14, 0,16],
    [16,15,15,15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,16],
    [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
]


def build_cobble_fill(variant: int) -> list[list[str | None]]:
    """Universal biome-neutral medieval cobblestones (zero green moss so it looks natural on ANY biome!)."""
    g = make_grid("C4")

    def sid(x: int, y: int) -> int:
        return COBBLE_ID_MAP[y % TILE][x % TILE]

    for y in range(TILE):
        for x in range(TILE):
            s = sid(x, y)
            if s == 0:
                mh = hhash(x, y, 303 + variant * 17)
                if mh % 9 == 0 and 1 <= x <= 14 and 1 <= y <= 14:
                    g[y][x] = "D4"   # warm packed earth mortar seam (works on grass, savanna, snow, forest, mud!)
                elif mh % 4 == 0:
                    g[y][x] = "C3"
                else:
                    g[y][x] = "C4"
                continue

            n_out = sid(x, y - 1) != s
            w_out = sid(x - 1, y) != s
            s_out = sid(x, y + 1) != s
            e_out = sid(x + 1, y) != s

            is_interior = s in (5, 6, 9, 10, 12, 13)
            cool_stone = ((s + (1 if (variant == 1 and is_interior) else 0)) % 3 == 0)
            if n_out and w_out:
                g[y][x] = "C0" if not cool_stone else "C1"
            elif s_out or e_out:
                g[y][x] = "C3" if (s_out and e_out) else "C2"
            elif n_out or w_out:
                g[y][x] = "C0" if (not cool_stone and (x + y) % 2 == 0) else "C1"
            else:
                g[y][x] = "C2" if cool_stone else "C1"
    return g


# ---------------------------------------------------------------------------
# Rows 3..10: Universal Transparent Dual-Grid Biome Layers (Grass, Savanna, Alluvial, Plowed)
# ---------------------------------------------------------------------------

def build_grass_dual(mask: int) -> list[list[str | None]]:
    return build_dual_layer_tile(
        mask, build_grass_base(mask % 4),
        rim_light="G0", rim_mid="G1", rim_dark="G3", rim_deep="G4",
        wave_amp=0.036, seed=101,
    )


def build_savanna_dual(mask: int) -> list[list[str | None]]:
    return build_dual_layer_tile(
        mask, build_savanna_base(mask % 4),
        rim_light="V0", rim_mid="V1", rim_dark="V2", rim_deep="V3",
        wave_amp=0.038, seed=203,
    )


def build_alluvial_dual(mask: int) -> list[list[str | None]]:
    return build_dual_layer_tile(
        mask, build_alluvial_soil(mask % 2),
        rim_light="D0", rim_mid="D1", rim_dark="D3", rim_deep="D4",
        wave_amp=0.034, seed=307,
    )


def build_plowed_dual(mask: int) -> list[list[str | None]]:
    return build_dual_layer_tile(
        mask, build_plowed_soil(False),
        rim_light="F0", rim_mid="F1", rim_dark="F2", rim_deep="F2",
        wave_amp=0.025, seed=409,
    )


# ---------------------------------------------------------------------------
# Rows 11..14: 100% TRANSPARENT Multi-Biome Dirt Path & Cobblestone Road Overlays!
# ---------------------------------------------------------------------------

def dist_point_to_segment(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    dx, dy = bx - ax, by - ay
    if dx == 0 and dy == 0:
        return math.hypot(px - ax, py - ay)
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def road_distance(x: float, y: float, n: bool, e: bool, s: bool, w: bool, mask: int, organic: float) -> float:
    cx, cy = 7.5, 7.5
    segs: list[tuple[float, float, float, float]] = []
    if n: segs.append((cx, cy, cx, -2.0))
    if s: segs.append((cx, cy, cx, 17.0))
    if w: segs.append((cx, cy, -2.0, cy))
    if e: segs.append((cx, cy, 17.0, cy))
    d = math.hypot(x - cx, y - cy) if not segs else min(dist_point_to_segment(x, y, *seg) for seg in segs)

    edge_fade = max(0.0, min(1.0, min(x, 15.0 - x, y, 15.0 - y) / 4.5))
    wobble = organic * edge_fade * (0.65 * math.sin(x * 0.8 + y * 0.65 + mask * 0.7) + 0.35 * math.cos(x * 0.5 - y * 0.9))
    return d + wobble


def build_dirt_path_overlay(mask: int) -> list[list[str | None]]:
    """100% TRANSPARENT recessed 3/4 dirt trail overlay — works seamlessly on Grass, Savanna, Sand, Forest, Jungle, Mud, Snow!"""
    dirt = build_dirt_fill(mask % 2)
    n, e, s, w = bool(mask & 1), bool(mask & 2), bool(mask & 4), bool(mask & 8)

    half_w = 4.15
    g = make_grid(None)
    df = [[road_distance(x, y, n, e, s, w, mask, organic=0.50) for x in range(TILE)] for y in range(TILE)]

    for y in range(TILE):
        for x in range(TILE):
            d = df[y][x]
            if d > half_w:
                continue
            gx = df[y][min(15, x + 1)] - df[y][max(0, x - 1)]
            gy = df[min(15, y + 1)][x] - df[max(0, y - 1)][x]
            nw_shadow = (gx + gy) < -0.15
            se_sunlit = (gx + gy) > 0.20

            if d <= half_w - 1.85:
                g[y][x] = "D0" if (dirt[y][x] in ("D0", "D1") and hhash(x, y, mask + 11) % 3 != 0) else "D1"
            elif d <= half_w - 0.85:
                if nw_shadow and d > half_w - 1.35:
                    g[y][x] = "D3"
                else:
                    g[y][x] = dirt[y][x] if dirt[y][x] != "D0" else "D1"
            else:
                # Universal recessed earth edge (zero green grass baked!)
                if nw_shadow:
                    g[y][x] = "D4" if (hhash(x, y, mask + 23) % 4 != 0) else "D3"
                elif se_sunlit:
                    g[y][x] = "D2" if (hhash(x, y, mask + 29) % 3 == 0) else "D1"
                else:
                    g[y][x] = "D3" if (hhash(x, y, mask + 31) % 2 == 0) else "D2"
    return g


def build_cobble_road_overlay(mask: int) -> list[list[str | None]]:
    """100% TRANSPARENT medieval cobblestone road overlay with curbstones — works seamlessly on ANY biome!"""
    cobble = build_cobble_fill(mask % 2)
    n, e, s, w = bool(mask & 1), bool(mask & 2), bool(mask & 4), bool(mask & 8)

    half_w = 4.65
    g = make_grid(None)
    df = [[road_distance(x, y, n, e, s, w, mask, organic=0.18) for x in range(TILE)] for y in range(TILE)]

    for y in range(TILE):
        for x in range(TILE):
            d = df[y][x]
            if d > half_w:
                continue
            gx = df[y][min(15, x + 1)] - df[y][max(0, x - 1)]
            gy = df[min(15, y + 1)][x] - df[max(0, y - 1)][x]
            nw_side = (gx + gy) < -0.10

            if d <= half_w - 1.45:
                g[y][x] = cobble[y][x]
            elif d <= half_w - 0.50:
                joint = ((x + y) % 3 == 0) if (abs(gx) > abs(gy) * 0.5 and abs(gy) > abs(gx) * 0.5) else (
                    (y % 3 == 0) if abs(gx) > abs(gy) else (x % 3 == 0)
                )
                if joint:
                    g[y][x] = "C4"
                elif nw_side:
                    g[y][x] = "C0" if ((x + y) % 2 == 0) else "C1"
                else:
                    g[y][x] = "C2" if ((x + y) % 3 != 0) else "C3"
            else:
                # Crisp universal curbstone grounding shadow (C4/D4 — ZERO green grass baked!)
                g[y][x] = "C3" if nw_side else "C4"
    return g


# ---------------------------------------------------------------------------
# Assemble 120-Tile Atlas & Render
# ---------------------------------------------------------------------------

def build_all_120_grids() -> tuple[list[list[list[str | None]]], list[tuple[str, int, int]]]:
    tiles: list[list[list[str | None]]] = []
    tags: list[tuple[str, int, int]] = []

    def add_group(name: str, group_tiles: list[list[list[str | None]]]) -> None:
        start = len(tiles)
        tiles.extend(group_tiles)
        tags.append((name, start, len(tiles) - 1))

    add_group("grass_base", [build_grass_base(i) for i in range(8)])
    add_group("savanna_base", [build_savanna_base(i) for i in range(8)])
    add_group("soil_and_roads_base", [
        build_alluvial_soil(0), build_alluvial_soil(1),
        build_plowed_soil(False), build_plowed_soil(True),
        build_dirt_fill(0), build_dirt_fill(1),
        build_cobble_fill(0), build_cobble_fill(1),
    ])
    add_group("grass_dual", [build_grass_dual(m) for m in range(16)])
    add_group("savanna_dual", [build_savanna_dual(m) for m in range(16)])
    add_group("alluvial_dual", [build_alluvial_dual(m) for m in range(16)])
    add_group("plowed_dual", [build_plowed_dual(m) for m in range(16)])
    add_group("dirt_path_overlay", [build_dirt_path_overlay(m) for m in range(16)])
    add_group("cobble_road_overlay", [build_cobble_road_overlay(m) for m in range(16)])

    assert len(tiles) == COLS * ROWS == 120
    return tiles, tags


def render_atlas(grids: list[list[list[str | None]]], palette: dict[str, str]) -> Image.Image:
    rgba = {k: hex_to_rgba(v) for k, v in palette.items()}
    img = Image.new("RGBA", (ATLAS_W, ATLAS_H), (0, 0, 0, 0))
    px = img.load()
    for idx, grid in enumerate(grids):
        ox = (idx % COLS) * TILE
        oy = (idx // COLS) * TILE
        for y in range(TILE):
            row = grid[y]
            for x in range(TILE):
                key = row[x]
                if key is not None:
                    px[ox + x, oy + y] = rgba[key]
    return img


def build_aseprite_json(image_name: str, tags: list[tuple[str, int, int]]) -> dict:
    tile_names = []
    for i in range(8): tile_names.append(f"grass_base_{i:02d}")
    for i in range(8): tile_names.append(f"savanna_base_{i:02d}")
    tile_names.extend([
        "alluvial_soil_00", "alluvial_soil_01",
        "plowed_soil_h", "plowed_soil_v",
        "dirt_fill_00", "dirt_fill_01",
        "cobble_fill_00", "cobble_fill_01",
    ])
    for m in range(16): tile_names.append(f"grass_dual_m{m:02d}")
    for m in range(16): tile_names.append(f"savanna_dual_m{m:02d}")
    for m in range(16): tile_names.append(f"alluvial_dual_m{m:02d}")
    for m in range(16): tile_names.append(f"plowed_dual_m{m:02d}")
    for m in range(16): tile_names.append(f"dirt_path_m{m:02d}")
    for m in range(16): tile_names.append(f"cobble_road_m{m:02d}")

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
            "app": "VuLivingWorld PixelForge Tile Builder",
            "version": "2.0",
            "image": image_name,
            "format": "RGBA8888",
            "size": {"w": ATLAS_W, "h": ATLAS_H},
            "scale": "1",
            "tile_size": {"w": TILE, "h": TILE},
            "world_scale": "1px=30cm (4.8m x 4.8m per tile)",
            "dual_grid_bitmask": "TL=1, TR=2, BR=4, BL=8 (transparent alpha overlays, offset -8,-8px)",
            "road_overlay_bitmask": "N=1, E=2, S=4, W=8 (transparent alpha overlays)",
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
        '[ext_resource type="Texture2D" path="res://til001_plains_grass_savanna_sheet.png" id="1_atlas"]',
        "",
        '[sub_resource type="TileSetAtlasSource" id="TileSetAtlasSource_til001"]',
        'resource_name = "til001_plains_grass_savanna"',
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
        'sources/0 = SubResource("TileSetAtlasSource_til001")',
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
# Previews: True Multi-Layer Dual-Grid + Cross-Biome Transparent Roads Diorama!
# ---------------------------------------------------------------------------

def compose_sample_map(atlas: Image.Image) -> Image.Image:
    """12x8 multi-layer Dual-Grid diorama: roads cross Grass -> Savanna -> Alluvial Sand seamlessly!"""
    mw, mh = 12, 8
    # Base terrain layer (A=Alluvial 0, S=Savanna 1, G=Grass 2)
    base_layout = [
        "GGGGGGGGSSSS",
        "GGGGGGGSSSSS",
        "GGGGGGSSSSSS",
        "GGGGGGSSSSSS",
        "GGGGGGGSSSSS",
        "GGGGGGGGSSSS",
        "AAAGGGGGGGSS",
        "AAAAGGGGSSSS",
    ]
    # Overlay layer (P=Plowed Dual-Grid, D=Dirt Path, C=Cobble Road, .=none)
    over_layout = [
        "...D........",
        "...D........",
        "...D........",
        "...DCCCCCCC.",
        "...D..C..D..",
        ".PP.DDCDDD..",
        ".PP.DD..PP..",
        "........PP..",
    ]

    def tile_crop(idx: int) -> Image.Image:
        c, r = idx % COLS, idx // COLS
        return atlas.crop((c * TILE, r * TILE, (c + 1) * TILE, (r + 1) * TILE))

    prio_map = {"A": 0, "S": 1, "G": 2}
    def bcell(x: int, y: int) -> str:
        return base_layout[max(0, min(mh - 1, y))][max(0, min(mw - 1, x))]
    def ocell(x: int, y: int) -> str:
        return over_layout[max(0, min(mh - 1, y))][max(0, min(mw - 1, x))]

    out = Image.new("RGBA", (mw * TILE, mh * TILE), (0, 0, 0, 255))

    # 1. Base opaque lowest layer (Alluvial Sand)
    for y in range(mh):
        for x in range(mw):
            out.paste(tile_crop(16 + (hhash(x, y, 17) % 2)), (x * TILE, y * TILE))

    # 2. Dual-Grid stacked biome layers (Savanna prio 1 -> Grass prio 2) + Plowed Farmland Dual-Grid!
    def draw_dual_layer(is_on_fn, has_exact_fn, dual_start: int, solid_pick_fn) -> None:
        for dy in range(mh + 1):
            for dx in range(mw + 1):
                c0 = (dx - 1, dy - 1)
                c1 = (dx,     dy - 1)
                c2 = (dx,     dy)
                c3 = (dx - 1, dy)
                if not any(has_exact_fn(*c) for c in (c0, c1, c2, c3)):
                    continue
                m = 0
                if is_on_fn(*c0): m |= 1
                if is_on_fn(*c1): m |= 2
                if is_on_fn(*c2): m |= 4
                if is_on_fn(*c3): m |= 8
                if m == 0:
                    continue
                tid = solid_pick_fn(dx, dy) if m == 15 else (dual_start + m)
                crop = tile_crop(tid)
                px_x = dx * TILE - 8
                px_y = dy * TILE - 8
                # Clip cleanly to canvas
                sx0 = max(0, -px_x)
                sy0 = max(0, -px_y)
                sx1 = min(TILE, mw * TILE - px_x)
                sy1 = min(TILE, mh * TILE - px_y)
                if sx1 > sx0 and sy1 > sy0:
                    out.alpha_composite(crop.crop((sx0, sy0, sx1, sy1)), (px_x + sx0, px_y + sy0))

    draw_dual_layer(
        lambda x, y: prio_map[bcell(x, y)] >= 1,
        lambda x, y: bcell(x, y) == "S",
        40,
        lambda x, y: 8 + ((4 + (hhash(x, y, 55) % 4)) if (hhash(x, y, 55) % 5 == 0) else (hhash(x, y, 55) % 4)),
    )
    draw_dual_layer(
        lambda x, y: prio_map[bcell(x, y)] >= 2,
        lambda x, y: bcell(x, y) == "G",
        24,
        lambda x, y: (4 + (hhash(x, y, 77) % 4)) if (hhash(x, y, 77) % 7 in (0, 3)) else (hhash(x, y, 77) % 4),
    )
    # Plowed Farmland Dual-Grid overlay (works on both Grass and Savanna!)
    draw_dual_layer(
        lambda x, y: ocell(x, y) == "P",
        lambda x, y: ocell(x, y) == "P",
        72,
        lambda x, y: 18,
    )

    # 3. Transparent Road Overlays (Dirt Path + Cobble Road) crossing ALL biomes + 2x2 plaza center fill!
    def is_rd(x: int, y: int) -> bool:
        return ocell(x, y) in ("D", "C")

    for y in range(mh):
        for x in range(mw):
            ov = ocell(x, y)
            if ov in ("D", "C"):
                m = 0
                if is_rd(x, y - 1): m |= 1
                if is_rd(x + 1, y): m |= 2
                if is_rd(x, y + 1): m |= 4
                if is_rd(x - 1, y): m |= 8
                tid = (88 if ov == "D" else 104) + m
                out.alpha_composite(tile_crop(tid), (x * TILE, y * TILE))
                # Fill 2x2 courtyard/plaza inner corners seamlessly (no donut hole!)
                fill_crop = tile_crop((20 if ov == "D" else 22) + (hhash(x, y, 51) % 2))
                if is_rd(x + 1, y) and is_rd(x, y + 1) and is_rd(x + 1, y + 1):
                    out.alpha_composite(fill_crop.crop((8, 8, 16, 16)), (x * TILE + 8, y * TILE + 8))
                if is_rd(x - 1, y) and is_rd(x, y + 1) and is_rd(x - 1, y + 1):
                    out.alpha_composite(fill_crop.crop((0, 8, 8, 16)), (x * TILE, y * TILE + 8))
                if is_rd(x + 1, y) and is_rd(x, y - 1) and is_rd(x + 1, y - 1):
                    out.alpha_composite(fill_crop.crop((8, 0, 16, 8)), (x * TILE + 8, y * TILE))
                if is_rd(x - 1, y) and is_rd(x, y - 1) and is_rd(x - 1, y - 1):
                    out.alpha_composite(fill_crop.crop((0, 0, 8, 8)), (x * TILE, y * TILE))

    # Overlay real chr001_v1 villagers at 1px=30cm scale
    v1_sh = V1_CHR_DIR / "chr001_human_male_with_shadow_sheet.png"
    if v1_sh.is_file():
        chr_sheet = Image.open(v1_sh).convert("RGBA")
        for px_pos, py_pos, row_i in [
            (52, 42, 0),
            (92, 52, 6),
            (136, 54, 2),
            (154, 24, 1),
            (22, 92, 7),
        ]:
            crop = chr_sheet.crop((0, row_i * 8, 8, (row_i + 1) * 8))
            out.alpha_composite(crop, (px_pos, py_pos))
    return out


def build_4season_diorama(atlases: dict[str, Image.Image]) -> Image.Image:
    board = Image.new("RGBA", (1200, 860), (20, 24, 30, 255))
    draw = ImageDraw.Draw(board)
    draw.text((20, 14), "til001 v2.0 Dual-Grid + Transparent Roads - Diorama 4 Mua (Duong da/dat & Dat cay phu tu do tren Co/Thao nguyen/Phu sa)", fill=(242, 236, 214, 255))

    order = [
        ("spring", "1. MUA XUAN (var_spring)"),
        ("summer", "2. MUA HA (Mac dinh - chuan docs/01)"),
        ("autumn", "3. MUA THU (var_autumn)"),
        ("winter", "4. MUA DONG (var_winter)"),
    ]
    for i, (sk, title) in enumerate(order):
        col, row = i % 2, i // 2
        bx = 20 + col * 588
        by = 46 + row * 406
        draw.rectangle([bx - 2, by - 2, bx + 578, by + 398], fill=(30, 36, 44, 255), outline=(66, 78, 92, 255))
        draw.text((bx + 6, by + 2), title, fill=(232, 224, 196, 255))
        mp = compose_sample_map(atlases[sk])
        board.alpha_composite(mp.resize((12 * 16 * 3, 8 * 16 * 3), Image.Resampling.NEAREST), (bx, by + 16))
    return board


def build_showcase_board(atlases: dict[str, Image.Image]) -> Image.Image:
    board = Image.new("RGBA", (1120, 820), (22, 27, 34, 255))
    draw = ImageDraw.Draw(board)
    draw.text((20, 14), "til001 v2.0 - Atlas 120 o 16x16 (128x240 | 3x Nearest) Dual-Grid Alpha & Transparent Roads", fill=(244, 238, 216, 255))

    ax, ay = 24, 52
    # Checkerboard backdrop behind atlas to make alpha transparency visibly crisp!
    chk = Image.new("RGBA", (ATLAS_W * 3, ATLAS_H * 3), (36, 42, 52, 255))
    cpx = chk.load()
    for yy in range(chk.height):
        for xx in range(chk.width):
            if ((xx // 12) + (yy // 12)) % 2 == 0:
                cpx[xx, yy] = (46, 54, 66, 255)
    board.alpha_composite(chk, (ax, ay))
    draw.rectangle([ax - 2, ay - 2, ax + ATLAS_W * 3 + 2, ay + ATLAS_H * 3 + 2], outline=(82, 96, 114, 255))
    board.alpha_composite(atlases["summer"].resize((ATLAS_W * 3, ATLAS_H * 3), Image.Resampling.NEAREST), (ax, ay))

    row_labels = [
        "R0: grass_base (opaque)",
        "R1: savanna_base (opaque)",
        "R2: alluvial / plowed / dirt / cobble",
        "R3-4: grass_dual (alpha Dual-Grid)",
        "R5-6: savanna_dual (alpha Dual-Grid)",
        "R7-8: alluvial_dual (alpha Dual-Grid)",
        "R9-10: plowed_dual (alpha Dual-Grid)",
        "R11-12: dirt_path_overlay (alpha)",
        "R13-14: cobble_road_overlay (alpha)",
    ]
    row_ys = [0, 1, 2, 3.5, 5.5, 7.5, 9.5, 11.5, 13.5]
    for ry, lbl in zip(row_ys, row_labels):
        draw.text((ax + ATLAS_W * 3 + 16, int(ay + ry * 48 + 16)), lbl, fill=(196, 210, 224, 255))

    sx0, sy0 = 810, 52
    draw.text((sx0, sy0), "4 Bien the Mua (2x):", fill=(238, 224, 176, 255))
    for i, sk in enumerate(["spring", "summer", "autumn", "winter"]):
        yy = sy0 + 22 + i * 176
        draw.text((sx0, yy), f"{sk}", fill=(208, 220, 232, 255))
        crop = atlases[sk].crop((0, 0, 128, 80)).resize((256, 160), Image.Resampling.NEAREST)
        board.alpha_composite(crop, (sx0, yy + 14))
    return board


def build_seam_check(atlas: Image.Image) -> Image.Image:
    board = Image.new("RGBA", (640, 660), (22, 26, 32, 255))
    draw = ImageDraw.Draw(board)
    draw.text((16, 12), "Zero-Seam Tiling Check (6x6 tiles @ 3x Nearest)", fill=(242, 236, 214, 255))

    blocks = [
        ("Grass Swells (R0 c0..3)", [0, 1, 2, 3]),
        ("Savanna Swells (R1 c0..3)", [8, 9, 10, 11]),
        ("Sculpted Plowed Soil H (R2 c2)", [18]),
        ("Irregular Cobblestone (R2 c6..7)", [22, 23]),
    ]
    for idx, (label, tids) in enumerate(blocks):
        bx = 20 + (idx % 2) * 308
        by = 44 + (idx // 2) * 308
        draw.text((bx, by), label, fill=(210, 222, 234, 255))
        patch = Image.new("RGBA", (6 * TILE, 6 * TILE), (0, 0, 0, 255))
        for ty in range(6):
            for tx in range(6):
                tid = tids[hhash(tx, ty, 33 + idx) % len(tids)]
                c, r = tid % COLS, tid // COLS
                patch.paste(atlas.crop((c * TILE, r * TILE, (c + 1) * TILE, (r + 1) * TILE)), (tx * TILE, ty * TILE))
        board.alpha_composite(patch.resize((6 * TILE * 3, 6 * TILE * 3), Image.Resampling.NEAREST), (bx, by + 16))
    return board


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PREV_DIR.mkdir(parents=True, exist_ok=True)
    VAR_DIR.mkdir(parents=True, exist_ok=True)

    grids, tags = build_all_120_grids()
    atlases: dict[str, Image.Image] = {}
    qa_summary = {}

    for season, spec in SEASON_PALETTES.items():
        img = render_atlas(grids, spec["colors"])
        atlases[season] = img
        if season == "summer":
            png_name = "til001_plains_grass_savanna_sheet.png"
            png_path = OUT_DIR / png_name
            json_path = OUT_DIR / "til001_plains_grass_savanna_sheet.json"
        else:
            png_name = f"til001_plains_grass_savanna_var_{season}_sheet.png"
            png_path = VAR_DIR / png_name
            json_path = VAR_DIR / f"til001_plains_grass_savanna_var_{season}_sheet.json"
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

    write_aseprite_source(atlases, SEASON_PALETTES["summer"]["colors"], OUT_DIR / "til001_plains_grass_savanna.aseprite")
    write_godot4_tileset_tres(OUT_DIR / "til001_plains_grass_savanna.tres")

    build_showcase_board(atlases).save(PREV_DIR / "showcase_board.png", "PNG", optimize=True)
    build_4season_diorama(atlases).save(PREV_DIR / "diorama_4seasons.png", "PNG", optimize=True)
    build_seam_check(atlases["summer"]).save(PREV_DIR / "seam_check_6x6.png", "PNG", optimize=True)

    print(json.dumps({
        "tiles": len(grids),
        "atlas_size": f"{ATLAS_W}x{ATLAS_H}",
        "seasons": list(SEASON_PALETTES.keys()),
        "qa": qa_summary,
    }, indent=2))


if __name__ == "__main__":
    main()
