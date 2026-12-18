# 04 — Kiến Trúc Animation Rig Không Xé Ảnh & Chuẩn Xuất Game Engine

Tài liệu này mô tả chi tiết kỹ thuật animation đã được kiểm chứng qua nhiều vòng rà soát thực tế (Rev 1 → Rev 3) để đảm bảo mượt mà, không xé ảnh, không bị đi lùi và tương thích sẵn với mọi game engine.

---

## 1. Hai Kiến Trúc Animation Theo Quy Mô

### A. Nhân vật nhỏ `≤ 16×16` (`chr001_human_male_v1`, `chr002_dragonkin_v1`) — Hand-Keyframed 4 Frames
- **Số frame:** `4 frames/action` × `8 hướng`:
  - `chr001_human_male_v1` (`8×8` cell): `3 actions` (`idle`, `walk`, `action`) = **96 frames** (`32×192`).
  - `chr002_dragonkin_v1` (`16×16` cell): `4 actions` (`idle`, `walk`, `fly`, `flame_cast`) = **128 frames** (`64×512`).
- **Nguyên tắc:** Không warp/xoay toán học; mỗi tư thế tay, chân, cánh, đuôi và tia lửa 8 hướng được đặt chính xác từng tọa độ nguyên `(x, y)` theo từng layer paper-doll.

### B. Sinh vật lớn `≥ 32×32` (`crt002_young_red_dragon_v1`, `crt001_elder_red_dragon_v1`) — Rev 3 Zero-Tear 12-Frame Rig
- **Số frame:** `12 frames/action` × `8 hướng` × `5 actions` (`idle`, `walk`, `fly`, `roar_flare`, `fire_breath`) = **480 frames**!
  - `crt001_elder_red_dragon_v1` (`72×72` cell): `12 cột × 40 hàng` = **`864 × 2880` px** (`~12–15 FPS`).
  - `crt002_young_red_dragon_v1` (`52×52` cell): `12 cột × 40 hàng` = **`624 × 2080` px** (`~12–18 FPS`).
  - Cả hai sheet đều dưới ngưỡng `4096×4096`, tối ưu tuyệt đối cho GPU WebGL / Mobile / Godot / Unity.

---

## 2. Năm Kỹ Thuật Cốt Lõi Xóa Sạch Lỗi "Xé Ảnh" & Lỗi Chuyển Động

### 2.1. Khớp cầu chồng mí (`Ball-and-Socket 2px Overlap`)
- **Vấn đề trước đây:** chia 9 bộ phận bằng ranh giới rời nhau khiến khi cánh xoay hoặc chân bước chỉ `2°` là hở ngay khe nền xanh ở nách/hông/cổ.
- **Giải pháp (`dilate_mask_into_body(..., radius=2)`):**
  - `body` mở rộng lót sâu `2px` bên dưới mọi chi (`wing_far`, `wing_near`, `tail`, `head`, `leg_*`).
  - Mỗi chi cũng kéo dài gốc `2px` cắm sâu vào trong `body`.
  - Sau khi ghép 7 layer cơ thể, hàm `heal_enclosed_cracks_np()` tự vá mọi khe hở 1px bị bao kín cả 4 cạnh trên/dưới/trái/phải.

### 2.2. Lấy mẫu 3×3 Sub-Pixel Majority-Vote bằng NumPy (`supersampled_vote`)
- **Vấn đề trước đây:** Nearest-neighbor 1 điểm làm gân cánh 1px bị đứt thành gạch vụn ("xé ảnh") và làm nhảy dòng scanline ở chân.
- **Giải pháp:** Với mỗi pixel đầu ra `(cx, cy)`, lấy mẫu **9 điểm sub-pixel** `{-0.33, 0, +0.33}²` qua hàm biến hình nghịch đảo:
  - Pixel đầu ra chỉ hiện (alpha `255`) khi có `≥ 4/9` điểm trúng sprite → **alpha nhị phân 100%, không anti-aliasing**.
  - Bầu chọn màu xuất hiện nhiều nhất trên **đúng 18 chỉ số màu gốc** (không pha trộn RGB).
  - Cộng `+1` điểm ưu tiên (`priority_ids`) cho các màu cấu trúc tối & xương (`M, k, D, B, I, d, w`) khi xuất hiện `≥ 2` mẫu → **gân cánh 1px, móng ngà và viền đậm luôn liền nét 100%**.
  - Chạy bằng vector hóa NumPy: dựng trọn bộ 480 frames chỉ mất **~30–45 giây**.

### 2.3. Cánh đập cong Parabol giữ `sy ≥ 0.74` (Cấm lật âm `sy < 0`!)
- **Vấn đề trước đây:** Dùng `sy = -0.78` ở pha đập cánh xuống (`fly`) làm đảo ngược cả cánh + móng cánh trắng chĩa ngược vào mặt và chân.
- **Giải pháp:**
  - Giữ `sy` luôn dương và **`sy ≥ 0.74`** (`1.05 → 0.74` ở Rồng Lớn, `1.06 → 0.80` ở Rồng Non).
  - Tạo biên độ đập cánh sâu, đầy nội lực nhờ kết hợp **xoay quanh khớp vai (`-10° → +20°`) + độ cong parabol theo khoảng cách từ vai (`arch_dy * t²`)**.
  - Lưu ý dấu `far_wing_sign`: `-1.0` nếu cánh trái/phải xòe ra 2 bên đối xứng (`down`, `up`, `up_left`); **`+1.0`** nếu cả 2 cánh cùng xuôi về sau (`down_left`, `left` ở Rồng Non).

### 2.4. Công thức bước chân TIẾN THẲNG (Cấm bị đi lùi Moonwalk!)
Vì các góc chuẩn (`left`, `down_left`, `up_left`) đều **quay mặt sang TRÁI (`-X` là tiến tới, `+X` là lùi lại)**:

```python
def leg_cycle(p: float, horiz_amp: float, lift_amp: float) -> tuple[float, float]:
    sw = math.sin(p)
    # BẮT BUỘC DẤU DƯƠNG (+horiz_amp * cos(p)):
    # - Pha nhấc chân (sin(p) > 0, p: 0 -> pi): chân vung từ sau (+amp) ra trước (-amp)
    # - Pha đạp đất (sin(p) <= 0, p: pi -> 2pi): chân chạm đất (dy = 0) miết ngược từ trước (-amp) về sau (+amp) đẩy thân tiến tới!
    dx = horiz_amp * math.cos(p)
    dy = -lift_amp * (sw ** 0.85) if sw > 0 else 0.0
    return (dx, dy)
```
> **Cảnh báo:** Đổi thành `-horiz_amp * math.cos(p)` sẽ làm nhân vật đi lùi (moonwalk)! Khi lật ngang sang `right`/`down_right`/`up_right`, trục `X` tự đảo nên hướng tiến tự động đúng sang `+X`.

### 2.5. Phun lửa 8 hướng răng cưa & che khuất chiều sâu (`paint_dragon_fire`)
- Luồng lửa phình rộng đến `t ≈ 0.58` rồi vuốt nhọn thành lưỡi lửa răng cưa (tuyệt đối không vẽ đầu tròn như que kẹo) với sóng sin chạy dọc luồng lửa suốt 12 frames (`wave_phase = fi * 0.95`).
- Tự tính `max_len` theo khoảng cách đến mép an toàn `3px` để không bao giờ bị cắt phẳng ở mép frame.
- Với 3 hướng quay lưng (`up_left`, `up`, `up_right`), xóa các pixel `fx_fire` nằm trùng lên lớp cơ thể/đầu/cánh (`fire_behind = True`) để luồng lửa chui ra phía sau đầu một cách tự nhiên.

---

## 3. Quy chuẩn Layout Spritesheet & Xuất Engine

### Bố cục hàng (Row Base) theo từng Asset
| Asset | Cell | Cols (Frames) | Row `0..7` | Row `8..15` | Row `16..23` | Row `24..31` | Row `32..39` | Tổng |
|---|---|---|---|---|---|---|---|---|
| `chr001_human_male_v1` | `8×8` | 4 | `idle` | `walk` | `action` | — | — | 96 (`32×192`) |
| `chr002_dragonkin_v1` | `16×16` | 4 | `idle` | `walk` | `fly` | `flame_cast` | — | 128 (`64×512`) |
| `crt003_eastern_dragon_v1` | `64×64` | 12 | `idle` | `walk` | `fly` | `roar_flare` | `fire_breath` | 480 (`768×2560`) |
| `crt004_western_fire_dragon_v1` | `80×80` | 12 | `idle` | `walk` | `fly` | `roar_flare` | `fire_breath` | 480 (`960×3200`) |

### Bộ file đầu ra bắt buộc cho MỌI asset mới
1. `<name>_sheet.png` + `<name>_sheet.json` (binary alpha sạch 100%, format Aseprite JSON).
2. `<name>_with_shadow_sheet.png` (có sẵn bóng đổ SE bán trong suốt).
3. `<name>_walk_8dir.png` & `_shadow.png` (+ `<name>_fly_8dir.png` nếu biết bay; + `_walk_4dir.png` & `_rpgmaker_3x4.png` cho nhân vật humanoid).
4. `<name>.aseprite` (nhị phân chuẩn, layer `00_shadow` đặt `opacity = 74`, đủ animation tags `<action>_<dir>`).
5. `<name>.tres` (Godot 4 `SpriteFrames`, kéo thả dùng ngay).
6. `layers/` (tách riêng từng layer PNG + JSON + `layers_manifest.json`).
7. `variants/` (toàn bộ biến thể màu/chủng loài đủ số frame).
8. `gifs/` (GIF trong suốt từng action×dir + 1 GIF showcase xoay 8 hướng).
9. `previews/` (`showcase_board_8dir.png`, `movement_review_board.png`, `contact_sheet_8dir.png`, `junyu/`).
10. `tester.html` (môi trường test HTML5 Canvas tương tác trực tiếp: `WASD` đi chéo 8 hướng, `Shift` bay, `Space` tấn công/phun lửa, `E` gầm, `Tab` đổi đối tượng so tỷ lệ, nút xoay 360°, 3 biome Savanna/Cỏ dịu/Tuyết đêm, Zoom 2×/4×, bật/tắt bóng đổ SE, khung inset 1× góc trên-trái).
11. `art_brief.md` + `USAGE.md` + cập nhật `assets/asset-manifest.json`.

---

## 4. Đặc tả Render HD-2D Nhẹ & Hiệu ứng Client WebGL2 (ADR 0004)

Mọi bản client web (từ nguyên mẫu P01 trở đi) triển khai pipeline hiển thị **HD-2D Nhẹ** với các thông số kỹ thuật thống nhất sau:

1. **Lưới Pixel Nguyên & Foot Snapping:**
   - Thế giới vẽ vào framebuffer độ phân giải nội bộ chia nguyên (`scale ∈ {2, 3, 4, 6}` theo mức thu phóng), xuất ra màn hình bằng `Nearest-Neighbor` (`image-rendering: pixelated`).
   - Vị trí chân mọi sprite động (`chr`, `crt`) làm tròn về tọa độ pixel nguyên (`floor(p + 0.5)`) trước khi vẽ để tránh rung sub-pixel khi lia camera.
2. **Thứ tự vẽ & Khớp chiều sâu (`Y-Sort` + `X-Ray`):**
   - Nền địa hình (kèm chuyển sắc 4 mùa) → mặt nước động shader (sóng + bọt bờ) → bóng đổ động theo góc mặt trời → đối tượng `Y-Sort` theo điểm neo chân (`y_foot`: cây, công trình, nhân vật, sinh vật) → lớp bay (`fly`) & VFX lửa/khói/phép → lớp thời tiết pixel (mưa, gợn nước `2px`, bông tuyết, sét) → sương mù tầm nhìn (Fog of War) → Post-FX (ánh sáng ngày/đêm + Bloom chọn lọc cho `emissive`).
   - **Pass X-Ray dither caro:** Khi đơn vị của người chơi (hoặc đơn vị đang chọn/đối thủ trong tầm nhìn) bị mái nhà/cây lớn che phía trước, vẽ bóng X-Ray với viền ngoài tối `1px` và nền caro theo màu phe.
3. **Hợp đồng Mask phụ trợ cho Công trình (`bld/`) và Cây cối (`prp/`):**
   - `<prefix>_sheet.png` — ảnh cơ sở alpha nhị phân (có thể gồm các trạng thái nguyên vẹn / hư hại / đổ nát).
   - `<prefix>_emissive_mask.png` *(nếu có nguồn sáng)* — mặt nạ trắng/màu cho cửa sổ đêm, lò lửa, đèn lồng để bật theo giờ và kích Bloom.
   - `<prefix>_snow_mask.png` *(nếu đón tuyết)* — mặt nạ ngưỡng độ cao/mái để shader phủ tuyết dần theo `uSnow ∈ [0, 1]`.
   - `<prefix>_team_mask.png` *(nếu thuộc phe)* — mặt nạ vùng cờ/mái/bạt để nhuộm màu phe động.
   - **Hiệu ứng xây dựng (`built ∈ [0, 1]`):** cắt hiển thị từ đáy lên đỉnh theo tiến độ thi công thực từ máy chủ, kết hợp giàn giáo và hạt bụi gỗ/đá.
4. **Lớp UI & Font Pixel Tiếng Việt tách biệt (PC + Mobile Responsive):**
   - HUD dùng bộ khung **9-slice pixel** (`ui/`) và **font bitmap pixel tiếng Việt** (`16px` / `12px`) hiển thị sắc cạnh (`image-rendering: pixelated`), nhưng bố cục tự co giãn responsive cho cả PC `1440×900` và Mobile dọc `390×844` (tuyệt đối không khóa UI vào chiều rộng pixel ảo quá hẹp gây cắt chữ).
   - Cho phép hạ hoặc tắt hiệu ứng hậu kỳ (Bloom, mưa/tuyết dày, bóng động) trong cài đặt hoặc tự động khi FPS thấp trên thiết bị di động yếu.
