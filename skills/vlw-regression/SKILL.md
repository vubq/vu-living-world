---
name: vlw-regression
description: Phân tích hồi quy gameplay VuLivingWorld, ánh xạ lỗi sang L01–L12 và T01–T29, thu nhỏ kịch bản và tìm bước mô phỏng đầu tiên sai. Dùng khi sửa lỗi hoặc chọn ca nghiệm thu P02–P07.
---

# Tái hiện lỗi theo luật chơi

Tra [ma trận kiểm thử](../../docs/08-lo-trinh-va-kiem-thu.md) và [luật đã chốt](../../README.md). Từ gốc dự án, dùng lệnh sau để lấy nguyên các hàng liên quan trong tài liệu hiện hành.

```bash
python3 skills/vlw-regression/scripts/cases.py T14 T19 T29
```

Bỏ đối số để liệt kê tất cả. Lệnh chỉ đọc kịch bản. Để kiểm chứng, tìm điểm vào trong mã và chạy ca trên bản thử.

1. Chốt đầu vào tái hiện gồm bản dựng, seed, mã lượt thử, lịch, thứ tự lệnh, số client và thời điểm lưu. Mô tả kỳ vọng theo luật, trạng thái quan sát và điểm khác đầu tiên.
2. So hai lần chạy cùng đầu vào. Đối chiếu từng mốc bằng danh sách sự kiện đã chốt, quyền, định danh và tổng người, hàng. Khi cần, chia đôi khoảng giữa mốc khớp cuối và mốc lệch đầu. So trạng thái mô phỏng trước khi so hình ảnh.
3. Bỏ bớt từng nhóm lệnh, vùng hoặc tác nhân sao cho vẫn giữ điều kiện kích hoạt. Không xóa lệnh làm thay đổi seed hoặc lịch sự kiện mà chưa ghi nhận ảnh hưởng. Với lỗi ngẫu nhiên, ghi số lần lỗi trên số lần thử.
4. Khi có mã chạy, giữ một ca tái hiện thất bại trước sửa, chạy lại sau sửa, thử thêm ca liền kề và điều kiện ngược. Với lỗi trùng hàng sau tải, thử thêm khi không mất mạng và khi mất xác nhận hai lần.

Bàn giao mã ca, lệnh chạy, dấu hiệu thất bại, bằng chứng sau sửa và phần chưa chạy. Không biến ví dụ minh họa thành luật bắt buộc.
