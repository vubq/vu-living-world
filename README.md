# VuLivingWorld

<!-- development:start -->
> **AI tiếp quản dự án** — Đọc [AGENTS.md](AGENTS.md) trước khi làm việc. Mở [bàn giao](CURRENT-WORK.md), [hiện trạng](project/STATUS.md), [bảng việc](project/BACKLOG.md), [sơ đồ thư mục](project/STRUCTURE.md) và [quy trình báo cáo](reports/README.md). Chạy `python3 tools/task.py status` tại thư mục gốc. Mỗi nhiệm vụ và thay đổi đều phải được ghi nhận. [Nhật ký](CHANGELOG.md)
>
> **Phạm vi phát triển** — [Một bản web đầy đủ trên PC và mobile](project/decisions/0003-web-pc-mobile.md), máy chủ chạy trên máy Ubuntu của chủ dự án. Đồ họa chốt theo [HD-2D Nhẹ & tài nguyên pixel 100% toàn diện](project/decisions/0004-do-hoa-hd2d-nhe-va-tai-nguyen-pixel-toan-dien.md) (từ thế giới, công trình, hiệu ứng mùa/thời tiết đến khung UI và font tiếng Việt).
>
> **Công cụ phát triển** — [Skill dùng chung cho mọi AI](SKILLS.md) · [Kho tài nguyên chờ duyệt](asset-workspace/README.md)
<!-- development:end -->

**Tài liệu thiết kế trò chơi · Bản 1.2 · 15/12/2026**

Bạn dẫn dắt một nhóm người trong thế giới giả tưởng có thể mở rộng vô hạn. Họ có thể dựng làng, lập nước, đi tìm truyền thừa hoặc rời quê hương. Bạn có thể chọn vài người để chỉ huy, đặt mục tiêu cho cả nước hoặc buông chuột để quan sát. Trong cả ba trường hợp, người dân vẫn có cuộc sống riêng và các phe khác vẫn theo đuổi lợi ích của họ.

**Trong phe mình, bạn có quyền quyết định cao nhất.** Mọi thao tác bạn làm được, AI cũng làm được và ngược lại. Khi hai bên chọn khác nhau cho cùng một việc, AI thực hiện quyết định của bạn và tiếp tục lo phần còn lại.

**Một thế giới có thể chứa nhiều lượt chơi.** Đế quốc bạn xây ở lượt trước có thể trở thành láng giềng của bạn trong lượt sau.

[Đọc toàn bộ trong một tệp HTML ngoại tuyến](VuLivingWorld.html) · [Bản PDF khổ A4](VuLivingWorld.pdf) · [Mở bách khoa 25 chương](VuLivingWorld_GDD.md) · [Xem kế hoạch làm bản chơi thử](docs/08-lo-trinh-va-kiem-thu.md)

## Luật đã chốt

| Mã | Quy tắc | Hệ quả khi chơi |
|---|---|---|
| L01 | Game chiến thuật thời gian thực dạng đế chế, dành cho một người chơi cá nhân | Trọng tâm là điều khiển và phát triển phe mình. Máy chủ riêng vận hành cả khi bạn thoát game. |
| L02 | Mỗi lượt bắt đầu với một nhóm ở địa điểm ngẫu nhiên | Từ nhóm nhỏ có thể hình thành làng, quốc gia hoặc kiểu cộng đồng khác. |
| L03 | Người chơi chỉ điều khiển phe mình | Các phe khác do AI hoặc thuật toán quản lý độc lập. |
| L04 | Phe người chơi cũng tự vận hành khi không có chỉ thị | Có thể quan sát cả lượt hoặc chỉ điều khiển một đoàn đi xa. |
| L05 | Bản đồ mở rộng vô hạn theo hành trình khám phá | Không có rìa bản đồ cố định. Lịch sử của nơi đã đi qua được giữ lại. |
| L06 | Có nhiều hướng phát triển có thể kết hợp và đổi hướng | Không có tuyến nâng cấp, thời đại cuối hay đích chiến thắng bắt buộc. |
| L07 | Lượt kết thúc khi phe chết hết hoặc người chơi chủ động chơi lại | Mất vua, mất nước, mất đất hay còn một người đều chưa phải điều kiện thất bại. |
| L08 | Cả hai cách kết thúc đều mở cùng hai lựa chọn | Giữ thế giới và bắt đầu lượt mới, hoặc xóa thế giới hiện tại và tạo lại từ đầu. |
| L09 | Người chơi có quyền quyết định cao nhất trong phe mình | Bạn có thể tiếp quản, sửa, dừng hoặc thay kế hoạch của AI bất cứ lúc nào. AI không được tự ý ghi đè lệnh của bạn. |
| L10 | Người chơi và AI có cùng toàn bộ thao tác trong game | Cùng chủ thể và điều kiện thì làm được cùng việc, với cùng tham số, chi phí và hệ quả. |
| L11 | Một ngày trong game bằng 4 phút thực. Một năm 360 ngày bằng 24 giờ thực | Nhịp cố định. Không có nút tạm dừng, tăng giảm tốc độ hoặc nhảy thời gian. |
| L12 | Thế giới tiếp tục khi máy chủ mô phỏng còn chạy | Đóng game, mất mạng hoặc kết thúc lượt không dừng thế giới. Khi trở lại, bạn nhận trạng thái hiện tại. |

## Tra cứu theo việc cần làm

| Tài liệu | Câu hỏi chính |
|---|---|
| [01 · Lượt chơi và thế giới](docs/01-luot-choi.md) | Ai còn được tính là sống sót? Khi chơi lại, ai tiếp quản phe cũ? Những gì bị xóa? |
| [02 · Điều khiển và giao diện](docs/02-dieu-khien.md) | Một buổi chơi diễn ra thế nào? Giao lệnh, ủy quyền, nhận phản hồi và theo dõi nhân vật ra sao? |
| [03 · AI và quyền tự chủ](docs/03-ai-tu-quan.md) | Ai quyết định việc gì? AI xử lý xung đột lệnh, thiếu nhân lực và mất chính quyền thế nào? |
| [04 · Bản đồ và thời gian](docs/04-the-gioi-vo-han.md) | Địa hình, camera, mô phỏng vùng xa và khám phá liên hệ thế nào? |
| [05 · Con người và xã hội](docs/05-mo-phong.md) | Đói, lao động, gia đình, tài sản, sinh thái và lịch sử tác động lẫn nhau ra sao? |
| [06 · Các hướng phát triển](docs/06-phat-trien.md) | Vì sao cùng một điểm xuất phát có thể dẫn tới thương cảng, tông môn hoặc cộng đồng lưu vong? |
| [07 · Kiến trúc và lưu dữ liệu](docs/07-kien-truc-va-luu.md) | Phân biệt dữ liệu thế giới, phe và lượt chơi thế nào? Làm sao chuyển lượt an toàn? |
| [08 · Lộ trình và kiểm thử](docs/08-lo-trinh-va-kiem-thu.md) | Làm phần nào trước, chứng minh bằng cách nào và còn quyết định gì cần thử? |
| [09 · Mười tính năng bổ sung](docs/09-tinh-nang-va-cau-chuyen.md) | Ước mơ, ký ức, bí mật, lời thề, di vật, văn hóa, quy luật, sáng tạo, tổ chức và bách khoa hoạt động ra sao? |
| [10 · Tùy chỉnh và ví dụ](docs/10-tuy-chinh-va-vi-du.md) | Chọn thế giới, tuổi, mức tự động hóa và cách trải nghiệm qua nhiều lượt thế nào? |
| [11 · Quá trình thiết kế và tính khả thi](docs/11-lich-su-thiet-ke.md) | Những điểm nào đã được làm rõ, vì sao từng đề xuất chúng, rủi ro gì và ước lượng ban đầu thế nào? |
| [12 · Thời gian và máy chủ](docs/12-thoi-gian-va-may-chu.md) | Bao lâu là một mùa? Khi đóng game, mất mạng hoặc chết hết lúc vắng mặt thì sao? |
| [Bách khoa thế giới](VuLivingWorld_GDD.md) | Có những sinh vật, nền văn minh, quy luật giả tưởng và câu chuyện nào? |

## Cách đọc các quyết định

- **Đã chốt** là mười hai quy tắc L01–L12. Khi diễn giải khác nhau, ưu tiên những quy tắc này.
- **Định hướng nội dung** nằm trong 25 chương của GDD. Các chương mô tả thế giới dài hạn. Ví dụ ở chương 22, tiếp tục cùng người sống sót diễn ra trong lượt hiện tại. Gắn bó với cộng đồng mới diễn ra khi bắt đầu lượt mới.
- **Đề xuất** là cách thực hiện trong các tài liệu 01–12 ngoài các luật đã chốt. Các con số minh họa ngoài luật, công thức, tình huống và bố cục giao diện phục vụ thiết kế và thử nghiệm. Tài liệu **không ấn định địa danh, tên cộng đồng, tên nhân vật hay bất kỳ tên riêng cố định nào** vì mỗi thế giới đều mở rộng vô hạn và bắt đầu từ một điểm ngẫu nhiên. Phiên bản 1.2 là phiên bản tài liệu.
- **Cần thử** là các lựa chọn có thể làm thay đổi trải nghiệm. [Sổ quyết định ở cuối tài liệu 08](docs/08-lo-trinh-va-kiem-thu.md) ghi phương án ban đầu và cách đánh giá.

## Một tình huống xuyên suốt

Một cộng đồng khởi đầu ở điểm ngẫu nhiên có mười hai người. Mùa khô sắp tới, kho chỉ còn đủ ăn sáu ngày. Một người đi rừng kể rằng bên kia đèo có chợ phiên. Bạn cử ba người đi tìm chợ và để chín người còn lại tự xoay xở. Trên đường, đoàn phát hiện một nguồn nước gần phế tích. Có nên quay về báo tin, đổi hàng lấy lương hay ở lại khảo sát?

Nếu bạn ngồi yên, hội đồng làng vẫn phải quyết định. Nếu làng mất nhưng đoàn còn sống, bạn vẫn chơi tiếp. Nếu bạn chọn chơi lại trong cùng thế giới, chính con đường đoàn từng đi có thể trở thành thương lộ của một phe do AI quản lý.

## Thuật ngữ dùng chung

| Từ | Nghĩa trong VuLivingWorld |
|---|---|
| Thế giới | Địa lý, thời gian, mọi cư dân, tài sản, phe và lịch sử cùng tồn tại qua các lượt. |
| Lượt chơi | Khoảng thời gian người chơi gắn với một phe, từ lúc khởi tạo đến khi kết thúc. |
| Phe | Cộng đồng chính trị hoặc nhóm người có tư cách thành viên. Phe có thể tồn tại khi chưa có lãnh thổ hay chính quyền. |
| Chính quyền | Bộ phận quản trị có thể thay đổi, bị giải tán hoặc được lập lại trong cùng một phe. |
| Nhóm | Tập người cùng thực hiện nhiệm vụ, sống chung hoặc đi cùng nhau. Một cá nhân có thể tham gia nhiều nhóm. |
| Quyền chỉ huy | Người chơi nắm quyền cao nhất đối với phe hiện tại. Ủy quyền cho AI luôn có thể thu hồi. Khả năng nhận và thực hiện việc cụ thể còn tùy trạng thái trong thế giới. |
| AI | Thuật toán đưa ra quyết định từ dữ liệu, mục tiêu và quy tắc. Chạy cùng mô phỏng trên máy chủ. |
| Kết nối | Khoảng thời gian ứng dụng đang liên lạc với máy chủ. Một lượt có thể kéo dài qua nhiều lần kết nối. |
| Vùng bản đồ (chunk) | Đơn vị chia không gian để sinh, lưu và tải dữ liệu. Không quyết định biên giới quốc gia. |

## Cập nhật tài liệu

Chỉnh nội dung trong Markdown trước. Khi một luật thay đổi, cập nhật dòng tương ứng, chương liên quan và ca kiểm thử. Dùng `python3 tools/build_handbook.py` để kiểm tra liên kết và tạo lại bản HTML. Công cụ dùng Python 3 và gói `markdown-it-py`. Đọc HTML bằng trình duyệt không cần cài gói này. Để cập nhật bản PDF sau khi chỉnh sửa, mở HTML và chọn **In hoặc lưu PDF**, khổ A4, tắt phần đầu và chân trang mặc định của trình duyệt.
