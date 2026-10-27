#!/bin/bash
# macOS 에서 실행하세요. 앱 번들을 빌드합니다.
#   bash build.sh             build/순천향 종합정보시스템.app 생성
#   bash build.sh --install   빌드 후 /Applications 에 복사
#   bash build.sh --dmg       빌드 후 build/SCH-Infosystem.dmg 생성
set -euo pipefail
cd "$(dirname "$0")"

APP_NAME="순천향 종합정보시스템"
BUILD_DIR="build"
APP="$BUILD_DIR/$APP_NAME.app"
MIN_MACOS="11.0"

if [ "$(uname -s)" != "Darwin" ]; then
    echo "이 스크립트는 macOS 에서 실행해야 합니다." >&2
    exit 1
fi
if ! xcrun --find swiftc >/dev/null 2>&1; then
    echo "Swift 컴파일러가 없습니다. 먼저 'xcode-select --install' 로 Xcode 명령줄 도구를 설치해 주세요." >&2
    exit 1
fi

echo "==> 컴파일 (arm64 + x86_64)"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
SLICES=""
for arch in arm64 x86_64; do
    if xcrun swiftc -O -swift-version 5 -parse-as-library -target "$arch-apple-macos$MIN_MACOS" \
            -o "$BUILD_DIR/SCHLauncher-$arch" mac/Sources/*.swift; then
        SLICES="$SLICES $BUILD_DIR/SCHLauncher-$arch"
    else
        echo "    ($arch 용 빌드 실패 - 건너뜁니다)"
    fi
done
if [ -z "$SLICES" ]; then
    echo "컴파일에 실패했습니다." >&2
    exit 1
fi
# shellcheck disable=SC2086
lipo -create -output "$APP/Contents/MacOS/SCHLauncher" $SLICES
rm -f "$BUILD_DIR"/SCHLauncher-*

cp mac/Info.plist "$APP/Contents/Info.plist"
cp mac/Resources/xpl.sh "$APP/Contents/Resources/xpl.sh"
chmod +x "$APP/Contents/Resources/xpl.sh"
cp -R mac/Resources/fonts "$APP/Contents/Resources/fonts"

if [ -f mac/Icon/AppIcon.png ]; then
    echo "==> 아이콘"
    ICONSET="$BUILD_DIR/AppIcon.iconset"
    rm -rf "$ICONSET"
    mkdir -p "$ICONSET"
    for size in 16 32 128 256 512; do
        sips -z "$size" "$size" mac/Icon/AppIcon.png --out "$ICONSET/icon_${size}x${size}.png" >/dev/null
        sips -z "$((size * 2))" "$((size * 2))" mac/Icon/AppIcon.png --out "$ICONSET/icon_${size}x${size}@2x.png" >/dev/null
    done
    iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/AppIcon.icns"
    rm -rf "$ICONSET"
fi

echo "==> 서명 (ad-hoc)"
codesign --force --deep --sign - "$APP"
echo "완료: $APP"

case "${1:-}" in
    --install)
        rm -rf "/Applications/$APP_NAME.app"
        cp -R "$APP" /Applications/
        echo "설치됨: /Applications/$APP_NAME.app"
        ;;
    --dmg)
        STAGE="$BUILD_DIR/dmg"
        rm -rf "$STAGE"
        mkdir -p "$STAGE"
        cp -R "$APP" "$STAGE/"
        ln -s /Applications "$STAGE/Applications"
        hdiutil create -volname "$APP_NAME" -srcfolder "$STAGE" -ov -format UDZO "$BUILD_DIR/SCH-Infosystem.dmg"
        rm -rf "$STAGE"
        echo "완료: $BUILD_DIR/SCH-Infosystem.dmg"
        ;;
esac
