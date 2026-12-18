"""Tra cứu ca kiểm thử từ tài liệu thiết kế VuLivingWorld."""
import argparse
from pathlib import Path
import re


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ids", nargs="*", help="Ví dụ T05 T14 T29")
    args = parser.parse_args()
    source = Path(__file__).resolve().parents[3] / "docs/08-lo-trinh-va-kiem-thu.md"
    cases = {}
    for line in source.read_text(encoding="utf-8").splitlines():
        match = re.match(r"^\|\s*(T\d+)\s*\|", line)
        if match:
            key = match.group(1)
            if key in cases:
                parser.error(f"Trùng mã {key} trong {source.name}")
            cases[key] = line
    if not cases:
        parser.error(f"Không có ca kiểm thử trong {source.name}")
    ids = [name.upper() for name in args.ids] or cases.keys()
    for key in ids:
        if key not in cases:
            parser.error(f"Không có ca {key} trong {source.name}")
    for key in ids:
        print(cases[key])


if __name__ == "__main__":
    main()
