#!/usr/bin/env python3
"""VuLivingWorld Isometric 2:1 Master Terrain Builder (ADR 0005 · v2.1) — til001_iso_plains_v2.

True Isometric 2:1 terrain & living-world tileset:
  - Top diamond: 64 x 32 px (exact zero-gap, zero-overlap isometric grid)
  - Tile cell:   64 x 48 px (includes 12 px 2.5D cliff/earth skirt + organic turf overhang lip)
  - Atlas size:  512 x 576 px (8 cols x 12 rows = 96 tiles):
      Row 0  (0..7):   iso_grass (4 seamless painterly meadow variants + wildflowers, mossy rocks, clover, stump)
      Row 1  (8..15):  iso_biomes (8..9 savanna, 10..11 coastal sand, 12..13 mossy forest, 14 marsh mud, 15 plowed farm)
      Row 2  (16..23): iso_shallow_water (8 SMOOTH SEAMLESS FRAMES · soft airy sunlit aqua, subtle drifting ripples)
      Row 3  (24..31): iso_deep_water (8 SMOOTH SEAMLESS FRAMES · calm serene cerulean, gentle slow swells)
      Rows 4..5 (32..47): iso_dirt_road_overlay (16-tile soft organic dirt path, NE=1, SE=2, SW=4, NW=8)
      Rows 6..7 (48..63): iso_cobble_road_overlay (16-tile medieval cobblestone with subtle moss, NE=1, SE=2, SW=4, NW=8)
      Row 8  (64..71): iso_extra_terrain (64..65 rocky plateau/cliff, 66..67 mossy swamp bog, 68 growing crops,
                                          69 ripe golden wheat, 70 village stone plaza, 71 timber deck floor)
      Row 9  (72..79): iso_water_details (72..75 soft shoreline bank/foam NE/SE/SW/NW, 76 lily pads & lotus,
                                          77 shoreline reeds/cattails, 78 wooden pier NE-SW, 79 wooden pier NW-SE)
      Row 10 (80..87): iso_props_nature (80 flower bush, 81 mossy boulder cluster, 82 woodland fern shrub,
                                         83 wood bridge NE-SW, 84 wood bridge NW-SE, 85 signpost,
                                         86 tall layered pine tree, 87 lush painterly oak tree)
      Row 11 (88..95): iso_props_village (88 timber fence NE-SW, 89 timber fence NW-SE, 90 stone village well,
                                          91 cozy campfire hearth, 92 wooden crates & barrel, 93 copper/iron ore rock,
                                          94 orchard fruit tree, 95 wooden street lantern post)

4 Seasonal Palettes (34 studio-tuned colors each, ZERO #000000, ZERO near-duplicates, 0 semi-transparent, 0 orphan).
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

OUT_DIR = WORKSPACE / "assets" / "tiles" / "til001_iso_plains_v2"
PREV_DIR = OUT_DIR / "previews"
VAR_DIR = OUT_DIR / "variants"

CW = 64
CH = 48
DIAM_H = 32
THICK = 12
COLS = 8
ROWS = 12
ATLAS_W = COLS * CW   # 512
ATLAS_H = ROWS * CH   # 576

# 34 studio-tuned colors per season (warm sunlit -> cool deep Colored Dark Outline, ZERO #000000)
# Water ramp (W0..W4) is deliberately airy, soft, serene daylight cerulean/aqua (NO harsh dark navy, NO neon!)
SEASON_PALETTES = {
    "summer": {
        "label": "Mùa Hạ (Mặc định · ấm áp trong trẻo)",
        "colors": {
            # Lush warm painterly meadow grass
            "G0": "#9ec862", "G1": "#80b052", "G2": "#669546", "G3": "#4c753a", "G4": "#314e2c",
            # Rich forest moss & deep canopy
            "T0": "#558c47", "T1": "#3b6d3c", "T2": "#274d31", "T3": "#183224",
            # Golden sunlit savanna & ripe wheat
            "V0": "#e0d076", "V1": "#c4b056", "V2": "#a38d3f", "V3": "#73602a",
            # Warm sand, sunlit earth, timber & 2.5D cliff skirt
            "D0": "#e4cda0", "D1": "#c9aa78", "D2": "#a38155", "D3": "#7b5b3c", "D4": "#523925",
            # Fertile plowed loam & deep warm wood outline
            "F0": "#6e462c", "F1": "#4c2e1c", "F2": "#2e1a11",
            # Warm limestone cobblestone, plateau rock & slate outline
            "C0": "#dad5c8", "C1": "#b3afa4", "C2": "#888a86", "C3": "#5d6265", "C4": "#383e45",
            # Soft airy sunlit crystal water (gentle pastel aqua -> calm cerulean -> soft lake-teal!)
            "W0": "#d8f3f0", "W1": "#9ad6d8", "W2": "#72b6ca", "W3": "#5594b0", "W4": "#3b6f8c",
            # Warm botanical floral, fruit, fire & lantern accents
            "A0": "#faf2cc", "A1": "#ef9c4c", "A2": "#de6872",
        },
    },
    "spring": {
        "label": "Mùa Xuân (Cỏ non & hoa đào nở rực)",
        "colors": {
            "G0": "#add66d", "G1": "#8bbd5a", "G2": "#6fa14c", "G3": "#527e3f", "G4": "#33542e",
            "T0": "#5e994f", "T1": "#407743", "T2": "#2a5436", "T3": "#193626",
            "V0": "#dce080", "V1": "#bfc362", "V2": "#9da047", "V3": "#6f702e",
            "D0": "#e6d1a4", "D1": "#cbb07e", "D2": "#a5855a", "D3": "#7e5f40", "D4": "#543b27",
            "F0": "#6e462d", "F1": "#4c2e1c", "F2": "#2e1a11",
            "C0": "#dedad0", "C1": "#b7b4aa", "C2": "#8c8e8b", "C3": "#606669", "C4": "#394047",
            "W0": "#e0f7f4", "W1": "#a4dedb", "W2": "#7bc0d2", "W3": "#5c9db8", "W4": "#407693",
            "A0": "#fcf6de", "A1": "#f6c456", "A2": "#f28cb0",
        },
    },
    "autumn": {
        "label": "Mùa Thu (Lá phong vàng đỏ & nước thu dịu)",
        "colors": {
            "G0": "#c8b35c", "G1": "#a89448", "G2": "#8d7b3a", "G3": "#6b5f2e", "G4": "#423e21",
            "T0": "#cc843e", "T1": "#a15e2a", "T2": "#783b1e", "T3": "#431f10",
            "V0": "#e5bc68", "V1": "#ca9b4b", "V2": "#a87a35", "V3": "#755122",
            "D0": "#dcc092", "D1": "#bf9e6e", "D2": "#997850", "D3": "#765838", "D4": "#523824",
            "F0": "#633f2e", "F1": "#422921", "F2": "#281714",
            "C0": "#d4ccc0", "C1": "#aca69b", "C2": "#84807a", "C3": "#5b5b59", "C4": "#36383a",
            "W0": "#d0e8e6", "W1": "#96c7c8", "W2": "#70a7b6", "W3": "#53869b", "W4": "#3a647a",
            "A0": "#fae084", "A1": "#eb843c", "A2": "#cb4b3c",
        },
    },
    "winter": {
        "label": "Mùa Đông (Tuyết sáng trong & hồ băng dịu)",
        "colors": {
            "G0": "#f0f5fc", "G1": "#dde8f6", "G2": "#c6d8ec", "G3": "#9db6d4", "G4": "#6985ab",
            "T0": "#7fa5ad", "T1": "#557a88", "T2": "#39576a", "T3": "#22394c",
            "V0": "#e8e0cc", "V1": "#cfc7b4", "V2": "#afa898", "V3": "#807c70",
            "D0": "#d0c1aa", "D1": "#b3a28c", "D2": "#92806c", "D3": "#716151", "D4": "#4e4137",
            "F0": "#66504d", "F1": "#463635", "F2": "#2c2122",
            "C0": "#b4c3d4", "C1": "#92a4ba", "C2": "#6e8098", "C3": "#4c5d73", "C4": "#2f3c4e",
            "W0": "#dbf2ff", "W1": "#b3dcf2", "W2": "#84b9d8", "W3": "#5d90b5", "W4": "#3c678a",
            "A0": "#fff6dc", "A1": "#e5be78", "A2": "#cf7076",
        },
    },
}


def hhash(x: int, y: int, seed: int = 0) -> int:
    n = (x * 374761393 + y * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return n ^ (n >> 16)


def make_cell() -> list[list[str | None]]:
    return [[None for _ in range(CW)] for _ in range(CH)]


def put(g: list[list[str | None]], x: int, y: int, col: str | None) -> None:
    if 0 <= x < CW and 0 <= y < CH:
        g[y][x] = col


def diamond_bounds(y: int) -> tuple[int, int] | None:
    """Exact zero-gap, zero-overlap 64x32 isometric diamond horizontal span [x0, x1] inclusive."""
    if y < 0 or y >= DIAM_H:
        return None
    ry = y if y < 16 else (31 - y)
    x0 = 31 - 2 * ry
    x1 = 32 + 2 * ry
    return x0, x1


def screen_to_iso_uv(x: int, y: int) -> tuple[float, float]:
    """Map pixel (x, y) inside 64x32 diamond to isometric tile coordinates (u, v) in [0, 1] x [0, 1]."""
    dx = (x - 31.5) / 31.0
    dy = (y - 15.5) / 15.5
    u = 0.5 + 0.5 * (dx + dy)
    v = 0.5 + 0.5 * (-dx + dy)
    return u, v


def paint_iso_block(
    top_fn,
    skirt_left_cols: tuple[str, str, str],
    skirt_right_cols: tuple[str, str, str],
    lip_left: str,
    lip_right: str,
    lip_shadow: str,
    y_offset: int = 0,
    thick: int = THICK,
    seed: int = 1,
    organic_lip: bool = True,
) -> list[list[str | None]]:
    """Build a crisp 64x48 isometric 2:1 tile block with 2.5D depth skirt & organic overhanging lip."""
    g = make_cell()
    for y in range(DIAM_H):
        b = diamond_bounds(y)
        if not b:
            continue
        x0, x1 = b
        for x in range(x0, x1 + 1):
            u, v = screen_to_iso_uv(x, y)
            col = top_fn(x, y, u, v)
            put(g, x, y + y_offset, col)

    if thick > 0:
        for x in range(1, CW - 1):
            if x <= 31:
                y_bot = 16 + (x - 1) // 2
                side_cols = skirt_left_cols
                lip_col = lip_left
            else:
                y_bot = 16 + (62 - x) // 2
                side_cols = skirt_right_cols
                lip_col = lip_right

            if organic_lip:
                lip_len = 1 + ((hhash(x // 2, seed, 41) % 3) if (x % 3 != 0) else 0)
            else:
                lip_len = 1

            for k in range(1, thick + 1):
                yy = y_bot + y_offset + k
                if yy >= CH:
                    break
                if k == thick:
                    put(g, x, yy, side_cols[2])
                elif k <= lip_len:
                    put(g, x, yy, lip_col)
                elif k == lip_len + 1:
                    put(g, x, yy, lip_shadow)
                else:
                    hv = hhash(x // 2, k, seed + 97) & 7
                    if k >= thick - 2:
                        put(g, x, yy, side_cols[2] if hv < 5 else side_cols[1])
                    elif hv == 0:
                        put(g, x, yy, side_cols[0])
                    else:
                        put(g, x, yy, side_cols[1])
            if x in (1, 62):
                for k in range(1, thick + 1):
                    put(g, x, y_bot + y_offset + k, side_cols[2])
    return g


def draw_pixel_tuft(g: list[list[str | None]], cx: int, cy: int, hi: str, mid: str, sh: str) -> None:
    """Delicate natural pixel grass blade cluster (3-5px airy tuft)."""
    for dx, dy, c in [
        (-1, -1, hi), (1, -1, hi), (0, 0, mid), (-1, 0, mid), (1, 0, sh), (0, 1, sh),
    ]:
        if 0 <= cy + dy < CH and 0 <= cx + dx < CW and g[cy + dy][cx + dx] is not None:
            g[cy + dy][cx + dx] = c


def draw_blade_pair(g: list[list[str | None]], cx: int, cy: int, hi: str, sh: str) -> None:
    for dx, dy, c in [(0, -1, hi), (1, 0, hi), (0, 0, sh)]:
        if 0 <= cy + dy < CH and 0 <= cx + dx < CW and g[cy + dy][cx + dx] is not None:
            g[cy + dy][cx + dx] = c


# ---------------------------------------------------------------------------
# Row 0 (0..7): Calm, Seamless Painterly Meadow Grass (ZERO grid noise / blotches!)
# ---------------------------------------------------------------------------

def build_iso_grass(variant: int) -> list[list[str | None]]:
    """Velvety, 100% seamless calm meadow grass (ZERO round blobs, ZERO repeating grid spots!)."""
    def top_fn(x: int, y: int, u: float, v: float) -> str:
        return "G2"

    g = paint_iso_block(
        top_fn,
        skirt_left_cols=("D2", "D3", "D4"),
        skirt_right_cols=("D3", "D4", "F2"),
        lip_left="G1",
        lip_right="G3",
        lip_shadow="G4",
        seed=10 + variant,
    )

    # Delicate, tiny sunlit meadow grass blades (asymmetric per variant — NO circles, NO dark holes!)
    wisps = [
        [(24, 15), (41, 18)],
        [(33, 12), (26, 21)],
        [(19, 17), (36, 15), (43, 19)],
        [(29, 14), (38, 22)],
        [(21, 16)],
        [(43, 17)],
        [(22, 18)],
        [(42, 16)],
    ]
    for wx, wy in wisps[variant]:
        put(g, wx, wy, "G1")
        put(g, wx + 1, wy, "G1")
        put(g, wx + 1, wy - 1, "G0" if (wx + variant) % 3 == 0 else "G1")

    if variant == 4:
        # Delicate meadow wildflowers (airy, soft grounding — no heavy dark spots)
        for fx, fy, fl in [(28, 14, "A0"), (33, 16, "A1"), (37, 15, "A2"), (31, 20, "A0")]:
            put(g, fx, fy + 1, "G3")
            put(g, fx + 1, fy + 1, "G1")
            put(g, fx, fy, fl)
            put(g, fx + 1, fy, "A0")
    elif variant == 5:
        # Soft small half-buried meadow stones (gentle C3/G3 base, no harsh C4 box!)
        for dx, dy, c in [
            (1, 0, "C0"), (2, 0, "C0"), (3, 0, "C1"),
            (0, 1, "C1"), (1, 1, "C1"), (2, 1, "C2"), (3, 1, "C2"), (4, 1, "C3"),
            (1, 2, "C3"), (2, 2, "C3"), (3, 2, "G3"),
            (6, 2, "C0"), (7, 2, "C1"), (6, 3, "C2"), (7, 3, "G3"),
        ]:
            put(g, 28 + dx, 14 + dy, c)
    elif variant == 6:
        # Soft sunlit clover tuft
        for dx, dy, c in [
            (2, 0, "G0"), (4, 0, "G0"),
            (1, 1, "G0"), (2, 1, "G1"), (3, 1, "G0"), (4, 1, "G1"), (5, 1, "G1"),
            (2, 2, "G1"), (3, 2, "G3"), (4, 2, "G3"),
        ]:
            put(g, 28 + dx, 14 + dy, c)
    elif variant == 7:
        # Warm weathered tree stump (softer D4 contour instead of stark F2)
        for dx, dy, c in [
            (2, 0, "D0"), (3, 0, "D0"), (4, 0, "D1"), (5, 0, "D2"),
            (1, 1, "D1"), (2, 1, "D1"), (3, 1, "D2"), (4, 1, "D1"), (5, 1, "D3"),
            (1, 2, "D2"), (2, 2, "D3"), (3, 2, "D2"), (4, 2, "D3"), (5, 2, "D4"),
            (1, 3, "D3"), (2, 3, "G1"), (3, 3, "D3"), (4, 3, "D4"), (5, 3, "D4"),
            (2, 4, "G3"), (3, 4, "G3"), (4, 4, "G3"), (5, 4, "G3"),
        ]:
            put(g, 28 + dx, 14 + dy, c)
    return g


# ---------------------------------------------------------------------------
# Row 1 (8..15): Calm, Seamless Biomes (Savanna, Silky Sand, Forest Floor, Mud, Plowed)
# ---------------------------------------------------------------------------

def build_iso_savanna(variant: int) -> list[list[str | None]]:
    """Velvety golden prairie (ZERO round spots, ZERO dark dots, ZERO repeated pebbles!)."""
    def top_fn(x: int, y: int, u: float, v: float) -> str:
        return "V1"

    g = paint_iso_block(
        top_fn,
        skirt_left_cols=("D2", "D3", "D4"),
        skirt_right_cols=("D3", "D4", "F2"),
        lip_left="V0",
        lip_right="V2",
        lip_shadow="V3",
        seed=40 + variant,
    )
    if variant == 0:
        for bx, by in [(27, 16), (40, 14)]:
            put(g, bx, by, "V0"); put(g, bx + 1, by, "V0")
    else:
        for bx, by in [(24, 15), (37, 19), (32, 12)]:
            put(g, bx, by - 1, "V0"); put(g, bx + 1, by - 1, "V0")
            put(g, bx, by, "V2"); put(g, bx + 1, by, "V2")
    return g


def build_iso_sand(variant: int) -> list[list[str | None]]:
    """Silky, velvety sunlit coastal sand (ZERO stripes, ZERO circular spots!)."""
    def top_fn(x: int, y: int, u: float, v: float) -> str:
        return "D1"

    g = paint_iso_block(
        top_fn,
        skirt_left_cols=("D1", "D2", "D3"),
        skirt_right_cols=("D2", "D3", "D4"),
        lip_left="D0",
        lip_right="D2",
        lip_shadow="D3",
        seed=70 + variant,
    )
    if variant == 0:
        for rx, ry in [(25, 15), (38, 18)]:
            put(g, rx, ry, "D0"); put(g, rx + 1, ry, "D0"); put(g, rx + 2, ry, "D0")
    else:
        for rx, ry in [(23, 14), (39, 19)]:
            put(g, rx, ry, "D0"); put(g, rx + 1, ry, "D0"); put(g, rx + 2, ry, "D0")
        put(g, 33, 17, "A0"); put(g, 34, 17, "D0")
    return g


def build_iso_forest(variant: int) -> list[list[str | None]]:
    """Calm velvety mossy woodland floor (ZERO circular spots!)."""
    def top_fn(x: int, y: int, u: float, v: float) -> str:
        return "T1"

    g = paint_iso_block(
        top_fn,
        skirt_left_cols=("D3", "D4", "F2"),
        skirt_right_cols=("D4", "F1", "F2"),
        lip_left="T0",
        lip_right="T2",
        lip_shadow="T3",
        seed=90 + variant,
    )
    if variant == 0:
        for dx, dy, c in [(0,0,"T0"),(1,0,"T0"),(-1,1,"T0"),(0,1,"T0"),(1,1,"T2"),(2,1,"T0")]:
            put(g, 31 + dx, 15 + dy, c)
        put(g, 23, 17, "T0"); put(g, 24, 17, "T0")
    else:
        for dx, dy, c in [
            (1,0,"A2"),(2,0,"A1"),(0,1,"A2"),(1,1,"A1"),(2,1,"A2"),
            (1,2,"A0"),(2,2,"D1"),(1,3,"T2"),(2,3,"T2"),
            (5,2,"A2"),(6,2,"A1"),(5,3,"A0"),(6,3,"T2"),
        ]:
            put(g, 29 + dx, 14 + dy, c)
    return g


def build_iso_mud_bank() -> list[list[str | None]]:
    """Tile 14: Soft fertile riverbank earth with delicate subtle moisture."""
    def top_fn(x: int, y: int, u: float, v: float) -> str:
        w = 0.60 * math.sin((u + v) * math.tau + 0.6) + 0.40 * math.cos((u - v) * math.tau)
        if w > 0.52:
            return "D2"
        if w < -0.58:
            return "F0"
        return "D3"

    g = paint_iso_block(
        top_fn,
        skirt_left_cols=("D3", "D4", "F2"),
        skirt_right_cols=("D4", "F1", "F2"),
        lip_left="D2",
        lip_right="D4",
        lip_shadow="F2",
        seed=114,
    )
    # Soft little damp puddle
    for dx, dy, c in [(0,0,"W2"),(1,0,"W1"),(2,0,"W2"),(0,1,"W2"),(1,1,"W2"),(2,1,"W3")]:
        put(g, 31 + dx, 15 + dy, c)
    return g


def build_iso_plowed() -> list[list[str | None]]:
    """Tile 15: Sculpted isometric 2:1 farmland furrows aligned with u-axis."""
    def top_fn(x: int, y: int, u: float, v: float) -> str:
        stripe = (u * 5.0) % 1.0
        clod = hhash(x // 2, y, 123) % 7
        if stripe < 0.22:
            return "D3" if clod == 0 else "F0"
        if stripe < 0.56:
            return "F1"
        if stripe < 0.80:
            return "F2" if clod < 2 else "F1"
        return "F2"

    return paint_iso_block(
        top_fn,
        skirt_left_cols=("F0", "F1", "F2"),
        skirt_right_cols=("F1", "F2", "F2"),
        lip_left="F0",
        lip_right="F1",
        lip_shadow="F2",
        seed=125,
    )


# ---------------------------------------------------------------------------
# Rows 2 & 3 (16..23 Shallow, 24..31 Deep):
# 8 SMOOTH SEAMLESS FRAMES OF SOFT, AIRY, NATURAL WATER (NO ZEBRA STRIPES!)
# ---------------------------------------------------------------------------

def build_iso_water(frame: int, deep: bool = False) -> list[list[str | None]]:
    """
    8-frame silky calm crystal water in isometric (u, v) space:
      - Gentle y_offset=2 (soft 2px natural bank instead of jarring 4px cliff wall!).
      - Serene low-contrast aqua / cerulean surface (92% calm midtone, NO repeating white wallpaper streaks!).
      - Whisper-soft periodic ripples drifting smoothly across 8 frames.
    """
    t = frame / 8.0

    def top_fn(x: int, y: int, u: float, v: float) -> str:
        # Ultra-gentle, seamless periodic slow water swell (low contrast so large lakes look silky & calm!)
        s1 = math.sin((u + v - t) * math.tau + 0.45 * math.sin((u - v - t) * math.tau))
        s2 = math.sin((2.0 * u + 2.0 * v - t) * math.tau + 0.55 * math.cos((u - v) * math.tau))
        env = 0.5 + 0.5 * math.sin((u - v + t) * math.tau + 0.8)
        val = (0.65 * s1 + 0.35 * s2) * (0.45 + 0.55 * env)

        if deep:
            if val > 0.72:
                return "W1"
            if val < -0.68:
                return "W3"
            return "W2"
        else:
            if val > 0.76:
                return "W0"
            if val < -0.66:
                return "W2"
            return "W1"

    g = paint_iso_block(
        top_fn,
        skirt_left_cols=("W2", "W3", "W4"),
        skirt_right_cols=("W3", "W4", "W4"),
        lip_left=("W1" if not deep else "W2"),
        lip_right=("W2" if not deep else "W3"),
        lip_shadow=("W3" if not deep else "W4"),
        y_offset=2,
        thick=10,
        seed=150 + frame + (20 if deep else 0),
        organic_lip=False,
    )

    # Single delicate 2-3px sunlit shimmer gliding gently across middle frames (subtle, never busy!)
    local_t = ((frame + (3 if deep else 0)) % 8) / 8.0
    if 0.24 <= local_t <= 0.64:
        gu = 0.34 + local_t * 0.30
        gv = 0.44 + local_t * 0.24
        dx = gu - gv
        dy = gu + gv - 1.0
        px = int(round(31.5 + dx * 31.0))
        py = int(round(15.5 + dy * 15.5)) + 2
        col_glint = "W0" if not deep else "W1"
        for k in range(2):
            if 0 <= py < CH and 0 <= px + k < CW and g[py][px + k] is not None:
                g[py][px + k] = col_glint
    return g


# ---------------------------------------------------------------------------
# Rows 4..7 (32..47 Dirt, 48..63 Cobble): Beautified Soft 16-Tile Road Overlays
# ---------------------------------------------------------------------------

def dist_pt_seg(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    dx, dy = bx - ax, by - ay
    if dx == 0 and dy == 0:
        return math.hypot(px - ax, py - ay)
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def iso_road_dist(u: float, v: float, mask: int) -> float:
    segs = []
    if mask & 1: segs.append((0.5, 0.5, 0.5, -0.15))  # NE
    if mask & 2: segs.append((0.5, 0.5, 1.15, 0.5))   # SE
    if mask & 4: segs.append((0.5, 0.5, 0.5, 1.15))   # SW
    if mask & 8: segs.append((0.5, 0.5, -0.15, 0.5))  # NW
    if not segs:
        return math.hypot(u - 0.5, v - 0.5)
    return min(dist_pt_seg(u, v, *s) for s in segs)


def build_iso_road_overlay(mask: int, cobble: bool = False) -> list[list[str | None]]:
    g = make_cell()
    half_w = 0.24 if cobble else 0.22
    for y in range(DIAM_H):
        b = diamond_bounds(y)
        if not b:
            continue
        x0, x1 = b
        for x in range(x0, x1 + 1):
            u, v = screen_to_iso_uv(x, y)
            ef = max(0.0, min(1.0, min(u, 1.0 - u, v, 1.0 - v) * 3.5))
            wobble = (0.015 if cobble else 0.036) * ef * math.sin(u * 13.0 + v * 11.0 + mask)
            d = iso_road_dist(u, v, mask) + wobble
            if d > half_w:
                continue

            if cobble:
                su = u * 6.0
                sv = v * 6.0
                row_i = int(math.floor(sv))
                su_off = su + (0.5 if row_i % 2 else 0.0)
                fu = su_off % 1.0
                fv = sv % 1.0
                hv = hhash(int(su_off) + 7, row_i + 13, 500 + mask) & 7
                if d > half_w - 0.040:
                    # Soft stone curbstone (C3/C4, occasional mossy edge G3)
                    g[y][x] = "G3" if (hv == 0 and ef > 0.5) else ("C3" if (u + v < 1.0) else "C4")
                elif fu < 0.13 or fv < 0.15:
                    g[y][x] = "C3"
                elif fu < 0.34 or fv < 0.34:
                    g[y][x] = "C0" if (hv % 3 != 0) else "C1"
                elif fu > 0.82 or fv > 0.82:
                    g[y][x] = "C2"
                else:
                    g[y][x] = "C1" if (hv % 2 == 0) else "C2"
            else:
                # Warm packed village dirt road with softer natural border (D2/D3 instead of heavy D4)
                hv = hhash(x, y, 200 + mask) & 7
                if d > half_w - 0.035:
                    g[y][x] = "D3" if (hv < 5) else "D2"
                elif d < half_w - 0.095:
                    g[y][x] = "D0" if hv < 5 else "D1"
                else:
                    g[y][x] = "D1" if hv < 5 else "D2"
    return g


# ---------------------------------------------------------------------------
# Row 8 (64..71): NEW Essential Living-World Terrain Tiles!
# ---------------------------------------------------------------------------

def build_iso_rock_plateau(variant: int) -> list[list[str | None]]:
    """64..65: Natural faceted stone highland / rocky plateau (layered angular stone strata, NO oval rings!)."""
    ph = variant * 1.9
    def top_fn(x: int, y: int, u: float, v: float) -> str:
        ef = max(0.0, min(1.0, min(u, 1.0 - u, v, 1.0 - v) * 4.0))
        # Subtle natural flat rock shelves & fine grain
        w = (0.55 * math.sin((u + v * 0.6) * math.tau + ph) + 0.45 * math.cos((u * 1.3 - v) * math.tau)) * ef
        grain = ((hhash(x // 2, y, 640 + variant) & 15) / 15.0 - 0.5) * 0.26 * ef
        val = w + grain
        if val > 0.34:
            return "C0"
        if val < -0.44:
            return "C2"
        return "C1"

    g = paint_iso_block(
        top_fn,
        skirt_left_cols=("C1", "C2", "C4"),
        skirt_right_cols=("C2", "C3", "C4"),
        lip_left="C0",
        lip_right="C2",
        lip_shadow="C3",
        seed=640 + variant,
        organic_lip=False,
    )
    # Crisp hand-placed angular rock fracture lines & sunlit pebble chips
    if variant == 0:
        for dx, dy, c in [(0,0,"C3"),(1,0,"C3"),(2,1,"C3"),(3,1,"C3"),(1,-1,"C0"),(2,0,"C0")]:
            put(g, 26 + dx, 14 + dy, c)
        for dx, dy, c in [(0,0,"C0"),(1,0,"C0"),(0,1,"C2"),(1,1,"C3")]:
            put(g, 38 + dx, 18 + dy, c)
    else:
        for dx, dy, c in [(0,0,"C3"),(1,1,"C3"),(2,1,"C3"),(3,2,"C3"),(1,0,"C0"),(2,0,"C0")]:
            put(g, 33 + dx, 13 + dy, c)
        draw_pixel_tuft(g, 23, 16, "G1", "G2", "C3")
    return g


def build_iso_swamp_bog(variant: int) -> list[list[str | None]]:
    """66..67: Mossy marsh / swamp bog with shallow peat water pools & sedge tufts."""
    def top_fn(x: int, y: int, u: float, v: float) -> str:
        # Organic shallow water puddle inside mossy dark peat
        p_u = 0.48 if variant == 0 else 0.56
        p_v = 0.52 if variant == 0 else 0.44
        dist = math.hypot((u - p_u) * 1.15, (v - p_v) * 1.15)
        wob = 0.06 * math.sin(math.atan2(v - p_v, u - p_u) * 4.0 + variant * 2.0)
        if dist + wob < 0.24:
            return "W2" if (u + v < 0.98) else "W3"
        if dist + wob < 0.31:
            return "D3"
        w = math.sin((u + v) * math.tau + variant * 1.4)
        return "T1" if w > 0.1 else "T2"

    g = paint_iso_block(
        top_fn,
        skirt_left_cols=("D3", "F1", "F2"),
        skirt_right_cols=("F1", "F2", "F2"),
        lip_left="T1",
        lip_right="T2",
        lip_shadow="T3",
        seed=660 + variant,
    )
    draw_pixel_tuft(g, 19, 16, "G1", "T0", "T3")
    draw_pixel_tuft(g, 43, 18, "G1", "T0", "T3")
    return g


def build_iso_crops(ripe: bool = False) -> list[list[str | None]]:
    """68 (green sprouting crops) & 69 (golden ripe wheat) over isometric plowed furrows."""
    g = build_iso_plowed()
    # Plant neat isometric rows of sprouts or golden wheat stalks along the 5 furrows
    for row_i in range(5):
        u_c = (row_i + 0.45) / 5.0
        for step in range(4):
            v_c = 0.16 + step * 0.22
            dx = u_c - v_c
            dy = u_c + v_c - 1.0
            cx = int(round(31.5 + dx * 29.0))
            cy = int(round(15.5 + dy * 14.5))
            if ripe:
                # Lush golden wheat sheaf
                for ox, oy, col in [
                    (0, -4, "A0"), (-1, -3, "V0"), (0, -3, "V0"), (1, -3, "V0"),
                    (-1, -2, "V1"), (0, -2, "V0"), (1, -2, "V2"),
                    (0, -1, "V2"), (-1, -1, "V3"), (1, -1, "V3"), (0, 0, "V3"),
                ]:
                    put(g, cx + ox, cy + oy, col)
            else:
                # Fresh green vegetable/grain sprouts
                for ox, oy, col in [
                    (-1, -2, "G0"), (1, -2, "G0"),
                    (0, -1, "G1"), (-1, -1, "G1"), (1, -1, "G2"),
                    (0, 0, "G3"),
                ]:
                    put(g, cx + ox, cy + oy, col)
    return g


def build_iso_plaza() -> list[list[str | None]]:
    """70: Warm medieval village stone courtyard / town square plaza."""
    def top_fn(x: int, y: int, u: float, v: float) -> str:
        su = u * 4.0
        sv = v * 4.0
        ri = int(math.floor(sv))
        su_o = su + (0.5 if ri % 2 else 0.0)
        fu = su_o % 1.0
        fv = sv % 1.0
        hv = hhash(int(su_o) + 3, ri + 5, 700) & 7
        if fu < 0.10 or fv < 0.11:
            return "C3"
        if fu < 0.25 or fv < 0.25:
            return "C0" if hv < 5 else "C1"
        if fu > 0.86 or fv > 0.86:
            return "C2"
        return "C1" if hv < 5 else ("D0" if hv == 7 else "C2")

    return paint_iso_block(
        top_fn,
        skirt_left_cols=("C1", "C2", "C4"),
        skirt_right_cols=("C2", "C3", "C4"),
        lip_left="C0",
        lip_right="C2",
        lip_shadow="C3",
        seed=700,
        organic_lip=False,
    )


def build_iso_timber_deck() -> list[list[str | None]]:
    """71: Warm wooden plank deck / wharf floor."""
    def top_fn(x: int, y: int, u: float, v: float) -> str:
        plank = (u * 6.0) % 1.0
        seam = ((v * 2.0 + (int(u * 6.0) % 2) * 0.5) % 1.0)
        if plank < 0.12 or seam < 0.05:
            return "D4"
        if plank < 0.34:
            return "D0"
        if plank < 0.78:
            return "D1"
        return "D2"

    return paint_iso_block(
        top_fn,
        skirt_left_cols=("D2", "D3", "F2"),
        skirt_right_cols=("D3", "D4", "F2"),
        lip_left="D0",
        lip_right="D2",
        lip_shadow="D4",
        seed=710,
        organic_lip=False,
    )


# ---------------------------------------------------------------------------
# Row 9 (72..79): NEW Water Shoreline Overlays, Lily Pads, Reeds & Wooden Piers!
# ---------------------------------------------------------------------------

def build_iso_shore_edge(edge_idx: int) -> list[list[str | None]]:
    """72..75: Subtle delicate shoreline rim + soft water foam along 1 edge (0=NE, 1=SE, 2=SW, 3=NW).
    Aligned to y_offset=2 (matching calm water height) — slim & natural, never chunky beige tape!
    """
    g = make_cell()
    for y in range(DIAM_H):
        b = diamond_bounds(y)
        if not b:
            continue
        x0, x1 = b
        for x in range(x0, x1 + 1):
            u, v = screen_to_iso_uv(x, y)
            if edge_idx == 0:    d, along = v, u          # NE (v=0)
            elif edge_idx == 1:  d, along = 1.0 - u, v    # SE (u=1)
            elif edge_idx == 2:  d, along = 1.0 - v, u    # SW (v=1)
            else:                d, along = u, v          # NW (u=0)
            wob = 0.022 * math.sin(along * math.tau * 2.0 + edge_idx * 1.5)
            dd = d + wob
            if dd < 0.055:
                put(g, x, y + 2, "D1" if edge_idx in (0, 3) else "D2")
            elif dd < 0.115:
                put(g, x, y + 2, "W0")
    return g


def build_iso_lily_pads() -> list[list[str | None]]:
    """76: Floating green lily pads & soft pink lotus blossom over water."""
    g = make_cell()
    # Two soft floating lily pads at y_offset=4 (water surface level)
    for cx, cy, rx, ry in [(25, 19, 5, 3), (38, 22, 4, 2), (32, 15, 3, 2)]:
        for y in range(cy - ry - 1, cy + ry + 2):
            for x in range(cx - rx - 1, cx + rx + 2):
                dx = (x - cx) / max(1.0, rx)
                dy = (y - cy) / max(1.0, ry)
                if dx * dx + dy * dy <= 1.0:
                    # Notch on one side of lily pad
                    if dx > 0.35 and abs(dy) < 0.25:
                        continue
                    put(g, x, y, "G0" if dy < -0.2 else ("G1" if dx < 0.2 else "G2"))
        # Soft water ripple ring underneath
        for x in range(cx - rx, cx + rx + 1):
            if g[cy + ry][x] is None:
                put(g, x, cy + ry, "W3")
    # Tiny lotus flower on left pad
    put(g, 24, 17, "A2"); put(g, 25, 17, "A0"); put(g, 26, 17, "A2"); put(g, 25, 16, "A0")
    return g


def build_iso_reeds() -> list[list[str | None]]:
    """77: Tall shoreline cattails & marsh reeds."""
    g = make_cell()
    stalks = [(23, 22, 10, True), (26, 24, 12, False), (29, 23, 9, True), (36, 21, 11, True), (39, 23, 9, False)]
    for sx, sy, h, has_tip in stalks:
        for i in range(h):
            lean = -1 if (i > h * 0.65 and sx < 32) else (1 if (i > h * 0.65 and sx >= 32) else 0)
            col = "G3" if i < 3 else ("G2" if i < h - 2 else "G0")
            put(g, sx + lean, sy - i, col)
        if has_tip:
            lean = -1 if sx < 32 else 1
            put(g, sx + lean, sy - h + 1, "D4")
            put(g, sx + lean, sy - h + 2, "D3")
        put(g, sx - 1, sy, "G4"); put(g, sx + 1, sy, "G4")
    return g


def build_iso_pier(nw_se: bool = False) -> list[list[str | None]]:
    """78 (NE-SW) & 79 (NW-SE): Wooden riverside pier/dock with timber pilings."""
    g = make_cell()
    for y in range(DIAM_H):
        b = diamond_bounds(y)
        if not b:
            continue
        x0, x1 = b
        for x in range(x0, x1 + 1):
            u, v = screen_to_iso_uv(x, y)
            along, across = (u, v) if nw_se else (v, u)
            if abs(across - 0.5) > 0.25 or along > 0.85:
                continue
            plank = (along * 6.0) % 1.0
            if abs(across - 0.5) > 0.21:
                put(g, x, y + 1, "D3")
                put(g, x, y + 2, "F2")
            elif plank < 0.16:
                put(g, x, y + 1, "D4")
            elif plank < 0.45:
                put(g, x, y + 1, "D0")
            else:
                put(g, x, y + 1, "D1")
    # 4 corner timber pilings rising above deck & dipping into water
    posts = [(21, 14), (42, 16), (22, 22), (41, 24)] if nw_se else [(42, 14), (21, 16), (41, 22), (22, 24)]
    for px, py in posts[:2]:
        for dy in range(-5, 6):
            put(g, px - 1, py + dy, "F2")
            put(g, px, py + dy, "D0" if dy == -5 else ("D2" if dy < 3 else "D4"))
            put(g, px + 1, py + dy, "F2")
    return g


# ---------------------------------------------------------------------------
# Row 10 (80..87): Studio-Crafted Painterly Trees, Foliage, Rocks & Bridges
# (ZERO stacked black-outlined ovals! Unified volumetric leaf clusters & selective soft rim!)
# ---------------------------------------------------------------------------

def _clean_mask_orphans(pts: set[tuple[int, int]]) -> set[tuple[int, int]]:
    """Remove 1px orphan spikes so every foliage/rock silhouette has crisp 0-orphan pixel-art edges."""
    cur = set(pts)
    for _ in range(2):
        nxt = {
            (x, y) for (x, y) in cur
            if sum(((x + ox, y + oy) in cur) for ox, oy in [(-1, 0), (1, 0), (0, -1), (0, 1)]) >= 2
        }
        cur = nxt
    return cur


def paint_foliage_clusters(
    g: list[list[str | None]],
    lobes: list[tuple[float, float, float, float, float]],
    ramp: tuple[str, str, str, str, str],
    seed: int = 1,
) -> set[tuple[int, int]]:
    """Paint lush volumetric pixel-art foliage from merged organic leaf-cluster lobes.
    ramp = (hi, mid_hi, mid, sh, deep). ZERO internal black outlines; soft sunlit NW rim!
    """
    hi, mid_hi, mid, sh, deep = ramp
    pts: set[tuple[int, int]] = set()
    x0 = max(1, int(min(cx - rx - 2 for cx, cy, rx, ry, _ in lobes)))
    x1 = min(CW - 2, int(max(cx + rx + 2 for cx, cy, rx, ry, _ in lobes)))
    y0 = max(1, int(min(cy - ry - 2 for cx, cy, rx, ry, _ in lobes)))
    y1 = min(CH - 2, int(max(cy + ry + 2 for cx, cy, rx, ry, _ in lobes)))

    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            inside = False
            for idx, (cx, cy, rx, ry, _) in enumerate(lobes):
                dx = (x - cx) / rx
                dy = (y - cy) / ry
                ang = math.atan2(dy, dx)
                # Delicate leafy perimeter scallops (not wobbly blobs!)
                scallop = 0.065 * math.sin(ang * 6.0 + idx * 1.9 + seed) + 0.035 * math.cos(ang * 9.0 - idx)
                if dx * dx + dy * dy <= (1.0 + scallop) ** 2:
                    inside = True
                    break
            if inside:
                pts.add((x, y))

    pts = _clean_mask_orphans(pts)
    if not pts:
        return pts

    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    x_mid = 0.5 * (min(xs) + max(xs))
    y_mid = 0.5 * (min(ys) + max(ys))
    x_span = max(4.0, 0.5 * (max(xs) - min(xs)))
    y_span = max(4.0, 0.5 * (max(ys) - min(ys)))

    for x, y in pts:
        # Volumetric lighting from the dominant foreground leaf billow + global NW sun
        best_score = -999.0
        local_lum = 0.0
        best_bias = 0.0
        for cx, cy, rx, ry, bias in lobes:
            dx = (x - cx) / rx
            dy = (y - cy) / ry
            d2 = dx * dx + dy * dy
            if d2 <= 1.25:
                sc = (1.0 - d2) + 0.16 * bias
                if sc > best_score:
                    best_score = sc
                    local_lum = -0.58 * dx - 0.82 * dy
                    best_bias = bias

        global_lum = -0.34 * ((x - x_mid) / x_span) - 0.66 * ((y - y_mid) / y_span)
        # Organic 2x2 leaf-cluster dapple (soft clumps of sunlit leaves, never noisy confetti)
        clump = ((hhash(x // 2, y // 2, seed + 71) & 7) / 7.0 - 0.5) * 0.24
        L = 0.54 * local_lum + 0.46 * global_lum + clump + best_bias

        top_out = (x, y - 1) not in pts
        left_out = (x - 1, y) not in pts
        bot_out = (x, y + 1) not in pts
        right_out = (x + 1, y) not in pts

        if (bot_out or right_out) and not (top_out and left_out):
            # Soft shaded underside / SE contour for crisp grounding without black sticker look
            put(g, x, y, deep if L < 0.04 else sh)
        elif top_out or left_out:
            # Sunlit airy upper-left leafy edge — NO dark outline!
            put(g, x, y, hi if L > 0.02 else (mid_hi if L > -0.28 else mid))
        else:
            if L > 0.34:
                put(g, x, y, hi)
            elif L > 0.04:
                put(g, x, y, mid_hi)
            elif L > -0.28:
                put(g, x, y, mid)
            elif L > -0.56:
                put(g, x, y, sh)
            else:
                put(g, x, y, deep)
    return pts


def paint_tree_trunk(
    g: list[list[str | None]],
    cx: float,
    y_top: int,
    y_bot: int,
    top_hw: float,
    bot_hw: float,
    curve: float = 0.0,
    fork: bool = True,
) -> None:
    """Natural tapering tree trunk with subtle root flare, warm bark shading & gentle SE shadow."""
    # Clean compact grounded shadow right beneath roots (crisp pixel ellipse, no noisy dither!)
    for sy in range(y_bot - 1, y_bot + 4):
        for sx in range(int(cx - bot_hw - 6), int(cx + bot_hw + 8)):
            dx = (sx - (cx + 1.0)) / (bot_hw + 5.2)
            dy = (sy - (y_bot + 1.0)) / 2.2
            if dx * dx + dy * dy <= 1.0:
                put(g, sx, sy, "G4")

    span = max(1.0, float(y_bot - y_top))
    for y in range(y_top, y_bot + 1):
        t = (y - y_top) / span
        # Gentle organic bend + flared root base in bottom 22%
        xc = cx + curve * math.sin(t * math.pi)
        flare = ((t - 0.76) / 0.24) ** 2 * 2.4 if t > 0.76 else 0.0
        hw = top_hw + (bot_hw - top_hw) * (t ** 1.15) + flare
        x0 = int(round(xc - hw))
        x1 = int(round(xc + hw))
        for x in range(x0, x1 + 1):
            rel = (x - xc) / max(1.0, hw)
            bark = hhash(x, y // 2, 811) & 3
            if y <= y_top + 2:
                # Deep under-canopy trunk occlusion shadow
                col = "D4" if rel < 0.35 else "F2"
            elif x == x1:
                col = "D4"
            elif rel < -0.25:
                col = "D1" if bark != 0 else "D2"
            elif rel < 0.25:
                col = "D2" if bark != 0 else "D3"
            else:
                col = "D3"
            put(g, x, y, col)

    if fork:
        # Subtle upper Y-branch stubs disappearing up into canopy shade
        for i in range(4):
            put(g, int(cx - top_hw - i * 0.7), y_top + 2 - i, "D3")
            put(g, int(cx - top_hw - i * 0.7) + 1, y_top + 2 - i, "D4")
            put(g, int(cx + top_hw + i * 0.6), y_top + 3 - i, "D4")


def paint_conifer_tree(g: list[list[str | None]]) -> None:
    """86: Graceful layered alpine evergreen pine (y=2..43, grounded at y=41).
    True downward-drooping jagged conifer boughs — ZERO flat oval pancakes!
    """
    # Soft grounded shadow + compact dark-bark trunk
    paint_tree_trunk(g, cx=32.0, y_top=33, y_bot=41, top_hw=2.0, bot_hw=2.8, curve=0.0, fork=False)

    # 5 overlapping downward-sweeping bough skirts drawn bottom-to-top
    tiers = [
        # (y_top, y_bot, half_w, fronds)
        (23, 37, 15.5, 5),
        (17, 30, 13.0, 4),
        (12, 23, 10.2, 4),
        (7,  17, 7.2,  3),
        (2,  11, 4.2,  2),
    ]
    for t_idx, (yt, yb, hw, fronds) in enumerate(tiers):
        pts: set[tuple[int, int]] = set()
        h = max(1.0, float(yb - yt))
        for y in range(yt, yb + 3):
            for x in range(int(32 - hw - 2), int(32 + hw + 3)):
                t = (y - yt) / h
                if t < 0.0:
                    continue
                # Sweeping concave conifer flare
                max_w = hw * (0.14 + 0.86 * (t ** 0.88))
                dx = x - 32.0
                if abs(dx) > max_w + 0.5:
                    continue
                u = (dx / max(1.0, hw)) * 0.5 + 0.5  # [0, 1] across tier
                # Drooping jagged needle frond tips staggered organically across tiers
                frond_drop = 2.0 * abs(math.sin(u * fronds * math.pi + t_idx * 0.65)) + 1.1 * (abs(dx) / max(1.0, hw))
                if y <= yb - 1.5 + frond_drop:
                    pts.add((x, y))
        pts = _clean_mask_orphans(pts)
        for x, y in pts:
            dx = (x - 32.0) / max(1.0, hw)
            t = (y - yt) / h
            # Soft staggered needle-bough lighting (no dark vertical seam down the center!)
            u = dx * 0.5 + 0.5
            rib = 0.16 * math.sin(u * fronds * math.pi * 2.0 + t_idx * 1.15)
            lum = -0.56 * dx - 0.36 * (t - 0.45) + rib + (0.06 * t_idx)
            bot_out = (x, y + 1) not in pts
            right_out = (x + 1, y) not in pts
            top_out = (x, y - 1) not in pts
            if bot_out:
                put(g, x, y, "T3" if dx > -0.15 else "T2")
            elif right_out and not top_out:
                put(g, x, y, "T3")
            elif lum > 0.32:
                put(g, x, y, "G0" if (t_idx >= 1 and dx < 0.05) else "T0")
            elif lum > 0.04:
                put(g, x, y, "T0")
            elif lum > -0.28:
                put(g, x, y, "T1")
            else:
                put(g, x, y, "T2")

    # Crisp sunlit spire tip
    put(g, 32, 2, "G0"); put(g, 32, 3, "T0"); put(g, 31, 3, "G0")


def paint_oak_tree(g: list[list[str | None]]) -> None:
    """87: Stately, lush painterly broadleaf oak tree (y=3..43, grounded at y=41).
    9 merged organic leaf billows with rich 5-tone volume & dappled NW sunlit crowns!
    """
    paint_tree_trunk(g, cx=32.0, y_top=25, y_bot=41, top_hw=2.8, bot_hw=3.8, curve=-0.8, fork=True)

    # Asymmetric natural oak crown lobes: (cx, cy, rx, ry, lum_bias)
    oak_lobes = [
        # Deep lower-back & under-crown fullness
        (32.0, 22.0, 15.5, 8.5, -0.26),
        (21.0, 21.5, 9.5,  6.5, -0.10),
        (43.0, 22.0, 9.5,  6.5, -0.32),
        # Main lush mid-canopy billows
        (24.0, 15.0, 10.5, 7.2,  0.14),
        (39.0, 15.5, 10.2, 7.0, -0.08),
        (31.5, 16.5, 11.5, 7.5,  0.04),
        # Sunlit upper-left & top crown domes
        (27.5, 9.5,  9.2,  6.2,  0.26),
        (36.5, 10.5, 8.2,  5.6,  0.10),
        (31.5, 7.2,  6.8,  4.4,  0.30),
    ]
    paint_foliage_clusters(g, oak_lobes, ("G0", "G1", "G2", "G3", "G4"), seed=87)


def paint_fruit_tree(g: list[list[str | None]]) -> None:
    """94: Charming sunlit orchard / blossom fruit tree (y=5..43, grounded at y=41)."""
    paint_tree_trunk(g, cx=32.0, y_top=26, y_bot=41, top_hw=2.2, bot_hw=3.2, curve=0.6, fork=True)

    orchard_lobes = [
        (32.0, 22.5, 13.0, 7.2, -0.22),
        (22.5, 20.5, 8.2,  5.8, -0.05),
        (41.5, 21.0, 8.0,  5.6, -0.26),
        (26.0, 14.5, 9.2,  6.4,  0.18),
        (38.0, 15.0, 8.8,  6.2, -0.04),
        (31.8, 10.5, 8.6,  5.8,  0.26),
    ]
    pts = paint_foliage_clusters(g, orchard_lobes, ("G0", "G1", "G2", "G3", "G4"), seed=94)

    # 6 tidy ripe orchard fruits / spring blossoms nestled cleanly in leafy pockets
    for fx, fy in [(23, 17), (28, 11), (35, 14), (30, 20), (39, 19), (26, 22)]:
        if (fx, fy) in pts:
            put(g, fx, fy, "A2")
            put(g, fx + 1, fy, "A2")
            put(g, fx, fy - 1, "A0")
            if (fx, fy + 1) in pts:
                put(g, fx, fy + 1, "G3")


def paint_faceted_rock(g: list[list[str | None]], mossy: bool = True, ore: bool = False) -> None:
    """81 (mossy boulder) & 93 (copper/iron ore rock): clean chiseled stone planes, NO outline bubbles!"""
    # Sculpted angular silhouette built from 3 merged polygonal rock facets
    pts: set[tuple[int, int]] = set()
    for y in range(13, 31):
        for x in range(18, 47):
            # Main boulder body
            dx1, dy1 = (x - 30.5) / 11.2, (y - 23.0) / 7.2
            # Secondary right shoulder rock
            dx2, dy2 = (x - 39.5) / 6.4, (y - 25.5) / 4.5
            # Left low stone foot
            dx3, dy3 = (x - 22.5) / 5.2, (y - 26.2) / 3.8
            # Angular faceting via L1/L2 blend (crisp stone planes instead of balloons!)
            d1 = 0.72 * math.hypot(dx1, dy1) + 0.28 * (abs(dx1) + abs(dy1))
            d2 = 0.75 * math.hypot(dx2, dy2) + 0.25 * (abs(dx2) + abs(dy2))
            d3 = 0.75 * math.hypot(dx3, dy3) + 0.25 * (abs(dx3) + abs(dy3))
            if min(d1, d2, d3) <= 1.0:
                pts.add((x, y))
    pts = _clean_mask_orphans(pts)

    # Subtle contact ground shadow
    for sx in range(20, 46):
        if (sx, 30) in pts or (sx, 29) in pts:
            put(g, sx + 1, 30, "C4")

    for x, y in pts:
        bot_out = (x, y + 1) not in pts
        right_out = (x + 1, y) not in pts
        top_out = (x, y - 1) not in pts
        # Faceted planar stone normal (NW ridge bright C0, mid facet C1/C2, SE cliff C3)
        plane = -0.55 * ((x - 31.0) / 12.0) - 0.75 * ((y - 22.0) / 8.0)
        ridge = 0.16 if ((x - 29) * 0.4 + (y - 21) < 0) else -0.14
        val = plane + ridge
        if bot_out or (right_out and not top_out):
            put(g, x, y, "C4")
        elif val > 0.34:
            put(g, x, y, "C0")
        elif val > 0.02:
            put(g, x, y, "C1")
        elif val > -0.30:
            put(g, x, y, "C2")
        else:
            put(g, x, y, "C3")

    if mossy:
        # Soft sunlit moss drape over the upper-left boulder crest
        moss_lobes = [(28.0, 17.8, 5.2, 2.3, 0.2), (32.5, 18.6, 3.6, 1.8, 0.0)]
        for y in range(15, 22):
            for x in range(22, 37):
                if (x, y) not in pts:
                    continue
                for cx, cy, rx, ry, _ in moss_lobes:
                    if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0:
                        put(g, x, y, "G0" if y <= 17 else ("G1" if y <= 19 else "G2"))
                        break

    if ore:
        # Gleaming copper/gold mineral veins embedded in natural stone fractures
        for ox, oy in [(25, 21), (32, 22), (36, 19), (39, 25)]:
            if (ox, oy) in pts:
                put(g, ox, oy, "A0")
                put(g, ox + 1, oy, "A1")
                put(g, ox, oy + 1, "A1")
                put(g, ox + 1, oy + 1, "D3")


def draw_outlined_disc(g, cx, cy, rx, ry, fill_hi, fill_mid, fill_sh, outline, seed=0):
    """Kept only for cylindrical man-made village props (stone well rim & wooden barrel)."""
    pts = set()
    for y in range(int(cy - ry - 2), int(cy + ry + 3)):
        for x in range(int(cx - rx - 2), int(cx + rx + 3)):
            dx = (x - cx) / rx
            dy = (y - cy) / ry
            if dx * dx + dy * dy <= 1.0:
                pts.add((x, y))
    for x, y in pts:
        border = any((x + ox, y + oy) not in pts for ox, oy in [(-1, 0), (1, 0), (0, -1), (0, 1)])
        if border:
            put(g, x, y, outline)
        else:
            dx = (x - cx) / rx
            dy = (y - cy) / ry
            lum = -0.6 * dx - 0.8 * dy
            if lum > 0.22:
                put(g, x, y, fill_hi)
            elif lum < -0.25:
                put(g, x, y, fill_sh)
            else:
                put(g, x, y, fill_mid)


def build_iso_prop_nature(idx: int) -> list[list[str | None]]:
    g = make_cell()
    if idx == 0:
        # 80: Plush flowering meadow bush (unified volumetric foliage, ZERO internal black rings!)
        bush_lobes = [
            (32.0, 25.0, 10.5, 5.2, -0.18),
            (25.5, 22.8, 6.4,  4.2,  0.14),
            (38.0, 23.2, 6.2,  4.0, -0.06),
            (31.8, 20.5, 7.0,  4.2,  0.22),
        ]
        pts = paint_foliage_clusters(g, bush_lobes, ("G0", "G1", "G2", "G3", "G4"), seed=80)
        for fx, fy, fc in [(25, 21, "A2"), (36, 21, "A1"), (31, 24, "A2")]:
            if (fx, fy) in pts:
                put(g, fx, fy, fc)
                put(g, fx + 1, fy, "A0")
    elif idx == 1:
        # 81: Faceted mossy boulder cluster
        paint_faceted_rock(g, mossy=True, ore=False)
    elif idx == 2:
        # 82: Lush woodland fern & berry shrub (unified volumetric foliage!)
        shrub_lobes = [
            (32.0, 24.5, 11.0, 5.6, -0.18),
            (25.0, 22.0, 6.6,  4.4,  0.16),
            (38.5, 22.5, 6.4,  4.2, -0.08),
            (31.5, 19.8, 6.8,  4.2,  0.22),
        ]
        pts = paint_foliage_clusters(g, shrub_lobes, ("G1", "T0", "T1", "T2", "T3"), seed=82)
        for bx, by in [(27, 22), (35, 23), (38, 21)]:
            if (bx, by) in pts:
                put(g, bx, by, "A2")
    elif idx in (3, 4):
        # 83 (NE-SW) & 84 (NW-SE): Refined Isometric 2:1 Wooden Plank Bridge with corner posts!
        for y in range(DIAM_H):
            b = diamond_bounds(y)
            if not b:
                continue
            x0, x1 = b
            for x in range(x0, x1 + 1):
                u, v = screen_to_iso_uv(x, y)
                along, across = (v, u) if idx == 3 else (u, v)
                if abs(across - 0.5) > 0.27:
                    continue
                if abs(across - 0.5) > 0.21:
                    put(g, x, y - 3, "D0" if across < 0.5 else "D1")
                    put(g, x, y - 2, "D2" if across < 0.5 else "D3")
                    put(g, x, y - 1, "D4")
                    put(g, x, y, "F2")
                else:
                    plank = (along * 7.0) % 1.0
                    if plank < 0.16:
                        put(g, x, y, "F2")
                    elif plank < 0.42:
                        put(g, x, y, "D0")
                    elif plank < 0.78:
                        put(g, x, y, "D1")
                    else:
                        put(g, x, y, "D2")
    elif idx == 5:
        # 85: Wooden signpost
        for y in range(12, 30):
            put(g, 30, y, "F2"); put(g, 31, y, "D1"); put(g, 32, y, "D3"); put(g, 33, y, "F2")
        for y in range(13, 19):
            for x in range(24, 40):
                border = (y in (13, 18) or x in (24, 39))
                put(g, x, y, "F2" if border else ("D0" if y == 14 else ("D1" if y < 17 else "D2")))
        put(g, 31, 30, "F2"); put(g, 32, 30, "F2")
    elif idx == 6:
        # 86: Tall layered evergreen pine tree (graceful drooping conifer boughs!)
        paint_conifer_tree(g)
    else:
        # 87: Stately lush painterly oak tree (9-lobe volumetric canopy, zero black rings!)
        paint_oak_tree(g)
    return g


# ---------------------------------------------------------------------------
# Row 11 (88..95): NEW Living-World Village & Resource Props!
# ---------------------------------------------------------------------------

def build_iso_prop_village(idx: int) -> list[list[str | None]]:
    g = make_cell()
    if idx in (0, 1):
        # 88 (NE-SW) & 89 (NW-SE): Timber pasture/farm fence with 3 posts & 2 rails
        nw_se = (idx == 1)
        for t_i in range(32):
            u = (0.12 + 0.76 * (t_i / 31.0)) if nw_se else 0.5
            v = 0.5 if nw_se else (0.12 + 0.76 * (t_i / 31.0))
            dx, dy = u - v, u + v - 1.0
            px = int(round(31.5 + dx * 28.0))
            py = int(round(15.5 + dy * 14.0)) + 4
            # Upper & lower horizontal timber rails
            for ry in (-6, -2):
                put(g, px, py + ry - 1, "F2")
                put(g, px, py + ry, "D0" if ry == -6 else "D1")
                put(g, px, py + ry + 1, "D3")
        # 3 sturdy vertical fence posts
        for p_frac in (0.14, 0.50, 0.86):
            u = p_frac if nw_se else 0.5
            v = 0.5 if nw_se else p_frac
            dx, dy = u - v, u + v - 1.0
            px = int(round(31.5 + dx * 28.0))
            py = int(round(15.5 + dy * 14.0)) + 4
            for ry in range(-9, 3):
                put(g, px - 1, py + ry, "F2")
                put(g, px, py + ry, "D0" if ry == -9 else ("D1" if ry < -2 else "D3"))
                put(g, px + 1, py + ry, "F2")
            put(g, px, py - 10, "F2")
    elif idx == 2:
        # 90: Stone village well with timber canopy roof & sparkling water!
        # Circular stone base
        draw_outlined_disc(g, 32, 26, 11, 6, "C0", "C1", "C3", "C4", seed=2)
        draw_outlined_disc(g, 32, 22, 10, 5, "C0", "C1", "C2", "C4", seed=3)
        # Water surface inside well rim
        for y in range(20, 24):
            for x in range(26, 39):
                if ((x - 32) / 6.0) ** 2 + ((y - 22) / 2.2) ** 2 <= 1.0:
                    put(g, x, y, "W0" if (x < 31 and y == 21) else "W1")
        # 2 timber roof support posts
        for px in (23, 40):
            for y in range(11, 23):
                put(g, px - 1, y, "F2"); put(g, px, y, "D1"); put(g, px + 1, y, "F2")
        # Cozy pitched timber roof
        for ry in range(7):
            hw = 4 + ry * 2
            y = 5 + ry
            for x in range(32 - hw, 32 + hw + 1):
                border = (ry in (0, 6) or x in (32 - hw, 32 + hw))
                put(g, x, y, "F2" if border else ("D0" if x < 32 else ("D2" if ry % 2 == 0 else "D3")))
    elif idx == 3:
        # 91: Cozy village stone campfire / hearth
        # Ring of smooth stones
        for sx, sy in [(24, 24), (27, 27), (32, 28), (37, 27), (40, 24), (37, 21), (32, 20), (27, 21)]:
            for dx, dy, c in [(0,-1,"C4"),(-1,0,"C4"),(0,0,"C0"),(1,0,"C2"),(0,1,"C4")]:
                put(g, sx + dx, sy + dy, c)
        # Crossed firewood logs
        for i in range(-4, 5):
            put(g, 32 + i, 24 + i // 2, "D3"); put(g, 32 + i, 24 - i // 2, "D4")
        # Warm glowing campfire flame (A2 outer, A1 mid, A0 bright core)
        for dx, dy, c in [
            (0,-5,"A1"), (-1,-4,"A2"), (0,-4,"A1"), (1,-4,"A2"),
            (-2,-3,"A2"), (-1,-3,"A1"), (0,-3,"A0"), (1,-3,"A1"), (2,-3,"A2"),
            (-2,-2,"A2"), (-1,-2,"A1"), (0,-2,"A0"), (1,-2,"A0"), (2,-2,"A2"),
            (-1,-1,"A1"), (0,-1,"A0"), (1,-1,"A1"),
        ]:
            put(g, 32 + dx, 24 + dy, c)
    elif idx == 4:
        # 92: Wooden trade crates & barrel stack
        # Left isometric crate
        for y in range(19, 30):
            for x in range(21, 32):
                b = (y in (19, 29) or x in (21, 31) or y == 24 or x == 26)
                put(g, x, y, "F2" if b else ("D0" if y < 24 and x < 26 else ("D1" if x < 26 else "D2")))
        # Right rounded wooden barrel with iron hoops
        draw_outlined_disc(g, 38, 25, 6, 7, "D0", "D2", "D4", "F2", seed=4)
        for x in range(33, 44):
            put(g, x, 22, "C3"); put(g, x, 27, "C4")
        for x in range(35, 42):
            put(g, x, 19, "D0")
    elif idx == 5:
        # 93: Iron/Copper Ore Vein Rock (clean chiseled mineral facets!)
        paint_faceted_rock(g, mossy=False, ore=True)
    elif idx == 6:
        # 94: Sunlit Orchard / Blossom Fruit Tree (volumetric foliage, zero black rings!)
        paint_fruit_tree(g)
    else:
        # 95: Timber village street lantern post (warm glowing lamp!)
        # Stone base
        for x in range(29, 36):
            put(g, x, 31, "C4"); put(g, x, 30, "C2" if 30 <= x <= 34 else "C4")
        # Tall timber post + curved bracket
        for y in range(11, 30):
            put(g, 31, y, "F2"); put(g, 32, y, "D1"); put(g, 33, y, "F2")
        for x in range(32, 39):
            put(g, x, 11, "F2"); put(g, x, 12, "D2"); put(g, x, 13, "F2")
        # Hanging lantern with warm A0/A1 flame glow
        for y in range(14, 20):
            for x in range(36, 41):
                b = (y in (14, 19) or x in (36, 40))
                put(g, x, y, "C4" if b else ("A0" if (x == 38 and y in (16, 17)) else "A1"))
    return g


# ---------------------------------------------------------------------------
# Assemble 96-Tile Atlas (512 x 576) & Export
# ---------------------------------------------------------------------------

def build_all_96_grids() -> tuple[list[list[list[str | None]]], list[tuple[str, int, int]]]:
    tiles: list[list[list[str | None]]] = []
    tags: list[tuple[str, int, int]] = []

    def add_group(name: str, grp: list[list[list[str | None]]]) -> None:
        start = len(tiles)
        tiles.extend(grp)
        tags.append((name, start, len(tiles) - 1))

    add_group("iso_grass", [build_iso_grass(i) for i in range(8)])
    add_group("iso_biomes", [
        build_iso_savanna(0), build_iso_savanna(1),
        build_iso_sand(0), build_iso_sand(1),
        build_iso_forest(0), build_iso_forest(1),
        build_iso_mud_bank(),
        build_iso_plowed(),
    ])
    add_group("iso_shallow_water", [build_iso_water(f, False) for f in range(8)])
    add_group("iso_deep_water", [build_iso_water(f, True) for f in range(8)])
    add_group("iso_dirt_road_overlay", [build_iso_road_overlay(m, False) for m in range(16)])
    add_group("iso_cobble_road_overlay", [build_iso_road_overlay(m, True) for m in range(16)])
    add_group("iso_extra_terrain", [
        build_iso_rock_plateau(0), build_iso_rock_plateau(1),
        build_iso_swamp_bog(0), build_iso_swamp_bog(1),
        build_iso_crops(False), build_iso_crops(True),
        build_iso_plaza(), build_iso_timber_deck(),
    ])
    add_group("iso_water_details", [
        build_iso_shore_edge(0), build_iso_shore_edge(1),
        build_iso_shore_edge(2), build_iso_shore_edge(3),
        build_iso_lily_pads(), build_iso_reeds(),
        build_iso_pier(False), build_iso_pier(True),
    ])
    add_group("iso_props_nature", [build_iso_prop_nature(i) for i in range(8)])
    add_group("iso_props_village", [build_iso_prop_village(i) for i in range(8)])

    assert len(tiles) == COLS * ROWS == 96
    return tiles, tags


def render_atlas(grids: list[list[list[str | None]]], palette: dict[str, str]) -> Image.Image:
    rgba = {k: hex_to_rgba(v) for k, v in palette.items()}
    img = Image.new("RGBA", (ATLAS_W, ATLAS_H), (0, 0, 0, 0))
    px = img.load()
    for idx, grid in enumerate(grids):
        ox = (idx % COLS) * CW
        oy = (idx // COLS) * CH
        for y in range(CH):
            row = grid[y]
            for x in range(CW):
                k = row[x]
                if k is not None:
                    px[ox + x, oy + y] = rgba[k]
    return img


def build_aseprite_json(image_name: str, tags: list[tuple[str, int, int]]) -> dict:
    names = []
    for i in range(8): names.append(f"iso_grass_{i:02d}")
    names.extend([
        "iso_savanna_00", "iso_savanna_01",
        "iso_sand_00", "iso_sand_01",
        "iso_forest_00", "iso_forest_01",
        "iso_mud_bank", "iso_plowed_00",
    ])
    for f in range(8): names.append(f"iso_shallow_f{f}")
    for f in range(8): names.append(f"iso_deep_f{f}")
    for m in range(16): names.append(f"iso_dirt_road_m{m:02d}")
    for m in range(16): names.append(f"iso_cobble_road_m{m:02d}")
    names.extend([
        "iso_rock_plateau_00", "iso_rock_plateau_01",
        "iso_swamp_bog_00", "iso_swamp_bog_01",
        "iso_crops_green", "iso_crops_wheat",
        "iso_plaza_stone", "iso_timber_deck",
        "shore_ne", "shore_se", "shore_sw", "shore_nw",
        "water_lily_pads", "water_reeds", "water_pier_nesw", "water_pier_nwse",
        "prop_flower_bush", "prop_mossy_rock", "prop_shrub",
        "prop_bridge_nesw", "prop_bridge_nwse", "prop_signpost",
        "prop_pine_tree", "prop_oak_tree",
        "prop_fence_nesw", "prop_fence_nwse", "prop_stone_well",
        "prop_campfire", "prop_crates_barrel", "prop_ore_rock",
        "prop_fruit_tree", "prop_lantern_post",
    ])
    assert len(names) == 96
    frames = []
    for idx, name in enumerate(names):
        c, r = idx % COLS, idx // COLS
        frames.append({
            "filename": name,
            "frame": {"x": c * CW, "y": r * CH, "w": CW, "h": CH},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": CW, "h": CH},
            "sourceSize": {"w": CW, "h": CH},
            "duration": 140 if 16 <= idx <= 31 else 1000,
        })
    return {
        "frames": frames,
        "meta": {
            "app": "VuLivingWorld PixelForge Isometric 2:1 Master Builder",
            "version": "2.1",
            "image": image_name,
            "format": "RGBA8888",
            "size": {"w": ATLAS_W, "h": ATLAS_H},
            "scale": "1",
            "projection": "isometric_2to1",
            "diamond_size": {"w": 64, "h": 32},
            "tile_size": {"w": CW, "h": CH},
            "water_frames": 8,
            "world_scale": "1px~5-6cm (ADR 0005)",
            "road_bitmask": "NE=1, SE=2, SW=4, NW=8 (transparent alpha overlays)",
            "frameTags": [{"name": n, "from": f, "to": t, "direction": "forward"} for n, f, t in tags],
        },
    }


def write_godot4_tileset_tres(path: Path) -> None:
    lines = [
        '[gd_resource type="TileSet" load_steps=3 format=3]',
        "",
        '[ext_resource type="Texture2D" path="res://til001_iso_plains_v2_sheet.png" id="1_atlas"]',
        "",
        '[sub_resource type="TileSetAtlasSource" id="TileSetAtlasSource_til001_v2"]',
        'resource_name = "til001_iso_plains_v2"',
        'texture = ExtResource("1_atlas")',
        "texture_region_size = Vector2i(64, 48)",
    ]
    for r in range(ROWS):
        for c in range(COLS):
            lines.append(f"{c}:{r}/0 = 0")
            lines.append(f"{c}:{r}/0/texture_origin = Vector2i(0, 8)")
    lines.extend([
        "",
        "[resource]",
        "tile_shape = 1",
        "tile_size = Vector2i(64, 32)",
        'sources/0 = SubResource("TileSetAtlasSource_til001_v2")',
        "",
    ])
    path.write_text("\n".join(lines), encoding="utf-8")


def write_aseprite_source(atlases: dict[str, Image.Image], palette: dict[str, str], out_path: Path) -> None:
    ase_doc = SpriteDocument(ATLAS_W, ATLAS_H, default_fps=1)
    ase_doc.palette = [hex_to_rgba(v) for v in palette.values()]
    ase_doc.ensure_rig_layers(["terrain_iso"])
    for fi, sk in enumerate(["summer", "spring", "autumn", "winter"]):
        if fi > 0:
            ase_doc.add_frame(copy=False, duration_ms=1000)
        else:
            ase_doc.frames[0].duration_ms = 1000
        ase_doc.frames[fi].cels["terrain_iso"] = atlases[sk].copy()
        ase_doc.tag(sk, fi + 1, fi + 1)
    export_aseprite(ase_doc, out_path)


# ---------------------------------------------------------------------------
# Previews: Rich 8x8 Isometric 2:1 4-Season Diorama + Full 96-Tile Showcase Board
# ---------------------------------------------------------------------------

def compose_iso_diorama(atlas: Image.Image) -> Image.Image:
    n = 8
    # Calm, scenic, breathable riverside meadow village (clean composition, ZERO visual clutter!)
    base = [
        "FFGGGGGG",
        "FGGGGGGG",
        "GGGGGGGG",
        "GGGGGGGG",
        "GGGWWGGG",
        "GGWWWGGG",
        "GWWOGGGG",
        "WWOGGGGG",
    ]
    road = [
        "........",
        "....HE..",
        "..CCCC..",
        "..C..D..",
        "..K..D..",
        "..K..D..",
        "..DDDD..",
        "........",
    ]
    props = {
        (0, 0): 86, (1, 0): 87, (0, 1): 87,
        (3, 2): 90, (6, 2): 94,
        (6, 6): 87, (7, 5): 86,
        (3, 4): 76, (1, 6): 77,
    }
    w_px = n * 64 + 32
    h_px = n * 32 + 56
    out = Image.new("RGBA", (w_px, h_px), (22, 30, 42, 255))
    ox = w_px // 2 - 32
    oy = 24

    def crop_tile(idx: int) -> Image.Image:
        c, r = idx % COLS, idx // COLS
        return atlas.crop((c * CW, r * CH, (c + 1) * CW, (r + 1) * CH))

    def b_at(x: int, y: int) -> str:
        return base[y][x] if (0 <= x < n and 0 <= y < n) else "W"

    def r_at(x: int, y: int) -> str:
        return road[y][x] if (0 <= x < n and 0 <= y < n) else "."

    for gy in range(n):
        for gx in range(n):
            sx = ox + (gx - gy) * 32
            sy = oy + (gx + gy) * 16
            b = base[gy][gx]
            rv = road[gy][gx]
            h = hhash(gx, gy, 77)
            if rv == "P":
                tid = 15
            elif rv == "H":
                tid = 68
            elif rv == "E":
                tid = 69
            elif b == "G":
                tid = (4 + h % 3) if h % 13 == 0 else (h % 4)
            elif b == "S":
                tid = 8 if (h % 4 != 0) else 9
            elif b == "A":
                tid = 10 if (h % 5 != 0) else 11
            elif b == "F":
                tid = 12 if (h % 3 != 0) else 13
            elif b == "M":
                tid = 14
            elif b == "R":
                tid = 64 + (h % 2)
            elif b == "B":
                tid = 66 + (h % 2)
            elif b == "Q":
                tid = 70
            elif b == "W":
                tid = 16 + ((gx + gy) % 8)
            else:
                tid = 24 + ((gx + gy) % 8)
            out.alpha_composite(crop_tile(tid), (sx, sy))

            # Automatic soft shoreline foam & sand bank edges where water meets land
            if b in ("W", "O"):
                if b_at(gx, gy - 1) not in ("W", "O"): out.alpha_composite(crop_tile(72), (sx, sy))
                if b_at(gx + 1, gy) not in ("W", "O"): out.alpha_composite(crop_tile(73), (sx, sy))
                if b_at(gx, gy + 1) not in ("W", "O"): out.alpha_composite(crop_tile(74), (sx, sy))
                if b_at(gx - 1, gy) not in ("W", "O"): out.alpha_composite(crop_tile(75), (sx, sy))

            if rv in ("D", "C"):
                m = 0
                if r_at(gx, gy - 1) in ("D", "C", "K"): m |= 1
                if r_at(gx + 1, gy) in ("D", "C", "K"): m |= 2
                if r_at(gx, gy + 1) in ("D", "C", "K"): m |= 4
                if r_at(gx - 1, gy) in ("D", "C", "K"): m |= 8
                out.alpha_composite(crop_tile((32 if rv == "D" else 48) + m), (sx, sy))
            elif rv == "K":
                out.alpha_composite(crop_tile(83), (sx, sy))

            if (gx, gy) in props:
                pid = props[(gx, gy)]
                y_off = -24 if pid in (86, 87, 94) else (0 if pid in (76, 77, 78, 79, 83, 84) else -10)
                out.alpha_composite(crop_tile(pid), (sx, sy + y_off))
    return out


def build_4season_diorama(atlases: dict[str, Image.Image]) -> Image.Image:
    sample = compose_iso_diorama(atlases["summer"])
    sw, sh = sample.size
    board = Image.new("RGBA", (sw * 2 + 48, sh * 2 + 96), (18, 22, 28, 255))
    draw = ImageDraw.Draw(board)
    draw.text((16, 12), "til001_iso_plains_v2 v2.2 (96 o Isometric 2:1 · Nen diu lien mach & Cay tan khoi) - Diorama 4 Mua", fill=(244, 238, 214, 255))
    order = [
        ("spring", "1. MUA XUAN (var_spring)"),
        ("summer", "2. MUA HA (Mac dinh)"),
        ("autumn", "3. MUA THU (var_autumn)"),
        ("winter", "4. MUA DONG (var_winter)"),
    ]
    for i, (sk, title) in enumerate(order):
        col, row = i % 2, i // 2
        bx = 16 + col * (sw + 16)
        by = 40 + row * (sh + 24)
        draw.text((bx + 4, by), title, fill=(230, 222, 194, 255))
        board.alpha_composite(compose_iso_diorama(atlases[sk]), (bx, by + 16))
    return board


def build_showcase_board(atlases: dict[str, Image.Image]) -> Image.Image:
    board = Image.new("RGBA", (1080, 1210), (20, 25, 32, 255))
    draw = ImageDraw.Draw(board)
    draw.text((16, 12), "til001_iso_plains_v2 v2.2 - Full Atlas 96 o Isometric 2:1 (512x576 @ 2x Nearest)", fill=(244, 238, 216, 255))
    chk = Image.new("RGBA", (ATLAS_W * 2, ATLAS_H * 2), (32, 38, 46, 255))
    cpx = chk.load()
    for y in range(chk.height):
        for x in range(chk.width):
            if ((x // 16) + (y // 16)) % 2 == 0:
                cpx[x, y] = (42, 50, 60, 255)
    board.alpha_composite(chk, (20, 40))
    board.alpha_composite(atlases["summer"].resize((ATLAS_W * 2, ATLAS_H * 2), Image.Resampling.NEAREST), (20, 40))
    return board


def check_palette_min_dist(palette: dict[str, str]) -> tuple[float, tuple[str, str]]:
    items = [(k, hex_to_rgba(v)[:3]) for k, v in palette.items()]
    best = (999.0, ("", ""))
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            k1, c1 = items[i]
            k2, c2 = items[j]
            d = math.sqrt((c1[0] - c2[0]) ** 2 + (c1[1] - c2[1]) ** 2 + (c1[2] - c2[2]) ** 2)
            if d < best[0]:
                best = (d, (k1, k2))
    return best


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PREV_DIR.mkdir(parents=True, exist_ok=True)
    VAR_DIR.mkdir(parents=True, exist_ok=True)

    grids, tags = build_all_96_grids()
    atlases: dict[str, Image.Image] = {}
    qa_summary = {}

    for season, spec in SEASON_PALETTES.items():
        md, pair = check_palette_min_dist(spec["colors"])
        img = render_atlas(grids, spec["colors"])
        atlases[season] = img
        if season == "summer":
            png_name = "til001_iso_plains_v2_sheet.png"
            png_path = OUT_DIR / png_name
            json_path = OUT_DIR / "til001_iso_plains_v2_sheet.json"
        else:
            png_name = f"til001_iso_plains_v2_var_{season}_sheet.png"
            png_path = VAR_DIR / png_name
            json_path = VAR_DIR / f"til001_iso_plains_v2_var_{season}_sheet.json"
        img.save(png_path, "PNG", optimize=True)
        json_path.write_text(json.dumps(build_aseprite_json(png_name, tags), indent=2), encoding="utf-8")

        qa = audit_image(img, max_colors=36)
        qa_summary[season] = {
            "status": qa["status"],
            "semi_transparent_pixels": qa["antialiasing"]["semi_transparent_pixels"],
            "orphan_pixels": qa["orphan_pixels"]["orphan_pixels"],
            "unique_colors": qa["palette"]["unique_colors"],
            "near_duplicate_pairs": qa["palette"]["near_duplicate_pairs"],
            "min_palette_dist": round(md, 1),
            "closest_pair": pair,
        }

    write_aseprite_source(atlases, SEASON_PALETTES["summer"]["colors"], OUT_DIR / "til001_iso_plains_v2.aseprite")
    write_godot4_tileset_tres(OUT_DIR / "til001_iso_plains_v2.tres")
    build_4season_diorama(atlases).save(PREV_DIR / "diorama_4seasons.png", "PNG", optimize=True)
    build_showcase_board(atlases).save(PREV_DIR / "showcase_board.png", "PNG", optimize=True)

    print(json.dumps({
        "tiles": len(grids),
        "atlas_size": f"{ATLAS_W}x{ATLAS_H}",
        "seasons": list(SEASON_PALETTES.keys()),
        "qa": qa_summary,
    }, indent=2))


if __name__ == "__main__":
    main()
