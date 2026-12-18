# Art Direction & Pixel Anchor — Long Tộc / Dragonkin (`16×16`, `4×6` Core, 8 Directions, Borderless `1px = 30cm`)

Synced 1:1 to `VuLivingWorld`'s `1 pixel = 30 cm` world scale alongside both `chr001_human_male_v1` (`4×6` ordinary human, 8 directions) and `crt001_elder_red_dragon_v1` (`55×52` Elder Red Dragon).

## Scale & Proportions (`1 pixel = 30 cm`)
- **Humanoid Body Core:** **`4 × 6` px** (`1.2 m × 1.8 m` — exact same human stature and 8-direction facial conventions as `chr001_human_male_v1`, zero mixels!).
- **Draconic Identity Silhouette (Full 8 Directions):**
  - **Temple-Curved Ivory Dragon Horns:** rising 1px above the hair crown from the temples (`I`/`i`), asymmetrically foreshortened on `down_left`/`down_right`/`up_left`/`up_right` 3/4 diagonal angles.
  - **High-Contrast Humanoid Face:** crisp dark eyes (`k`) at rest for instant humanoid readability across `down`, `down_left`, `left`, `right`, `down_right`, igniting bright golden-yellow (`e`) when unleashing dragon flame or surging in flight!
  - **Dragonscale Tunic & Gold Belt:** deep crimson scale tunic (`R/r/m`) cleanly separated from the warm skin chin, accented with a warm ochre-gold belt (`G/g`) and dark armored boots (`F/k`).
  - **Sweeping Dragon Tail & Asymmetric 3/4 Tucked → Unfurled Wings:** compact tucked wingtips & diagonal sweeping crimson tail during `idle`/`walk` keep a sleek humanoid silhouette; during `fly` and `flame_cast`, **grand crimson-and-ochre dragon wings unfurl wide** with foreshortened near/far wing depth on all 4 diagonal views!
- **Borderless & Lighting:** ZERO black outline; Upper-Left (NW) sunlight + translucent South-East ground shadow (`rgba(18, 16, 10, 0.29)`).

## 8-Direction Row Order
Clockwise from South:
`0: down (S)` → `1: down_left (SW)` → `2: left (W)` → `3: up_left (NW)` → `4: up (N)` → `5: up_right (NE)` → `6: right (E)` → `7: down_right (SE)`

## Layers (11 Layers in `chr002_dragonkin.aseprite` & `layers/`)
`shadow` (opacity `74/255`) → `wings_back` → `tail` → `legs` → `torso` → `arms` → `head` → `hair` → `horns` → `wings_front` → `fx_flame`

## Animations (128 Frames = 4 Actions × 8 Directions × 4 Frames)
Master sheet layout: `64 × 512` px (`4 cols × 32 rows` of `16 × 16` cells).
- **Rows `0..7` — `idle_<dir>`** (4 frames, `[280, 260, 280, 130]` ms): breathing crown glint, tucked-wing & tail sway, quick blink
- **Rows `8..15` — `walk_<dir>`** (4 frames, `130` ms): exact 8-direction stride kinematics matching `chr001_human_male_v1` + tail sway & tucked-wing bounce
- **Rows `16..23` — `fly_<dir>`** (4 frames, `100–110` ms): grand unfurled crimson-ochre dragon wings flapping (up → mid → downstroke → mid) with 3/4 foreshortening on diagonals, hovering `-2..-3 px` above shrinking SE shadow
- **Rows `24..31` — `flame_cast_<dir>`** (4 frames, `110–140` ms): wings flare wide, eyes ignite bright gold, hands launch 4-color video-campfire dragon flame burst in all 8 directions (`↓ ↙ ← ↖ ↑ ↗ → ↘`)

Also includes `chr002_dragonkin_walk_8dir.png` (`64 × 128`), backward-compatible `chr002_dragonkin_walk_4dir.png` (`64 × 64`), and `chr002_dragonkin_rpgmaker_3x4.png`.

## 4 Included Dragon Clan Bloodlines (All 128 Frames / 8 Directions)
1. `crimson_flame` — Hỏa Long Tộc (Primary, synced to Elder Red Dragon)
2. `emerald_forest` — Lục Long Tộc (Synced to Forest Emerald Dragon)
3. `glacier_frost` — Băng Long Tộc (Synced to Glacier Frost Dragon)
4. `obsidian_gold` — Hắc Kim Long Tộc (Royal Obsidian & Imperial Gold)
