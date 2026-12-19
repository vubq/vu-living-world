# Mẫu dùng trong thư viện và map demo

[Danh mục](asset-manifest.json) chứa thông tin duyệt. Đường dẫn `source` của từng hồ sơ dẫn đến mã Three.js trong thư mục của mẫu. Mỗi thư mục có `model.js`, `USAGE.md` và `art_brief.md`.

| Nhóm | Ví dụ |
|---|---|
| [Nhân vật](characters/) | [Dân làng](characters/chr004_village_scout_v1/model.js), có bảng màu riêng và khớp dùng chung |
| [Sinh vật](creatures/) | [Rồng Lửa](creatures/crt005_ember_dragon_v1/model.js), cánh, cổ, hàm và đuôi |
| [Công trình](buildings/) | [Cối xay](buildings/bld006_grain_mill_v1/model.js), thân tháp và cánh xoay |
| [Cảnh vật và đạo cụ](props/) | [Sồi](props/prp001_old_oak_v1/model.js), thân và tán |
| [Vật phẩm](items/) | [Rương](items/itm001_brass_chest_v1/model.js) |
| [Hiệu ứng](vfx/) | [Lửa trại](vfx/vfx001_camp_fire_v1/model.js) |

[shared](shared/) chứa mã ghép khối, khớp, vật liệu, mùa và ánh sáng. Dùng `part(tên, khối)` để giữ phạm vi tam giác khi gộp lưới hoặc `userData.part` cho các khớp rời. [vendor](vendor/) giữ Three.js và giấy phép đi kèm.

Các bộ chọn [nature](shared/nature.js), [architecture](shared/architecture.js), [entities3d](shared/entities3d.js) nối mã mô phỏng với mẫu. [asset-kit](shared/asset-kit.js) cung cấp các hàm lắp ghép cho cả hai màn hình. [prototypes](shared/prototypes.js) dành cho đạo cụ thử. Không lưu luật chơi, trạng thái thế giới hoặc camera demo ở đây.
