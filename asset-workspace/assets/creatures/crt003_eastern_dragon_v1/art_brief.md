# Art Brief — Rồng Phương Đông (`crt003_eastern_dragon_v1`)

- **Trạng thái:** Bản chờ chủ dự án duyệt trong `asset-workspace/work/eastern-dragon-v1/` (chưa chuyển vào `assets/` game).
- **Phong cách:** Micro-pixel **không viền đen (Borderless)** đồng bộ 100% với *Somewhere On Earth* / `crt001_elder_red_dragon_v1` / `crt002_young_red_dragon_v1`, tỷ lệ **`1 pixel = 30 cm`**, ánh sáng cố định **Tây Bắc (NW)**, bóng đổ **Đông Nam (SE)** `rgba(18, 16, 10, 0.29)` tách riêng layer.
- **Kích thước thực (`1×`):** `30–40 × 36–41 px` (tương đương ~`11–12,5 m`), đóng ô **`64 × 64 px`**.
- **Hoạt ảnh:** **480 frames** (`12 cột × 40 hàng = 768 × 2560 px`, 8 hướng × 5 hành động × 12 frames):
  - `idle` (hàng `0..7`): thở nhịp chậm, râu và chùm đuôi đung đưa, mắt sáng nhấp nháy.
  - `walk` (hàng `8..15`): trườn bước 4 chân tiến thẳng (`dx = +horiz_amp * cos(p)`), thân gợn sóng nhẹ.
  - `fly` (hàng `16..23`): bay uốn lượn không cánh kiểu Thanh Long, thu gọn 4 vuốt, thân tạo sóng sin chạy dọc sống lưng, bóng đất thu nhỏ theo độ cao.
  - `roar_flare` (hàng `24..31`): ngẩng đầu gầm mở hàm, tia lôi quang lóe quanh sừng hươu ngà.
  - `fire_breath` (hàng `32..39`): phun hơi thở Lôi Quang 8 hướng răng cưa, che khuất chiều sâu phía sau đầu ở các hướng `up_left`, `up`, `up_right`.
- **Bảng màu gốc (18 màu đục = 15 màu thân + 3 màu hơi thở, khoảng cách RGB tối thiểu `45,9`):**
  - Vảy Lam Ngọc (5 bậc): `#64c4ae`, `#48a391`, `#31827a`, `#215d5e`, `#143b42`
  - Bờm, gai lưng & chùm đuôi Đỏ Chu Sa (3 bậc): `#de5e44`, `#b53a35`, `#7a222b`
  - Bụng & râu Vàng Kim (3 bậc): `#e5c36c`, `#be8d42`, `#85572c`
  - Sừng hươu & vuốt Ngà (3 bậc): `#ece2ce`, `#b8a88f`, `#756458`
  - Mắt & lõi Lôi Quang (1+3 bậc): `#fff066`, `#9ef7ff`, `#3fc4eb`, `#2073ba`
- **3 Biến thể loài (đủ 480 frames mỗi loài):**
  1. `azure_jade` (Thanh Long Lam Ngọc — gốc)
  2. `imperial_gold` (Hoàng Long Kim Đế)
  3. `crimson_cloud` (Xích Long Hỏa Vân)
- **Nguồn & quy trình:** Concept 5 góc sinh bằng Antigravity `image-generator` (Nano Banana) bám ảnh ref `crt002_young_red_dragon_ref_elder_dragon.png` → khôi phục lưới nguyên `9×9` chính xác bằng `recover_crt003_eastern_dragon.py` (góc 4 lật ngang thành `up_left`, cân mắt đối xứng góc `down`) → dựng rig 12 frames bằng `build_crt003_eastern_dragon.py` (`pixelforge` + NumPy `3×3` majority-vote).
