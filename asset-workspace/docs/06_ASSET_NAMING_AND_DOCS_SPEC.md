# 06 — Quy Chuẩn Mã Định Danh, Tên Rõ Nghĩa & Tài Liệu `USAGE.md` Cho Mỗi Asset

Tài liệu này bắt buộc áp dụng cho **mọi AI và người phát triển** khi sinh hoặc cập nhật tài nguyên trong `asset-workspace/` nhằm:
1. **Không bao giờ trùng tên hay lẫn biến thể** khi số lượng asset tăng lớn (nhờ mã định danh duy nhất `code`).
2. **Giúp AI và người phát triển lọc nhanh ngay từ tên thư mục / tên tệp** bằng từ khóa rõ nghĩa mà không cần mở `asset-manifest.json` hay `USAGE.md`.
3. **Biết ngay dùng tệp nào cho việc gì** (file tổng hợp runtime vs biến thể vs lớp tách rời vs preview không nạp vào game) qua `USAGE.md`.

---

## 1. Hệ thống Mã Định Danh (`code`) — Bắt buộc & Duy nhất

Mỗi asset có đúng **1 mã định danh duy nhất** dạng **`<tiền-tố-3-chữ><3-chữ-số>`** (chữ thường ASCII, khớp biểu thức `^(chr|crt|bld|prp|itm|vfx|til|ui)\d{3}$`), đăng ký trong `asset-workspace/assets/asset-manifest.json`.

| Tiền tố | Nhóm thư mục (`category`) | Phạm vi tài nguyên | Mã đã cấp hiện tại | Mã kế tiếp |
|---|---|---|---|---|
| `chr` | `characters/` | Nhân vật, tộc người, NPC, nghề nghiệp | `chr001`, `chr002` | **`chr003`** |
| `crt` | `creatures/` | Sinh vật, quái vật, rồng, thú cưỡi, boss | `crt003`, `crt004` *(đã thu hồi `crt001`, `crt002` — không tái dùng mã cũ)* | **`crt005`** |
| `bld` | `buildings/` | Nhà cửa, kho, cầu, tường thành, công trình | *(chưa có)* | **`bld001`** |
| `prp` | `props/` | Cây cối, đá, nội thất, đạo cụ môi trường | *(chưa có)* | **`prp001`** |
| `itm` | `items/` | Vật phẩm, công cụ, vũ khí, biểu tượng nhỏ | *(chưa có)* | **`itm001`** |
| `vfx` | `vfx/` | Hiệu ứng lửa, phép, thời tiết, va chạm | *(chưa có)* | **`vfx001`** |
| `til` | `tiles/` | Địa hình, mặt đất, nước, đường, autotile | *(chưa có)* | **`til001`** |
| `ui` | `ui/` | Khung bảng điều khiển 9-slice, nút, thanh trạng thái, icon HUD, con trỏ chuột và **font chữ pixel tiếng Việt** | *(chưa có)* | **`ui001`** |

> **Quy tắc cấp mã mới:** Luôn đọc `asset-workspace/assets/asset-manifest.json` trước khi tạo asset mới, lấy số thứ tự kế tiếp lớn nhất + 1 trong nhóm (`+1`), không tái sử dụng mã cũ. Nếu tạo biến thể **khác giải phẫu / hình dáng / kích thước** (ví dụ Rồng Phương Đông mặc giáp hoặc đổi tư thế hẳn), cấp **mã mới** (vd `crt004`); nếu chỉ **đổi bảng màu trên cùng khung hình**, giữ chung mã và đặt trong `variants/`.

---

## 2. Quy tắc bắt buộc ghép Mã + Tên Rõ Nghĩa (Lọc nhanh cho AI)

- Chỉ dùng chữ thường không dấu `a-z`, số `0-9` và dấu gạch dưới `_` (tuyệt đối không khoảng trắng, không tiếng Việt có dấu, không ký tự đặc biệt Windows).
- **Tên thư mục asset bắt buộc:**
  ```text
  asset-workspace/assets/<category>/<code_id>_<slug>_v<N>/
  ```
  Khớp biểu thức chính quy:
  ```regex
  ^(chr|crt|bld|prp|itm|vfx|til|ui)\d{3}_[a-z][a-z0-9]*(?:_[a-z0-9]+)*_v[1-9]\d*$
  ```
- **Luật bắt buộc cho phần tên rõ nghĩa (`<slug>`):**
  1. **Có mã vẫn BẮT BUỘC có tên mô tả rõ nghĩa:** cấm đặt tên cụt chỉ có mã hoặc vô nghĩa (`crt004_v1`, `chr003_a_v1`, `bld001_test_v1`, `crt004_new_v1`, `chr003_asset_v1`, `itm001_tmp_v1`).
  2. **Rõ chủ thể + đặc trưng phân biệt để AI lọc nhanh theo thư mục:** `<slug>` là 1–4 từ tiếng Anh ngắn gọn nối bằng `_`, dài tối thiểu 4 ký tự, nêu rõ **giống loài / vai trò / hình thái / độ tuổi / đặc điểm nổi bật** để lệnh tìm như `*dragon*`, `*human*`, `*elder*`, `*eastern*`, `*granary*`, `*torch*` trả đúng mục tiêu ngay lập tức.
  3. **Không lặp từ thừa:** không lặp lại tên nhóm (`crt004_creature_wolf_v1` → sai; `crt004_timber_wolf_v1` → đúng) và không gắn `_micro` lặp lại vào mọi thư mục vì toàn dự án đã khóa chuẩn `micro-pixel-borderless-30cm`.
  4. **Công thức gợi ý theo nhóm:**
     - `characters/`: `<species_or_faction>[_<gender_or_role>]` — vd `chr001_human_male_v1`, `chr002_dragonkin_v1`, `chr003_human_farmer_female_v1`.
     - `creatures/`: `[<age_or_origin_or_element>_]<species>` — vd `crt001_elder_red_dragon_v1`, `crt002_young_red_dragon_v1`, `crt003_eastern_dragon_v1`, `crt004_eastern_dragon_ice_v1`.
     - `buildings/`: `[<faction_or_material>_]<building_type>` — vd `bld001_wooden_granary_v1`, `bld002_stone_watchtower_v1`.
     - `props/`, `items/`, `vfx/`, `tiles/`, `ui/`: `[<material_or_theme>_]<object_name>` — vd `vfx001_wall_torch_v1`, `prp001_camp_fire_v1`.
  5. **Hậu tố phiên bản `_v<N>` (`v1`, `v2`...):** phân biệt thế hệ thiết kế lại, không ghi đè bản cũ trước khi được duyệt. Nhiều phiên bản của cùng một `code` (ví dụ `chr001_human_male_v1` và `chr001_iso_villager_v2`, hay `til001_plains_grass_savanna_v1` và `til001_iso_plains_v2` khi chuyển thế hệ phép chiếu từ 3/4 Top-Down `v1` sang Isometric 2:1 `v2` theo ADR 0005) được phép đồng thời tồn tại trong `asset-manifest.json` để chủ dự án so sánh song song trên web demo; khóa duy nhất trong manifest là cặp `(code, version)` kèm `id`, `prefix` và `folder` riêng biệt.

### Danh mục 4 bộ tài nguyên hiện có (100% chuẩn mã + tên rõ nghĩa)

| Mã (`code`) | Thư mục chuẩn (`folder`) | Tiền tố tệp (`prefix`) | Chủ thể & lọc nhanh |
|---|---|---|---|
| `chr001` | `characters/chr001_human_male_v1/` | `chr001_human_male` | Người thường nam (`human`, `male`) |
| `chr002` | `characters/chr002_dragonkin_v1/` | `chr002_dragonkin` | Nhân tộc Long Tộc (`dragonkin`) |
| `crt003` | `creatures/crt003_eastern_dragon_v1/` | `crt003_eastern_dragon` | Rồng Phương Đông / Thanh Long (`eastern`, `dragon`) |
| `crt004` | `creatures/crt004_western_fire_dragon_v1/` | `crt004_western_fire_dragon` | Rồng Lửa Phương Tây (`western`, `fire`, `dragon`) |

*(Các mã cũ `crt001`, `crt002` đã gỡ khỏi kho theo quyết định chủ dự án và không tái sử dụng; sinh vật mới tiếp theo cấp từ `crt005`.)*

### Quy ước tên tệp bên trong mỗi thư mục asset

Mọi tệp xuất gắn tiền tố **`<prefix> = <code_id>_<slug>`** (bản nâng cấp thế hệ `v2+` được phép gắn thêm hậu tố `_v<N>` vào `<prefix>`, ví dụ `til001_iso_plains_v2`, để không ghi đè tệp `v1` khi kiểm thử song song) để kể cả khi chép ra thư mục phẳng của game vẫn vừa không trùng tên vừa nhìn là biết ngay nội dung:

| Vai trò | Quy ước tên tệp | Nạp vào game? |
|---|---|---|
| **Tệp tổng hợp chính (Runtime chuẩn)** | `<prefix>_sheet.png` + `<prefix>_sheet.json` | **CÓ (Ưu tiên số 1)** — alpha nhị phân 100%, dùng với Web/PixiJS/Canvas/Godot |
| **Tệp tổng hợp có bóng nướng sẵn** | `<prefix>_with_shadow_sheet.png` | **TÙY CHỌN** — chỉ dùng nếu game KHÔNG vẽ bóng đổ SE riêng |
| **Biến thể màu cùng khung (`variants/`)** | `variants/<prefix>_var_<variant_slug>_sheet.png` (+ `.json` nếu có) | **CÓ** — đổi skin/loài/phe mà giữ nguyên JSON & công thức cắt |
| **Bản cắt riêng 1 hành động / dạng phụ** | `<prefix>_<action>_8dir.png` (+ `_shadow.png`), `<prefix>_rpgmaker_3x4.png` | Tùy chọn cho thử nghiệm nhanh; game chính ưu tiên `<prefix>_sheet.png` |
| **Lớp tách rời (`layers/`)** | `layers/00_shadow.png` ... + `layers/layers_manifest.json` | Chỉ dùng khi cần ghép trang bị, tô màu động từng lớp hoặc che khuất |
| **Mặt nạ phụ trợ HD-2D (`bld/` & `prp/`)** | `<prefix>_emissive_mask.png`, `<prefix>_snow_mask.png`, `<prefix>_team_mask.png` | **CÓ (khi dùng hiệu ứng)** — đèn đêm/Bloom, phủ tuyết mùa Đông `uSnow`, nhuộm màu phe |
| **Gói Font & UI 9-slice (`ui/`)** | `<prefix>_panel_9slice.png`, `<prefix>_icons.png` + `.json`, `<prefix>_font_vi16.txt` / `.png` | **CÓ (100% pixel art)** — mọi bảng điều khiển, nút, icon và chữ tiếng Việt trong HUD |
| **Nguồn chỉnh sửa / Engine** | `<prefix>.aseprite`, `<prefix>.tres` | Tệp authoring / Godot 4 `SpriteFrames` |
| **Mã nguồn dựng lại (`source/`)** | `source/build_<prefix>.py`, `source/<prefix>_master_*.txt` | **KHÔNG** nạp runtime — dùng để tái tạo & bảo trì |
| **Xem duyệt (`previews/`, `gifs/`, `tester.html`)** | `previews/showcase_board*.png`, `gifs/<prefix>_*.gif`, `tester.html` | **KHÔNG** nạp runtime — chỉ để chủ dự án & QA duyệt |
| **Tài liệu bắt buộc cho AI** | `USAGE.md` và `art_brief.md` | **BẮT BUỘC** đi kèm mỗi asset |

---

## 3. Chuẩn bắt buộc cho tệp `USAGE.md` đi kèm mỗi asset

Mọi asset khi bàn giao phải có tệp **`USAGE.md`** ngay trong thư mục của mình và khai báo đầy đủ `"code"`, `"slug"`, `"version"`, `"folder"`, `"prefix"` cùng `"files.usage_doc"` trong `asset-workspace/assets/asset-manifest.json`. Nội dung bắt buộc đủ **4 mục** sau:

```markdown
# Hướng dẫn sử dụng Asset — <Tên hiển thị> (`<code>` · `<id>`)

- **Mã định danh (`code`):** `<code>` · **ID:** `<id>` · **Phiên bản:** `v1` (`<category>/<code_id>_<slug>_v1/`) · **Trạng thái:** Chờ duyệt (`asset-workspace/assets/`)
- **Tỷ lệ chuẩn:** `1 pixel = 30 cm` · **Kích thước thật (`1×`):** `<WxH> px` · **Ô frame (Cell):** `<CWxCH> px`
- **Ánh sáng & bóng:** Nguồn sáng Tây Bắc (NW), bóng Đông Nam (SE) `rgba(18, 16, 10, 0.29)` tách layer.

## 1. Phân loại tệp — Dùng tệp nào cho việc gì?
| Tệp / Thư mục | Nhóm | Mục đích sử dụng | Nạp vào game? |
|---|---|---|---|
| `<prefix>_sheet.png` + `<prefix>_sheet.json` | Runtime chính | Spritesheet tổng hợp toàn bộ hành động × hướng (alpha nhị phân 100%) | **CÓ (Ưu tiên)** |
| `<prefix>_with_shadow_sheet.png` | Runtime phụ | Bản đã ghép sẵn bóng đổ SE | Chỉ khi không vẽ bóng động |
| `variants/<prefix>_var_*_sheet.png` | Runtime biến thể | Đổi loài/phe/màu, dùng chung cấu trúc khung với `<prefix>_sheet.json` | **CÓ** |
| `layers/` | Runtime nâng cao | Tách lớp để ghép trang bị hoặc đổi màu từng bộ phận | Khi cần paper-doll |
| `<prefix>.aseprite`, `<prefix>.tres` | Authoring / Engine | Chỉnh tay trong Aseprite / nạp trực tiếp Godot 4 | Theo engine |
| `previews/`, `gifs/`, `tester.html`, `source/` | Duyệt & Dựng lại | Kiểm tra QA, xem trước và build lại | **KHÔNG** |

## 2. Bố cục Spritesheet tổng hợp (`<prefix>_sheet.png`)
- **Kích thước tổng:** `<TW> × <TH> px` (`<cols>` cột × `<rows>` hàng, mỗi ô `<CW> × <CH> px`).
- **Thứ tự 8 hướng (`dirIdx = 0..7`):** `0: down (S)`, `1: down_left (SW)`, `2: left (W)`, `3: up_left (NW)`, `4: up (N)`, `5: up_right (NE)`, `6: right (E)`, `7: down_right (SE)`.
- **Bảng `rowBase` theo hành động:**
  | Hành động | Hàng (`rowBase..+7`) | Số khung | Thời lượng (`ms`/khung) | Ghi chú |
  |---|---|---|---|---|
  | `idle` | `0..7` | ... | ... | ... |
- **Công thức cắt khung:** `sx = frameIdx * <CW>`, `sy = (rowBase + dirIdx) * <CH>`, `sw = <CW>`, `sh = <CH>`.
- **Điểm neo chân (Foot Anchor) & bóng đổ:** `anchor = (ax, ay)` trong ô `<CW>×<CH>`, bóng SE dịch `(+dx, +dy)`.

## 3. Biến thể có sẵn (`variants/`)
- Liệt kê rõ từng mã biến thể, tệp PNG và khác biệt màu/hiệu ứng.

## 4. Lưu ý tích hợp cho AI & lập trình viên
- Luôn tắt làm mịn (`imageSmoothingEnabled = false` / `Filter: Nearest`), phóng to hệ số nguyên.
- Không chồng cả bóng động của engine lên `*_with_shadow_sheet.png` (gây đậm bóng gấp đôi).
- Không chép `previews/`, `gifs/`, `source/` hoặc `tester.html` sang `assets/` của game khi phát hành.
```
