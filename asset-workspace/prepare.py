"""Tạo và dọn bản làm việc zero-copy trong asset-workspace/work/ không nhân bản kho tài nguyên."""

import argparse
import json
import re
import shutil
from pathlib import Path, PureWindowsPath
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
WORK = ROOT / "work"


def validate_name(name: str) -> None:
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", name):
        raise ValueError("Tên cần bắt đầu bằng chữ hoặc số và chỉ dùng chữ ASCII, số, - hoặc _")


def normalize_manifest(manifest_path: Path) -> None:
    if not manifest_path.is_file():
        return
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    changed = False
    for layer in data.get("layers", []):
        for key in ("sheet", "metadata"):
            val = layer.get(key, "")
            if "\\" in val or "/" in val or ":" in val:
                filename = PureWindowsPath(val).name
                if not (manifest_path.parent / filename).is_file():
                    raise ValueError(f"Thiếu tệp lớp ảnh {filename} cạnh {manifest_path}")
                layer[key] = filename
                changed = True
    if changed:
        manifest_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def prepare(name: str, copy_targets: list[str] | None = None) -> Path:
    validate_name(name)
    if WORK.is_symlink():
        raise ValueError("Thư mục work phải nằm trong kho")
    WORK.mkdir(exist_ok=True)
    dest = WORK / name
    if dest.exists() or dest.is_symlink():
        raise ValueError(f"Đã có {dest}, hãy dùng tên khác hoặc dọn bằng --clean {name}")

    targets: set[tuple[str, str]] = set()
    for raw in copy_targets or []:
        parts = Path(raw).parts
        if len(parts) != 2 or any(p in (".", "..") for p in parts):
            raise ValueError(f"Đích --copy phải có dạng <nhóm>/<tên>, ví dụ creatures/crt003_eastern_dragon_v1 (nhận: {raw})")
        src_target = ASSETS / parts[0] / parts[1]
        if not src_target.is_dir():
            raise ValueError(f"Không tìm thấy asset gốc: {src_target}")
        targets.add((parts[0], parts[1]))

    with TemporaryDirectory(dir=WORK) as tmp:
        stage = Path(tmp)
        assets_dst = stage / "assets"
        assets_dst.mkdir()
        manifest_src = ASSETS / "asset-manifest.json"
        if manifest_src.is_file():
            (assets_dst / "asset-manifest.json").symlink_to("../../../assets/asset-manifest.json")

        for cat_dir in sorted(p for p in ASSETS.iterdir() if p.is_dir()):
            cat_dst = assets_dst / cat_dir.name
            cat_dst.mkdir()
            for item in sorted(p for p in cat_dir.iterdir() if p.is_dir()):
                key = (cat_dir.name, item.name)
                if key in targets:
                    shutil.copytree(item, cat_dst / item.name,
                                    ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
                    normalize_manifest(cat_dst / item.name / "layers/layers_manifest.json")
                else:
                    # Zero-copy read-only symlink cho asset tham chiếu (tester.html, so tỷ lệ 1:1)
                    (cat_dst / item.name).symlink_to(
                        f"../../../../assets/{cat_dir.name}/{item.name}",
                        target_is_directory=True,
                    )
        stage.rename(dest)
    return dest


def clean(name: str) -> Path:
    validate_name(name)
    target = WORK / name
    if target.is_symlink():
        raise ValueError(f"Từ chối xóa symlink: {target}")
    if not target.is_dir():
        raise ValueError(f"Không tìm thấy bản làm việc: {target}")
    shutil.rmtree(target)
    if WORK.is_dir() and not any(WORK.iterdir()):
        WORK.rmdir()
    return target


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("name", help="Tên bản làm việc, ví dụ eastern-dragon-v2")
    parser.add_argument("--copy", action="append", default=[],
                        help="Chỉ sao chép riêng asset cần sửa (dạng <nhóm>/<tên>, lặp lại được)")
    parser.add_argument("--clean", action="store_true", help="Xóa bản làm việc đã hoàn tất")
    args = parser.parse_args()
    try:
        if args.clean:
            if args.copy:
                parser.error("Không dùng --copy chung với --clean")
            print(f"Đã dọn: {clean(args.name)}")
        else:
            print(prepare(args.name, args.copy))
    except (ValueError, OSError) as exc:
        parser.error(str(exc))
