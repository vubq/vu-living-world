# VuLivingWorld · Hiện trạng phát triển

[Hướng dẫn AI](../AGENTS.md) · [Mốc đang làm](../CURRENT-WORK.md) · [Kế hoạch](BACKLOG.md) · [Sơ đồ](STRUCTURE.md)

**Cập nhật 18/12/2026, UTC+7.** Đây là hiện trạng bền vững của dự án. Thời điểm, chủ nhiệm và bước tiếp theo của từng việc nằm ở bảng bàn giao tự sinh. Khi thay công nghệ, lệnh chạy, trạng thái bản thử, dịch vụ hay rủi ro quan trọng, cập nhật trang này trong cùng nhiệm vụ.

## Cảnh báo vận hành

Kiểm tra lúc 14:58–14:59 cho thấy `vulivingworld.service` đang hoạt động, PID 1377, đường dẫn thực thi `target/release/vlw-server (deleted)`. Máy đang có listener tại `127.0.0.1:8795`. Thư mục làm việc của tiến trình trùng đường dẫn dự án. Không suy diễn mã nguồn hoặc phiên bản đang chạy từ trạng thái này. Khởi động lại có nguy cơ làm gián đoạn dịch vụ vì tệp thực thi cũ đã bị xóa. Không dừng, thay thế, phục hồi, mở cổng hoặc dùng thư mục đích cũ ngoài phạm vi được giao.

Để xác minh lại khi cần, truy vấn trạng thái **chỉ đọc**. PID có thể thay đổi. Không đưa môi trường hoặc tham số chứa bí mật vào báo cáo.

```bash
systemctl show vulivingworld.service --property=ActiveState,WorkingDirectory,MainPID
pid=$(systemctl show vulivingworld.service --property=MainPID --value)
if [ "$pid" -gt 0 ]; then readlink "/proc/$pid/exe"; fi
ss -ltn '( sport = :8795 )'
```

## Trong cây hiện tại

| Phần | Thực tế đã đối chiếu |
|---|---|
| Thiết kế | [Bản 1.2](../README.md), 12 luật, 12 tài liệu, bách khoa 25 chương, HTML và PDF. Đây là phiên bản tài liệu. |
| Kiểm thử game | [T01–T29](../docs/08-lo-trinh-va-kiem-thu.md) là kịch bản cần triển khai. Chưa có kết quả chạy game từ cây này. |
| Hướng kỹ thuật | [Phạm vi đã chốt](decisions/0003-web-pc-mobile.md) gồm một bản web đầy đủ trên PC và mobile, máy chủ tại máy Ubuntu này. [Đồ họa Isometric 2:1 chi tiết cao & Paper-Doll phân lớp](decisions/0005-isometric-2-1-chi-tiet-cao-va-paper-doll.md) đã thay thế phần chiếu/tỉ lệ/viền của [ADR 0004](decisions/0004-do-hoa-hd2d-nhe-va-tai-nguyen-pixel-toan-dien.md): chuyển sang Isometric 2:1 (ô đất thoi `64×32 px`, nhân vật Chibi `64×64 px` Modular Part Rig 8 khung/động tác & phân lớp Paper-Doll Base/Trang phục bật-tắt, viền tối có sắc `Colored Dark Outline` không `#000000`, hướng lai 4 hướng chéo cho người/sinh vật nhỏ và 8 hướng cho xe/máy bay/rồng lớn), giữ 100% pixel art HD-2D Nhẹ & 4 mùa. [Công nghệ web và server](decisions/0002-cong-nghe-web-server-p4.md) chờ đo nguyên mẫu P01. |
| Mã game | Đã có vị trí cho client, server và các mô-đun. Chưa chọn engine, ngôn ngữ, giao thức, kho lưu. Chưa có lệnh build, chạy hoặc triển khai game ở đây. |
| Công cụ | Python 3.12.3 đang có trên máy. Sổ nhiệm vụ dùng thư viện chuẩn Python 3.10+ trên Linux. Công cụ xuất HTML dùng thêm markdown-it-py. |
| Skill dùng chung | [25 skill](../SKILLS.md) đặt chung một kho nguồn `skills/` (7 skill VuLivingWorld, 5 web/PDF, 13 đồ họa gồm spritecast rút gọn). Từ gốc chạy `python3 tools/skills.py`. |
| Tài nguyên AI | [asset-workspace](../asset-workspace/README.md) ([chỉ dẫn AI](../asset-workspace/AGENTS.md)) là kho chờ duyệt giữ **8 bộ tài nguyên** gồm 7 bộ `v1` 3/4 Top-Down (`chr001_human_male_v1`, `chr002_dragonkin_v1`, `crt003_eastern_dragon_v1`, `crt004_western_fire_dragon_v1`, `til001_plains_grass_savanna_v1`, `til002_water_river_sea_v1`, `til003_forest_swamp_floor_v1`) và 1 bộ **Bản đồ Isometric 2:1** (`til001_iso_plains_v2` v2.2 · 96 ô `512×576`), kèm bản thử nghiệm **Sa bàn Thế giới Sống Hybrid 3D-Pixelized (Phương án A)** dùng [world3d.js](../asset-workspace/demo-web/public/world3d.js) + [entities3d.js](../asset-workspace/demo-web/public/entities3d.js) + Three.js r170 tự host (MIT) chạy mặc định tại `http://127.0.0.1:8794/` và `#world`: camera Orthographic 3D xoay 360° có texel-snapping, bộ đệm pixel ảo phóng Nearest-Neighbor (`1×/2×/3×/4×`), địa hình splatmap không đường lưới ô, shader nước theo độ sâu có sóng bọt bờ động, cây/nhà/thành lũy/hải đăng/bến tàu/cối xay gió/thuyền buồm 3D đổ bóng thời gian thực, 4 mùa + chu kỳ Ngày/Đêm 4 phút L11 có ánh lửa ấm từ lò rèn & đèn lồng, và **hệ sinh thể 3D-Pixelized có khớp động** (Người thường đa trang phục/tóc/đạo cụ, Long Tộc 4 hệ màu có cánh & đuôi, Thanh Long 12 đốt uốn sóng sin kèm ngọc phát sáng, Rồng Lửa cánh 2 khớp có hàm gầm phun lửa + `PointLight`, kèm nút chuyển nhanh sang `2D Sprite gốc`). Bản demo v27 giữ chuyển động theo quãng đường, tránh ô công trình, nối khớp và chọn rồng theo hình 3D. [Cư dân](../asset-workspace/demo-web/public/villagers.js) có vai gọn, chân dài hơn và trang phục riêng theo nghề. Mỗi chân có khớp gối, ủng đặt theo mặt đất tại vị trí người, vạt áo chuyển động theo đùi. [So 8 góc v26/v27](../reports/evidence/VLW-20261218-161024-f360a8/compare.html) · [Dáng đi 360°](../reports/evidence/VLW-20261218-161024-f360a8/models.mp4). Long Tộc có giáp vai, Thanh Long có vảy và bờm, Rồng Lửa có giáp sườn và màng cánh phân dải. Tán cây theo mùa, rễ, bông lúa, đá rêu, bến, cối xay, cửa áp mái và buồm cong dùng hình học 3D. Bóng tiếp xúc lấy độ sâu của từng pixel. [So 13 góc v25.1/v26](../reports/evidence/VLW-20261218-155423-dd906c/compare.html) · [Tham quan](../reports/evidence/VLW-20261218-155423-dd906c/tour.mp4) · [Xoay mẫu](../reports/evidence/VLW-20261218-155423-dd906c/models.mp4). Zoom tới 6×, mặc định `Tự động` đổi từ pixel 2× sang 1× khi zoom từ 1,8×. Nút `Thử tải cư dân` tạo lại sa bàn cùng hạt giống với dân số mặc định, 1.000 hoặc 100.000 người. [Bộ vẽ đám đông](../asset-workspace/demo-web/public/crowd.js) lọc ngoài camera, dùng chung mô hình và chọn đại diện theo ô khi quá đông. [Số đo demo v24.2](../reports/evidence/VLW-20261218-152320-2f12b2/README.md) thuộc phiên bản cũ. Kèm `USAGE.md`, [lộ trình sản xuất 8 nhóm](../asset-workspace/docs/07_ASSET_PRODUCTION_ROADMAP.md), môi trường Python riêng, `prepare.py` zero-copy và [web demo Rust](../asset-workspace/demo-web/rust-server/src/main.rs) (Lossless WebP + `/thumb/<key>` + Service Worker v27, kèm dự phòng [server.mjs](../asset-workspace/demo-web/server.mjs)) chạy nền qua `vlw-asset-demo.service` tại `http://127.0.0.1:8794/` (kịch bản gắn Tailscale Funnel `vulivingworld.tail52a635.ts.net` tại [deploy/publish-asset-demo-tailscale.sh](../deploy/publish-asset-demo-tailscale.sh)). **Luật sinh ảnh bắt buộc:** AI không tự tạo ảnh; với asset cần sinh ảnh phải hỏi xác nhận lựa chọn trước rồi cung cấp prompt để chủ dự án tự tạo bằng Gemini. Chưa chuyển bộ nào vào `assets/` của game. |
| Quản lý phiên bản | Đã khởi tạo Git cho cây dự án hiện tại. Kho riêng tư [vubq/vu-living-world](https://github.com/vubq/vu-living-world) dùng remote `origin`, nhánh `master`. Kiểm tra bằng `git status -sb`. Lịch sử dịch vụ cũ trên máy nằm ngoài kho này. |
| Môi trường vận hành | Chưa xác định bản cài, nguồn phục hồi hoặc dữ liệu của tiến trình cũ. Chưa xác minh chức năng game qua dịch vụ. |

## Các lệnh có thật

```bash
python3 tools/task.py status
python3 tools/task.py check
python3 -m unittest discover -s tests/unit -p 'test_*.py' -v
```

Chỉ chạy `python3 tools/build_handbook.py` khi cần tạo lại HTML. Công cụ ghi ra tệp trong thư mục gốc. Thử xuất trong thư mục tạm nếu chỉ muốn xác minh. Cách xuất PDF nằm cuối [README](../README.md).

## Các mốc trước khi có sổ nội bộ

| Ngày UTC+7 | Kết quả theo hồ sơ máy | Nguồn |
|---|---|---|
| 15/12/2026 14:38 | Bản 1.0 tổng hợp tài liệu và 25 chương gốc | [GDD lưu trữ](../archive/VuLivingWorld_GDD-v1.0.md) |
| 15/12/2026 14:44 | Bản 1.1 chốt L09–L10, quyền của người chơi và danh sách thao tác chung | [AI tự quản](../docs/03-ai-tu-quan.md) |
| 15/12/2026 14:54 | Bản 1.2 chốt L11–L12, máy chủ mô phỏng liên tục | [Thời gian và máy chủ](../docs/12-thoi-gian-va-may-chu.md) |

Các mốc này là tóm tắt hồi cứu. Báo cáo chi tiết theo từng AI bắt đầu từ [nhiệm vụ thiết lập](../reports/2026/VLW-20261215-145846-a716.md).
