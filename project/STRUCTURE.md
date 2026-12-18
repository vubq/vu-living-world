# Sơ đồ thư mục và trách nhiệm

[Điểm bắt đầu](../AGENTS.md) · [Hiện trạng](STATUS.md) · [Chất lượng](QUALITY.md)

Đây là ranh giới trách nhiệm ban đầu. Một thư mục không buộc phải là một tiến trình hoặc một gói phần mềm độc lập. Khi đã chọn công nghệ, dùng cấu trúc chuẩn của công nghệ bên trong từng vùng. Chỉ chuyển đường dẫn khi có lý do rõ, đồng thời sửa liên kết, lệnh kiểm tra và báo cáo.

| Đường dẫn | Đặt gì ở đây | Quy tắc chính |
|---|---|---|
| [apps/server](../apps/server/README.md) | Khởi động thế giới, nhận lệnh, vòng đời kết nối | Một nguồn thời gian và một bên ghi trạng thái mỗi thế giới |
| [apps/client](../apps/client/README.md) | Nhập lệnh, camera, bản đồ, giao diện, hoạt ảnh | Không tự quyết định trạng thái thật hoặc biết bí mật phe khác |
| [packages/simulation](../packages/simulation/README.md) | Thời gian, hành động, địa hình, thực thể, xã hội, lịch sử | Một đường thi hành lệnh cho AI và người chơi |
| [packages/ai](../packages/ai/README.md) | Ra quyết định và tự quản theo cấp | Chỉ phát ý định theo dữ kiện được biết |
| [packages/protocol](../packages/protocol/README.md) | Hợp đồng dữ liệu giữa các thành phần | Mã lệnh ổn định, kiểm tra phiên bản, tránh xử lý lặp |
| [packages/persistence](../packages/persistence/README.md) | Lưu, phục hồi, chuyển lượt, chuyển đổi định dạng | Dữ liệu thử tách riêng, bảo toàn quyền và lịch sử |
| [data](../data/README.md) | Cấu trúc dữ liệu, định nghĩa, kịch bản | Nội dung có thể đọc và kiểm tra tự động |
| [skills](../SKILLS.md) | Kho nguồn duy nhất của cả 25 skill phát triển, kiểm thử, tài liệu và đồ họa | Dùng chung cho mọi AI. Một thư mục liên kết tương đối duy nhất tại `.agents/skills/` ở gốc |
| [asset-workspace](../asset-workspace/README.md) | Kho AI chờ duyệt (5 bộ sprite), [chỉ dẫn AI](../asset-workspace/AGENTS.md), quy chuẩn mỹ thuật và môi trường Python riêng | Dùng `prepare.py` zero-copy, dọn `work/` sau khi xong. Chỉ chuyển phiên bản chủ dự án duyệt sang `assets/` |
| [assets](../assets/README.md) | Tư liệu nguồn và tài nguyên dùng trong game | Ghi nguồn gốc, phiên bản và cách xuất |
| [config](../config/README.md) | Thiết lập mẫu an toàn | Không chứa cấu hình riêng và bí mật thật |
| [tests](../tests/README.md) | Kiểm thử đơn vị, tích hợp, kịch bản, hiệu năng, mẫu | Ghi rõ đầu vào và cách tái hiện |
| [tools](../tools/README.md) | Công cụ phát triển và xuất tài liệu | Lệnh chạy phải rõ tác động đọc hoặc ghi |
| [deploy](../deploy/README.md) | Quy trình triển khai và hoàn tác | Tách khỏi máy chủ đang hoạt động |
| [README](../README.md), docs, [GDD](../VuLivingWorld_GDD.md) | Luật và nội dung thiết kế | Tệp Markdown trực tiếp trong docs được đưa vào sổ tay, tránh để báo cáo ở đó |
| project | Hiện trạng, kế hoạch, quyết định và mẫu | Tài liệu vận hành cho AI, không đi vào sổ tay game |
| [reports](../reports/README.md) | Dữ liệu theo nhiệm vụ, báo cáo và bằng chứng | Chỉ sửa qua công cụ. Đặt bằng chứng đã lọc vào reports/evidence |
| archive | Phiên bản đã lưu trữ | Chỉ tham khảo, ưu tiên bản hiện hành |

## Hướng phụ thuộc dự kiến

Client gửi ý định qua hợp đồng dữ liệu tới server. Server lấy ý định của AI, chính sách và lệnh người chơi, chuyển cho mô phỏng phân xử. Mô phỏng xuất sự kiện. Server lưu sự kiện qua lớp lưu trữ, lọc theo nhận thức của phe rồi gửi kết quả cho client. Không để việc vẽ hay thời gian trên máy khách chi phối mô phỏng.

Khi thêm một hành động mới, xác định điều kiện và tác động ở mô phỏng, mô tả dữ liệu chung, cho cả người chơi lẫn AI dùng được, thử lưu giữa chừng và kiểm tra T18–T22. Khi thêm loài, nghề, công trình hoặc vật phẩm, ưu tiên định nghĩa trong data, chỉ thêm mã khi xuất hiện hành vi mới thật sự.

## Dữ liệu không thuộc cây mã nguồn

Bản lưu thật, thông tin đăng nhập, tệp môi trường và bản sao lưu đặt ở nơi riêng được chủ máy quản lý. Dùng thư mục tạm cho chạy thử. `runtime/` chỉ dành cho dữ liệu cục bộ có thể tạo lại khi cần. Không dùng nó làm nơi duy nhất lưu thế giới hoặc bằng chứng. Khi di chuyển dự án, chuyển cả báo cáo và nguồn dữ liệu báo cáo. Đừng chỉ sao chép phần game.
