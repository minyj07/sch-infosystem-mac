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
case "$XPL_GRAPHICS" in buffered|classic) ;; *) exit 2;; esac
echo "$XPL_GRAPHICS" > "$HOME/$1"
if [ -e "$HOME/block-action" ] && { [ "$1" = launch ] || [ "$1" = setup ]; }; then
    for i in {1..120}; do [ -e "$HOME/finish-action" ] && break; sleep 0.02; done
    [ -e "$HOME/finish-action" ] || exit 3
fi
case "$1" in
    status)
        case "$CASE-$XPL_GRAPHICS" in
            ready-buffered|running-buffered|setup-classic|elsewhere-classic)
                printf 'wine=ok\nprefix=ok\nengine=ok\n';;
            rosetta-*) echo rosetta=missing;;
        esac
        if [ "$CASE" = running ] || [ "$CASE" = elsewhere ]; then echo running=yes; else echo running=no; fi
        if [ "$CASE" = elsewhere ]; then echo other_running=yes; else echo other_running=no; fi
        if [ "$XPL_GRAPHICS" = buffered ] && [ -f "$HOME/hold" ]; then
            touch "$HOME/deferred"
            for i in {1..120}; do [ -e "$HOME/release" ] && break; sleep 0.02; done
            touch "$HOME/complete"
        fi;;
    launch) printf '%s %s' "$XPL_FONT_WEIGHT" "$XPL_FONT_SMOOTHING" > "$HOME/font";;
    setup|stop|reset|winecfg) :;;
    *) exit 1;;
esac
MOCK

export work
printf '%s\n' ready running setup rosetta elsewhere | xargs -n 1 -P 4 /bin/bash -euc '
    mkdir "$work/$1"
    HOME="$work/$1" CFFIXED_USER_HOME="$work/$1" TMPDIR="$work/$1/" CASE="$1" "$work/LauncherTest"
' test
