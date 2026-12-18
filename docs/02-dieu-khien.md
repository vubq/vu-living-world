# 02 · Điều khiển và giao diện

[Trang đầu](../README.md) · [Tiếp theo · AI tự quản](03-ai-tu-quan.md)

**Luật áp dụng** — L01, L03, L04, L06, L09–L12. Bố cục, thao tác và các mức ủy quyền bên dưới là đề xuất cho máy tính cá nhân.

## 1. Mười phút đầu tại điểm khởi đầu ngẫu nhiên

Mười phút thực dưới đây tương ứng hai ngày rưỡi trong game. Nhóm mười hai người dừng bên một bãi bồi. Màn hình mở ở thời điểm có thể quan sát ngay. Bảng phe cho biết kho đủ sáu ngày và một trận mưa lớn có thể làm ngập bãi. Hai người đã tìm củi, vài người tìm thức ăn và người khác dựng chỗ trú. Không cần lần lượt chọn từng người để khởi động làng.

| Thời điểm minh họa | Quyết định của bạn | Nếu để AI tiếp tục |
|---|---|---|
| Phút 0–1 | Xem nhóm có ai biết dựng nhà, tìm đường, giữ giống | Nhóm khảo sát nước và đất cao, kiểm tra hành trang. |
| Phút 1–3 | Khoanh vùng dựng trại, giữ bờ sông làm bến | Chọn nơi theo khoảng cách đến nước, nguy cơ ngập và công đi lại. |
| Phút 3–5 | Cử ba người tìm chợ bên kia đèo | Chỉ cử người nếu đủ lương cho đường về và còn nhân lực trông trại. |
| Phút 5–8 | Chuyển camera theo đoàn, hẹn báo tin khi kho còn ba ngày | Trại vẫn phân việc. Đoàn tránh đoạn đường bị lũ và ghi điều đã thấy. |
| Phút 8–10 | Đổi hàng, học cách bảo quản lương hoặc rút về | Người dẫn đoàn chọn trong phạm vi hành trang, hiểu biết và chính sách. |

Nhịp chơi lặp lại khi có tin mới. Nhìn ra cơ hội, quyết định có can thiệp hay không, quan sát kết quả, điều chỉnh chính sách. Người thích quan sát có thể theo dõi một gia đình thay cho quản lý sản xuất.

## 2. Bốn phạm vi điều khiển

| Phạm vi | Chọn gì | Quyết định | Phản hồi cần thấy |
|---|---|---|---|
| Cá nhân | Một cư dân | Giao việc, theo dõi, học nghề, nghỉ hoặc trở về | Ý định hiện tại, lý do, nhu cầu, thời điểm dự kiến xong |
| Nhóm | Nhiều cư dân, một đoàn | Di chuyển, khảo sát, dựng trại, vận chuyển, chia nhóm | Đủ người và hành trang chưa, ai dẫn đầu, lối về |
| Địa phương | Làng, cảng, vùng đất | Khoanh đất, quy hoạch, ưu tiên lao động, đặt mức dự trữ | Năng lực thực tế, thời gian chờ, vật tư thiếu |
| Phe | Toàn cộng đồng | Chính sách phát triển, quan hệ đối ngoại, ủy quyền | Địa phương nào thực hiện được, chi phí và hậu quả |

Khi bấm vào cư dân của phe khác, chỉ mở thông tin đã biết và các hành động giao tiếp hợp lệ. Liên minh, cùng huyết thống hoặc từng là phe người chơi không tự cấp quyền. Kiểm tra lại quyền lúc thi hành vì một người có thể rời phe sau khi nhận lệnh.

### Phạm vi hành động dạng game đế chế

Có thể kéo chọn dân để khai thác, xây, học nghề hoặc vận chuyển. Có thể chiêu mộ nhân tài, tổ chức thám hiểm, chỉ huy quân đội thuộc quyền, quy hoạch đô thị, ban hành chính sách, mở rộng lãnh thổ, thu phục cộng đồng hoặc chinh phục và quản trị vùng mới. Các quyết định đối ngoại còn gồm giao thương, liên minh, bảo hộ, kết hôn chính trị nếu các bên chấp thuận, mời nhân tài, trao đổi tri thức, sáp nhập hoặc công nhận tự trị. Chiếm được một địa điểm không tự mang lại lòng trung thành của dân ở đó.

### Từ việc AI đang làm đến lệnh của người chơi

Bất kỳ hành động nào AI có thể chọn đều phải có cách thực hiện trực tiếp trên giao diện. Điều này đúng cả với hành động cá nhân ít gặp, chẳng hạn nhận học trò, đổi nghề hoặc từ chối một lời mời. Người chơi có thể chủ động bắt đầu việc đó ngay khi đủ điều kiện, kể cả khi AI chưa từng đề xuất.

| Tình huống | Người chơi có thể làm gì? | Khi giao AI tự quản |
|---|---|---|
| Một cư dân học nghề | Chọn người học, thầy và nghề, đổi thầy hoặc dừng học | AI cũng chọn được từng thông số và đánh giá khi nào nên đổi |
| Một đoàn định đổi lương lấy gỗ | Xem đối tác, số lượng và giá, sửa hoặc hủy trước khi giao | AI có thể đề xuất, mặc cả, nhận, từ chối hay rút đề nghị |
| Làng đang dựng kho | Chọn lại vị trí, nhân lực và mức ưu tiên, đình chỉ hoặc hủy dự án | AI có cùng các thao tác, tự điều phối phần người chơi để trống |
| Quốc gia cần người quản lý | Trực tiếp bổ nhiệm, miễn nhiệm, giao mục tiêu hoặc điều chỉnh chính sách | AI có thể đưa ra và thi hành những quyết định đó khi được giao |

Đề xuất có bảng **Hành động** cho đối tượng đang chọn. Mỗi dòng hiển thị tham số, điều kiện, chi phí, lệnh hiện tại và bên ra lệnh. Từ việc AI đang làm, chọn **Tiếp quản** để mở đúng thông số hiện tại. Cho sửa riêng một phần hoặc nhận toàn bộ việc. Có thể giao lại mà không làm mất tiến độ.

Ví dụ bạn yêu cầu giữ ba người đi tìm chợ và tự chọn đích đến. AI vẫn có thể lo lương và tìm đường. Nếu bạn chỉ định cả đường đi, AI phải giữ đường đó. Nếu cầu gãy, AI báo đoạn bị chặn và gợi ý đường khác để bạn quyết định.

## 3. Thao tác đề xuất

| Thao tác | Kết quả |
|---|---|
| Bấm trái, kéo khung, giữ Shift | Chọn một, chọn nhiều, thêm hoặc bớt người trong vùng chọn |
| Bấm phải lên đất, công trình hoặc người | Hiện hành động theo đối tượng. Lệnh rõ ràng có thể thực hiện ngay. |
| Giữ Shift khi giao lệnh | Nối việc vào hàng đợi hiện có, hiển thị số thứ tự trên bản đồ |
| Ctrl + số, sau đó phím số | Lưu và gọi nhóm. Nhấn lần nữa để đưa camera tới nhóm. |
| Kéo chuột giữa, cuộn | Di chuyển camera, thay đổi tỷ lệ từ người đến vùng |
| Esc | Thoát thao tác đang vẽ, bỏ chọn hoặc mở trình đơn. Không hủy cả công trình ngoài ý muốn. |
| Trả về tự quản | Gỡ lệnh riêng đã chọn, bàn giao phần có thể tiếp tục cho cấp phụ trách |

Thời gian vẫn trôi khi mở menu, xem dự kiến hoặc soạn hàng lệnh. Máy chủ kiểm tra mục tiêu, quyền và tài nguyên tại lúc tiếp nhận. Nếu điều kiện đã đổi, báo rõ phần còn hợp lệ trước khi xác nhận thay đổi. Có thể đổi phím. Lưu thao tác chuột thay thế cho các phím tắt chính.

## 4. Một lệnh xây cầu nhìn từ phía người chơi

1. Chọn hai bờ. Bản xem trước đánh dấu nhịp cầu, điểm nối đường, người có nghề, vật tư dự kiến và số ngày công.
2. Chọn **Giao làng tự lo** hoặc chỉ định đội. Giao cho làng tạo một yêu cầu có mục tiêu, AI tìm người và đường chuyển vật liệu.
3. Bảng tiến độ phân biệt **chờ khảo sát**, **chờ vật tư**, **đang làm**, **tạm ngưng**, **hoàn tất** và **đã hủy**.
4. Nếu thiếu gỗ, thông báo đưa ra lựa chọn thay nguồn, chờ, giảm quy mô hoặc hủy. Cho thấy việc nào sẽ bị chậm nếu tăng ưu tiên.
5. Khi hoàn thành, đường đi mới tác động đến giao thương. Nhân lực trở về tự quản. Nhật ký ghi ai xây, bên nào trả vật tư và việc gì thay đổi.

Ví dụ phản hồi tốt khi có trở ngại:

> **Cầu gỗ đang chờ 6 gỗ.** Kho có 10, trong đó 8 đã dành cho nhà trú trước mùa mưa. Có thể chờ chuyến bè vào ngày mai hoặc điều chỉnh phần gỗ dành cho nhà trú.

## 5. Giao quyền mà không chặn trò chơi

Mặc định mọi lĩnh vực tự quản. Bạn có thể thay riêng ở cấp phe hoặc địa phương. Các mức này chỉ quy định khi nào AI được tự quyết. Ở mọi mức, bạn vẫn có thể ra lệnh trực tiếp ngay mà không cần đổi chế độ hay xin phép quan chức.

| Mức | Ai hành động | Khi người chơi không trả lời |
|---|---|---|
| Tự động | AI tự quyết trong chính sách, ghi lại việc đáng chú ý | Tiếp tục làm việc |
| Hỏi trước việc lớn | AI tự lo thường ngày, đề nghị duyệt việc có hậu quả dài hạn | Theo phương án đã thông báo khi hết hạn, thường là giữ nguyên trạng |
| Chỉ làm theo chỉ thị | AI giữ sinh hoạt và nghĩa vụ đang có, không tự mở dự án tùy chọn trong lĩnh vực bị khóa | Chờ ở đúng lĩnh vực đó, cảnh báo nếu chặn mục tiêu khác |

Một lần kéo chọn đơn vị không làm đổi mức ủy quyền. Một lần giao lệnh không bật chế độ thủ công vĩnh viễn. Nút **Trả hết về tự quản** liệt kê việc sẽ được bàn giao trước khi xác nhận.

Mỗi chính sách nên có phạm vi, thời hạn, ưu tiên và điều kiện kết thúc. Ví dụ “Khu định cư dự trữ đủ 15 ngày trước khi xuất lương, áp dụng đến hết mùa mưa”. Nếu mục tiêu xung đột, cho biết chính sách nào đang ràng buộc và cho sửa ngay tại đó.

## 6. Màn hình chính và mức thu phóng

| Vị trí | Thông tin | Tương tác |
|---|---|---|
| Thanh trên | Ngày, mùa, trạng thái kết nối, người còn sống, số ngày dự trữ tại nơi đang xét | Mở lịch, chuyển địa phương, xem cách tính |
| Giữa | Địa hình, hoạt động và dấu hiệu nguy cơ | Chọn người, xem đường dự kiến, theo dõi đoàn |
| Bên trái | Danh sách nơi định cư, đoàn, người được ghim | Nhảy camera, lọc theo tình trạng, xem lần nhận tin cuối |
| Bên phải | Hồ sơ hoặc việc đang chọn | Giải thích “Vì sao?”, giao việc, đổi ưu tiên, trả tự quản |
| Dải dưới | Lệnh phù hợp và tin theo mức quan trọng | Xem bước ngoặt, duyệt đề nghị, mở nguyên nhân |

Phóng gần để xem cá thể và công trình. Tầm làng hiển thị kho, nơi thiếu lao động và đường vận chuyển. Tầm vùng hiển thị các đoàn, ranh giới đã biết và quan hệ. Giữ đối tượng đang chọn khi đổi tỷ lệ. Dùng ký hiệu kèm chữ cho cảnh báo, không dựa riêng vào màu.

**Chuẩn giao diện pixel toàn diện (PC và Mobile):** Toàn bộ khung bảng điều khiển, hộp thoại, nút lệnh, thanh tài nguyên, biểu tượng, con trỏ chuột và **font chữ tiếng Việt** đều là **tài nguyên pixel art đồng bộ** (khung 9-slice sắc cạnh, phóng đại Nearest-Neighbor, font pixel tiếng Việt đủ 6 thanh điệu và dấu mũ không dính chữ). Lớp bố cục HUD thích ứng linh hoạt theo kích thước màn hình để hiển thị rõ nét, không cắt chữ hay chồng chữ trên cả PC lẫn điện thoại màn dọc. Khi nhân vật hoặc đội quân đi khuất sau mái nhà, tường thành hay rừng rậm, hiển thị bóng X-Ray dạng caro theo màu phe để người chơi luôn chọn và chỉ huy chính xác.

## 7. Theo dõi khi thế giới chạy liên tục

- **Ghim** người, gia tộc, tổ chức, địa điểm hoặc đoàn. Không tự cấp kiến thức mới cho phe khi ghim.
- **Cảnh báo khi** có nguy cơ hết lương, phát hiện khu dân cư, gặp cơ duyên, mất người được ghim hoặc sắp ra quyết định quan trọng. Bộ lọc tùy chọn theo lượt.
- **Hẹn thông báo** theo ngày hoặc điều kiện. Sự kiện đi vào nhật ký dù không có giao diện đang mở. Lần trở lại tiếp theo hiển thị bản tổng hợp những gì đã thay đổi.
- **Tin thường** gom theo ngày và địa phương. Chỉ một thông báo cho nhiều việc cùng thiếu một chuyến gỗ.
- **Biên niên sử** cho lọc ai, ở đâu, khi nào, nguồn tin và hệ quả. Xem lại bản đồ cũ chỉ đọc, không tua ngược trạng thái chơi.

## 8. Điều cần quan sát khi thử

Có thể rời camera khỏi làng, đi theo đoàn, hiểu vì sao cầu bị ngưng và xử lý ngay mà không phải điều khiển từng người vận chuyển. Khi quay về, người chơi giải thích được ba thay đổi lớn của làng và việc nào đã xảy ra do lệnh của mình.
