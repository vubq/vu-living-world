# Bảng việc phát triển

[Hiện trạng](STATUS.md) · [Nhiệm vụ đang mở](../CURRENT-WORK.md) · [Lộ trình dài hạn](../docs/08-lo-trinh-va-kiem-thu.md)

Thứ tự đề xuất cho bản thử khởi đầu với một nhóm 12 người ở điểm ngẫu nhiên và ít nhất một phe AI khác. Ưu tiên yêu cầu hiện tại của người dùng. Bảng này không tự giao việc hoặc cho phép triển khai. Khi nhận mục, liên kết mã báo cáo vào cột cuối, ghi phụ thuộc thay đổi. Chỉ đánh dấu hoàn thành khi có bằng chứng. Có thể chia nhiều nhiệm vụ cho một mục.

| Mã | Phụ thuộc | Kết quả cần có | Kiểm chứng | Trạng thái |
|---|---|---|---|---|
| P00 | Không | Khung làm việc và cơ chế tiếp quản | Thử với hai tên AI, phát hiện tệp chưa báo cáo, giữ được sổ tay | Đã thiết lập · [Báo cáo](../reports/2026/VLW-20261215-145846-a716.md) |
| P01 | P00 | Xác nhận công nghệ cho [web PC, mobile, máy chủ](decisions/0003-web-pc-mobile.md) và [đồ họa HD-2D Nhẹ · 100% pixel](decisions/0004-do-hoa-hd2d-nhe-va-tai-nguyen-pixel-toan-dien.md) bằng nguyên mẫu độc lập với dịch vụ cũ | Dựng Vertical Slice WebGL2 (4 bộ asset `chr001..crt004`, nhà/cây có mask `emissive`/`snow`/`built`, ngày/đêm, tuyết/mưa pixel, nước, Bloom, X-Ray, UI 9-slice + font pixel tiếng Việt responsive), đo FPS/RAM trên PC và mobile | [Tư vấn](../reports/2026/VLW-20261215-151123-0658b5.md) · [Chốt phạm vi](../reports/2026/VLW-20261215-152002-d82cb4.md) · [Chốt đồ họa HD-2D](../reports/2026/VLW-20261216-214548-abb955.md) · Chờ đo nguyên mẫu |
| P02 | P01 | Đồng hồ và mô phỏng chạy không cần kết nối | T24–T26, T28. Dùng đồng hồ kiểm thử độc lập, phân biệt phép thử thời gian thực | Chưa làm |
| P03 | P02 | Danh tính, hai phe, sinh tồn, kho và thao tác chung | T02–T04, T18–T22. AI tự chủ, người chơi ưu tiên, không trùng vật tư | Chưa làm |
| P04 | P02–P03 | Lượt, tự lưu, phục hồi và chuyển thế giới | T01, T07–T14, T17, T23, T27–T29 trên dữ liệu thử độc lập | Chưa làm |
| P05 | P02–P03 | Vùng theo seed, lưu thay đổi và thông tin theo phe | T05, T15. Qua biên âm và tái hiện khi camera ở xa | Chưa làm |
| P06 | P03–P05 | Client web HD-2D Nhẹ (100% pixel art gồm UI 9-slice & font tiếng Việt) và hai hướng phát triển | T06, T16. Thử cùng chức năng bằng chuột, bàn phím trên PC và cảm ứng trên mobile (`1440×900` & `390×844` không cắt chữ). Kiểm tra hiệu ứng ngày/đêm, 4 mùa/tuyết/mưa, xây dựng, X-Ray, lệnh, phản hồi và kết nối lại | Chưa làm |
| P07 | P06 | Bản thử có thể đánh giá qua nhiều thế hệ | Đối chiếu toàn bộ T01–T29, đo tải và ghi lỗi có thể tái hiện | Chưa làm |

## Khi được giao bắt đầu P01

Đọc cảnh báo trong [STATUS](STATUS.md), chương [07](../docs/07-kien-truc-va-luu.md), [08](../docs/08-lo-trinh-va-kiem-thu.md) và [12](../docs/12-thoi-gian-va-may-chu.md). Đo trình duyệt trên PC và mobile, ghi rõ thiết bị, độ phân giải và tài nguyên máy chủ. Nếu thử tải, dùng cùng seed, số người, số vùng, thời lượng và phép kiểm tra tính đúng. Khởi đầu bằng tiến trình cục bộ không mở cổng và dữ liệu mẫu. Chọn dựa trên kết quả, chi phí bảo trì và lệnh mà AI khác tái hiện được.
