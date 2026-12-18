#!/usr/bin/env python3
"""Pixel-Exact 4x6 Borderless Micro-Pixel Ordinary Male Character Builder (8-Direction Edition).

8-Way Directions (clockwise from South):
  down, down_left, left, up_left, up, up_right, right, down_right
3 Actions x 8 Directions x 4 Frames = 96 frames (8x8 engine cells, 4x6 native core).
Consistent Upper-Left (NW) sunlight + translucent South-East (SE) ground shadow across all 8 directions!
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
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
    export_rpgmaker_sheet,
    export_spritesheet,
)
from engine.qa import audit_animation, audit_image

OUT_DIR = WORKSPACE / "assets" / "characters" / "chr001_human_male_v1"
SRC_DIR = OUT_DIR / "source"
PREV_DIR = OUT_DIR / "previews"
GIF_DIR = OUT_DIR / "gifs"
LAYER_DIR = OUT_DIR / "layers"
VAR_DIR = OUT_DIR / "variants"

DIRS_8 = ["down", "down_left", "left", "up_left", "up", "up_right", "right", "down_right"]
DIRS_4 = ["down", "left", "right", "up"]

PALETTE_PRESETS = {
    "default_green": {
        "label": "Ordinary Male — Green Shirt (Video Default)",
        "colors": {
            "H": ("#b9581f", "hair crown highlight"),
            "h": ("#9f441d", "hair midtone"),
            "k": ("#652f1a", "hair right-edge shadow"),
            "E": ("#201d19", "eyes (warm dark)"),
            "S": ("#debe92", "skin lit"),
            "s": ("#a2825f", "skin right-edge shadow"),
            "T": ("#6bc75a", "shirt top-left highlight"),
            "t": ("#42bc3b", "shirt midtone"),
            "b": ("#3a9835", "shirt right-edge shadow"),
            "F": ("#6a4727", "shoes lit"),
            "f": ("#3e311f", "shoes right-edge shadow"),
        },
    },
    "blue_shirt": {
        "label": "Variant — Blue Shirt / Brown Hair",
        "colors": {
            "H": ("#855635", "hair crown highlight"),
            "h": ("#633d24", "hair midtone"),
            "k": ("#422717", "hair shadow"),
            "E": ("#201d19", "eyes"),
            "S": ("#e0c094", "skin lit"),
            "s": ("#a88660", "skin shadow"),
            "T": ("#5c9be0", "shirt highlight"),
            "t": ("#3976c4", "shirt midtone"),
            "b": ("#285696", "shirt shadow"),
            "F": ("#4a3b2e", "shoes lit"),
            "f": ("#2d241c", "shoes shadow"),
        },
    },
    "cyan_dark": {
        "label": "Variant — Cyan Shirt / Dark Skin",
        "colors": {
            "H": ("#3a3532", "hair crown highlight"),
            "h": ("#24201e", "hair midtone"),
            "k": ("#171413", "hair shadow"),
            "E": ("#141110", "eyes"),
            "S": ("#8c5d3c", "skin lit"),
            "s": ("#613e27", "skin shadow"),
            "T": ("#55d6e0", "shirt highlight"),
            "t": ("#32b0bd", "shirt midtone"),
            "b": ("#23808c", "shirt shadow"),
            "F": ("#383330", "shoes lit"),
            "f": ("#211e1c", "shoes shadow"),
        },
    },
    "silver_hair": {
        "label": "Variant — Light Green / Silver Hair",
        "colors": {
            "H": ("#f2f0eb", "hair crown highlight"),
            "h": ("#d6d2c9", "hair midtone"),
            "k": ("#a6a198", "hair shadow"),
            "E": ("#201d19", "eyes"),
            "S": ("#debe92", "skin lit"),
            "s": ("#a2825f", "skin shadow"),
            "T": ("#a8de5b", "shirt highlight"),
            "t": ("#7cc242", "shirt midtone"),
            "b": ("#589430", "shirt shadow"),
            "F": ("#453c34", "shoes lit"),
            "f": ("#29231f", "shoes shadow"),
        },
    },
}

RIG_LAYERS = ["legs", "torso", "arms", "head", "hair"]
CELL_W, CELL_H = 8, 8
CHAR_X0, CHAR_Y0 = 2, 1
NATIVE_W, NATIVE_H = 4, 6
SHADOW_RGBA = (18, 16, 10, 74)


def empty_grid(w: int = CELL_W, h: int = CELL_H) -> list[list[str]]:
    return [["." for _ in range(w)] for _ in range(h)]


def paint_rows(grid: list[list[str]], y0: int, x0: int, rows: list[str]) -> None:
    h, w = len(grid), len(grid[0])
    for r_idx, row in enumerate(rows):
        y = y0 + r_idx
        if not (0 <= y < h):
            continue
        for c_idx, ch in enumerate(row):
            x = x0 + c_idx
            if 0 <= x < w and ch != ".":
                grid[y][x] = ch


def compose_grids(layer_grids: dict[str, list[list[str]]]) -> list[list[str]]:
    comp = empty_grid()
    for lname in RIG_LAYERS:
        g = layer_grids[lname]
        for y in range(CELL_H):
            for x in range(CELL_W):
                if g[y][x] != ".":
                    comp[y][x] = g[y][x]
    return comp


# ---------------------------------------------------------------------------
# 8-Direction 4x6 Borderless Micro-Pixel Anatomy (NW Upper-Left Sunlight!)
# ---------------------------------------------------------------------------

def build_frame_layers(direction: str, action: str, fi: int) -> dict[str, list[list[str]]]:
    g = {name: empty_grid() for name in RIG_LAYERS}
    blink = (action == "idle" and fi == 3)
    breath = (action == "idle" and fi == 1)
    x0, y0 = CHAR_X0, CHAR_Y0
    hair_top = "hHhk" if not breath else "hhHk"
    e = "s" if blink else "E"

    if direction == "down":
        paint_rows(g["hair"], y0 + 0, x0, [hair_top])
        paint_rows(g["head"], y0 + 1, x0, [f"{e}SS{e}", "SSSs"])
        paint_rows(g["torso"], y0 + 3, x0, ["Tttb", ".tt."])
        if action == "walk":
            paint_rows(g["arms"], y0 + 4, x0, ["t..s" if fi == 0 else ("S..b" if fi == 2 else "S..s")])
            paint_rows(g["legs"], y0 + 5, x0, ["F..." if fi == 0 else ("...f" if fi == 2 else "F..f")])
        elif action == "action":
            if fi == 1:
                paint_rows(g["arms"], y0 + 3, x0 + 4, ["s"])
                paint_rows(g["arms"], y0 + 4, x0, ["S..b"])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 2, x0 + 4, ["S"])
                paint_rows(g["arms"], y0 + 3, x0 + 4, ["s"])
                paint_rows(g["arms"], y0 + 4, x0, ["S..b"])
            else:
                paint_rows(g["arms"], y0 + 4, x0, ["S..s"])
            paint_rows(g["legs"], y0 + 5, x0, ["F..f"])
        else:
            paint_rows(g["arms"], y0 + 4, x0, ["S..s"])
            paint_rows(g["legs"], y0 + 5, x0, ["F..f"])

    elif direction == "down_left":
        # 3/4 Front-Left: BOTH eyes shifted left (col 0 & 2), back hair at col 3!
        paint_rows(g["hair"], y0 + 0, x0, [hair_top, "...k", "...k"])
        paint_rows(g["head"], y0 + 1, x0, [f"{e}S{e}.", "SSs."])
        paint_rows(g["torso"], y0 + 3, x0, ["Tttb", ".ttb"])
        if action == "walk":
            if fi == 0:
                paint_rows(g["arms"], y0 + 4, x0, ["t.s."])
                paint_rows(g["legs"], y0 + 5, x0, ["F..f"])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 4, x0, ["S..b"])
                paint_rows(g["legs"], y0 + 5, x0, ["f..F"])
            else:
                paint_rows(g["arms"], y0 + 4, x0, ["S.s."])
                paint_rows(g["legs"], y0 + 5, x0, ["F.f."])
        elif action == "action":
            if fi == 1:
                paint_rows(g["arms"], y0 + 4, x0, ["S.s."])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 3, x0 - 1, ["S"])
                paint_rows(g["arms"], y0 + 4, x0, ["s.s."])
            else:
                paint_rows(g["arms"], y0 + 4, x0, ["S.s."])
            paint_rows(g["legs"], y0 + 5, x0, ["F.f."])
        else:
            paint_rows(g["arms"], y0 + 4, x0, ["S.s."])
            paint_rows(g["legs"], y0 + 5, x0, ["F.f."])

    elif direction == "left":
        paint_rows(g["hair"], y0 + 0, x0, [hair_top, "..hk", "...k"])
        paint_rows(g["head"], y0 + 1, x0, [f"{e}S..", "SSs."])
        paint_rows(g["torso"], y0 + 3, x0, ["Ttb.", "Ttb."])
        if action == "walk":
            if fi == 0:
                paint_rows(g["arms"], y0 + 4, x0, ["..s."])
                paint_rows(g["legs"], y0 + 5, x0, ["F..f"])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 4, x0, ["S..."])
                paint_rows(g["legs"], y0 + 5, x0, ["f..F"])
            else:
                paint_rows(g["arms"], y0 + 4, x0, [".S.."])
                paint_rows(g["legs"], y0 + 5, x0, [".Ff."])
        elif action == "action":
            if fi == 1:
                paint_rows(g["arms"], y0 + 4, x0, ["S..."])
                paint_rows(g["legs"], y0 + 5, x0, [".Ff."])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 3, x0 - 1, ["S"])
                paint_rows(g["arms"], y0 + 4, x0, ["s..."])
                paint_rows(g["legs"], y0 + 5, x0, ["F..f"])
            else:
                paint_rows(g["arms"], y0 + 4, x0, [".S.."])
                paint_rows(g["legs"], y0 + 5, x0, [".Ff."])
        else:
            paint_rows(g["arms"], y0 + 4, x0, [".S.."])
            paint_rows(g["legs"], y0 + 5, x0, [".Ff."])

    elif direction == "up_left":
        # 3/4 Back-Left: 3px back hair col 1..3 + cheek sliver col 0 (NO EYE!)
        paint_rows(g["hair"], y0 + 0, x0, [hair_top, ".hhk", "..hk"])
        paint_rows(g["head"], y0 + 1, x0, ["S...", "Ss.."])
        paint_rows(g["torso"], y0 + 3, x0, ["Tttb", ".ttb"])
        if action == "walk":
            if fi == 0:
                paint_rows(g["arms"], y0 + 4, x0, ["t..s"])
                paint_rows(g["legs"], y0 + 5, x0, ["F..f"])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 4, x0, ["S..b"])
                paint_rows(g["legs"], y0 + 5, x0, ["f..F"])
            else:
                paint_rows(g["arms"], y0 + 4, x0, ["S.s."])
                paint_rows(g["legs"], y0 + 5, x0, ["F.f."])
        elif action == "action":
            if fi == 2:
                paint_rows(g["arms"], y0 + 3, x0 - 1, ["S"])
            paint_rows(g["arms"], y0 + 4, x0, ["S.s."])
            paint_rows(g["legs"], y0 + 5, x0, ["F.f."])
        else:
            paint_rows(g["arms"], y0 + 4, x0, ["S.s."])
            paint_rows(g["legs"], y0 + 5, x0, ["F.f."])

    elif direction == "up":
        paint_rows(g["hair"], y0 + 0, x0, [hair_top, "hhhk"])
        paint_rows(g["head"], y0 + 2, x0, ["SSSs"])
        paint_rows(g["torso"], y0 + 3, x0, ["Tttb", ".tt."])
        if action == "walk":
            paint_rows(g["arms"], y0 + 4, x0, ["t..s" if fi == 0 else ("S..b" if fi == 2 else "S..s")])
            paint_rows(g["legs"], y0 + 5, x0, ["F..." if fi == 0 else ("...f" if fi == 2 else "F..f")])
        elif action == "action":
            if fi == 1:
                paint_rows(g["arms"], y0 + 3, x0 + 4, ["s"])
                paint_rows(g["arms"], y0 + 4, x0, ["S..b"])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 2, x0 + 4, ["S"])
                paint_rows(g["arms"], y0 + 3, x0 + 4, ["s"])
                paint_rows(g["arms"], y0 + 4, x0, ["S..b"])
            else:
                paint_rows(g["arms"], y0 + 4, x0, ["S..s"])
            paint_rows(g["legs"], y0 + 5, x0, ["F..f"])
        else:
            paint_rows(g["arms"], y0 + 4, x0, ["S..s"])
            paint_rows(g["legs"], y0 + 5, x0, ["F..f"])

    elif direction == "up_right":
        # 3/4 Back-Right: 3px back hair col 0..2 + cheek sliver col 3 (NO EYE!), NW lit!
        paint_rows(g["hair"], y0 + 0, x0, [hair_top, "hhh.", "hk.."])
        paint_rows(g["head"], y0 + 1, x0, ["...s", "..Ss"])
        paint_rows(g["torso"], y0 + 3, x0, ["Tttb", "Ttt."])
        if action == "walk":
            if fi == 0:
                paint_rows(g["arms"], y0 + 4, x0, ["t..s"])
                paint_rows(g["legs"], y0 + 5, x0, ["f..F"])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 4, x0, ["S..b"])
                paint_rows(g["legs"], y0 + 5, x0, ["F..f"])
            else:
                paint_rows(g["arms"], y0 + 4, x0, [".S.s"])
                paint_rows(g["legs"], y0 + 5, x0, [".F.f"])
        elif action == "action":
            if fi == 2:
                paint_rows(g["arms"], y0 + 3, x0 + 4, ["s"])
            paint_rows(g["arms"], y0 + 4, x0, [".S.s"])
            paint_rows(g["legs"], y0 + 5, x0, [".F.f"])
        else:
            paint_rows(g["arms"], y0 + 4, x0, [".S.s"])
            paint_rows(g["legs"], y0 + 5, x0, [".F.f"])

    elif direction == "right":
        paint_rows(g["hair"], y0 + 0, x0, [hair_top, "hh..", "k..."])
        paint_rows(g["head"], y0 + 1, x0, [f"..S{e}", ".SSs"])
        paint_rows(g["torso"], y0 + 3, x0, [".Ttb", ".ttb"])
        if action == "walk":
            if fi == 0:
                paint_rows(g["arms"], y0 + 4, x0, [".S.."])
                paint_rows(g["legs"], y0 + 5, x0, ["f..F"])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 4, x0, ["...S"])
                paint_rows(g["legs"], y0 + 5, x0, ["F..f"])
            else:
                paint_rows(g["arms"], y0 + 4, x0, ["..S."])
                paint_rows(g["legs"], y0 + 5, x0, [".Ff."])
        elif action == "action":
            if fi == 1:
                paint_rows(g["arms"], y0 + 4, x0, ["...S"])
                paint_rows(g["legs"], y0 + 5, x0, [".Ff."])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 3, x0 + 4, ["S"])
                paint_rows(g["arms"], y0 + 4, x0, ["...s"])
                paint_rows(g["legs"], y0 + 5, x0, ["f..F"])
            else:
                paint_rows(g["arms"], y0 + 4, x0, ["..S."])
                paint_rows(g["legs"], y0 + 5, x0, [".Ff."])
        else:
            paint_rows(g["arms"], y0 + 4, x0, ["..S."])
            paint_rows(g["legs"], y0 + 5, x0, [".Ff."])

    elif direction == "down_right":
        # 3/4 Front-Right: BOTH eyes shifted right (col 1 & 3), back hair at col 0, NW lit!
        paint_rows(g["hair"], y0 + 0, x0, [hair_top, "h...", "k..."])
        paint_rows(g["head"], y0 + 1, x0, [f".{e}S{e}", ".SSs"])
        paint_rows(g["torso"], y0 + 3, x0, ["Tttb", "Ttt."])
        if action == "walk":
            if fi == 0:
                paint_rows(g["arms"], y0 + 4, x0, ["t..s"])
                paint_rows(g["legs"], y0 + 5, x0, ["f..F"])
            elif fi == 2:
                paint_rows(g["arms"], y0 + 4, x0, [".S.b"])
                paint_rows(g["legs"], y0 + 5, x0, ["F..f"])
            else:
                paint_rows(g["arms"], y0 + 4, x0, [".S.s"])
                paint_rows(g["legs"], y0 + 5, x0, [".F.f"])
        elif action == "action":
            if fi == 2:
                paint_rows(g["arms"], y0 + 3, x0 + 4, ["S"])
            paint_rows(g["arms"], y0 + 4, x0, [".S.s"])
            paint_rows(g["legs"], y0 + 5, x0, [".F.f"])
        else:
            paint_rows(g["arms"], y0 + 4, x0, [".S.s"])
            paint_rows(g["legs"], y0 + 5, x0, [".F.f"])

    return g


def shadow_mask_for_frame(direction: str, action: str, fi: int) -> list[tuple[int, int]]:
    if direction in ("left", "right") and not (action == "walk" and fi in (0, 2)):
        return [(3, 7), (4, 7), (5, 7)]
    return [(3, 7), (4, 7), (5, 7), (6, 7)]


def build_sprite_text(comp: list[list[str]], palette_colors: dict[str, tuple[str, str]], tight: bool = True) -> str:
    rows = [comp[y][CHAR_X0 : CHAR_X0 + NATIVE_W] for y in range(CHAR_Y0, CHAR_Y0 + NATIVE_H)] if tight else comp
    used = {ch for row in rows for ch in row if ch != "."}
    lines = [f"{k} = {hx}  {note}" for k, (hx, note) in palette_colors.items() if k in used]
    lines.append("---")
    lines.extend("".join(row) for row in rows)
    return "\n".join(lines) + "\n"


def add_shadow_overlay(char_img: Image.Image, shadow_pts: list[tuple[int, int]]) -> Image.Image:
    out = Image.new("RGBA", char_img.size, (0, 0, 0, 0))
    px = out.load()
    for x, y in shadow_pts:
        if 0 <= x < out.width and 0 <= y < out.height:
            px[x, y] = SHADOW_RGBA
    out.alpha_composite(char_img)
    return out


def build_variant_doc(preset_key: str):
    pcolors = PALETTE_PRESETS[preset_key]["colors"]
    phex = {k: v[0] for k, v in pcolors.items()}
    prgba = {k: hex_to_rgba(v) for k, v in phex.items()}

    actions = [
        ("idle", [320, 280, 320, 120]),
        ("walk", [140, 140, 140, 140]),
        ("action", [130, 150, 170, 130]),
    ]

    doc = SpriteDocument(CELL_W, CELL_H, default_fps=8)
    doc.palette = [(0, 0, 0, 0)] + [prgba[k] for k in pcolors]
    doc.ensure_rig_layers(RIG_LAYERS)

    fclean, fsh = {}, {}
    gidx = 0
    for action, dur_list in actions:
        for direction in DIRS_8:
            s1 = gidx + 1
            for fi in range(4):
                dur = dur_list[fi]
                if gidx > 0:
                    doc.add_frame(copy=False, duration_ms=dur)
                else:
                    doc.frames[0].duration_ms = dur
                layers = build_frame_layers(direction, action, fi)
                for lname in RIG_LAYERS:
                    doc.layer(lname)
                    grid = layers[lname]
                    for y in range(CELL_H):
                        for x in range(CELL_W):
                            ch = grid[y][x]
                            if ch != ".":
                                doc.px(x, y, phex[ch])
                c_img = doc.composite(gidx + 1)
                s_img = add_shadow_overlay(c_img, shadow_mask_for_frame(direction, action, fi))
                fclean[(action, direction, fi)] = c_img
                fsh[(action, direction, fi)] = s_img

                if preset_key == "default_green" and action == "idle" and fi == 0:
                    (SRC_DIR / f"chr001_human_male_idle_{direction}_0_4x6.txt").write_text(
                        build_sprite_text(compose_grids(layers), pcolors, tight=True), encoding="utf-8"
                    )
                gidx += 1
            doc.tag(f"{action}_{direction}", s1, gidx)

    return doc, fclean, fsh


def make_biome_patch(w: int, h: int, kind: str = "savanna") -> Image.Image:
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = im.load()
    if kind == "grass":
        cols = [hex_to_rgba("#507544"), hex_to_rgba("#4c7041"), hex_to_rgba("#557a47")]
        tuft = hex_to_rgba("#385732")
    else:
        cols = [hex_to_rgba("#ada353"), hex_to_rgba("#a79d4e"), hex_to_rgba("#b4ab58")]
        tuft = hex_to_rgba("#8e8442")
    for y in range(h):
        for x in range(w):
            v = ((x * 37 + y * 17) ^ (x * 13)) % 7
            px[x, y] = cols[0] if v < 4 else (cols[1] if v < 6 else cols[2])
            if (x * 19 + y * 29) % 31 == 0:
                px[x, y] = tuft
    return im


def build_8dir_showcase(all_sh: dict[str, dict]) -> Image.Image:
    bg = (20, 22, 26, 255)
    card = (32, 35, 42, 255)
    board = Image.new("RGBA", (920, 560), bg)
    draw = ImageDraw.Draw(board)
    main_sh = all_sh["default_green"]

    draw.text((16, 12), "VuLivingWorld - Ordinary Male 8-DIRECTION TURNTABLE (4x6 Borderless, 96 Frames, 1px=30cm)", fill=(238, 236, 224, 255))

    # Top: All 8 directions in 360° clockwise ring (8x on Savanna + 2x on Grass!)
    labels = {"down": "S (Down)", "down_left": "SW", "left": "W (Left)", "up_left": "NW",
              "up": "N (Up)", "up_right": "NE", "right": "E (Right)", "down_right": "SE"}
    sav = make_biome_patch(10, 10, "savanna").resize((80, 80), Image.Resampling.NEAREST)
    for i, d in enumerate(DIRS_8):
        x0 = 16 + i * 112
        y0 = 38
        draw.rectangle([x0, y0, x0 + 104, y0 + 132], fill=card)
        draw.text((x0 + 8, y0 + 6), labels[d], fill=(215, 224, 210, 255))
        board.alpha_composite(sav, (x0 + 12, y0 + 24))
        board.alpha_composite(main_sh[("idle", d, 0)].resize((64, 64), Image.Resampling.NEAREST), (x0 + 20, y0 + 32))
        gr = make_biome_patch(16, 8, "grass").resize((80, 20), Image.Resampling.NEAREST)
        board.alpha_composite(gr, (x0 + 12, y0 + 108))
        board.alpha_composite(main_sh[("idle", d, 0)], (x0 + 20, y0 + 114))
        board.alpha_composite(main_sh[("idle", d, 0)].resize((16, 16), Image.Resampling.NEAREST), (x0 + 50, y0 + 110))

    # Middle: All 8 WALK cycles (5x on Muted Grass — 2 columns x 4 rows)
    draw.text((16, 184), "ALL 8 DIRECTIONAL WALK CYCLES (5x on Muted Grass):", fill=(238, 236, 224, 255))
    gr_strip = make_biome_patch(44, 10, "grass").resize((220, 50), Image.Resampling.NEAREST)
    for i, d in enumerate(DIRS_8):
        col, row = i % 4, i // 4
        x0 = 16 + col * 226
        y0 = 204 + row * 72
        draw.rectangle([x0, y0, x0 + 218, y0 + 66], fill=card)
        draw.text((x0 + 6, y0 + 4), labels[d], fill=(170, 220, 180, 255))
        board.alpha_composite(gr_strip.crop((0, 0, 206, 44)), (x0 + 6, y0 + 18))
        for fi in range(4):
            up = main_sh[("walk", d, fi)].resize((40, 40), Image.Resampling.NEAREST)
            board.alpha_composite(up, (x0 + 12 + fi * 48, y0 + 20))

    # Bottom: 4 Multiplayer Variants showing diagonal 3/4 SW & SE poses (7x on Savanna!)
    draw.text((16, 362), "4 MULTIPLAYER VARIANTS — 8-DIR DIAGONAL CHECK (SW / SE / NW / NE at 7x):", fill=(238, 236, 224, 255))
    draw.rectangle([16, 382, 904, 544], fill=card)
    sav_b = make_biome_patch(124, 20, "savanna").resize((868, 140), Image.Resampling.NEAREST)
    board.alpha_composite(sav_b, (26, 392))
    for vi, vkey in enumerate(PALETTE_PRESETS):
        vs = all_sh[vkey]
        bx = 36 + vi * 214
        for di, d in enumerate(["down_left", "down_right", "up_left", "up_right"]):
            dx = bx + (di % 2) * 90
            dy = 400 + (di // 2) * 62
            board.alpha_composite(vs[("idle", d, 0)].resize((56, 56), Image.Resampling.NEAREST), (dx, dy))

    return board


def main() -> None:
    for sub in (GIF_DIR, LAYER_DIR, VAR_DIR, PREV_DIR):
        if sub.exists():
            for f in sub.glob("*"):
                if f.is_file():
                    f.unlink()
        sub.mkdir(parents=True, exist_ok=True)
    SRC_DIR.mkdir(parents=True, exist_ok=True)

    actions_durs = [
        ("idle", [320, 280, 320, 120]),
        ("walk", [140, 140, 140, 140]),
        ("action", [130, 150, 170, 130]),
    ]

    all_docs, all_clean, all_sh = {}, {}, {}
    for pkey in PALETTE_PRESETS:
        doc, fc, fs = build_variant_doc(pkey)
        all_docs[pkey], all_clean[pkey], all_sh[pkey] = doc, fc, fs

    doc = all_docs["default_green"]
    fclean = all_clean["default_green"]
    fsh = all_sh["default_green"]

    # 1. Master 8-dir 8x8 clean binary-alpha spritesheet (4 cols x 24 rows = 96 frames) + JSON
    sheet_path = OUT_DIR / "chr001_human_male_sheet.png"
    export_spritesheet(doc, sheet_path, cols=4, scale=1, json_format="aseprite")

    # 2. Master sheet WITH SE shadow baked
    sh_sheet = Image.new("RGBA", (CELL_W * 4, CELL_H * 24), (0, 0, 0, 0))
    row = 0
    for act, _ in actions_durs:
        for d in DIRS_8:
            for fi in range(4):
                sh_sheet.paste(fsh[(act, d, fi)], (fi * CELL_W, row * CELL_H))
            row += 1
    sh_sheet.save(OUT_DIR / "chr001_human_male_with_shadow_sheet.png")

    # 3. Dedicated 8-dir walk sheets (4x8) + backward-compatible 4-dir walk (4x4) & RPG Maker 3x4
    walk8_c = Image.new("RGBA", (CELL_W * 4, CELL_H * 8), (0, 0, 0, 0))
    walk8_s = Image.new("RGBA", (CELL_W * 4, CELL_H * 8), (0, 0, 0, 0))
    for r, d in enumerate(DIRS_8):
        for c in range(4):
            walk8_c.paste(fclean[("walk", d, c)], (c * CELL_W, r * CELL_H))
            walk8_s.paste(fsh[("walk", d, c)], (c * CELL_W, r * CELL_H))
    walk8_c.save(OUT_DIR / "chr001_human_male_walk_8dir.png")
    walk8_s.save(OUT_DIR / "chr001_human_male_walk_8dir_shadow.png")

    walk4_c = Image.new("RGBA", (CELL_W * 4, CELL_H * 4), (0, 0, 0, 0))
    walk4_s = Image.new("RGBA", (CELL_W * 4, CELL_H * 4), (0, 0, 0, 0))
    for r, d in enumerate(DIRS_4):
        for c in range(4):
            walk4_c.paste(fclean[("walk", d, c)], (c * CELL_W, r * CELL_H))
            walk4_s.paste(fsh[("walk", d, c)], (c * CELL_W, r * CELL_H))
    walk4_c.save(OUT_DIR / "chr001_human_male_walk_4dir.png")
    walk4_s.save(OUT_DIR / "chr001_human_male_walk_4dir_shadow.png")

    export_rpgmaker_sheet(
        {d: [fclean[("walk", d, i)] for i in range(4)] for d in DIRS_4},
        OUT_DIR / "chr001_human_male_rpgmaker_3x4.png",
    )

    # 4. Tight native 4x6 8-dir turnaround strip (32x6 px!)
    tight8 = Image.new("RGBA", (NATIVE_W * 8, NATIVE_H), (0, 0, 0, 0))
    for i, d in enumerate(DIRS_8):
        crop = fclean[("idle", d, 0)].crop((CHAR_X0, CHAR_Y0, CHAR_X0 + NATIVE_W, CHAR_Y0 + NATIVE_H))
        tight8.paste(crop, (i * NATIVE_W, 0))
    tight8.save(OUT_DIR / "chr001_human_male_4x6_turnaround_8dir.png")

    # 5. Native .aseprite binary (6 layers, 96 frames, 24 tags!)
    ase_doc = SpriteDocument(CELL_W, CELL_H, default_fps=8)
    ase_doc.palette = list(doc.palette)
    ase_doc.ensure_rig_layers(["shadow"] + RIG_LAYERS)
    ase_doc.layers[0].opacity = 74
    phex = {k: v[0] for k, v in PALETTE_PRESETS["default_green"]["colors"].items()}
    gi = 0
    for act, durs in actions_durs:
        for d in DIRS_8:
            s1 = gi + 1
            for fi in range(4):
                if gi > 0:
                    ase_doc.add_frame(copy=False, duration_ms=durs[fi])
                else:
                    ase_doc.frames[0].duration_ms = durs[fi]
                ase_doc.layer("shadow")
                for sx, sy in shadow_mask_for_frame(d, act, fi):
                    ase_doc.px(sx, sy, "#12100a")
                layers = build_frame_layers(d, act, fi)
                for lname in RIG_LAYERS:
                    ase_doc.layer(lname)
                    for y in range(CELL_H):
                        for x in range(CELL_W):
                            ch = layers[lname][y][x]
                            if ch != ".":
                                ase_doc.px(x, y, phex[ch])
                gi += 1
            ase_doc.tag(f"{act}_{d}", s1, gi)
    export_aseprite(ase_doc, OUT_DIR / "chr001_human_male.aseprite")
    export_godot_spriteframes(sheet_path, sheet_path.with_suffix(".json"), OUT_DIR / "chr001_human_male.tres")
    export_per_layer_sheets(ase_doc, LAYER_DIR, cols=4)

    # 6. All 3 multiplayer color variants (96 frames each!)
    for pkey in PALETTE_PRESETS:
        if pkey == "default_green":
            continue
        export_spritesheet(all_docs[pkey], VAR_DIR / f"chr001_human_male_var_{pkey}_sheet.png", cols=4, scale=1, json_format="aseprite")

    # 7. GIFs (24 individual + 360° 8-dir walk showcase!)
    for act, durs in actions_durs:
        for d in DIRS_8:
            export_gif([fclean[(act, d, i)] for i in range(4)], GIF_DIR / f"chr001_human_male_{act}_{d}.gif", durations_ms=durs, scale=12)
    sh_frames, sh_durs = [], []
    for d in DIRS_8:
        for fi in range(4):
            sh_frames.append(fclean[("walk", d, fi)])
            sh_durs.append(140)
    export_gif(sh_frames, GIF_DIR / "chr001_human_male_walk_8dir_showcase.gif", durations_ms=sh_durs, scale=12)

    # 8. Previews
    doc.preview_image(scale=6, cols=4, grid=False, labels=True).save(PREV_DIR / "contact_sheet_8dir.png")
    build_8dir_showcase(all_sh).save(PREV_DIR / "showcase_board.png")

    qa_sheet = audit_image(Image.open(sheet_path), grid_size=1, max_colors=16)
    qa_walks = {d: audit_animation([fclean[("walk", d, i)] for i in range(4)]) for d in DIRS_8}
    print(json.dumps({
        "directions": DIRS_8,
        "frames": len(doc.frames),
        "palette_colors_used": len(doc.used_colors()),
        "sheet_qa": qa_sheet,
        "walk_clean_all_8": all(v["clean"] for v in qa_walks.values()),
    }, indent=2))


if __name__ == "__main__":
    main()
