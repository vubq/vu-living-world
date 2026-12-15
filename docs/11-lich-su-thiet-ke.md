# 11 · Quá trình hình thành thiết kế và đánh giá khả thi

[Trang đầu](../README.md) · [Tiếp theo · Thời gian và máy chủ](12-thoi-gian-va-may-chu.md) · [Bách khoa thế giới](../VuLivingWorld_GDD.md)

Phần này lưu lại nội dung tư vấn, những giả định được làm rõ và lý do thiết kế. Khi cần xác định luật hiện hành, đối chiếu L01–L12 tại trang đầu. Những dự đoán về thời gian hay điểm đánh giá đều là nhận định ban đầu.

## 1. Từ ý tưởng ban đầu đến luật hiện tại

| Lần trao đổi | Điều được đặt ra | Cách hiểu sau khi làm rõ | Nơi cụ thể hóa |
|---|---|---|---|
| Đánh giá GDD | Thế giới tự vận hành, quan hệ nhân quả, nhiều hệ sức mạnh và di sản | Cần biến bách khoa thành các quyết định có thể chơi, có phản hồi và có cách kiểm tra | [02](02-dieu-khien.md), [05](05-mo-phong.md), [09](09-tinh-nang-va-cau-chuyen.md) |
| Xác định thể loại | Người chơi nắm một nhóm rồi phát triển thành quốc gia, giống game đế chế | Một phe có quyền nhận lệnh từ người chơi, các phe khác dùng thuật toán độc lập | [02](02-dieu-khien.md), [03](03-ai-tu-quan.md) |
| Làm rõ bản đồ và tự quản | Bản đồ hiển thị vô hạn, không điều khiển thì phe mình vẫn hoạt động | Tách camera, tạo địa hình và mô phỏng. Dùng AI cho cả phe người chơi từ đầu | [03](03-ai-tu-quan.md), [04](04-the-gioi-vo-han.md) |
| Xác định quy mô cá nhân | Trước mắt chỉ phục vụ chính người thiết kế chơi. Chết hết hoặc chọn chơi lại, nhiều nhánh phát triển | Ưu tiên tự do trải nghiệm, khởi đầu ngẫu nhiên, không bắt theo chiến dịch hay hệ thắng cố định | [01](01-luot-choi.md), [06](06-phat-trien.md), [10](10-tuy-chinh-va-vi-du.md) |
| Chốt vòng đời | Đã cân nhắc chỉ giữ thế giới, chỉ tạo lại hoặc có cả hai | Chốt cả hai lựa chọn, áp dụng như nhau cho chủ động chơi lại và chết hết | [01](01-luot-choi.md), [07](07-kien-truc-va-luu.md) |
| Tổng hợp | Giữ cả đề xuất, diễn giải, ví dụ và các hướng từng bàn | Giữ 25 chương gốc, tổ chức theo vấn đề để tra cứu, phân định luật và phần cần thử | [Mục lục](../README.md), [08](08-lo-trinh-va-kiem-thu.md) |
| Làm rõ quyền điều khiển · bản 1.1 | Người chơi có quyền cao nhất, mọi thao tác của người chơi và AI đều có thể thực hiện theo cả hai chiều | L09 quy định quyền quyết định, L10 quy định cùng khả năng hành động. AI có thể đề xuất, người chơi có quyền thay quyết định trong phe mình | [02](02-dieu-khien.md), [03](03-ai-tu-quan.md), [07](07-kien-truc-va-luu.md), [08](08-lo-trinh-va-kiem-thu.md) |
| Chốt thời gian · bản 1.2 | Thế giới luôn chạy khi máy chủ còn hoạt động, không có chế độ tạm dừng hoặc đổi tốc độ | L11 chọn 4 phút thực mỗi ngày và lịch 360 ngày. L12 tách kết nối của người chơi khỏi vòng đời máy chủ | [04](04-the-gioi-vo-han.md), [07](07-kien-truc-va-luu.md), [12](12-thoi-gian-va-may-chu.md) |

Bản đầu từng dùng chức vụ và mức phục tùng của NPC để giới hạn cả lệnh trực tiếp của người chơi. Theo cách hiểu đã được làm rõ, các yếu tố ấy ảnh hưởng đến quyết định tự quản và hệ quả xã hội. Một trưởng làng có thể không đồng tình, nhưng không có quyền gạt bỏ lệnh khả thi của người chơi. AI có cùng lựa chọn hành động và tự quyết những việc còn để ngỏ.

Một thuật ngữ có thể làm lệch thiết kế là “điều khiển”. Trong trò chơi này người chơi chỉ huy người thuộc quyền, quản lý tổ chức và chọn mục tiêu. Người chơi có thể buông toàn bộ quyền xử lý thường ngày cho AI nhưng vẫn gắn với phe trong lượt. Mối liên hệ kết thúc khi phe chết hết hoặc người chơi chủ động chơi lại. Thoát ứng dụng chỉ đóng kết nối. Nếu máy chủ chạy liên tục, khi quay lại sau 24 giờ thực, thế giới đã trải qua một năm.

## 2. Đánh giá ban đầu

| Tiêu chí | Điểm chủ quan | Lý do |
|---|---|---|
| Ý tưởng và tầm nhìn | 9,5/10 | Kết nối cuộc đời nhỏ với lịch sử của cả thế giới |
| Chiều sâu nội dung | 9,5/10 | Nhiều tầng từ sinh thái, xã hội đến giả tưởng |
| Nhất quán thế giới | 9/10 | Có nguồn gốc, điều kiện tồn tại và hậu quả |
| Tiềm năng chơi lại | 10/10 | Địa điểm, con người, quy luật và lịch sử khác nhau |
| Khả năng tạo chuyện tự nhiên | 10/10 | Quan hệ, tri thức và di cư tạo những thay đổi liên kết |
| Hoàn thiện gameplay ở bản GDD ban đầu | 5/10 | Khi đó chưa xác định rõ quyền chỉ huy và nhịp quyết định |
| Khả thi nếu làm toàn bộ ngay | 3/10 | Số hệ tương tác và chi phí kiểm thử rất lớn |
| Khả thi nếu chia giai đoạn | 8/10 | Có thể kiểm chứng từng quy luật trên nhóm nhỏ |
| Độ phức tạp kỹ thuật | 10/10 | AI nhiều cấp, mô phỏng vùng xa, lịch sử dài, chuyển lượt |

Điểm phản ánh ấn tượng khi đọc bản gốc, chưa có số liệu để chấm lại. Định hướng RTS đã làm rõ người chơi làm gì từng phút. Việc thiết kế cho cá nhân giảm nhu cầu xây hệ thống trực tuyến nhưng vẫn đòi hỏi mô phỏng hiệu quả và giao diện giúp hiểu quyết định AI.

## 3. Các trò chơi từng dùng để giải thích ý tưởng

| Tham chiếu | Khía cạnh đã dùng để hình dung VuLivingWorld |
|---|---|
| Đế Chế | Kéo chọn nhóm, chỉ định công việc, phát triển một phe trong thời gian thực |
| WorldBox | Theo dõi thế giới tự vận hành và các nền văn minh lớn lên |
| Dwarf Fortress | Quan hệ nhân quả, lịch sử và nhiều cá thể có danh tính |
| RimWorld | Nhu cầu, tính cách, gắn bó với câu chuyện cá nhân |
| Crusader Kings III | Gia phả, kế vị, quan hệ chính trị và chính danh |
| Kenshi | Thế giới có đời sống bên ngoài hoạt động người chơi |
| Civilization | Sự phát triển của văn minh và lựa chọn tri thức |
| Amazing Cultivation Simulator | Tu luyện, tông môn, truyền thừa |
| Stellaris | Đa chủng loài, giao thoa giữa các nền văn minh và khám phá vũ trụ |

Đây là các liên tưởng thiết kế đã dùng trong trao đổi. VuLivingWorld kết nối chúng bằng một cộng đồng người chơi, một lịch sử liên tục và khả năng gặp lại chính nền văn minh mình từng phát triển.

## 4. Những điều làm nên bản sắc

1. **Sinh mệnh** — Một người giữ danh tính xuyên qua đổi nghề, di cư và hóa hình. Câu chuyện thợ rèn hóa long minh họa vì sao quan hệ cũ đáng lưu.
2. **Tự chủ** — Cả quốc gia người chơi có thể sống khi không có lệnh. Các phe khác có thể tiến xa hơn người chơi.
3. **Nhân quả** — Một cuộc di cư làm nơi cũ mất thầy, nơi mới có nghề và các thế hệ sau có lý do giao thương.
4. **Di sản** — Con người có thể mất, tài sản đổi chủ, quốc gia thay tên nhưng dấu vết vẫn ảnh hưởng thế giới qua lượt sau.
5. **Khả năng quan sát** — Nếu người chơi chỉ thấy vô số chấm nhỏ, chiều sâu rất khó cảm nhận. Phải cho phép mở lai lịch, lý do, nguồn tin và hậu quả.

Bốn ý tưởng nổi bật ngay từ GDD là danh tính liên tục, tri thức thuộc về người và xã hội, nhiều con đường sức mạnh cùng tồn tại, cùng khả năng tiếp tục sau khi mất nước. Tình huống một người sở hữu sức mạnh lớn mà không tự quản được cả nền văn minh giữ giá trị cho những nghề và xã hội khác.

## 5. So với mô hình RTS đơn giản từng dùng để giải thích

| Khía cạnh | Mô hình đơn giản để đối chiếu | Cách VuLivingWorld mở rộng |
|---|---|---|
| Dân cư | Đơn vị lao động | Người có gia đình, nghề, ký ức và ước mơ |
| Gia tăng dân số | Tạo đơn vị | Sinh, nhận thành viên, nhập cư, sáp nhập |
| Công nghệ | Mở nút trên cây | Người học, tài liệu, kỹ thuật và điều kiện phổ biến |
| Tuổi thọ | Đơn vị tồn tại đến khi bị loại | Cơ thể, tuổi, điều kiện sống và tu luyện |
| Nhân vật xuất chúng | Vai trò định trước | Có thể trưởng thành từ dân thường |
| Phe | Danh sách đầu lượt | Hình thành, tách, nhập, lưu vong, tái lập |
| Tài nguyên | Khai thác và tiêu dùng | Tái tạo, suy giảm, sở hữu, vận chuyển, ảnh hưởng môi trường |
| Chủng loài | Đi cùng lựa chọn phe | Cùng chung sống, khác quốc tịch, có thể chuyển hình thái |
| Thời đại | Qua mốc nâng cấp | Lịch sử nhìn lại từ tri thức và cách xã hội thay đổi |
| Thất bại | Mất căn cứ có thể kết thúc | Còn thành viên vẫn tiếp tục. Chết hết mở lựa chọn về thế giới. |
| Lịch sử | Diễn biến trong trận | Dấu vết nhiều thế hệ và nhiều lượt |

## 6. Tám câu hỏi thiết kế từng đặt ra

| Câu hỏi | Câu trả lời dùng để thiết kế |
|---|---|
| Khởi đầu có gì? | Một nhóm có người, khả năng, nhu cầu, hành trang và chút hiểu biết địa phương |
| Người chơi là ai? | Người định hướng phe xuyên thế hệ, không phụ thuộc một vua hay cơ thể |
| Dân nghe theo vì sao? | Khi tự quản, cư dân cân nhắc luật, lợi ích và lòng tin. Lệnh trực tiếp của người chơi có quyền ưu tiên cao nhất trong phe |
| Chỉ huy được bao nhiêu? | Từ một người đến toàn phe qua nhóm, chính sách và ủy quyền. Chưa đặt giới hạn chọn cứng |
| Hòa bình làm gì? | Theo dõi gia đình, phát triển nghề, mở trường, khai phá, ngoại giao, khảo cổ và nghiên cứu |
| Tìm thiên tài thế nào? | Qua quan sát, thầy, sự kiện, tin được báo và khả năng thực tế |
| Vì sao còn muốn chơi sau 500 năm? | Theo hậu duệ, gặp nền văn minh xa, giải bí ẩn, thấy hậu quả chính sách và di sản cũ |
| Tác động sự kiện thế nào? | Chỉ huy, cấp nguồn lực, đặt điều kiện, thay luật, giao quyền hoặc quyết định đứng ngoài |

## 7. Rủi ro và cách giảm

| Rủi ro | Ví dụ | Phản ứng thiết kế |
|---|---|---|
| Mô phỏng quá tốn | Một triệu người cùng tìm đường, mọi vùng nghĩ mỗi khung hình | Mô phỏng nhiều cấp, sự kiện, lịch cập nhật riêng và chạy thử không đồ họa |
| Không nhìn thấy câu chuyện | 100.000 nhân vật nhưng không ai đáng nhớ | Ghim người, phát hiện bước ngoặt, xem nguyên nhân và tiểu sử |
| Một hệ thống trị tuyệt đối | Tu tiên vừa trường sinh vừa giải quyết mọi khâu sản xuất | Đặt điều kiện, giới hạn, chi phí và nhu cầu tương hỗ |
| Quản lý quá nhiều | Điều động từng người khi dân số lên 100.000 | Chuyển lên chính sách, phân quyền theo địa phương và nhóm |
| Lịch sử phình to | Mỗi bữa ăn lưu mãi | Giữ bước ngoặt, tổng hợp số liệu, rút gọn phần không còn tác động |
| Người chơi mất quyền chủ động | AI thay lệnh hoặc chờ duyệt mãi | Ưu tiên, phạm vi, điều kiện kết thúc, tự trả quyền và lý do rõ |
| Tái sử dụng thế giới làm lộ dữ liệu | Lượt 2 biết mọi bí mật của đế quốc cũ | Tách tri thức trong lượt, sử lưu trữ và công cụ kiểm thử |

## 8. Kho tính năng bổ sung theo mức ưu tiên ban đầu

| Mức | Nội dung và công dụng |
|---|---|
| Rất cao | Ghim NPC, báo tin theo người và gia tộc để tạo gắn bó. Bản đồ lịch sử, lý do việc bị chặn và quan sát tự do giúp hiểu thế giới. Bản 1.2 loại bỏ đề xuất cũ về tạm dừng, tăng tốc và tự dừng ở biến cố. Người chơi có thể theo dõi sự kiện qua cảnh báo và bản tin khi trở lại. |
| Cao | Phiên dịch, thư từ, tin tức và báo chí cho phép thông tin thay đổi theo thời gian. Khảo cổ phục dựng quá khứ. Thị trường lao động, tuyển nhân tài, đặc sản và hàng địa phương tạo động lực giao thương. |
| Cao | Luật pháp tự định nghĩa, danh hiệu từ thành tựu và tổ chức tự thành lập giúp cộng đồng có bản sắc. Đề xuất làm dữ liệu mở rộng sớm, hỗ trợ mod đầy đủ về sau. |
| Trung bình | Lịch riêng cùng quy đổi về giờ thế giới, ngôn ngữ và chữ viết thất truyền, giấc mơ, tiên tri, điềm báo, linh giới, luân hồi và ký ức tiền kiếp. |

Ví dụ thương nhân đưa tin chậm, báo địa phương diễn giải theo lợi ích của người xuất bản, học giả đối chiếu thư gốc. Hai quốc gia có thể gọi cùng một ngày bằng hai niên hiệu khác nhau nhưng vẫn chỉ có một mốc thời gian. Danh hiệu do người đời gán qua thành tựu có nhân chứng. Điềm báo có thể gợi hướng điều tra, độ tin cậy phụ thuộc quy luật thế giới và người giải thích.

## 9. Ước lượng ban đầu và điều kiện đi kèm

Giả định một người phát triển toàn thời gian, đồ họa 2D, có AI hỗ trợ lập trình. Khoảng thời gian dưới đây được nêu từ lần tư vấn đầu, tính tích lũy, chưa dựa trên tốc độ thực. Mốc phát hành sớm được giữ để tra cứu. Dự án hiện ưu tiên bản cá nhân chơi được.

| Cột mốc ban đầu | Thời gian tích lũy phỏng đoán |
|---|---|
| Nguyên mẫu mô phỏng | 1–3 tháng |
| Làng tự vận hành có thể chơi | 4–8 tháng |
| Nhiều làng, kinh tế và tri thức | 8–16 tháng |
| Quốc gia, quan hệ và chính trị | 16–30 tháng |
| Bản có chiều sâu từng gọi là Early Access | 2–4 năm |
| Phần lớn tầm nhìn dài hạn | 5–10 năm hoặc lâu hơn |

Sai số lớn nhất nằm ở tương tác chéo, lỗi mô phỏng dài hạn, giao diện và hiệu năng. Đánh giá lại sau khi đo thời gian hoàn thành vòng chơi đầu tiên và chạy qua nhiều thế hệ. Không dùng bảng này làm hạn bàn giao.

## 10. Sơ đồ tra cứu toàn bộ GDD

| Chương gốc | Nội dung | Phần triển khai ý tưởng |
|---|---|---|
| 1–3 | Linh hồn, vũ trụ, địa lý, khí hậu và sinh thái | 01, 04, 05 |
| 4–8 | Chủng loài, danh tính, tự chủ, gia đình và sức khỏe | 01, 03, 05, 09 |
| 9–12 | Nghề, học vấn, văn hóa, tín ngưỡng, tài nguyên và đô thị | 03, 05, 06, 09 |
| 13–15 | Quyền lực, di cư, giao thoa, tri thức và phát minh | 03, 05, 06 |
| 16–19 | Sức mạnh, cơ duyên, khám phá, bí cảnh, cộng sinh | 04, 06, 09, 10 |
| 20–22 | Quan hệ giữa nước, hậu quả xung đột, sụp đổ và phục quốc | 01, 03, 05, 10 |
| 23–25 | Di sản, biến cố, thời đại và các câu chuyện | 05, 07, 09, 10 |

Bốn tài liệu từng được đề xuất là gameplay, mô phỏng, kiến trúc và roadmap. Bộ hiện tại tách gameplay thành 01–02, mô phỏng thành 03–06, kiến trúc ở 07, lộ trình ở 08. Các phần 09–11 giữ tính năng mở rộng, ví dụ, đánh giá và cách hiểu thay đổi. [Bách khoa](../VuLivingWorld_GDD.md) giữ đủ 25 chương và 12 câu chuyện. Bản 1.1 cập nhật chương 1, 6 và 13 theo L09 và L10. Bản 1.2 bổ sung tài liệu 12 và cập nhật chương 2 của bách khoa theo L11 và L12.
