# VuLivingWorld — Pixel Art Asset Handover & Knowledge Base

> **Mục đích:** Bộ tài liệu này tổng hợp toàn bộ quy chuẩn nghệ thuật, quy trình kỹ thuật theo kích thước sprite, bộ prompt sinh ảnh chuẩn, kiến trúc animation không xé ảnh, danh mục asset đã hoàn thiện và các bài học/lỗi cần tránh của dự án **VuLivingWorld**. Bất kỳ AI Agent hoặc nghệ sĩ/lập trình viên nào tiếp quản chỉ cần đọc theo thứ tự bên dưới là có thể tạo asset mới **đồng bộ 100%** ngay lập tức.

---

## 1. Tóm tắt nhanh trong 60 giây (Agent Quick-Start)

- **Phong cách gốc (Style Anchor) & HD-2D Nhẹ (ADR 0004):** Micro-pixel **KHÔNG VIỀN ĐEN (Borderless)** theo chuẩn **`1 pixel = 30 cm`**, ánh sáng Tây Bắc (NW), bóng đổ Đông Nam (SE) `rgba(18, 16, 10, 0.29)` tách layer. **100% tài nguyên hiển thị đều phải là pixel art** (kể cả khung bảng điều khiển 9-slice, nút bấm, icon, con trỏ và **font pixel tiếng Việt**), kết hợp hệ hiệu ứng HD-2D Nhẹ trên WebGL2 (ngày/đêm 4 phút, bóng động, Bloom đèn/lửa, xây dựng mọc dần `built 0..1`, phủ tuyết mùa Đông `uSnow`, mưa/sét khóa lưới pixel, nước sóng và X-Ray khi bị che khuất). Xem chi tiết tại [quyết định 0004](../../project/decisions/0004-do-hoa-hd2d-nhe-va-tai-nguyen-pixel-toan-dien.md).
- **Quy ước 8 hướng chuẩn toàn dự án** (theo chiều kim đồng hồ từ hướng Nam, dùng thống nhất cho mọi `*_sheet.png`, `.json`, `.aseprite`, `.tres` và `tester.html`):
  ```text
  0: down (S)   1: down_left (SW)   2: left (W)   3: up_left (NW)
  4: up (N)     5: up_right (NE)    6: right (E)  7: down_right (SE)
  ```
- **Quy tắc chọn phương pháp theo kích thước sprite (CỰC KỲ QUAN TRỌNG):**
  - **Cỡ nhỏ `≤ 16×16` px** (con người `4×6`, Long Tộc `16×16`, vật phẩm, đạo cụ nhỏ): **Vẽ tay trực tiếp bằng lưới pixel text + keyframe tay** (`junyu-pixel-art` + `pixelforge`). Tuyệt đối không dùng AI sinh ảnh hay warp ma trận.
  - **Sinh vật / quái vật / công trình phức tạp `≥ 24×24` px** (Rồng Phương Đông `~30–40×36–41` trong `64×64`, boss, thú cưỡi, công trình): **AI KHÔNG tự sinh ảnh** — bắt buộc **hỏi xác nhận các lựa chọn cần thiết trước → gửi prompt chuẩn nền hồng `#FF00FF` (+ ảnh ref nếu cần) để chủ dự án tự tạo bằng Gemini** → nhận ảnh về **khôi phục lưới pixel `1×` thật** (lấy mẫu lưới nguyên hoặc `elastic2px.py`) → **khóa vào bảng màu loài** → **dựng animation 12 frames bằng hệ rig Ball-and-Socket + lấy mẫu 3×3 sub-pixel majority-vote**.
  - **CẤM TUYỆT ĐỐI:** không vẽ sinh vật lớn `> 32px` bằng code hình học (spline/ellipse sẽ rất đụt và thô), và không thu nhỏ sinh vật lớn (`55px`) thành sinh vật non (`22px`) (sẽ bị nhiễu màu hạt & chân dị tật).

---

## 2. Môi trường & Công cụ tại Workspace

- **Chỉ dẫn thao tác cho mọi AI:** Đọc [asset-workspace/AGENTS.md](../AGENTS.md) và [asset-workspace/README.md](../README.md) trước khi tạo/sửa asset. Luôn dùng `prepare.py` ở chế độ zero-copy (`work/<ten>/`), không nhân bản toàn bộ `assets/`.
- **Môi trường hiện hành (Ubuntu Linux):** Python `3.12.3` trong `asset-workspace/.venv` (`Pillow 10.4.0`, `numpy 1.26.4`, `scipy 1.14.1`, `opencv-python-headless`, `resvg-py`, `playwright 1.66.0`, `spriteforge` CLI). Luôn đặt `PYTHONPYCACHEPREFIX="$PWD/asset-workspace/.venv/.cache"` để tránh sinh `.pyc` rác. *(Các ghi chú PowerShell trong tài liệu 02–05 thuộc máy Windows tạo gói gốc, trên Linux thay bằng lệnh bash tương đương.)*
- **Node.js & trình duyệt:** Node.js `v26.13.0`, Google Chrome sẵn có trên máy.
- **13 AI Skills đồ họa đặt tại kho nguồn duy nhất `skills/` ở gốc dự án** (toàn dự án chỉ dùng một thư mục `.agents/skills/` duy nhất ở gốc):
  `pixelforge`, `junyu-pixel-art`, `summer-pixel-art`, `sprite-forge`, `pixel-art-sprites`, `pixelcore`, `create-game-assets`, `generate2dsprite`, `generate2dmap`, `generate2dmedia`, `video2dsprite`, `codeart2d`, `spritecast` (bản rút gọn 253 PVFX CC0 + 3D guide miễn phí). Tra cứu đầy đủ tại [SKILLS.md](../../SKILLS.md) hoặc `python3 tools/skills.py`.
  *(Lưu ý: Nhóm Aseprite MCP chưa cài; file `.aseprite` vẫn xuất được bình thường bằng exporter nhị phân thuần Python của `pixelforge`.)*

---

## 3. Sơ đồ tài liệu (Đọc theo thứ tự)

| File | Nội dung chính | Khi nào cần đọc |
|---|---|---|
| [01_ART_DIRECTION_AND_STYLE_BIBLE.md](01_ART_DIRECTION_AND_STYLE_BIBLE.md) | Quy chuẩn thị giác, tỷ lệ `1px = 30cm`, ánh sáng NW, bóng đổ SE, quy ước 8 hướng & toàn bộ bảng mã màu HEX đã khóa | **Luôn đọc đầu tiên** trước khi thiết kế bất kỳ asset mới nào |
| [02_PRODUCTION_PIPELINES_BY_SIZE.md](02_PRODUCTION_PIPELINES_BY_SIZE.md) | Ma trận chọn quy trình (`≤16px` vs `≥24px`), lệnh CLI chính xác (`elastic2px.py`, lấy mẫu lưới nguyên `8×8`, `grid.py`), xử lý quota ảnh | Khi bắt đầu dựng 1 nhân vật / sinh vật / vật thể mới |
| [03_AI_IMAGE_PROMPT_TEMPLATES.md](03_AI_IMAGE_PROMPT_TEMPLATES.md) | Bộ prompt tiếng Anh đã kiểm chứng cho chủ dự án tự sinh trên Gemini (gộp 5 góc/ảnh & góc đơn), quy trình hỏi xác nhận lựa chọn trước khi cấp prompt, cách chuẩn bị ảnh ref `1024×1024` và hậu kỳ sạch nền `#FF00FF` | Khi làm bất kỳ asset nào cần sinh ảnh (sinh vật, boss, công trình, đạo cụ lớn) |
| [04_ANIMATION_RIG_AND_ENGINE_SPECS.md](04_ANIMATION_RIG_AND_ENGINE_SPECS.md) | Kiến trúc rig 12 frames không xé ảnh (Ball-and-Socket overlap, 3×3 majority-vote NumPy, cánh cong `sy ≥ 0.74`, công thức đi tiến `+cos(p)`), chuẩn xuất engine & `tester.html` | Khi lập trình animation hoặc tích hợp spritesheet vào Godot / Unity / HTML5 |
| [05_ASSET_CATALOG_AND_QA_PLAYBOOK.md](05_ASSET_CATALOG_AND_QA_PLAYBOOK.md) | Danh mục toàn bộ asset hiện có, cấu trúc file, quy trình kiểm duyệt QA bắt buộc (`audit_image`, `asset_report.py`, soi ảnh 2×–6×) & nhật ký toàn bộ lỗi từng gặp | Trước khi bàn giao asset mới hoặc để tránh lặp lại sai lầm cũ |
| [06_ASSET_NAMING_AND_DOCS_SPEC.md](06_ASSET_NAMING_AND_DOCS_SPEC.md) | Quy chuẩn cấp mã định danh (`chr001`, `crt005`, `bld001`...), đặt tên thư mục/tệp `<code_id>_<slug>_v<N>` và mẫu tài liệu `USAGE.md` bắt buộc kèm theo mỗi asset | **Bắt buộc đọc** trước khi tạo tên thư mục/tệp hoặc viết `USAGE.md` cho asset mới |
| [07_ASSET_PRODUCTION_ROADMAP.md](07_ASSET_PRODUCTION_ROADMAP.md) | Lộ trình sản xuất toàn diện cho đủ 8 nhóm asset (`til`, `prp`, `bld`, `chr`, `crt`, `itm`, `vfx`, `ui`), 5 đợt ưu tiên và 3 mốc nâng cấp `demo-web/` (không ấn định địa danh/tên riêng cố định) | Khi lập kế hoạch, chọn asset tiếp theo cần dựng hoặc theo dõi tiến độ toàn kho |

---

## 4. Cây quyết định nhanh cho AI tiếp quản

```text
User yêu cầu tạo Asset Pixel mới
│
├─ Cỡ nhỏ ≤ 16×16 (Người, Long Tộc, NPC, Item, Prop nhỏ)
│   └─► Dùng Phương pháp 1 (Vẽ lưới pixel text tay + Keyframe tay)
│       Tham khảo mẫu code: assets/characters/chr001_human_male_v1/source/build_chr001_human_male.py
│                       hoặc assets/characters/chr002_dragonkin_v1/source/build_chr002_dragonkin.py
│
└─ Cỡ trung/lớn ≥ 24×24 hoặc mọi asset cần sinh ảnh (Rồng, Quái vật, Boss, Thú cưỡi, Cây lớn, Nhà)
    └─► Dùng Phương pháp 2 (Hỏi xác nhận → Chủ dự án tự sinh ảnh trên Gemini nền #FF00FF → AI hậu kỳ)
        1. CẤM AI tự gọi công cụ sinh ảnh (image-generator / imagegen / generate2dmedia...).
        2. Bắt buộc hỏi xác nhận (confirm) các lựa chọn cần thiết với chủ dự án
           (tỷ lệ 1px=30cm, bảng màu/biến thể, hình dáng/bộ phận, bố cục 5 góc hay góc đơn, bộ hành động).
        3. Chuẩn bị ảnh ref 1024×1024 (nếu cần) + xuất prompt tiếng Anh chuẩn (docs/03)
           để chủ dự án tự tạo ảnh bằng Gemini và gửi lại.
        4. Nhận ảnh từ chủ dự án → khôi phục lưới 1× (lưới nguyên hoặc elastic2px) → khóa bảng màu dự án.
        5. Soi ảnh 4× + vẽ bản đồ parts_preview (9 bộ phận) trước khi animate.
        6. Chạy rig 12 frames (tham khảo: assets/creatures/crt003_eastern_dragon_v1/source/build_crt003_eastern_dragon.py).
        7. Soi ảnh diagnostic 2×–3× TỪNG hành động + chạy PixelForge QA & asset_report.py.
        8. Cập nhật tester.html, USAGE.md, art_brief.md và assets/asset-manifest.json.
```
