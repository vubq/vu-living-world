# Hồ sơ nghệ thuật · `til002_water_river_sea_v1`

- **Mã tài nguyên:** `til002` (`til002_water_river_sea_v1`)
- **Nhóm:** `tiles` (Địa hình nước động — Sóng 1 lộ trình tài nguyên)
- **Góc nhìn & tỷ lệ:** Top-down 3/4, `1 px = 30 cm`, kích thước ô `16×16 px` (`4,8 m × 4,8 m`), **4 khung sóng liền vòng (`260 ms`/khung)**
- **Ánh sáng:** Nắng Tây Bắc (NW), bóng vách bờ đổ xuống mặt nước Đông Nam (SE), **0% pixel `#000000`**
- **Đồng bộ tuyệt đối với `til001`:** Toàn bộ 5 sắc cỏ (`G0..G4`) và 5 sắc cát phù sa (`D0..D4`) khớp 100% mã HEX của `til001_plains_grass_savanna_v1` trên cả 4 mùa.

## Bảng màu khóa 25–26 màu Hue-Shift theo 4 mùa

Mỗi mùa có đúng **25 màu sử dụng trên atlas** (`0` cặp màu gần trùng theo `pixelforge.audit_image`, `0` pixel `#000000`):

| Vai trò | Mùa Hạ (`summer` · mặc định) | Mùa Xuân (`spring`) | Mùa Thu (`autumn`) | Mùa Đông (`winter`) |
|---|---|---|---|---|
| Cỏ bờ (khớp `til001`) | `#7aa556` `#5c844a` `#507544` `#41633d` `#2d4832` | `#8ec060` `#6b9c4f` `#5b8949` `#4a7342` `#315435` | `#ab984f` `#897b3f` `#796d38` `#645a30` `#453e22` | `#edf4fc` `#d9e6f4` `#c6d6e8` `#a6bbd6` `#758fb3` |
| Cát bờ (khớp `til001`) | `#d1ba8b` `#b69969` `#977b50` `#785e3c` `#564129` | `#d4bf92` `#b89f72` `#9a8057` `#7d6543` `#5c472e` | `#caad7d` `#ae9062` `#90734a` `#765b3a` `#553f27` | `#c4b49c` `#a89780` `#8b7a66` `#6f604e` `#544739` |
| Bóng mép nước (`B0`) | `#3b2c1d` | `#3d2d1e` | `#382819` | `#3b322b` |
| Dải độ sâu nước (`W0..W6`) | `#a5ebe3` `#68c7c7` `#45a4b5` `#3180a4` `#24618d` `#1c4976` `#14345a` | `#b4f2e8` `#74d4ce` `#4eb2be` `#368dad` `#286b95` `#1e517c` `#153a60` | `#a5d8d6` `#67aeb2` `#488c9c` `#346e88` `#275473` `#1e405e` `#162d47` | `#e4f5fc` `#a9d6eb` `#84b9d6` `#5d8fb5` `#3c6991` `#23466d` `#152f4f` |
| Bọt sóng / băng (`F0..F1`) | `#eff9fa` `#c4e5e8` | `#f4fcfd` `#cbecee` | `#ebf3f4` `#bfd9dc` | `#f8fdff` `#c9ebfa` |
| Đá sông (`S0..S2`) | `#c0beb4` `#848a89` `#4d595d` | `#c6c4ba` `#898f8e` `#505d61` | `#bbb6aa` `#818482` `#4c5457` | `#aeb9c7` `#748294` `#435061` |
| Hoa sen / lá / quả (`P0..P1`) | `#f3a8b8` `#efc958` | `#f7b3cc` `#f4d762` | `#f0c86a` `#df7f3a` | `#c87272` `#d9b778` |

## Ghi chú kỹ thuật mỹ thuật & chuyển động

- **Gợn sóng ngang mượt (không sọc dọc):** Mặt nước cạn, hồ tĩnh và biển sâu dùng sóng gợn ngang uốn mềm chu kỳ `16×16` trượt `2 px/khung` (lặp liền mạch 4 khung, 0 vết nối trên lưới `6×6`).
- **Dòng sông 4 hướng (`N/E/S/W`):** Dải dòng chảy uốn lượn nhẹ kết hợp 4 dải bọt sáng so le trượt đúng `4 px/khung` (`4 × 4 = 16 px`), tạo cảm giác nước trôi liên tục không giật.
- **Vách bờ cỏ 3/4 & Bãi cát ướt:** Khi cỏ ở phía Tây Bắc của nước, hiển thị rõ vách đất ẩm (`D3/D4` + bóng mép nước `B0`) nằm dưới viền cỏ nhô cao (`G0/G4`), kèm dải bọt trắng (`F0/F1`) thở vào/ra theo nhịp 4 khung; bãi cát có vệt cát ướt sẫm dọc mép sóng vỗ.
- **Đóng băng mùa Đông (`var_winter`):** Không chỉ đổi bảng màu — lớp hình học mùa Đông chuyển nước cạn, sông và bờ vịnh sang **mặt băng pha lê mờ có vân khúc xạ chéo & viền sương giá**, trong khi **biển sâu vẫn giữ sóng Bắc cực xanh thẫm** gặp thềm băng rõ nét qua bộ `shallow_to_deep_wang`.

## Kết quả nghiệm thu 3 tầng

- **Tầng 1 (PixelForge `audit_image`):** 4/4 mùa `PASS` — `semi_transparent_pixels = 0`, `orphan_pixels = 0`, `unique_colors = 25`, `near_duplicate_pairs = []`.
- **Tầng 2 (`asset_report.py`):** 4/4 mùa `PASS` (`512x128 RGBA`, `colors=25`).
- **Tầng 3 (Kiểm thị giác trực tiếp):** Đã kiểm tra `showcase_board.png`, `diorama_4seasons.png` (ghép thực tế `til002` + `til001` + `chr001_v1`) và `seam_check_6x6.png` — 4/4 khối `6×6` zero-seam hoàn hảo, hết hẳn sọc dọc sau vòng chỉnh sửa 2, bờ sông và băng mùa Đông rõ khối và hài hòa.
