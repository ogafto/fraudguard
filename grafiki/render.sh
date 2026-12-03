#!/bin/bash
CH="$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell"
cd "$(dirname "$0")"
mkdir -p png
for f in "$@"; do
  name="${f%.html}"
  "$CH" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1920,1080 --allow-file-access-from-files --virtual-time-budget=8000 --screenshot="png/$name.png" "file://$PWD/$f" >/dev/null 2>&1
  echo "png/$name.png"
done
