# Web duyệt 3D và map demo

[Mở thư viện](http://127.0.0.1:8794/) · [Map demo](http://127.0.0.1:8794/#world) · [Kho tài nguyên](../assets/README.md)

Thư viện có 34 mẫu theo 8 nhóm. 28 mẫu đã dùng trên demo và 6 mẫu thử riêng. Chọn nhóm, lọc theo loại hoặc tìm theo tên và mã. Kéo để xoay, cuộn để phóng. Thử [nhà dân](http://127.0.0.1:8794/#asset/bld001) rồi chọn **Bộ phận** để xem riêng mái. **Góc sa bàn** và **Ánh sáng** phục vụ đối chiếu với cảnh. Bóng và gió còn phụ thuộc vị trí và các vật lân cận. Cư dân có thêm hai mức chi tiết đám đông.

**Độ mịn Pixel** có mức tự động và 1× đến 4×. Thư viện mặc định 1× và lưu riêng với map. Web chỉ dùng để xem và thử mẫu; trao đổi thay đổi trực tiếp với chủ dự án.

Nút **Map demo** mở sa bàn để xem các mẫu đang có trong cảnh. Web không có luồng gửi góp ý, duyệt hoặc xuất phiếu. Việc lựa chọn nội dung cho game được thực hiện riêng, ngoài demo.

## Chạy từ gốc dự án

Thư mục `demo-web/` ở gốc dự án là bản chạy hiện tại.

Kiểm tra [cảnh báo dịch vụ](../project/STATUS.md). Máy dự án có dịch vụ người dùng `vlw-asset-demo.service` trên 127.0.0.1:8794. Không khởi tạo thêm máy chủ trên cổng đang dùng.

```bash
systemctl --user status vlw-asset-demo.service
CARGO_HOME="$PWD/demo-web/.cache/cargo" cargo build --locked --release --manifest-path demo-web/rust-server/Cargo.toml
./demo-web/rust-server/target/release/vlw-asset-demo
```

Có thể dùng `node demo-web/server.mjs` thay cho Rust. Hai máy chủ đọc `public/` và ánh xạ `/files/` tới `../assets/source/`. Đường dẫn con `/assets/` giữ nguyên. [Kiểm thử](../tests/README.md).

`public/world-gen.js` giữ mô phỏng demo, `world3d.js` giữ địa hình, nước và bố trí cảnh. `public/library.js` và `studio.js` hiển thị kho. `releases.js` đọc danh sách mẫu để hiển thị trên sa bàn. Chỉ sửa mẫu ở [nguồn 3D](../assets/source/README.md).
