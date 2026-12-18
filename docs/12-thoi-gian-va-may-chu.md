# 12 · Thời gian và thế giới chạy liên tục trên máy chủ

[Trang đầu](../README.md) · [Vòng đời lượt chơi](01-luot-choi.md) · [Kiến trúc](07-kien-truc-va-luu.md) · [Bách khoa thế giới](../VuLivingWorld_GDD.md)

**Luật L11–L12** — Máy chủ mô phỏng thế giới liên tục, nhanh hơn thời gian thực theo một tỷ lệ cố định. Đóng cửa sổ game, mất mạng hay tắt thiết bị dùng để chơi đều không ảnh hưởng đến thế giới nếu máy chủ vẫn hoạt động. Người chơi và AI đều không có lệnh dừng đồng hồ, đổi tốc độ hoặc nhảy tới một sự kiện.

**Nhịp thời gian chọn cho bản 1.2 là 1 ngày trong game bằng 4 phút thực.** Tỷ lệ này áp dụng cho mọi phe, mọi lượt và mọi vùng.

## 1. Lịch và cách quy đổi

Một ngày có 24 giờ, một tháng có 30 ngày, một mùa có 3 tháng và một năm có 4 mùa. Năm chuẩn có 360 ngày. Các nền văn minh có thể đặt tên, niên hiệu và lễ riêng theo cùng một trục thời gian.

| Thời gian máy chủ thực sự chạy | Thời gian trong thế giới | Ý nghĩa khi chơi |
|---|---|---|
| 1 giây | 6 phút | Đồng hồ lịch tiến đều |
| 10 giây | 1 giờ | Một ca làm 8 giờ kéo dài 80 giây thực |
| 1 phút | 6 giờ | Khoảng một phần tư ngày |
| **4 phút** | **1 ngày** | Một chu kỳ ngày đêm |
| 20 phút | 5 ngày | Có thể theo dõi một chuyến đi ngắn |
| 1 giờ | 15 ngày | Nửa tháng |
| 2 giờ | 30 ngày | Một tháng |
| 6 giờ | 90 ngày | Một mùa |
| 8 giờ | 120 ngày | Bốn tháng khi bạn đi ngủ |
| 12 giờ | 180 ngày | Nửa năm |
| **24 giờ** | **360 ngày** | **Một năm** |
| 7 ngày | 7 năm | Trẻ lớn lên, học trò có thể thành thợ |
| 30 ngày | 30 năm | Có thể theo dõi một thế hệ nối nghiệp |
| 100 ngày | 100 năm | Một thế kỷ của thế giới |

Phép tính dùng thời lượng máy chủ hoạt động. **Giây trong game = giây hoạt động thực × 360.** Hệ số 360 là hằng số của đồng hồ, không phải một mức có thể chọn. Một thế giới 5.000 năm tuổi lúc khởi tạo chỉ có mốc lịch ban đầu khác.

## 2. Vì sao chọn bốn phút?

Một buổi chơi nửa giờ đủ để quan sát bảy ngày rưỡi, giao việc, theo một đoàn và thấy một số kết quả. Đi làm tám tiếng khiến làng đi qua bốn tháng. Sau mỗi ngày thực, bạn thấy thêm một năm lịch sử. Một em bé cần 18 ngày thực để tròn 18 tuổi. Một nhân vật sống 80 năm có thể đồng hành cùng bạn gần ba tháng thực.

Chi phí của lựa chọn này là các câu chuyện hàng nghìn năm diễn ra rất chậm. Nếu máy chủ chạy liên tục, 1.000 năm cần 1.000 ngày thực. Để khám phá di tích cổ từ đầu, có thể chọn một thế giới đã có quá khứ khi tạo mới. Đây là khởi tạo lịch sử, không có nút bỏ qua thời gian trong lượt.

Khi đăng nhập đúng một giờ cố định mỗi ngày, người chơi thường thấy cùng mùa ở cùng địa phương. Bản tin theo mùa nên lưu những chuyển biến đã bỏ lỡ. Thời tiết, thời điểm gieo trồng và khí hậu có thể khác nhau theo vùng và theo năm mà vẫn dùng một đồng hồ chung.

## 3. Phân biệt thế giới, lượt chơi và kết nối

| Tình huống | Thế giới | Phe và lượt của người chơi |
|---|---|---|
| Quan sát, mở menu, xem sử hoặc đang soạn lệnh | Vẫn chạy | AI tiếp tục phần đã giao. Việc chưa gửi chưa có hiệu lực. |
| Thoát game, mất mạng hoặc đóng ứng dụng | Vẫn chạy nếu máy chủ còn hoạt động | Giữ lượt, quyền chỉ huy, mục tiêu, lệnh đã tiếp nhận và chính sách tự quản. |
| Kết nối lại | Đọc trạng thái hiện tại | Hiện thay đổi từ lần xem trước, lệnh bị chặn và các quyết định cần chú ý. |
| Thành viên cuối chết lúc vắng mặt | Các phe khác và lịch sử tiếp tục | Máy chủ chốt kết quả đúng lúc chết hết. Lần mở tiếp theo hiện kết quả. Không tự sinh nhóm mới. |
| Xem kết quả hoặc cân nhắc chơi lại | Vẫn chạy trong lúc chờ | Kết quả lượt cũ giữ nguyên. Nếu phe còn sống, mở hộp thoại chưa phải là xác nhận rời phe. |
| Xác nhận giữ thế giới | Giữ mốc hiện tại trên máy chủ | Bắt đầu lượt mới tại điểm ngẫu nhiên. Phe cũ còn sống chuyển sang tự quản hoàn toàn. |
| Xác nhận xóa và tạo mới | Chuyển sang thế giới mới sau khi tạo thành công | Không tự xóa khi mất kết nối hoặc chờ quá hạn. |
| Tiến trình mô phỏng dừng hoặc máy chủ tắt | Dừng tại trạng thái đã lưu hợp lệ | Khi khởi động lại, tiếp tục từ mốc bền vững gần nhất. Không cộng thời gian máy chủ ngừng hoạt động. |

Nếu thiết bị chơi cũng chính là máy chủ, tắt nguồn thiết bị sẽ dừng cả mô phỏng. Muốn tắt máy chơi mà thế giới vẫn tiến, máy chủ phải chạy trên thiết bị còn hoạt động. Đây là game một người chơi. Máy chủ riêng có thể chỉ phục vụ chủ thế giới.

## 4. Một đêm vắng mặt tại khu định cư khởi đầu

Bạn đăng xuất vào 22 giờ thực, đúng lúc trời sáng ngày 1 tháng 2 năm 137 trong game. Bạn đã đặt mục tiêu giữ giống, dành lương cho đoàn và giao phần việc còn lại cho trưởng làng. Nếu máy chủ chạy liên tục, 6 giờ sáng hôm sau bạn trở về đúng giờ đó ngày 1 tháng 6 năm 137.

Trong 120 ngày này, AI thu hoạch, trừ khẩu phần, điều chuyển hàng và phản ứng với lũ theo chính sách. Bản tin khi trở về có thể ghi “Bến mới đã mở. Hai hộ chuyển lên đồi. Đoàn qua đèo chậm bảy ngày. Kho còn đủ 18 ngày nếu không có thêm nguồn.” Mỗi dòng cho xem nguyên nhân và tình trạng hiện tại.

Nếu người cuối cùng chết sau 2 giờ thực kể từ lúc rời đi, lượt kết thúc ở ngày 1 tháng 3. Đến khi bạn trở lại, thế giới đã sang ngày 1 tháng 6. Màn hình kết quả hiển thị cả hai mốc. Chọn giữ thế giới sẽ bắt đầu nhóm mới ở tháng 6.

## 5. Chơi được khi không thể ngừng thời gian

- **Lệnh theo điều kiện.** Ví dụ cho phép đổi hàng khi dự trữ dưới 15 ngày, dành giống trước khi xuất kho và cho đoàn tự về nếu không tìm thấy chợ. Máy chủ đánh giá khi điều kiện thay đổi.
- **Thời hạn rõ ràng.** Hiển thị song song thời gian trong game và thời gian thực còn lại. Một đề nghị hết hạn sau 3 ngày trong game tương ứng 12 phút thực. Cho biết trước AI sẽ làm gì nếu không nhận câu trả lời.
- **Giữ quyền chủ động.** Việc bạn đã chốt không bị xóa khi mất kết nối. Mục nào yêu cầu duyệt mà không có phương án mặc định thì chỉ việc đó chờ. Phần khác vẫn chạy. Khi trở lại, bạn có thể can thiệp ngay.
- **Tóm tắt thay cho ngắt quãng.** Ghim nhân vật, đặt mốc theo dõi, gom tin theo mùa. Một biến cố quan trọng tạo bản ghi và cảnh báo trong game, không tự dừng thế giới hoặc tự gửi thông báo ra ngoài.
- **Thao tác theo nhịp người chơi.** Đồng hồ lịch không nhân tốc độ chuột, camera, hiệu ứng hoặc hoạt ảnh lên 360 lần. Tổ chức đường đi, hàng lệnh và thông báo sao cho thao tác vẫn dễ quan sát ở tỷ lệ này.

## 6. Tác động tới cân bằng

Ở giai đoạn khởi đầu, sáu ngày lương chỉ tương đương 24 phút thực nếu mọi nguồn bổ sung ngừng lại. Mục tiêu của AI là duy trì sinh kế, dự báo mùa vụ và tìm cách thích ứng ngay từ đầu. Không nên buộc người chơi phải đăng nhập mỗi 24 phút chỉ để phát lệnh kiếm ăn.

Thử một đêm vắng mặt trong cả điều kiện thuận lợi và mất mùa. Phân biệt thất bại có nguyên nhân trong thế giới với lỗi như chờ duyệt vô hạn, dừng sản xuất vì không có camera hoặc ngừng tìm việc khi đóng giao diện. Không cấp miễn phí lương thực, bất tử hay bảo hộ đặc biệt cho phe người chơi.

## 7. Thể loại và cách nhìn thế giới

**Định hướng từ lần tư vấn trước** — Sandbox RTS một người chơi kết hợp mô phỏng sự sống, quản lý khu định cư và phát triển văn minh. Có thể đi từ sinh tồn, xây thành phố, nhập vai cùng đoàn thám hiểm đến quản trị quốc gia hoặc quan sát. Mọi cách chơi đều dùng chung nhịp máy chủ. Đồ họa dưới đây là đề xuất, chưa phải yêu cầu kỹ thuật đã khóa.

| Mức nhìn | Ưu tiên hiển thị |
|---|---|
| Cá nhân | Ngoại hình, chủng loài, biểu cảm, công việc và quan hệ |
| Làng | Sinh hoạt, ruộng, công trình, kho và giao nhận |
| Thành phố | Khu chức năng, lao động, lưu thông, dịch vụ |
| Quốc gia | Địa phương, tuyến đường, đoàn và quan hệ đối ngoại |
| Thế giới | Lục địa, biển, khí hậu, nền văn minh và biến chuyển đã biết |

Định hướng hiển thị đã chốt là **HD-2D Nhẹ · 100% Pixel Art** ở góc nhìn 3/4 cố định, phóng theo các bậc lưới pixel nguyên (`2×`, `3×`, `4×`, `6×`) với chuẩn tỷ lệ **`1 pixel = 30 cm`** (người thường `4×6 px` trong ô `8×8`, Long Tộc `16×16`, sinh vật lớn `64×64`–`80×80`, tám hướng, tách lớp thân/cánh/bóng/hiệu ứng; toàn bộ khung bảng điều khiển, biểu tượng và font tiếng Việt cũng là pixel art). Nhịp **4 phút một ngày** và **6 giờ một mùa** điều khiển trực tiếp hiệu ứng thị giác phía client: ánh sáng ngày/đêm và bóng đổ xoay theo mặt trời, cửa sổ làng và lửa trại phát sáng Bloom ban đêm, công trình mọc dần từ đất lên kèm giàn giáo khi đang xây, chuyển sắc 4 mùa, phủ tuyết tự động lên mái nhà/cây cối vào mùa đông, mưa/tuyết/sấm sét khóa lưới pixel và sóng nước động. Toàn bộ phần hiển thị độc lập với mô phỏng; máy chủ vẫn tính cùng thế giới khi không có màn hình nào mở.
