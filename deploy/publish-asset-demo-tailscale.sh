#!/usr/bin/env bash
set -euo pipefail

# Xuất bản hoặc hoàn tác tuyến Tailscale Funnel cho VuLivingWorld Asset Demo
# trên domain sẵn có https://vulivingworld.tail52a635.ts.net
# Không dừng hay chỉnh sửa vulivingworld.service (127.0.0.1:8795).

SOCK="/run/vulivingworld-tailscale/tailscaled.sock"
DEMO_PORT="${DEMO_PORT:-8794}"
LEGACY_PORT="8795"
MODE="${1:---root}"

if [ ! -S "$SOCK" ]; then
  echo "Lỗi: không thấy socket $SOCK (kiểm tra vulivingworld-tailscale.service)" >&2
  exit 1
fi

case "$MODE" in
  --root)
    echo "Gắn https://vulivingworld.tail52a635.ts.net/ -> http://127.0.0.1:${DEMO_PORT}"
    tailscale --socket="$SOCK" funnel --bg --yes "http://127.0.0.1:${DEMO_PORT}"
    ;;
  --subpath)
    echo "Gắn https://vulivingworld.tail52a635.ts.net/assets -> http://127.0.0.1:${DEMO_PORT}/assets (giữ / -> ${LEGACY_PORT})"
    tailscale --socket="$SOCK" funnel --bg --yes --set-path /assets "http://127.0.0.1:${DEMO_PORT}/assets"
    ;;
  --rollback)
    echo "Hoàn tác https://vulivingworld.tail52a635.ts.net/ -> http://127.0.0.1:${LEGACY_PORT}"
    tailscale --socket="$SOCK" funnel --bg --yes "http://127.0.0.1:${LEGACY_PORT}"
    ;;
  --status)
    tailscale --socket="$SOCK" funnel status
    ;;
  *)
    echo "Cách dùng: sudo bash $0 [--root | --subpath | --rollback | --status]" >&2
    exit 2
    ;;
esac

tailscale --socket="$SOCK" funnel status
