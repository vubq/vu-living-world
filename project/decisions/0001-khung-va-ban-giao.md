# 0001 · Cấu trúc và bàn giao không phụ thuộc model

15/12/2026 · Áp dụng cho khung hiện tại · [Nhiệm vụ](../../reports/2026/VLW-20261215-145846-a716.md)

**Yêu cầu.** AI khác phải tiếp tục được khi mất lịch sử chat. Cây hiện có tài liệu thiết kế, chưa có kho Git hay mã game đang phát triển. Dự án cần tách mô phỏng chạy liên tục khỏi phần hiển thị.

**Lựa chọn.** Tổ chức theo ứng dụng, mô-đun dùng chung, dữ liệu và kiểm thử. Giữ nguyên đường dẫn bộ thiết kế 1.2. Dùng AGENTS.md và các tệp dẫn tới cùng quy trình. Mỗi nhiệm vụ có một bản ghi JSON, từ đó dựng báo cáo Markdown, bảng bàn giao và nhật ký. Mã băm nội dung cho phép kiểm tra thay đổi trước khi có Git.

**Phương án đã cân nhắc.** Nhật ký Markdown viết tay dễ khởi động nhưng dễ lệch giữa bảng tổng hợp và báo cáo. Một dịch vụ quản lý việc bên ngoài cần tài khoản và kết nối. Sổ cục bộ đọc được bằng công cụ văn bản, chỉ cần Python chuẩn để ghi và kiểm tra.

**Giới hạn.** Kiểm tra phải được gọi. Quét toàn bộ tệp thuộc phạm vi sẽ tốn I/O khi lượng tài nguyên lớn. Nếu thời gian đo được thành vấn đề, cân nhắc chỉ mục tăng dần kèm đối chiếu đầy đủ định kỳ. Sổ không lưu phiên bản mã, không chống sửa dữ liệu có chủ đích. Nếu đổi công cụ, giữ khả năng đọc lịch sử và thử phục hồi trên bản sao trước.
