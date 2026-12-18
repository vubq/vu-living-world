# Skill dùng chung cho mọi AI trong VuLivingWorld

Mọi AI được cấp quyền đọc dự án đều có thể mở trực tiếp các tệp Markdown từ **kho nguồn duy nhất `skills/`** dưới đây. Chọn theo công việc và đọc những tham chiếu cần thiết trong thư mục skill. Dùng [luật đã chốt](README.md) và [hiện trạng](project/STATUS.md) để phân biệt mục tiêu thiết kế với phần đã chạy được.

## Phát triển VuLivingWorld (7 skill)

| Khi cần | Skill | Phạm vi |
|---|---|---|
| Chọn công nghệ, so tải trước và sau tối ưu | [vlw-benchmark](skills/vlw-benchmark/SKILL.md) | P01, P07 · CPU, RAM, độ trễ, độ đúng |
| Kiểm tra trôi lịch, thời gian không có kết nối | [vlw-simulation-clock](skills/vlw-simulation-clock/SKILL.md) | P02 · 240 giây một ngày, T24–T29 |
| Xử lý lệnh tranh chấp, tiếp quản và trả tự quản | [vlw-command-parity](skills/vlw-command-parity/SKILL.md) | P03 · quyền của người chơi và AI |
| Kiểm tra tự lưu, gián đoạn và chuyển lượt | [vlw-save-recovery](skills/vlw-save-recovery/SKILL.md) | P04 · bảo toàn người, hàng và lịch sử |
| Sinh bản đồ, xử lý biên, tầm nhìn và vùng xa | [vlw-world-regions](skills/vlw-world-regions/SKILL.md) | P05 · seed, tọa độ âm, thứ tự tải |
| Đối chiếu thao tác và kết quả trên PC và mobile | [vlw-web-controls](skills/vlw-web-controls/SKILL.md) | P06 · chọn nhóm, camera, cảm ứng |
| Tái hiện lỗi và chọn ca kiểm thử | [vlw-regression](skills/vlw-regression/SKILL.md) | P02–P07 · tra T01–T29 trong tài liệu gốc |

Ví dụ khi hàng trong kho tăng gấp đôi sau mất mạng, tra `python3 skills/vlw-regression/scripts/cases.py T14 T29` rồi dùng `vlw-save-recovery` để theo dấu lô hàng trên dữ liệu thử. Lệnh tra cứu chỉ in tiêu chí kiểm tra.

## Kiểm tra web và tài liệu (5 skill)

| Khi cần | Skill | Điều kiện sử dụng |
|---|---|---|
| Mở trình duyệt, bấm, kiểm tra giao diện và chụp bằng chứng | [playwright](skills/playwright/SKILL.md) | Node.js, npx, trình duyệt. Lần đầu có thể cần tải CLI |
| Kiểm tra bàn phím, tiêu điểm, nhãn và thao tác thay thế | [accessibility](skills/accessibility/SKILL.md) | Đọc mã và thử giao diện trong trình duyệt |
| Tìm nguyên nhân tải trang chậm và nghẽn luồng chính | [performance](skills/performance/SKILL.md) | Đo trên bản web thử. Đo máy chủ bằng vlw-benchmark |
| Đo tải nội dung, độ trễ tương tác và dịch chuyển bố cục | [core-web-vitals](skills/core-web-vitals/SKILL.md) | Phân biệt phép đo cục bộ với số liệu người dùng thật |
| Soát ngắt trang, bảng, chữ tiếng Việt và hình khi xuất sổ tay | [pdf](skills/pdf/SKILL.md) | Poppler để kiểm tra, quy trình xuất trong README |

Dùng dữ liệu thử riêng. Không gửi địa chỉ nội bộ, tệp của dự án hoặc dữ liệu riêng lên dịch vụ phân tích bên ngoài khi chưa được phép. Đọc cảnh báo về dịch vụ cũ trong [STATUS](project/STATUS.md) trước khi chạy thử.

## Đồ họa và tài nguyên trong `asset-workspace/` (13 skill)

| Công việc | Hướng dẫn gốc |
|---|---|
| Lập kế hoạch, giữ phong cách nhất quán và kiểm tra ảnh | [create-game-assets](skills/create-game-assets/SKILL.md) |
| Thiết kế sprite, hoạt ảnh và bảng màu giới hạn | [pixel-art-sprites](skills/pixel-art-sprites/SKILL.md) |
| Vẽ theo lưới pixel, kiểm tra tỷ lệ và nét | [junyu-pixel-art](skills/junyu-pixel-art/SKILL.md) |
| Quản lý lớp ảnh, khung hình và xuất nhiều định dạng | [pixelforge](skills/pixelforge/SKILL.md) |
| Tách sprite từ ảnh, tạo tư thế và chuyển động | [sprite-forge](skills/sprite-forge/SKILL.md) |
| Dựng cảnh pixel, giao diện và hoạt ảnh lặp | [pixelcore](skills/pixelcore/SKILL.md) |
| Vẽ đồ họa 2D bằng mã theo yêu cầu | [codeart2d](skills/codeart2d/SKILL.md) |
| Lập bản đồ, ghép cảnh và kiểm tra bố cục | [generate2dmap](skills/generate2dmap/SKILL.md) |
| Tạo sprite nhân vật, vật thể và hiệu ứng | [generate2dsprite](skills/generate2dsprite/SKILL.md) |
| Chọn công cụ tạo ảnh hoặc video | [generate2dmedia](skills/generate2dmedia/SKILL.md) |
| Chuyển video thành chuỗi khung hình | [video2dsprite](skills/video2dsprite/SKILL.md) |
| Tạo pixel art với Summer | [summer-pixel-art](skills/summer-pixel-art/SKILL.md) |
| Xuất 253 pixel VFX CC0, render khung 3D góc chuẩn và sửa cục bộ (≥ 24×24 px) | [spritecast](skills/spritecast/SKILL.md) |

## Khi công cụ không tự nhận skill

Nếu chỉ đọc được tệp, dùng các liên kết trên. Nếu có terminal, liệt kê, lấy danh mục JSON hoặc đọc nguyên văn một skill từ gốc dự án:

```bash
python3 tools/skills.py
python3 tools/skills.py --json
python3 tools/skills.py vlw-simulation-clock
python3 tools/skills.py spritecast
```

Các lệnh này chỉ đọc tệp từ `skills/` bằng thư viện chuẩn Python. Ứng dụng hỗ trợ chuẩn `.agents/skills/` tự nhận đủ 25 skill qua thư mục `.agents/skills/` duy nhất ở gốc dự án.

## Khi xử lý tài nguyên

1. Đọc [quy tắc chung](AGENTS.md), [chỉ dẫn AI kho tài nguyên](asset-workspace/AGENTS.md) và [quy chuẩn mỹ thuật](asset-workspace/docs/README.md).
2. **Không tự gọi công cụ sinh ảnh** (`image-generator`, `imagegen`, `generate2dmedia`...). Với mọi asset cần sinh ảnh, bắt buộc hỏi xác nhận (confirm) các lựa chọn cần thiết trước rồi cung cấp prompt chuẩn (và ảnh ref nếu cần) để chủ dự án tự sinh bằng Gemini.
3. Luôn tạo phiên làm việc zero-copy bằng `python3 asset-workspace/prepare.py <ten>` (hoặc `--copy <nhom>/<ten>` khi sửa asset sẵn có), sau khi đưa thành phẩm về `asset-workspace/assets/` thì dọn ngay bằng `--clean <ten>`.
4. Chỉ chuyển tài nguyên sang `assets/` của game khi chủ dự án duyệt đúng phiên bản.

## Nguồn và cập nhật

- Toàn bộ **25 skill** đặt chung một bản nguồn duy nhất trong `skills/`.
- 7 skill `vlw-*` được viết theo [bảng việc](project/BACKLOG.md) và [ma trận ca thử](docs/08-lo-trinh-va-kiem-thu.md) của dự án.
- `playwright` và `pdf` từ [OpenAI Skills, bản 49f948f](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated), Apache 2.0 (giữ LICENSE/NOTICE, cố định CLI 0.1.26).
- `accessibility`, `performance` và `core-web-vitals` từ [Web Quality Skills, bản afa8da9](https://github.com/addyosmani/web-quality-skills/tree/afa8da942115f2961fdbfa80807ea0b232ff6c00/skills), MIT (giữ LICENSE).
- 12 skill đồ họa gốc nhập từ `AssetsAIGen.zip` (đã dọn `.pyc`/`__pycache__` rác) + bản rút gọn [spritecast](https://github.com/Sunghwan0112/spritecast/tree/7f40a7e6bcf4b68ee58791a9bd5e30ba1115bdd3) (MIT; `three.js` MIT; PVFX Foundry & Kenney CC0 1.0, lược bỏ ~95 MB GLB mannequin/motion).

Khi bổ sung skill mới: đặt trực tiếp vào `skills/<ten>/`, thêm liên kết tương đối `.agents/skills/<ten> -> ../../skills/<ten>`, cập nhật bảng trên và chạy `python3 -m unittest discover -s tests/unit -p 'test_*.py' -v`.
