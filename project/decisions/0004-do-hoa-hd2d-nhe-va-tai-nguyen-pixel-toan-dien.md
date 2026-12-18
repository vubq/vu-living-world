# 0004 · Đồ họa HD-2D Nhẹ, Tài nguyên Pixel 100% Toàn diện và Hiệu ứng Sống động

**Áp dụng** · 16/12/2026 21:45 UTC+7 · Antigravity (Gemini 4 Neon) · [VLW-20261216-214548-abb955](../../reports/2026/VLW-20261216-214548-abb955.md)

## 1. Bối cảnh & Yêu cầu

Sau khi khảo sát kỹ thuật bản tham chiếu *Hearth & Harbor* ([VLW-20261216-212958-f02791](../../reports/2026/VLW-20261216-212958-f02791.md)) và đối chiếu với 12 luật thiết kế (L01–L12), [quyết định web PC & mobile 0003](0003-web-pc-mobile.md) cùng 4 bộ tài nguyên chuẩn tỷ lệ `1px = 30cm` đã dựng trong `asset-workspace/`, chủ dự án chốt định hướng mỹ thuật và công nghệ hiển thị thống nhất cho **VuLivingWorld**:

- Giữ nguyên chuẩn thế giới **micro-pixel không viền đen (`1px = 30cm`)** để bảo toàn tỷ lệ sử thi (Người `4×6` đứng cạnh Long Tộc `16×16`, Thanh Long `64×64` và Rồng Lửa Phương Tây `80×80`) và khả năng hiển thị hàng trăm–hàng nghìn thực thể trong thế giới vô hạn.
- **100% tài nguyên hiển thị đều phải là pixel art đồng bộ (Zero Mixels, Zero Non-Pixel Assets):** không chỉ nhân vật, sinh vật, địa hình, công trình mà **toàn bộ khung bảng điều khiển, nút bấm, thanh trạng thái, biểu tượng (icon), con trỏ chuột và font chữ tiếng Việt** đều là pixel art.
- Bổ sung hệ thống **hiệu ứng HD-2D Nhẹ** mang lại chiều sâu, ánh sáng ngày/đêm, sức sống của công trình và 4 mùa/thời tiết (tuyết, mưa, sấm sét, sóng nước, Bloom, X-Ray) nhưng vẫn đủ nhẹ cho **PC và Mobile** trên thế giới vô hạn.

## 2. Phương án đã xét & Lý do chọn

| Tiêu chí | **Phương án A (ĐÃ CHỌN): HD-2D Nhẹ (WebGL2 góc 3/4 cố định)** | Phương án B (Loại): Three.js + 3D Voxel DDA Raymarching xoay 360° | Phương án C (Loại): 2D phẳng không Post-FX |
|---|---|---|---|
| **Bảo toàn tỷ lệ `1px = 30cm` & 4 bộ asset hiện có** | Giữ nguyên 100%, không phải vẽ lại | Khó (người `4×6` lọt thỏm khi xoay 3D; phải dựng lát cắt 3D cho mọi nhà/cây) | Giữ nguyên 100% |
| **Chất lượng thị giác & không khí sống động** | Rất cao (ánh sáng ngày/đêm, bóng động, Bloom lửa/đêm, tuyết/mưa pixel, nước sóng, X-Ray, công trình mọc lên) | Rất cao (thêm xoay 360°) | Trung bình, dễ nhìn khô/phẳng |
| **Tải GPU mobile & thế giới vô hạn** | Rất tốt (mượt 60fps với 1.000–3.000+ thực thể) | Nặng fragment shader (tới 400 bước/pixel), dễ tụt FPS/nóng máy trên mobile | Tốt nhất |
| **Tốc độ sản xuất asset** | Nhanh (1 góc 3/4 chuẩn + các mask phụ trợ) | Chậm (phải làm hàng trăm mô hình stack 3D) | Nhanh nhất |
| **UI PC & Mobile (`390×844`)** | Responsive tách lớp bằng khung 9-slice pixel + font pixel tiếng Việt nguyên bậc | Dễ vỡ/cắt chữ nếu ép Canvas UI vào `130×282` px ảo trên mobile dọc | Tùy triển khai |

## 3. Quyết định kỹ thuật & mỹ thuật áp dụng

### 3.1. Quy tắc Tài nguyên Pixel 100% Toàn diện (`World + UI + Font`)
1. **Không pha trộn tài nguyên phi-pixel:** Mọi thành phần nhìn thấy trên màn hình — địa hình, nước, cây cối, công trình, tàu thuyền, nhân vật, sinh vật, vật phẩm, VFX, biểu tượng, con trỏ, khung bảng điều khiển, nút bấm, thanh chỉ số và chữ viết — đều dùng tài nguyên pixel art phóng đại bằng **Nearest-Neighbor (`image-rendering: pixelated` / `Filter: Nearest`)** theo hệ số nguyên.
2. **Font chữ Pixel Tiếng Việt bắt buộc:**
   - Sử dụng font bitmap/pixel tiếng Việt riêng (nhóm `ui/` trong `asset-workspace/`, chuẩn chiều cao `16px` chính và `12px` phụ cho nhãn gọn), hỗ trợ đầy đủ 6 thanh điệu và chữ có dấu mũ (`ă, â, đ, ê, ô, ơ, ư`) không dính dấu hay tràn dòng (học kiến trúc glyph + dấu kết hợp NFD + override tay kiểu `vi-16`).
   - Cấm dùng font sans-serif vector làm mờ mặc định của trình duyệt cho HUD trong game (trừ màn hình lỗi khẩn cấp khi font chưa tải).
3. **Khung bảng điều khiển & HUD Pixel Responsive (PC + Mobile):**
   - Toàn bộ bảng, nút, thanh tài nguyên, tooltip, khung chân dung dùng **ảnh pixel 9-slice** (phong cách gỗ trầm, đá cổ, giấy da và viền đồng/vàng hài hòa với bảng màu dịu của thế giới) cùng bộ icon pixel thống nhất (`12×12` hoặc `16×16`).
   - **Bài học bắt buộc từ *Hearth & Harbor*:** Tách bố cục HUD thành lớp **HTML/CSS responsive** (áp dụng `border-image` 9-slice với `image-rendering: pixelated` và font pixel ở bội nguyên `1×`/`2×`) thay vì vẽ cứng lên một canvas độ phân giải cố định `130px` chiều ngang — đảm bảo **đọc rõ 100%, không cắt chữ hay chồng chữ trên điện thoại dọc `390×844` lẫn màn PC `1440×900`**.

### 3.2. Kiến trúc hiển thị HD-2D Nhẹ (WebGL2)
1. **Lưới pixel nguyên & Pixel-Snapping:**
   - Cảnh thế giới render ở độ phân giải nội bộ nguyên theo các bậc thu phóng (`2×`, `3×`, `4×`, `6×`) rồi phóng nguyên sắc nét lên toàn màn hình.
   - Tọa độ chân của nhân vật, sinh vật và công trình luôn snap vào lưới pixel nguyên (`floor(p + 0.5)`) để triệt tiêu rung nhòe sub-pixel khi camera di chuyển.
2. **Chu kỳ Ngày/Đêm (đồng bộ L11–L12: 4 phút thực = 1 ngày, 6 giờ = 1 mùa) & Ánh sáng động:**
   - Màu ánh sáng toàn cảnh (ambient + sun tint) chuyển mượt theo 24 giờ trong game: bình minh ấm → trưa sáng → hoàng hôn cam đỏ → đêm xanh lam sâu.
   - **Bóng đổ động theo góc mặt trời** (màu `rgba(18, 16, 10, 0.29)`, kéo dài lúc bình minh/hoàng hôn và thu nhỏ theo độ cao khi sinh vật bay `fly`) — giữ nguyên quy tắc file `*_sheet.png` gốc dùng alpha nhị phân không dính bóng.
   - **Bloom nhẹ có chọn lọc** chỉ kích hoạt trên các điểm phát sáng (cửa sổ đèn đêm, lửa trại, đuốc, lò rèn, mắt & hơi thở lửa rồng, tia lôi quang Thanh Long).
3. **Hiệu ứng Công trình & Cây cối:**
   - **Mọc dần khi xây dựng (`built: 0..1`):** Cắt hiển thị theo chiều dọc từ nền đất lên mái kết hợp lớp **giàn giáo pixel** + hạt bụi gỗ/đá khi thợ đang thi công.
   - **Trạng thái hoạt động & hư hại:** Khói bốc từ ống khói khi nhà đang vận hành; lửa cháy, khói đen và vết nứt/đổ nát khi bị tấn công hoặc gặp hỏa hoạn.
   - **Mặt nạ phụ trợ chuẩn hóa cho mỗi công trình/cây:**
     - `*_emissive_mask.png` — cửa sổ, lò lửa, đèn lồng tự sáng vào ban đêm và kích hoạt Bloom.
     - `*_snow_mask.png` — vùng mái/tán đón tuyết mùa Đông (tăng dần theo mức tích tụ `uSnow: 0..1`, giảm hàng chục biến thể vẽ tay).
     - `*_team_mask.png` — cờ hiệu/mái/áo cho phép nhuộm màu phe động theo bảng màu phe.
4. **Hiệu ứng 4 Mùa (Xuân – Hạ – Thu – Đông) & Thời tiết khóa lưới pixel:**
   - **Chuyển sắc 4 mùa (Seasonal Tint):** Tán cây và mặt đất tự chuyển mượt giữa xanh non (Xuân), xanh đậm/thảo nguyên (Hạ), vàng cam đỏ (Thu) và băng tuyết (Đông).
   - **Mùa tuyết & mưa khóa lưới pixel:** Hạt mưa chéo + gợn nước `2px` trên mặt đất/mặt hồ, bông tuyết rơi theo gió, chớp sáng & tia sét pixel khi giông bão — mọi hạt thời tiết đều vẽ theo đúng ô pixel nguyên (không vệt blur mịn).
   - **Mặt nước động shader:** Sóng lăn tăn, bọt trắng mép bờ biển/sông, gợn phản chiếu ánh nắng/trăng.
   - **Sương mù tầm nhìn (Fog of War & Atmospheric Haze):** Phủ mờ mềm ranh giới vùng chưa khám phá (L05/P05) và tạo chiều sâu không gian khi thu phóng xa.
5. **Tiện ích đọc chiến thuật & Tự giảm tải trên máy yếu:**
   - **Shader X-Ray dither caro** khi nhân vật hoặc nhóm đơn vị đi khuất sau mái nhà, tường thành hoặc rừng cây (viền ngoài tối 1px + nền caro màu phe) giúp người chơi luôn chọn đúng và chỉ huy chuẩn xác theo L09.
   - **Hạ hiệu ứng linh hoạt:** Cho phép tắt hoặc tự động hạ Bloom / thời tiết / mật độ bóng trên thiết bị di động yếu (hoặc tùy chọn trong cài đặt) mà vẫn giữ nguyên 100% thông tin gameplay và trạng thái chiến thuật.

## 4. Tác động tới mô-đun & Lộ trình kiểm chứng

- **Quy chuẩn tài nguyên:** Cập nhật đồng bộ [asset-workspace/docs/01_ART_DIRECTION_AND_STYLE_BIBLE.md](../../asset-workspace/docs/01_ART_DIRECTION_AND_STYLE_BIBLE.md), [04_ANIMATION_RIG_AND_ENGINE_SPECS.md](../../asset-workspace/docs/04_ANIMATION_RIG_AND_ENGINE_SPECS.md), [06_ASSET_NAMING_AND_DOCS_SPEC.md](../../asset-workspace/docs/06_ASSET_NAMING_AND_DOCS_SPEC.md), [asset-workspace/docs/README.md](../../asset-workspace/docs/README.md) và [asset-workspace/AGENTS.md](../../asset-workspace/AGENTS.md).
- **Tài liệu thiết kế & ứng dụng:** Đồng bộ [apps/client/README.md](../../apps/client/README.md), [docs/02-dieu-khien.md](../../docs/02-dieu-khien.md), [docs/07-kien-truc-va-luu.md](../../docs/07-kien-truc-va-luu.md), [docs/12-thoi-gian-va-may-chu.md](../../docs/12-thoi-gian-va-may-chu.md), [project/STATUS.md](../STATUS.md) và [project/BACKLOG.md](../BACKLOG.md). Không thay đổi 12 luật L01–L12 hay dữ liệu máy chủ.
- **Kiểm chứng bắt buộc ở P01:** Dựng một nguyên mẫu web WebGL2 độc lập (Vertical Slice) sử dụng 4 bộ asset hiện có (`chr001..crt004`), 2–3 công trình/cây mẫu đủ mask (`emissive`, `snow`, `built 0..1`), chu kỳ ngày/đêm, mưa/tuyết pixel, nước động, Bloom, X-Ray và khung UI + font pixel tiếng Việt; đo FPS, RAM, bộ nhớ GPU và độ đọc trên cả PC `1440×900` lẫn mobile dọc `390×844` trước khi sản xuất đại trà.
- **Hoàn tác / Xem lại:** Nếu kết quả đo P01 trên mobile cho thấy một hiệu ứng (ví dụ Bloom hoặc bóng động số lượng lớn) gây tụt FPS dưới ngưỡng chấp nhận, ghi hồ sơ điều chỉnh mức mặc định theo thiết bị mà vẫn giữ nguyên chuẩn tài nguyên 100% pixel art.
