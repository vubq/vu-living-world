# Hướng dẫn sử dụng Asset — Người thường (`chr001` · `char_male_micro`)

- **Mã định danh (`code`):** `chr001` · **ID:** `char_male_micro` · **Phiên bản:** `v1` (`characters/chr001_human_male_v1/`) · **Trạng thái:** Chờ duyệt (`asset-workspace/assets/`)
- **Tỷ lệ chuẩn:** `1 pixel = 30 cm` (chuẩn gốc `1.0×`, cao `1.8 m`) · **Kích thước thật (`1×`):** `4 × 6 px` · **Ô frame (Cell):** `8 × 8 px`
- **Ánh sáng & bóng:** Nguồn sáng Tây Bắc (NW), bóng Đông Nam (SE) `rgba(18, 16, 10, 0.29)` dịch `(+1, +1)` tách layer.

## 1. Phân loại tệp — Dùng tệp nào cho việc gì?

| Tệp / Thư mục | Nhóm | Mục đích sử dụng | Nạp vào game? |
|---|---|---|---|
| `chr001_human_male_sheet.png` + `chr001_human_male_sheet.json` | Runtime chính | Spritesheet tổng hợp 96 frames (`32×192`, alpha nhị phân 100%) | **CÓ (Ưu tiên)** |
| `chr001_human_male_with_shadow_sheet.png` | Runtime phụ | Bản tổng hợp đã nướng sẵn bóng đổ SE | Chỉ khi không vẽ bóng động |
| `variants/*.png` | Runtime biến thể | 3 biến thể trang phục/tóc dùng chung layout `chr001_human_male_sheet.json` | **CÓ** |
| `chr001_human_male_campfire_9x8_sheet.png` | Runtime đi kèm | Lửa trại `9×8` (4 frames, `36×8`) dùng minh họa & đối chiếu | Tùy chọn |
| `chr001_human_male_walk_8dir.png` / `_walk_4dir.png` / `_rpgmaker_3x4.png` | Bản cắt riêng | Cắt riêng hành động đi bộ cho thử nghiệm nhanh hoặc engine cũ | Tùy chọn |
| `layers/` (`6` lớp + `layers_manifest.json`) | Runtime nâng cao | Tách lớp `shadow`, `legs`, `torso`, `arms`, `head`, `hair` để ghép đồ | Khi cần paper-doll |
| `chr001_human_male.aseprite`, `chr001_human_male.tres` | Authoring / Engine | Sửa tay trong Aseprite / nạp Godot 4 `SpriteFrames` | Theo engine |
| `previews/`, `gifs/`, `tester.html`, `source/` | Duyệt & Dựng lại | Kiểm tra QA, xem trước và tái tạo | **KHÔNG** |

## 2. Bố cục Spritesheet tổng hợp (`chr001_human_male_sheet.png`)

- **Kích thước tổng:** `32 × 192 px` (`4` cột × `24` hàng, mỗi ô `8 × 8 px`, tổng **96 frames**).
- **Thứ tự 8 hướng (`dirIdx = 0..7`):** `0: down (S)`, `1: down_left (SW)`, `2: left (W)`, `3: up_left (NW)`, `4: up (N)`, `5: up_right (NE)`, `6: right (E)`, `7: down_right (SE)`.
- **Bảng `rowBase` theo hành động:**

| Hành động | Hàng (`rowBase..+7`) | Số khung | Thời lượng (`ms`/khung) | Ghi chú |
|---|---|---:|---|---|
| `idle` | `0..7` | 4 | `280, 260, 280, 130` | Thở nhẹ & chớp mắt |
| `walk` | `8..15` | 4 | `130` | Bước 8 hướng xen kẽ tay-chân |
| `action` | `16..23` | 4 | `100, 120, 100, 110` | Thao tác thu hoạch / tương tác |

- **Công thức cắt khung:** `sx = frameIdx * 8`, `sy = (rowBase + dirIdx) * 8`, `sw = 8`, `sh = 8`.
- **Điểm neo chân & bóng:** Nhân vật đặt tại `x = 2..5, y = 1..6` trong ô `8×8`; bóng SE tại `x = 3..6, y = 7`.

## 3. Biến thể có sẵn (`variants/`)

- Mặc định (`default_green`): `chr001_human_male_sheet.png` — tóc nâu hạt dẻ, áo xanh lá.
- `blue_shirt`: `variants/chr001_human_male_var_blue_shirt_sheet.png` — áo xanh dương.
- `cyan_dark`: `variants/chr001_human_male_var_cyan_dark_sheet.png` — tóc đen, áo lam ngọc.
- `silver_hair`: `variants/chr001_human_male_var_silver_hair_sheet.png` — tóc bạc, áo xanh sáng.

## 4. Lưu ý tích hợp cho AI & lập trình viên

- Luôn bật `Filter: Nearest` (`imageSmoothingEnabled = false`) và phóng to theo hệ số nguyên.
- Không chồng bóng động lên `chr001_human_male_with_shadow_sheet.png`.
- Chi tiết giải phẫu `4×6` và 11 mã màu HEX xem tại [art_brief.md](art_brief.md).
