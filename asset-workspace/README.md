# Kho tài nguyên AI của VuLivingWorld (`asset-workspace/`)

**Tất cả tài nguyên ở đây đang chờ chủ dự án duyệt.** Game không đọc trực tiếp từ kho này. Khi được duyệt, chỉ chuyển đúng phiên bản đã chọn sang [kho game](../assets/README.md), kèm xuất xứ, quyền sử dụng, thông số và cách xuất. AI thao tác tại đây bắt buộc đọc [asset-workspace/AGENTS.md](AGENTS.md).

## Danh mục tài nguyên chờ duyệt (`assets/`)

Mở các trang HTML bằng trình duyệt trên máy hoặc chạy server cục bộ tại `asset-workspace/`.

| Mã | Thư mục chuẩn (lọc nhanh) | Ô ảnh | Khung | Biến thể | Tài liệu dùng | Xem nhanh | Điều khiển thử |
|---|---|---:|---:|---:|---|---|---|
| `chr001` | Người thường (`chr001_human_male_v1`) | 8×8 | 96 | 4 | [USAGE.md](assets/characters/chr001_human_male_v1/USAGE.md) | [Ảnh mẫu](assets/characters/chr001_human_male_v1/previews/showcase_board.png) | [Mở người](assets/characters/chr001_human_male_v1/tester.html) |
| `chr002` | Long Tộc (`chr002_dragonkin_v1`) | 16×16 | 128 | 4 | [USAGE.md](assets/characters/chr002_dragonkin_v1/USAGE.md) | [Ảnh mẫu](assets/characters/chr002_dragonkin_v1/previews/showcase_board.png) | [Mở Long Tộc](assets/characters/chr002_dragonkin_v1/tester.html) |
| `crt003` | Rồng Phương Đông (`crt003_eastern_dragon_v1`) | 64×64 | 480 | 3 | [USAGE.md](assets/creatures/crt003_eastern_dragon_v1/USAGE.md) | [Ảnh mẫu](assets/creatures/crt003_eastern_dragon_v1/previews/showcase_board_8dir.png) | [Mở Thanh Long](assets/creatures/crt003_eastern_dragon_v1/tester.html) |
| `crt004` | Rồng Lửa Phương Tây (`crt004_western_fire_dragon_v1`) | 80×80 | 480 | 3 | [USAGE.md](assets/creatures/crt004_western_fire_dragon_v1/USAGE.md) | [Ảnh mẫu](assets/creatures/crt004_western_fire_dragon_v1/previews/showcase_board_8dir.png) | [Mở Rồng Lửa](assets/creatures/crt004_western_fire_dragon_v1/tester.html) |
| `til001` | Địa hình Đồng bằng & Thảo nguyên (`til001_plains_grass_savanna_v1`) | 16×16 | 120 | 4 mùa | [USAGE.md](assets/tiles/til001_plains_grass_savanna_v1/USAGE.md) | [Diorama 4 mùa](assets/tiles/til001_plains_grass_savanna_v1/previews/diorama_4seasons.png) | [Vẽ bản đồ thử](assets/tiles/til001_plains_grass_savanna_v1/tester.html) |
| `til001_v2` | Bản đồ chính Isometric 2:1 (`til001_iso_plains_v2`) | 64×48 (thoi 64×32) | 96 (nước dịu 8f) | 4 mùa | [USAGE.md](assets/tiles/til001_iso_plains_v2/USAGE.md) | [Diorama 4 mùa](assets/tiles/til001_iso_plains_v2/previews/diorama_4seasons.png) | [Vẽ bản đồ 2:1](assets/tiles/til001_iso_plains_v2/tester.html) |
| `til002` | Nước Sông, Hồ & Biển động (`til002_water_river_sea_v1`) | 16×16 | 256 (64×4f) | 4 mùa (băng Đông) | [USAGE.md](assets/tiles/til002_water_river_sea_v1/USAGE.md) | [Diorama 4 mùa](assets/tiles/til002_water_river_sea_v1/previews/diorama_4seasons.png) | [Vẽ sông biển động](assets/tiles/til002_water_river_sea_v1/tester.html) |
| `til003` | Nền Rừng & Đầm lầy (`til003_forest_swamp_floor_v1`) | 16×16 | 96 | 4 mùa (lá Thu) | [USAGE.md](assets/tiles/til003_forest_swamp_floor_v1/USAGE.md) | [Diorama 4 mùa](assets/tiles/til003_forest_swamp_floor_v1/previews/diorama_4seasons.png) | [Vẽ rừng & đầm lầy](assets/tiles/til003_forest_swamp_floor_v1/tester.html) |

## Web Demo tập trung (`demo-web/`)

Kho tài nguyên có web demo tối ưu hiệu năng cao chạy bằng máy chủ **Rust (`axum` + `tokio` + `libwebp` Lossless)** tại [demo-web/rust-server](demo-web/rust-server/src/main.rs) (kèm bản dự phòng Node.js tại [demo-web/server.mjs](demo-web/server.mjs)). Máy chủ tự động đọc `assets/asset-manifest.json`, phục vụ ảnh **Lossless WebP** chuẩn pixel-exact (nhẹ hơn ~67–75% so với PNG gốc, có cache RAM + cache đĩa `.cache/webp/`, hỗ trợ `?raw=1` cho liên kết tải gốc), sinh ảnh đại diện 1 khung siêu nhẹ tại `/thumb/<key>`, nén Brotli/Gzip, ETag/304 và `Cache-Control: immutable`; phía trình duyệt dựng Canvas 60fps 8 hướng, bộ GIF live trực tiếp từ sheet (`0 KB` tải thêm), tách lớp paper-doll, so tỷ lệ thực `1px = 30cm`, xem `USAGE.md` và cache Service Worker (`public/sw.js`) cho lần mở lại tức thì:

```bash
# Chạy nền ổn định bằng user systemd (Rust release) trên 127.0.0.1:8794 (không đụng cổng 8795 cũ)
systemctl --user status vlw-asset-demo.service

# Biên dịch lại bản Rust release khi sửa mã nguồn rust-server/src/main.rs:
CARGO_HOME="$PWD/asset-workspace/demo-web/.cache/cargo" \
  PATH="$HOME/.cargo/bin:$PATH" \
  cargo build --release --manifest-path asset-workspace/demo-web/rust-server/Cargo.toml

# Hoặc chạy trực tiếp cục bộ:
./asset-workspace/demo-web/rust-server/target/release/vlw-asset-demo

# Xuất bản lên domain sẵn có https://vulivingworld.tail52a635.ts.net (cần quyền sudo một lần):
sudo bash deploy/publish-asset-demo-tailscale.sh --root      # gắn ở /
sudo bash deploy/publish-asset-demo-tailscale.sh --subpath   # hoặc gắn ở /assets (giữ / cũ)
sudo bash deploy/publish-asset-demo-tailscale.sh --rollback  # hoàn tác về 8795
```

## Cấu trúc gọn không nhân bản

- [assets](assets/asset-manifest.json) giữ **8 bộ tài nguyên** chờ duyệt: 7 bộ `v1` 3/4 Top-Down (`chr001_human_male_v1`, `chr002_dragonkin_v1`, `crt003_eastern_dragon_v1`, `crt004_western_fire_dragon_v1`, `til001_plains_grass_savanna_v1`, `til002_water_river_sea_v1`, `til003_forest_swamp_floor_v1`) và 1 bộ **Bản đồ chính `v2` Isometric 2:1** chi tiết cao theo ADR 0005 (`til001_iso_plains_v2` v2.1 · 96 ô `512×576`, nước dịu 8 khung mượt, viền bờ tự động, lúa/cao nguyên đá/đầm lầy/quảng trường/làng mạc; chạy mặc định ở trang chủ `/` và toàn bộ chế độ Thế giới Tự sinh `#world` cùng Người thường, Long Tộc, Thanh Long và Rồng Lửa). Bản lưu gốc `AssetsAIGen.zip` giữ nguyên ngoài kho tại `~/Downloads/AssetsAIGen.zip`.
- [docs](docs/README.md) chứa quy chuẩn mỹ thuật, quy trình theo kích thước, bộ prompt, kiến trúc rig 12 frames, QA 3 tầng, [quy chuẩn mã định danh + tài liệu USAGE.md](docs/06_ASSET_NAMING_AND_DOCS_SPEC.md) và [lộ trình sản xuất asset 8 nhóm + nâng cấp web demo](docs/07_ASSET_PRODUCTION_ROADMAP.md).
- [AGENTS.md](AGENTS.md) chứa chỉ dẫn thao tác ngắn gọn cho mọi AI (`Antigravity`, `Codex`, `Claude`, `Copilot`, `Grok`).
- Toàn bộ 25 skill dùng chung (gồm 13 skill đồ họa) đặt tại **một kho nguồn duy nhất `../skills/`** và chỉ có một thư mục `../.agents/skills/` ở gốc dự án — tra cứu tại [SKILLS.md](../SKILLS.md) hoặc `python3 tools/skills.py`. Không dùng thư mục `.agents/` riêng trong `asset-workspace/`.

## Làm việc trên bản nháp Zero-Copy (`prepare.py`)

**Không chạy trực tiếp script ghi đè trong `assets/` khi chưa thử nghiệm, và không tự sao chép toàn bộ `assets/`.** Dùng `prepare.py` ở chế độ zero-copy (symlink chỉ đọc cho các bộ đã có, 0 byte copy thừa):

```bash
# 1. Tạo bản làm việc mới (chỉ symlink tham chiếu, không nhân bản tệp)
python3 asset-workspace/prepare.py ten-phien

# Hoặc nếu cần sửa/dựng lại riêng 1 bộ có sẵn:
python3 asset-workspace/prepare.py ten-phien --copy creatures/crt003_eastern_dragon_v1

# 2. Kích hoạt môi trường riêng và chặn phát sinh .pyc rác (chạy từ gốc dự án)
source asset-workspace/.venv/bin/activate
export PYTHONPYCACHEPREFIX="$VIRTUAL_ENV/.cache"

# 3. Chạy công cụ kiểm tra hoặc dựng lại trong bản nháp
python skills/create-game-assets/scripts/asset_report.py asset-workspace/work/ten-phien/assets/creatures/crt003_eastern_dragon_v1/crt003_eastern_dragon_sheet.png
python skills/spritecast/scripts/fxpack.py list
spriteforge --help

# 4. Sau khi đưa thành phẩm về asset-workspace/assets/ và qua QA 3 tầng, dọn ngay bản nháp:
python3 asset-workspace/prepare.py --clean ten-phien
```

Thư mục `asset-workspace/work/` được bỏ qua trong `.gitignore` cục bộ để nháp tạm không làm phình Git.

## Môi trường và công cụ

Máy hiện tại đã có môi trường Python riêng tại `asset-workspace/.venv`. Sau khi chép dự án sang máy Linux khác có Python 3.12 và `venv`, chạy `sh asset-workspace/setup.sh` từ gốc dự án để cài đúng các gói đã ghim trong [requirements.txt](requirements.txt) (gồm cả `playwright` dùng Chrome sẵn có cho SpriteCast 3D guide) và đóng gói `spriteforge` từ `../skills/sprite-forge`. Không cài gói toàn máy và không thiết lập khóa API trả phí trong kho.
