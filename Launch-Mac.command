#!/bin/bash
set -eu
cd "$(dirname "$0")"
if /usr/bin/xcode-select -p >/dev/null 2>&1 && /usr/bin/xcrun --find swiftc >/dev/null 2>&1; then
  if [ ! -d Alchemised-0.12.2.app/Contents/Resources/assets/png ] || [ game.html -nt Alchemised-0.12.2.app/Contents/Resources/game.html ] || [ main.swift -nt Alchemised-0.12.2.app/Contents/MacOS/Alchemised ]; then
    if ! /bin/bash build.sh; then
      echo "Сборка не завершилась. Открываю игру в браузере."
      exec /usr/bin/open game.html
    fi
  fi
  /usr/bin/open -n Alchemised-0.12.2.app && exit 0
fi
exec /usr/bin/open game.html
