# Sa bàn 3D pixelated v24.2 · 18/12/2026

[Video 8 giây](v24.mp4) gồm 5 giây tiến vào làng và 3 giây ở mức 100.000 người. Video lấy trực tiếp từ canvas với bước cố định 1/24 giây. Dùng bảng đo bên dưới để đánh giá tốc độ thực.

| Góc xem | Bản cũ | Bản mới |
|---|---|---|
| Làng 2,15× | [v23](village-v23.png) | [v24.2](village-v24.png) |
| Người 5,8× | [v23](people-v23.png) | [v24.2](people-v24.png) |
| Rừng 3× | [v23](forest-v23.png) | [v24.2](forest-v24.png) |

Ảnh cùng góc, cùng hạt giống và cùng mức pixel 1×. Đặt camera qua mã để vượt giới hạn zoom 2,6× của v23 ở hai góc cận. [Làng lúc chiều](dusk-v24.png).

## Nhịp khung hình trong demo

Chrome 158 headless, ANGLE OpenGL trên Intel UHD CML GT2, cửa sổ 1440×900. Canvas 1088×574, chế độ tự động dùng bộ đệm 544×287 ở 1,24× và 1088×574 ở 4,7×. Mỗi hàng bỏ 30 nhịp đầu, đo 300 khoảng giữa các callback requestAnimationFrame, xấp xỉ 5 giây. P95 là thời gian mà 95% số khung không vượt quá. Hai cột cuối là trung vị riêng cho người thường, ngoài ra còn 6 Long Tộc và 2 rồng.

| Dân số | Camera | FPS TB | P95 ms | Chậm nhất ms | Trong vùng xét | Vẽ đại diện |
|---:|---|---:|---:|---:|---:|---:|
| 1.000 | Đứng | 60,02 | 18,1 | 20,0 | 492 | 492 |
| 1.000 | Lia | 60,01 | 17,7 | 19,1 | 491 | 491 |
| 1.000 | Cận | 60,01 | 17,5 | 19,2 | 48 | 48 |
| 100.000 | Đứng | 59,80 | 22,2 | 37,0 | 51.914 | 1.101 |
| 100.000 | Lia | 59,78 | 22,4 | 30,2 | 52.787 | 1.066 |
| 100.000 | Cận | 60,06 | 22,7 | 30,8 | 5.349 | 122 |

Toàn bộ cư dân vẫn được cập nhật di chuyển. Lọc theo camera và chọn đại diện theo ô khi quá đông làm giảm số hình cần vẽ. Đây là thử nghiệm ngắn trên một GPU với hành vi đi lại trong demo. Chưa đo AI đầy đủ của game, tốc độ trình bày thực trên màn hình, tải lâu dài hay GPU điện thoại. [Mẫu đo trực tiếp](live.jsonl).

## Đối chứng cùng bước mô phỏng

Chỉ dùng người thường, hạt giống 202617, 8 khung làm nóng rồi 40 khung mỗi chế độ, bước mô phỏng 50 ms. Mỗi khung đọc lại một pixel từ GPU để đợi vẽ xong nên thời gian này khác nhịp trình duyệt bên trên. Các số dưới đây là trung vị toàn khung và số lệnh vẽ.

| Bản | Dân số | Đứng ms | Lệnh vẽ | Lia ms | Lệnh vẽ |
|---|---:|---:|---:|---:|---:|
| v23 | 1.000 | 47,3 | 8.483 | 49,5 | 8.479 |
| v24.2 | 1.000 | 20,2 | 78 | 24,6 | 82 |
| v24.2 | 100.000 | 22,6 | 78 | 20,7 | 82 |

Tổng kiểm vị trí 1.000 người trùng giữa hai bản ở cả hai góc (615264796 và 612752034). Bỏ qua tải 100.000 trên v23 do bản đó tạo riêng bộ khớp cho từng người. [Số liệu v23](v23.jsonl) và [v24.2](v24.jsonl) ghi từng bộ ba trung vị, P95 và cực đại. [Cách đo lại](../../../tests/performance/README.md).
