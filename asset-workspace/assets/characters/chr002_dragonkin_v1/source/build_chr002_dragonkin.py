#!/usr/bin/env python3
"""Borderless Micro-Pixel Dragonkin (Long Tộc — Rồng Hoá Hình Thành Người) Builder (8-Direction Edition).

8-Way Directions (clockwise from South):
  down, down_left, left, up_left, up, up_right, right, down_right
4 Actions (idle, walk, fly, flame_cast) x 8 Directions x 4 Frames = 128 frames!
16x16 cell, exact 4x6 humanoid core matching male_micro (1px = 30cm, ZERO black outline).
4 Dragon Clan Bloodlines: crimson_flame, emerald_forest, glacier_frost, obsidian_gold.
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

OUT_DIR = WORKSPACE / "assets" / "characters" / "chr002_dragonkin_v1"
SRC_DIR = OUT_DIR / "source"
PREV_DIR = OUT_DIR / "previews"
GIF_DIR = OUT_DIR / "gifs"
LAYER_DIR = OUT_DIR / "layers"
VAR_DIR = OUT_DIR / "variants"

DIRS_8 = ["down", "down_left", "left", "up_left", "up", "up_right", "right", "down_right"]
DIRS_4 = ["down", "left", "right", "up"]

W, H = 16, 16
BX, BY = 6, 6  # Exact 4x6 humanoid core: x=6..9, y=6..11!
SHADOW_RGBA = (18, 16, 10, 74)

BLOODLINES = {
    "crimson_flame": {
        "label": "Hỏa Long Tộc (Crimson Flame)",
        "colors": {
            "I": ("#ece2ce", "curved horn tip (ivory)"),
            "i": ("#b8a88f", "horn base (aged bone)"),
            "H": ("#6b1d24", "hair highlight (deep dark crimson)"),
            "h": ("#47141d", "hair midtone (dark wine-obsidian)"),
            "k": ("#240d14", "deepest shadow, eyes & boot dark"),
            "S": ("#e4c79c", "skin lit (warm noble tone)"),
            "s": ("#a88662", "skin right-edge shadow"),
            "R": ("#d4593f", "armor/wing highlight (volcanic crimson)"),
            "r": ("#af392d", "dragonscale tunic midtone"),
            "m": ("#7d2224", "tunic/wing/tail shadow"),
            "G": ("#e0b976", "wing membrane & gold accent highlight"),
            "g": ("#b9884a", "wing membrane & gold belt midtone"),
            "F": ("#561822", "armored boots lit"),
            "e": ("#f7e36e", "ignited dragon eye / hot flame core"),
            "o": ("#ef6b27", "dragon flame orange"),
            "q": ("#f3b13d", "dragon flame gold"),
        },
    },
    "emerald_forest": {
        "label": "Lục Long Tộc (Forest Emerald)",
        "colors": {
            "I": ("#ece2ce", "horn tip"),
            "i": ("#b8a88f", "horn base"),
            "H": ("#2f5930", "hair highlight (deep forest)"),
            "h": ("#1e3b22", "hair midtone (dark pine)"),
            "k": ("#122116", "deepest shadow, eyes & boot dark"),
            "S": ("#e4caa0", "skin lit"),
            "s": ("#a88a66", "skin shadow"),
            "R": ("#75ab55", "scale/wing highlight"),
            "r": ("#4d823b", "dragonscale tunic midtone"),
            "m": ("#30572b", "tunic/wing/tail shadow"),
            "G": ("#dbe0a2", "wing membrane & gold trim"),
            "g": ("#aeb876", "membrane midtone"),
            "F": ("#223d23", "boots lit"),
            "e": ("#e8ff9c", "ignited eye / flame core"),
            "o": ("#5cb846", "emerald flame"),
            "q": ("#a6e05c", "emerald flame mid"),
        },
    },
    "glacier_frost": {
        "label": "Băng Long Tộc (Glacier Frost)",
        "colors": {
            "I": ("#f0f7fc", "frost horn tip"),
            "i": ("#a3bfd4", "frost horn base"),
            "H": ("#c4d9eb", "hair highlight (ice silver)"),
            "h": ("#8aa6bf", "hair midtone (glacier silver)"),
            "k": ("#17263d", "deepest shadow, eyes & boot dark"),
            "S": ("#e8d8cc", "skin lit (cool fair)"),
            "s": ("#ab9990", "skin shadow"),
            "R": ("#8ec0e0", "scale/wing highlight"),
            "r": ("#5387b5", "dragonscale tunic midtone"),
            "m": ("#355b85", "tunic/wing/tail shadow"),
            "G": ("#e4f0f7", "wing membrane & silver trim"),
            "g": ("#b0cadb", "membrane midtone"),
            "F": ("#274166", "boots lit"),
            "e": ("#ebffff", "ignited frost eye / core"),
            "o": ("#4bc4f0", "frost breath cyan"),
            "q": ("#9ceeff", "frost breath light"),
        },
    },
    "obsidian_gold": {
        "label": "Hắc Kim Long Tộc (Royal Obsidian & Gold)",
        "colors": {
            "I": ("#f7e36e", "royal gold horn tip"),
            "i": ("#c4953b", "royal gold horn base"),
            "H": ("#423b4a", "hair highlight (obsidian)"),
            "h": ("#292330", "hair midtone (dark obsidian)"),
            "k": ("#15111a", "deepest obsidian, eyes & boots"),
            "S": ("#e2c49b", "skin lit"),
            "s": ("#a68460", "skin shadow"),
            "R": ("#5e536b", "armor/wing highlight"),
            "r": ("#3a3245", "obsidian tunic midtone"),
            "m": ("#241f2e", "tunic/wing/tail shadow"),
            "G": ("#f0cc69", "royal gold wing membrane & trim"),
            "g": ("#bf9137", "antique gold midtone"),
            "F": ("#282130", "boots lit"),
            "e": ("#fff099", "ignited imperial gold eye / core"),
            "o": ("#ef9227", "golden flame"),
            "q": ("#f3c13d", "golden flame mid"),
        },
    },
}

RIG_LAYERS = [
    "wings_back",
    "tail",
    "legs",
    "torso",
    "arms",
    "head",
    "hair",
    "horns",
    "wings_front",
    "fx_flame",
]


def empty_grid() -> list[list[str]]:
    return [["." for _ in range(W)] for _ in range(H)]


def paint_rows(grid: list[list[str]], y0: int, x0: int, rows: list[str], dy: int = 0, dx: int = 0) -> None:
    for ri, row in enumerate(rows):
        y = y0 + ri + dy
        if not (0 <= y < H):
            continue
        for ci, ch in enumerate(row):
            x = x0 + ci + dx
            if 0 <= x < W and ch != ".":
                grid[y][x] = ch


def compose_grids(layers: dict[str, list[list[str]]]) -> list[list[str]]:
    comp = empty_grid()
    for lname in RIG_LAYERS:
        g = layers[lname]
        for y in range(H):
            for x in range(W):
                if g[y][x] != ".":
                    comp[y][x] = g[y][x]
    return comp


def _paint_front_back_wings(g, layer_name: str, wing_mode: str, lift: int, is_back_view: bool = False) -> None:
    layer = g[layer_name]
    if wing_mode in ("tucked", "tucked_up"):
        dy_w = -1 if wing_mode == "tucked_up" else 0
        if is_back_view:
            paint_rows(layer, BY + 2, BX - 1, ["R....m", "RG..gm", ".rmmm."], dy=lift + dy_w)
        else:
            paint_rows(layer, BY + 2, BX - 1, ["R", "m"], dy=lift + dy_w)
            paint_rows(layer, BY + 2, BX + 4, ["m", "k"], dy=lift + dy_w)
    elif wing_mode in ("fly_up", "flare"):
        paint_rows(layer, BY - 1, BX - 4, ["RR..", "RGG.", ".rGm", "..rm"], dy=lift)
        paint_rows(layer, BY - 1, BX + 4, ["..rr", ".ggr", "mgm.", "mm.."], dy=lift)
    elif wing_mode == "fly_mid":
        paint_rows(layer, BY + 1, BX - 4, ["RRrr", "rGGg", ".mm."], dy=lift)
        paint_rows(layer, BY + 1, BX + 4, ["rrmm", "gggm", ".mm."], dy=lift)
    elif wing_mode == "fly_down":
        paint_rows(layer, BY + 2, BX - 4, ["..Rr", ".RGg", "rGm.", "m..."], dy=lift)
        paint_rows(layer, BY + 2, BX + 4, ["rm..", "ggm.", ".mgm", "...m"], dy=lift)


def _paint_34_wings(g, facing_right: bool, is_back: bool, wing_mode: str, lift: int) -> None:
    """Asymmetric 3/4 diagonal dragon wings: near/back wing wider + far wing foreshortened!"""
    # When facing_right (down_right or up_right): back of body is toward LEFT -> wider wing on LEFT, foreshortened on RIGHT!
    # When facing_left (down_left or up_left): back of body is toward RIGHT -> wider wing on RIGHT, foreshortened on LEFT!
    main_layer = g["wings_front"] if is_back else g["wings_back"]
    far_layer = g["wings_back"]
    dy_w = -1 if wing_mode == "tucked_up" else 0

    if facing_right:
        if wing_mode in ("tucked", "tucked_up"):
            if is_back:
                paint_rows(main_layer, BY + 2, BX - 2, ["Rr..m", "RGg.m", ".rmm."], dy=lift + dy_w)
            else:
                paint_rows(main_layer, BY + 2, BX - 2, ["Rr", "Gm", ".m"], dy=lift + dy_w)
                paint_rows(far_layer, BY + 2, BX + 4, ["m"], dy=lift + dy_w)
        elif wing_mode in ("fly_up", "flare"):
            paint_rows(main_layer, BY - 1, BX - 4, ["RRr.", "RGGg", ".rGm", "..rm"], dy=lift)
            paint_rows(far_layer, BY + 0, BX + 4, [".rr", "ggr", "mm."], dy=lift)
        elif wing_mode == "fly_mid":
            paint_rows(main_layer, BY + 1, BX - 4, ["RRrr", "rGGg", ".mm."], dy=lift)
            paint_rows(far_layer, BY + 1, BX + 4, ["rrm", "ggm", "mm."], dy=lift)
        elif wing_mode == "fly_down":
            paint_rows(main_layer, BY + 2, BX - 4, ["..Rr", ".RGg", "rGm.", "m..."], dy=lift)
            paint_rows(far_layer, BY + 2, BX + 4, ["rm.", "ggm", ".mm"], dy=lift)
    else:
        if wing_mode in ("tucked", "tucked_up"):
            if is_back:
                paint_rows(main_layer, BY + 2, BX - 1, ["R..rm", "R.gGm", ".mmr."], dy=lift + dy_w)
            else:
                paint_rows(far_layer, BY + 2, BX - 1, ["R"], dy=lift + dy_w)
                paint_rows(main_layer, BY + 2, BX + 4, ["Rr", "gG", "m."], dy=lift + dy_w)
        elif wing_mode in ("fly_up", "flare"):
            paint_rows(far_layer, BY + 0, BX - 3, ["RR.", "RGG", ".mm"], dy=lift)
            paint_rows(main_layer, BY - 1, BX + 4, [".rrr", "gGGr", "mgm.", "mm.."], dy=lift)
        elif wing_mode == "fly_mid":
            paint_rows(far_layer, BY + 1, BX - 3, ["RRr", "rGG", ".mm"], dy=lift)
            paint_rows(main_layer, BY + 1, BX + 4, ["rrmm", "gGGm", ".mm."], dy=lift)
        elif wing_mode == "fly_down":
            paint_rows(far_layer, BY + 2, BX - 3, [".Rr", "RGg", "mm."], dy=lift)
            paint_rows(main_layer, BY + 2, BX + 4, ["rm..", "ggm.", ".mgm", "...m"], dy=lift)


def build_frame_layers(direction: str, action: str, fi: int) -> tuple[dict[str, list[list[str]]], list[tuple[int, int]]]:
    g = {name: empty_grid() for name in RIG_LAYERS}

    lift = 0
    wing_mode = "tucked"
    tail_sway = 0
    blink = (action == "idle" and fi == 3)
    breath = (action == "idle" and fi == 1)
    eye_ignited = (action == "flame_cast" and fi in (1, 2)) or (action == "fly" and fi == 0)

    if action == "idle":
        tail_sway = [0, 1, 0, 0][fi]
        wing_mode = "tucked_up" if fi == 1 else "tucked"
    elif action == "walk":
        tail_sway = [-1, 0, 1, 0][fi]
        wing_mode = "tucked_up" if fi in (1, 3) else "tucked"
    elif action == "fly":
        lift = [-2, -3, -2, -1][fi]
        wing_mode = ["fly_up", "fly_mid", "fly_down", "fly_mid"][fi]
        tail_sway = [0, 1, 0, -1][fi]
    elif action == "flame_cast":
        wing_mode = "flare" if fi in (1, 2) else "tucked_up"
        tail_sway = 1 if fi in (1, 2) else 0

    e = "s" if blink else ("e" if eye_ignited else "k")
    htop = "hHHk" if not breath else "hhHk"
    ty = 1 if tail_sway > 0 else (-1 if tail_sway < 0 else 0)

    if direction == "down":
        _paint_front_back_wings(g, "wings_back", wing_mode, lift, is_back_view=False)
        tx = 1 if tail_sway > 0 else 0
        paint_rows(g["tail"], BY + 4, BX + 4, ["..R" if tx else ".R.", "mr." if not tx else "mrr"], dy=lift + ty)
        paint_rows(g["horns"], BY - 1, BX - 1, ["I....I", "i....i"], dy=lift)
        paint_rows(g["hair"], BY + 0, BX, [htop], dy=lift)
        paint_rows(g["head"], BY + 1, BX, [f"{e}SS{e}", "SSSs"], dy=lift)
        paint_rows(g["torso"], BY + 3, BX, ["Rrrm", ".Gg."], dy=lift)
        if action == "walk":
            paint_rows(g["arms"], BY + 4, BX, ["r..s" if fi == 0 else ("S..m" if fi == 2 else "S..s")])
            paint_rows(g["legs"], BY + 5, BX, ["F..." if fi == 0 else ("...k" if fi == 2 else "F..k")])
        elif action == "fly":
            paint_rows(g["arms"], BY + 4, BX, ["S..s"], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, [".Fk."], dy=lift)
        else:
            paint_rows(g["arms"], BY + 4, BX, ["q..o" if (action == "flame_cast" and fi in (1, 2)) else "S..s"], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, ["F..k"], dy=lift)
        if action == "flame_cast":
            fx = g["fx_flame"]
            if fi == 0: paint_rows(fx, BY + 5, BX + 1, ["oq"])
            elif fi == 1: paint_rows(fx, BY + 5, BX, [".qe.", "oqeo", ".Ro."])
            elif fi == 2: paint_rows(fx, BY + 5, BX, [".ee.", "qeeq", "RooR", ".rR."])
            elif fi == 3: paint_rows(fx, BY + 6, BX, [".qo.", ".Ro."])

    elif direction == "down_left":
        # 3/4 Front-Left: eyes at col 0 & 2, temple horns angled 3/4 left, sweeping tail back-right!
        _paint_34_wings(g, facing_right=False, is_back=False, wing_mode=wing_mode, lift=lift)
        paint_rows(g["tail"], BY + 4, BX + 3, ["m..R", ".mr."], dy=lift + ty)
        paint_rows(g["horns"], BY - 1, BX - 1, ["I...Ii", "i...i."], dy=lift)
        paint_rows(g["hair"], BY + 0, BX, [htop, "...k", "...k"], dy=lift)
        paint_rows(g["head"], BY + 1, BX, [f"{e}S{e}.", "SSs."], dy=lift)
        paint_rows(g["torso"], BY + 3, BX, ["Rrrm", ".Ggm"], dy=lift)
        if action == "walk":
            paint_rows(g["arms"], BY + 4, BX, ["r.s." if fi == 0 else ("S..m" if fi == 2 else "S.s.")])
            paint_rows(g["legs"], BY + 5, BX, ["F..k" if fi == 0 else ("k..F" if fi == 2 else "F.k.")])
        elif action == "fly":
            paint_rows(g["arms"], BY + 4, BX, ["S.s."], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, [".Fk."], dy=lift)
        else:
            paint_rows(g["arms"], BY + 4, BX, ["q.s." if (action == "flame_cast" and fi in (1, 2)) else "S.s."], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, ["F.k."], dy=lift)
        if action == "flame_cast":
            fx = g["fx_flame"]
            if fi == 0: paint_rows(fx, BY + 4, BX - 1, ["qo"])
            elif fi == 1: paint_rows(fx, BY + 4, BX - 2, [".qe", "oqe", "Ro."])
            elif fi == 2: paint_rows(fx, BY + 4, BX - 4, ["..oee", ".ooqR", "RRo.."])
            elif fi == 3: paint_rows(fx, BY + 5, BX - 3, [".qo", "oR."])

    elif direction == "left":
        paint_rows(g["horns"], BY - 1, BX + 1, ["..iI", "..i."], dy=lift)
        paint_rows(g["hair"], BY + 0, BX, [htop, "..hk", "...k"], dy=lift)
        paint_rows(g["head"], BY + 1, BX, [f"{e}S..", "SSs."], dy=lift)
        paint_rows(g["torso"], BY + 3, BX, ["Rrm.", "rgm."], dy=lift)
        if wing_mode in ("tucked", "tucked_up"):
            paint_rows(g["wings_front"], BY + 2, BX + 3, ["Rr", "gG", "m."], dy=lift + (-1 if wing_mode == "tucked_up" else 0))
        elif wing_mode in ("fly_up", "flare"):
            paint_rows(g["wings_back"], BY - 1, BX + 3, [".r..", ".rm."], dy=lift)
            paint_rows(g["wings_front"], BY - 1, BX + 3, ["..Rrr", ".rGGm", "rgGm.", ".rm.."], dy=lift)
        elif wing_mode == "fly_mid":
            paint_rows(g["wings_front"], BY + 1, BX + 3, ["Rrrrm", "gGGgm", "..mm."], dy=lift)
        elif wing_mode == "fly_down":
            paint_rows(g["wings_front"], BY + 2, BX + 3, ["Rr..", "gGm.", ".mgm", "...m"], dy=lift)
        paint_rows(g["tail"], BY + 4, BX + 3, ["m..R", ".mr."], dy=lift + ty)
        if action == "walk":
            paint_rows(g["arms"], BY + 4, BX, ["..s." if fi == 0 else ("S..." if fi == 2 else ".S..")])
            paint_rows(g["legs"], BY + 5, BX, ["F..k" if fi == 0 else ("k..F" if fi == 2 else ".Fk.")])
        elif action == "fly":
            paint_rows(g["arms"], BY + 4, BX, [".S.."], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, ["..Fk"], dy=lift)
        else:
            if action == "flame_cast" and fi in (1, 2):
                paint_rows(g["arms"], BY + 3, BX - 1, ["S"], dy=lift)
            else:
                paint_rows(g["arms"], BY + 4, BX, [".S.."], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, [".Fk."], dy=lift)
        if action == "flame_cast":
            fx = g["fx_flame"]
            if fi == 0: paint_rows(fx, BY + 3, BX - 2, ["qo"])
            elif fi == 1: paint_rows(fx, BY + 2, BX - 3, ["Ro.", "oqe", "Ro."])
            elif fi == 2: paint_rows(fx, BY + 2, BX - 5, [".RRo.", "ooqee", ".RRo."])
            elif fi == 3: paint_rows(fx, BY + 2, BX - 4, ["oq.", "oR."])

    elif direction == "up_left":
        # 3/4 Back-Left: cheek sliver col 0 (NO EYE!), 3/4 back wings + tail sweeping down-right!
        paint_rows(g["horns"], BY - 1, BX - 1, ["I...Ii", "i...i."], dy=lift)
        paint_rows(g["hair"], BY + 0, BX, [htop, ".hhk", ".hhk"], dy=lift)
        paint_rows(g["head"], BY + 1, BX, ["S...", "S..."], dy=lift)
        paint_rows(g["torso"], BY + 3, BX, ["Rrmm", ".rrm"], dy=lift)
        if action == "walk":
            paint_rows(g["arms"], BY + 4, BX, ["r..s" if fi == 0 else ("S..m" if fi == 2 else "S.s.")])
            paint_rows(g["legs"], BY + 5, BX, ["F..k" if fi == 0 else ("k..F" if fi == 2 else "F.k.")])
        elif action == "fly":
            paint_rows(g["arms"], BY + 4, BX, ["S.s."], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, [".Fk."], dy=lift)
        else:
            paint_rows(g["arms"], BY + 4, BX, ["S.s."], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, ["F.k."], dy=lift)
        _paint_34_wings(g, facing_right=False, is_back=True, wing_mode=wing_mode, lift=lift)
        paint_rows(g["tail"], BY + 4, BX + 2, [".m.", "..r", "..R"], dy=lift, dx=tail_sway)
        if action == "flame_cast":
            fx = g["fx_flame"]
            if fi == 1: paint_rows(fx, BY - 2, BX - 3, ["Ro.", "oqe"])
            elif fi == 2: paint_rows(fx, BY - 3, BX - 4, ["RR..", "oqee", ".Ro."])
            elif fi == 3: paint_rows(fx, BY - 3, BX - 4, ["oq.", "oR."])

    elif direction == "up":
        paint_rows(g["horns"], BY - 1, BX - 1, ["I....I", "i....i"], dy=lift)
        paint_rows(g["hair"], BY + 0, BX, [htop, "hhhk", "hhkk"], dy=lift)
        paint_rows(g["torso"], BY + 3, BX, ["Rrmm", ".rm."], dy=lift)
        if action == "walk":
            paint_rows(g["arms"], BY + 4, BX, ["r..s" if fi == 0 else ("S..m" if fi == 2 else "S..s")])
            paint_rows(g["legs"], BY + 5, BX, ["F..." if fi == 0 else ("...k" if fi == 2 else "F..k")])
        elif action == "fly":
            paint_rows(g["arms"], BY + 4, BX, ["S..s"], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, [".Fk."], dy=lift)
        else:
            paint_rows(g["arms"], BY + 4, BX, ["S..s"], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, ["F..k"], dy=lift)
        _paint_front_back_wings(g, "wings_front", wing_mode, lift, is_back_view=True)
        paint_rows(g["tail"], BY + 4, BX + 1, [".r.", ".m.", ".R."], dy=lift, dx=tail_sway)
        if action == "flame_cast":
            fx = g["fx_flame"]
            if fi == 1: paint_rows(fx, BY - 3, BX, [".qe.", "oqeo"])
            elif fi == 2: paint_rows(fx, BY - 4, BX, [".rR.", "RooR", "qeeq"])
            elif fi == 3: paint_rows(fx, BY - 3, BX, [".qo.", ".Ro."])

    elif direction == "up_right":
        # 3/4 Back-Right: cheek sliver col 3 (NO EYE!), 3/4 back wings + tail sweeping down-left!
        paint_rows(g["horns"], BY - 1, BX - 1, ["iI...I", ".i...i"], dy=lift)
        paint_rows(g["hair"], BY + 0, BX, [htop, "hhh.", "hhk."], dy=lift)
        paint_rows(g["head"], BY + 1, BX, ["...s", "...s"], dy=lift)
        paint_rows(g["torso"], BY + 3, BX, ["Rrmm", "Rrr."], dy=lift)
        if action == "walk":
            paint_rows(g["arms"], BY + 4, BX, ["r..s" if fi == 0 else ("S..m" if fi == 2 else ".S.s")])
            paint_rows(g["legs"], BY + 5, BX, ["k..F" if fi == 0 else ("F..k" if fi == 2 else ".F.k")])
        elif action == "fly":
            paint_rows(g["arms"], BY + 4, BX, [".S.s"], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, [".Fk."], dy=lift)
        else:
            paint_rows(g["arms"], BY + 4, BX, [".S.s"], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, [".F.k"], dy=lift)
        _paint_34_wings(g, facing_right=True, is_back=True, wing_mode=wing_mode, lift=lift)
        paint_rows(g["tail"], BY + 4, BX - 1, [".m.", "r..", "R.."], dy=lift, dx=tail_sway)
        if action == "flame_cast":
            fx = g["fx_flame"]
            if fi == 1: paint_rows(fx, BY - 2, BX + 4, [".oR", "eqo"])
            elif fi == 2: paint_rows(fx, BY - 3, BX + 4, ["..RR", "eeqo", ".oR."])
            elif fi == 3: paint_rows(fx, BY - 3, BX + 5, [".qo", ".Ro"])

    elif direction == "right":
        paint_rows(g["horns"], BY - 1, BX - 1, ["Ii..", ".i.."], dy=lift)
        paint_rows(g["hair"], BY + 0, BX, [htop, "hh..", "k..."], dy=lift)
        paint_rows(g["head"], BY + 1, BX, [f"..S{e}", ".SSs"], dy=lift)
        paint_rows(g["torso"], BY + 3, BX, [".Rrm", ".rgm"], dy=lift)
        if wing_mode in ("tucked", "tucked_up"):
            paint_rows(g["wings_front"], BY + 2, BX - 1, ["Rr", "Gm", ".m"], dy=lift + (-1 if wing_mode == "tucked_up" else 0))
        elif wing_mode in ("fly_up", "flare"):
            paint_rows(g["wings_back"], BY - 1, BX - 2, ["..r.", ".rm."], dy=lift)
            paint_rows(g["wings_front"], BY - 1, BX - 4, ["RRr..", "RGGm.", ".rGgm", "..rm."], dy=lift)
        elif wing_mode == "fly_mid":
            paint_rows(g["wings_front"], BY + 1, BX - 4, ["RRrrm", "rGGgm", ".mm.."], dy=lift)
        elif wing_mode == "fly_down":
            paint_rows(g["wings_front"], BY + 2, BX - 3, ["..Rr", ".RGg", "rGm.", "m..."], dy=lift)
        paint_rows(g["tail"], BY + 4, BX - 3, ["R..m", ".rm."], dy=lift + ty)
        if action == "walk":
            paint_rows(g["arms"], BY + 4, BX, [".S.." if fi == 0 else ("...S" if fi == 2 else "..S.")])
            paint_rows(g["legs"], BY + 5, BX, ["k..F" if fi == 0 else ("F..k" if fi == 2 else ".Fk.")])
        elif action == "fly":
            paint_rows(g["arms"], BY + 4, BX, ["..S."], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, ["Fk.."], dy=lift)
        else:
            if action == "flame_cast" and fi in (1, 2):
                paint_rows(g["arms"], BY + 3, BX + 3, ["S"], dy=lift)
            else:
                paint_rows(g["arms"], BY + 4, BX, ["..S."], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, [".Fk."], dy=lift)
        if action == "flame_cast":
            fx = g["fx_flame"]
            if fi == 0: paint_rows(fx, BY + 3, BX + 4, ["oq"])
            elif fi == 1: paint_rows(fx, BY + 2, BX + 4, [".oR", "eqo", ".oR"])
            elif fi == 2: paint_rows(fx, BY + 2, BX + 4, [".oRR.", "eeqoo", ".oRR."])
            elif fi == 3: paint_rows(fx, BY + 2, BX + 5, [".qo", ".Ro"])

    elif direction == "down_right":
        # 3/4 Front-Right: eyes at col 1 & 3, temple horns angled 3/4 right, sweeping tail back-left!
        _paint_34_wings(g, facing_right=True, is_back=False, wing_mode=wing_mode, lift=lift)
        paint_rows(g["tail"], BY + 4, BX - 3, ["R..m", ".rm."], dy=lift + ty)
        paint_rows(g["horns"], BY - 1, BX - 1, ["iI...I", ".i...i"], dy=lift)
        paint_rows(g["hair"], BY + 0, BX, [htop, "h...", "k..."], dy=lift)
        paint_rows(g["head"], BY + 1, BX, [f".{e}S{e}", ".SSs"], dy=lift)
        paint_rows(g["torso"], BY + 3, BX, ["Rrrm", "RGg."], dy=lift)
        if action == "walk":
            paint_rows(g["arms"], BY + 4, BX, ["r..s" if fi == 0 else (".S.m" if fi == 2 else ".S.s")])
            paint_rows(g["legs"], BY + 5, BX, ["k..F" if fi == 0 else ("F..k" if fi == 2 else ".F.k")])
        elif action == "fly":
            paint_rows(g["arms"], BY + 4, BX, [".S.s"], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, [".Fk."], dy=lift)
        else:
            paint_rows(g["arms"], BY + 4, BX, [".S.o" if (action == "flame_cast" and fi in (1, 2)) else ".S.s"], dy=lift)
            paint_rows(g["legs"], BY + 5, BX, [".F.k"], dy=lift)
        if action == "flame_cast":
            fx = g["fx_flame"]
            if fi == 0: paint_rows(fx, BY + 4, BX + 3, ["oq"])
            elif fi == 1: paint_rows(fx, BY + 4, BX + 3, ["eq.", "eqo", ".oR"])
            elif fi == 2: paint_rows(fx, BY + 4, BX + 3, ["eeo..", "Rqoo.", "..oRR"])
            elif fi == 3: paint_rows(fx, BY + 5, BX + 4, ["oq.", ".Ro"])

    if action == "fly":
        sh_pts = [(7, 12), (8, 12), (9, 12)]
    elif direction in ("left", "right") and not (action == "walk" and fi in (0, 2)):
        sh_pts = [(7, 12), (8, 12), (9, 12)]
    else:
        sh_pts = [(7, 12), (8, 12), (9, 12), (10, 12)]

    return g, sh_pts


def grid_to_sprite_text(comp: list[list[str]], colors: dict[str, tuple[str, str]]) -> str:
    used = {ch for row in comp for ch in row if ch != "."}
    lines = [f"{k} = {hx}  {note}" for k, (hx, note) in colors.items() if k in used]
    lines.append("---")
    lines.extend("".join(row) for row in comp)
    return "\n".join(lines) + "\n"


def add_shadow_overlay(img: Image.Image, sh_pts: list[tuple[int, int]]) -> Image.Image:
    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    px = out.load()
    for x, y in sh_pts:
        if 0 <= x < W and 0 <= y < H:
            px[x, y] = SHADOW_RGBA
    out.alpha_composite(img)
    return out


def make_biome_patch(w: int, h: int, kind: str = "savanna") -> Image.Image:
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = im.load()
    if kind == "grass":
        cols = [hex_to_rgba("#507544"), hex_to_rgba("#4c7041"), hex_to_rgba("#557a47")]
        tuft = hex_to_rgba("#385732")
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


def build_bloodline_doc(bkey: str):
    pcolors = BLOODLINES[bkey]["colors"]
    phex = {k: v[0] for k, v in pcolors.items()}
    prgba = {k: hex_to_rgba(v) for k, v in phex.items()}

    actions = [
        ("idle", [280, 260, 280, 130]),
        ("walk", [130, 130, 130, 130]),
        ("fly", [110, 100, 110, 100]),
        ("flame_cast", [120, 110, 140, 120]),
    ]

    doc = SpriteDocument(W, H, default_fps=8)
    doc.palette = [(0, 0, 0, 0)] + [prgba[k] for k in pcolors]
    doc.ensure_rig_layers(RIG_LAYERS)

    fclean, fsh = {}, {}
    gidx = 0
    for act, durs in actions:
        for d in DIRS_8:
            s1 = gidx + 1
            for fi in range(4):
                dur = durs[fi]
                if gidx > 0:
                    doc.add_frame(copy=False, duration_ms=dur)
                else:
                    doc.frames[0].duration_ms = dur
                layers, sh_pts = build_frame_layers(d, act, fi)
                for lname in RIG_LAYERS:
                    doc.layer(lname)
                    grid = layers[lname]
                    for y in range(H):
                        for x in range(W):
                            ch = grid[y][x]
                            if ch != ".":
                                doc.px(x, y, phex[ch])
                c_img = doc.composite(gidx + 1)
                s_img = add_shadow_overlay(c_img, sh_pts)
                fclean[(act, d, fi)] = c_img
                fsh[(act, d, fi)] = s_img

                if bkey == "crimson_flame" and act == "idle" and fi == 0:
                    (SRC_DIR / f"chr002_dragonkin_idle_{d}_0.txt").write_text(
                        grid_to_sprite_text(compose_grids(layers), pcolors), encoding="utf-8"
                    )
                gidx += 1
            doc.tag(f"{act}_{d}", s1, gidx)

    return doc, fclean, fsh


def build_8dir_showcase(all_sh: dict[str, dict]) -> Image.Image:
    bg = (20, 22, 26, 255)
    card = (32, 35, 42, 255)
    board = Image.new("RGBA", (960, 620), bg)
    draw = ImageDraw.Draw(board)
    main_sh = all_sh["crimson_flame"]

    labels = {"down": "S (Down)", "down_left": "SW", "left": "W (Left)", "up_left": "NW",
              "up": "N (Up)", "up_right": "NE", "right": "E (Right)", "down_right": "SE"}

    draw.text((16, 12), "VuLivingWorld - Long Toc / Dragonkin 8-DIRECTION TURNTABLE (16x16, 128 Frames, 1px=30cm)", fill=(238, 236, 224, 255))

    # Row 1: All 8 directions IDLE (5x on Savanna) + FLY (5x on Grass below!)
    sav = make_biome_patch(16, 16, "savanna").resize((80, 80), Image.Resampling.NEAREST)
    gr = make_biome_patch(16, 16, "grass").resize((80, 80), Image.Resampling.NEAREST)
    for i, d in enumerate(DIRS_8):
        x0 = 16 + i * 116
        y0 = 38
        draw.rectangle([x0, y0, x0 + 110, y0 + 206], fill=card)
        draw.text((x0 + 8, y0 + 6), labels[d], fill=(215, 224, 210, 255))
        board.alpha_composite(sav, (x0 + 15, y0 + 26))
        board.alpha_composite(main_sh[("idle", d, 0)].resize((80, 80), Image.Resampling.NEAREST), (x0 + 15, y0 + 26))
        board.alpha_composite(gr, (x0 + 15, y0 + 116))
        board.alpha_composite(main_sh[("fly", d, 0)].resize((80, 80), Image.Resampling.NEAREST), (x0 + 15, y0 + 116))

    # Row 2: 8-direction FLAME CAST (5x on Savanna!)
    draw.text((16, 258), "8-DIRECTION DRAGON FLAME CAST (Peak Frame, 5x on Savanna):", fill=(238, 236, 224, 255))
    draw.rectangle([16, 278, 944, 376], fill=card)
    sav_strip = make_biome_patch(180, 18, "savanna").resize((900, 90), Image.Resampling.NEAREST)
    board.alpha_composite(sav_strip, (30, 282))
    for i, d in enumerate(DIRS_8):
        board.alpha_composite(main_sh[("flame_cast", d, 2)].resize((80, 80), Image.Resampling.NEAREST), (38 + i * 112, 287))

    # Row 3: 4 Diagonal WALK cycles (SW, NW, NE, SE at 4x on Muted Grass!)
    draw.text((16, 390), "4 NEW DIAGONAL WALK CYCLES (SW / NW / NE / SE — 4x on Muted Grass):", fill=(238, 236, 224, 255))
    gr_w = make_biome_patch(76, 16, "grass").resize((304, 64), Image.Resampling.NEAREST)
    for idx, d in enumerate(["down_left", "up_left", "up_right", "down_right"]):
        col, row = idx % 2, idx // 2
        x0 = 16 + col * 468
        y0 = 410 + row * 102
        draw.rectangle([x0, y0, x0 + 456, y0 + 94], fill=card)
        draw.text((x0 + 8, y0 + 6), f"WALK {labels[d]}", fill=(175, 220, 180, 255))
        board.alpha_composite(gr_w, (x0 + 140, y0 + 22))
        # Also show 1x + 2x on left of each diagonal card
        board.alpha_composite(main_sh[("idle", d, 0)], (x0 + 18, y0 + 46))
        board.alpha_composite(main_sh[("idle", d, 0)].resize((32, 32), Image.Resampling.NEAREST), (x0 + 54, y0 + 38))
        for fi in range(4):
            board.alpha_composite(main_sh[("walk", d, fi)].resize((64, 64), Image.Resampling.NEAREST), (x0 + 148 + fi * 74, y0 + 22))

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
        ("idle", [280, 260, 280, 130]),
        ("walk", [130, 130, 130, 130]),
        ("fly", [110, 100, 110, 100]),
        ("flame_cast", [120, 110, 140, 120]),
    ]

    all_docs, all_clean, all_sh = {}, {}, {}
    for bkey in BLOODLINES:
        doc, fc, fs = build_bloodline_doc(bkey)
        all_docs[bkey], all_clean[bkey], all_sh[bkey] = doc, fc, fs

    doc = all_docs["crimson_flame"]
    fclean = all_clean["crimson_flame"]
    fsh = all_sh["crimson_flame"]

    # 1. Master 8-dir 16x16 clean spritesheet (4 cols x 32 rows = 128 frames) + Aseprite JSON
    sheet_path = OUT_DIR / "chr002_dragonkin_sheet.png"
    export_spritesheet(doc, sheet_path, cols=4, scale=1, json_format="aseprite")

    # 2. Master sheet WITH SE shadow baked
    sh_sheet = Image.new("RGBA", (W * 4, H * 32), (0, 0, 0, 0))
    row = 0
    for act, _ in actions_durs:
        for d in DIRS_8:
            for fi in range(4):
                sh_sheet.paste(fsh[(act, d, fi)], (fi * W, row * H))
            row += 1
    sh_sheet.save(OUT_DIR / "chr002_dragonkin_with_shadow_sheet.png")

    # 3. 8-dir walk sheets (4x8) + backward-compatible 4-dir walk (4x4) & RPG Maker 3x4
    walk8_c = Image.new("RGBA", (W * 4, H * 8), (0, 0, 0, 0))
    walk8_s = Image.new("RGBA", (W * 4, H * 8), (0, 0, 0, 0))
    for r, d in enumerate(DIRS_8):
        for c in range(4):
            walk8_c.paste(fclean[("walk", d, c)], (c * W, r * H))
            walk8_s.paste(fsh[("walk", d, c)], (c * W, r * H))
    walk8_c.save(OUT_DIR / "chr002_dragonkin_walk_8dir.png")
    walk8_s.save(OUT_DIR / "chr002_dragonkin_walk_8dir_shadow.png")

    walk4_c = Image.new("RGBA", (W * 4, H * 4), (0, 0, 0, 0))
    walk4_s = Image.new("RGBA", (W * 4, H * 4), (0, 0, 0, 0))
    for r, d in enumerate(DIRS_4):
        for c in range(4):
            walk4_c.paste(fclean[("walk", d, c)], (c * W, r * H))
            walk4_s.paste(fsh[("walk", d, c)], (c * W, r * H))
    walk4_c.save(OUT_DIR / "chr002_dragonkin_walk_4dir.png")
    walk4_s.save(OUT_DIR / "chr002_dragonkin_walk_4dir_shadow.png")
    export_rpgmaker_sheet(
        {d: [fclean[("walk", d, i)] for i in range(4)] for d in DIRS_4},
        OUT_DIR / "chr002_dragonkin_rpgmaker_3x4.png",
    )

    # 4. Native .aseprite binary (11 layers, 128 frames, 32 tags!)
    ase_doc = SpriteDocument(W, H, default_fps=8)
    ase_doc.palette = list(doc.palette)
    ase_doc.ensure_rig_layers(["shadow"] + RIG_LAYERS)
    ase_doc.layers[0].opacity = 74
    phex = {k: v[0] for k, v in BLOODLINES["crimson_flame"]["colors"].items()}
    gi = 0
    for act, durs in actions_durs:
        for d in DIRS_8:
            s1 = gi + 1
            for fi in range(4):
                if gi > 0:
                    ase_doc.add_frame(copy=False, duration_ms=durs[fi])
                else:
                    ase_doc.frames[0].duration_ms = durs[fi]
                layers, sh_pts = build_frame_layers(d, act, fi)
                ase_doc.layer("shadow")
                for sx, sy in sh_pts:
                    ase_doc.px(sx, sy, "#12100a")
                for lname in RIG_LAYERS:
                    ase_doc.layer(lname)
                    for y in range(H):
                        for x in range(W):
                            ch = layers[lname][y][x]
                            if ch != ".":
                                ase_doc.px(x, y, phex[ch])
                gi += 1
            ase_doc.tag(f"{act}_{d}", s1, gi)
    export_aseprite(ase_doc, OUT_DIR / "chr002_dragonkin.aseprite")
    export_godot_spriteframes(sheet_path, sheet_path.with_suffix(".json"), OUT_DIR / "chr002_dragonkin.tres")
    export_per_layer_sheets(ase_doc, LAYER_DIR, cols=4)

    # 5. All 3 bonus Dragon Clan Bloodlines (128 frames each!)
    for bkey in BLOODLINES:
        if bkey == "crimson_flame":
            continue
        export_spritesheet(all_docs[bkey], VAR_DIR / f"chr002_dragonkin_var_{bkey}_sheet.png", cols=4, scale=1, json_format="aseprite")

    # 6. GIFs (32 individual + 360° 8-dir walk & fly showcase!)
    for act, durs in actions_durs:
        for d in DIRS_8:
            export_gif([fclean[(act, d, i)] for i in range(4)], GIF_DIR / f"chr002_dragonkin_{act}_{d}.gif", durations_ms=durs, scale=8)
    sh_frames, sh_durs = [], []
    for act, d_ms in (("walk", 130), ("fly", 105)):
        for d in DIRS_8:
            for fi in range(4):
                sh_frames.append(fclean[(act, d, fi)])
                sh_durs.append(d_ms)
    export_gif(sh_frames, GIF_DIR / "chr002_dragonkin_8dir_showcase.gif", durations_ms=sh_durs, scale=8)

    # 7. Previews
    doc.preview_image(scale=4, cols=4, grid=False, labels=True).save(PREV_DIR / "contact_sheet_8dir.png")
    build_8dir_showcase(all_sh).save(PREV_DIR / "showcase_board.png")

    qa_sheet = audit_image(Image.open(sheet_path), grid_size=1, max_colors=16)
    qa_walks = {d: audit_animation([fclean[("walk", d, i)] for i in range(4)]) for d in DIRS_8}
    qa_fly = {d: audit_animation([fclean[("fly", d, i)] for i in range(4)]) for d in DIRS_8}
    print(json.dumps({
        "directions": DIRS_8,
        "frames": len(doc.frames),
        "palette_colors_used": len(doc.used_colors()),
        "sheet_qa": qa_sheet,
        "walk_clean_all_8": all(v["clean"] for v in qa_walks.values()),
        "fly_clean_all_8": all(v["clean"] for v in qa_fly.values()),
    }, indent=2))


if __name__ == "__main__":
    main()
