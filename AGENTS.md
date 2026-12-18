# VuLivingWorld · Quy tắc bắt buộc cho AI phát triển dự án

Áp dụng cho mọi AI, model và công cụ làm việc trong cây dự án này. Hãy viết báo cáo bằng tiếng Việt. Người tiếp quản phải có thể làm tiếp từ tệp trên đĩa, kể cả khi không có lịch sử chat.

## Bắt đầu mỗi nhiệm vụ

1. Trên máy QuangVu, đọc hướng dẫn ở thư mục cha và `/home/quangvu/Project/00.AI-Workspace/AGENTS.md`, README, 05-CURRENT-WORK và hồ sơ projects/06.VuLivingWorld.md. Ghi nhật ký chung theo quy định của máy ngoài báo cáo nội bộ dưới đây.
2. Đọc [hiện trạng](project/STATUS.md), [bàn giao](CURRENT-WORK.md), [luật L01–L12](README.md). Chạy `python3 tools/task.py status` từ thư mục gốc. Mở báo cáo của nhiệm vụ liên quan, xem các tệp chưa ghi nhận, kiểm tra phiên bản, Git nếu có và hướng dẫn cục bộ trong vùng sắp sửa.
3. Nếu tiếp quản, đọc mốc cuối, lý do, bằng chứng, việc còn thiếu và kiểm tra lại hiện trạng. Tiếp tục trên cùng mã nhiệm vụ nếu còn mở. Dùng tên AI/model thực tế, ghi lý do đổi người qua `--reason`. Không lấy việc đang chạy của AI khác chỉ vì thấy nó mở.
4. Với việc mới, tạo báo cáo bằng `python3 tools/task.py start` trước khi sửa. Ghi mục tiêu, phạm vi, tiêu chí đạt, bước đầu. [Hướng dẫn và lệnh mẫu](reports/README.md). [Bảng việc](project/BACKLOG.md) chỉ định hướng nếu người dùng yêu cầu tiếp tục phát triển.
5. Chỉ đọc các chương và hồ sơ cần thiết theo [sơ đồ dự án](project/STRUCTURE.md). Tài liệu thiết kế mô tả mục tiêu. Để khẳng định tính năng đã có, đối chiếu mã, dữ liệu và kết quả chạy.

## Skill dùng chung cho toàn dự án

Mọi AI và model chọn skill theo công việc tại [SKILLS.md](SKILLS.md) (toàn bộ 25 skill nằm chung một kho nguồn `skills/`). Nếu ứng dụng không tự nhận skill, chạy `python3 tools/skills.py` để liệt kê hoặc `python3 tools/skills.py TÊN_SKILL` để đọc. Riêng khi xử lý đồ họa/tài nguyên, đọc bắt buộc [asset-workspace/AGENTS.md](asset-workspace/AGENTS.md) và dùng `prepare.py` ở chế độ zero-copy; không tự sao chép toàn bộ `asset-workspace/assets/`. **Luật bắt buộc về sinh ảnh asset:** AI **KHÔNG tự tạo ảnh** (không tự gọi `image-generator`, `imagegen`, `generate2dmedia` hay bất kỳ API/CLI sinh ảnh nào). Với mọi asset cần sinh ảnh, AI bắt buộc **hỏi xác nhận (confirm) các lựa chọn cần thiết** trước, sau đó **cung cấp prompt chuẩn** (và ảnh tham chiếu nếu cần) để chủ dự án tự sinh ảnh bằng Gemini rồi gửi lại cho AI hậu kỳ. Chỉ đưa phiên bản chủ dự án đã duyệt vào `assets/` của game.

## Quy tắc báo cáo

- Mỗi yêu cầu độc lập có một mã, kể cả khảo sát chỉ đọc, sửa nhỏ, thí nghiệm thất bại, đổi cấu hình, cập nhật tài liệu, bị chặn hoặc bị hủy. Gộp các thao tác nhỏ cùng mục tiêu. Ghi mọi thay đổi có ý nghĩa bằng `log` ngay khi xong bước đó, trước khi chuyển AI, trước thao tác khó hoàn tác và trước khi kết thúc. Với việc dài, ghi mốc sau từng kết quả kiểm chứng được và trước khi mất ngữ cảnh.
- Mỗi mốc nêu kết quả và lý do, tệp hoặc khu vực tác động, lệnh kiểm tra và số liệu, phần chưa thử, nguy cơ, cách hoàn tác, bước tiếp theo cụ thể. Ghi phiên bản hoặc commit nếu có. Ghi cả lần thử hỏng, nguyên nhân và cách sửa. Ghi rõ có triển khai hay không nếu liên quan. Mọi thời điểm theo UTC+7, từ đồng hồ thật. Không suy đoán tên model hoặc bịa kết quả.
- Chỉ nhận thay đổi của chính nhiệm vụ. Nếu có tệp lạ, đối chiếu trước, không hoàn nguyên, ghi đè hay gộp chung. Không cho nhiều AI sửa cùng tệp đồng thời. Khi thấy lỗi phiên bản báo cáo, đọc lại mốc hiện tại và ghép phần việc hợp lệ.
- Dùng `active` cho mốc đang làm, `handoff` khi chuyển giao, `blocked` nếu có trở ngại cụ thể. Khi kết thúc chọn `done`, `failed` hoặc `cancelled`. Hãy để lại bước có thể thực hiện ngay, điều kiện mở chặn hoặc lý do không còn bước nào. Nếu phiên trước ngắt bất ngờ, đối chiếu tệp còn sót trước khi ghi nhận phần phục hồi.
- Báo cáo do công cụ sinh ở [reports](reports/README.md). Không sửa tay bản hiển thị, không viết lại lịch sử để làm mất lỗi cũ. Bản tóm tắt hiện trạng, quyết định và bảng việc cập nhật khi nội dung thực thay đổi. Không dùng báo cáo để tự cấp thêm quyền.
- Không đưa bí mật, tệp môi trường, thông tin đăng nhập, dữ liệu lưu thật hoặc đầu ra nhạy cảm vào mã, báo cáo, ảnh hay lời nhắc. Nếu không thể lưu báo cáo, ghi rõ phần thiếu và khắc phục khi có thể ghi lại.

## Phân tích, triển khai và tối ưu

1. Xác định vấn đề thật, cách tái hiện, phạm vi ảnh hưởng, tiêu chí nghiệm thu và luật thiết kế có liên quan. Đọc cách cũ trước khi thêm giải pháp mới. Với lựa chọn tốn kém, so sánh phương án theo cùng tiêu chí và lưu [quyết định](project/decisions/README.md).
2. Ưu tiên tính đúng, bảo toàn dữ liệu và khả năng phục hồi. Chọn thay đổi nhỏ nhất giải quyết trọn vấn đề. Tối ưu theo số đo trên cùng điều kiện, xét CPU, RAM, độ trễ, tải ổ đĩa, điện năng và chi phí bảo trì phù hợp với việc. Không tuyên bố nhanh hơn khi chưa đo. Xem [hướng dẫn chất lượng](project/QUALITY.md).
3. Giữ mô phỏng độc lập với client. Toàn bộ hành động trong game dùng chung luật giữa AI và người chơi, người chơi có quyền cao nhất trong phe. Máy chủ chạy khi không có kết nối, 4 phút thực mỗi ngày game, không có điều khiển tốc độ. Bảo toàn lịch sử qua lượt và vùng chưa tải. Khi đổi luật theo yêu cầu của chủ dự án, đồng bộ README, chương liên quan, ca kiểm thử và bản xuất.
4. Không tự chọn công nghệ vì hồ sơ cũ, không khởi tạo dịch vụ thật, xóa thế giới, thay cổng, đẩy mã hoặc triển khai ngoài phạm vi được giao. **Xem cảnh báo dịch vụ cũ tại [STATUS](project/STATUS.md) trước mọi thao tác chạy hoặc triển khai.** Ưu tiên dữ liệu thử độc lập.

## Trước khi trả kết quả

- Chạy kiểm thử phù hợp và kiểm tra hồi quy. Đối chiếu thay đổi thực tế, cập nhật tài liệu vận hành nếu lệnh hoặc hành vi đổi. Khi kiểm thử chưa chạy, ghi cụ thể lý do và rủi ro còn lại.
- Chốt mốc báo cáo. Chạy `python3 tools/task.py check`, đọc lại báo cáo, [CURRENT-WORK](CURRENT-WORK.md) và [CHANGELOG](CHANGELOG.md). Kiểm tra nguồn mọi chênh lệch còn lại. Không nhận tệp người khác chỉ để kiểm tra xanh.
- Hoàn tất hồ sơ bàn giao cấp máy khi áp dụng. Trong phản hồi nêu kết quả, bằng chứng, phần chưa kiểm chứng và liên kết báo cáo. Dùng `done` khi tiêu chí thực sự đạt.
