#!/bin/sh
# Chạy bằng sh từ bất kỳ thư mục nào. Chỉ cài vào môi trường của kho.
set -eu
cd "$(dirname "$0")"
python3 -m venv .venv
.venv/bin/python -m pip install --only-binary=:all: -r requirements.txt

# setuptools có thể ghi đè egg-info, vì vậy đóng gói trên bản sao tạm.
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
src=../skills/sprite-forge
cp -R "$src/pyproject.toml" "$src/README.md" "$src/LICENSE" "$src/spriteforge" "$tmp/"
.venv/bin/python -m pip install --no-index --no-build-isolation --no-deps "$tmp"
.venv/bin/python -m pip check
.venv/bin/spriteforge --help >/dev/null
