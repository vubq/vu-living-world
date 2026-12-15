# Quy trình báo cáo và bàn giao giữa các AI

[Quy tắc](../AGENTS.md) · [Đang làm](../CURRENT-WORK.md) · [Toàn bộ mốc](../CHANGELOG.md) · [Ví dụ thật](2026/VLW-20261215-145846-a716.md)

Mỗi nhiệm vụ có một mã xuyên suốt kể cả khi đổi AI. Ghi ngay khi xong một thay đổi có ý nghĩa, có kết quả kiểm tra, gặp lỗi, sắp dừng hoặc chuyển giao. Ghi lại cả việc chỉ đọc. Chạy từ thư mục gốc dự án bằng Python 3.10+ trên Linux. Công cụ không cần Git, mạng hoặc thư viện cài thêm.

## 1. Nhận việc

```bash
python3 tools/task.py status
```

Đối chiếu trạng thái với [hồ sơ dự án](../project/STATUS.md). Nếu đã có nhiệm vụ liên quan còn mở, đọc báo cáo và dùng mã đó. Khi bắt đầu việc mới, thay nội dung trong ví dụ bằng yêu cầu thực tế. Không chạy ví dụ để thử trong dự án thật.

```bash
python3 tools/task.py start \
  --agent "Tên AI, model nếu biết và mã phiên nếu cần" \
  --title "Kiểm tra đồng hồ khi client mất kết nối" \
  --scope "P02, apps/server và tests/integration. Không tác động dịch vụ thật" \
  --accept "Hai phiên chạy cùng đầu vào có cùng kết quả sau 240 giây theo T24–T26" \
  --next "Đọc docs/12, xác định cách tách nguồn thời gian trong bản thử"
```

Kết quả trả về mã dạng `VLW-YYYYMMDD-HHMMSS-xxxxxx`, số phiên bản báo cáo `rev` và đường dẫn. Mốc đầu là 1. Mốc hiện hành nằm trong CURRENT-WORK hoặc đầu báo cáo. Giờ do máy ghi theo UTC+7. Khoảng thời gian mở đến đóng tính cả thời gian chờ, không coi là số giờ lao động.

## 2. Ghi mốc hoặc đóng việc

Xem `status` trước khi ghi. Dấu + chỉ tệp mới hoặc thay nội dung, dấu − chỉ tệp đã mất. Dùng đường dẫn tương đối. Đặt `--paths` cuối lệnh. Có thể ghi nhiều tệp hoặc một thư mục khi mọi thay đổi trong đó đều của nhiệm vụ. Công cụ chỉ chấp nhận tệp đang có khác biệt. Ví dụ minh họa cần thay mã, đường dẫn, người thực hiện và bằng chứng.

```bash
python3 tools/task.py log VLW-YYYYMMDD-HHMMSS-xxxxxx --rev 1 \
  --agent "Tên AI đã mở nhiệm vụ" --status handoff \
  --summary "Đã tách nguồn thời gian để kiểm tra khi không có kết nối" \
  --test "Ghi lệnh đã chạy, môi trường, kết quả và đường dẫn bằng chứng đã lọc" \
  --risk "Chưa thử kết nối lại. Không triển khai" \
  --rollback "Nêu tệp, phiên bản hoặc bản sao có thể phục hồi, các bước kiểm tra lại" \
  --next "Mở ca T26, chạy đối chiếu hai đầu vào cùng seed rồi kiểm tra số ngày" \
  --paths apps/server tests/integration
```

Dùng `--no-files` thay cho `--paths ...` khi mốc chỉ đọc, chỉ kiểm thử hoặc các tệp đã được ghi ở mốc trước. Nếu tác động nằm ngoài cây theo dõi, ghi rõ vị trí và kết quả trong `--summary`. Cập nhật hồ sơ chung của máy theo AGENTS cấp cha. Không dùng `--no-files` để che tệp bị bỏ sót.

| Trạng thái | Ý nghĩa | Bước sau |
|---|---|---|
| active | Đang làm, mặc định | Tiếp tục trên cùng mã |
| handoff | Chủ động bàn giao | Đọc báo cáo, đối chiếu tệp, ghi mốc tiếp nhận |
| blocked | Đang bị chặn | Ghi điều kiện mở chặn và việc đã thử |
| done | Đã đạt tiêu chí | Đọc lại báo cáo. Việc mới dùng mã mới |
| failed | Đã kết thúc mà chưa đạt | Nêu lỗi, phạm vi ảnh hưởng và cách thử lại |
| cancelled | Yêu cầu bị hủy | Nêu phần đã thay, trạng thái còn lại và lý do |

Khi đã đóng, giữ nguyên lịch sử. Sửa thông tin sai bằng một nhiệm vụ đính chính có dẫn mã cũ và bằng chứng. Không đổi mốc cũ thành thành công.

## 3. Đổi AI hoặc phiên làm việc

1. Xem mốc cuối, phần đã xác minh, việc chưa thử, tệp thực tế và thông báo từ người dùng. Nếu mã vẫn là active mà AI cũ chưa bàn giao, xác định đã ngừng trước khi tiếp quản. Đổi người ghi phải có `--reason`.
2. Ghi lệnh `log` theo mẫu ở trên với `--rev` hiện hành, `--agent` mới, `--reason "Phiên cũ đã chuyển giao, đã đối chiếu mốc ..."`, `--status active` và các trường còn lại. Có thể dùng `--no-files` cho mốc nhận việc. Số rev tăng một sau mỗi lần ghi. Không tự tăng để vượt lỗi phiên bản cũ.
3. Nếu phiên cũ ngắt trước khi ghi, xem `status`, so nội dung với báo cáo cuối, đọc Git diff nếu có và thử lại phần đáng ngờ. Chỉ ghi những thay đổi đã xác minh được. Mục chưa rõ nguồn phải để riêng. Đổi AI không làm tăng phạm vi được phép.
4. Các nhiệm vụ độc lập có thể dùng mã riêng. Không chỉnh cùng một tệp đồng thời. Công cụ khóa lúc ghi sổ, không khóa mã nguồn.

**Câu lệnh giao việc có thể dùng cho model mới** — “Đọc AGENTS.md, CURRENT-WORK.md và project/STATUS.md tại gốc. Chạy python3 tools/task.py status. Đọc báo cáo gần nhất của việc tôi giao, kiểm tra hiện trạng rồi tiếp tục từ bước kế tiếp. Ghi báo cáo trước khi chuyển giao hoặc kết thúc.”

## 4. Kiểm tra và khôi phục

```bash
python3 tools/task.py check
python3 tools/task.py check --strict
```

- `check` trả mã khác 0 khi còn thay đổi nội dung chưa ghi, bản hiển thị lệch hoặc dữ liệu lịch sử không hợp lệ. `--strict` còn yêu cầu không có nhiệm vụ mở. Chỉ dùng kiểm tra nghiêm khi dự kiến toàn bộ việc đã đóng. Không đóng việc của AI khác. Công cụ kiểm tra sổ, không xác nhận gameplay đã chạy đúng.
- `reports/records/<ID>.json` là lịch sử gốc, mỗi lần ghi bổ sung một mốc. `reports/YYYY/<ID>.md`, CURRENT-WORK.md và CHANGELOG.md là bản đọc tự sinh. Nếu gián đoạn giữa lúc ghi, kiểm tra JSON, lưu riêng mọi khác biệt cần giữ rồi chạy `python3 tools/task.py sync` để dựng lại Markdown. Lệnh này ghi đè bản hiển thị. Không dùng khi mất dữ liệu gốc, hãy phục hồi hồ sơ trước.
- Đối chiếu dựa trên SHA-256 của **nội dung** từ mốc gần nhất. Không có tiến trình theo dõi nền. Đổi quyền, tệp đổi rồi trả nguyên trước lần quét, thao tác ngoài cây, liên kết tượng trưng, thư mục rỗng và công việc chỉ đọc không tự được phát hiện. Vẫn phải ghi mốc thủ công. Phạm vi bỏ qua trong `hidden()` gồm tệp riêng, cache, bản dựng, runtime, dữ liệu sổ và tệp tự sinh. Không dựa vào danh sách này để bảo vệ bí mật.
- Sổ không lưu bản sao mã nguồn. Mã băm không thể phục hồi tệp. Mọi AI phải chủ động tuân thủ quy trình và xác minh cách hoàn tác trước thay đổi rủi ro. Không ghi dữ liệu nhạy cảm trong đối số dòng lệnh.

Nếu không thể chạy công cụ, ghi tạm trong [mẫu sự cố](../project/templates/RECOVERY.md) bằng **một tệp mới** dưới reports/evidence. Khi công cụ hoạt động, ghi mốc thật dẫn đến tệp đó cùng thời điểm ban đầu, kiểm tra lại và thông báo phần chưa thể xác minh.
