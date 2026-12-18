# Hồ sơ nghệ thuật · `til003_forest_swamp_floor_v1`

- **Mã tài nguyên:** `til003` (`til003_forest_swamp_floor_v1`)
- **Nhóm:** `tiles` (Nền rừng ôn đới, rừng nhiệt đới & đầm lầy)
- **Góc nhìn & tỷ lệ:** Top-down 3/4, `1 px = 30 cm`, ô `16×16 px` (`4,8 m × 4,8 m`), **0% pixel `#000000`**, ánh sáng Tây Bắc (NW)
- **Khớp màu liền mạch với `til001`:** Toàn bộ 5 sắc cỏ (`G0..G4`) khớp 100% mã HEX của `til001_plains_grass_savanna_v1` ở cả 4 mùa.

## Bảng màu khóa 28 màu Hue-Shift theo 4 mùa

Mỗi mùa khóa đúng **28 màu** rời nhau hoàn toàn (`0` cặp màu gần trùng theo `pixelforge.audit_image`, `0` pixel `#000000`):

| Vai trò | Mùa Hạ (`summer` · mặc định) | Mùa Xuân (`spring`) | Mùa Thu (`autumn`) | Mùa Đông (`winter`) |
|---|---|---|---|---|
| Cỏ biên (khớp `til001`) | `#7aa556` `#5c844a` `#507544` `#41633d` `#2d4832` | `#8ec060` `#6b9c4f` `#5b8949` `#4a7342` `#315435` | `#ab984f` `#897b3f` `#796d38` `#645a30` `#453e22` | `#edf4fc` `#d9e6f4` `#c6d6e8` `#a6bbd6` `#758fb3` |
| Rừng ôn đới (`T0..T3`) | `#486f34` `#335630` `#234028` `#152a1c` | `#54843a` `#3b6534` `#274b2b` `#17331f` | `#a37039` `#7d542d` `#5e3d22` `#402817` | `#8ea9b5` `#607f8f` `#456070` `#2d4354` |
| Rừng nhiệt đới (`J0..J3`) | `#468255` `#296045` `#1c4839` `#11322b` | `#4c915c` `#2d6d4c` `#1e513e` `#12382e` | `#557d47` `#365c3b` `#244432` `#152e26` | `#588773` `#355f50` `#21443c` `#122c28` |
| Đất bùn & rễ (`U0..U3`) | `#8d6d4d` `#6b4f38` `#4e3727` `#352318` | `#947454` `#70533c` `#523a29` `#37251a` | `#8a6646` `#644630` `#462f20` `#2d1d14` | `#8a7b6d` `#66584e` `#483d37` `#302724` |
| Đầm lầy & bèo (`S0..S4`) | `#92b878` `#608c68` `#3f6956` `#2a4a43` `#1b3332` | `#a2c982` `#6a9a74` `#457460` `#2d524a` `#1c3837` | `#a6b376` `#688264` `#456153` `#2c4440` `#1b2e2f` | `#cce0dc` `#92b5b2` `#64898c` `#355d60` `#1c333d` |
| Đá rêu (`R0..R1`) | `#a9aba0` `#767d77` | `#b2b4aa` `#7c847e` | `#a8a397` `#74736c` | `#b8c3ce` `#7d8b99` |
| Nấm / Lan / Lá (`A0..A3`) | `#f0e3bd` `#d97054` `#e2b24c` `#c974a8` | `#f7f0cf` `#e07b6e` `#edc958` `#d984c4` | `#f4ce6a` `#d96a30` `#b53c2e` `#e8deb8` | `#f5ecd8` `#c46868` `#d6b06b` `#99b8dc` |

## Ghi chú mỹ thuật

- **3 tầng xanh phân tách rõ rệt (Hạ/Xuân):** Cỏ đồng bằng `#507544` → rừng ôn đới rêu sâu `#335630` → rừng nhiệt đới lục bảo đậm `#296045`, không dùng ca-rô 1px mà dùng chuyển biên Wang mượt có bóng tán cây.
- **Đặc trưng mùa Thu & mùa Đông:** Mùa Thu phủ thảm lá rụng nâu hổ phách + điểm lá vàng đỏ trên rừng ôn đới (giữ rừng nhiệt đới xanh thường xanh tạo tương phản khí hậu); mùa Đông chuyển rừng ôn đới sang thông phủ tuyết xám-lam và đầm lầy phủ sương giá xanh bạc.
- **Chiều sâu 3/4 đầm lầy:** Cả `mud_to_bog_wang` lẫn `forest_mud_edges` đều có bờ rêu/bùn Tây Bắc nhô cao đổ bóng xuống hố bùn và mặt nước đầm lầy đục, đi kèm đá bước và ván gỗ lát lối vượt lầy.

## Kết quả nghiệm thu 3 tầng

- **Tầng 1 (PixelForge `audit_image`):** 4/4 mùa `PASS` — `semi_transparent_pixels = 0`, `orphan_pixels = 0`, `unique_colors = 28`, `near_duplicate_pairs = []`.
- **Tầng 2 (`asset_report.py`):** 4/4 mùa `PASS` (`128x160 RGBA`, `colors=28`).
- **Tầng 3 (Kiểm thị giác trực tiếp):** Đã kiểm tra `showcase_board.png`, `diorama_4seasons.png` (ghép thực tế `til003` + `til001` + `chr001_v1`) và `seam_check_6x6.png` — 4/4 khối `6×6` zero-seam hoàn toàn không lộ lưới 16px.
