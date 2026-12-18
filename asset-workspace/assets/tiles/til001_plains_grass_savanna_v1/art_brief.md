# Hồ sơ nghệ thuật · `til001_plains_grass_savanna_v1`

- **Mã tài nguyên:** `til001` (`til001_plains_grass_savanna_v1`, bản nâng chất mỹ thuật v1.1)
- **Nhóm:** `tiles` (Địa hình nền — Sóng 1 lộ trình tài nguyên)
- **Góc nhìn & tỷ lệ:** Top-down 3/4, `1 px = 30 cm`, kích thước ô `16×16 px` (`4,8 m × 4,8 m`)
- **Ánh sáng:** Nắng Tây Bắc (NW), bóng tối đổ Đông Nam (SE), **0% pixel `#000000`**
- **Mục tiêu thị giác:** Nền địa hình hữu cơ có chiều sâu 3/4 vẽ tay (không bệt phẳng, không sọc ca-rô, không lộ lưới 16px), đồng thời giữ nền đủ êm dịu để nhân vật `4×6 px` (`chr001_v1`, `chr002_v1`) và sinh vật (`crt003_v1`, `crt004_v1`) nổi bật rõ ở mọi mức thu phóng và đủ 4 mùa.

## Bảng màu khóa 28 màu chuyển sắc Hue-Shift theo 4 mùa

Mỗi mùa khóa đúng **28 màu** rời nhau hoàn toàn (`0` cặp màu gần trùng theo `pixelforge.audit_image`, `0` pixel `#000000`, ấm dần về phía sáng / lạnh dần về phía tối):

| Vai trò | Mùa Hạ (`summer` · mặc định) | Mùa Xuân (`spring`) | Mùa Thu (`autumn`) | Mùa Đông (`winter`) |
|---|---|---|---|---|
| Cỏ chính (`G0..G4`) | `#7aa556` `#5c844a` `#507544` `#41633d` `#2d4832` | `#8ec060` `#6b9c4f` `#5b8949` `#4a7342` `#315435` | `#ab984f` `#897b3f` `#796d38` `#645a30` `#453e22` | `#edf4fc` `#d9e6f4` `#c6d6e8` `#a6bbd6` `#758fb3` |
| Chuyển biên ô-liu (`M0..M1`) | `#8fa150` `#6e8647` | `#9ab358` `#79954d` | `#b48c46` `#8f703a` | `#c8d0d6` `#aab4bc` |
| Thảo nguyên (`V0..V3`) | `#c8be6e` `#ada353` `#978a42` `#6e5f2e` | `#c6cc72` `#acb258` `#939846` `#6c7131` | `#d4aa5c` `#bd9045` `#a37837` `#765425` | `#e0d8c2` `#c8c1ad` `#aca695` `#827e71` |
| Đường đất / phù sa (`D0..D4`) | `#d1ba8b` `#b69969` `#977b50` `#785e3c` `#564129` | `#d4bf92` `#b89f72` `#9a8057` `#7d6543` `#5c472e` | `#caad7d` `#ae9062` `#90734a` `#765b3a` `#553f27` | `#c4b49c` `#a89780` `#8b7a66` `#6f604e` `#544739` |
| Đất cày giàu mùn (`F0..F2`) | `#6e462c` `#4e301d` `#331e12` | `#6b432b` `#4c2e1c` `#321c10` | `#653d25` `#472918` `#2e190e` | `#604b48` `#443433` `#2c2021` |
| Đường lát đá (`C0..C4`) | `#ccc7b8` `#a5a297` `#81827c` `#5f6362` `#3d4243` | `#cfccc0` `#a8a79f` `#848682` `#626666` `#414648` | `#c2bcb0` `#9d988e` `#7b7872` `#5a5956` `#3c3d3d` | `#bac7d6` `#93a3b5` `#708093` `#505f71` `#35404e` |
| Hoa / sỏi / băng (`A0..A3`) | `#f4ecc4` `#e4b24d` `#d17165` `#759bc2` | `#faf5dc` `#f0c954` `#e688a6` `#7ab5e3` | `#f0cc76` `#de7d38` `#bc4933` `#7c8c9c` | `#f7fbff` `#dfb876` `#bd6b6b` `#7eb4e2` |

## Ghi chú kỹ thuật tạo hình (Master Craft v1.1)

- **Cỏ & thảo nguyên nền (R0–R1):** 4 biến thể nền vẽ tay bất đối xứng ở vùng giữa, giữ biên 1px êm đều màu chuẩn (`G2`/`V1`) nên khi lát 6×6 hoàn toàn **không lộ lưới 16px** và **không có vết nối** giữa mọi cặp ô; 4 ô trang trí gồm cụm hoa dại 4 sắc có tán lá chân, bụi cỏ ba lá cao, gò cỏ 3/4 có bóng bán nguyệt SE, và đá rêu tròn có bóng gốc.
- **Chuyển biên Cỏ ↔ Thảo nguyên (R3–R4):** Phá bỏ hoàn toàn dải ca-rô 1px bằng 2 cấp chuyển sắc trung gian ô-liu/xô thơm (`M0`/`M1`) cùng đường cong góc L tròn mềm.
- **Đường đất lõm 3/4 (R5–R6):** Có sống đường sáng ở giữa (`D0`/`D1`), bờ cỏ Tây Bắc đổ bóng hõm sâu (`D4`/`D3`) xuống lòng đường và viền cát đón nắng Đông Nam (`D0`), tạo chiều sâu nổi khối rõ rệt.
- **Đường lát đá thủ công bất quy tắc (R2 c6–c7, R7–R8):** 16 viên đá bo tròn nhiều kích thước ghép khít tuần hoàn `16×16` (0 đường cắt giữa `c6` và `c7`), vát sáng Tây Bắc (`C0`), vữa rêu xanh nhẹ (`G3`) trong khe đá, có hàng đá bó vỉa và viền đất/rêu êm tiếp giáp mặt cỏ.
- **Đất cày giàu mùn (R2 c2–c3) & Bờ phù sa 3/4 (R2 c0–c1, R9):** Luống đất cày 4px có cục đất nổi sáng gợn tự nhiên (không phẳng như ván gỗ); đất phù sa có gợn cát bồi ngang + cuội tròn và bờ cỏ 3/4 nhô cao đổ bóng xuống thềm cát.

## Kết quả nghiệm thu 3 tầng

- **Tầng 1 (PixelForge `audit_image`):** 4/4 mùa `PASS` — `semi_transparent_pixels = 0`, `orphan_pixels = 0`, `unique_colors = 28`, `near_duplicate_pairs = []`.
- **Tầng 2 (`asset_report.py`):** 4/4 mùa `PASS` (`128x160 RGBA`, `colors=28`).
- **Tầng 3 (Kiểm thị giác trực tiếp):** Đã kiểm tra `showcase_board.png`, `diorama_4seasons.png` và `seam_check_6x6.png` ở độ phóng 3×–4×; toàn bộ 4 khối 6×6 zero-seam sạch 100%, không còn sọc ca-rô hay lưới lặp, độ nổi của `chr001_v1` đạt chuẩn cả 4 mùa.
