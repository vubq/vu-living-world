# 02 — Quy Trình Sản Xuất Theo Kích Thước Sprite (`≤ 16px` vs `≥ 24px`)

Đây là bài học đắt giá nhất rút ra từ toàn bộ phiên làm việc: **chọn sai phương pháp theo kích thước sẽ lập tức tạo ra sản phẩm xấu, đụt hoặc nhiễu hạt.**

---

## 1. Ma trận quyết định nhanh theo kích thước

| Nhóm kích thước | Ví dụ trong dự án | Phương pháp BẮT BUỘC | Animation | KHÔNG ĐƯỢC LÀM |
|---|---|---|---|---|
| **Siêu nhỏ / Nhân vật (`≤ 16×16` px)** | `chr001_human_male_v1` (`4×6` trong `8×8`), `chr002_dragonkin_v1` (`16×16`), item, icon, thú nhỏ `≤ 12px` | **Phương pháp 1: Vẽ tay thuần bằng lưới pixel-text (`junyu-pixel-art`) + `pixelforge`** | **Keyframe tay 100%** (4 frames/action, từng pixel kiểm soát trực tiếp) | Không sinh bằng AI (mất chuẩn lưới 4×6); không dùng warp xoay/co giãn |
| **Trung & Lớn (`≥ 24×24` px)** | `crt003_eastern_dragon_v1` (`~30–40×36–41` trong `64×64`), quái lớn, boss, thú cưỡi, kiến trúc | **Phương pháp 2: Hỏi xác nhận lựa chọn → cấp prompt cho chủ dự án tự sinh trên Gemini (nền `#FF00FF`) → Khôi phục lưới `1×` thật → Khóa bảng màu → Dựng rig** | **Rig 12 frames không xé ảnh** (Ball-and-Socket overlap + NumPy 3×3 majority-vote) | Không tự gọi công cụ sinh ảnh; không vẽ bằng hình học code (spline/ellipse sẽ trông đụt/như xúc xích); **không thu nhỏ quái lớn `55px` xuống `22px`** (bị nhiễu màu & chân dị tật!) |
| **Vùng giao thoa (`18–24` px)** | Quái nhỏ có cánh/4 chân phức tạp | Ưu tiên **Phương pháp 2** (sinh concept riêng ở cỡ `24–32px` rồi khôi phục 1×); nếu đơn giản (slime, nấm, bàn ghế) dùng **Phương pháp 1** (8–10 màu sạch) | Nếu chân/cánh mỏng `< 3px`, ưu tiên **keyframe tay** hoặc biên độ warp nhỏ | Không dùng 15 màu dày đặc trên sprite `20px` (bị nhiễu muối tiêu) |

---

## 2. Phương pháp 1 — Quy trình cho Sprite nhỏ `≤ 16×16` px

Áp dụng cho: `chr001_human_male_v1`, `chr002_dragonkin_v1`, NPC nhân loại, vũ khí/vật phẩm cầm tay, lửa trại, đạo cụ nhỏ.

### Các bước thực hiện:
1. **Khóa giải phẫu & bảng màu `≤ 16` màu** (tránh near-duplicate color có khoảng cách RGB gần nhau gây cảnh báo PixelForge).
2. **Viết script Python builder** (mẫu: `assets/characters/chr001_human_male_v1/source/build_chr001_human_male.py` hoặc `assets/characters/chr002_dragonkin_v1/source/build_chr002_dragonkin.py`):
   - Tổ chức theo **Paper-Doll Layers** rõ ràng (ví dụ: `shadow → wings_back → tail → legs → torso → arms → head → hair → horns → wings_front → fx_flame`).
   - Vẽ đủ **8 hướng chuẩn** (`down, down_left, left, up_left, up, up_right, right, down_right`) và **4 frames keyframe tay** cho mỗi hành động (`idle`, `walk`, `action`/`fly`/`flame_cast`).
   - Lưu kèm các góc chuẩn thành **sprite-text `.txt`** chuẩn `junyu-pixel-art` (bảng màu ở trên, `---`, lưới ký tự 1 ký tự = 1 pixel bên dưới).
3. **Render kiểm tra lưới `junyu-pixel-art`:**
   ```powershell
   python skills/junyu-pixel-art/tools/grid.py render <file.txt> <out_dir>
   ```
   *(Lưu ý: tham số thứ 2 của `grid.py render` là **thư mục đầu ra**, KHÔNG phải tên file PNG!)*
4. **Soi trực quan bảng `showcase_board.png`** phóng to `4×–8×` trên nền Savanna/Cỏ dịu để đảm bảo không nhầm hình dáng (ví dụ: Long Tộc không giống bướm/côn trùng).
5. **Chạy đủ bộ QA** (`pixelforge` audit + `create-game-assets/scripts/asset_report.py`).

---

## 3. Phương pháp 2 — Quy trình cho Sinh vật / Vật thể `≥ 24×24` px

Áp dụng cho: `crt001_elder_red_dragon_v1`, `crt002_young_red_dragon_v1`, boss, rồng mới, thú cưỡi, quái vật lớn, công trình.

### Bước 1 — Chuẩn bị ảnh tham chiếu phong cách `1024×1024`
- **TUYỆT ĐỐI KHÔNG** gửi ảnh `1×` nhỏ (`55×52` px) trực tiếp cho AI sinh ảnh (AI sẽ làm mờ và đoán sai cỡ hạt pixel).
- Luôn phóng to `Nearest-Neighbor` lên `1024×1024` trên nền hồng nguyên chất `#FF00FF`. File mẫu sẵn có:
  - `assets/creatures/crt002_young_red_dragon_v1/source/crt002_young_red_dragon_ref_elder_dragon.png`

### Bước 2 — Sinh 5 góc chuẩn (Canonical Angles)
Chỉ cần **5 góc độc lập** để ghép đủ **8 hướng** (3 hướng bên phải lật ngang đối xứng):
`down (S)` · `down_left (SW)` · `left (W)` · `up_left (NW)` · `up (N)` → lật ngang thành `up_right (NE)`, `right (E)`, `down_right (SE)`.

- **Luật bắt buộc về kênh sinh ảnh (chủ dự án tự sinh bằng Gemini):**
  - **CẤM AI tự gọi công cụ sinh ảnh** (`image-generator` / Nano Banana, `imagegen`, `generate2dmedia/route_media.py`, hay bất kỳ API/CLI sinh ảnh nào).
  - **Quy trình bắt buộc:** (1) AI **hỏi xác nhận (confirm)** toàn bộ lựa chọn cần thiết với chủ dự án (kích thước theo `1px=30cm`, hình dáng/bộ phận chính, bảng màu & biến thể, bố cục gộp 5 góc trong 1 ảnh hay góc đơn, bộ hành động dự kiến, ảnh ref nếu cần); (2) sau khi chủ dự án chốt, AI gửi **prompt tiếng Anh chuẩn** (theo `docs/03_AI_IMAGE_PROMPT_TEMPLATES.md`) + ảnh ref `1024×1024` (nếu cần) để **chủ dự án tự tạo ảnh bằng Gemini** và gửi lại cho AI xử lý hậu kỳ!

### Bước 3 — Tách góc & Khôi phục lưới pixel `1×` thật (QUAN TRỌNG!)
Khi nhận ảnh concept (`.jpg` hoặc `.png`, ví dụ `1024×768` hoặc `1024×1024`):

1. **Tách các đối tượng bằng Connected Components** (lọc ngưỡng diện tích `area > 1000 px` để tự động loại bỏ dấu sao watermark của Gemini ở góc dưới-phải!).
2. **Kiểm tra xem ảnh có nằm trên lưới nguyên chính xác không (Exact Integer Block Check):**
   - Kiểm tra tọa độ bbox `(x0, y0, x1, y1)` của từng nhân vật — nếu kích thước chia hết chẵn cho một số nguyên `P` (ví dụ ảnh Rồng Non `1024×768` chia chẵn tuyệt đối cho **`P = 8`** → `128×96` ô!), hãy **lấy trung vị (median) vùng lõi `4×4` giữa mỗi ô `8×8`**! Cách này cho kết quả **chuẩn 100.00%, sai số 0, không bị trôi lưới và không bị nhiễu nén JPEG**.
3. **Nếu ảnh có ô pixel không đều nhẹ (elastic blocks):**
   - Dùng `junyu-pixel-art/tools/elastic2px.py` (nhanh ~2 giây/ảnh, sai số chuẩn `3.1–3.9`, tốt hơn nhiều so với `spriteforge snap` vốn dễ oversample 2× và chạy chậm):
     ```powershell
     python -I skills/junyu-pixel-art/tools/elastic2px.py <input.jpg> <out_prefix> --pixel 16 --max-colors 16 --merge 14
     ```
   - Thử `--pixel` phù hợp theo tỷ lệ `kích_thước_ảnh / kích_thước_sprite_mục_tiêu` (ví dụ `1024px / ~55px ≈ 16`; `300px / ~34px ≈ 8–9`).

### Bước 4 — Khóa bảng màu & Dọn pixel tay
- Ánh xạ mọi pixel mờ đục về đúng **bảng màu khóa của loài** (ví dụ 15 màu chuẩn từ `dragon_master_55x52.txt`) bằng khoảng cách màu **Redmean perceptual RGB**.
- **Quy tắc tách màu mắt sáng (`z = #f7e36e`):**
  - Tách riêng `z` khỏi tập màu ánh xạ mặc định để màng cánh/bụng màu vàng đất (`#e0b976`) **không bao giờ bị biến nhầm thành vàng mắt neon**!
  - Chỉ gắn `z` cho các pixel thực sự là vàng tươi bão hòa (`r >= 220 and g >= 190 and b <= 115 and (g - b) >= 95`) trên các góc nhìn thấy mặt (`down`, `down_left`, `left`).
- **Tẩy viền hồng `#FF00FF` (Magenta Fringe):** loại bỏ mọi pixel có `(r > 150 and b > 150 and g < min(r, b) - 45)` hoặc `(b > r + 25 and b > g + 35)`.
- **Xóa pixel mồ côi 1px** và **soi ảnh 4×** (`young_gemini_8dir_recovered.png`) để sửa tay các lỗi nhỏ (ví dụ cân đối 2 mắt dọc 2px ở `down`, bịt lỗ hở 1px trên cổ nếu có).
- Lưu 5 file master chuẩn vào `assets/creatures/<name>/source/<name>_master_<view>.txt`.

### Bước 5 — Kiểm tra phân vùng 9 bộ phận (`parts_preview`) TRƯỚC KHI ANIMATE
- **Bắt buộc** vẽ bản đồ màu 9 bộ phận (`wing_far`, `wing_near`, `tail`, `head`, `body`, `leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) kèm chấm trắng đánh dấu khớp vai (`PIVOTS`) và đọc kiểm tra bằng mắt.
- Xác định đúng chiều quay `far_wing_sign`:
  - `-1.0` nếu cánh trái vươn sang trái (`-X`) và cánh phải vươn sang phải (`+X`) (góc `down`, `up`, `up_left`).
  - `+1.0` nếu **cả hai cánh cùng xuôi ra sau về bên phải (`+X`)** (góc `down_left`, `left` của Rồng Non).

### Bước 6 — Dựng Animation 12 Frames, Xuất Engine, Soi Diagnostic 2× & Chạy QA
- Chạy script builder 12 frames (480 frames total) — xem chi tiết kỹ thuật tại `docs/04_ANIMATION_RIG_AND_ENGINE_SPECS.md`.
- **Bắt buộc** render ảnh diagnostic 2× cho cả 4 hành động động (`walk`, `fly`, `roar_flare`, `fire_breath`) và soi mắt trực tiếp từng frame trước khi chốt!
- Cập nhật `tester.html`, `art_brief.md` và `assets/asset-manifest.json`.
