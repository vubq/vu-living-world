"""Liệt kê hoặc đọc skill dùng chung của VuLivingWorld từ kho nguồn duy nhất skills/."""

import argparse
import json
from pathlib import Path
import sys


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "skills"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("name", nargs="?", help="Tên skill cần đọc")
    mode.add_argument("--json", action="store_true", help="Xuất tên và đường dẫn từ gốc dự án")
    args = parser.parse_args()
    catalog = {}
    if SOURCE.is_dir():
        for path in sorted(SOURCE.glob("*/SKILL.md")):
            if path.parent.is_symlink() or path.is_symlink() or not path.is_file():
                continue
            catalog[path.parent.name] = path.relative_to(ROOT).as_posix()
    if not catalog:
        parser.error("Không tìm thấy skill trong skills/")
    if args.name is not None:
        if args.name not in catalog:
            parser.error("Tên skill không có trong danh mục. Chạy không kèm tên để xem danh sách.")
        sys.stdout.buffer.write((ROOT / catalog[args.name]).read_bytes())
    elif args.json:
        print(json.dumps(catalog, ensure_ascii=False, indent=2))
    else:
        for name, path in catalog.items():
            print(f"{name}\t{path}")


if __name__ == "__main__":
    main()
