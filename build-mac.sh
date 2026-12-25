#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
[[ "$(uname -s)" = Darwin ]] || { echo "Use the included GitHub workflow to build from Windows."; exit 1; }
rustup target add aarch64-apple-darwin x86_64-apple-darwin
npm run tauri -- build --target universal-apple-darwin --bundles app
app="src-tauri/target/universal-apple-darwin/release/bundle/macos/Rko Reader.app"
test -d "$app"
exe=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleExecutable' "$app/Contents/Info.plist")
lipo "$app/Contents/MacOS/$exe" -verify_arch arm64 x86_64
codesign --verify --deep --strict --verbose=2 "$app"
mkdir -p output
ditto -c -k --keepParent "$app" output/Rko-Reader-macOS.zip
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
ditto "$app" "$stage/Rko Reader.app"
ln -s /Applications "$stage/Applications"
hdiutil create -ov -volname "Rko Reader" -srcfolder "$stage" -format UDZO output/Rko-Reader.dmg
hdiutil verify output/Rko-Reader.dmg
