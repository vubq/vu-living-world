# VuLivingWorld · Hiện trạng phát triển

[Hướng dẫn AI](../AGENTS.md) · [Mốc đang làm](../CURRENT-WORK.md) · [Kế hoạch](BACKLOG.md) · [Sơ đồ](STRUCTURE.md)

**Cập nhật 15/12/2026, UTC+7.** Đây là hiện trạng bền vững của dự án. Thời điểm, chủ nhiệm và bước tiếp theo của từng việc nằm ở bảng bàn giao tự sinh. Khi thay công nghệ, lệnh chạy, trạng thái bản thử, dịch vụ hay rủi ro quan trọng, cập nhật trang này trong cùng nhiệm vụ.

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
| Hướng kỹ thuật | [Phạm vi đã chốt](decisions/0003-web-pc-mobile.md) gồm một bản web đầy đủ trên PC và mobile, máy chủ tại máy Ubuntu này. [Công nghệ web và server](decisions/0002-cong-nghe-web-server-p4.md) chờ đo nguyên mẫu. |
| Mã game | Đã có vị trí cho client, server và các mô-đun. Chưa chọn engine, ngôn ngữ, giao thức, kho lưu. Chưa có lệnh build, chạy hoặc triển khai game ở đây. |
| Công cụ | Python 3.12.3 đang có trên máy. Sổ nhiệm vụ dùng thư viện chuẩn Python 3.10+ trên Linux. Công cụ xuất HTML dùng thêm markdown-it-py. |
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
