# 07 — Lộ Trình Sản Xuất Asset Toàn Diện & Nâng Cấp Web Demo (`VuLivingWorld`)

Tài liệu này khóa danh mục quy hoạch chi tiết và thứ tự ưu tiên sản xuất tài nguyên đồ họa cho toàn bộ thế giới mở **VuLivingWorld**, bám sát:
- [Bách khoa thế giới 25 chương](../../VuLivingWorld_GDD.md) (11 miền đất, 12 họ chủng loài, kinh tế, đô thị/kiến trúc đa nền văn minh, 9 hệ sức mạnh, di tích & sinh thái),
- [Quyết định kiến trúc 0004 (HD-2D Nhẹ + 100% Pixel Art toàn diện)](../../project/decisions/0004-do-hoa-hd2d-nhe-va-tai-nguyen-pixel-toan-dien.md),
- [Quy chuẩn mỹ thuật `01`](01_ART_DIRECTION_AND_STYLE_BIBLE.md), [Quy trình theo kích thước `02`](02_PRODUCTION_PIPELINES_BY_SIZE.md), [Prompt Gemini `03`](03_AI_IMAGE_PROMPT_TEMPLATES.md), [Rig & Render `04`](04_ANIMATION_RIG_AND_ENGINE_SPECS.md), [QA 3 tầng `05`](05_ASSET_CATALOG_AND_QA_PLAYBOOK.md) và [Quy chuẩn đặt mã & `USAGE.md` `06`](06_ASSET_NAMING_AND_DOCS_SPEC.md).

> **Nguyên tắc thế giới mở:** Tài liệu và bộ tài nguyên **không ấn định địa danh, tên cộng đồng, tên nhân vật hay bất kỳ tên riêng cố định nào** vì mỗi thế giới đều mở rộng vô hạn và bắt đầu tại một điểm ngẫu nhiên.

---

## 1. Chuẩn kỹ thuật chung & Hai luồng thực thi

- **Góc nhìn & tỷ lệ đã chốt (cập nhật theo [ADR 0005](../../project/decisions/0005-isometric-2-1-chi-tiet-cao-va-paper-doll.md)):** **Isometric 2:1 chi tiết cao (lưới thoi `64×32 px`)** kết hợp **HD-2D Nhẹ**, **`~1 px = 5–6 cm`**, **Colored Dark Outline** (viền tối cùng họ màu cho thực thể & công trình, nền đất không viền cứng), ánh sáng **Tây Bắc – Trên (Top-NW)**, bóng đổ thoi 2:1 **Đông Nam (SE)** tách layer, **Layered Paper-Doll Spritesheet `1×`**, và hệ hướng **Hybrid (`2→4` hướng chéo Isometric cho nhân vật/quái nhỏ; `5→8` hướng đầy đủ cho rồng lớn & khí tài xe tăng/máy bay/phi thuyền)**. *(Các bộ `v1` Top-down `16×16` trước đây được giữ song song trong kho làm mốc tham chiếu trong giai đoạn chuyển đổi.)*
- **Quy trình kho sạch:** luôn tạo bản làm việc zero-copy bằng `python3 asset-workspace/prepare.py <ten>`, xuất đủ `USAGE.md` + `art_brief.md` + bộ tệp runtime/engine, qua đủ **QA 3 tầng**, đưa lên `asset-workspace/assets/` và dọn ngay `work/` bằng `--clean`. Chỉ chuyển sang `assets/` của game khi chủ dự án duyệt.
- **Hai luồng sản xuất bắt buộc:**
  - **Luồng A — Vẽ tay bằng code / pixel-text (AI làm trọn gói sau khi chủ dự án chọn):** áp dụng cho `≤ 16×16 px` (`chr` nhân loại/chủng loài, `til`, `itm`, `prp` nhỏ, `vfx` trích/khóa palette từ `skills/spritecast/scripts/fxpack.py`, `ui` 9-slice & font tiếng Việt).
  - **Luồng B — Chủ dự án tự sinh ảnh trên Gemini + AI hậu kỳ (`≥ 24×24 px`):** **AI tuyệt đối không tự gọi công cụ sinh ảnh.** Bắt buộc qua 3 bước:
    1. AI **hỏi xác nhận (confirm) 5–6 lựa chọn** (cỡ theo `1px=30cm`, hình dáng/bộ phận, bảng màu & biến thể, bố cục 5 góc hay 1 góc, bộ hành động hoặc 3 mask HD-2D).
    2. AI chuẩn bị ảnh style-ref `1024×1024` NN (hoặc khung 3D góc chuẩn miễn phí bằng `skills/spritecast/scripts/isoprop.py` cho công trình lớn) + **prompt tiếng Anh chuẩn nền `#FF00FF`** để chủ dự án tự sinh bằng Gemini.
    3. Nhận ảnh từ chủ dự án → AI khôi phục lưới `1×`, khóa bảng màu, dựng rig 12 frames hoặc tách 3 mask HD-2D (`_emissive_mask`, `_snow_mask`, `_team_mask`) + trạng thái hư hại → QA 3 tầng → cập nhật `asset-manifest.json` & Web Demo.

---

## 2. Hiện trạng kho chờ duyệt (`asset-workspace/assets/`)

| Trạng thái | Mã | Thư mục chuẩn | Cỡ Native / Cell | Khung | Biến thể |
|---|---|---|---|---:|---:|
| `[x]` Đã dựng | `chr001` | `characters/chr001_human_male_v1/` | `4×6` / `8×8` | 96 | 4 |
| `[x]` Đã dựng | `chr002` | `characters/chr002_dragonkin_v1/` | `4×6` core / `16×16` | 128 | 4 |
| `[x]` Đã dựng | `crt003` | `creatures/crt003_eastern_dragon_v1/` | `30–40×36–41` / `64×64` | 480 | 3 |
| `[x]` Đã dựng | `crt004` | `creatures/crt004_western_fire_dragon_v1/` | `57–61×50–57` / `80×80` | 480 | 3 |
| `[x]` Đã dựng | `til001` | `tiles/til001_plains_grass_savanna_v1/` | `16×16` / `16×16` (120 ô Dual-Grid α) | 120 | 4 mùa |
| `[x]` Đã dựng | `til002` | `tiles/til002_water_river_sea_v1/` | `16×16` / `16×16` (64 ô × 4f Dual-Grid α) | 256 | 4 mùa (đóng băng Đông) |
| `[x]` Đã dựng | `til003` | `tiles/til003_forest_swamp_floor_v1/` | `16×16` / `16×16` (96 ô Dual-Grid α) | 96 | 4 mùa (lá rụng Thu) |

*Mã cấp kế tiếp theo nhóm:* `chr003`, `crt005` (`crt001`/`crt002` đã thu hồi, không tái dùng), `bld001`, `prp001`, `itm001`, `vfx001`, `til004`, `ui001`.

---

## 3. Danh mục quy hoạch chi tiết theo 8 nhóm mã

### Nhóm 1 — Địa hình & Nước (`til`, phủ đủ 11 miền đất GDD Ch. 3)
*Chuẩn ô `16×16 px`, kiến trúc bắt buộc **Dual-Grid 4 góc nền trong suốt (16 ô, dịch lưới `-8, -8 px`)** kết hợp **lớp phủ đường/đất cày/cầu ván nền trong suốt α** để mọi cặp biome sinh ngẫu nhiên đều bo mượt 100% không bao giờ bị vuông hoặc lộ viền nền cũ; bảng màu dịu tương phản thấp làm nổi bật nhân vật `4×6`.*

| Trạng thái | Mã & Thư mục dự kiến | Nội dung & biến thể | Luồng | Hiệu ứng HD-2D |
|---|---|---|---|---|
| `[x]` | `til001_plains_grass_savanna_v1` | Đồng bằng cỏ dịu (`#507544`), thảo nguyên (`#ada353`), đất phù sa, đất cày, đường mòn đất & đường lát đá | **A** | Chuyển sắc 4 mùa (Xuân/Hạ/Thu/Đông) |
| `[x]` | `til002_water_river_sea_v1` | Nước cạn ven bờ, sông chảy, hồ tĩnh, biển sâu (`4–8` frames sóng + bọt trắng ven bờ) | **A** | Sóng động + băng đóng mặt mùa Đông |
| `[x]` | `til003_forest_swamp_floor_v1` | Nền rừng ôn đới, rừng nhiệt đới rậm, đất bùn & vũng đầm lầy | **A** | Lá rụng mùa Thu, sương mù đầm lầy |
| `[ ]` | `til004_highland_cliff_pass_v1` | Vách núi đá phân tầng độ cao, dốc đèo, bậc thang đá, miệng hang | **A** | Phủ tuyết đỉnh núi (`uSnow`) |
| `[ ]` | `til005_desert_oasis_v1` | Cát sa mạc gợn sóng, thảo nguyên khô nứt nẻ, bờ ốc đảo | **A** | Gió cát (không phủ tuyết) |
| `[ ]` | `til006_tundra_glacier_v1` | Băng nguyên, tuyết dày, băng nứt, thềm băng nổi | **A** | Phản chiếu ánh trăng ban đêm |
| `[ ]` | `til007_volcanic_underground_v1` | Đá bazan núi lửa, rãnh dung nham (`4` frames), sàn hang động lòng đất | **A** | `_emissive_mask` (dung nham Bloom) |
| `[ ]` | `til008_spiritual_anomaly_v1` | Nền linh địa (mạch linh khí), vùng nguyên tố, vùng ô nhiễm/dị thường | **A** | `_emissive_mask` mạch sáng nhịp thở |

---

### Nhóm 2 — Tự nhiên, Đạo cụ & Dấu tích (`prp`, GDD Ch. 3, 12, 18)

| Trạng thái | Mã & Thư mục dự kiến | Nội dung (`1px = 30cm`) | Cell | Luồng | Mask HD-2D |
|---|---|---|---|---|---|
| `[ ]` | `prp001_temperate_trees_v1` | Cây lá rộng (sồi/bạch dương), thông núi, liễu ven sông + cây non + gốc chặt | `32×32` | **B** / **A** | `_snow_mask`, tán đổi 4 mùa |
| `[ ]` | `prp002_tropical_arid_trees_v1` | Cây rừng nhiệt đới tán dày, dừa bờ biển/ốc đảo, xương rồng, cây đước đầm lầy | `32×32` | **B** / **A** | `_snow_mask` (cây thường) |
| `[ ]` | `prp003_ancient_mystic_flora_v1` | Cây cổ thụ đại thụ (`48×48`), linh mộc phát sáng, nấm khổng lồ hang động | `32×32`–`48×48` | **B** | `_emissive_mask` + `_snow_mask` |
| `[ ]` | `prp004_reeds_bushes_herbs_v1` | Lau sậy ven nước (đung đưa `2` frames), bụi quả mọng, hoa dại, dược liệu, cỏ cao | `16×16` | **A** | Biến thể khô / ra quả / tuyết |
| `[ ]` | `prp005_rocks_ore_veins_v1` | Tảng đá nhiều cỡ, mỏ đồng/sắt/vàng, mỏ than, tinh thể linh thạch lộ thiên | `16×16`–`24×24` | **A** | `_emissive_mask` (linh thạch), `_snow_mask` |
| `[ ]` | `prp006_lights_camp_banners_v1` | Lửa trại (`9×8`, 4 frames), đuốc cọc, đèn lồng đường, cột cờ & biểu ngữ phe | `16×16` | **A** | `_emissive_mask` + `_team_mask` |
| `[ ]` | `prp007_settlement_props_v1` | Giếng nước, hàng rào gỗ/đá, xe đẩy, thùng hàng, bàn ghế ngoài trời, bia mộ | `16×16` | **A** | `_snow_mask`, `_team_mask` |
| `[ ]` | `prp008_ruins_portals_v1` | Cột đá gãy, tượng cổ đổ nát, bia khắc cổ tự, cửa hầm ngục, cổng bí cảnh | `32×32`–`48×48` | **B** | `_emissive_mask` + `_snow_mask` |

---

### Nhóm 3 — Công trình, Đô thị & Phương tiện (`bld`, GDD Ch. 12 & 16)
*Mọi công trình `bld` hỗ trợ chuẩn **3 mask HD-2D** (`_emissive_mask`, `_snow_mask`, `_team_mask`), hiệu ứng **xây dựng mọc dần `built 0..1`**, và **3 trạng thái** (nguyên vẹn / hư hại / đổ nát).*

| Trạng thái | Nhóm công năng | Mã & Thư mục dự kiến | Mô tả & cỡ Cell (`1px = 30cm`) | Luồng |
|---|---|---|---|---|
| `[ ]` | Hạ tầng thi công | `bld001_scaffold_rubble_v1` | Giàn giáo gỗ/đá phủ khớp `built 0..1` & đống đổ nát (`32×32`, `48×48`, `64×64`) | **A** |
| `[ ]` | Sinh tồn & làng | `bld002_camp_tents_huts_v1` | Lều da du mục, chòi trú thô sơ, nhà gỗ 1 tầng (~5.4m, `32×32`, 3 kiểu mái) | **B** |
| `[ ]` | Sinh tồn & làng | `bld003_granary_storehouse_v1` | Kho lương gỗ & kho vật tư/kho đá (`32×32`, hiển thị sức chứa bằng thùng/bao trước cửa) | **B** |
| `[ ]` | Sinh tồn & làng | `bld004_farms_pastures_v1` | Ruộng ngũ cốc 4 giai đoạn sinh trưởng + ngập lũ + bỏ hoang; chuồng gia súc (`16×16`–`32×32`) | **A** |
| `[ ]` | Sinh tồn & làng | `bld005_docks_bridges_v1` | Bến thuyền gỗ/đá, nhịp cầu gỗ & cầu đá mô-đun ngang/dọc + cầu gãy (`16×16`–`32×32`) | **A** / **B** |
| `[ ]` | Sinh tồn & làng | `bld006_market_caravan_v1` | Quầy chợ phiên, lều thương đoàn, nhà kho thương hội (`32×32`, mái bạt `_team_mask`) | **B** |
| `[ ]` | Đô thị & phòng thủ | `bld007_workshops_smithy_v1` | Lò rèn (ống khói + ánh lò đêm), xưởng mộc, lò gốm, cối xay gió/nước (`32×32`) | **B** |
| `[ ]` | Đô thị & phòng thủ | `bld008_townhouse_clinic_v1` | Nhà đô thị đá/gạch 2 tầng, y quán chữa bệnh, quán trọ (`32×32`–`48×48`) | **B** |
| `[ ]` | Đô thị & phòng thủ | `bld009_walls_gates_towers_v1` | Hàng rào gỗ, tường thành đá autotile, cổng đóng/mở, tháp canh (`16×16`, `32×32`, `48×48`) | **B** |
| `[ ]` | Đô thị & phòng thủ | `bld010_school_library_academy_v1` | Lớp học làng, thư viện, học viện nghiên cứu tri thức (`48×48`) | **B** |
| `[ ]` | Đô thị & phòng thủ | `bld011_hall_palace_plaza_v1` | Nhà hội đồng, quảng trường đài phun nước, cung điện/thành trì trung tâm (`48×48`–`64×64`) | **B** |
| `[ ]` | 9 Hệ sức mạnh | `bld012_cultivation_sect_v1` | Lầu các tông môn, đài tụ linh, viện luyện đan (`48×48`, `_emissive` mạch linh khí) | **B** |
| `[ ]` | 9 Hệ sức mạnh | `bld013_arcane_tower_observatory_v1` | Tháp ma pháp pha lê, đài thiên văn, vòng triệu hồi (`48×48`, `_emissive` pha lê) | **B** |
| `[ ]` | 9 Hệ sức mạnh | `bld014_mechanized_foundry_v1` | Xưởng cơ giới, lò hơi/tháp năng lượng, dây chuyền chế tác (`48×48`) | **B** |
| `[ ]` | 9 Hệ sức mạnh | `bld015_temple_shrine_v1` | Đền thờ thần lực, tế đàn khế ước, tượng đài kỷ niệm (`32×32`–`48×48`) | **B** |
| `[ ]` | Di tích & đặc hữu | `bld016_ancient_dungeon_ruins_v1` | Phế tích kinh đô cổ, tháp đổ nát phủ dây leo, cửa lăng mộ ngầm (`48×48`–`64×64`) | **B** |
| `[ ]` | Di tích & đặc hữu | `bld017_exotic_habitats_v1` | Nhà tổ trên cây (Điểu/Thực vật tộc), cổng thành lòng đất, đền nổi mặt nước (`48×48`) | **B** |
| `[ ]` | Phương tiện (8 hướng) | `bld018_vessels_caravans_v1` | Bè gỗ, thuyền cá, tàu buồm vượt biển, xe thồ hàng thương đoàn (8 hướng, `24×24`–`48×48`) | **B** / **A** |

---

### Nhóm 4 — Chủng loài, Vòng đời & Nghề nghiệp (`chr`, GDD Ch. 4, 5, 9)
*Vẽ tay 100% (Luồng A), giữ lõi chuẩn `1px = 30cm`, đủ 8 hướng.*

| Trạng thái | Mã & Thư mục dự kiến | Chủng loài / Vai trò | Native / Cell | Hành động | Biến thể & đặc trưng |
|---|---|---|---|---|---|
| `[ ]` | `chr003_human_female_v1` | Nhân loại nữ | `4×6` / `8×8` | `idle, walk, action` (96f) | 4–6 biến thể kiểu tóc/áo/váy, 6 paper-doll layers |
| `[ ]` | `chr004_human_child_v1` | Trẻ em (vòng đời/gia đình) | `4×5` / `8×8` | `idle, walk, play` (96f) | 4 biến thể, thấp hơn người lớn 1px |
| `[ ]` | `chr005_human_elder_v1` | Người cao tuổi / thầy truyền nghề | `4×6` / `8×8` | `idle, walk, teach` (96f) | Tóc bạc, áo choàng/gậy chống, 4 biến thể |
| `[ ]` | `chr006_humanoid_gear_layers_v1` | **Phụ kiện nghề nghiệp Paper-Doll** (mũ nông dân, tạp dề rèn, mũ/áo học giả, balô thương nhân, mũ giáp/khiên/giáo/cung binh lính, áo bào tu sĩ/pháp sư) | `8×8`–`12×12` | Khớp 1:1 khung `chr001`/`chr003` | Chồng trực tiếp lên layer nhân vật, kèm `_team_mask` màu phe |
| `[ ]` | `chr007_beastkin_v1` | Thú tộc có trí tuệ | `4×6` core / `12×12` | `idle, walk, run, action` | 4 nhánh (sói, hổ, cáo, gấu — tai/đuôi/bộ lông riêng) |
| `[ ]` | `chr008_avian_folk_v1` | Điểu tộc | `4×6` core / `16×16` | `idle, walk, fly, action` | Đôi cánh lông vũ thu/sải 8 hướng, 4 màu lông |
| `[ ]` | `chr009_insectoid_v1` | Trùng tộc | `5×6` / `12×12` | `idle, walk, dig/action` | Vỏ kitin, râu, 2 nhánh (thợ / chiến binh) + 3 màu đàn |
| `[ ]` | `chr010_plantfolk_v1` | Thực vật tộc | `4×6` / `12×12` | `idle, walk, root/bloom` | Thân vỏ cây + tán lá trên đầu tự đổi màu theo 4 mùa |
| `[ ]` | `chr011_dwarf_folk_v1` | Nhánh lùn luyện kim / sống hầm mỏ | `4×5` / `8×8` | `idle, walk, forge/mine` | Râu dày, mũ đồng/đèn mỏ, 4 biến thể |
| `[ ]` | `chr012_automaton_v1` | Cơ giới nhân | `5×6` / `12×12` | `idle, walk, work, attack` | Thân đồng thau/thép + lõi phát sáng `_emissive` |
| `[ ]` | `chr013_spirit_kin_v1` | Linh thể / Tinh linh | `4×6` / `12×12` | `float_idle, glide, cast` | Không bước chân, thân bán sáng lơ lửng + đốm linh quang |

---

### Nhóm 5 — Sinh vật hoang dã, Thuần hóa, Nguyên tố & Thần thú (`crt`, GDD Ch. 4, 18, 19)
*Mã mới bắt đầu từ **`crt005`** (`crt003`, `crt004` đã hoàn thiện; `crt001`/`crt002` đã thu hồi).*

| Trạng thái | Nhóm sinh thái | Mã & Thư mục dự kiến | Sinh vật & cỡ (`1px = 30cm`) | Cell | Luồng | Hành động |
|---|---|---|---|---|---|---|
| `[ ]` | Hoang dã & Thuần hóa | `crt005_forest_deer_v1` | Hươu/nai rừng (`~10×9`) | `16×16` | **A** | `idle, walk, run, graze` (8 hướng) |
| `[ ]` | Hoang dã & Thuần hóa | `crt006_timber_wolf_v1` | Sói rừng săn bầy (`~10×8`) | `16×16` | **A** | `idle, walk, run, bite` (3 màu lông) |
| `[ ]` | Hoang dã & Thuần hóa | `crt007_wild_boar_bear_v1` | Lợn rừng & gấu rừng (`10×8` / `14×12`) | `16×16`–`24×24` | **A** | `idle, walk, charge/attack` |
| `[ ]` | Hoang dã & Thuần hóa | `crt008_livestock_pack_v1` | Gà, cừu, bò/trâu kéo cày, ngựa cưỡi & thú thồ hàng | `12×12`–`24×24` | **A** | `idle, walk, graze` (+ yên/hàng) |
| `[ ]` | Hoang dã & Thuần hóa | `crt009_arid_polar_fauna_v1` | Lạc đà sa mạc, bọ cạp lớn, tuần lộc & gấu băng | `16×16`–`24×24` | **A** | `idle, walk, run` |
| `[ ]` | Môi trường sống động | `crt010_ambient_fauna_v1` | Chim bay theo đàn, cá nhảy mặt sông/biển, đom đóm đêm, bướm | `8×8` | **A** | `move/loop` |
| `[ ]` | Nguyên tố & Yêu thú | `crt011_elemental_spirits_v1` | Nguyên tố Lửa / Nước / Gió / Sét / Băng (`~16×18`) | `24×24` | **A** / **B** | `idle, move, cast` + `_emissive` |
| `[ ]` | Nguyên tố & Yêu thú | `crt012_stone_golem_v1` | Cự tượng đá / Khôi lỗi canh di tích (`~26×28`) | `40×40` | **B** | 8 hướng × 12 frames (`idle, walk, smash, awaken`) |
| `[ ]` | Nguyên tố & Yêu thú | `crt013_mythic_mounts_v1` | Thú cưỡi/yêu thú lớn: Cự Ưng, Bạch Hổ, Lân Sư (`~24–32px`) | `48×48` | **B** | 8 hướng × 12 frames (`idle, walk, run/fly, roar`) |
| `[ ]` | Thần thú & Viễn cổ | `crt014_celestial_phoenix_v1` | Phượng Hoàng / Thần điểu lửa-băng (`~48×46`) | `64×64` | **B** | 8 hướng × 5 hành động × 12 frames (480f, 3 biến thể) |
| `[ ]` | Thần thú & Viễn cổ | `crt015_sea_leviathan_v1` | Hải thú / Giao long biển sâu (`~56×48`) | `80×80` | **B** | 8 hướng × `swim, emerge, roar, surge` |
| `[ ]` | Thần thú & Viễn cổ | `crt016_eldritch_anomaly_v1` | Thực thể viễn cổ / Hỗn độn vùng dị thường (`~48×52`) | `64×64` | **B** | 8 hướng × 12 frames + hào quang `_emissive` |

---

### Nhóm 6 — Vật phẩm, Tài nguyên & Di vật (`itm`, GDD Ch. 11 & 17)
*Vẽ tay 100% (Luồng A), ô `12×12` hoặc `16×16`, dùng cho vật rơi trên bản đồ, hiển thị kho hàng, thương đoàn và ô túi đồ.*

| Trạng thái | Mã & Thư mục dự kiến | Nhóm vật phẩm |
|---|---|---|
| `[ ]` | `itm001_survival_resources_v1` | Gỗ khúc, ván gỗ, đá thô, đá đẽo, bao lúa/ngũ cốc, bánh mì, thịt, cá, trái cây, thùng nước, củi, sợi vải, da thú |
| `[ ]` | `itm002_minerals_alchemy_v1` | Quặng đồng/sắt/vàng/bạc, thỏi kim loại, than, thảo dược, bình thuốc, linh thạch nhiều phẩm cấp, lõi cơ giới |
| `[ ]` | `itm003_tools_weapons_v1` | Rìu, cuốc, xẻng, búa rèn, cần câu, kiếm, đao, giáo, cung tên, khiên, giáp nhẹ/nặng, trượng phép, phi kiếm |
| `[ ]` | `itm004_trade_knowledge_v1` | Hòm hàng, túi tiền xu/vàng, đồ gốm, cuộn lụa, gia vị, sách chép tay, cuộn bản đồ, thư tín ngoại giao |
| `[ ]` | `itm005_relics_artifacts_v1` | Nhẫn di vật, ấn tín vương quyền, mảnh bia cổ tự, bí kíp truyền thừa, bảo châu, trứng sinh vật hiếm |

---

### Nhóm 7 — Hiệu ứng Pixel VFX (`vfx`, ADR 0004 & GDD Ch. 16, 21)
*Ưu tiên trích từ 253 hiệu ứng CC0 tại `skills/spritecast/scripts/fxpack.py` (khóa bảng màu dự án + tỷ lệ nguyên) kết hợp vẽ tay.*

| Trạng thái | Mã & Thư mục dự kiến | Nội dung hiệu ứng |
|---|---|---|
| `[ ]` | `vfx001_weather_pixel_v1` | Mưa chéo, gợn nước `2px` chạm đất/hồ, bông tuyết rơi theo gió, hạt bão cát, tia sét & chớp sáng khóa lưới pixel |
| `[ ]` | `vfx002_settlement_life_v1` | Khói ống khói nhẹ, bụi xây dựng/chặt cây/đào mỏ, lửa cháy công trình + khói đen dày, bọt sóng mũi thuyền |
| `[ ]` | `vfx003_command_tactical_v1` | Vòng chọn cá nhân/nhóm, mốc đích lệnh, mũi tên nối hàng đợi, biểu tượng nổi trên đầu (đói, bệnh, thiếu vật tư, ý định AI vs lệnh người chơi) |
| `[ ]` | `vfx004_combat_physical_v1` | Vệt chém kiếm/đao, mũi tên bay, tia lửa va chạm giáp, bụi bước chạy, vòng sóng xung kích võ học |
| `[ ]` | `vfx005_magic_cultivation_v1` | Pháp trận xoay mặt đất, luồng kiếm khí, vòng tụ linh khí, hào quang đột phá cảnh giới, lôi kiếp, khiên năng lượng, hạt hồi máu |
| `[ ]` | `vfx006_world_anomalies_v1` | Biên sương mù tầm nhìn (Fog of War), hào quang cơ duyên/di tích, khe nứt không gian, làn sóng thiên tai |

---

### Nhóm 8 — Giao diện & Font Pixel Tiếng Việt 100% (`ui`, bắt buộc theo ADR 0004)
*Phóng bội số nguyên `1×/2×`, hiển thị responsive sạch trên cả PC `1440×900` và Mobile dọc `390×844`.*

| Trạng thái | Mã & Thư mục dự kiến | Nội dung chi tiết |
|---|---|---|
| `[ ]` | `ui001_vietnamese_pixel_font_v1` | Bộ **font bitmap pixel tiếng Việt** `16px` (chính) & `12px` (phụ): đủ bảng chữ cái, số, dấu câu, 6 thanh điệu + dấu phụ (`ă, â, đ, ê, ô, ơ, ư`), bảng **override thủ công** cho tổ hợp 2 dấu (`ệ, ộ, ự, ẫ, ễ, ỗ...`) không dính nét; xuất `.txt` nguồn + atlas `.png` + `.json` metrics |
| `[ ]` | `ui002_hud_panels_9slice_v1` | Khung 9-slice gỗ trầm (`#2b1e19`/`#4a3428`), đá cổ (`#3a3d45`), giấy da ấm (`#e8dcc4`), viền đồng/vàng (`#c49552`/`#f0c96e`); nút 4 trạng thái (`normal/hover/pressed/disabled`); thanh tiến độ (máu/lương thực/xây dựng/tu luyện); tooltip & khung hồ sơ |
| `[ ]` | `ui003_hud_icons_16px_v1` | Atlas icon `12×12` & `16×16`: tài nguyên, 4 mùa, 24h ngày/đêm, thời tiết, 9 hệ sức mạnh, nghề nghiệp, chính sách, ngoại giao, ghim, biên niên sử, phân biệt quyền **Người chơi / Tự động AI / Hỏi trước** |
| `[ ]` | `ui004_cursors_minimap_v1` | Bộ con trỏ chuột PC pixel (trỏ, kéo chọn, đi, khai thác, xây, giao thương, chiến đấu, cấm) + bộ ký hiệu bản đồ tầm vùng |
| `[ ]` | `ui005_emblems_banners_v1` | Bộ khung huy hiệu & gia huy mô-đun (nền khiên/lá cờ + biểu tượng ghép + đổi màu động theo từng phe/gia tộc tự sinh) |

---

## 4. Thứ tự ưu tiên triển khai thực tế (5 Đợt)

| Đợt | Trọng tâm | Các mã ưu tiên | Mục tiêu đạt được |
|---|---|---|---|
| **Đợt 0** *(tùy chọn nhanh)* | Dọn đồng bộ tài liệu cũ & mở rộng schema manifest | Cập nhật 3 điểm lệch nhỏ ở `docs/02..05` & `crt003`/`crt004` docs; mở rộng `asset-manifest.json` hỗ trợ đủ 8 nhóm | Nền sạch 100% trước khi mở rộng sang 6 nhóm mới |
| **Đợt 1** *(P01 Vertical Slice — Ưu tiên #1)* | Dựng trọn bộ lõi thế giới khởi đầu + HD-2D Nhẹ + UI/Font 100% pixel | `til001`, `til002`, `prp001`, `prp004`, `prp005`, `prp006`, `bld001`, `bld002`, `bld003`, `bld005`, `ui001`, `ui002`, `ui003` | Đủ dựng cảnh khởi đầu hoàn chỉnh (cỏ/sông/cây/nhà/kho/cầu/lửa/UI tiếng Việt) ghép với `chr001..crt004` để kiểm chứng toàn bộ hiệu ứng ADR 0004 |
| **Đợt 2** *(Sinh tồn & Xã hội cơ bản)* | Đủ cư dân vòng đời, vật phẩm rớt đất & thời tiết/lệnh | `chr003`, `chr004`, `chr005`, `chr006` (gear layers), `itm001`, `itm003`, `vfx001`, `vfx002`, `vfx003`, `ui004` | Nhóm dân khởi đầu có đủ nam/nữ/trẻ/già/nghề, có mưa/tuyết/sét/khói/cháy và phản hồi lệnh người chơi vs AI |
| **Đợt 3** *(Kinh tế, Đô thị & Sinh thái)* | Mở rộng làng → đô thị/thương cảng & động vật hoang dã | `til003..006`, `prp002`, `prp007`, `prp008`, `bld004`, `bld006..011`, `bld018`, `crt005..010`, `itm002`, `itm004`, `vfx004` | Đủ nền cho giao thương, hàng hải, phòng thủ, nhiều miền khí hậu và săn bắt/thuần hóa |
| **Đợt 4** *(Đa chủng loài, 9 Hệ sức mạnh & Thần thoại)* | Chiều sâu giả tưởng dài hạn của VuLivingWorld | `til007..008`, `prp003`, `bld012..017`, `chr007..013`, `crt011..016`, `itm005`, `vfx005..006`, `ui005` | Toàn bộ 12 họ chủng loài, 9 hệ sức mạnh, di tích/bí cảnh và thần thú ở cùng tỷ lệ `1px = 30cm` |

---

## 5. Lộ trình nâng cấp Web Demo (`demo-web/`) song hành

Máy chủ [vlw-asset-demo.service](../demo-web/rust-server/src/main.rs) (Rust + Lossless WebP + `/thumb/` + Canvas GIF + Service Worker) sẽ nâng cấp theo **3 mốc** đi cùng từng đợt asset:

1. **Mốc Demo 1 *(đi cùng Đợt 1 — Tiles/Props/Buildings)*:**
   - Bộ lọc sidebar đủ 8 nhóm (`chr`, `crt`, `bld`, `prp`, `til`, `itm`, `vfx`, `ui`).
   - **HD-2D Building/Prop Inspector:** thanh trượt trực tiếp **Giờ ngày/đêm + Bloom `_emissive_mask`**, **Tuyết mùa Đông `uSnow 0..1`**, **Tiến độ xây `built 0..1` + giàn giáo**, chuyển **trạng thái nguyên/hư hại/đổ nát**, đổi **màu phe `_team_mask`**, bật/tắt người `chr001` đứng cạnh soi tỷ lệ `1:1`.
   - **Tile & Water Previewer:** lát lưới `6×6` kiểm tra đường nối liền mạch, chuyển 4 mùa & chạy sóng nước trực tiếp.
2. **Mốc Demo 2 *(đi cùng Đợt 1 — UI & Font tiếng Việt)*:**
   - **UI & Font Sandbox:** ô nhập văn bản tiếng Việt bất kỳ (kèm câu mẫu đủ 6 thanh điệu & dấu kép `ệ/ộ/ự/ẫ`), kéo co giãn khung 9-slice, phóng `1×/2×/3×`, chuyển nhanh khung giả lập **PC `1440×900`** vs **Mobile dọc `390×844`**.
3. **Mốc Demo 3 *(đi cùng Đợt 2)*:**
   - **VFX Loop Player** (đổi nền đêm/cỏ/thảo nguyên, chỉnh FPS, soi từng khung).
   - **World Diorama Sandbox (tạo cảnh ngẫu nhiên):** ghép trực tiếp địa hình + sông + cây + công trình + lửa trại + nhân vật/sinh vật + chu kỳ ngày/đêm/tuyết/mưa ngay trong Web Demo để chủ dự án duyệt tổng thể mỹ thuật trước khi đưa bộ nào sang `assets/` của game.
