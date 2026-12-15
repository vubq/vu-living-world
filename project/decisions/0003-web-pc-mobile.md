# 0003 · Một bản web đầy đủ trên PC và thiết bị di động

**Áp dụng** · 15/12/2026 15:20 UTC+7 · Codex · [VLW-20261215-152002-d82cb4](../../reports/2026/VLW-20261215-152002-d82cb4.md)

Theo quyết định của chủ dự án, VuLivingWorld tập trung vào trình duyệt trên PC, điện thoại và máy tính bảng. Máy chủ mô phỏng tiếp tục đặt trên máy Ubuntu hiện tại. Web là một nền tảng với nhiều cách nhập liệu. Các ví dụ dùng chuột trong [thiết kế điều khiển](../../docs/02-dieu-khien.md) cần có cách thao tác tương đương bằng cảm ứng.

## Phạm vi phát triển

- Người chơi có cùng chức năng trên PC và mobile. Có thể thay bố cục, cử chỉ và mức hiệu ứng theo thiết bị. Giữ nguyên tập lệnh, tham số, phản hồi, quyền chỉ huy và kết quả do máy chủ xác định.
- Loại ESP32-P4 khỏi phạm vi game. Bỏ phương án thiết bị phụ chỉ hỗ trợ một số lệnh, mọi yêu cầu về firmware, thư viện nhúng, giới hạn giao thức riêng cho mạch và tiêu chí đo trên mạch. Việc chọn công nghệ và tối ưu chỉ xét web và máy chủ.
- Quyết định này thay toàn bộ nội dung về P4 ở các mục 2–6 của [đề xuất 0002](0002-cong-nghe-web-server-p4.md). Các lựa chọn công nghệ cho web và server trong đó vẫn là đề xuất chờ đo. Không đổi luật L01–L12, dữ liệu hay dịch vụ.

## Kiểm chứng khi có bản chơi thử

Đối chiếu danh sách thao tác trên PC và mobile với cùng trạng thái thử. Kiểm tra chọn nhóm, giao và hủy lệnh, tiếp quản từ AI, quản lý phe, đọc thông báo, kết nối lại và hai lựa chọn chơi lại trên thế giới thử. Mọi thao tác cần chuột phải, rê chuột hoặc phím tắt đều phải có đường thao tác cảm ứng. Đo hiệu năng riêng trên từng thiết bị và ghi rõ độ phân giải.

## Ý tưởng độc lập về sau

Chủ dự án có thể phát triển một tính năng hoặc dự án riêng cho phép chơi trên P4 với đầy đủ chức năng như PC và mobile. Một hướng là truyền hình ảnh từ phiên chơi và gửi thao tác cảm ứng về máy chạy phiên đó. Streaming chỉ là ý tưởng, chưa chọn giải pháp hay đánh giá khả thi. Không đưa việc này vào lộ trình hoặc điều kiện phát hành game.

Chỉ xem lại phạm vi khi chủ dự án thay đổi yêu cầu. Khi đó ghi quyết định mới và cập nhật bảng việc. Hiện chỉ có tài liệu cần cập nhật, không có thành phần đã triển khai cần gỡ.
