---
name: vlw-save-recovery
description: Xử lý tự lưu, phục hồi sau lỗi, chuyển lượt, giữ hoặc tạo lại thế giới, chống ghi trùng và kiểm tra tương thích dữ liệu VuLivingWorld. P04, T07–T14, T17, T23, T27–T29.
---

# Lưu, phục hồi và chuyển lượt

Đọc [lượt và thế giới](../../docs/01-luot-choi.md) và [lưu dữ liệu](../../docs/07-kien-truc-va-luu.md). Tạo thế giới thử trong thư mục tạm. Không dùng dữ liệu lưu thật hay dịch vụ cũ để thử ngắt ghi, hết đĩa hoặc xóa.

- Phân biệt định danh thế giới, phe, lượt, người và giao dịch. Ghi trạng thái kỳ vọng trước và sau điểm chốt. Bao gồm lịch, tiến độ, RNG, sự kiện đang chờ, quyền chỉ huy và ranh giới dữ liệu nhìn thấy.
- Dựng ma trận hai lý do kết thúc (chủ động hoặc mất người cuối) với hai lựa chọn (giữ hoặc tạo lại). Thử thêm trường hợp hủy xác nhận. Một người còn sống ở xa vẫn giữ lượt. Chốt sinh, tử và chuyển phe cùng bước trước khi kết luận.
- Mô phỏng lỗi I/O trước ghi, ngay trước và sau điểm chốt, trong lúc dọn. Mở lại hai lần. Trước chốt lấy trạng thái cũ hợp lệ, sau chốt dùng trạng thái mới đúng một lần. Nếu dọn thất bại, báo còn chờ và không đưa thế giới cũ trở lại danh sách chơi.
- Theo dấu lô 10 gỗ khi rời A, đang vận chuyển và tới B. Khi không có nguồn hay hao hụt khác, tổng ở A, trên đường và ở B phải giữ nguyên qua tải lại và gửi lại. Không tính lượng giữ chỗ như hàng mới.
- Giữ thế giới qua ba lượt và kiểm tra lịch sử, quyền mới. Tạo thế giới khác cùng seed, kiểm tra không lẫn lịch sử. Thử đọc phiên bản trước trên bản sao nếu định dạng thay đổi.

Bàn giao điểm tiêm lỗi, trạng thái sau từng lần mở, giao dịch đã áp dụng và cách phục hồi. Nêu rõ mô phỏng lỗi khác với thử sự cố vật lý.
