# Kiểm thử

unit cho quy tắc nhỏ và công cụ, integration cho ranh giới thành phần, scenarios cho T01–T29, performance cho tải, fixtures cho dữ liệu thử.

Chạy công cụ bằng python3 -m unittest discover -s tests/unit -v. Ca của game trong docs/08 chưa phải kiểm thử thực thi.

Kiểm tra chuyển động, hình khối và đám đông trên sa bàn 3D của kho demo bằng `node --test tests/unit/demo-*.mjs` (Node.js 26 trên máy dự án).

[Quy tắc chung](../AGENTS.md) · [Sơ đồ thư mục](../project/STRUCTURE.md)
