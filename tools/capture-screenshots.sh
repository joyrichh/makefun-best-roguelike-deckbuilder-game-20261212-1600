#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
browser="$HOME/.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell"
mkdir -p "$root/screenshots"
cd "$root"
python3 -c 'from PIL import Image'
python3 -m http.server 8932 --bind 127.0.0.1 > /dev/null 2>&1 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
sleep 1
if ! kill -0 "$server_pid" 2>/dev/null; then
  printf '%s\n' 'The required localhost server could not start. Check port 8932 and sandbox socket permissions.' >&2
  exit 1
fi

rm -f -- "$root/screenshots/"*.png "$root/screenshots/"*.jpg "$root/screenshots/"*.jpeg
names=(01-shot1 02-shot2 03-shot3 04-shot4)
for number in 1 2 3 4; do
  "$browser" --no-sandbox --disable-gpu --window-size=1280,900 --virtual-time-budget=3000 \
    --screenshot="$root/screenshots/${names[$((number - 1))]}.png" \
    "http://127.0.0.1:8932/game/index.html?shot=$number"
done

python3 - "$root" <<'PY'
import pathlib
import sys
from PIL import Image

screenshots = pathlib.Path(sys.argv[1]) / 'screenshots'
for number in range(1, 5):
    source = screenshots / f'{number:02d}-shot{number}.png'
    image = source.with_suffix('.jpg')
    with Image.open(source) as capture:
        assert capture.format == 'PNG', f'{source.name}: not a PNG'
        assert capture.size == (1280, 900), f'{source.name}: wrong dimensions'
        capture.convert('RGB').save(image, 'JPEG', quality=85, optimize=True)
    source.unlink()
    size = image.stat().st_size
    assert size <= 262144, f'{image.name}: exceeds 256 KiB; simplify the actual scene before recapturing'
    print(f'{image.name}: 1280x900, {size} bytes')
PY
