#!/bin/bash
# 로그인·Wine·LMS Dash 실행 없이 실제 AppKit 컨트롤과 프로세스 전달값을 검사한다.
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p out
work=$(mktemp -d "$PWD/out/launcher-ui.XXXXXX")
trap 'rm -rf "$work"' EXIT
export HOME="$work" CFFIXED_USER_HOME="$work" TMPDIR="$work/"
xcrun swiftc -swift-version 5 -parse-as-library -module-cache-path "$work/cache" \
    mac/Sources/{Config,Engine,LmsDashMenu,MainWindowController}.swift \
    tools/launcher-test/LauncherTest.swift -o "$work/LauncherTest"

cat > "$work/xpl.sh" <<'MOCK'
set -eu
case "$1" in
    status)
        case "$CASE" in
            ready|running) printf 'wine=ok\nprefix=ok\nengine=ok\n';;
            rosetta) echo rosetta=missing;;
        esac
        if [ "$CASE" = running ]; then echo running=yes; else echo running=no; fi;;
    launch) printf '%s %s' "$XPL_FONT_WEIGHT" "$XPL_FONT_SMOOTHING" > "$HOME/font";;
    *) exit 1;;
esac
MOCK

export work
printf '%s\n' ready running setup rosetta | xargs -n 1 -P 4 /bin/bash -euc '
    mkdir "$work/$1"
    HOME="$work/$1" CFFIXED_USER_HOME="$work/$1" TMPDIR="$work/$1/" CASE="$1" "$work/LauncherTest"
' test
