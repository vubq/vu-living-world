# 0002 · Công nghệ cho web, máy chủ tại chỗ và ESP32-P4

> **Cập nhật theo [quyết định 0003](0003-web-pc-mobile.md).** Toàn bộ nội dung liên quan đến ESP32-P4 dưới đây chỉ còn giá trị lịch sử. Phạm vi hiện hành gồm web trên PC và mobile cùng máy chủ tại chỗ.

15/12/2026 · 15:12 UTC+7 · Codex · [Nhiệm vụ VLW-20261215-151123-0658b5](../../reports/2026/VLW-20261215-151123-0658b5.md) · **Đề xuất cho P01, chờ thử nghiệm**

Yêu cầu đã xác định là chơi trên web, đẹp và mượt, chạy máy chủ trên máy Ubuntu hiện tại. ESP32-P4 cảm ứng là tùy chọn. Ưu tiên bản web khi có xung đột. Các con số về tải, dân số và FPS bên dưới là mục tiêu thử. Chưa có mã game để đo.

## 1. Máy chủ đích

Kiểm tra tại máy bằng `lscpu`, `free -h`, `df -hT .`, `lspci`, `vmstat 1 3` và hồ sơ dịch vụ. Ubuntu 24.04.5 LTS, i5-10300H 4 nhân vật lý và 8 luồng, RAM hệ điều hành nhận khoảng 15 GiB, khoảng 12 GiB khả dụng lúc xem. NVMe còn khoảng 310 GiB trên phân vùng dự án. Có Intel UHD và GTX 1650 Ti Mobile. Hai mẫu một giây cho CPU nhàn 94% và 93%. Máy dùng chung, mẫu ngắn không dự báo được tải cao điểm, nhiệt hay mức tiêu thụ điện cả ngày.

Máy phù hợp để thử máy chủ cá nhân. Chưa có căn cứ để hứa hẹn số NPC tối đa hoặc yêu cầu nâng cấp. Khi chơi từ thiết bị khác, tốc độ vẽ phụ thuộc GPU thiết bị đó. Máy chủ chạy mô phỏng không cần vẽ. Nếu chơi ngay trên máy chủ, đo thêm trường hợp trình duyệt và server tranh tài nguyên.

**Cảnh báo.** Đã xác minh lại [hiện trạng cũ](../STATUS.md). Phiên kiểm tra thấy PID 1377 hoạt động với tệp thực thi đã bị xóa và listener 127.0.0.1:8795. Không thay dịch vụ hoặc chiếm cổng này. Dùng môi trường thử độc lập. Khi đã đủ điều kiện vận hành, dự kiến dùng systemd cho một tiến trình máy chủ riêng với dữ liệu tách khỏi mã, tự lưu và quy trình thử khôi phục. Để thời gian liên tục, máy phải còn chạy và không ngủ.

## 2. Đề xuất kiến trúc

| Nơi | Công nghệ đề xuất | Trách nhiệm |
|---|---|---|
| apps/server | Rust stable, Cargo workspace, Tokio, Axum | HTTP, WebSocket, nhận lệnh, quản lý kết nối. Cố định phiên bản khi làm nguyên mẫu. |
| packages/simulation | Rust, thử bevy_ecs độc lập cho dữ liệu cư dân đang hoạt động | Mô phỏng theo bước cố định, lịch sự kiện thưa, chỉ mục không gian, trạng thái vùng. |
| packages/ai | Rust, chấm điểm lựa chọn, máy trạng thái, kế hoạch theo mẫu | Phát ý định qua cùng danh sách hành động với người chơi. Không gọi mô hình ngôn ngữ trong vòng lặp. |
| packages/persistence | rusqlite, SQLite WAL trên NVMe, một luồng ghi | Giao dịch, mốc trạng thái theo vùng, sự kiện, lịch sử lượt và khóa chống xử lý trùng. |
| packages/protocol | Protobuf, WebSocket nhị phân | Hợp đồng có phiên bản, sinh kiểu cho Rust và TypeScript. JSON cho nội dung cấu hình dễ đọc. |
| apps/client | TypeScript, Vite, PixiJS v8 với WebGL2, Svelte cho bảng điều khiển | Trình duyệt vẽ tại chỗ, camera và thao tác phản hồi ngay. Hỗ trợ chuột và cảm ứng. |
| Thiết bị phụ nếu có | ESP-IDF, LVGL 9, C/C++, Nanopb, PPA khi đo thấy lợi | Bản đồ chiến lược và lệnh cảm ứng. Không là phụ thuộc bắt buộc của bản web. |

Dùng [Tokio](https://docs.rs/tokio/latest/tokio/) và [WebSocket của Axum](https://docs.rs/axum/latest/axum/extract/ws/) cho I/O. Để mô phỏng chạy trên luồng điều phối riêng. Khởi đầu với một luồng cập nhật trạng thái, một hàng ghi dữ liệu, giới hạn số tác vụ tính toán nền. Chỉ mở rộng tính song song cho công việc độc lập sau khi đo. [bevy_ecs](https://docs.rs/bevy_ecs/latest/bevy_ecs/) là ứng viên để gom dữ liệu cá thể theo thành phần. Không cần kéo bộ dựng hình của engine lên server. Kiểm tra thứ tự xử lý và tái hiện, đặc biệt khi chạy song song.

## 3. Những lựa chọn đã so sánh

| Quyết định | Lựa chọn khác | Lý do ưu tiên và khi xem lại |
|---|---|---|
| Rust cho mô phỏng | Go với cấu trúc dữ liệu gọn và cùng lịch sự kiện | Rust cho phép kiểm soát cấp phát và bố trí dữ liệu trong vòng lặp dài. Go đáng dùng nếu cùng đạt yêu cầu độ trễ với chi phí triển khai, sửa và kiểm thử thấp hơn. Chưa có phép đo để nói Rust nhanh hơn ở game này. |
| PixiJS cho bản đồ, DOM cho giao diện | Godot 4 xuất web | Mục tiêu chính là bản đồ 2D vô hạn, nhiều bảng và cập nhật theo vùng. Có thể chủ động tổ chức việc vẽ và đo trên trình duyệt. Godot đáng thử khi cần trình biên tập cảnh hoặc bản cài native. Bản web Godot phụ thuộc [WebAssembly và WebGL 2](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html). |
| WebGL2 làm mặc định | WebGPU | [PixiJS khuyến nghị WebGL cho production](https://pixijs.com/8.x/guides/components/renderers). Thử cùng cảnh trên GPU thật trước khi đổi. |
| SQLite cục bộ | PostgreSQL | Một thế giới cá nhân với một nơi ghi phù hợp cấu hình gọn. Xem lại nếu cần nhiều tiến trình ghi đồng thời hoặc đọc lịch sử gây nghẽn dù đã tối ưu chỉ mục và checkpoint. |
| Client P4 riêng, làm sau | Phát luồng hình từ máy chủ hoặc ép toàn game theo cấu hình P4 | Giữ GPU máy chủ rảnh, tránh chi phí mã hóa hình liên tục và tránh hạ yêu cầu web. Nếu cần nguyên hình ảnh và toàn bộ thao tác web trên màn nhỏ, ưu tiên điện thoại hoặc máy tính bảng. |

## 4. Những điểm quyết định độ mượt

- **Tách ba nhịp.** Bắt đầu đo với server 20 bước/giây thực, gửi thay đổi cho vùng gần 10 lần/giây, trình duyệt vẽ theo màn hình với mục tiêu 60 FPS. Mỗi bước 50 ms thực tương ứng 18 giây lịch game. Không tính lại nhu cầu, tìm đường và quyết định của mọi cư dân mỗi bước. L11–L12 giữ nguyên. Cử động và camera dùng thời gian hiển thị riêng.
- **Bản đồ mở rộng theo nhu cầu.** Chia bản đồ thành vùng có tọa độ nguyên. Sinh nền từ hạt giống thế giới, tọa độ và phiên bản thuật toán. Lưu phần đã thay đổi và trạng thái cần giữ. Dùng bộ nhớ đệm có giới hạn, nạp trước vùng theo hướng di chuyển. Tách phạm vi hiển thị khỏi phạm vi mô phỏng chi tiết để người chơi kéo bản đồ xa không buộc mọi phe tính lại hành vi.
- **Khi không có người xem.** Giữ đầy đủ đồng hồ và hậu quả. Giảm công việc đóng gói dữ liệu cho giao diện. Xử lý vùng xa theo lịch việc đến hạn. Zoom và kết nối không được làm thay đổi kết quả. Vật tư, đoàn, lịch sử và cá nhân đã có danh tính vẫn được bảo toàn.
- **Đồ họa.** Cảnh gần dùng nhân vật ghép lớp, bóng tiếp xúc, nước chuyển động và ánh sáng theo ngày đêm. Gom ảnh vào atlas, tách địa hình tĩnh theo vùng khỏi sprite động và vẽ lại lớp thay đổi. Kiểm tra biên nước, đường và cây khi zoom. Tầm quốc gia thay sprite nhỏ bằng biểu tượng và mật độ. Không cập nhật hàng nghìn phần tử DOM mỗi khung. Thử lọc điểm ảnh và căn chỉnh ở bước vẽ, giữ camera nội suy để tránh giật. [Gợi ý của PixiJS](https://pixijs.com/8.x/guides/concepts/performance-tips).
- **Phản hồi lệnh.** Khi chạm, chọn và vẽ đường dự kiến ngay tại client, đánh dấu chờ xác nhận. Server quyết định tính hợp lệ và kết quả. Chỉ gửi vùng nhìn thấy đã lọc theo phe, kèm phiên bản và mốc dữ liệu. Nội suy vị trí giữa hai lần nhận. Giới hạn hàng chờ từng kết nối vì [WebSocket trình duyệt không tự điều tiết khi nhận quá tải](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket). Gộp cập nhật vị trí cũ, đồng bộ lại khi mất mốc. Không bỏ lệnh, xác nhận hoặc lịch sử quan trọng.
- **Giao thức.** Một tệp mô tả có thể sinh mã cho [Rust với Prost](https://docs.rs/prost/latest/prost/), [TypeScript với Protobuf-ES](https://github.com/bufbuild/protobuf-es) và [C với Nanopb](https://jpa.kapsi.fi/nanopb/). Không gửi toàn thế giới. Minh họa với 20 byte cho một cập nhật vị trí và 10 đợt/giây, gửi 1.000 đối tượng cần 200 kB/s, gửi 100 đối tượng thay đổi cần 20 kB/s. Kích thước thật tùy nội dung và chi phí giao thức.
- **Lưu trữ.** Chạy một bên ghi, gom giao dịch, giới hạn xếp hàng, tách checkpoint khỏi vòng mô phỏng. Đo thời gian phục hồi và dung lượng mỗi năm game. Dùng thư viện SQLite có bản sửa lỗi [WAL-reset](https://www.sqlite.org/wal.html#the_wal_reset_bug), ví dụ từ 3.51.3 hoặc bản có vá tương ứng. Kiểm tra phiên bản thực do ứng dụng liên kết. Sao lưu nhất quán và thử phục hồi trên bản sao.

## 5. ESP32-P4 nên tham gia tới đâu?

Máy có hồ sơ P4 CB V3.2 và P4 Ultra. Chưa xác định mạch đích. Ví dụ sau dùng hồ sơ **P4 CB V3.2** của VeeTeeOS, màn 720 × 1280 RGB565, 32 MiB PSRAM. Đây là tham chiếu từ mã và tài liệu, chưa thử trực tiếp trên mạch.

Một ảnh toàn màn hình chiếm 1.843.200 byte, hai bộ đệm khoảng 3,52 MiB. Nếu truyền ảnh thô 30 lần/giây sẽ cần khoảng 442 Mbit/s trước overhead. Đây là phép tính ảnh thô, không phải lưu lượng bắt buộc cho client vẽ tại chỗ hoặc tốc độ đo Wi-Fi.

Chỉ thử sau khi web đạt mục tiêu. Làm một ứng dụng cảm ứng riêng dùng [LVGL với ESP-IDF](https://components.espressif.com/components/espressif/esp_lvgl_port), tái sử dụng dữ liệu theo vùng và lệnh của server. Lưu ảnh bản đồ nền ở thiết bị, cập nhật ô thay đổi và biểu tượng, thử [PPA để co giãn, ghép và tô vùng](https://docs.espressif.com/projects/esp-idf/en/stable/esp32p4/api-reference/peripherals/ppa.html). Thử xem kho, cảnh báo, chọn nhóm, giao việc và đổi chính sách. Máy chủ vẫn giữ đủ hành động theo L09–L10. Nếu P4 chỉ có một phần giao diện, ghi rõ là thiết bị phụ. Chưa cam kết bản chơi đầy đủ trên P4.

## 6. Tiêu chí ra quyết định

| Mục tiêu đề xuất | Kịch bản xác minh trước khi chốt |
|---|---|
| Web 60 FPS ở 1080p, 95% khung hình không quá 20 ms | Dùng thiết bị thực, ghi rõ GPU trình duyệt, thử cảnh rừng, nước, làng đông, kéo zoom qua biên vùng, mở giao diện và tự lưu. Ghi cả khung chậm nhất và phân vị 99. |
| Máy chủ 20 bước/giây, mục tiêu p95 dưới 25 ms/bước, không tích lũy trễ | Từ 12 người lên 1.000 rồi 10.000 cư dân toàn thế giới, tách số hiện diện trong vùng chi tiết. Thử có và không có client, cùng đầu vào. Đây là bậc tải thử. |
| RAM tiến trình server ban đầu hướng đến dưới 2 GiB ở cảnh chuẩn | Ghi CPU, RAM, ghi đĩa, điện năng nếu đo được và độ trễ dưới tải dùng chung. Theo dõi đi xa, quay lại, chạy qua đêm và phục hồi. |
| P4 tùy chọn, thử bản đồ 20–30 FPS và p95 chạm đến phản hồi tại chỗ dưới 100 ms | Đo trên đúng mạch, kiểm tra PSRAM, mạng, độ trễ, mất kết nối. So web và server khi bật và tắt P4. Tạm bỏ nếu ảnh hưởng mục tiêu web, cần thay luật hoặc tốn quá nhiều công duy trì. |

## 7. Phạm vi chưa thực hiện

Tư vấn và khảo sát tài nguyên. Chưa tạo nguyên mẫu, chưa đo FPS hay tải mô phỏng, chưa cài gói, chưa đổi server, firmware hoặc dữ liệu. P01 còn mở ở mức đánh giá. Ghi số đo theo [mẫu hiệu năng](../templates/PERFORMANCE.md) khi triển khai. Có thể đổi phương án bằng hồ sơ tiếp theo mà không di chuyển bản lưu hoặc thay dịch vụ hiện hữu.
