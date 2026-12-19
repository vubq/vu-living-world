# Kiểm thử

unit cho quy tắc nhỏ và công cụ, integration cho ranh giới thành phần, scenarios cho T01–T29, performance cho tải, fixtures cho dữ liệu thử.

Chạy công cụ bằng python3 -m unittest discover -s tests/unit -v. Ca của game trong docs/08 chưa phải kiểm thử thực thi.

Kiểm tra chuyển động, hình khối và đám đông trên sa bàn 3D của kho demo bằng `node --test tests/unit/demo-*.mjs` (Node.js 26 trên máy dự án).

Khi demo 8794 đang hoạt động, chạy `assets/.venv/bin/python tests/integration/demo-library.py` để kiểm tra các mẫu 3D, bộ phận, ánh sáng, cư dân gần và xa, xác nhận không còn giao diện ghi chú, chuyển giữa thư viện và sa bàn trong phiên Chrome tạm. Kiểm tra cả khi mở lại sa bàn sau khi tải lại trang.

[Quy tắc chung](../AGENTS.md) · [Sơ đồ thư mục](../project/STRUCTURE.md)

Kiểm thử phát hành ngoại tuyến trong `tests/unit/demo-assets.mjs` dùng thư mục tạm. Nó kiểm tra danh sách phụ thuộc của cả 34 mẫu, phiếu sai phiên bản, sai nội dung và khả năng nạp lại bản đã xuất. Luồng này nằm ngoài web demo chỉ xem. Không dùng thư mục game thật làm nơi thử.

Đối chiếu hình học map demo mặc định với v29 bằng `assets/.venv/bin/python tests/integration/demo-geometry.py` trên máy dự án. Phép thử dùng Chrome riêng, gán chuỗi ngẫu nhiên cố định và so hàm băm các mảng của lưới. Chỉ cập nhật mốc sau khi thay đổi hình thể đã được duyệt.
