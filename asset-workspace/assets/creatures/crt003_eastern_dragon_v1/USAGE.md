# Hướng dẫn sử dụng Asset — Rồng Phương Đông (`crt003` · `creature_eastern_dragon_micro`)

- **Mã định danh (`code`):** `crt003` · **ID:** `creature_eastern_dragon_micro` · **Phiên bản:** `v1` (`creatures/crt003_eastern_dragon_v1/`) · **Trạng thái:** Chờ duyệt (`asset-workspace/assets/`)
- **Tỷ lệ chuẩn:** `1 pixel = 30 cm` (~`11–12.5 m`) · **Kích thước thật (`1×`):** `30–40 × 36–41 px` · **Ô frame (Cell):** `64 × 64 px`
- **Ánh sáng & bóng:** Nguồn sáng Tây Bắc (NW), bóng Đông Nam (SE) `rgba(18, 16, 10, 0.29)` tách layer.

## 1. Phân loại tệp — Dùng tệp nào cho việc gì?

| Tệp / Thư mục | Nhóm | Mục đích sử dụng | Nạp vào game? |
|---|---|---|---|
| `crt003_eastern_dragon_sheet.png` + `crt003_eastern_dragon_sheet.json` | Runtime chính | Spritesheet tổng hợp 480 frames (`768×2560`, alpha nhị phân 100%) | **CÓ (Ưu tiên)** |
| `crt003_eastern_dragon_with_shadow_sheet.png` | Runtime phụ | Bản tổng hợp đã nướng sẵn bóng đổ SE | Chỉ khi không vẽ bóng động |
| `variants/*.png` | Runtime biến thể | 2 biến thể loài (480 frames) dùng chung layout `crt003_eastern_dragon_sheet.json` | **CÓ** |
| `crt003_eastern_dragon_walk_8dir.png` / `_fly_8dir.png` (+ `_shadow.png`) | Bản cắt riêng | Cắt riêng 1 hành động (`768×512`) cho thử nghiệm nhanh | Tùy chọn |
| `layers/` (`7` lớp + `layers_manifest.json`) | Runtime nâng cao | `shadow`, `tail`, `legs_far`, `body`, `legs_near`, `head`, `fx_breath` | Khi cần tách tia Lôi Quang / bóng |
| `crt003_eastern_dragon.aseprite`, `crt003_eastern_dragon.tres` | Authoring / Engine | Sửa tay trong Aseprite / nạp Godot 4 `SpriteFrames` | Theo engine |
| `crt003_eastern_dragon_40x38_1x.png`, `crt003_eastern_dragon_turnaround_8dir_1x.png` | Ảnh tĩnh tham chiếu | Biểu tượng / tham chiếu 1× | Tham chiếu |
| `previews/`, `gifs/`, `tester.html`, `source/` | Duyệt & Dựng lại | Kiểm tra QA, soi 8 hướng và tái tạo | **KHÔNG** |

## 2. Bố cục Spritesheet tổng hợp (`crt003_eastern_dragon_sheet.png`)

- **Kích thước tổng:** `768 × 2560 px` (`12` cột × `40` hàng, mỗi ô `64 × 64 px`, tổng **480 frames**).
- **Thứ tự 8 hướng (`dirIdx = 0..7`):** `0: down (S)`, `1: down_left (SW)`, `2: left (W)`, `3: up_left (NW)`, `4: up (N)`, `5: up_right (NE)`, `6: right (E)`, `7: down_right (SE)`.
- **Bảng `rowBase` theo hành động:**

| Hành động | Hàng (`rowBase..+7`) | Số khung | Thời lượng (`ms`/khung) | Ghi chú |
|---|---|---:|---|---|
| `idle` | `0..7` | 12 | `75–85` | Thở nhẹ, đuôi & râu đung đưa, chớp mắt |
| `walk` | `8..15` | 12 | `70` | Trườn bước 4 chân tiến thẳng, thân gợn sóng |
| `fly` | `16..23` | 12 | `60` | Bay uốn lượn không cánh kiểu Thanh Long, thu vuốt |
| `roar_flare` | `24..31` | 12 | `72` | Ngẩng đầu gầm mở hàm, tia lôi quang quanh sừng |
| `fire_breath` | `32..39` | 12 | `65–80` | Phun hơi thở Lôi Quang 8 hướng (giữ khóa `fire_breath` đồng bộ hợp đồng với `crt001`/`crt002`) |

- **Công thức cắt khung:** `sx = frameIdx * 64`, `sy = (rowBase + dirIdx) * 64`, `sw = 64`, `sh = 64`.
- **Điểm neo chân & bóng:** Đáy chân căn chuẩn quanh `y = 51–52` trong ô `64×64`; bóng đổ SE thu nhỏ còn `0.66–0.82×` khi `fly`.

## 3. Biến thể có sẵn (`variants/`)

- Mặc định (`azure_jade`): `crt003_eastern_dragon_sheet.png` — Thanh Long Lam Ngọc (bờm đỏ chu sa, hơi thở Lôi Quang Lam-Vàng).
- `imperial_gold`: `variants/crt003_eastern_dragon_var_imperial_gold_sheet.png` — Hoàng Long Kim Đế (vảy vàng kim, hơi thở Hỏa Kim).
- `crimson_cloud`: `variants/crt003_eastern_dragon_var_crimson_cloud_sheet.png` — Xích Long Hỏa Vân (vảy đỏ son, bờm vàng kim, hơi thở Liệt Hỏa).

## 4. Lưu ý tích hợp cho AI & lập trình viên

- Rồng Phương Đông **không có cánh dơi**; dùng chung khóa hành động (`idle`, `walk`, `fly`, `roar_flare`, `fire_breath`) để engine game dùng chung 1 controller với `crt001`/`crt002`.
- Tắt làm mịn (`Filter: Nearest`), không chồng bóng động lên `crt003_eastern_dragon_with_shadow_sheet.png`.
- Chi tiết 18 mã màu HEX và nguồn dựng xem tại [art_brief.md](art_brief.md).
