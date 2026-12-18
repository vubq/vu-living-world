# Hướng dẫn sử dụng · `til001_plains_grass_savanna_v1` (Dual-Grid v2.0)

Bộ địa hình đồng bằng, thảo nguyên, đất phù sa, đất cày và đường giao thông phủ đa nền (tỉ lệ chuẩn `1 px = 30 cm`, mỗi ô `16×16 px = 4,8m × 4,8m`), chuẩn hóa theo kiến trúc **Dual-Grid trong suốt + Đường phủ đa nền** của VuLivingWorld.

## 1. Cấu trúc Atlas (`128 × 240 px` = `8 cột × 15 hàng` = `120 ô`)

| Hàng | Chỉ số ô | Tên nhóm (`frameTag`) | Loại | Mô tả |
|---|---:|---|---|---|
| R0 | `0..7` | `grass_base` | Đặc (opaque) | 4 ô cỏ đồng bằng bất đối xứng không vết nối + 4 điểm nhấn (hoa dại, cỏ ba lá, gò cỏ, đá rêu) |
| R1 | `8..15` | `savanna_base` | Đặc (opaque) | 4 ô thảo nguyên vàng + 4 điểm nhấn (bụi cỏ khô, khoảng đất, đá sa thạch, bụi khô) |
| R2 | `16..23` | `soil_and_roads_base` | Đặc (opaque) | `16..17` phù sa/cát, `18..19` đất cày H/V, `20..21` mặt đất nén, `22..23` mặt đá lát trung tính (lấp góc quảng trường 2×2) |
| R3–4 | `24..39` | `grass_dual` | **Dual-Grid α** | 16 ô 4-góc (`TL=1, TR=2, BR=4, BL=8`), dịch lưới `(-8, -8) px` — cỏ bo cong phủ mượt trên mọi nền thấp hơn |
| R5–6 | `40..55` | `savanna_dual` | **Dual-Grid α** | 16 ô 4-góc nền trong suốt — thảo nguyên bo cong phủ trên cát/nước/bùn |
| R7–8 | `56..71` | `alluvial_dual` | **Dual-Grid α** | 16 ô 4-góc nền trong suốt — bãi cát/phù sa bo cong phủ trên nước/bùn |
| R9–10 | `72..87` | `plowed_dual` | **Dual-Grid α** | 16 ô 4-góc nền trong suốt — ruộng đất cày bo góc đặt tự do trên Cỏ, Thảo nguyên, Phù sa, Rừng |
| R11–12 | `88..103` | `dirt_path_overlay` | **Wang 4-bit α** | 16 ô đường đất 3/4 nền trong suốt (`N=1, E=2, S=4, W=8`) — không dính nền cỏ, đặt mượt trên mọi biome |
| R13–14 | `104..119` | `cobble_road_overlay` | **Wang 4-bit α** | 16 ô đường đá lát bó vỉa nền trong suốt — đặt mượt trên mọi biome |

## 2. Thứ tự xếp tầng (Z-Order) & Nạp vào Godot 4
- Thứ tự tầng chung toàn dự án: `Biển sâu (0) → Nước cạn/Sông (1) → Đầm lầy (2) → Bọt sóng bờ (α) → Bùn (3) → Phù sa/Cát (4) → Thảo nguyên (5) → Cỏ (6) → Rừng ôn đới (7) → Rừng nhiệt đới (8) → Lớp phủ Đất cày / Đường đất / Đường đá / Cầu ván`.
- Trong Godot 4, dùng [til001_plains_grass_savanna.tres](til001_plains_grass_savanna.tres) trên `TileMapLayer` riêng cho từng tầng Dual-Grid (đặt `position = Vector2(-8, -8)` cho các layer Dual-Grid) và `TileMapLayer` riêng cho lớp đường phủ.
- 4 biến thể mùa có cùng kích thước & chỉ số ô: `til001_plains_grass_savanna_sheet.png` (Hạ mặc định) và `variants/til001_plains_grass_savanna_var_{spring,autumn,winter}_sheet.png`.
