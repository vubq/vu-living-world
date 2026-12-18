---
name: vlw-command-parity
description: Thiết kế hoặc kiểm tra hành động, tự quản phe, tranh chấp lệnh, tiếp quản, hủy và trả quyền cho AI trong VuLivingWorld. Áp dụng L03, L04, L09, L10 và P03.
---

# Quyền điều khiển và AI tự quản

Đối chiếu [AI tự quản](../../docs/03-ai-tu-quan.md) và [hợp đồng thao tác](../../docs/07-kien-truc-va-luu.md). Với từng chủ thể, liệt kê lệnh có thể khởi tạo, sửa, hủy, tham số, điều kiện và chi phí từ phía AI và từ giao diện.

1. T02, T18–T19. So tập lệnh hai chiều. Chạy từ hai bản sao cùng trạng thái, seed và lịch, chỉ đổi bên phát lệnh. So lý do chặn, lượng giữ chỗ, chi phí, thời gian và hệ quả. Tách nguồn phát và ưu tiên khỏi kết quả so sánh. Thử một nhóm lẫn phe và trường hợp đổi phe giữa chừng.
2. T20–T22. Để AI đặt người dựng kho, người chơi đổi sang dựng cầu, sau đó AI gửi lại đề xuất cũ trong cùng bước. Kiểm cầu được ưu tiên, trả phần giữ chưa dùng đúng một lần, giữ chi phí đã phát sinh, việc khác tiếp tục. Lặp với đường đi được giao tự chọn và tuyến đã khóa bị đứt.
3. T03–T04, T23. Đổi người phụ trách, mất kết nối, tải lại, trả tự quản rồi đổi lượt. Kiểm AI chỉ điền phần người chơi để ngỏ. Quyền của người chơi đi theo phe trong lượt hiện tại. Phe cũ tự vận hành sau bàn giao.

Khi có sai khác, ghi bộ lệnh tối thiểu, thứ tự nhận và chốt, lựa chọn người chơi giữ lại, số lượng trong kho và đang vận chuyển ở bước đầu tiên lệch. Phân biệt thiếu đường điều khiển trên client với sai phân xử ở máy chủ.
