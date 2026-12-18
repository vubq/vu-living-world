# Hướng dẫn sử dụng · `til001_iso_plains_v2` (Bản đồ chính Isometric 2:1 · v2.2 · 96 ô)

Bộ địa hình **bản đồ chính Isometric 2:1** của VuLivingWorld: mặt thoi chuẩn **`64 × 32 px`** (khít toán học 100%, không hở 1 pixel) kèm vách đất/đá/nước 2.5D cao `12 px` (tổng ô **`64 × 48 px`**), **96 ô (`512 × 576 px`, 8 cột × 12 hàng)**, **4 mùa đồng bộ** (Xuân, Hạ, Thu, Đông), **nền cỏ/thảo nguyên/cát dịu mịn liền mạch** (không lưới ô, không chấm lặp rối mắt), **nước dịu trong trẻo 8 khung mượt tự nhiên** (`y_offset=2`), và **hệ cây sồi/thông/ăn quả/bụi cây khối tán nhiều tầng** không viền đen thô (`0` `#000000`).

## 1. Phân loại tệp
- **Runtime (nạp vào game):** `til001_iso_plains_v2_sheet.png` (Mùa Hạ), `til001_iso_plains_v2_sheet.json`, `variants/til001_iso_plains_v2_var_{spring,autumn,winter}_sheet.{png,json}`, `til001_iso_plains_v2.tres` (Godot 4 `TileSet`).
- **Authoring (không nạp vào game):** `til001_iso_plains_v2.aseprite`, `source/build_til001_iso_plains_v2.py`.
- **Preview / Kiểm duyệt (không nạp vào game):** `previews/diorama_4seasons.png`, `previews/showcase_board.png`, `tester.html`.

## 2. Cấu trúc Atlas (`512 × 576 px` = `8 cột × 12 hàng` = `96 ô` `64×48`)

| Hàng | Chỉ số ô | Tên nhóm (`frameTag`) | Mô tả |
|---|---:|---|---|
| R0 | `0..7` | `iso_grass` | 4 nền cỏ đồng bằng mịn tự nhiên + 4 điểm nhấn (hoa dại, đá rêu, cỏ ba lá, gốc cây) |
| R1 | `8..15` | `iso_biomes` | `8..9` Thảo nguyên vàng, `10..11` Cát mịn ven bờ, `12..13` Nền rừng rêu & nấm, `14` Bờ bùn ẩm, `15` Đất cày luống 2:1 |
| R2 | `16..23` | `iso_shallow_water` | **Nước cạn trong dịu — 8 khung mượt liên hoàn** (`140 ms/khung`, gợn sóng mảnh tự nhiên liền mép) |
| R3 | `24..31` | `iso_deep_water` | **Nước sâu xanh dịu — 8 khung mượt liên hoàn** (`140 ms/khung`, nhịp sóng nhẹ tự nhiên) |
| R4–5 | `32..47` | `iso_dirt_road_overlay` | 16 ô Đường đất phủ α mềm (`NE=1, SE=2, SW=4, NW=8`) |
| R6–7 | `48..63` | `iso_cobble_road_overlay` | 16 ô Đường lát đá bó vỉa phủ α có rêu kẽ đá (`NE=1, SE=2, SW=4, NW=8`) |
| R8 | `64..71` | `iso_extra_terrain` | `64..65` Cao nguyên đá, `66..67` Đầm lầy rêu, `68` Mạ/cây non, `69` Lúa chín vàng, `70` Sân lát đá quảng trường, `71` Sàn gỗ |
| R9 | `72..79` | `iso_water_details` | `72..75` Viền bờ cát & bọt nước dịu 4 cạnh (`NE, SE, SW, NW`), `76` Lá sen & hoa sen, `77` Lau sậy ven bờ, `78..79` Cầu tàu gỗ |
| R10 | `80..87` | `iso_props_nature` | Bụi hoa, Cụm đá rêu, Bụi quả rừng, Cầu gỗ `NE-SW`, Cầu gỗ `NW-SE`, Biển chỉ đường, Cây thông tầng tán, Cây sồi tán rộng |
| R11 | `88..95` | `iso_props_village` | Hàng rào gỗ `NE-SW`, Hàng rào gỗ `NW-SE`, Giếng đá mái gỗ, Lửa trại, Thùng & vò hàng, Mỏ quặng đồng/sắt, Cây ăn quả, Cột đèn làng |

## 3. Phép chiếu tọa độ & Nạp vào Godot 4
- Công thức tọa độ màn hình từ ô `(gx, gy)`: `screenX = originX + (gx - gy) * 32`, `screenY = originY + (gx + gy) * 16`, vẽ theo thứ tự tăng dần `(gx + gy)` (Painter's Order).
- Hoạt ảnh nước: `waterFrame = Math.floor(elapsedMs / 140) % 8`; nước cạn dùng `16 + waterFrame`, nước sâu dùng `24 + waterFrame`.
- Điểm neo vật thể đứng: cây cao (`86, 87, 94`, chân gốc tại `y=41`) vẽ với `yOff = -24`; cầu/lá sen/lau sậy/cầu tàu (`72..79, 83, 84`) dùng `yOff = 0`; đạo cụ làng & bụi/đá (`80..82, 85, 88..93, 95`) dùng `yOff = -10`.
- Godot 4: dùng [til001_iso_plains_v2.tres](til001_iso_plains_v2.tres) đã cấu hình sẵn `tile_shape = 1` (Isometric), `tile_size = Vector2i(64, 32)`, `96` ô `64×48`.
