# 0005 · Chuyển chuẩn Đồ họa sang Isometric 2:1 Chi tiết cao, Viền tối theo chất liệu & Layered Paper-Doll

**Áp dụng** · 17/12/2026 12:20 UTC+7 · Antigravity (Gemini) · [VLW-20261217-121811-e9b46b](../../reports/2026/VLW-20261217-121811-e9b46b.md)

*Thay thế phần góc nhìn, tỷ lệ `1px = 30cm`, quy tắc không viền và số hướng cứng tại [0004](0004-do-hoa-hd2d-nhe-va-tai-nguyen-pixel-toan-dien.md). Giữ nguyên toàn bộ quyết định về Tài nguyên 100% Pixel Art (World + UI + Font tiếng Việt), HD-2D Nhẹ (WebGL2 ngày/đêm, 4 mùa, tuyết/mưa, Bloom, X-Ray, 3 mask phụ trợ) và luật không tự sinh ảnh.*

**Cập nhật kho chờ duyệt (18/12/2026):** Đã giữ nguyên địa hình Isometric 2:1 (`til001_iso_plains_v2`) và gỡ bản thử `chr001_iso_villager_v2` (đã sao lưu tại `.vlw-backup/v30_before_delete.tar.gz`) theo yêu cầu để chủ dự án tự thiết kế nhân vật người mới; sân khấu `#til001_v2` trên Web Demo hiển thị trực tiếp các nhân vật và rồng hiện có (`chr001_v1`, `chr002_v1`, `crt003_v1`, `crt004_v1`) trên nền map 2:1.

## 1. Bối cảnh & Quyết định của chủ dự án

Sau khi đánh giá trực quan chuỗi địa hình `v1` (`16×16`, người `4×6`) và so sánh với phong cách pixel chi tiết của *Evil Hunter Tycoon* (công trình khối dày, nhân vật chibi rõ mặt/tóc/trang bị, hệ phân mảnh Paper-Doll), chủ dự án chốt nâng cấp toàn diện hệ quy chuẩn mỹ thuật VuLivingWorld lên **Thế hệ v2 — Isometric 2:1 Chi tiết cao**:

1. **Góc nhìn Isometric 2:1 chuẩn (`tile thoi 64×32 px`):**
   - Mặt đất dùng hình thoi tỷ lệ ngang:dọc = `2:1` (**`64×32 px`**; ô địa hình có thể cao `64×48 px` để chứa độ dày vách đất/bờ nước 2.5D `12–16 px`).
   - Tỷ lệ tham chiếu mới: **`~1 px = 5–6 cm`** (chi tiết hơn gấp ~5× so với `v1`, mỗi ô thoi `64×32` tương đương ~`3,5m × 3,5m` trong thế giới).
2. **Tỷ lệ thực thể chi tiết ngang Evil Hunter nhưng vẫn giữ tương quan sử thi:**
   - **Nhân vật cơ bản (`chr`, Người thường / các chủng tộc nhân hình):** hình dáng RPG cân đối **`~3.7` đầu (`~17×52 px`)** trong khung **`64×64 px`** (`anchor = 32, 59`, bản dựng `v3.0`) — 100% nguyên tác thuần chất thế giới sống VuLivingWorld từ Master AI gốc được chủ dự án duyệt (bỏ hẳn chibi đầu to và 0 phụ kiện fantasy ngoại lai), viền nâu ấm đồng chất (`0 #000000`), tách khớp đa đoạn độ phân giải cao (`~400 px`: đùi–cẳng chân–bàn chân co gối thật, cánh tay–cẳng tay gập khuỷu, tóc & vạt áo rung trễ pha, chớp mắt vẽ cao phân giải) rồi pixel hóa thành hoạt hình frame-by-frame 12 khung mượt (`192` khung/sheet `768×1024`, khớp pixel `1:1` với ô `64×32`).
   - **Nhân hình cao lớn (Long Tộc, Người khổng lồ nhỏ):** `~26–30 × 44 px` trong ô **`64×64 px`**.
   - **Khí tài mặt đất (Xe tăng, xe công thành, xe ngựa):** `~64–80 px` trong ô **`96×64` hoặc `96×96 px`**.
   - **Sinh vật bay lớn & Khí tài không trung (Thanh Long, Rồng Lửa, Máy bay, Phi thuyền):** **`128×128 px` đến `160×160 px`**, có bóng đổ mặt đất tách độ cao.
   - **Công trình & Cây đại thụ (`bld`, `prp`):** cây `64×80`–`96×112 px`, nhà dân/xưởng `96×96`–`160×160 px`, thành trì `192×192+ px`.
3. **Đường viền tối màu theo chất liệu (Colored Dark Outline / Sel-out):**
   - Áp dụng **viền tối 1px cùng họ màu (không dùng `#000000` đen gắt)** cho toàn bộ **Nhân vật, Sinh vật, Công trình, Cây cối, Đạo cụ, Khí tài** để hình khối bật sắc nét khỏi nền đất như *Evil Hunter Tycoon* mà vẫn dịu mắt, hòa quyện ánh sáng ngày/đêm.
   - **Mặt đất & Nước (`til`)** giữ biên mềm không viền cứng để địa hình trải mượt làm nền nổi bật thực thể.
   - Ánh sáng chuẩn **Tây Bắc – Trên (Top-NW)**, bóng đổ **Đông Nam (SE)** hình thoi 2:1 tách riêng.
4. **Kiến trúc Animation: Hybrid Pure Human Skeletal 2D 60fps + Pre-baked Spritesheet `1×`:**
   - **Live Skeletal 2D 60fps (`rig/vlw_rig.js` + `rig/chr001_rig.json` + `rig/parts_atlas.png`):** động cơ xương 2D 10 xương gọn nhẹ (0 dependency) với 48 bộ phận thuần nhân vật người cho chuyển động tự nhiên hợp thế giới sống (thở êm + chớp mắt `eye.sy`, đi bộ nhẹ nhàng, thao tác lao động tay không, vui mừng) và phối tự do Giới tính × Tông da × 8 Kiểu tóc xẻ lọn × 6 Màu tóc × 4 Màu mắt × Base trần / 4 màu Áo vải cư dân.
   - **Pre-baked Spritesheet `1×` (`512×1024`, 128 khung `64×64`):** tự động xuất song song từ cùng cây xương & bộ phận kèm 10 lớp Paper-Doll, `.aseprite` và Godot 4 `.tres` để phục vụ LOD/đám đông hàng nghìn thực thể hoặc engine chỉ dùng spritesheet.
5. **Quy tắc Số hướng Hybrid & Lật gương tiết kiệm công vẽ:**
   - **Nhân vật đi bộ & Quái nhỏ (`chr`, thú bộ):** **4 hướng chéo Isometric (`sw, se, nw, ne`)** khớp trực tiếp 4 trục lưới thoi 2:1. Chỉ cần thiết kế **2 góc gốc (`sw` mặt trước-trái và `nw` mặt sau-trái)** rồi lật gương sang `se` và `ne` (tái cân sáng NW tự động với asset vẽ code).
   - **Khí tài cơ giới, Phương tiện bay & Sinh vật khổng lồ (`xe tăng`, `máy bay`, `phi thuyền`, `tàu`, `rồng lớn`):** **8 hướng đầy đủ (`s, sw, w, nw, n, ne, e, se`)** để quay vòng 360° không bị giật góc 90°. Chỉ cần thiết kế **5 góc gốc (`s, sw, w, nw, n`)** rồi lật gương sang `se, e, ne`.

## 2. Lộ trình chuyển đổi từ kho `v1` sang `v2`

- **Không xóa ngay 7 bộ `v1` hiện có** (`chr001_v1`, `chr002_v1`, `crt003_v1`, `crt004_v1`, `til001–003_v1`) trong giai đoạn chuyển tiếp để dễ đối chiếu.
- **Bước 1 (Vertical Slice `v2` kiểm chứng ngay):** dựng song song 2 bộ `v2` cốt lõi:
  - `til001_iso_plains_v2` (Địa hình Isometric 2:1 `64×32`, 4 mùa, nước động 4 khung, đường phủ α 16 hướng trục 2:1, bậc đất 2.5D).
  - `chr001_iso_villager_v2` (Cư dân chi tiết `~22×36` trong `48×48`, Colored Dark Outline, 4 hướng chéo × 4 động tác, **14 lớp Paper-Doll phối 64 tổ hợp Tóc × Nghề × Vũ khí**).
  - Tích hợp lên **Web Demo** (`http://127.0.0.1:8794/`) kèm **Bộ phối đồ Paper-Doll realtime** và **Sân khấu Isometric 2:1 sống động** để chủ dự án duyệt thẩm mỹ trước khi chuyển đổi toàn kho và sản xuất tiếp công trình/cây/rồng/khí tài `v2`.
- **Bước 2 (sau khi duyệt Vertical Slice `v2`):** sản xuất tiếp cây/công trình/nước/rừng/rồng/khí tài theo chuẩn `v2` (với asset `≥ 64px` phức tạp cần ảnh Gemini, tuân thủ tuyệt đối quy trình hỏi xác nhận + cấp prompt để chủ dự án tự sinh).
