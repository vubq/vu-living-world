# 01 · Lượt chơi và thế giới

[Trang đầu](../README.md) · [Tiếp theo · Điều khiển](02-dieu-khien.md)

**Luật áp dụng** — L02, L03, L07, L08, L09–L12. Việc AI tiếp quản, cách tính thành viên đặc biệt và giới hạn kế thừa là đề xuất cụ thể hóa các luật này.

## 1. Bắt đầu, tiếp tục và chơi lại

| Tình trạng | Hành động | Kết quả |
|---|---|---|
| Chưa có thế giới | Game mới | Sinh thế giới, tạo phe và lượt đầu ở điểm ngẫu nhiên. |
| Đang có lượt dở | Tiếp tục | Kết nối với thế giới hiện tại, xem tóm tắt từ lúc rời đi và tiếp tục chỉ huy nếu phe còn sống. |
| Đang chơi | Thoát game hoặc mất kết nối | Máy chủ vẫn xử lý lệnh, AI, thời gian, sinh tử và tự lưu. Không tự đóng lượt vì vắng người chơi. |
| Đang chơi | Chơi lại | Mở lựa chọn trong khi thế giới tiếp tục chạy. Có thể quay lại nếu chưa xác nhận và lượt còn hiệu lực. |
| Phe chết hết | Kết thúc do thất bại | Chốt thời điểm, hiện kết quả. Có thể xem lịch sử, thoát hoặc chọn một trong hai cách chơi lại. |
| Đã thất bại và thoát | Mở lại | Xem kết quả tại lúc thất bại kèm thời điểm hiện tại của thế giới. Chỉ tạo nhóm mới sau khi lựa chọn. |
| Đã chọn một cách chơi lại | Xác nhận thành công | Bắt đầu lượt mới ở vị trí ngẫu nhiên. Chỉ có một lượt đang hoạt động. |

**Chơi lại ngay** luôn có thể truy cập từ trình đơn trong game. Không yêu cầu đạt mốc, chờ nhân vật chết, hoàn thành công trình hay xem hết thống kê. Khi đã có thế giới, mục Game mới dẫn đến cùng bộ lựa chọn để tránh ghi đè ngoài ý muốn.

## 2. Điểm xuất phát

Khi tạo thế giới, chọn hạt giống sinh địa hình (seed), sinh vùng đầu, đặt các cộng đồng ban đầu và tạo nhóm người chơi. Khi giữ thế giới, dùng thời điểm hiện tại và tìm một vị trí mới trên chính địa lý đó.

**Đề xuất cho bản thử** — một nhóm mười hai cư dân, cùng ít lương thực, dụng cụ cơ bản và người có kinh nghiệm kiếm ăn. Nhóm chưa có thủ đô, kho quốc gia hay tri thức về toàn bản đồ. Quy mô nhóm, thành phần tuổi, giống loài và hành trang là dữ liệu cấu hình.

1. Dùng bộ số ngẫu nhiên riêng của lượt để lấy ứng viên từ nhiều hướng và khoảng cách. Không thể lấy mẫu đều trên toàn mặt phẳng vô hạn.
2. Kiểm tra mặt đất phù hợp giống loài, chỗ đứng đủ cho nhóm, đường đến nguồn sống và khả năng rời điểm xuất phát.
3. Loại vị trí đè công trình, nằm giữa vùng cấm hoặc buộc phải di dời dân cư hiện hữu. Ưu tiên có cả nơi biệt lập lẫn nơi tiếp cận được cộng đồng khác.
4. Nếu không đạt, mở rộng bán kính theo đợt, có giới hạn thời gian và nút thử lại. Không xóa cư dân cũ để lấy chỗ.
5. Chỉ tạo người, cấp vật dụng và trao quyền sau khi xác nhận điểm hợp lệ. Ghi nguồn hành trang là đoàn đến định cư. Không lấy tài sản từ phe cũ.

Nơi khởi đầu phải cho phép hành động đầu tiên. Không bảo đảm có đủ mọi tài nguyên hay luôn sống sót qua mùa đầu.

## 3. Phe còn sống hay đã chết hết?

Đếm **thành viên còn sống của phe trong toàn thế giới**, kể cả ngoài màn hình, khu vực chưa tải, nơi giam giữ và đoàn đang trên đường. Đánh giá một lần sau khi đã giải quyết đầy đủ các biến động cùng bước thời gian. Giao diện dùng cùng kết quả với mô phỏng.

| Tình huống | Cách xử lý đề xuất |
|---|---|
| Vua chết, chính quyền giải tán, mất toàn bộ đất | Giữ phe dưới dạng cộng đồng còn sống. Có thể bầu người mới, định cư lại hoặc lưu vong. |
| Còn đúng một thành viên, kể cả trẻ nhỏ, người bất tỉnh hoặc người bị giữ | Lượt còn tiếp diễn. Cho xem nhu cầu, người chăm sóc, khả năng được cứu, khả năng tự thoát và lịch sử biến cố. |
| Cả làng mất, còn đoàn thám hiểm ngoài vùng tải | Chuyển trọng tâm sang đoàn còn sống. Không tự tiết lộ vị trí chưa biết của người mất liên lạc. |
| Tất cả hậu duệ người sáng lập qua đời, dân nhập cư vẫn còn | Tiếp tục. Tư cách thành viên quan trọng hơn huyết thống. |
| Một thành viên biến hình hoặc chuyển thân xác liên tục | Giữ cùng danh tính và đếm đúng một lần. |
| Chỉ còn di hài, sách, hậu duệ thuộc phe khác hoặc thú nuôi thường | Không tính. Chỉ sinh mệnh có tư cách thành viên độc lập được tính. |
| Chỉ còn linh thể | Tính nếu đã trở thành cá thể có ý chí, đang hoạt động và vẫn thuộc phe. Ký ức lưu trong di vật không đủ. |
| Người cuối cùng chết đúng lúc có trẻ ra đời | Xét trạng thái sau cả hai sự kiện, tính trẻ nếu đã sống và thuộc phe. |
| Một người hồi sinh sau khi lượt đã đóng | Đây là sự kiện mới trong thế giới nếu thế giới được giữ. Không mở lại lượt đã đóng. |

### Khi phe tách, nhập hoặc mất tư cách pháp lý

Mất quyền điều khiển một NPC không đồng nghĩa NPC chết. Đề xuất duy trì một mã cộng đồng xuyên qua thay đổi chính quyền. Khi chia phe, tiếp tục cùng nhánh còn thành viên mà người chơi chọn. Khi toàn nhóm bị sáp nhập, họ có thể tiếp tục là cộng đồng phụ thuộc trong quốc gia mới. Người chơi vẫn quyết định cao nhất trong cộng đồng đó, không tự có quyền điều khiển cả nước chủ quản. Việc rời phe của người cuối cùng cần giải quyết nhánh tiếp nối trước khi đóng giao dịch. Không phát thông báo “đã chết hết” chỉ vì đổi mã tổ chức.

Nếu nhánh cuối không còn hành động trực tiếp, vẫn cho quan sát, nhận tin khi có biến cố và chủ động chơi lại. Đây là trường hợp cần thử sớm để tránh người chơi phải chờ quá lâu.

## 4. Cùng hai lựa chọn sau cả hai cách kết thúc

| Dữ liệu | Giữ thế giới, bắt đầu lượt mới | Xóa thế giới và tạo mới |
|---|---|---|
| Mã thế giới, seed, quy luật | Giữ nguyên | Tạo mới |
| Ngày giờ, địa hình đã đổi, tài nguyên đã cạn | Dùng hiện trạng khi máy chủ xác nhận lượt mới, kể cả thời gian chờ sau thất bại | Khởi tạo theo thế giới mới |
| Các quốc gia AI và kế hoạch đang chạy | Tiếp tục | Xóa cùng thế giới cũ |
| Phe cũ còn người khi chủ động rời | AI tiếp quản, giữ người và tài sản | Xóa cùng thế giới cũ |
| Phe cũ đã chết hết | Giữ di tích, tài sản còn lại, nghĩa vụ và dấu vết lịch sử | Xóa cùng thế giới cũ |
| Cộng đồng người chơi mới | Nhóm mới ở điểm ngẫu nhiên | Nhóm mới ở điểm ngẫu nhiên |
| Danh hiệu, tài sản, kỹ năng, đồng minh cũ | Không tự chuyển, có thể tìm lại qua diễn biến thực | Không kế thừa |
| Bản đồ, tin tức, quan hệ đã biết | Từ hiểu biết của nhóm mới | Từ hiểu biết của nhóm mới |
| Lịch sử các lượt trước | Giữ trong kho sử của thế giới | Xóa cả lịch sử, bản tự lưu và dữ liệu dự phòng do game quản lý của thế giới này |
| Âm lượng, ngôn ngữ, phím tắt, hiển thị | Giữ | Giữ |

**Quyền quyết định đi theo lượt.** Để AI tự chạy nhiều năm vẫn giữ quyền can thiệp cao nhất của bạn. Khi xác nhận bắt đầu lượt mới trong thế giới cũ, quyền này chuyển hẳn sang phe mới. AI tiếp tục điều hành phe cũ với đầy đủ những thao tác bạn từng có ở đó.

**Khi AI tiếp quản**, việc đã được cộng đồng cam kết như thu hoạch, xây cầu hay thực hiện hợp đồng vẫn tồn tại. Gỡ quyền khóa đơn vị, điểm đánh dấu riêng, hàng lệnh chưa giao và yêu cầu chờ người chơi duyệt. Chính quyền AI đánh giá lại mục tiêu theo nhu cầu của chính nó. Nếu phe không còn người, không sinh thêm thành viên để tiếp quản.

## 5. Nội dung màn hình kết thúc

> **[Tên cộng đồng do thế giới sinh] · Năm 137, cuối mùa khô**\
> Lượt chơi kéo dài 42 năm. Dân số cao nhất 186 người. Hai khu định cư, bốn thế hệ.  
> Người cuối cùng qua đời trên đường trở về. Di sản còn lại gồm một bến đò, bảy cuốn sổ và ba học trò đang sống tại xứ khác.

- **Xem hành trình** mở các bước ngoặt, bản đồ từng biết, người nổi bật và nguyên nhân kết thúc. Có thể bỏ qua.
- **Giữ thế giới và chơi tiếp với nhóm mới** nêu rõ AI sẽ tiếp quản nếu phe còn sống.
- **Xóa thế giới và tạo mới** hiển thị tên thế giới, năm, số lượt và dữ liệu sẽ mất. Dùng nút xác nhận riêng. Hủy là lựa chọn mặc định.
- **Quay lại** dùng khi chủ động chơi lại và chưa xác nhận. **Thoát** đóng giao diện. Kết quả được máy chủ lưu ngay khi lượt kết thúc.

Nếu không tạo được lượt mới, báo cụ thể lỗi tìm vị trí hoặc ghi dữ liệu. Khi giao dịch chưa chốt, giữ thế giới đang chạy và đồng bộ trạng thái mới nhất. Nếu phe chết hết trong lúc chọn, hiển thị kết quả và yêu cầu chọn lại theo đúng lượt đã kết thúc. [Tài liệu 07](07-kien-truc-va-luu.md) mô tả điểm chốt và cách phục hồi.

## 6. Kiểm tra bằng ba lượt liên tiếp

| Mốc | Thao tác | Điều phải thấy |
|---|---|---|
| Thế giới A, lượt 1 | Lập khu định cư đầu tiên, xây bến, chủ động chơi lại và giữ thế giới | Thời gian không lùi. Phe lượt 1 tiếp tục do AI quản lý. |
| Thế giới A, lượt 2 | Đi từ nơi mới đến khu định cư cũ | Không thể trực tiếp chọn dân của phe lượt 1 để giao việc. Có thể thương lượng qua tiếp xúc. |
| Thế giới A, hết lượt 2 | Phe mới chết hết, chọn giữ | Kho sử còn cả hai lượt. Phe lượt 1 và hậu quả của lượt 2 tiếp tục cùng tồn tại. |
| Thế giới A, lượt 3 | Chọn xóa, hủy, rồi xác nhận xóa | Hủy chỉ đóng hộp thoại, thế giới vẫn tiến. Lần xác nhận tạo thế giới B, lượt 1. Không còn dữ liệu A trong kho do game quản lý. |
