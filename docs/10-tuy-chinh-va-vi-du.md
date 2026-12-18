# 10 · Tùy chỉnh, kịch bản và trải nghiệm qua nhiều lượt

[Trang đầu](../README.md) · [Tiếp theo · Lịch sử thiết kế](11-lich-su-thiet-ke.md)

**Luật áp dụng** — L02, L05–L08, L11–L12. Cấu hình thế giới và các ví dụ là đề xuất. Nhịp thời gian cố định áp dụng cho mọi cấu hình. Có thể bắt đầu ngay với thiết lập mặc định. Mục tiêu là tự do khám phá ngay cả khi chính người thiết kế cũng là người chơi duy nhất.

## 1. Màn hình Game mới

```text
VU LIVING WORLD                                  GAME MỚI

Hạt giống thế giới            Ngẫu nhiên
Vị trí khởi đầu               Ngẫu nhiên
Chủng loài ban đầu            Nhân loại
Số thành viên                 10
Tuổi thế giới                 Ngẫu nhiên

Tài nguyên                    Bình thường
Sinh vật hoang dã             Bình thường
Mật độ nền văn minh           Bình thường
Linh khí                      Ngẫu nhiên
Tần suất cơ duyên             Ngẫu nhiên

[x] Ma pháp                   [x] Tu tiên
[x] Cao võ                    [x] Khoa học và công nghệ
[x] Huyết mạch và tiến hóa    [x] Thần linh và khế ước
[x] Linh hồn và chuyển sinh   [x] Đa chủng loài

[ Tùy chỉnh nâng cao ]  [ Ngẫu nhiên tất cả ]  [ Bắt đầu ]
```

**Ngẫu nhiên tất cả** chọn tổ hợp hợp lệ. Tùy chọn giữ bí mật ẩn kết quả cho đến khi người chơi tìm ra bằng chứng. Điểm xuất phát luôn được lấy ngẫu nhiên. Có thể bổ sung lựa chọn ưu tiên loại môi trường nhưng không ấn định tọa độ. Khi giữ thế giới, bỏ qua các mục thay seed, quy luật, tuổi và mật độ ban đầu. Chỉ thiết lập nhóm mới trong giới hạn đang có.

## 2. Quy luật có thể thay đổi giữa các thế giới

| Thông số | Tác động thực | Cách cư dân nhận biết |
|---|---|---|
| Độ phổ biến và biến động linh khí | Số vùng đủ năng lượng, chênh lệch giữa thời đại | Mùa thu hoạch linh thực, khảo sát linh địa |
| Ma pháp có tồn tại không | Điều kiện để phương pháp học có hiệu quả | Tái hiện trong những hoàn cảnh khác nhau |
| Quy luật linh hồn, luân hồi, ký ức tiền kiếp | Tồn tại sau chết, mất ký ức, nghĩa vụ cũ | Ký ức đối chiếu được với người, vật hoặc địa điểm |
| Giới hạn tuổi, bất lão, thiên phú | Tốc độ thay thế thế hệ và độ hiếm người có tư chất | Gia phả, quan sát nhiều đời, truyền dạy |
| Tương thích giữa hệ sức mạnh | Những cách kết hợp có thể thành công | Thử nghiệm và ghi chép cả trường hợp thất bại |
| Điều kiện sinh linh địa | Nơi cư trú, tranh chấp lợi ích và cơ hội khám phá | Bản đồ, dấu hiệu môi trường, hiện tượng theo mùa |
| Thần linh và khế ước | Phân biệt tín ngưỡng với quyền năng có thể kiểm chứng | Nhân chứng, lời thề, hành động và hậu quả |
| Cơ chế di truyền huyết mạch | Khả năng xuất hiện đặc tính, bộc lộ muộn, biến thể | Gia đình và ảnh hưởng môi trường |
| Tuổi, mật độ cư dân, tài nguyên và di tích | Độ khó tìm sinh kế, sức ép láng giềng, cơ hội khảo cổ | Đi đường, giao thương, bản đồ và lịch sử địa phương |

Một thế giới tắt tu tiên không giao mục tiêu bắt buộc cần công pháp. Tắt đa chủng loài cần kiểm tra thành phần đoàn và sinh vật có trí tuệ. Một truyền thuyết về ma pháp vẫn có thể tồn tại khi ma pháp đã mất nếu có nguồn gốc lịch sử phù hợp.

## 3. Sáu cấu hình thế giới từng đề xuất

| Mẫu | Quy luật nền | Việc thú vị để thử |
|---|---|---|
| A | Không có ma pháp, khoa học phát triển mạnh | Xem giáo dục và trao đổi kỹ thuật giúp một vùng đất nghèo tài nguyên ra sao |
| B | Linh khí dồi dào, nhiều tông môn | Sống bằng nông nghiệp, quan sát các tông môn phụ thuộc nguồn lương |
| C | Thần linh hiện hữu, khế ước có hiệu lực | So sánh xã hội theo nhiều niềm tin cùng chứng kiến một hiện tượng |
| D | Ma pháp đang suy yếu | Xử lý đô thị có hạ tầng lệ thuộc nguồn năng lượng giảm dần |
| E | Văn minh cổ đã mất, để lại di sản cơ giới | Học ngôn ngữ cũ, phục hồi xưởng, tìm hiểu thân phận sinh mệnh được tạo ra |
| F | Đã từng có tu tiên, đang vào thời đại mạt pháp | Theo dõi một người trường thọ giữ tri thức khi lớp trẻ không thể tu như trước |

## 4. Tuổi thế giới khi bắt đầu

| Năm mẫu | Tình hình có thể gặp |
|---|---|
| 0 | Các nhóm đầu tiên tìm nguồn sống. Có thể chọn khởi nguyên để so sánh với thế giới có tiền sử. |
| 100 | Một số làng đã định hình. Nơi khác vẫn di cư theo mùa. |
| 500 | Nhiều nước, tổ chức, chợ và quan hệ giữa các vùng. |
| 1.000 | Chênh lệch tri thức, sức mạnh và cơ cấu xã hội. |
| 5.000 | Di tích chồng lên di tích, triều đại cũ, tông môn và tiếng nói thất truyền. |
| 10.000 | Có thể gặp thế lực trường sinh hoặc công nghệ tiên tiến, cũng có thể gặp thời đại suy tàn. |
| Ngẫu nhiên | Bối cảnh chưa biết, phải tìm hiểu qua chuyến đi và tài liệu. |

Tuổi không quyết định cấp phát triển. Mười người với công cụ thô sơ có thể xuất hiện cạnh một thành phố lâu đời. Thế giới già có thể tạo bằng mô phỏng lịch sử theo vùng, kèm nguồn gốc cho người, địa điểm và quan hệ đã xuất hiện. Không cần cho từng chiếc lá chạy qua mười nghìn năm.

## 5. Bảng tự động hóa và quan sát

Ví dụ một cấu hình muốn tự chỉ huy một lĩnh vực và giao việc thường ngày cho AI. Khởi tạo chuẩn đề xuất vẫn là tất cả tự động.

| Tự động | Hỏi trước việc lớn | Thủ công |
|---|---|---|
| Sản xuất, nông nghiệp, phân công lao động, thương mại, khám phá, giáo dục | Xây dựng, nghiên cứu, ngoại giao, tuyển nhân tài, mở rộng lãnh thổ | Quản lý quân đội |

Cho lưu cấu hình, trả về mặc định, chọn từng làng kế thừa hoặc thay đổi. Ví dụ khi người chơi chuyên tâm tu tiên, AI vẫn duy trì sinh kế. Khi cấm khai thác một khu rừng, AI tìm nơi khác. Khi đặt mục tiêu xây thị trấn, AI dự kiến người, lương, đất và nguồn vật liệu.

**Đồng hồ thế giới** — Mỗi 4 phút thực trôi qua một ngày. Mở cài đặt hoặc đóng giao diện vẫn để máy chủ vận hành. Không có lựa chọn tốc độ trong Game mới, cài đặt hay khi quan sát. Xem [chương 12](12-thoi-gian-va-may-chu.md).

**Nhóm thông báo có thể chọn** — Nguy cơ thiếu lương, phe bị đe dọa, thiên tài xuất hiện, gặp loài mới, người được ghim qua đời, tìm thấy linh địa, nước mới xuất hiện gần biên giới, nhận đề nghị quan trọng. Lưu tóm tắt trong lúc không có kết nối. Các mốc hàng thế kỷ dưới đây là ví dụ về lịch sử dài hạn.

Phân biệt **quan sát phe mình** với **xem toàn tri để thử thế giới**. Quan sát bình thường giữ sương mù. Một chế độ sandbox hoặc công cụ kiểm thử toàn tri có thể được bổ sung riêng, không cấp quyền điều khiển nước khác trong lượt chơi chuẩn.

## 6. Kịch bản Ngôi làng đầu tiên

Thung lũng có ba làng độc lập, một rừng, một dãy núi, một sông, một di tích, nguồn linh khí chưa biết, động thực vật và một ẩn sĩ. Nhóm của người chơi có 50 người. Định cư, giao thương, giáo dục, khám phá và giữ sinh kế đều là lựa chọn hợp lệ.

Các diễn biến có thể sinh từ quy luật:

1. Hộ thiếu đất rời đi lập điểm định cư. Nếu được chia giống, quan hệ với làng cũ có thể tốt hơn.
2. Đứa trẻ cảm nhận linh khí. Gia đình có thể muốn giữ kín, tìm người dạy hoặc từ chối cho đi.
3. Học giả dành cả đời đọc văn tự. Bản dịch dở dang có thể được học trò hoàn thành.
4. Thương nhân có công mở chợ được tín nhiệm làm trưởng làng.
5. Người học tu luyện sống qua nhiều thế hệ, nhìn thấy luật cũ trở thành phong tục.
6. Trận lũ khiến hai làng hợp nhất hoặc chuyển cư.
7. Người biết bí quyết cuối cùng mất trước khi truyền nghề. Thế hệ sau có thể tìm bản chép.
8. Một người từng được cộng đồng chăm sóc có thể lập tông môn đầu tiên và quay lại báo đáp.

Câu hỏi đánh giá sau 100 năm là người chơi có thể kể lại một cuộc đời, một đổi thay của làng và một lựa chọn mình muốn làm khác đi không.

## 7. Mẫu màn hình kết quả và các dòng thời gian

> **Kết thúc hành trình · [Tên cộng đồng do thế giới sinh]**\
> Tồn tại 1.285 năm · Dân số cao nhất 128.450 · 52 thế hệ · 38 thành phố · 215 phát minh  
> Xem lại lịch sử · Chơi lại trong thế giới cũ · Xóa thế giới và tạo mới · Thoát game

Số trên minh họa bố cục. Nên ghi rõ mốc đo như số thành phố từng lập hoặc số thành phố tại lúc kết thúc. Dùng năm của thế giới và thời lượng của lượt riêng biệt.

| Năm thế giới | Ví dụ một lịch sử liên tục |
|---|---|
| 0 | Lượt 1 lập một khu định cư mới ở điểm ngẫu nhiên. |
| 500 | Khu định cư lượt 1 phát triển thành đế quốc. |
| 800 | Người chơi chủ động kết thúc. AI tiếp quản đế quốc. Lượt 2 bắt đầu ở lục địa khác cùng năm. |
| 1.200 | Nhóm mới lập tông môn tu tiên. |
| 1.500 | Tông môn gặp đế quốc từ lượt 1. Hai bên phải thiết lập quan hệ từ kinh nghiệm thật. |
| 1.800 | Thành viên cuối cùng của tông môn mất. Người chơi giữ thế giới, lượt 3 bắt đầu với một nhóm thú nhân. |
| 2.500 | Nhóm phát hiện truyền thừa từ lượt 2, có thể học nếu tương thích. |
| 3.000 | Người chơi xác nhận xóa thế giới. Thế giới mới không còn lịch sử trên. |

**Ví dụ khảo cổ** — Một đế quốc tồn tại 2.000 năm rồi diệt vong. Lượt tiếp theo khởi đầu ở lục địa khác với 10 người. Sau 500 năm, hậu duệ tìm thấy tàn tích kinh đô cũ. Công nghệ, công pháp và tổ chức còn sót lại phụ thuộc vào những người và vật từng giữ chúng.

**Ví dụ tiếp tục trong cùng lượt** — Đế quốc xây trong 200 năm tan rã, còn 20 người sống sót. Họ xây lại quê hương. Sau 300 năm, hậu duệ trở về và gặp chủng loài khác đang sống tại kinh đô xưa. Không cần mở màn hình chơi lại.

**Ví dụ một người cuối cùng** — Mất mọi thành trì của một nước từng có hàng triệu dân, chỉ còn một thành viên. Có thể tìm cộng đồng mới, chiêu mộ người, nhận nuôi hoặc sống du hành nếu bối cảnh cho phép. Không bảo đảm tự tái tạo dân số. Quyền chủ động chơi lại luôn còn.
