# VuLivingWorld · Chỉ dẫn bắt buộc cho mọi AI làm việc trong `asset-workspace/`

Áp dụng cho mọi AI, model và công cụ (`Antigravity`, `Codex`, `Claude Code`, `Copilot`, `Grok`...) khi tạo, sửa hoặc kiểm duyệt tài nguyên đồ họa. Đọc [AGENTS.md](../AGENTS.md) ở gốc dự án trước; mọi thao tác phải có mã nhiệm vụ (`python3 tools/task.py`).

## 1. Cấu trúc gọn không nhân bản

- **`../skills/`** là **kho nguồn duy nhất** của cả 25 skill dùng chung (gồm 13 skill đồ họa); toàn dự án chỉ có một thư mục **`.agents/skills/`** duy nhất ở gốc. Tra cứu nhanh qua [SKILLS.md](../SKILLS.md) hoặc `python3 tools/skills.py`. Không tạo thư mục `.agents/` riêng trong `asset-workspace/`.
- **`asset-workspace/assets/`** là kho tài nguyên **chờ chủ dự án duyệt**. Game **KHÔNG** đọc trực tiếp từ đây; chỉ chuyển bản đã duyệt sang `../assets/` khi chủ dự án xác nhận.
- **`asset-workspace/work/`** là thư mục làm việc tạm (Git bỏ qua). **Tuyệt đối không tự sao chép cả thư mục `assets/`** gây dư thừa ×2/×3.

## 2. Quy trình tạo / sửa asset bằng `prepare.py` (Zero-Copy)

Luôn chạy Python bằng môi trường riêng của kho và đặt `PYTHONPYCACHEPREFIX` để không phát sinh tệp `.pyc` rác:

```bash
export VLW_PY="$PWD/asset-workspace/.venv/bin/python"
export PYTHONPYCACHEPREFIX="$PWD/asset-workspace/.venv/.cache"
```

1. **Tạo asset mới (0 byte copy thừa):**
   ```bash
   python3 asset-workspace/prepare.py <ten-phien>
   ```
   Lệnh tạo `asset-workspace/work/<ten-phien>/assets/` với các liên kết chỉ đọc tới những asset sẵn có (đủ để `tester.html` và `showcase_board` so tỷ lệ `1:1`) mà không nhân bản tệp. Tạo thư mục asset mới ngay trong `work/<ten-phien>/assets/<nhom>/<ten>/`.
2. **Sửa hoặc dựng lại một asset đã có:**
   ```bash
   python3 asset-workspace/prepare.py <ten-phien> --copy creatures/crt003_eastern_dragon_v1
   ```
   Chỉ sao chép đúng asset cần sửa; mọi asset còn lại vẫn dùng liên kết chỉ đọc.
3. **Đưa thành phẩm về kho chờ duyệt và dọn `work/` ngay khi đạt QA:**
   - Di chuyển duy nhất thư mục asset mới/đã sửa sang `asset-workspace/assets/<nhom>/<ten>/`, cập nhật `asset-workspace/assets/asset-manifest.json` và bảng trong [README.md](README.md).
   - Chạy ngay lệnh dọn để không bao giờ để tồn bản sao thừa:
     ```bash
     python3 asset-workspace/prepare.py --clean <ten-phien>
     ```

## 3. Quy tắc đặt tên có mã + tên rõ nghĩa & tài liệu `USAGE.md` bắt buộc

Đọc đầy đủ tại [docs/06_ASSET_NAMING_AND_DOCS_SPEC.md](docs/06_ASSET_NAMING_AND_DOCS_SPEC.md). Mọi asset (cả cũ lẫn mới) bắt buộc tuân thủ:

- **Cấp mã định danh duy nhất (`code`)** dạng `^(chr|crt|bld|prp|itm|vfx|til|ui)\d{3}$` theo `asset-workspace/assets/asset-manifest.json` (lấy mã lớn nhất trong nhóm + 1, không tái dùng mã cũ). Biến thể khác hình dáng/giải phẫu cấp **mã mới**; biến thể chỉ đổi màu đặt trong `variants/` với hậu tố `_var_<variant_slug>_sheet.png`.
- **Tên thư mục bắt buộc ghép Mã + Tên rõ nghĩa + Phiên bản:** `<code_id>_<slug>_v<N>/` (chỉ `a-z`, `0-9`, `_`, không dấu; ví dụ `characters/chr001_human_male_v1/`, `creatures/crt003_eastern_dragon_v1/`, `buildings/bld001_wooden_granary_v1/`). **Cấm đặt tên cụt chỉ có mã hoặc vô nghĩa** (`crt004_v1`, `chr003_test_v1`, `bld001_new_v1`): `<slug>` phải dài tối thiểu 4 ký tự, nêu rõ chủ thể + đặc trưng phân biệt để mọi AI lọc nhanh ngay từ tên thư mục mà không cần mở manifest.
- **Tiền tố tệp bên trong:** dùng `<prefix> = <code_id>_<slug>` cho mọi tệp xuất chính (`<prefix>_sheet.png`, `<prefix>_sheet.json`, `<prefix>_with_shadow_sheet.png`, `<prefix>.aseprite`, `<prefix>.tres`, `variants/<prefix>_var_<variant>_sheet.png`, `source/build_<prefix>.py`) để vừa không trùng tên khi nạp vào game vừa nhận diện nhanh qua tên tệp.
- **Bắt buộc kèm `USAGE.md` + `art_brief.md`:** mọi asset phải có `USAGE.md` phân biệt rõ tệp nào dùng cho **Runtime** (`*_sheet.png` + `*_sheet.json`, `variants/`), tệp nào là **Authoring** (`.aseprite`, `source/`), tệp nào **KHÔNG nạp vào game** (`previews/`, `gifs/`, `tester.html`), kèm bảng `rowBase`, công thức cắt frame, điểm neo chân và danh sách biến thể; đăng ký đủ `code`, `slug`, `version`, `folder`, `prefix` và `files.usage_doc` trong `asset-manifest.json`.

## 4. Chọn phương pháp & luật bắt buộc khi sinh ảnh theo quy chuẩn mỹ thuật

Đọc [quy chuẩn mỹ thuật](docs/README.md), [lộ trình sản xuất asset 8 nhóm](docs/07_ASSET_PRODUCTION_ROADMAP.md) và [quyết định đồ họa HD-2D Nhẹ 0004](../project/decisions/0004-do-hoa-hd2d-nhe-va-tai-nguyen-pixel-toan-dien.md) trước khi vẽ. Khóa chặt 6 luật: **100% tài nguyên đều là pixel art (từ thế giới đến khung bảng điều khiển 9-slice, icon và font chữ tiếng Việt)**, **không viền đen (`#000000`)**, **tỷ lệ `1px = 30cm`**, **ánh sáng Tây Bắc (NW)**, **bóng đổ Đông Nam (SE) `rgba(18, 16, 10, 0.29)` tách layer**, **alpha nhị phân 100% + lề an toàn** (công trình/cây bổ sung `_emissive_mask`, `_snow_mask`, `_team_mask` khi cần hiệu ứng ngày/đêm, mùa tuyết và xây dựng mọc dần).

| Loại tài nguyên | Phương pháp bắt buộc | Skill / công cụ |
|---|---|---|
| Nhân vật, vật phẩm, đạo cụ nhỏ `≤ 16×16 px` | Vẽ lưới pixel tay + keyframe tay (không dùng ảnh AI/warp) | `junyu-pixel-art`, `pixelforge` |
| Sinh vật, quái, thú cưỡi, công trình `≥ 24×24 px` | **Hỏi xác nhận lựa chọn → cấp prompt cho chủ dự án tự sinh trên Gemini** (nền `#FF00FF`) → nhận ảnh về khôi phục lưới `1×` → khóa bảng màu → rig 12 frames | `docs/03` (prompt) + `junyu-pixel-art`, `sprite-forge`, `pixelforge` |
| Hiệu ứng pixel VFX (lửa, nước, mưa, sét, phép...) | Trích từ 253 hiệu ứng CC0, khóa bảng màu dự án (`--palette`) và tỷ lệ nguyên (`--scale`) | `spritecast` (`skills/spritecast/scripts/fxpack.py`) |
| Khung 3D góc chuẩn cho công trình / đạo cụ lớn | Render miễn phí bằng `isoprop.py render` (`"camera": "topdown"`, `"light": "left"`) → **hỏi xác nhận lựa chọn → gửi `input.png` + prompt để chủ dự án tự sinh trên Gemini** | `spritecast` (`isoprop.py` / `manualdraw.py`) |

**LUẬT BẮT BUỘC — KHÔNG TỰ SINH ẢNH (chủ dự án tự sinh bằng Gemini):**
- **Cấm mọi AI tự gọi công cụ sinh ảnh** (`image-generator` / Nano Banana, `imagegen`, `generate2dmedia/route_media.py`, `codex-cli`, `antigravity-cli`, `grok`, API sinh ảnh trả phí hay miễn phí...) khi làm các asset cần sinh ảnh.
- **Quy trình 3 bước bắt buộc cho mọi asset cần sinh ảnh:**
  1. **Hỏi xác nhận (confirm) các lựa chọn cần thiết** trước khi viết prompt hay bắt tay làm: tên/chủ thể & mã dự kiến, kích thước mục tiêu theo chuẩn `1px = 30cm`, phong cách/bảng màu & biến thể, đặc điểm hình dáng/bộ phận cần có hoặc tránh, bố cục ảnh cần sinh (5 góc gộp 1 ảnh hay góc đơn), bộ hành động dự kiến, và ảnh tham chiếu đi kèm (nếu cần).
  2. **Cung cấp prompt tiếng Anh chuẩn** bám [docs/03_AI_IMAGE_PROMPT_TEMPLATES.md](docs/03_AI_IMAGE_PROMPT_TEMPLATES.md) (khóa nền phẳng `#FF00FF`, không viền đen `#000000`, ánh sáng NW, không bóng sàn, đúng cỡ pixel mục tiêu) cùng đường dẫn ảnh tham chiếu `1024×1024` (nếu cần) để **chủ dự án tự tạo ảnh bằng Gemini** và gửi lại.
  3. **Chỉ sau khi chủ dự án cung cấp ảnh kết quả từ Gemini**, AI mới thực hiện hậu kỳ trong `asset-workspace/work/<ten>/` (tách nền `#FF00FF`, khôi phục lưới `1×`, khóa bảng màu, dựng rig/animation, xuất engine và chạy QA 3 tầng). Nếu ảnh đầu vào chưa khớp góc/lưới, báo rõ điểm lệch và gửi prompt chỉnh lại để chủ dự án sinh lại trên Gemini (không tự sinh thay).

## 5. Checklist QA 3 tầng bắt buộc trước khi kết thúc

1. **Tầng 1 (PixelForge):** `audit_image` đạt `status == "pass"`, `semi_transparent_pixels == 0`, `orphan_pixels == 0`, `near_duplicate_pairs == []`, `touches_edges == []`, và 100% clip `audit_animation` có `clean == True`.
2. **Tầng 2 (`asset_report.py`):** chạy `skills/create-game-assets/scripts/asset_report.py` kiểm tra kích thước, alpha và số màu trên các spritesheet (nhớ cộng `+1` màu trong suốt).
3. **Tầng 3 (Soi mắt & trình duyệt):** mở xem trực tiếp `parts_preview_4x.png`, `movement_review_board.png`, `showcase_board_8dir.png`; kiểm tra `tester.html` trên Chrome ở cả `1440×900` và `390×844` (0 lỗi console, không tràn ngang).
4. **Sạch đường dẫn, đủ `USAGE.md` & qua kiểm thử tự động:** mọi `layers_manifest.json` chỉ dùng tên tệp tương đối, có `USAGE.md` + mã `code` hợp lệ trong `asset-manifest.json`, không để lại `.pyc`, `__pycache__` hay `work/` thừa, và chạy `python3 -m unittest discover -s tests/unit -p 'test_*.py' -v` đạt 100%.
