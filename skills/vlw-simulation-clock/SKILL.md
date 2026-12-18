---
name: vlw-simulation-clock
description: Triển khai, kiểm tra hoặc gỡ lỗi thời gian liên tục của VuLivingWorld, trôi lịch, đóng client, mất kết nối, khởi động lại máy chủ và sự kiện khi người chơi vắng mặt. P02, T24–T29.
---

# Đồng hồ mô phỏng máy chủ

Đọc [đồng hồ](../../docs/12-thoi-gian-va-may-chu.md) và [bước mô phỏng](../../docs/07-kien-truc-va-luu.md). Tách thời gian máy chủ đã hoạt động, thời điểm ghi nhật ký và nhịp vẽ. Máy chủ quyết định lịch, kể cả khi không có kết nối.

- So số giây lịch tăng với tổng thời lượng hoạt động thực nhân 360. Giữ phần dư giữa các bước. Chia cùng khoảng thành các bước đều và không đều, đối chiếu ở cùng mốc. Kiểm cả trước, đúng và sau ranh giới ngày.
- T24–T26. Kiểm 240, 21.600, 86.400 giây lần lượt thêm 1, 90, 360 ngày. Đóng giao diện 8 giờ trong khi máy chủ chạy phải thêm 120 ngày. Mở menu, đổi đồng hồ thiết bị và kết nối lại không tác động nhịp.
- T27–T29. Nếu người cuối mất sau hai giờ, chốt ở ngày thứ 30 đã trôi qua. Trở lại sau tám giờ thấy lịch đã thêm 120 ngày và một kết quả chờ chọn. Chạy 240 giây, dừng máy chủ thử một giờ rồi chạy 240 giây chỉ thêm hai ngày. Gửi lại lệnh chưa xác nhận và kiểm tra hiệu ứng duy nhất.
- So sánh lịch, hàng chờ, số lần chạy mỗi sự kiện, trạng thái AI và tự lưu ở hai lần có và không có client. Nếu khác, tìm khoảng đầu tiên bị tính hai lần hoặc bị bỏ qua.

Đồng hồ giả chỉ thuộc phép thử. Không thêm nút điều khiển tốc độ vào game. Báo riêng thời lượng giả lập và thời gian thực đã quan sát.
