# Đối chiếu sa bàn v22 và v23

| [Trước](v22.png) | [Sau](v23.png) |
|---|---|
| ![v22](v22.png) | ![v23](v23.png) |

[Xem cận cảnh](detail.png) · [Xem ban đêm](night.png) · [Xem chuyển động 8 giây](motion.mp4)

Hai ảnh lấy trực tiếp từ canvas WebGL, seed 202617, lục địa 44×28, 12 bước 50 ms, góc ngang 0,21π, góc nâng 0,74 rad, tâm (19,5 / 0,56 / 7,5), zoom 1,24 và pixel 2×. Khung Chromium 1440×900, canvas 1088×574. Bố trí công trình thay đổi do khoảng chừa mái và ô cản. Ảnh cận cảnh và đêm dùng pixel 1×. Clip quay camera từ cùng sa bàn, xuất tuần tự 192 khung ở bước 1/24 giây để kiểm tra tư thế và khớp. Tốc độ phát clip không đo FPS của thiết bị.

Để đối chiếu bản mới, mở [sa bàn](http://127.0.0.1:8794/#world) với seed trên, bấm Về thành phố, kéo chuột phải để xoay, thử 1× Chi tiết và Đêm trăng. Nhịp đi và vị trí tức thời có thể khác khi chạy trực tiếp. Ca tự động dùng `node --test tests/unit/demo-motion.mjs`.
