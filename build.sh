#!/bin/bash
set -eu
cd "$(dirname "$0")"
bundle=Alchemised-0.12.2.app
if [ "${1:-}" = "--compact" ]; then
  python3 packaging/build_web.py
  bundle="build/$bundle"
fi
app="$bundle/Contents"
mkdir -p "$app/MacOS" "$app/Resources"
swiftc -module-cache-path "${TMPDIR:-/tmp}/alch-swift" main.swift -o "$app/MacOS/Alchemised"
cp Alchemised.icns "$app/Resources/"
if [ "${1:-}" = "--compact" ]; then
  mkdir -p "$app/Resources/assets/web"
  cp dist/index.html "$app/Resources/game.html"
  cp dist/assets/web/*.webp "$app/Resources/assets/web/"
else
  mkdir -p "$app/Resources/assets/png"
  cp game.html "$app/Resources/"
  cp assets/png/*.png "$app/Resources/assets/png/"
  for image in assets/png/*.png; do
    rm -f "$app/Resources/$(basename "$image")"
  done
fi
cat > "$app/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>Alchemised</string>
<key>CFBundleIconFile</key><string>Alchemised.icns</string>
<key>CFBundleName</key><string>Alchemised</string>
<key>CFBundleIdentifier</key><string>local.kuum.alchemised</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>0.12.2</string>
<key>CFBundleVersion</key><string>15</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
codesign --force --sign - "$bundle"
codesign --verify --strict "$bundle"

if [ "${1:-}" = "--compact" ]; then
  ditto -c -k --keepParent --norsrc --noextattr "$bundle" "$bundle.zip"
fi
