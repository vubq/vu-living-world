# 03 — Bộ Prompt Chuẩn Để Chủ Dự Án Tự Sinh Ảnh Trên Gemini

Tài liệu này lưu lại các mẫu prompt **đã thực chiến thành công** và quy trình bắt buộc khi cần sinh ảnh cho asset mới.

> **LUẬT BẮT BUỘC:** AI **KHÔNG tự tạo ảnh** (không gọi `image-generator`, `imagegen`, `generate2dmedia`...). Với mọi asset cần sinh ảnh, AI phải **hỏi xác nhận (confirm) các lựa chọn cần thiết** với chủ dự án trước (tỷ lệ `1px = 30cm`, hình dáng/bộ phận, bảng màu/biến thể, bố cục 5 góc gộp hay góc đơn, ảnh ref nếu cần), sau đó cung cấp **prompt tiếng Anh chuẩn** (và ảnh ref `1024×1024` nếu cần) để **chủ dự án tự sinh ảnh bằng Gemini** rồi gửi lại cho AI hậu kỳ.

> **Lưu ý ngôn ngữ:** Luôn viết **prompt tiếng Anh** để gửi cho chủ dự án dán vào Gemini — mô hình bám sát kỷ luật lưới pixel, không viền đen, không anti-aliasing và nền chroma-key `#FF00FF` chính xác hơn nhiều so với tiếng Việt.

---

## 1. Chuẩn bị ảnh tham chiếu (Reference Image) trước khi sinh

Luôn đính kèm một ảnh tham chiếu **phóng to `Nearest-Neighbor` lên `1024×1024` trên nền hồng nguyên chất `#FF00FF`** để AI sao chép đúng độ lớn ô pixel, phong cách không viền đen và bảng 15 màu:

```python
from pathlib import Path
from PIL import Image

src = Path("assets/creatures/crt001_elder_red_dragon_v1/red_dragon_55x52_1x.png")
out = Path("assets/creatures/crt002_young_red_dragon_v1/source/crt002_young_red_dragon_ref_elder_dragon.png")
im = Image.open(src).convert("RGBA")
canvas = Image.new("RGB", (64, 64), (255, 0, 255))
canvas.paste(im, ((64 - im.width) // 2, (64 - im.height) // 2), im)
canvas.resize((1024, 1024), Image.NEAREST).save(out)
```

Ảnh mẫu sẵn dùng trong repo: `assets/creatures/crt002_young_red_dragon_v1/source/crt002_young_red_dragon_ref_elder_dragon.png`.

---

## 2. Template A — Gộp 5 Góc Turnaround Trong 1 Ảnh Duy Nhất (Khuyên Dùng — Tiết Kiệm Quota!)

Đã dùng thành công 100% trên Gemini Web để tạo trọn bộ 5 góc **Rồng Non** trên lưới nguyên `8×8` chính xác tuyệt đối. Thay các phần trong `[...]` cho sinh vật mới:

```text
Create a 5-angle pixel-art character turnaround sheet of [CREATURE DESCRIPTION, e.g., a YOUNG IMMATURE BABY RED DRAGON (the juvenile offspring of the adult dragon in the attached reference image)] in a top-down 3/4 RPG perspective.

LAYOUT (5 SEPARATE SPRITES ON ONE SOLID MAGENTA #FF00FF BACKGROUND, GENEROUS EMPTY SPACE BETWEEN THEM, NO TEXT, NO LABELS, NO GRID LINES, NO BORDERS, NO SHADOWS):
- Top row (3 sprites, left to right):
  1. Front view (facing straight toward camera)
  2. Front-left 3/4 view (facing 45 degrees down-left)
  3. Side-left profile view (facing straight left)
- Bottom row (2 sprites, centered):
  4. Back-left 3/4 view (facing 45 degrees away up-left)
  5. Back view (facing straight away from camera)

STRICT ANATOMY & DESIGN:
- [SPECIFIC PROPORTIONS & SILHOUETTE RULES — e.g., clearly immature young dragon: proportionally larger expressive dragon head with pointed snout, bright glowing golden-yellow eyes (#f7e36e), SHORT stubby budding ivory horns, sleek slender quadruped body, agile tapered clawed legs, playful curved tail, and COMPACT budding bat wings spread outward BELOW head height in front/back views so they clearly look like dragon wings, NOT giant ears on the head.]
- [3D MATERIAL CONSISTENCY — e.g., warm ochre-gold inner wing membranes on front-facing surfaces, crimson red outer wing backs on back-facing surfaces.]

STRICT PIXEL-ART STYLE MATCH TO REFERENCE:
- Low-resolution chunky retro pixel art (~[TARGET_W]x[TARGET_H] sprite pixels per creature, e.g. ~32x30, crisp hard-edged square pixel blocks, ZERO anti-aliasing, ZERO blur, ZERO gradients).
- BORDERLESS pixel art: absolutely NO black #000000 outlines. Use deep dark [SHADOW_HEX, e.g. #561822] only for shaded undersides.
- EXACT SAME limited color palette as the reference image: [LIST PALETTE RANGES & HEX CODES].
- Upper-left (NW) lighting.
- 100% flat solid pure magenta (#FF00FF) background everywhere. NO ground shadows, NO floor, NO grass, NO text, NO numbers, NO divider lines.
```

---

## 3. Template B — Sinh Đơn Từng Góc Độ Phân Giải Cao (Cho Boss / Quái Lớn `≥ 50px`)

Dùng khi sinh vật rất lớn (`50–72px`, như Rồng Trưởng Thành `55×52`) cần toàn bộ khung `1024×1024` cho từng góc (~16px màn hình = 1 pixel sprite, sai số `elastic2px` chỉ `3.1–3.9`):

```text
Generate a pixel-art sprite of the EXACT same [CREATURE NAME] from the reference image, turned to face [ANGLE DESCRIPTION:
  - STRAIGHT FORWARD (Front / South / down view)
  - FRONT-LEFT 3/4 DIAGONAL VIEW (South-West / down_left view, 45 degrees toward bottom-left)
  - SIDE-LEFT PROFILE VIEW (West / left view)
  - BACK-LEFT 3/4 DIAGONAL VIEW (North-West / up_left view, 45 degrees away toward upper-left)
  - STRAIGHT AWAY (Back / North / up view)
] in a top-down 3/4 RPG perspective.

STRICT DESIGN & STYLE MATCH TO THE REFERENCE IMAGE:
- Identical chunky low-resolution pixel art (~[55x52] sprite pixels rendered crisp and large inside a 1024x1024 square image, hard-edged nearest-neighbor pixel blocks, ZERO anti-aliasing, ZERO blur, ZERO painterly gradients).
- BORDERLESS pixel art: absolutely NO black outline (#000000). Deep dark-red/wine (#561822) is used only for internal shadows and dark undersides, matching the reference.
- EXACT SAME design and 15-color palette: volcanic crimson red scales (#d4593f to #561822), warm ochre-gold plated chest/belly and inner wing membranes (#e0b976 to #83542e), weathered ivory curved horns, claws, and dorsal spines (#ece2ce to #736356), glowing golden-yellow eyes (#f7e36e).
- [POSE SPECIFICS FOR THIS ANGLE — e.g., symmetrical quadruped stance, both glowing golden eyes visible, wings showing ochre inner faces in front view / crimson outer backs in back view, ivory dorsal spines running down back in rear views.]
- Lighting from upper-left (NW).
- Background MUST be 100% solid flat pure magenta (#FF00FF) everywhere. NO ground shadow, NO floor, NO grass, NO text, NO frame, NO vignette. Center the creature cleanly with magenta margin on all 4 sides at the exact same scale (~80% frame height) as the reference image.
```

---

## 4. Template C — Đạo Cụ, Cây Cối, Công Trình, Địa Hình (`≥ 24px`)

```text
Create a borderless micro-pixel game prop sprite of [OBJECT, e.g., an ancient stone dragon shrine / pine tree / wooden survival cabin] matching the exact pixel density and style of the attached reference image (1 pixel = 30 cm real-world scale, top-down 3/4 RPG view).
- Native target resolution: ~[W]x[H] crisp chunky sprite pixels rendered large inside a 1024x1024 square image, hard-edged pixel blocks, ZERO anti-aliasing, ZERO blur, ZERO gradients.
- BORDERLESS pixel art: NO black #000000 outline; use dark muted color-matched shadows only.
- Muted natural earthy survival palette (low saturation, cohesive with savanna #ada353 and muted grass #507544).
- Fixed Upper-Left (NW) sunlight; right and bottom sides shaded 1-2 steps darker.
- Solid flat pure magenta (#FF00FF) background everywhere. NO cast ground shadow, NO floor, NO grass patch, NO text, NO borders.
```

---

## 5. Checklist 6 Luật Bắt Buộc Khi Viết Prompt Mới

1. **Luôn yêu cầu nền `#FF00FF` tuyệt đối phẳng** — dễ tách chroma-key hoàn hảo, tránh nhầm với màu đỏ/cam/vàng/xanh/xám của sinh vật.
2. **Luôn cấm tuyệt đối `NO black #000000 outline`, `NO ground shadows`, `NO text/labels/gridlines`** — bóng đổ được dựng bằng code trên layer riêng `00_shadow`.
3. **Luôn mô tả rõ vị trí cánh/tai/sừng theo góc nhìn** — ví dụ: *"wings spread outward BELOW head height so they clearly look like wings, NOT giant ears"* (ngăn AI vẽ cánh dính lên đầu thành tai dơi!).
4. **Luôn mô tả mặt trong vs mặt ngoài cánh** — đảm bảo 3D nhất quán khi xoay 360° (`down` thấy mặt trong vàng đất, `up` thấy mặt lưng đỏ thẫm).
5. **Chỉ rõ số pixel mục tiêu (`~32x30` hoặc `~55x52`)** — giúp AI giữ đúng kích thước ô pixel đồng bộ với thế giới `1px = 30cm`.
6. **Chừa khoảng trống rộng giữa các sprite khi dùng Template A (5 góc/ảnh)** — để thuật toán connected components tách sạch 5 nhân vật mà không dính pixel và tự loại bỏ dấu sao watermark ở góc dưới-phải ảnh Gemini.
