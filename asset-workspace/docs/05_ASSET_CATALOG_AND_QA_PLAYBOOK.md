# 05 — Danh Mục Asset, Hệ Thống Skills, Quy Trình QA & Nhật Ký Lỗi Cần Tránh

---

## 1. Danh mục toàn bộ Asset đã hoàn thiện (`assets/asset-manifest.json`)

| Mã | ID | Thư mục | Native 1× | Cell | Hướng × Actions × Frames | Tổng Frames | Số màu | Layers | Biến thể (Variants) | Tester tương tác |
|---|---|---|---|---|---|---|---|---|---|---|
| `chr001` | `char_male_micro` | `assets/characters/chr001_human_male_v1/` | `4×6` | `8×8` | `8 × 3 × 4` (`idle, walk, action`) | **96** (`32×192`) | 11 | 6 | 4 (`default_green`, `blue_shirt`, `cyan_dark`, `silver_hair`) + `chr001_human_male_campfire_9x8_sheet.png` | `assets/characters/chr001_human_male_v1/tester.html` |
| `chr002` | `char_dragonkin_micro` | `assets/characters/chr002_dragonkin_v1/` | `4×6` core | `16×16` | `8 × 4 × 4` (`idle, walk, fly, flame_cast`) | **128** (`64×512`) | 16 | 11 | 4 huyết thống (`crimson_flame`, `emerald_forest`, `glacier_frost`, `obsidian_gold`) | `assets/characters/chr002_dragonkin_v1/tester.html` *(bấm `T` hóa Rồng 8 hướng trực tiếp!)* |
| `crt001` | `creature_red_dragon_micro` | `assets/creatures/crt001_elder_red_dragon_v1/` | `55–58 × 49–55` | `72×72` | `8 × 5 × 12` (`idle, walk, fly, roar_flare, fire_breath`) | **480** (`864×2880`) | 18 | 9 | 3 loài (`elder_red`, `forest_emerald`, `glacier_frost`) | `assets/creatures/crt001_elder_red_dragon_v1/tester.html` *(bấm `Tab` đổi Rồng Lớn / Người!)* |
| `crt002` | `creature_young_dragon_micro` | `assets/creatures/crt002_young_red_dragon_v1/` | `34–38 × 32–35` | `52×52` | `8 × 5 × 12` (`idle, walk, fly, roar_flare, fire_breath`) | **480** (`624×2080`) | 18 | 9 | 3 loài (`young_red`, `young_forest_emerald`, `young_glacier_frost`) | `assets/creatures/crt002_young_red_dragon_v1/tester.html` *(bấm `Tab` đổi Rồng Non / Rồng Lớn / Người!)* |
| `crt003` | `creature_eastern_dragon_micro` | `assets/creatures/crt003_eastern_dragon_v1/` | `30–40 × 36–41` | `64×64` | `8 × 5 × 12` (`idle, walk, fly, roar_flare, fire_breath`) | **480** (`768×2560`) | 18 | 7 | 3 loài (`azure_jade`, `imperial_gold`, `crimson_cloud`) | `assets/creatures/crt003_eastern_dragon_v1/tester.html` *(bấm `Tab` đổi Thanh Long / Người!)* |

---

## 2. Danh sách AI Skills đồ họa tại `skills/` (liên kết tại `.agents/skills/` ở gốc dự án)

Tất cả đã chuẩn hóa tên `name:` trong frontmatter `SKILL.md` để không bị trùng tên (lúc mới tải có 3 repo cùng đặt `name: pixel-art`, đã tách thành `pixelforge`, `junyu-pixel-art`, `summer-pixel-art`):

| Skill (`name:`) | Vai trò chính trong dự án VuLivingWorld |
|---|---|
| `pixelforge` | Engine dựng `SpriteDocument` đa layer + exporters (`.aseprite`, Godot 4 `.tres`, JSON, per-layer, RPG Maker, GIF) + QA tự động (`audit_image`, `audit_animation`) |
| `junyu-pixel-art` | Chiến lược chia cỡ canvas (`≤32px` viết sprite-text, `>32px` Concept Route) + `tools/elastic2px.py` khôi phục lưới 1× + `tools/grid.py` render preview |
| `sprite-forge` | Quy trình tách 9 bộ phận ngữ nghĩa (`parts_preview`) và kiểm tra lỗi animation (chống trượt chân, giữ đồng nhất góc nhìn) |
| `create-game-assets` | Style anchor, `assets/asset-manifest.json`, kiểm duyệt sản xuất bằng `scripts/asset_report.py` |
| `summer-pixel-art` | Kỷ luật prompt sinh ảnh pixel art (khóa hex, không AA/blur, Nearest-Neighbor) |
| `pixel-art-sprites` | Thiết kế bảng màu giới hạn và mẫu hoạt ảnh pixel 8 hướng |
| `pixelcore` | Luật thị giác pixel & engine WebGL2 (dùng khi cần dựng scene/ánh sáng 2D) |
| `generate2dsprite` / `generate2dmap` / `generate2dmedia` / `video2dsprite` / `codeart2d` | Bộ Forge skills bổ trợ map/tileset, media routing (API key / CLI) và dự phòng code-drawn |

> **Trạng thái Aseprite MCP:** Chưa cài (bỏ qua có chủ đích) vì máy chưa cài `Aseprite.exe`. Không tuyên bố đã cài Aseprite MCP trừ khi người dùng cài Aseprite và cung cấp đường dẫn.

---

## 3. Quy Trình Kiểm Duyệt QA Bắt Buộc (KHÔNG ĐƯỢC BỎ QUA BƯỚC NÀO!)

Một asset mới chỉ được xem là **HOÀN THÀNH** khi vượt qua đủ cả **3 tầng kiểm duyệt**:

### Tầng 1 — PixelForge Automated Audit (chạy cuối mỗi script `build_*.py`)
```python
qa_sheet = audit_image(Image.open(sheet_path), grid_size=1, max_colors=20)
for act, _ in actions:
    for d in DIRS8:
        res = audit_animation([frames_clean[(act, d, i)] for i in range(NF)])
        assert res.get("clean", False), f"Failed: {act}_{d}: {res}"
```
- **Điều kiện đạt:**
  - `qa_sheet["status"] == "pass"`
  - `semi_transparent_pixels == 0`
  - `orphan_pixels == 0`
  - `near_duplicate_pairs == []`
  - `touches_edges == []`
  - **100% clip** có `res["clean"] == True` *(Lưu ý: `audit_animation` dùng key `"clean"`, KHÔNG phải `"status"`!)*

### Tầng 2 — `create-game-assets/scripts/asset_report.py` (trên toàn bộ PNG xuất ra)
```powershell
python skills/create-game-assets/scripts/asset_report.py \
  --expect-size 624x2080 --require-alpha --max-colors 19 \
  asset-workspace/assets/creatures/crt002_young_red_dragon_v1/crt002_young_crt001_elder_red_dragon_sheet.png
```
- **Lưu ý quan trọng (`+1` màu trong suốt):** `asset_report.py` tính cả pixel trong suốt `(0, 0, 0, 0)` là 1 màu! Do đó:
  - Sprite 11 màu opaque (`chr001_human_male_v1`) → truyền `--max-colors 12` (bản có shadow: `13`).
  - Sprite 16 màu opaque (`chr002_dragonkin_v1`) → truyền `--max-colors 17` (bản có shadow: `18`).
  - Sprite 18 màu opaque (`crt001_elder_red_dragon_v1`, `crt002_young_red_dragon_v1`) → truyền `--max-colors 19` (bản có shadow: `20`).

### Tầng 3 — Soi mắt trực tiếp (Visual Inspection) ở `2×–6×` (BẮT BUỘC!)
> **Quy tắc vàng:** QA tự động `PASS` **KHÔNG** bảo đảm ảnh đẹp hay không lỗi hình! Luôn mở đọc bằng công cụ xem ảnh (`read_file`) 3 loại bảng trước khi báo xong cho user:
1. **`parts_preview_*.png` (4×):** kiểm tra ranh giới 9 bộ phận + vị trí chấm trắng pivot khớp vai (chắc chắn không bị cắt nhầm đầu sừng vào cánh, chóp đuôi vào cánh, hay sót 2px chóp cánh vào thân!).
2. **`diag_<action>_2x.png` / `movement_review_board.png`:** soi từng frame `walk`, `fly`, `roar_flare`, `fire_breath` trên đủ 5 góc gốc để phát hiện khe hở vai/nách, gãy gân cánh, lệch chân, hay lửa che nhầm cánh.
3. **`showcase_board_8dir.png`:** kiểm tra đủ 8 hướng xoay + diorama so tỷ lệ `1:1` bên cạnh `chr001_human_male_v1` (`4×6`), `chr002_dragonkin_v1` (`16×16`) và `crt001_elder_red_dragon_v1` (`55×52`).

---

## 4. Nhật Ký Lỗi Đã Gặp & Cách Xử Lý (Để AI Tiếp Quản Không Lặp Lại!)

| # | Lỗi đã gặp | Nguyên nhân | Cách khắc phục chuẩn đã áp dụng |
|---|---|---|---|
| 1 | **Trùng tên skill trong Antigravity** | 3 repo upstream cùng khai báo `name: pixel-art` khiến IDE bỏ qua 2 skill | Đổi frontmatter `name:` riêng biệt thành `pixelforge`, `junyu-pixel-art`, `summer-pixel-art` |
| 2 | **Rồng vẽ bằng code spline trông "đụt đụt, quá xấu"** | Dùng toán học vẽ thân ống/ellipse cho sinh vật lớn `55×52` | Bỏ vẽ procedural cho `≥ 24px`; dùng AI concept nền `#FF00FF` + khôi phục lưới `1×` |
| 3 | **`spriteforge snap` chạy 21 phút & oversample 2×** | Tự dò nửa chu kỳ lưới (`cell=8` thay vì `16`) | Dùng `junyu-pixel-art/tools/elastic2px.py --pixel P` (~2s/ảnh) hoặc lấy trung vị lõi khi ảnh nằm đúng lưới nguyên `P×P` |
| 4 | **Long Tộc Rev 1 trông giống bọ / bướm có râu** | Mắt cam chìm vào da, sừng chữ V quá cao như râu bọ, cánh gập phình tròn | Đổi mắt nghỉ sang màu tối `k` (chỉ sáng vàng khi bay/phun lửa), sừng uốn thái dương chỉ cao `+1px` trên tóc, áo đỏ tách rõ khỏi cằm, cánh thu gọn |
| 5 | **Lật dọc âm `sy = -0.78` trong `fly` làm ngược móng cánh vào mặt/chân** | Phép phản chiếu dọc làm lật ngược hoàn toàn giải phẫu cánh dơi | Dùng cánh cong parabol với `sy ≥ 0.74` + xoay khớp vai (`-10°..+20°`) + `arch_dy * t²` |
| 6 | **Xé ảnh ở khớp vai/hông & rách gân cánh 1px** | Phân vùng không chồng mí + nearest-neighbor 1 điểm + nén cánh mạnh + chỉ có 6 frames | Chồng mí Ball-and-Socket `2px` + lấy mẫu NumPy `3×3` majority-vote (`priority_ids`) + tăng lên **12 frames** + hàm vá khe hở 1px |
| 7 | **Rồng đi lùi (Moonwalk) trong `walk`** | Công thức `dx = -horiz_amp * cos(p)` ngược dấu với hướng rồng quay trái (`-X` là tiến) | Đổi thành **`dx = +horiz_amp * math.cos(p)`** |
| 8 | **Rồng Non thu nhỏ từ Rồng Lớn bị nhiễu hạt, cánh như tai dơi & chân dị tật** | Ép 15 màu từ `55×52` xuống `23×22` làm bệt màu, cánh dựng sát đầu, chân bị thắt 1px rồi warp méo | Sinh riêng 5 góc concept **Rồng Non** bằng Template A (Gemini Web) trên lưới nguyên `8×8` (`38×32`, cell `52×52`) → đẹp & sắc nét tuyệt đối |
| 9 | **`grid.py render` tạo nhầm thư mục tên `.png`** | Tham số thứ 2 của `junyu-pixel-art/tools/grid.py render` là **thư mục đích**, không phải đường dẫn file | Luôn truyền đường dẫn thư mục (`previews/junyu`) làm tham số thứ 2 |
| 10 | **`SpriteDocument` lỗi `'Layer' object has no attribute 'cels'`** | Trong `pixelforge`, cel nằm ở `doc.frames[frame_idx].cels[layer_name]` (dạng `PIL.Image`), không phải `doc.layers[i].cels` | Gán trực tiếp `doc.frames[gidx].cels[lname] = cel_im` |
| 11 | **PowerShell 5.1 lỗi cú pháp `&&` và thoát dấu ngoặc kép trong `python -c`** | Windows PowerShell 5.1 không hỗ trợ `&&` | Dùng `;` + kiểm tra `$LASTEXITCODE`; với script dài luôn ghi ra file `.py` thay vì nhét vào `python -c` |
| 12 | **Trình duyệt cache ảnh cũ khi xem `tester.html`** | Sau khi rebuild `*_sheet.png`, tab trình duyệt giữ cache ảnh cũ | Nhắc user nhấn **`Ctrl + F5`** (hard reload) mỗi lần cập nhật asset |
