# 01 — Art Direction & Style Bible (`VuLivingWorld` · Chuẩn v2 Isometric 2:1)

Tài liệu khóa toàn bộ tiêu chuẩn hình ảnh của **VuLivingWorld** theo [Quyết định 0005](../../project/decisions/0005-isometric-2-1-chi-tiet-cao-va-paper-doll.md). Mọi asset mới (`v2+`) bắt buộc tuân thủ 100% các quy tắc dưới đây để không xảy ra lệch phong cách hoặc lệch kích thước pixel (**zero mixels**). *(Các bộ `v1` Top-down `1px=30cm` trước đây được giữ ở mục tham chiếu di sản trong giai đoạn chuyển đổi.)*

---

## 1. Style Anchor v2 (Chuẩn Isometric 2:1 Chi tiết cao — áp dụng từ 17/12/2026)

- **Góc nhìn & Lưới:** **Isometric 2:1 chuẩn** (hình thoi tỉ lệ ngang:dọc = `2:1`, ô địa hình chuẩn **`64 × 32 px`** mặt trên, tổng chiều cao ô `64 × 48 px` khi có độ dày bậc đất/bờ nước 2.5D).
- **Cảm hứng chi tiết & độ đọc:** Kết hợp sự sống động, ấm áp, chibi dễ đọc trang bị của *Evil Hunter Tycoon* với thế giới mở rộng lớn đa văn minh + HD-2D Nhẹ của VuLivingWorld (tự thiết kế 100% nguyên bản, không dùng tài nguyên bên ngoài).
- **Tỷ lệ thế giới thực v2 (World Scale Lock):** **`~1 pixel = 5–6 cm`** (`64×32 px` ≈ `3,5m × 3,5m` mặt đất).
- **Đường viền:** **Colored Dark Outline (viền tối 1px cùng họ chất liệu, không dùng `#000000` đen gắt)** cho mọi Nhân vật, Sinh vật, Công trình, Cây cối, Đạo cụ, Khí tài. Mặt đất & Nước giữ biên mềm không viền cứng.
- **Animation & Hướng nhìn (Hybrid):**
  - **Pre-baked Pixel-Perfect Spritesheet `1×`** (0 xoay vỡ pixel runtime) kết hợp **Layered Paper-Doll** (`shadow`, `body`, `hair`, `outfit`, `weapon`) cho nhân vật.
  - **Nhân vật đi bộ & Quái nhỏ:** **4 hướng chéo Isometric (`sw, se, nw, ne`)** — dựng 2 góc gốc (`sw`, `nw`) + lật gương có tái cân sáng NW.
  - **Khí tài cơ giới (`xe tăng`, `máy bay`, `phi thuyền`, `tàu`) & Sinh vật bay lớn (`rồng`):** **8 hướng đầy đủ (`s, sw, w, nw, n, ne, e, se`)** — dựng 5 góc gốc (`s, sw, w, nw, n`) + lật gương sang `se, e, ne`.

### Bảng thang tỷ lệ chuẩn v2 (`Isometric 2:1 · Tile 64×32 px`)

| Thực thể | Kích thước thật (Native 1×) | Ô Sprite (Cell) | Số hướng | Ghi chú |
|---|---|---|---|---|
| **Ô địa hình thoi (`til*_v2`)** | Mặt thoi `64 × 32` px (+ `12–16px` vách 2.5D) | **`64 × 48` px** | 1 (hoặc 16 Wang 2:1) | 4 mùa, nước động 4 khung, đường phủ α |
| **Người thường / Cư dân (`chr001_v2`)** | **`~20–22 × 36` px** | **`48 × 48` px** | **4 chéo (`2→4`)** | Paper-Doll nhiều lớp (Tóc × Nghề × Vũ khí) |
| **Long Tộc / Nhân hình lớn (`chr002_v2`)** | `~26–30 × 44` px | **`64 × 64` px** | **4 chéo (`2→4`)** | Đuôi, cánh & sừng tách lớp |
| **Khí tài mặt đất (Xe tăng, xe pháo)** | `~60–76 × 44–56` px | **`96 × 64` / `96 × 96` px** | **8 hướng (`5→8`)** | Tháp pháo có thể tách lớp xoay riêng |
| **Rồng lớn / Máy bay / Phi thuyền (`crt`)** | `~96–144` px | **`128 × 128` – `160 × 160` px** | **8 hướng (`5→8`)** | Bóng đổ mặt đất SE tách độ cao |
| **Cây cối / Nhà dân / Xưởng (`prp`, `bld`)** | Cây `64×80`–`96×112`; Nhà `96×96`–`160×160` | Bội số `32 px` | 1–2 góc 2:1 | Đủ 3 mask HD-2D (`emissive`, `snow`, `team`) |

---

### Bảng tham chiếu di sản v1 (`Top-down 3/4 · 1 pixel = 30 cm`)

| Thực thể | Kích thước thật (Native 1×) | Ô Sprite (Cell) | Chiều cao tương đương | Tỷ lệ so với Người |
|---|---|---|---|---|
| Lửa trại (`campfire_9x8`) | `9 × 8` px | `9 × 8` px | ~`2.4 m` (cả ngọn lửa) | 1.3× |
| **Người thường (`chr001_human_male_v1`)** | **`4 × 6` px** | **`8 × 8` px** | **`1.8 m`** | **1.0× (Chuẩn gốc v1)** |
| **Long Tộc (`chr002_dragonkin_v1`)** | Lõi người `4 × 6` px (tổng `~10×9` đứng, `14×12` sải cánh) | **`16 × 16` px** | **`1.8 m`** (lõi người giữ nguyên!) | **1.0× lõi người** |
| **Rồng Phương Đông (`crt003_eastern_dragon_v1`)** | **`30–40 × 36–41` px** | **`64 × 64` px** | `~11–12.5 m` | **~6.5×** |
| **Rồng Lửa Phương Tây (`crt004_western_fire_dragon_v1`)** | **`57–61 × 50–57` px** | **`80 × 80` px** | `~15–18 m` | **~9.0×** |
| *(Quy hoạch)* Thú nhỏ (thỏ, gà, sói con) | `4–8 × 4–6` px | `12 × 12` px | `0.9–1.5 m` | 0.5–0.9× |
| *(Quy hoạch)* Quái trung bình (gấu, sói lớn, goblin) | `8–14 × 8–12` px | `16 × 16` hoặc `24 × 24` | `2.4–3.6 m` | 1.3–2.0× |
| *(Quy hoạch)* Nhà dân 1 tầng / Kho gỗ (`bld`) | `16–26 × 14–22` px | `32 × 32` px | `4.2–6.6 m` | 2.5–3.7× |
| *(Quy hoạch)* Tháp canh / Đại điện / Cây cổ thụ (`bld`/`prp`) | `24–42 × 28–44` px | `48 × 48` hoặc `64 × 64` | `8.4–13.2 m` | 4.5–7.3× |
| *(Quy hoạch)* Khung UI 9-slice, Icon & Font Pixel (`ui`) | Icon `12×12` / `16×16`; Font tiếng Việt `16px` / `12px` | Độc lập với thang `30cm`, phóng bội nguyên `1×`/`2×` | — | **100% Pixel Art** |

---

## 2. Năm Luật Thị Giác Bất Biến

1. **KHÔNG VIỀN ĐEN (Borderless / Zero `#000000` Outline):**
   - Tuyệt đối không vẽ viền đen bọc quanh nhân vật hay sinh vật.
   - Độ tách nền đạt được nhờ: (a) mảng màu khối rõ ràng, (b) cạnh tối dùng tông trầm cùng họ (ví dụ đỏ rượu vang đậm `#561822` cho rồng, nâu sẫm `#652f1a` cho tóc người), (c) nền địa hình độ tương phản thấp/dịu mắt, và (d) bóng đổ đất màu tối phía Đông Nam.
2. **Ánh sáng cố định hướng Tây Bắc (Upper-Left / NW):**
   - Mọi nhân vật và sinh vật (dù đang quay mặt hướng nào trong 8 hướng) đều sáng hơn ở mép **trên-trái** và đổ tối 1–2 bậc ở mép **phải / dưới**.
3. **Bóng đổ Đông Nam (SE Ground Shadow) tách riêng layer:**
   - Màu bóng chuẩn: **`rgba(18, 16, 10, 0.29)`** (hex `#12100a`, opacity `74/255` trong `.aseprite`).
   - Bóng luôn dịch nhẹ về phía dưới-phải (`+1px` ở nhân vật `4×6`, `+2..3px` ở rồng) và **thu nhỏ theo độ cao** khi nhân vật/rồng đang bay (`fly`).
   - **Quan trọng:** File `*_sheet.png` gốc **KHÔNG chứa bóng bán trong suốt** (chỉ dùng alpha nhị phân `0` hoặc `255` để qua chuẩn QA game engine); bản có bóng sẵn xuất riêng thành `*_with_shadow_sheet.png` và lưu trên layer `00_shadow` trong `.aseprite`.
4. **Alpha nhị phân & Nearest-Neighbor 100%:**
   - `0` pixel bán trong suốt (semi-transparent) trên sprite chính, `0` anti-aliasing, `0` blur/gradient.
   - Mọi thao tác phóng to/hiển thị đều dùng **Nearest-Neighbor (`Filter: Nearest` / `image-rendering: pixelated`)** với hệ số nguyên (`2×`, `3×`, `4×`, `6×`).
5. **Không chạm mép ô (Safe Canvas Margin):**
   - Luôn chừa lề trong suốt tối thiểu `1px` (với `8×8`/`16×16`) và `2–3px` (với `52×52`/`72×72`) ở cả 4 cạnh ô frame để khi engine lọc texture không bị chảy viền (`texture bleeding`) và QA báo `touches_edges: []`.

---

## 3. Quy ước 8 Hướng & Giải phẫu Nhân vật `4×6`

### Thứ tự hàng (Row Order) chuẩn toàn dự án
Mọi action trên spritesheet có đủ 8 hàng liên tiếp theo **chiều kim đồng hồ bắt đầu từ hướng Nam (`down`)**:

| Offset hàng | Tên hướng | Ký hiệu | Ghi chú đối xứng |
|---|---|---|---|
| `+0` | `down` | ↓ S | Chính diện (độc lập) |
| `+1` | `down_left` | ↙ SW | Chéo trước-trái 45° (độc lập) |
| `+2` | `left` | ← W | Ngang trái (độc lập) |
| `+3` | `up_left` | ↖ NW | Chéo sau-trái 45° (độc lập) |
| `+4` | `up` | ↑ N | Sau lưng (độc lập) |
| `+5` | `up_right` | ↗ NE | Lật ngang từ `up_left` |
| `+6` | `right` | → E | Lật ngang từ `left` |
| `+7` | `down_right` | ↘ SE | Lật ngang từ `down_left` |

> **Công thức chọn hướng từ vector di chuyển `(dx, dy)` (JS/Godot/Unity):**
> `down` `(0, +1)` · `down_left` `(-1, +1)` · `left` `(-1, 0)` · `up_left` `(-1, -1)` · `up` `(0, -1)` · `up_right` `(+1, -1)` · `right` `(+1, 0)` · `down_right` `(+1, +1)`.

### Quy ước khuôn mặt 8 hướng ở kích thước `4×6` px (`chr001_human_male_v1` & lõi `chr002_dragonkin_v1`)
```text
down (S):        E S S E   (2 mắt rộng ở cột 0 & 3)
down_left (SW):  E S E k   (2 mắt dồn trái + 1px tóc sau đầu ở cột 3)
left (W):        E S h k   (1 mắt mép trái + 2px tóc sau đầu)
up_left (NW):    S h h k   (1px má mép trái + 3px tóc sau đầu, KHÔNG lộ mắt)
up (N):          h H h k   (4px tóc sau đầu, KHÔNG lộ mắt)
```
*(Các hướng `up_right`, `right`, `down_right` đối xứng ngang tương ứng, vẫn giữ bóng đổ bên phải theo ánh sáng NW.)*

### Giải phẫu `4×6` chuẩn (góc `down`)
```text
Row 0:  h H h k    Tóc (4px, đỉnh sáng cột 1, bóng phải cột 3)
Row 1:  E S S E    2 mắt 1×1 cách nhau 2px da
Row 2:  S S S s    Má/cằm (bóng mép phải)
Row 3:  T t t b    Vai & ngực áo (sáng trên-trái, tối mép phải)
Row 4:  S t t s    2 bàn tay ở mép ngoài (cột 0 & 3), thân áo giữa
Row 5:  F . . f    2 giày đứng tách nhau 2px khoảng trống
Row 6:  . g g g g  Bóng đổ SE tách layer (+1px sang phải)
```

---

## 4. Bảng Màu Đã Khóa (Locked Palettes)

### 4.1. Địa hình nền dịu (Muted Ground Biomes — trích từ video)
| Biome | Nền chính | Biến thể sáng / tối | Bụi cỏ / vân đất |
|---|---|---|---|
| **Savanna (Thảo nguyên)** | `#ada353` | `#b4ab58` / `#a79d4e` | `#8c8240` |
| **Muted Grass (Cỏ dịu)** | `#507544` | `#557a47` / `#4c7041` | `#385732` |
| **Snow Night (Tuyết đêm)** | `#4a5b8e` | `#506296` / `#435383` | `#32415f` |

### 4.2. Lửa chuẩn video (Campfire & Dragon Fire — 4 bậc)
| Ký hiệu | Hex | Vai trò |
|---|---|---|
| `z` / `e` | `#f7e36e` | Lõi lửa nóng nhất & mắt rồng phát sáng |
| `y` / `q` | `#f3b13d` | Lửa vàng cam tầng giữa |
| `o` | `#ef6b27` | Lửa cam rực |
| `e` *(rồng)* | `#d63a19` | Rìa lửa đỏ than |

### 4.3. Người nam thường (`chr001_human_male_v1` — 11 màu gốc)
| Key | Default Green (Video) | Blue Shirt | Cyan Dark | Silver Hair | Vai trò |
|---|---|---|---|---|---|
| `H` | `#b9581f` | `#855635` | `#3a3532` | `#f2f0eb` | Đỉnh tóc sáng |
| `h` | `#9f441d` | `#633d24` | `#24201e` | `#d6d2c9` | Tóc trung tính |
| `k` | `#652f1a` | `#422717` | `#171413` | `#9e9a92` | Bóng tóc phải |
| `E` | `#201d19` | `#201d19` | `#141110` | `#201d19` | Mắt |
| `S` | `#debe92` | `#e0c094` | `#8c5d3c` | `#e0c094` | Da sáng |
| `s` | `#a2825f` | `#a88660` | `#613e27` | `#a88660` | Bóng da phải |
| `T` | `#6bc75a` | `#5c9be0` | `#55d6e0` | `#8cd973` | Áo sáng trên-trái |
| `t` | `#42bc3b` | `#3976c4` | `#32b0bd` | `#63b84d` | Áo trung tính |
| `b` | `#3a9835` | `#285696` | `#23808c` | `#479138` | Bóng áo phải |
| `F` | `#6a4727` | `#4a3b2e` | `#383330` | `#4a3b2e` | Giày sáng |
| `f` | `#3e311f` | `#2d241c` | `#211e1c` | `#2d241c` | Bóng giày phải |

### 4.4. Loài Rồng — Dùng chung 1:1 giữa Rồng Trưởng Thành & Rồng Non (18 màu)
| Key | Elder/Young Red (Gốc) | Forest Emerald (Rừng) | Glacier Frost (Băng) | Vai trò |
|---|---|---|---|---|
| `r` | `#d4593f` | `#75ab55` | `#9bc6e3` | Vảy sáng nắng (highlight) |
| `C` | `#c34734` | `#619648` | `#80b0d4` | Vảy sáng trung |
| `R` | `#af392d` | `#4d823b` | `#6596bd` | Vảy đỏ chủ đạo |
| `m` | `#9d302a` | `#3f6e34` | `#527fa8` | Vảy trung-tối |
| `M` | `#812525` | `#32592c` | `#416891` | Bóng khối vảy |
| `k` | `#6c1e25` | `#254524` | `#315178` | Bóng sâu |
| `D` | `#561822` | `#19301c` | `#1f3554` | Cạnh tối nhất (thay viền đen!) |
| `G` | `#e0b976` | `#dbe0a2` | `#e4f0f7` | Bụng & màng cánh sáng |
| `g` | `#b9884a` | `#aeb876` | `#bad2e0` | Bụng & màng cánh trung |
| `b` | `#916234` | `#7d8a52` | `#86a3b8` | Bóng màng cánh ấm |
| `w` | `#83542e` | `#687544` | `#6c879e` | Bóng màng cánh sâu |
| `B` | `#ece2ce` | `#ece2ce` | `#ece2ce` | Sừng, móng vuốt, gai lưng, răng nanh sáng |
| `I` | `#b8a88f` | `#b8a88f` | `#b8a88f` | Xương/sừng trung tính |
| `d` | `#736356` | `#736356` | `#736356` | Bóng xương/sừng |
| `z` | `#f7e36e` | `#e8ff9c` | `#ebffff` | Mắt phát sáng & lõi lửa |
| `y` | `#f3b13d` | `#a6e05c` | `#9ceeff` | Lửa tầng giữa |
| `o` | `#ef6b27` | `#5cb846` | `#4bc4f0` | Lửa cam/năng lượng |
| `e` | `#d63a19` | `#368034` | `#2985c2` | Rìa lửa ngoài |

> **Quy tắc mặt cánh 3D đồng nhất cho mọi loại Rồng:**
> - Mặt **trong (trước)** của cánh có màu **vàng đất (`G/g/b`)** (`down`, `down_left`, cánh gần của `left`, cánh xa của `up_left`).
> - Mặt **ngoài (lưng)** của cánh có màu **đỏ thẫm (`r/C/R/M`)** (`up`, cánh gần của `up_left`, cánh xa của `left`).

### 4.5. Long Tộc (`chr002_dragonkin_v1` — 16 màu, 4 huyết thống)
- **Huyết thống chính (`crimson_flame`):** đồng bộ trực tiếp bảng màu Rồng Đỏ (`I=#ece2ce`, `i=#b8a88f`, `H=#6b1d24`, `h=#47141d`, `k=#240d14`, `S=#e4c79c`, `s=#a88662`, `R=#d4593f`, `r=#af392d`, `m=#7d2224`, `G=#e0b976`, `g=#b9884a`, `F=#561822`, `e=#f7e36e`, `o=#ef6b27`, `q=#f3b13d`).
- **3 huyết thống đi kèm:** `emerald_forest` (Lục Long Tộc), `glacier_frost` (Băng Long Tộc), `obsidian_gold` (Hắc Kim Long Tộc). Chi tiết xem `assets/characters/chr002_dragonkin_v1/source/build_chr002_dragonkin.py`.
- **Quy tắc chống nhầm với côn trùng/bướm ở `16×16`:** mắt lúc bình thường dùng màu tối `k` (chỉ sáng vàng `e` khi bay/phun lửa), sừng mọc uốn từ thái dương chỉ nhô `1px` trên đỉnh tóc, áo đỏ tách rõ khỏi cằm, cánh thu gọn sát lưng khi đứng/đi và chỉ sải rộng `4px` mỗi bên khi bay/tung lửa.

---

## 5. Luật Tài nguyên Pixel 100% Toàn diện — Giao diện (UI) & Font Tiếng Việt (ADR 0004)

Theo [quyết định 0004](../../project/decisions/0004-do-hoa-hd2d-nhe-va-tai-nguyen-pixel-toan-dien.md), **mọi tài nguyên hiển thị trong VuLivingWorld đều phải là pixel art đồng bộ** — không pha trộn hình vector mượt, icon phẳng hiện đại hay font hệ thống làm mờ vào trong giao diện game:

1. **Font chữ Pixel Tiếng Việt (`ui/`):**
   - Dùng bộ font bitmap/pixel tiếng Việt riêng (chiều cao ô chuẩn **`16 px`** cho văn bản/tiêu đề chính và **`12 px`** cho nhãn nhỏ/chỉ số), đặt rõ từng pixel không anti-aliasing.
   - Chừa đủ khoảng trống dòng trên/dưới (tối thiểu `1 px` đệm giữa dấu nặng hàng trên và dấu mũ/sắc hàng dưới) và hỗ trợ đủ 6 thanh điệu + dấu phụ tiếng Việt (`ă, â, đ, ê, ô, ơ, ư`), có bảng **override thủ công** cho các tổ hợp chữ có hai dấu (như `ệ, ộ, ự, ẫ, ễ, ỗ`) để dấu không bao giờ dính chữ.
2. **Khung bảng điều khiển, nút bấm, thanh chỉ số & biểu tượng (`ui/`):**
   - Toàn bộ bảng thông tin, hộp thoại, nút lệnh (thường / hover / nhấn / khóa), thanh tài nguyên (lương thực, gỗ, đá, máu, tiến độ xây), khung chân dung và tooltip đều đóng gói dạng **9-slice pixel PNG** sắc cạnh (`border-image` + `image-rendering: pixelated`).
   - Phong cách vật liệu UI hài hòa với bảng màu sinh tồn của thế giới: **gỗ trầm (`#2b1e19` / `#4a3428`), đá cổ (`#3a3d45`), giấy da ấm (`#e8dcc4`) và viền đồng/vàng (`#c49552` / `#f0c96e`)**; tuyệt đối không dùng hộp trắng/đen hiện đại có bo góc CSS mờ (`border-radius` làm nhòe cạnh pixel).
   - Biểu tượng HUD dùng atlas pixel thống nhất **`12 × 12 px`** (nhãn nội dòng) và **`16 × 16 px`** (nút lệnh, nghề nghiệp, tài nguyên, thời tiết, mùa); con trỏ chuột (trên PC) cũng dùng sprite pixel riêng.
3. **Bố cục Responsive cho cả PC (`1440×900`) và Mobile dọc (`390×844`):**
   - Tách bố cục HUD ra lớp responsive riêng (HTML/CSS dùng ảnh 9-slice pixel + font pixel ở bội nguyên `1×`/`2×`) thay vì ép cả UI vào 1 canvas cố định hẹp bề ngang; đảm bảo không bao giờ bị cắt chữ hoặc chồng chữ trên điện thoại dọc.

---

## 6. Tiêu chuẩn Hiệu ứng HD-2D Nhẹ (Công trình, Ngày/Đêm, 4 Mùa, Tuyết/Mưa, Nước & X-Ray)

Để thế giới giữ nguyên tỷ lệ `1px = 30cm` mà vẫn sống động, ấm áp và giàu chiều sâu trên cả PC lẫn Mobile:

1. **Hiệu ứng Công trình & Cây cối (`bld/` & `prp/`):**
   - **Xây dựng mọc dần từ nền đất (`built: 0..1`):** Mỗi công trình hỗ trợ cắt hiển thị theo chiều dọc từ chân móng lên mái kết hợp lớp **giàn giáo pixel** (`_scaffold_sheet.png`) và hạt bụi gỗ/đá khi thợ thi công.
   - **Phát sáng ban đêm (`*_emissive_mask.png`):** Cửa sổ nhà, lò rèn, ngọn hải đăng, lửa trại tách thành mặt nạ phát sáng riêng để bật đèn ấm vào ban đêm và kích hoạt **Bloom nhẹ**.
   - **Phủ tuyết mùa Đông (`*_snow_mask.png`):** Mặt nạ ghi vùng mái nhà, mặt tường trên và tán cây đón tuyết; shader tự tăng độ dày lớp tuyết (`uSnow: 0..1`) từ đầu đông đến giữa đông và tan dần vào mùa xuân.
   - **Màu phe động (`*_team_mask.png`):** Cờ hiệu, mái bạt, áo choàng tách mặt nạ để đổi màu theo bảng màu phe mà không phải nhân bản nhiều bộ PNG.
   - **Trạng thái hoạt động & hư hại:** Khói ống khói pixel khi xưởng hoạt động; hiệu ứng lửa cháy + khói đen + biến thể đổ nát khi bị tấn công hoặc hỏa hoạn.
2. **Chu kỳ Ngày/Đêm (4 phút thực = 1 ngày, L11–L12) & Bóng động:**
   - Màu ánh sáng toàn cảnh chuyển mượt theo 24 giờ trong game (bình minh ấm → trưa sáng → hoàng hôn cam đỏ → đêm xanh lam sâu).
   - Bóng đổ trên mặt đất đổi góc và độ dài theo mặt trời (nhưng vẫn giữ quy tắc `*_sheet.png` gốc 100% alpha nhị phân tách bóng riêng).
3. **Bốn Mùa (Xuân – Hạ – Thu – Đông) & Thời tiết khóa lưới pixel:**
   - **Chuyển sắc 4 mùa (Seasonal Tint):** Bảng màu địa hình & lá cây biến đổi mượt theo mùa (Xuân xanh non → Hạ xanh đậm/thảo nguyên → Thu vàng cam đỏ → Đông băng tuyết).
   - **Mưa, Giông sét & Tuyết rơi khóa lưới pixel:** Hạt mưa chéo kèm gợn nước `2px` khi chạm đất/hồ, bông tuyết rơi nghiêng theo gió, chớp sáng & tia sét pixel khi giông bão — tất cả render trên đúng ô pixel nguyên, không blur.
   - **Mặt nước động shader:** Sóng lăn tăn, bọt trắng ven bờ sông/biển và ánh phản chiếu dịu.
   - **Sương mù tầm nhìn (Fog of War & Haze):** Làm dịu biên vùng chưa khám phá (L05/P05) và tạo chiều sâu khi thu phóng xa.
4. **Đọc tình huống chiến thuật & Tự giảm hiệu ứng:**
   - **Shader X-Ray dither caro** tự hiện bóng nhân vật/đội quân (viền tối `1px` + nền caro màu phe) khi đi khuất sau mái nhà hoặc tán cây lớn.
   - Người chơi (hoặc chế độ tự động trên máy yếu) có thể tắt/giảm Bloom, thời tiết hoặc độ dày bóng mà không làm mất bất kỳ thông tin chiến thuật nào.
