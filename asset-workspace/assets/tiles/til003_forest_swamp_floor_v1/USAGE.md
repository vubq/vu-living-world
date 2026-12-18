# Hướng dẫn sử dụng · `til003_forest_swamp_floor_v1` (Dual-Grid v2.0)

Bộ địa hình nền Rừng ôn đới, Rừng nhiệt đới, Đất bùn ướt, Đầm lầy và Cầu ván gỗ/đá bước (`16×16 px` = `4,8m × 4,8m`) chuẩn hóa theo kiến trúc **Dual-Grid trong suốt + Lớp phủ lối đi α**, ghép tự do với mọi biome khác mà không bao giờ bị cắt vuông.

## 1. Cấu trúc Atlas (`128 × 192 px` = `8 cột × 12 hàng` = `96 ô`)

| Hàng | Chỉ số ô | Tên nhóm (`frameTag`) | Loại | Mô tả |
|---|---:|---|---|---|
| R0 | `0..7` | `temperate_forest_floor` | Đặc (opaque) | 4 ô nền rêu rừng ôn đới + 4 điểm nhấn (rễ cây, nấm, dương xỉ, lá rụng) |
| R1 | `8..15` | `tropical_jungle_floor` | Đặc (opaque) | 4 ô nền rừng nhiệt đới + 4 điểm nhấn (tán dương xỉ lớn, hoa lan rừng, gỗ mục rêu, đá ẩm) |
| R2 | `16..23` | `swamp_mud_and_bog` | Đặc + α | `16..17` bùn ướt, `18..19` nước đầm lầy, `20..21` bèo & mô cỏ đầm lầy, `22` đá bước (α), `23` ván dọc (α) |
| R3–4 | `24..39` | `temperate_forest_dual` | **Dual-Grid α** | 16 ô rừng ôn đới bo cong phủ mượt trên Cỏ, Thảo nguyên, Bùn, Đầm lầy, Nước |
| R5–6 | `40..55` | `tropical_jungle_dual` | **Dual-Grid α** | 16 ô rừng nhiệt đới bo cong phủ mượt trên Rừng ôn đới, Cỏ, Bùn, Đầm lầy, Nước |
| R7–8 | `56..71` | `swamp_mud_dual` | **Dual-Grid α** | 16 ô bùn ướt có gờ đổ bóng 3/4 bo cong phủ mượt trên Đầm lầy & Nước |
| R9–10 | `72..87` | `swamp_bog_dual` | **Dual-Grid α** | 16 ô nước đầm lầy viền bèo bo cong phủ mượt trên Nước cạn & Biển sâu |
| R11 | `88..95` | `swamp_walkway_overlay` | **Lớp phủ α** | 8 ô cầu ván gỗ (`H, V, ngã tư, 4 góc cong NE/SE/SW/NW`) & đá bước nền trong suốt, bắc mượt qua Bùn, Đầm lầy, Sông, Rừng |

## 2. Biến thể 4 mùa
- `til003_forest_swamp_floor_sheet.png` (Hạ mặc định), `variants/til003_forest_swamp_floor_var_{spring,autumn,winter}_sheet.png` (Mùa Thu thảm lá đỏ vàng, Mùa Đông rừng thông sương giá & đầm lầy đóng băng).
