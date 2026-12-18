---
name: vlw-benchmark
description: Chọn phương án kỹ thuật và đo tải mô phỏng, máy chủ, client theo P01 hoặc P07. Dùng khi so sánh stack, đo độ trễ, CPU, RAM, bộ nhớ lưu hoặc đánh giá tối ưu của VuLivingWorld.
---

# So sánh hiệu năng nguyên mẫu

Đọc [chất lượng](../../project/QUALITY.md), [quyết định đang áp dụng](../../project/decisions/README.md) và [cảnh báo dịch vụ](../../project/STATUS.md). Rust, SQLite và PixiJS còn là đề xuất. Lấy số liệu trên nguyên mẫu độc lập và dữ liệu tổng hợp.

1. Nêu câu hỏi đo được, ví dụ độ trễ nhận lệnh khi tự lưu. Với P01 so sánh ít nhất hai phương án cho cùng đầu ra. Với bản tối ưu, lấy bản trước thay đổi làm đối chứng.
2. Lưu cấu hình máy, phiên bản build, seed, số người, vùng, lệnh và lịch sử. Đo riêng khi không có kết nối, camera đứng yên và liên tục qua biên. Giữ cùng lịch mô phỏng, tải và thời gian làm nóng. Đảo thứ tự chạy để phát hiện ảnh hưởng nhiệt và cache.
3. Đo thời gian bước, độ trễ lệnh tới xác nhận, thời gian khung hình, RAM đỉnh và sau thu hồi, CPU và lượng ghi theo phần liên quan. Tách số đo máy chủ khỏi thời gian vẽ. Ghi số mẫu, đơn vị, trung vị, giá trị xấu nhất và p95 khi đủ mẫu.
4. So tổng người, tổng hàng, thứ tự sự kiện và độ lệch lịch trước khi xếp hạng. Nếu sai, khoanh bước lệch đầu tiên. Đánh dấu phép đo không tương đương khi một phương án bỏ qua AI hoặc vùng xa.

Bàn giao lệnh tái hiện, bảng kết quả và chi phí đánh đổi. Dùng [mẫu quyết định](../../project/templates/DECISION.md) cho lựa chọn dài hạn. Khi chưa có mã chạy, ghi kế hoạch đo và các giả thuyết còn mở.
