---
name: vlw-web-controls
description: Đánh giá tính tương đương của thao tác PC và mobile, camera, chọn nhóm, HUD, phản hồi lệnh và kết nối lại cho bản web VuLivingWorld. P06, T02, T06, T16, T18–T22 và T29.
---

# Thao tác web trên PC và cảm ứng

Đọc [phạm vi web](../../project/decisions/0003-web-pc-mobile.md) và [điều khiển](../../docs/02-dieu-khien.md). Dùng cùng trạng thái thử và cùng chủ thể cho từng đường thao tác.

- Lập bảng theo hành động, gồm đường chuột hoặc bàn phím, đường cảm ứng, tham số gửi đi, phản hồi trên màn hình và kết quả máy chủ. Bao phủ chọn nhóm, giao lệnh, sửa, hủy, tiếp quản, trả tự quản và mở lại sau mất mạng.
- Thử chạm một người trong đám đông, kéo bản đồ qua một nhóm, chụm hai ngón gần nút lệnh, nhấc một ngón trước và hủy cử chỉ giữa chừng. Kiểm tra số lệnh gửi đi. Di chuyển camera không được vô tình giao việc hoặc thay đổi trạng thái thực.
- Kiểm chức năng chỉ xuất hiện khi rê chuột, nhấp phải, kéo hoặc dùng phím tắt. Thử màn hình hẹp, xoay máy, phóng chữ và dùng bàn phím. Đối chiếu vùng bấm, tiêu điểm, phần bị che và lý do lệnh bị chặn.
- Ngắt kết nối sau gửi và trước xác nhận. Kiểm chỉ báo dữ liệu cũ, lấy lại trạng thái máy chủ, không gửi lệnh cũ sang lượt mới. Một thay đổi ở giao diện chưa chứng minh máy chủ đã thi hành.

Dùng [Playwright](../playwright/SKILL.md) khi cần trình duyệt và [accessibility](../accessibility/SKILL.md) khi kiểm tra khả năng tiếp cận. Ghi rõ máy thật, giả lập cảm ứng hay chỉ đổi độ rộng cửa sổ.
