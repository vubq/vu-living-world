---
name: vlw-world-regions
description: Triển khai hoặc kiểm tra thế giới vô hạn theo seed, tọa độ âm, đường nối vùng, tải lại vùng xa và tầm nhìn theo phe của VuLivingWorld. P05, T05, T14, T15, T17.
---

# Sinh vùng và lịch sử bản đồ

Đọc [thế giới vô hạn](../../docs/04-the-gioi-vo-han.md). Tách nền sinh ban đầu, thay đổi đã ghi, dữ kiện mà từng phe biết và phần đang vẽ.

1. Với chiều rộng vùng W dương, tính chỉ số vùng bằng chia lấy sàn, vị trí cục bộ bằng x trừ chỉ số vùng nhân W. Kiểm tra cả hai trục ở −W−1, −W, −1, 0, W−1, W. Với W thử bằng 64, −1 phải cho vùng −1 và ô 63. Kiểm tra ghép địa chỉ ngược ở khoảng cách xa.
2. Giữ seed, tầng, phiên bản bộ sinh và mốc lịch. Mở vùng A rồi B, B rồi A và mở xen kẽ. So nền theo tọa độ, điểm nối sông, đường và thực thể vượt biên. Không để thứ tự tải hoặc camera tiêu thụ ngẫu nhiên của mô phỏng xã hội.
3. Khai thác tài nguyên, dựng công trình qua biên, đưa đoàn hàng đi khỏi vùng. Ghi bền vững, giải phóng vùng, để lịch tiến, tải lại. So với lần chạy đối chứng luôn tải. Đối chiếu tồn kho, trữ lượng sau tái sinh hợp lệ và định danh duy nhất của công trình.
4. Cho hai phe nhận tin khác thời điểm. Kiểm cả phản hồi gửi tới client và giao diện sau chuyển lượt. Một vùng đã vẽ không tự cấp thông tin mới cho phe khác.

Ghi seed, kích thước thử, trình tự mở, vị trí đường nối và mốc lịch đầu tiên sai. Khi dùng thời gian mô phỏng dài, ghi phương pháp tạo dữ liệu thử.
