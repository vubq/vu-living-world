# Art Brief — Western Fire Dragon (`crt004_western_fire_dragon_v1`)

## 1. Thông tin chung & Quy chuẩn
- **Mã định danh:** `crt004` (`creature_western_fire_dragon_micro`, `v1`)
- **Chủ thể:** Rồng Lửa Phương Tây trưởng thành uy nghi — 4 chân có vuốt ngà, 2 cánh dơi rộng gắn chắc ở vai (mặt trong vàng đất, mặt ngoài đỏ thẫm đồng nhất 3D), sừng ngà cong ra sau, gai lưng chạy dọc cổ/lưng/đuôi, mắt vàng phát sáng.
- **Tỷ lệ thế giới:** `1 pixel = 30 cm` (`57–61 × 50–57 px` thực trong ô `80×80 px`, ~15–18m sải cánh, lớn hơn nhẹ so với Thanh Long `crt003`).
- **5 luật mỹ thuật VuLivingWorld:**
  1. **Không viền đen `#000000`:** Dùng đỏ rượu tối `#561822` cho khe sâu và mặt khuất.
  2. **Tỷ lệ chuẩn `1px = 30cm`:** Khớp trực tiếp cạnh Người `4×6` (`chr001`), Long Tộc `16×16` (`chr002`) và Thanh Long `64×64` (`crt003`).
  3. **Ánh sáng Tây Bắc (NW):** Mặt trên-trái đón nắng sáng, mặt dưới-phải tối hơn 1–2 bậc.
  4. **Bóng đổ Đông Nam (SE):** `rgba(18, 16, 10, 0.29)` tách riêng tại layer `00_shadow` (`opacity = 74` trong `.aseprite`).
  5. **Alpha nhị phân 100% + lề an toàn:** 0 pixel bán trong suốt, 0 pixel mồ côi, 0 chạm biên trên cả 480 frames.

## 2. Nguồn gốc Concept & Khôi phục lưới `1×`
- **Concept 5 góc (`2000×1333` nền `#FF00FF`):** Do chủ dự án trực tiếp sinh trên Gemini bằng bộ prompt chuẩn (đính kèm ảnh ref chất pixel `style_ref_crt003_1024x1024.png` chỉ để khóa độ lớn hạt pixel, không sao chép dáng rồng phương Đông).
- **Khôi phục lưới chính xác (`source/recover_crt004_western_fire_dragon.py`):**
  - Phát hiện chính xác lưới gốc `192 × 128` (spatial intra-cell std trung vị `1.38`, sai số 0).
  - Tách 5 góc chuẩn (`down` `60×51`, `down_left` `57×52`, `left` `61×50`, `up_left` `59×53`, `up` `60×57`), tự động bỏ watermark Gemini ở góc dưới-phải.
  - Khóa vào đúng bảng 15 màu loài Rồng Đỏ (`docs/01` mục 4.4) bằng khoảng cách màu Redmean, tách riêng màu mắt sáng `z = #f7e36e`, sửa tay 2 pixel viền hồng dưới móng ở `down` và phục hồi mắt sáng `(8, 11)` ở `left`.

## 3. Bảng 18 màu đã khóa (15 màu cơ thể + 3 màu lửa, mọi cặp `L_inf ≥ 14 > 8`)

| Key | Volcanic Red (Mặc định) | Obsidian Volcanic | Imperial Gold | Vai trò |
|---|---|---|---|---|
| `r` | `#d4593f` | `#7d798c` | `#f7dc72` | Vảy sáng nắng |
| `C` | `#c34734` | `#686478` | `#e3be4b` | Vảy sáng trung |
| `R` | `#af392d` | `#534f63` | `#cc9e31` | Vảy chủ đạo |
| `m` | `#9d302a` | `#413e52` | `#b08023` | Vảy trung-tối |
| `M` | `#812525` | `#322f40` | `#916219` | Bóng khối vảy |
| `k` | `#6c1e25` | `#242130` | `#734912` | Bóng sâu |
| `D` | `#561822` | `#171521` | `#54320c` | Khe sâu nhất (thay viền đen) |
| `G` | `#e0b976` | `#f2a449` | `#fff2c2` | Bụng & mặt trong cánh sáng |
| `g` | `#b9884a` | `#d4732c` | `#dec78a` | Bụng & mặt trong cánh trung |
| `b` | `#916234` | `#a84a1e` | `#b5985b` | Bóng màng cánh ấm |
| `w` | `#83542e` | `#7d2e16` | `#8f713e` | Bóng màng cánh sâu |
| `B` | `#ece2ce` | `#e8e0d5` | `#f5f3ed` | Sừng, vuốt, gai lưng, răng nanh |
| `I` | `#b8a88f` | `#ada396` | `#c4beb2` | Xương/sừng trung |
| `d` | `#736356` | `#6b6159` | `#7a7368` | Bóng xương/sừng |
| `z` | `#f7e36e` | `#fff078` | `#fff8b0` | Mắt phát sáng & lõi lửa |
| `y` | `#f3b13d` | `#ff9e2c` | `#ffd04d` | Lửa tầng giữa |
| `o` | `#ef6b27` | `#eb521c` | `#f58522` | Lửa cam rực |
| `e` | `#d63a19` | `#b52112` | `#cc4114` | Rìa lửa đỏ than |

## 4. Kiến trúc Rig 9 Bộ Phận (480 Frames = 8 hướng × 5 hành động × 12 frames)
- **9 bộ phận phân tách (`previews/parts_preview_4x.png`):** `wing_far`, `wing_near`, `tail`, `head`, `body`, `leg_fl`, `leg_fr`, `leg_bl`, `leg_br`.
- **Chống xé ảnh:** Khớp cầu chồng mí `2px` (`dilate_mask_into`) + lấy mẫu `3×3` sub-pixel majority-vote ưu tiên màu cấu trúc (`M, k, D, B, I, d, w`) + tự vá khe hở 1px `heal_enclosed_cracks_np`.
- **Đập cánh tự nhiên:** Giữ `wing_sy ≥ 0.76` (không đảo âm), kết hợp xoay vai `-11° → +18°` và độ cong parabol theo khoảng cách từ khớp vai; đúng dấu `far_wing_sign = +1.0` ở `left` và `-1.0` ở 4 góc còn lại.
- **Bước tiến thẳng:** Chu kỳ 4 chân chéo dùng `+horiz_amp * cos(p)`, không đi lùi (moonwalk).
- **Tái tạo từ nguồn:** `python asset-workspace/work/<phien>/assets/creatures/crt004_western_fire_dragon_v1/source/build_crt004_western_fire_dragon.py`.
