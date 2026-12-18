# Hướng dẫn sử dụng · `til002_water_river_sea_v1` (Dual-Grid v2.0)

Bộ địa hình nước động 4 khung (`260 ms`/khung, `16×16 px` = `4,8m × 4,8m`) chuẩn hóa theo kiến trúc **Dual-Grid + Bọt sóng ven bờ đa nền** của VuLivingWorld, tương thích hoàn toàn với mọi biome đất của `til001` và `til003`.

## 1. Cấu trúc Atlas (`512 × 128 px` = `4 khung sóng × [8 cột × 8 hàng = 64 ô]`)

| Hàng | Chỉ số ô | Tên nhóm (`frameTag`) | Loại | Mô tả |
|---|---:|---|---|---|
| R0 | `0..7` | `water_surfaces` | 4 khung động | `0..1` nước cạn ngọc lam, `2..3` hồ tĩnh, `4..5` biển sâu, `6` **hoa súng nổi (α)**, `7` **đá suối bọt nước (α)** |
| R1 | `8..15` | `river_currents` | 4 khung động | `8..11` sông chảy 4 hướng N/E/S/W (`4 px/khung`), `12..13` ghềnh thác V/H, `14` khúc ngoặt sông êm, `15` sóng bạc đầu biển sâu |
| R2–3 | `16..31` | `shallow_dual` | **Dual-Grid α** | 16 ô nước cạn 4-góc (`TL=1, TR=2, BR=4, BL=8`) chuyển mượt trên Biển sâu (Đông: thềm băng) |
| R4–5 | `32..47` | `shore_foam_dual` | **Dual-Grid α** | 16 ô **bọt sóng / viền băng bờ đa nền** (`bit=1` là đất liền), đặt ngay trước lớp đất Dual-Grid để ôm mượt bờ Cỏ, Cát, Thảo nguyên, Bùn, Rừng, Nhiệt đới |
| R6–7 | `48..63` | `lake_dual` | **Dual-Grid α** | 16 ô hồ tĩnh / băng hồ mùa Đông chuyển mượt |

## 2. Nguyên tắc ghép nước & bờ không bao giờ vuông
- Mọi ô đất (`prio ≥ 3`) dùng lớp Dual-Grid nền trong suốt của chính nó đè lên nước; trước khi vẽ đất, vẽ 1 lượt `shore_foam_dual` theo mặt nạ đất (`0 < lm < 15`) tại các đỉnh chạm nước → **mọi bờ sông, bờ biển, đảo 1 ô, bán đảo hẹp** đều có đường viền nước ướt và bọt sóng thở 4 khung ôm khít theo biên cong.
- 4 biến thể mùa: `til002_water_river_sea_sheet.png` (Hạ mặc định) và `variants/til002_water_river_sea_var_{spring,autumn,winter}_sheet.png` (Mùa Đông tự chuyển sang băng sông/hồ và thềm băng ven biển Bắc cực).
