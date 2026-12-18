---
name: spritecast
description: Dựng 253 hiệu ứng pixel VFX bản quyền CC0 (fxpack.py), render khung 3D góc camera và bóng đổ chuẩn miễn phí tại chỗ (isoprop.py + three.js + Chrome) cho công trình/đạo cụ/sinh vật lớn (≥ 24×24 px) và chỉnh sửa pixel cục bộ trong asset-workspace của VuLivingWorld. Không dùng cho micro-pixel ≤ 16×16 px.
license: MIT
---

# SpriteCast (bản rút gọn cho phong cách micro-pixel VuLivingWorld)

Tích hợp chọn lọc từ [Sunghwan0112/spritecast](https://github.com/Sunghwan0112/spritecast/tree/7f40a7e6bcf4b68ee58791a9bd5e30ba1115bdd3) (MIT; `three.js` MIT; 253 hiệu ứng `effects/pvfx` từ PVFX Foundry CC0 1.0; `effects/smooth` từ Kenney CC0 1.0). Đã lược bỏ `mannequins/`, `motions/`, `ground/`, `props/` và `styles/` (~95 MB tệp `.glb`/mẫu lớn) để giữ kho gọn (~8,8 MB) và khớp quy chuẩn mỹ thuật hiện hành.

Đọc [quy chuẩn mỹ thuật VuLivingWorld](../../asset-workspace/docs/README.md) và [hướng dẫn kho AI](../../asset-workspace/README.md) trước khi chạy. Luôn làm việc trong bản sao ở `asset-workspace/work/<ten>/` hoặc thư mục tạm, không ghi vào bản gốc và không tự chép sang `assets/` của game.

## Phạm vi áp dụng theo phong cách hiện tại

- **KHÔNG dùng** cho nhân vật / NPC / vật phẩm nhỏ `≤ 16×16 px` (con người `8×8`, Long Tộc `16×16`): giữ nguyên Phương pháp 1 vẽ lưới pixel tay bằng `junyu-pixel-art` và `pixelforge`.
- **NÊN dùng** cho 3 việc sau:
  1. **Hiệu ứng pixel VFX (`fxpack.py` + `effects/pvfx/`, 253 hiệu ứng CC0)**: lửa, đuốc, mưa, tuyết, lá rơi, khói, nước, sét, phép thuật, va chạm, cổng... Có sẵn `--palette` để khóa vào bảng màu VuLivingWorld và `--scale` nguyên để giữ nét pixel.
  2. **Khung 3D tham chiếu góc camera & bóng đổ chuẩn (`isoprop.py render`)**: chạy miễn phí 100% tại chỗ bằng `three.js` + Chrome sẵn có, cho công trình, cầu, cây lớn, đạo cụ cỡ vừa/lớn (`≥ 24×24 px`). Xuất `render.png`, `render-shadow.png`, `input.png` trên nền chroma `#FF00FF` khớp chuẩn tách nền của dự án.
  3. **Trình sửa cục bộ miễn phí**: `pixeledit.py`, `touchup.py`, `lightedit.py`, `propedit.py` (mở trang cục bộ `127.0.0.1`, dừng tiến trình ngay sau khi xong).

## Môi trường chạy (không tạo venv ngoài dự án)

Dùng trực tiếp `asset-workspace/.venv` (đã có `numpy`, `pillow`, `scipy`, `playwright`) và Chrome hệ thống. **Không chạy `scripts/doctor.py --fix`** vì lệnh mặc định tạo thêm venv ở `~/.cache/spritecast/venv`.

```bash
source asset-workspace/.venv/bin/activate
export PYTHONPYCACHEPREFIX="$VIRTUAL_ENV/.cache"
SC="skills/spritecast/scripts"
```

Luôn chạy từ thư mục gốc dự án và trỏ đầu ra vào `asset-workspace/work/<ten>/` hoặc thư mục tạm.

## 1. Xuất hiệu ứng pixel VFX CC0 (`fxpack.py`)

```bash
python "$SC/fxpack.py" list
python "$SC/fxpack.py" list --category ambient
python "$SC/fxpack.py" list --search fire
python "$SC/fxpack.py" preview ambient/wall-torch fire/flame-ring --out /tmp/fx-preview.png
python "$SC/fxpack.py" export ambient/wall-torch --out /tmp/fx-out --as torch --scale 1 --palette path/to/palette_ref.png
```

- Kết quả gồm `<out>/<as>.png` (spritesheet dạng lưới) và `<out>/fx.json` (`w`, `h`, `px`, `py`, `n`, `cols`, `ms`, `loop`).
- Luôn truyền `--palette` (tệp ảnh bảng màu hoặc ảnh mẫu thuộc hệ màu VuLivingWorld) và `--scale` là số nguyên (`1`, `2`...) để đồng bộ phong cách micro-pixel.
- Giữ ghi nhận nguồn PVFX Foundry (CC0 1.0) theo `effects/pvfx/LICENSE.txt` và `effects/pvfx/THIRD_PARTY_NOTICES.txt`.

## 2. Dựng khung 3D chuẩn góc & sinh ảnh bằng Antigravity / Codex (không cần API key)

1. Tạo tệp mô tả khối `<ten>.json` theo [reference/spec.md](reference/spec.md) (chọn `"camera": "topdown"`, `"light": "left"` để ánh sáng từ trên-trái NW và bóng đổ về dưới-phải SE khớp quy chuẩn dự án, kích thước theo tỷ lệ `1 px = 30 cm`).
2. Render khung 3D miễn phí tại chỗ:
   ```bash
   python "$SC/isoprop.py" render path/to/<ten>.json
   ```
   Tạo `render.png`, `render-shadow.png` và `input.png` (nền `#FF00FF`) ngay trên máy bằng Chrome + `three.js`.
3. **Vẽ lại theo phong cách micro-pixel không viền đen (ánh sáng NW, bóng đổ SE)** không tốn API key OpenAI/Tripo bằng một trong các tuyến cục bộ sẵn có trên máy:
   - **Antigravity (`agy` / Gemini Nano Banana)**: gọi trực tiếp subagent `image-generator` trong Antigravity hoặc qua [generate2dmedia](../generate2dmedia/SKILL.md) (`route_media.py` / `cli_media.py` tuyến `antigravity-cli`), truyền `input.png` làm ảnh tham chiếu cùng prompt chuẩn trong `asset-workspace/docs/03_AI_IMAGE_PROMPT_TEMPLATES.md`.
   - **Codex (`codex-cli` / `imagegen`)**: dùng `imagegen` trong phiên Codex hoặc tuyến `codex-cli` trong `generate2dmedia`.
   - **Thủ công trên ứng dụng web**: chạy `SPRITECAST_DRAW=manual` (`manualdraw.py`) để nhận trang kéo-thả ảnh cục bộ nếu muốn tự vẽ trên Gemini Web / ChatGPT.
4. **Hậu kỳ về đúng chuẩn VuLivingWorld**:
   - Đưa ảnh sinh ra qua **Phương pháp 2** trong [docs/README.md](../../asset-workspace/docs/README.md) (khôi phục lưới pixel `1×` bằng lấy mẫu lưới nguyên hoặc `elastic2px.py` → khóa bảng màu → kiểm tra bằng `asset_report.py` và PixelForge QA).
   - Hoặc nếu cần căn khớp neo và bóng đổ theo khối 3D, lưu ảnh vào `drawn.png` cạnh `render.png` rồi chạy `python "$SC/isoprop.py" finish path/to/<ten>.json` và `preview`.

## 3. Tài liệu tham chiếu đi kèm

- Cấu trúc spec khối 3D & camera: [reference/spec.md](reference/spec.md)
- Quy trình pixel hóa & bảng màu: [reference/pixel.md](reference/pixel.md)
- Chỉnh sửa chạm pixel & lớp che: [reference/touchup.md](reference/touchup.md)
- Mẹo xử lý lỗi thường gặp: [reference/tips.md](reference/tips.md)
- Lưu ý: các mục `charpipe.py`, `creature.py`, `seat.py`, `ground.py` (cần tệp `.glb` trong `mannequins/`, `motions/`, `ground/`) và tách nền AI BiRefNet (`onnxruntime`) **không nằm trong bản rút gọn này**. Nếu về sau dự án cần thêm, có thể lấy từ đúng commit `7f40a7e6bcf4b68ee58791a9bd5e30ba1115bdd3` của kho gốc.
