# 04 · Thế giới vô hạn, khám phá và thời gian

[Trang đầu](../README.md) · [Tiếp theo · Mô phỏng](05-mo-phong.md)

**Luật áp dụng** — L04, L05, L08, L11, L12. Người chơi có thể đi mãi, vượt biển, mở thuộc địa và quay lại nơi từng sống. Đề xuất kỹ thuật dưới đây làm cho trải nghiệm này khả thi trên máy cá nhân có bộ nhớ và thời gian xử lý hữu hạn.

## 1. Ba công việc độc lập

| Công việc | Câu hỏi | Tác nhân kích hoạt |
|---|---|---|
| Sinh thế giới | Đất, nước, khí hậu, sinh vật và dấu tích ban đầu ở đâu? | Tạo thế giới, đoàn đi vào khu mới, yêu cầu dữ liệu vùng |
| Mô phỏng | Điều gì đang thay đổi, ai gây ra và lúc nào? | Đồng hồ chung, nhu cầu, giao dịch, hành trình, biến cố |
| Hiển thị | Người chơi được thấy gì ở tỷ lệ hiện tại? | Camera, tỷ lệ, nguồn tin và quyền quan sát |

Kéo camera có thể chuẩn bị dữ liệu nền, không được tạo tài nguyên có thể khai thác thêm, hồi sinh cư dân, tăng kiến thức của phe hay thúc nhanh sản xuất. Đoàn AI có thể mở khu vực trước người chơi. Thành phố đã tồn tại bên kia biển vẫn có tác động qua người di cư, hàng hóa, thư tín và tin đồn.

## 2. Bản đồ chia vùng

Đề xuất bản đồ 2D liên tục chia thành chunk. Một vùng có tọa độ nguyên và nhiều lớp dữ liệu. Kích thước vùng, kích thước ô và độ chi tiết đồ họa cần đo trước khi cố định.

```text
·  ·  ·  ·  ·  ·  ·     ·  Chưa cần dựng chi tiết hoặc đã lưu
·  ░  ░  ░  ░  ░  ·     ░  Trạng thái vùng và sự kiện chờ
·  ░  ▒  ▒  ▒  ░  ·     ▒  Chuẩn bị nội dung gần tầm nhìn
·  ░  ▒  █  ▒  ░  ·     █  Đang hiển thị
·  ░  ▒  ▒  ▒  ░  ·
·  ░  ░  ░  ░  ░  ·     Một đoàn đi xa có thể tạo một cụm
·  ·  ·  ·  ·  ·  ·     mô phỏng chi tiết riêng ngoài hình.
```

- **Tọa độ** — Dùng địa chỉ vùng và vị trí cục bộ. Ví dụ mỗi vùng rộng 64 ô, ô x = −1 thuộc vùng −1 tại ô 63. Chia lấy sàn để hai phía gốc tọa độ đối xứng. Dịch gốc vẽ gần camera khi đi rất xa.
- **Nền cố định** — Cùng seed, phiên bản bộ sinh, tầng thế giới và tọa độ phải cho cùng nền bất kể thứ tự mở. Tách dòng ngẫu nhiên địa hình, xã hội và lượt chơi.
- **Thay đổi có lịch sử** — Lưu nhà đã xây, cầu đã mất, kho, chủ sở hữu, trữ lượng, rừng tái sinh và dòng sông đã đổi. Không dùng seed để ghi đè hậu quả.
- **Đường nối** — Tính đường bờ, lưu vực, đèo và trục sông theo vùng lớn. Các chunk cùng đọc mốc biên chung. Một công trình bắc qua hai vùng có đúng một mã sở hữu.
- **Tải trước và thu hồi** — Chuẩn bị theo hướng di chuyển. Ưu tiên vùng có tương tác. Chỉ bỏ bộ nhớ sau khi thay đổi đã ghi bền vững. Giữ vùng vừa đi qua một khoảng ngắn để tránh tải đi tải lại sát biên.

## 3. Thứ tự sinh một vùng đất

1. Xác định lục địa, đảo, độ cao, vùng mưa, nhiệt, đại dương và nơi thoát nước ở tỷ lệ lớn.
2. Nối lưu vực, sông hồ, đầm lầy, sườn núi và thung lũng. Từ đó tính đất, khí hậu và đường đi theo mùa.
3. Gán quần xã, khả năng phục hồi, nguồn vật liệu, khoáng sản và điểm dị thường theo luật của thế giới.
4. Đặt dấu vết cư trú theo nước, nguồn sống, giao thông và lịch sử đã biết. Dùng hồ sơ vùng để xác định nền văn minh, ngôn ngữ, công trình và di tích.
5. Áp dụng thay đổi thực đã ghi và đồng bộ tới thời điểm cần tương tác. Sau cùng mới vẽ chi tiết được phép thấy.

Các tầng ngầm, tầng trời, bí cảnh, hành tinh và cảnh giới có địa chỉ riêng. Một cửa nối có hai đầu, điều kiện sử dụng và thời điểm đi đến. Chỉ cần mặt đất ở bản thử. Mô tả từng miền ở chương 2–3 và 18 [bách khoa](../VuLivingWorld_GDD.md).

## 4. Bốn mức mô phỏng

| Mức | Cần giữ | Có thể giản lược |
|---|---|---|
| Chi tiết | Người đang được điều khiển, đối tượng tương tác, vật tư, đường và công việc | Cập nhật hoạt ảnh theo mức nhìn thấy |
| Khu dân cư | Danh sách người, hộ, kho, vai trò, công trình, đơn hàng | Xử lý công việc theo ca và tuyến thay vì từng bước chân |
| Quốc gia và vùng xa | Dân số gắn với hồ sơ, sản xuất, di cư, biến cố, quan hệ | Xử lý luồng hàng theo đợt, giảm tần suất đánh giá chính sách |
| Vùng chưa mở chi tiết | Seed, ràng buộc địa lý, mốc thời gian, thông tin đã lan ra ngoài | Chỉ dựng phần quá khứ còn trống khi thật sự cần |

**Giới hạn cần công khai trong thiết kế** — Bản đồ không có biên đặt trước không có nghĩa mọi tọa độ đều chứa NPC đang chạy từng giây. Một vùng chưa có tác động có thể được dựng muộn. Một dữ kiện đã gây hậu quả phải được bảo toàn. Những người đã có tên, gia phả, quan hệ hoặc tài sản không được sinh lại thành người khác để khớp con số tổng.

Độ chi tiết phụ thuộc tương tác, mức quan trọng và chi phí. Thay đổi góc nhìn không được quyết định ai sống chết. Không mô phỏng một người đồng thời trong tổng dân số đang sản xuất của làng và trong đoàn đã rời làng.

## 5. Đồng hồ chung và lịch cập nhật

Máy chủ duy trì một đồng hồ cho toàn thế giới. Một giờ trong game bằng 10 giây thực, một ngày bằng 4 phút, một mùa bằng 6 giờ và một năm bằng 24 giờ. Tần suất bên dưới là lịch xử lý theo giờ **trong game**. Khi không còn người kết nối, có thể bỏ công việc vẽ nhưng vẫn giữ đầy đủ quy luật. [Chương 12](12-thoi-gian-va-may-chu.md) giải thích lịch và tình huống cụ thể.

| Nhịp đề xuất | Việc cần xử lý |
|---|---|
| Bước ngắn | Nhận lệnh, vị trí di chuyển, tiếp xúc |
| Theo giờ | Nhu cầu, nghỉ, ca làm và hành trình |
| Theo ngày | Thu hoạch, tiêu thụ, hao hụt, công trình |
| Theo ngày hoặc tuần | Giá, giao thương, dự trữ và vận tải liên vùng |
| Theo tháng và sự kiện | Dân số, chính sách, ngoại giao, tổ chức |
| Theo mùa, năm và thế hệ | Khí hậu, văn hóa, truyền nghề, kế thừa |
| Theo biến cố hoặc thời đại | Địa chất, đổi lưu vực, biến chuyển quy luật |
| Khi tương tác | Ký ức, quan hệ, chuyển quyền, sinh, tử, báo tin |

Tần suất tổng hợp dân số không trì hoãn ghi nhận một cái chết. Hẹn sự kiện nguy cấp đúng thời điểm. Sự kiện được theo dõi tạo thông báo. Lúc phe mất người cuối cùng, máy chủ chốt lượt đúng thời điểm đó và tiếp tục mô phỏng thế giới. Không phụ thuộc camera, kết nối hoặc việc người chơi đã đọc tin chưa.

## 6. Rời làng năm 100, trở lại năm 300

Một làng có kho lương, mười hai hộ và một cầu gỗ. Khi rời đi, ghi thời điểm, tài sản và việc chờ. Đơn giao hàng năm 112, trận lũ năm 118 và cuộc di cư năm 119 đều có mốc. Khi cần đồng bộ, xử lý từng khoảng tới biến cố tiếp theo, cập nhật người và tài sản, rồi chuyển kết quả đến vùng nhận.

Nếu lũ phá cầu, hàng sau đó phải đổi đường hoặc đến muộn. Nếu bảy hộ đã sang làng khác, họ không còn lao động ở đây. Năm 300 nơi này có thể là thị trấn, phế tích hoặc làng đã đổi chủ. Sổ cũ có thể còn tên người dựng cầu. Việc mở lại vùng hai lần không tạo thêm chuyến hàng hay người di cư.

## 7. Sương mù và thông tin địa lý

- **Chưa biết** — Giấu địa hình chi tiết và cư dân. Bản đồ nhìn xa có thể chỉ dẫn hướng theo lời kể.
- **Được kể lại** — Có nguồn, thời điểm và mức tin cậy. Vị trí gần đúng, tin có thể sai.
- **Đã khảo sát** — Giữ trạng thái lần cuối được xác nhận, không cập nhật trực tiếp hoạt động bên ngoài tầm biết.
- **Đang quan sát** — Hiện thông tin từ người hoặc địa điểm có khả năng quan sát hợp lệ.

Thương nhân có thể kể về một đế quốc chưa thấy suốt 500 năm. Thư có thể đến muộn. Đi qua biên bản đồ chưa biết không tự làm lộ mọi bí mật. Lượt mới bắt đầu với hiểu biết của nhóm mới. Chế độ xem toàn thế giới nếu bổ sung sau cần tách khỏi hiểu biết của AI và quyền chỉ huy.

## 8. Hai điểm thử quy mô lớn

**Thám hiểm xa** — Một nước 50.000 dân, đoàn 20 người đi biển 30 năm. Quê nhà có kế vị, mùa vụ, tổ chức và công nghệ mới. Đoàn có thể mở thuộc địa, giữ quan hệ với quê nhà hoặc thương lượng tự trị. Đây là kịch bản thử dài hạn, chưa phải mức hiệu năng đã đo.

**Thế giới rất đông** — Giả định một triệu cư dân, mười triệu động vật, hàng triệu cây, hàng nghìn khu định cư và hàng trăm nước qua nhiều thiên niên kỷ. Không lập sẵn mọi cặp quan hệ, không tìm đường cho mọi người mỗi khung hình. Đo chi phí thực theo quy mô ở [tài liệu 08](08-lo-trinh-va-kiem-thu.md) trước khi chọn giới hạn kỹ thuật.
