# Hướng dẫn sử dụng Asset — Rồng Lửa Phương Tây (`crt004` · `creature_western_fire_dragon_micro`)

- **Mã định danh (`code`):** `crt004` · **ID:** `creature_western_fire_dragon_micro` · **Phiên bản:** `v1` (`creatures/crt004_western_fire_dragon_v1/`) · **Trạng thái:** Chờ duyệt (`asset-workspace/assets/`)
- **Tỷ lệ chuẩn:** `1 pixel = 30 cm` (~`15–18 m`, bề thế hơn nhẹ so với Rồng Phương Đông `crt003`) · **Kích thước thật (`1×`):** `57–61 × 50–57 px` · **Ô frame (Cell):** `80 × 80 px`
- **Ánh sáng & bóng:** Nguồn sáng Tây Bắc (NW), bóng Đông Nam (SE) `rgba(18, 16, 10, 0.29)` tách layer.

## 1. Phân loại tệp — Dùng tệp nào cho việc gì?

| Tệp / Thư mục | Nhóm | Mục đích sử dụng | Nạp vào game? |
|---|---|---|---|
| `crt004_western_fire_dragon_sheet.png` + `crt004_western_fire_dragon_sheet.json` | Runtime chính | Spritesheet tổng hợp 480 frames (`960×3200`, alpha nhị phân 100%) | **CÓ (Ưu tiên)** |
| `crt004_western_fire_dragon_with_shadow_sheet.png` | Runtime phụ | Bản tổng hợp đã nướng sẵn bóng đổ SE | Chỉ khi không vẽ bóng động |
| `variants/*.png` | Runtime biến thể | 2 biến thể loài (480 frames) dùng chung layout `crt004_western_fire_dragon_sheet.json` | **CÓ** |
| `crt004_western_fire_dragon_walk_8dir.png` / `_fly_8dir.png` (+ `_shadow.png`) | Bản cắt riêng | Cắt riêng 1 hành động (`960×640`) cho thử nghiệm nhanh | Tùy chọn |
| `layers/` (`9` lớp + `layers_manifest.json`) | Runtime nâng cao | `shadow`, `wing_far`, `tail`, `legs_back`, `body`, `legs_front`, `head`, `wing_near`, `fx_fire` | Khi cần tách lửa / cánh / bóng |
| `crt004_western_fire_dragon.aseprite`, `crt004_western_fire_dragon.tres` | Authoring / Engine | Sửa tay trong Aseprite / nạp Godot 4 `SpriteFrames` | Theo engine |
| `crt004_western_fire_dragon_60x51_1x.png`, `crt004_western_fire_dragon_turnaround_8dir_1x.png` | Ảnh tĩnh tham chiếu | Biểu tượng / tham chiếu 1× | Tham chiếu |
| `previews/`, `gifs/`, `tester.html`, `source/` | Duyệt & Dựng lại | Kiểm tra QA, soi 8 hướng và tái tạo | **KHÔNG** |

## 2. Bố cục Spritesheet tổng hợp (`crt004_western_fire_dragon_sheet.png`)

- **Kích thước tổng:** `960 × 3200 px` (`12` cột × `40` hàng, mỗi ô `80 × 80 px`, tổng **480 frames**).
- **Thứ tự 8 hướng (`dirIdx = 0..7`):** `0: down (S)`, `1: down_left (SW)`, `2: left (W)`, `3: up_left (NW)`, `4: up (N)`, `5: up_right (NE)`, `6: right (E)`, `7: down_right (SE)`.
- **Bảng `rowBase` theo hành động:**

| Hành động | Hàng (`rowBase..+7`) | Số khung | Thời lượng (`ms`/khung) | Ghi chú |
|---|---|---:|---|---|
| `idle` | `0..7` | 12 | `75–85` | Thở sâu, cánh và đuôi đung đưa nhẹ, chớp mắt ở F11 |
| `walk` | `8..15` | 12 | `72` | Bước 4 chân chéo tiến thẳng (`+cos(p)`), cánh nhún nhịp nhàng |
| `fly` | `16..23` | 12 | `60` | Đập cánh dơi cong parabol (`sy ≥ 0.76`), thu 4 chân, thân bồng bềnh |
| `roar_flare` | `24..31` | 12 | `72` | Giương rộng đôi cánh, mở hàm rực lửa + tàn lửa bay quanh đầu |
| `fire_breath` | `32..39` | 12 | `65–80` | Tích lửa → phun luồng lửa dung nham răng cưa 8 hướng (có che khuất chiều sâu ở 3 hướng quay lưng) → tàn lửa |

- **Công thức cắt khung:** `sx = frameIdx * 80`, `sy = (rowBase + dirIdx) * 80`, `sw = 80`, `sh = 80`.
- **Điểm neo chân & bóng:** Đáy chân căn chuẩn quanh `y = 65–66` trong ô `80×80`; bóng đổ SE thu nhỏ còn `0.64–0.80×` khi `fly`.

## 3. Biến thể có sẵn (`variants/`)

- Mặc định (`volcanic_red`): `crt004_western_fire_dragon_sheet.png` — Rồng Lửa Đỏ Dung Nham (vảy đỏ núi lửa, bụng & mặt trong cánh vàng đất, sừng ngà, lửa cam-vàng).
- `obsidian_volcanic`: `variants/crt004_western_fire_dragon_var_obsidian_volcanic_sheet.png` — Rồng Đen Núi Lửa (vảy hắc diện thạch xám tím đậm, bụng & màng cánh dung nham cam rực).
- `imperial_gold`: `variants/crt004_western_fire_dragon_var_imperial_gold_sheet.png` — Rồng Vàng Hoàng Kim (vảy vàng kim rực rỡ, màng cánh kem ánh kim, lửa thái dương).

## 4. Lưu ý tích hợp cho AI & lập trình viên

- Dùng chung khóa hành động (`idle`, `walk`, `fly`, `roar_flare`, `fire_breath`) và thứ tự 8 hướng với `crt003_eastern_dragon_v1` để engine dùng chung 1 controller sinh vật bay.
- Tắt làm mịn (`Filter: Nearest`), không chồng bóng động lên `crt004_western_fire_dragon_with_shadow_sheet.png`.
- Chi tiết 18 mã màu HEX, phân vùng 9 bộ phận và nguồn dựng xem tại [art_brief.md](art_brief.md).
