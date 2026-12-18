# Hiệu năng

Kịch bản đo có thể lặp lại. Đặt kết quả và cấu hình đã lọc trong reports/evidence theo mã nhiệm vụ.

So cùng tải và kiểm tra tính đúng trước khi so tốc độ. Dùng mẫu project/templates/PERFORMANCE.md.

[Quy tắc chung](../../AGENTS.md) · [Sơ đồ thư mục](../../project/STRUCTURE.md)

## Đám đông trên sa bàn 3D

Từ gốc dự án khi demo 8794 đã sẵn sàng, dùng môi trường có Playwright và Google Chrome. Hai lệnh chạy riêng từng lần.

```sh
asset-workspace/.venv/bin/python tests/performance/demo-live.py
asset-workspace/.venv/bin/python tests/performance/demo-crowd.py --gpu --chrome /usr/bin/google-chrome 100000 1000
```

Lệnh đầu đo nhịp trình duyệt sau khi bấm từng nút dân số, bỏ 30 nhịp đầu rồi lấy 300 mẫu mỗi góc. Lệnh sau cố định bước 50 ms và đọc lại GPU, bỏ 8 khung đầu rồi đo 40 khung. Để đối chiếu bản cũ, thêm `--public ĐƯỜNG_DẪN_TỚI_PUBLIC_V23` và chỉ truyền dân số `1000`. Playwright chặn Service Worker trong phép đối chứng và chỉ thay nguồn trong trang thử. Kiểm tra trường `renderer` trước khi so cùng phần cứng. Xem [kết quả v24.2](../../reports/evidence/VLW-20261218-152320-2f12b2/README.md).
