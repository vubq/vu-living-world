# Ứng dụng người chơi

Phát triển [một bản web đầy đủ trên PC và mobile](../../project/decisions/0003-web-pc-mobile.md) theo kiến trúc đồ họa [HD-2D Nhẹ và tài nguyên pixel 100% toàn diện](../../project/decisions/0004-do-hoa-hd2d-nhe-va-tai-nguyen-pixel-toan-dien.md). Mọi lệnh dùng chuột hoặc phím tắt đều cần cách thực hiện bằng cảm ứng. Bố cục HUD tự thích ứng theo diện tích màn hình (PC `1440×900` và mobile dọc `390×844` không cắt hay chồng chữ).

- **100% tài nguyên pixel art:** Cảnh thế giới render trên lưới pixel nguyên (`2× / 3× / 4× / 6×`, `Nearest-Neighbor`), nhân vật/đơn vị snap tọa độ chân vào pixel nguyên; toàn bộ khung bảng điều khiển (9-slice pixel), nút, thanh chỉ số, biểu tượng, con trỏ và **font chữ pixel tiếng Việt** đều là pixel art đồng bộ.
- **Hiệu ứng HD-2D Nhẹ:** Chu kỳ ngày/đêm gắn lịch máy chủ (4 phút/ngày), bóng đổ động, Bloom có chọn lọc cho cửa sổ đêm/lửa/phép, công trình mọc dần khi xây dựng (`built 0..1`) + khói/cháy, chuyển sắc 4 mùa, phủ tuyết mùa Đông (`uSnow`), mưa/tuyết/sét khóa lưới pixel, mặt nước động shader, sương mù tầm nhìn và X-Ray caro khi nhân vật bị che khuất. Cho phép giảm hoặc tắt hiệu ứng trên máy yếu mà vẫn đọc đủ trạng thái.

Nhận trạng thái đã lọc, hiển thị bản đồ, chọn người, gửi lệnh, báo tin và kết nối lại. Không quyết định số dư, thời gian hay kết quả lệnh.

Hiện dữ liệu cũ khi mất kết nối, nhận trạng thái mới khi kết nối lại. Thử cả điều khiển và quan sát.

[Quy tắc chung](../../AGENTS.md) · [Sơ đồ thư mục](../../project/STRUCTURE.md)
