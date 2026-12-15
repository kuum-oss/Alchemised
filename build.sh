#!/bin/bash
set -eu
cd "$(dirname "$0")"
app=Alchemised-0.12.2.app/Contents
mkdir -p "$app/MacOS" "$app/Resources"
swiftc -module-cache-path "${TMPDIR:-/tmp}/alch-swift" main.swift -o "$app/MacOS/Alchemised"
cp game.html Alchemised.icns *.png "$app/Resources/"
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
codesign --force --sign - Alchemised-0.12.2.app
codesign --verify --strict Alchemised-0.12.2.app
