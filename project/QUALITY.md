# Chất lượng, phân tích và tối ưu

[Quy tắc](../AGENTS.md) · [Lộ trình và T01–T29](../docs/08-lo-trinh-va-kiem-thu.md) · [Mẫu đo](templates/PERFORMANCE.md)

## Phân tích trước khi sửa

- Mô tả điều người chơi hoặc người vận hành quan sát được, kết quả mong đợi và điều kiện để kết luận. Với lỗi, tìm cách tái hiện nhỏ nhất, mốc đầu tiên sai, dữ kiện xác nhận hoặc bác bỏ giả thuyết.
- Xác định dữ liệu đi qua những mô-đun nào, luật nào có thể bị ảnh hưởng, cách quay lại bản trước và liệu dữ liệu đã ghi có đọc được sau khi thay đổi không.
- Với tính năng mới, thử cách đơn giản đáp ứng đủ mục tiêu trước. Đánh giá phương án phức tạp hơn theo cùng thước đo. Ghi lý do chọn hoặc bỏ phương án, các số liệu và điểm chưa biết. Chỉ ghi tóm tắt kỹ thuật có thể kiểm chứng.

## Kiểm tra theo phạm vi

| Thay đổi | Kiểm tra tối thiểu liên quan |
|---|---|
| Tài liệu, hướng dẫn | Đường dẫn, lệnh ví dụ, mâu thuẫn với luật, bản xuất nếu có thay đổi nội dung sổ tay |
| Công cụ | Chạy thành công và thất bại trong thư mục thử, kiểm tra tác dụng phụ, thử lại lần hai |
| Lệnh, AI, phe | So hai nguồn phát cùng điều kiện. Lệnh người chơi thắng xung đột. AI tiếp tục phần tự quản. T02–T04, T18–T23 |
| Vùng và hiển thị | Qua tọa độ âm, biên vùng, rời rồi quay lại, đổi mức thu phóng. Phân biệt dữ liệu đã biết và sự thật. T05, T14–T15 |
| Tài nguyên và tri thức | Đối chiếu nguồn, tiêu hao, vận chuyển, thất truyền và đổi nghề. T06, T14, T16 |
| Lượt, dữ liệu, máy chủ | Chết hết, tự chơi lại, giữ hoặc xóa trên dữ liệu tạm, khôi phục giữa giao dịch, kết nối lại. T01, T07–T13, T17, T23–T29 |
| Giao diện, tài nguyên | Thực sự mở và thao tác, kiểm tra nhiều độ phân giải, chữ, che khuất, thu phóng và trạng thái lỗi. Ghi ảnh khi hữu ích |
| Tối ưu hoặc thay phụ thuộc | Cùng dữ liệu, phiên bản môi trường, tải và thời lượng. Kiểm tra tính đúng trước khi so chi phí. Đo cả trường hợp xấu |

## Cách đo cho thế giới chạy liên tục

1. Chốt seed, số người, số đoàn, vùng đang tải, lịch sử, lệnh mẫu, cấu hình và máy đo. Ghi điều kiện không có kết nối, có camera đứng yên và chuyển vùng liên tục. Dùng dữ liệu giả lập riêng.
2. Đo bản gốc và bản mới cùng cách. Tách làm nóng khỏi đo chính. Chạy lặp khi có dao động, ghi số mẫu, đơn vị, trung vị, phân vị 95 nếu đủ dữ liệu, giá trị xấu nhất và sai lệch. Không kết luận chỉ dựa trên một lần chạy.
3. Tùy phần, đo CPU, RAM đỉnh và sau thu hồi, độ trễ bước mô phỏng, độ lệch đồng hồ, thời gian khung hình, ghi và phục hồi, dung lượng lịch sử, thời gian kết nối lại. Nêu giới hạn của phép thử. Không đặt ngưỡng giả khi chưa có cơ sở.
4. Kiểm tra tổng người và hàng, thứ tự sự kiện quan trọng, thời điểm kết thúc lượt, trùng lệnh, rò thông tin. Không lấy việc bỏ cập nhật vùng xa, dừng AI khi không có kết nối hay giảm tính đúng làm tối ưu.
5. Chọn giữ, sửa hoặc bỏ thay đổi. Nếu không đo được thì ghi rõ “chưa đo”, lý do và lệnh cần chạy. Lưu số liệu gọn dưới reports/evidence theo mã, dẫn từ báo cáo.

## Điều kiện bàn giao

Đọc lại phần sửa, chạy kiểm thử liên quan, ghi lệnh và kết quả kể cả lỗi, dừng tiến trình tạm do mình tạo, kiểm tra không tác động dịch vụ hiện hữu. Báo cáo phải cho biết người tiếp theo nên mở tệp nào, kiểm tra gì, tiếp tục ở đâu. Một ca trong tài liệu thiết kế chỉ được coi đã kiểm chứng khi có bằng chứng chạy đúng với bản đang xét.
