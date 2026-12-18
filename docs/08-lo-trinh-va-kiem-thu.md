# 08 · Lộ trình, bản thử và tiêu chí kiểm chứng

[Trang đầu](../README.md) · [Tiếp theo · Tính năng và câu chuyện](09-tinh-nang-va-cau-chuyen.md)

**Đề xuất lập kế hoạch.** Tất cả các ca bên dưới là việc cần thử khi có nguyên mẫu. Không coi các mốc, quy mô hay con số là kết quả chạy thật.

## 1. Bản thử nào trước?

Các quy mô đã được nêu ở nhiều thời điểm để trả lời các câu hỏi khác nhau. Dùng cấu hình khởi tạo thay cho bốn bản game độc lập.

| Cấu hình | Thành phần | Mục đích |
|---|---|---|
| Nhóm khởi đầu nhỏ | 12 người ở điểm ngẫu nhiên, kho, bãi bồi, đèo, chợ và một lựa chọn khó | Kiểm tra vòng lặp trong vài phút, quyền chỉ huy và phản hồi |
| Làng tự sống | 20 người cho thử tự quản, sau đó 30–100 NPC, một loài, vùng thử nhỏ | AI có tự kiếm ăn, dựng làng, nuôi trẻ, truyền nghề và kế vị qua 100 năm? |
| Ngôi làng đầu tiên | Người chơi khởi đầu với 50 người tại thung lũng ven sông, ba làng độc lập, rừng, núi, sông, di tích, linh khí và ẩn sĩ | Thử cảm giác khám phá, giao thương và bản sắc giả tưởng |
| Bốn phe | Một phe người chơi, ba phe AI, mỗi phe 20–30 người | Kiểm tra cùng thao tác, quyền quyết định trong từng phe, phát triển độc lập và gặp lại phe cũ |

**Thứ tự nên làm** — cho cấu hình nhóm khởi đầu nhỏ chạy được với một phe AI bên cạnh và mặt đất có thể mở vùng mới ngay từ đầu. Thử kết thúc và chơi lại trước khi thêm nội dung. Dùng cấu hình làng để kiểm tra dài hạn, rồi mở rộng bốn phe và kịch bản ẩn sĩ. Bản đồ nhỏ trong phép thử là vùng chú ý ban đầu, không phải thay đổi luật bản đồ vô hạn.

## 2. Sáu giai đoạn phát triển dài hạn

| Giai đoạn | Phần cần có | Điều kiện để đầu tư tiếp |
|---|---|---|
| 1. Làng tự sống | Bản đồ 2D, một loài, mùa, nhu cầu, nghề, nhà kho, tài nguyên, sinh tử, gia đình, AI, chọn và giao việc, lưu tải, lịch sử | Làng hoạt động qua nhiều thế hệ trên điều kiện thuận lợi. Có thể quan sát, can thiệp, rời đi, trở lại, thất bại và chơi lại. |
| 2. Xã hội | Nhiều làng, di cư, lập trại, tư hữu, chuyên môn, ước mơ, giáo dục, thương mại, tri thức, thiên tai, gia phả | Hộ chuyển đi làm thay đổi cả hai nơi. Nghề có thể được truyền, mất và tìm lại. |
| 3. Văn minh | Luật, thuế, lãnh đạo, tổ chức, quan hệ quốc tế, xung đột, kế vị, chia tách, lưu vong, phục quốc | Quốc gia thay đổi chính quyền hoặc sụp đổ, cư dân và lịch sử tiếp tục hợp lệ. |
| 4. Giả tưởng | Đa chủng loài, linh khí, ma pháp, tu tiên, huyết mạch, truyền thừa, tông môn, sinh vật dị thường, hóa hình, trường sinh | Hình thái mới có điều kiện sống mới, liên kết gia đình còn nguyên. Nhiều con đường cùng có giá trị. |
| 5. Chiều sâu lịch sử | Ngôn ngữ, văn hóa, tín ngưỡng, khảo cổ, di vật, luân hồi, linh hồn, thời đại và lịch sử đa góc nhìn | Hậu duệ có thể điều tra một sự kiện qua người, vật, nơi chốn và lời kể mâu thuẫn. |
| 6. Mở rộng giới hạn | Công nghiệp, hiện đại, cơ giới, tương lai, cảnh giới, hành tinh và nền văn minh xa lạ | Tương tác liên vùng, luật thời gian và chuyển đổi môi trường vẫn giữ nhân quả. |

Thử một cơ duyên nhỏ từ sớm. Chỉ cần một người nhận biết linh khí, gặp thầy và dạy lại cho người khác để kiểm tra chất riêng của game trước giai đoạn 4.

## 3. Bản chơi thử đầu tiên cần giao được gì?

1. Bấm Game mới, xuất hiện ở chỗ ngẫu nhiên, có thể kéo camera qua nhiều vùng liền nhau.
2. Thấy phe mình và phe AI tự kiếm sống. Chọn người, chọn nhóm, giao việc, theo dõi và trả tự quản. Có một đường phát triển dựa trên đất và một đường dựa trên trao đổi.
3. Dẫn đoàn đi xa. Quê nhà vẫn tiêu thụ lương, có thay đổi dân cư, công trình và tin gửi đến.
4. Có thể đọc lý do một người nghỉ việc, thiếu nguyên liệu, bỏ làng hoặc đề nghị đổi việc khi tự quản. Có hồ sơ, nhật ký và ít nhất một chuỗi sự kiện qua thế hệ.
5. Đóng giao diện khi một nhóm đang đi và công trình đang làm. Để máy chủ chạy độc lập, kết nối lại và xác nhận đúng tiến độ, không trùng người hay vật tư.
6. Chơi đến người cuối, hoặc chủ động chơi lại bất cứ lúc nào. Mỗi đường đều thử cả giữ và xóa.
7. Khi giữ, có thể gặp lại phe cũ do AI quản lý. Khi xóa, không còn lịch sử, định danh hay tầm nhìn của thế giới cũ trong dữ liệu dùng bởi game.

**Tạm gác cho bản cá nhân** — nhiều người chơi, máy chủ công cộng, tài khoản, đồng bộ đám mây, chống gian lận, bảng xếp hạng, thành tựu trực tuyến, cân bằng thi đấu, thương mại hóa, cốt truyện bắt buộc và hỗ trợ đồng thời nhiều nền tảng. Có thể làm công cụ chỉnh tham số và xem nguyên nhân sớm hơn các tính năng này.

## 4. Ma trận kiểm thử luật chơi

| Ca | Luật | Thiết lập và thao tác | Kết quả mong đợi |
|---|---|---|---|
| T01 | L01–02 | Chạy cục bộ, tạo nhiều lượt và ghi seed, điểm xuất phát | Điểm phù hợp, nhóm không kẹt, nhiều vị trí có thể được chọn |
| T02 | L03 | Chọn lẫn người của hai phe, ra lệnh. Thử lại khi người nhận đổi phe giữa chừng | Chỉ người hợp lệ thực hiện. Giao diện giải thích phần bị loại |
| T03 | L04 | Để yên 100 năm từ nhiều điều kiện, kiểm tra kho và việc chờ | Có hành động không cần lệnh. Phân biệt thất bại hợp lý với kẹt AI |
| T04 | L04 | Điều khiển 5 người lấy gỗ rồi trả tự quản | Người khác vẫn làm việc. Không giao trùng. Người xong việc trở về tự quản |
| T05 | L05 | Đi xa qua tọa độ âm, mở vùng theo thứ tự ngược, quay lại 200 năm sau | Cùng nền, đường nối khớp, công trình và di cư có lịch sử, không tái cấp tài nguyên |
| T06 | L06 | Cùng xuất phát, ưu tiên bến, ruộng hoặc học thầy. Chuyển hướng giữa lượt | Không khóa nhánh vô cớ, chi phí và kỹ năng cũ được giữ |
| T07 | L07 | Mất vua, nhà, đất, chỉ còn một người ở xa hoặc một trẻ nhỏ | Không kết thúc sớm. Khi người cuối chết chỉ chốt một lần |
| T08 | L07 | Sinh, chết, chuyển phe, tách đoàn hoặc biến hình cùng bước | Đếm đúng danh tính sống sau khi chốt thay đổi |
| T09 | L08 | Chủ động chơi lại → giữ thế giới | Phe cũ tự quản, hết chờ duyệt, thời gian liên tục, nhóm mới không kế thừa quyền |
| T10 | L08 | Chết hết → giữ thế giới | Di tích và lịch sử còn. Không làm sống lại phe đã chết. Khởi đầu mới ngẫu nhiên |
| T11 | L08 | Chủ động chơi lại → xóa, lần đầu hủy, lần sau xác nhận | Hủy không xóa, đồng hồ vẫn chạy. Xác nhận xóa đúng phạm vi, giữ thiết lập |
| T12 | L08 | Chết hết → thoát → mở lại → xóa | Quay về kết quả trước khi chọn. Sau xác nhận không còn dữ liệu thế giới cũ do game quản lý |
| T13 | L08 | Tắt đột ngột lúc ghi, lúc chốt và lúc dọn. Thử thiếu dung lượng | Khôi phục đúng phía điểm chốt. Không có hai lượt hoạt động, không báo xóa xong nếu còn dữ liệu |
| T14 | L04–05 | Lưu giữa chuyến hàng, kết nối lại nhiều lần, thay đổi camera và tốc độ khung hình | Không nhân đôi kho. Cùng sự kiện quan trọng với cùng lệnh và lịch mô phỏng |
| T15 | L03–05 | Phe mới đến chỗ phe cũ, tin đến muộn, đổi tầm nhìn | Biết đúng phần đã nhận, không lộ tài nguyên và người ở xa qua giao diện |
| T16 | L04–06 | Người duy nhất biết nghề mất, có hoặc không có học trò và sách | Kết quả phụ thuộc nguồn tri thức còn lại, có thể khảo cứu lại |
| T17 | L05–08 | Chơi ba lượt cùng thế giới, kiểm tra liên kết gia phả, lịch sử và di vật, sau đó tạo mới cùng seed | Lịch sử liên tục trong thế giới cũ, không lẫn sang thế giới mới |
| T18 | L10 | Với từng loại chủ thể từ cá nhân đến quốc gia, liệt kê hành động mà AI có thể chọn rồi thử trực tiếp từ giao diện, sau đó thử chiều ngược lại | Hai tập trùng nhau, kể cả tham số, chỉnh sửa, dừng và các lựa chọn ít gặp. Không có thao tác riêng của một bên |
| T19 | L10 | Chạy cùng hành động từ hai bản sao cùng trạng thái và trạng thái ngẫu nhiên, chỉ đổi người phát giữa AI và người chơi | Cùng điều kiện, chi phí, thời gian, kết quả và lý do bị chặn. Chỉ khác thông tin về nguồn lệnh và quyền ưu tiên |
| T20 | L09 | AI đã đặt người xây kho. Người chơi chuyển họ sang dựng cầu. Một đề xuất khẩn của AI đến sau, kể cả cùng bước | Cầu được ưu tiên, kho giải phóng phần chưa dùng, việc nơi khác vẫn chạy. AI không tự chuyển họ về |
| T21 | L09 | Chỉ định đích đến, để AI chọn đường. Sau đó chỉ định cả tuyến, làm đứt tuyến và tải lại | AI được chọn đường ở lần đầu. Lần sau giữ lệnh, báo chặn và đề xuất đường thay thế. Không tự đổi tuyến sau khi tải |
| T22 | L09–10 | Tiếp quản giữa việc, đổi người phụ trách, trả tự quản rồi để AI hoàn thành | Giữ tiến độ và chi phí đã phát sinh, không nhân đôi vật tư, không phục hồi lệnh cũ trái ý người chơi |
| T23 | L03, L09 | Đổi vua, giải tán hội đồng, để AI tự quản rồi chơi lại trong thế giới cũ | Quyền cao nhất giữ nguyên trong lượt và chỉ gắn với phe mới sau chuyển lượt. Phe cũ tự vận hành độc lập |
| T24 | L11 | Từ cùng mốc, đo sau 240, 21.600 và 86.400 giây máy chủ hoạt động | Lần lượt thêm đúng 1, 90 và 360 ngày theo lịch. Không trôi dần vì làm tròn |
| T25 | L11 | Mở menu, bảng lệnh, màn hình kết quả, gặp biến cố, thử các phím tắt cũ | Đồng hồ không dừng, không có thao tác đổi nhịp hoặc nhảy thời gian. Cảnh báo chỉ tạo tin |
| T26 | L12 | Đóng toàn bộ giao diện 8 giờ, để máy chủ chạy. So sánh với cùng kịch bản giữ kết nối nhưng không can thiệp | Cả hai tiến 120 ngày. AI vẫn làm việc, tự lưu và giữ các chỉ thị. Mở lại không cộng trùng thời gian |
| T27 | L07–08, L12 | Khi không kết nối, người cuối mất sau 2 giờ. Trở lại sau tổng cộng 8 giờ rồi chọn giữ | Kết quả chốt ở ngày thứ 30 đã trôi qua. Thế giới tiến 120 ngày. Chỉ tạo nhóm mới khi xác nhận, tại thời điểm hiện tại |
| T28 | L11–12 | Chạy 4 phút, tắt máy chủ đúng quy trình 1 giờ, rồi chạy thêm 4 phút | Thế giới tiến 2 ngày. Không tính giờ tắt máy và không cộng lặp giao dịch |
| T29 | L09–12 | Mất mạng giữa khi gửi lệnh, chỉnh đồng hồ thiết bị, kết nối lại nhiều lần | Đồng hồ máy chủ không đổi nhịp, lệnh chỉ thực hiện một lần, hiện đúng trạng thái và tin chưa xem |

## 5. Đo hiệu năng và xác định lỗi mô phỏng

Chạy cùng cấu hình nhiều lần, ghi máy thử, phiên bản, seed, số vùng, dân số, số quan hệ, thời gian mô phỏng, lệnh và mức hiển thị. Giữ các trường hợp dễ, khắc nghiệt và bất thường. Mọi lỗi tái hiện được cần kèm thời điểm đầu tiên sai, không chỉ trạng thái cuối.

| Cần đo | Cách so sánh | Dấu hiệu phải xem lại |
|---|---|---|
| Chi phí CPU | Thời gian mỗi bước ở trung vị và phân vị 95, số ngày mô phỏng mỗi giây | Tìm đường hoặc đánh giá mọi cặp cá thể chiếm phần lớn chi phí |
| RAM | Đi qua nhiều vùng mới, đo cả sau khi quay về và thu hồi | RAM tăng theo toàn bộ vùng từng xem dù không hoạt động |
| Hiển thị | Theo dõi thời gian khung hình khi kéo nhanh, zoom và tải mới | Khựng do ghi tệp hoặc sinh vùng ngay trên luồng hiển thị |
| Lưu | Dung lượng mỗi thế kỷ, thời gian lưu, mở và phục hồi | Lưu từng bữa ăn, dữ liệu lặp hoặc chỉ mục không thể dựng lại |
| Tự quản | Tỷ lệ sống qua mùa, việc chờ lâu, lý do chết, đường di cư | Cùng một lỗi làm mọi làng thất bại hoặc mọi seed về cùng kết quả |
| Đa dạng | Phân bố phe, nghề, tri thức, tuổi và các hướng phát triển | Một loài hay một hệ luôn thắng bất kể môi trường |

Thử lần lượt không có kết nối, có camera đứng yên, camera liên tục đổi vùng, chạy qua nhiều mùa, đóng mở ứng dụng và khởi động lại máy chủ. Với thử nghiệm dài nhiều thế kỷ, dùng đồng hồ giả lập riêng trong bộ kiểm thử, tuyệt đối không mở thao tác này trong game. Với cấp mô phỏng gần đúng, đối chiếu sự kiện quan trọng, tổng người, hàng và sai số đã định. Không đòi mọi bước chân phải trùng nhau. Chỉ đặt ngân sách FPS, RAM và độ trễ xử lý sau khi đo máy đích.

## 6. Sổ quyết định còn mở

| Câu hỏi | Phương án dùng để thử trước | Dấu hiệu cần thay đổi |
|---|---|---|
| Số người ban đầu | Dùng các cấu hình ở phần 1 | Thiếu cơ hội phân vai hoặc quá khó nhớ người |
| Mỗi bản đồ có quá khứ bao lâu? | Cho chọn tuổi hoặc ngẫu nhiên, thử từ vùng có vài dấu vết | Quá khứ không khớp hoặc chờ tạo quá lâu |
| Quyền cuối cùng khi phe tách | Chọn nhánh sống, bảo toàn danh tính cộng đồng lưu vong | Phát sinh kết thúc giả hoặc quyền điều khiển hai phe |
| Linh thể, trẻ nhỏ, người mất liên lạc | Theo bảng ở chương 01 | Người chơi bị kẹt dù vẫn còn thành viên |
| Khi chủ động rời phe | AI tiếp quản, giữ chính sách đã trở thành luật | Phe đứng yên vì hàng đợi cũ hoặc bị lệ thuộc vĩnh viễn vào mục tiêu cá nhân |
| Cần thấy bao nhiêu lịch sử cũ? | Kho sử ngoài lượt tách khỏi tri thức trong lượt | Giao diện làm lộ bí mật qua thông báo hoặc tìm kiếm |
| Chế độ toàn tri và sửa thế giới | Tách công cụ kiểm tra khỏi quyền chơi thông thường | Thay đổi quan sát làm thay đổi kết quả |
| Mức chi tiết của bản tin khi quay lại | Gom thay đổi theo mùa, ưu tiên nguy cơ còn xử lý được | Bỏ sót người được ghim hoặc lặp quá nhiều tin cũ |
| Engine, nền tảng, kích thước chunk | Thử mô phỏng độc lập và camera 2D trước | Chọn theo số đo và khả năng theo dõi người, không theo quy mô giả định |
