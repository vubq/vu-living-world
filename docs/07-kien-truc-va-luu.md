# 07 · Kiến trúc mô phỏng và lưu dữ liệu

[Trang đầu](../README.md) · [Tiếp theo · Lộ trình và kiểm thử](08-lo-trinh-va-kiem-thu.md)

**Trạng thái** — Đề xuất triển khai độc lập với engine và ngôn ngữ. Các trường bên dưới minh họa trách nhiệm dữ liệu. Đây là đặc tả để kiểm chứng bằng nguyên mẫu.

## 1. Phân tách hệ thống

```text
Lệnh người chơi ─┐
                 ├─→ Kiểm tra quyền và điều kiện → Hàng công việc
Kế hoạch AI ─────┘                                  │
                                                     ↓
Sinh vùng ↔ Trạng thái thế giới ↔ Đồng hồ, con người, sinh thái, xã hội
                   │                                 │
                   ├─→ Lưu trạng thái và lịch sử ←───┘
                   └─→ Lọc theo kiến thức của phe → Bản đồ, UI, âm thanh
```

Máy chủ mô phỏng chạy độc lập với ứng dụng hiển thị. Kéo camera và thay đổi FPS không thay kết quả kinh tế. Các bài thử lịch sử 1.000 năm dùng dữ liệu và đồng hồ kiểm thử tách biệt khỏi máy chủ chơi thật.

| Khối | Trách nhiệm | Đầu ra quan trọng |
|---|---|---|
| Sinh và tải thế giới | Seed, địa hình, quần xã, tầng, bộ nhớ vùng | Nền vùng, đường nối và thay đổi đã ghi |
| Mô phỏng | Thời gian, môi trường, dân số, xã hội, kinh tế, tri thức, lịch sử | Sự kiện có thời gian và thay đổi có thẩm quyền |
| AI tự quản | Năm cấp quyết định, tìm việc và dự báo | Kế hoạch dùng chung các lệnh mà người chơi có thể chọn |
| Điều khiển | Chọn, lệnh, chính sách, ủy quyền, tự động hóa | Yêu cầu có người phát và phạm vi quyền |
| Hiển thị | Camera, bản đồ, sprite, chuyển động, hiệu ứng, âm thanh, giao diện | Khung hình và phản hồi theo thông tin được phép |
| Lưu trữ | Ảnh chụp trạng thái, sự kiện sau mốc, chỉ mục, phiên bản | Phục hồi nhất quán và chuyển lượt an toàn |

### Một danh sách thao tác dùng chung cho AI và người chơi

Để thực hiện L09 và L10, giao diện và bộ ra quyết định AI cùng đọc một danh sách hành động. Mỗi mục mô tả mã hành động, chủ thể, mục tiêu, tham số, điều kiện, chi phí, thời gian, tác động và những bước có thể sửa hoặc hủy. Giao diện dùng danh sách này để hiện lựa chọn. AI dùng nó để lập kế hoạch. Cả hai gửi cùng một dạng lệnh đến mô phỏng.

Ví dụ lệnh điều chuyển lương gồm kho nguồn, kho đích, số lượng, người vận chuyển, tuyến đi và thời hạn. Người chơi có thể chốt riêng số lượng và đích đến. AI chỉ chọn phần còn lại. Nếu AI tự đề xuất toàn bộ chuyến, người chơi có thể mở đúng lệnh này để sửa từng tham số hoặc dừng chuyến.

| Bước | Quy tắc |
|---|---|
| Liệt kê | Cùng chủ thể và trạng thái cho cùng thao tác cùng miền tham số. AI và giao diện không có thao tác gameplay độc quyền. |
| Kiểm tra | Cùng hàm kiểm tra điều kiện, cùng chi phí, thời gian và hệ quả. Nguồn phát lệnh không tạo lợi thế tài nguyên hay bảo đảm thành công. |
| Phân xử | Lưu nguồn phát, phần việc được chốt, mã phiên bản và thời hạn. Khi trùng phạm vi, ý định người chơi thắng kể cả khi kế hoạch AI đến muộn hơn. |
| Thi hành | Hủy phần việc tự động xung đột, trả phần vật tư chưa tiêu, giữ tiến độ và hậu quả đã xảy ra. Không ngừng việc độc lập. |
| Bàn giao | Hết lệnh hoặc người chơi trả quyền thì AI tính lại từ hiện trạng. Loại bỏ đề xuất đã lỗi thời để chúng không tự ghi đè. |

Đề xuất chỉ cho phép bổ sung một hành động mới khi cả hai bên có thể chọn, truyền đủ tham số và nhận kết quả. Một nút ra lệnh hàng loạt có thể phân thành nhiều lệnh dùng chung. Một kế hoạch nhiều bước của AI cũng phải mở ra được để người chơi tự làm từng bước hoặc tiếp quản.

### Đồng hồ máy chủ và kết nối lại

- Chỉ một tiến trình chịu trách nhiệm ghi trạng thái của mỗi thế giới. Ứng dụng nhận ảnh trạng thái và các thay đổi sau mốc đã nhận. Đăng nhập nhiều lần không sinh thêm vòng mô phỏng.
- Dùng đồng hồ đo thời lượng đơn điệu của máy chủ. Mỗi giây máy chủ hoạt động tương ứng 360 giây lịch thế giới. Giữ phần dư giữa các bước. Đồng hồ máy khách, số khung hình, chỉnh giờ hệ thống và múi giờ không được làm sai lịch.
- Phân biệt thời gian mục tiêu và bước đã xử lý xong. Nếu trễ, xử lý tuần tự các bước đến hạn, hạn chế phần vẽ và công việc phụ, báo độ trễ. Không bỏ sự kiện, nhảy lịch hoặc ban thêm thời gian để bù cho người chơi.
- Ghi mốc thế giới, lịch việc chờ và mã sự kiện cùng dữ liệu lưu. Khi máy chủ khởi động lại, nạp mốc đã phục hồi và bắt đầu đo thời lượng mới. Không lấy giờ hiện tại trừ giờ lưu để cộng cả khoảng máy chủ ngừng hoạt động.
- Khi kết nối lại, kiểm tra mã thế giới và lượt còn hiệu lực, nạp trạng thái mới nhất và danh sách sự kiện chưa xem. Dùng mã lệnh để nhận biết lần gửi lại khi chưa nhận xác nhận. Không gửi lại thao tác cũ lên một thế giới hoặc lượt khác.
- Nếu người chơi mất mạng, giao diện báo dữ liệu đã cũ và thời điểm đồng bộ gần nhất. Không cho máy khách tự tạo thêm lịch sử hoặc ghi đè máy chủ. Khi không có kết nối nào, máy chủ vẫn xử lý thời gian, AI, sự kiện và tự lưu.

## 2. Ba lớp dữ liệu và nơi đặt quyền sở hữu

| Lớp | Ví dụ trường | Vòng đời |
|---|---|---|
| World | worldId, seed, generatorVersion, rules, tick, regions, factions, entities, events, rngStates | Theo thế giới. Bao gồm lịch sử lượt đã kết thúc thuộc thế giới đó. |
| Playthrough | runId, worldId, factionId, startTick, endTick, reason, selection, pins, automationOverrides | Theo lượt. Chỉ còn bản tóm tắt và lịch sử khi đã đóng. |
| PlayerSettings | language, volume, hotkeys, interfaceScale, accessibility | Theo người dùng, tồn tại sau khi xóa thế giới |

**Phe thuộc thế giới.** Lượt chỉ nắm quyền chỉ huy qua mã phe. Đất đai, người, hiệp ước, luật đã ban hành và kiến thức thật của cộng đồng thuộc phe. Camera, lệnh đang soạn, yêu cầu chờ duyệt và khu vực đã xem thuộc lượt. Khi đổi phe, lập lại tầm nhìn từ kiến thức của phe mới. Không xóa ký ức của phe cũ.

## 3. Những bản ghi tối thiểu

| Bản ghi | Dữ liệu cần giữ | Ràng buộc |
|---|---|---|
| Người | Mã, trạng thái sống, dạng cơ thể, thành viên, vị trí, nhu cầu, kỹ năng, mục tiêu | Một vị trí hiện hành, kể cả khi ở trên đường |
| Quan hệ | Hai chủ thể, loại, chiều, cường độ, nguồn, thời điểm | Chỉ lưu quan hệ đã hình thành, quan hệ hai chiều có thể khác nhau |
| Phe | Thành viên, chính quyền, chính sách, quan hệ đối ngoại, hiểu biết | Có thể tồn tại sau khi mất toàn bộ công trình |
| Nơi định cư | Vùng, hộ, công trình, kho, trách nhiệm quản lý | Đổi chủ không sinh lại người và hàng |
| Nhiệm vụ | Nguồn phát, phiên bản, phần người chơi chốt, người nhận, mục tiêu, trạng thái, tiến độ, hạn và phần giữ chỗ | Kết thúc phải giải phóng giữ chỗ một lần |
| Lô tài sản | Loại, số lượng, chủ, nơi giữ, chất lượng, cam kết, nguồn gốc | Không vừa ở kho vừa ở đoàn |
| Tri thức | Nguyên lý, người biết, mức thành thạo, văn bản và điều kiện áp dụng | Giữ thông tin từng tồn tại khi mất người thực hành |
| Sự kiện | Mã, lúc, nơi, người tham gia, thay đổi, nguyên nhân, nhân chứng | Sự thật mô phỏng tách khỏi lời kể và tin đồn |
| Vùng | Địa chỉ, phiên bản nền, thay đổi, mốc đã xử lý, lịch chờ | Một thay đổi liên vùng chỉ áp dụng đúng một lần |

Mọi định danh nội bộ có phạm vi thế giới. Khi tạo mới với cùng seed, mã thế giới mới vẫn ngăn tham chiếu vô tình đến dữ liệu cũ. Không dùng tên hiển thị làm khóa.

## 4. Một bước thời gian

1. Nhận lệnh có thứ tự ổn định, lịch hẹn và thông tin đã tới. Đồng bộ phần trạng thái liên quan về cùng thời điểm.
2. Đánh giá ý định từ ảnh chụp đầu bước. Áp dụng giới hạn quyền và điều kiện hợp lệ cho cả AI lẫn người chơi.
3. Loại các quyết định AI mâu thuẫn với phần người chơi đã chốt trước khi xét độ khẩn và tiêu chí phá hòa ổn định. Trả lý do cho bên không nhận được.
4. Cập nhật di chuyển, tương tác, nhu cầu, công việc, hàng hóa, sinh tử, chuyển tư cách và hệ quả liên vùng.
5. Chốt cùng lúc những thay đổi phụ thuộc nhau. Cập nhật số thành viên sống, xác định kết thúc một lần, tạo sự kiện với nguồn gốc.
6. Ghi thông báo kể cả khi vắng người chơi, gửi tới giao diện đang kết nối và tự lưu tại ranh giới bước hoàn chỉnh.

Ví dụ vận chuyển 10 gỗ từ A sang B. Khi xuất, trừ A và tạo một lô trên đường. Tới nơi mới nhập B và đánh dấu chuyến đã nhận. Mất kết nối giữa hai bước hoặc nạp lại nhiều lần không được ghi nhận chuyến thứ hai. Ghi mã giao dịch để thao tác lặp cho cùng kết quả.

## 5. Lưu, tải và phục hồi

**Đề xuất cấu trúc logic** — Có thể dùng tệp hoặc cơ sở dữ liệu cục bộ. Tránh tệp độc lập cho từng NPC.

```text
settings
active-world                 → mã thế giới và thế hệ bản lưu đang dùng
worlds/<worldId>/
  manifest                   → phiên bản, mốc, danh sách phần dữ liệu, kiểm tra toàn vẹn
  snapshots/                 → ảnh chụp đầy đủ định kỳ và thay đổi theo vùng
  journal/                   → giao dịch từ sau mốc gần nhất
  regions/                   → thay đổi địa phương
  history/                   → lịch sử, dòng họ, chỉ mục sự kiện
  runs/                      → lượt hiện tại và tóm tắt các lượt trước
```

- **Lưu** ở ranh giới bước. Ghi sang thế hệ tạm, kiểm tra tham chiếu, số lượng và tính toàn vẹn. Chỉ thay con trỏ bản dùng sau khi dữ liệu đã ghi bền vững. Giữ bản hợp lệ gần nhất cho sự cố kỹ thuật.
- **Khi máy chủ khởi động**, kiểm tra phiên bản, mã thế giới, dữ liệu bắt buộc và giao dịch chưa chốt. Nạp ảnh gần nhất, áp dụng một lần các thay đổi sau mốc, dựng lại chỉ mục. Phục hồi lịch công việc, phần người chơi đã chốt, bộ số ngẫu nhiên và đồng hồ trước khi AI đánh giá lại.
- **Khác phiên bản** chuyển đổi trên bản làm việc, xác minh rồi mới thay bản dùng. Nếu thiếu bộ sinh cũ hay nội dung bắt buộc, báo rõ và giữ bản cũ. Không âm thầm sinh lại vùng đã có.
- **Tự lưu** định kỳ theo thời gian thực và ở mốc quan trọng. Tần suất cần căn cứ thời gian ghi và dung lượng. Không cung cấp tua lùi lịch sử qua chức năng xem biên niên sử.

## 6. Giao dịch chuyển lượt

| Bước | Giữ thế giới | Xóa và tạo mới |
|---|---|---|
| Chuẩn bị | Ghi nhận mã thế giới, lượt và lý do, để mô phỏng tiếp tục | Hiển thị thế giới, phạm vi xóa, yêu cầu xác nhận |
| Dựng ứng viên | Trong cùng thế giới, dự kiến chốt lượt và trao tự quản, thử vị trí mới | Dựng thế giới độc lập, kiểm tra điểm xuất phát và ghi thử |
| Xác minh | Có duy nhất một phe mới thuộc lượt mới, phe cũ không còn khóa người chơi | Mã thế giới mới, dữ liệu bắt buộc đầy đủ, không tham chiếu thế giới cũ |
| Chốt | Ghi cùng giao dịch kết quả cũ, bàn giao AI, nhóm mới và quyền mới | Chuyển con trỏ sang thế giới mới cùng bản ghi cần dọn thế giới cũ |
| Sau chốt | Đặt lại camera, ghim, nhận thức giao diện, hàng lệnh riêng | Xóa dữ liệu cũ do game quản lý, kể cả tự lưu, chỉ mục, bản phục hồi và dữ liệu tạm |

Tại ranh giới bước chốt, kiểm tra lại mã thế giới, lượt, lý do kết thúc và điểm xuất phát trên trạng thái mới nhất. Nếu đã đổi, hủy yêu cầu lỗi thời và yêu cầu đồng bộ lại. Không thay thế thế giới đang sống bằng một bản sao cũ từ lúc mở hộp thoại. Trong thời gian chưa chọn sau khi phe chết hết, có thể có một thế giới đang chạy và không có lượt hoạt động.

Thao tác xóa chỉ bao trùm dữ liệu của thế giới hiện tại trong kho game. Giữ thiết lập cá nhân và tài liệu của người dùng. Không hứa xóa các bản sao người dùng đã tự xuất ra ngoài game.

Nếu mất điện trước điểm chốt, mở lại trạng thái hợp lệ cũ. Sau điểm chốt, tiếp tục từ trạng thái mới, dùng mã giao dịch để tránh tạo thêm phe. Nếu dọn dữ liệu xóa bị lỗi, đánh dấu đang chờ dọn, báo chưa xóa xong, thử lại trên máy chủ. Không đưa dữ liệu cũ trở lại danh sách chơi và không báo xóa thành công quá sớm.

## 7. Giữ lịch sử có giá trị

| Dữ liệu | Cách lưu đề xuất |
|---|---|
| Thành lập, sụp đổ, biến đổi, phát minh, lời thề, sự kiện có hậu quả lâu dài | Giữ bản ghi và liên kết nguyên nhân |
| Đời người | Mốc tiêu biểu, gia phả, nghề, nơi ở, quan hệ có ý nghĩa |
| Kinh tế và môi trường | Tổng hợp ngày thành mùa rồi năm, giữ thời điểm biến động và số dư |
| Ăn, nghỉ, đi lại thông thường | Chỉ giữ trạng thái cần thiết, gom hoặc bỏ vết chi tiết sau thời gian ngắn |
| Địa hình đã đổi | Lưu thay đổi, ảnh chụp định kỳ và sự kiện liên quan |

Không cần lưu 30.000 bữa ăn của một nông dân. Lần người đó chia phần ăn cuối cùng cho đứa trẻ sắp chết đói lại có thể là gốc của một món nợ sau 500 năm. Khi rút gọn nhật ký, giữ phần tóm tắt mà liên kết lịch sử còn tham chiếu.

## 8. Dữ liệu nội dung và đồ họa

Đề xuất cấu hình theo dữ liệu cho địa hình, loài, nghề, công trình, kỹ năng, công pháp, điều kiện phát minh, luật và biểu mẫu sự kiện. Mỗi mục có mã ổn định, phiên bản, tên hiển thị, yêu cầu và tác động. Kiểm tra mã trùng, tham chiếu thiếu, vòng phụ thuộc không có điểm khởi đầu và điều kiện bất khả thi.

Minh họa một nghề mới:

```yaml
id: profession.linh_nong
name: Linh nông
requires_skills: [botany, cultivation]
requires_discovery: spirit_crop_method
workplace: spirit_field
inputs: [seed, water, labor, ambient_qi]
outputs: [spirit_crop]
```

Cấu hình trên mô tả các thành phần. Mô phỏng vẫn phải kiểm tra điều kiện, thời gian, lượng dùng và nguồn năng lượng. Hỗ trợ mod về sau có thể dựa trên cùng hệ thống định danh và xác minh.

Định hướng hiển thị đã chốt là **HD-2D Nhẹ · 100% Pixel Art** (góc nhìn 3/4 từ trên xuống, chuẩn tỷ lệ `1 pixel = 30 cm`, không viền đen trên thực thể thế giới, phóng theo lưới pixel nguyên để vừa sắc nét vừa rõ trạng thái qua nhiều mức thu phóng). Mọi tài nguyên từ địa hình, nước, cây cối, công trình, nhân vật, sinh vật, VFX đến **khung bảng điều khiển 9-slice, biểu tượng và font chữ tiếng Việt** đều dùng tài nguyên pixel art. Hoạt ảnh phản ánh hành động đã xác nhận từ máy chủ; các lớp hiệu ứng hình ảnh phía client (chu kỳ ngày/đêm, bóng đổ động, Bloom đèn/lửa, công trình mọc dần khi đang xây, phủ tuyết mùa đông, mưa/tuyết/sét khóa lưới pixel, sóng nước, sương mù và X-Ray khi bị che khuất) và âm thanh đều có thể giảm hoặc tắt trên máy yếu mà vẫn đọc đầy đủ trạng thái. Thư viện WebGL2 cụ thể và chi tiết đóng gói dữ liệu chờ đo nguyên mẫu P01.
