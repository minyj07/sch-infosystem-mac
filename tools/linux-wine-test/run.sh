#!/bin/bash
# 컨테이너 안에서 실행: xpl.sh setup → launch 후 화면을 캡처합니다.
#   docker run --rm -v <프로젝트>:/src -v <출력폴더>:/out sch-winetest bash /src/tools/linux-wine-test/run.sh [launch 인자]
set -u
OUT=/out
mkdir -p "$OUT"
export XPL_WINE=/usr/bin/wine XPL_HOME=/root/xplhome
XPL=/src/mac/Resources/xpl.sh

# macOS 의 Wine 처럼 글꼴을 안티앨리어싱 없이 그리게 합니다. (Linux 의 X11 은 기본으로 부드럽게 그려
# macOS 에서만 보이는 글꼴 문제를 가리기 때문)
mkdir -p /root/.config/fontconfig
cat >/root/.config/fontconfig/fonts.conf <<'EOF'
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <match target="font"><edit name="antialias" mode="assign"><bool>false</bool></edit></match>
</fontconfig>
EOF

Xvfb :99 -screen 0 1440x900x24 >/tmp/xvfb.log 2>&1 &
sleep 2

shot() { import -window root "$OUT/$1.png" 2>/dev/null && echo "screenshot: $OUT/$1.png"; }

echo "===== setup"
time bash "$XPL" setup
echo "===== status"
bash "$XPL" status

echo "===== registry (글꼴 대체 · Mac 키보드 설정)"
WINEPREFIX="$XPL_HOME/prefix" WINEDEBUG=-all wine reg query 'HKCU\Software\Wine\Mac Driver' 2>/dev/null | tr -d '\r'
WINEPREFIX="$XPL_HOME/prefix" WINEDEBUG=-all wine reg query \
    'HKLM\Software\Microsoft\Windows NT\CurrentVersion\FontSubstitutes' 2>/dev/null | tr -d '\r' | grep -E 'Dotum|돋움|굴림|Malgun'

echo "===== launch"
bash "$XPL" launch "${1:-}"
for t in 15 30 50; do
    sleep $(( t - ${prev:-0} )); prev=$t
    shot "launch-${t}s"
done

echo "===== windows"
xwininfo -root -tree 2>/dev/null | grep -E '"[^"]+"' | grep -v -E 'has no name' | head -30

# 학교 화면과 같은 글꼴 조합의 테스트 화면 (tools/font-test). 윈도우 기준 캡처와 비교합니다.
echo "===== font test"
bash "$XPL" stop
FT="$XPL_HOME/prefix/drive_c/xpfonttest"
mkdir -p "$FT"
cp /src/tools/font-test/*.xadl /src/tools/font-test/*.xfdl /src/tools/font-test/*.xml "$FT/"
cp "$XPL_HOME/prefix/drive_c/Program Files (x86)/TOBESOFT/XPLATFORM/SCH/default.xtheme" "$FT/"
XPL_KEY=fonttest XPL_XADL='C:\xpfonttest\FontTest.xadl' bash "$XPL" launch
sleep 20
shot fonttest

echo "===== XPLATFORM files in prefix"
find "$XPL_HOME/prefix/drive_c/users" -path '*TOBESOFT*' 2>/dev/null | head -60
for f in $(find "$XPL_HOME/prefix/drive_c" -name 'XPLATFORM_*.log' 2>/dev/null); do
    echo "--- $f"; iconv -f CP949 -t UTF-8 "$f" 2>/dev/null | tail -40
done
echo "===== xpl.log (tail)"
tail -40 "$XPL_HOME/xpl.log"
cp "$XPL_HOME/xpl.log" "$OUT/xpl.log" 2>/dev/null
