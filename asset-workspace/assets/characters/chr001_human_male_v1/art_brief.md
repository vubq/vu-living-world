# Art Direction & Pixel Anchor — VuLivingWorld (4×6 Borderless Micro-Pixel, 8 Directions)

Matched 1:1 to the reference video (*Somewhere On Earth* — `1 pixel = 30 cm` real-world scale), upgraded to full **8-direction** movement and animations.

## Pixel Anchor (Locked)
- **World Scale:** `1 pixel = 30 cm` (human height `1.8 m` = **`6 px`**)
- **Native Character Footprint:** **`4 × 6` px** across all 8 directions (`down`, `down_left`, `left`, `up_left`, `up`, `up_right`, `right`, `down_right`)
- **Engine Cell Size:** **`8 × 8` px** (character placed at `x=2..5, y=1..6`; South-East cast shadow at `y=7, x=3..6`; 1px margin for reach/tool swings without edge clipping)
- **Outline Rule:** **ZERO outline (Borderless)** — silhouette separation comes from clean color blocking + muted low-contrast ground + translucent South-East ground shadow (`rgba(18, 16, 10, 0.29)`)
- **Light Direction:** Fixed **Upper-Left (NW)** across all 8 directions (brighter left/top edge, right column shaded 1 step darker, ground shadow offset `+1px` right & down)
- **Scaling & Alpha:** Character pixels strictly binary alpha (`0` or `255`), zero AA, **Nearest-Neighbor** integer scaling only (`Filter: Nearest`). Ground shadow lives on its own `shadow` layer so engine shaders or baked sheets can use either cleanly.

## 8-Direction Row Order & Facial Conventions
Clockwise from South:
`0: down (S)` → `1: down_left (SW)` → `2: left (W)` → `3: up_left (NW)` → `4: up (N)` → `5: up_right (NE)` → `6: right (E)` → `7: down_right (SE)`

- **Front (`down`):** `E S S E` wide-set 1×1 eyes at outer corners (`col 0 & 3`).
- **Front-3/4 (`down_left` / `down_right`):** both eyes shifted 1px toward facing side (`E S E k` / `h E S E`) with 1px back hair peeking on the far temple — reads cleanly as a 45° diagonal angle even at `4 × 6` px.
- **Profile (`left` / `right`):** 1 single eye (`E`) on the leading edge + 2px back-of-head hair column (`h/k`).
- **Back-3/4 (`up_left` / `up_right`):** 3px back hair + 1px cheek sliver on the leading edge, zero eyes.
- **Back (`up`):** full 4px back-of-head hair (`h H h k`), zero eyes.

## Exact 4×6 Anatomy (Down View)
```text
Row 0:  h H h k    Hair (4px, crown highlight col 1, right shadow col 3)
Row 1:  E S S E    Wide-set 1x1 eyes at outer corners (col 0 & 3)
Row 2:  S S S s    Lower face (right edge shaded)
Row 3:  T t t b    Shoulders / shirt upper (top-left highlight, right shadow)
Row 4:  S t t s    Hands at outer edges (col 0 & 3), lower shirt middle
Row 5:  F . . f    Left & right boots (2px empty gap between feet)
Row 6:  . g g g g  Separate translucent SE cast shadow (+1px right)
```

## Animations (96 Frames = 3 Actions × 8 Directions × 4 Frames)
Master sheet layout: `32 × 192` px (`4 cols × 24 rows` of `8 × 8` cells).
- **Rows `0..7` — `idle_<dir>`** (4 frames, `[280, 260, 280, 130]` ms): subtle crown-glint breathing & blink (`down`, `down_left`, `left`, `right`, `down_right`)
- **Rows `8..15` — `walk_<dir>`** (4 frames, `130` ms): 4-step alternating stride with matching diagonal arm swing & foot placement across all 8 directions
- **Rows `16..23` — `action_<dir>`** (4 frames, `[100, 120, 100, 110]` ms): gather/interact forward-and-diagonal reach gesture in all 8 directions

Also includes `chr001_human_male_walk_8dir.png` (`32 × 64`), backward-compatible `chr001_human_male_walk_4dir.png` (`32 × 32`), `chr001_human_male_rpgmaker_3x4.png`, and `chr001_human_male_4x6_turnaround_8dir.png`.

## Locked 11-Color Default Palette (Sampled from Video `23.6s`)
| Key | Hex | Role |
|---|---|---|
| `H` | `#b9581f` | Hair crown highlight |
| `h` | `#9f441d` | Hair midtone |
| `k` | `#652f1a` | Hair right-edge shadow |
| `E` | `#201d19` | Eyes (warm dark) |
| `S` | `#debe92` | Skin lit |
| `s` | `#a2825f` | Skin right-edge shadow |
| `T` | `#6bc75a` | Shirt top-left highlight |
| `t` | `#42bc3b` | Shirt midtone |
| `b` | `#3a9835` | Shirt right-edge shadow |
| `F` | `#6a4727` | Shoes lit |
| `f` | `#3e311f` | Shoes right-edge shadow |

## Paper-Doll Layers (Bottom → Top)
1. `shadow` (opacity `74/255` ≈ 29% in `.aseprite`)
2. `legs`
3. `torso`
4. `arms`
5. `head`
6. `hair`

## Multiplayer / NPC Color Variants Included (All 96 Frames / 8 Directions)
- `default_green`: Chestnut hair, warm skin, green shirt, brown shoes (main character in video)
- `blue_shirt`: Brown hair, warm skin, blue shirt, dark shoes
- `cyan_dark`: Black hair, dark brown skin, cyan shirt, dark shoes
- `silver_hair`: White/silver hair, warm skin, light-green shirt, dark shoes
