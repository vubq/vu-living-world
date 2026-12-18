# Hồ sơ quyết định kỹ thuật

Dùng khi quyết định ảnh hưởng dài hạn đến công nghệ, định dạng dữ liệu, tương thích, chi phí hay ranh giới mô-đun. Đặt tên `NNNN-ten-ngan.md`. Chọn số trống sau khi đọc lại thư mục. Sao mẫu [quyết định](../templates/DECISION.md), dẫn mã nhiệm vụ và thêm vào bảng này. Khi đổi hướng, tạo hồ sơ mới liên kết hồ sơ bị thay thế, giữ lý do cũ. Trạng thái “đề xuất” không đồng nghĩa được duyệt.

| Mã | Tình trạng | Quyết định |
|---|---|---|
| [0001](0001-khung-va-ban-giao.md) | Áp dụng cho khung hiện tại | Tách trách nhiệm, giữ sổ công việc trên đĩa và chưa khóa engine |
| [0002](0002-cong-nghe-web-server-p4.md) | Đề xuất · P01 · Phần thiết bị được thay bởi 0003 | Máy chủ Rust tại chỗ và web PixiJS, chờ đo |
| [0003](0003-web-pc-mobile.md) | Áp dụng | Một bản web đầy đủ cho PC và mobile. Chơi từ xa trên thiết bị khác là hướng riêng ngoài dự án hiện tại. |
| [0004](0004-do-hoa-hd2d-nhe-va-tai-nguyen-pixel-toan-dien.md) | Phần góc nhìn/tỷ lệ/viền được thay bởi 0005 | Đồ họa HD-2D Nhẹ (WebGL2, tài nguyên 100% pixel cả UI & font tiếng Việt, ngày/đêm, 4 mùa, tuyết/mưa, Bloom, X-Ray). |
| [0005](0005-isometric-2-1-chi-tiet-cao-va-paper-doll.md) | Áp dụng | Chuyển chuẩn đồ họa sang **Isometric 2:1 chi tiết cao** (`tile 64×32`, người `~22×36` trong ô `48×48`, rồng `128–160px`), **Colored Dark Outline**, **Layered Paper-Doll Spritesheet** và **Hybrid 4 hướng chéo (`2→4`) / 8 hướng khí tài & rồng (`5→8`)**. |
