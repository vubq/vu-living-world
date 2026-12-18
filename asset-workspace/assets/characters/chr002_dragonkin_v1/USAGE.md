# Hướng dẫn sử dụng Asset — Long Tộc (`chr002` · `char_dragonkin_micro`)

- **Mã định danh (`code`):** `chr002` · **ID:** `char_dragonkin_micro` · **Phiên bản:** `v1` (`characters/chr002_dragonkin_v1/`) · **Trạng thái:** Chờ duyệt (`asset-workspace/assets/`)
- **Tỷ lệ chuẩn:** `1 pixel = 30 cm` (giữ nguyên lõi người `4×6` cao `1.8 m`) · **Kích thước thật (`1×`):** lõi `4×6` (tổng `~10×9` đứng, `14×12` sải cánh) · **Ô frame (Cell):** `16 × 16 px`
- **Ánh sáng & bóng:** Nguồn sáng Tây Bắc (NW), bóng Đông Nam (SE) `rgba(18, 16, 10, 0.29)` tách layer.

## 1. Phân loại tệp — Dùng tệp nào cho việc gì?

| Tệp / Thư mục | Nhóm | Mục đích sử dụng | Nạp vào game? |
|---|---|---|---|
| `chr002_dragonkin_sheet.png` + `chr002_dragonkin_sheet.json` | Runtime chính | Spritesheet tổng hợp 128 frames (`64×512`, alpha nhị phân 100%) | **CÓ (Ưu tiên)** |
| `chr002_dragonkin_with_shadow_sheet.png` | Runtime phụ | Bản tổng hợp đã nướng sẵn bóng đổ SE | Chỉ khi không vẽ bóng động |
| `variants/*.png` | Runtime biến thể | 3 huyết thống màu dùng chung layout `chr002_dragonkin_sheet.json` | **CÓ** |
| `chr002_dragonkin_walk_8dir.png` / `_walk_4dir.png` / `_rpgmaker_3x4.png` | Bản cắt riêng | Bản cắt nhanh hành động đi bộ | Tùy chọn |
| `layers/` (`11` lớp + `layers_manifest.json`) | Runtime nâng cao | Tách lớp `shadow`, `wings_back`, `tail`, `legs`, `torso`, `arms`, `head`, `hair`, `horns`, `wings_front`, `fx_flame` | Khi cần paper-doll / đổi trang bị |
| `chr002_dragonkin.aseprite`, `chr002_dragonkin.tres` | Authoring / Engine | Sửa tay trong Aseprite / nạp Godot 4 `SpriteFrames` | Theo engine |
| `previews/`, `gifs/`, `tester.html`, `source/` | Duyệt & Dựng lại | Kiểm tra QA, thử hóa Rồng (`T`) và tái tạo | **KHÔNG** |

## 2. Bố cục Spritesheet tổng hợp (`chr002_dragonkin_sheet.png`)

- **Kích thước tổng:** `64 × 512 px` (`4` cột × `32` hàng, mỗi ô `16 × 16 px`, tổng **128 frames**).
- **Thứ tự 8 hướng (`dirIdx = 0..7`):** `0: down (S)`, `1: down_left (SW)`, `2: left (W)`, `3: up_left (NW)`, `4: up (N)`, `5: up_right (NE)`, `6: right (E)`, `7: down_right (SE)`.
- **Bảng `rowBase` theo hành động:**

| Hành động | Hàng (`rowBase..+7`) | Số khung | Ghi chú |
|---|---|---:|---|
| `idle` | `0..7` | 4 | Đứng thu cánh sát lưng, mắt tối `k` |
| `walk` | `8..15` | 4 | Bước đi 8 hướng, đuôi & cánh khép gọn |
| `fly` | `16..23` | 4 | Bay sải cánh `4px` mỗi bên, mắt sáng vàng |
| `flame_cast` | `24..31` | 4 | Phun lửa 8 hướng, mắt sáng vàng |

- **Công thức cắt khung:** `sx = frameIdx * 16`, `sy = (rowBase + dirIdx) * 16`, `sw = 16`, `sh = 16`.
- **Điểm neo chân:** Căn giữa theo lõi người ở đáy ô `y ≈ 13` trong ô `16×16`.

## 3. Biến thể có sẵn (`variants/`)

- Mặc định (`crimson_flame`): `chr002_dragonkin_sheet.png` — Hỏa Long Tộc (đồng bộ Rồng Đỏ).
- `emerald_forest`: `variants/chr002_dragonkin_var_emerald_forest_sheet.png` — Lục Long Tộc.
- `glacier_frost`: `variants/chr002_dragonkin_var_glacier_frost_sheet.png` — Băng Long Tộc.
- `obsidian_gold`: `variants/chr002_dragonkin_var_obsidian_gold_sheet.png` — Hắc Kim Long Tộc.

## 4. Lưu ý tích hợp cho AI & lập trình viên

- Luôn giữ `Filter: Nearest`, không co giãn lẻ; lõi người `4×6` khớp 1:1 với `chr001` (`chr001_human_male_v1`).
- Không chồng bóng động lên `chr002_dragonkin_with_shadow_sheet.png`.
- Chi tiết 16 mã màu HEX và giải phẫu xem tại [art_brief.md](art_brief.md).
