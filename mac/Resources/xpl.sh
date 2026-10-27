#!/bin/bash
# 순천향대학교 종합정보시스템(XPLATFORM 9.2) macOS 실행기 - Wine 환경 관리 스크립트
#
# 윈도우에서 포털 → TPLSvc(런처 서비스) → XPlatform.exe 로 이어지는 과정을
# macOS에서 Wine으로 그대로 재현합니다.
#
# 사용법:
#   xpl.sh status             설치/실행 상태를 key=value 형식으로 출력
#   xpl.sh setup              Wine, 한글 글꼴, XPLATFORM 엔진 설치
#                             (진행 상황은 "PROGRESS <0-100> <메시지>" 줄로 출력)
#   xpl.sh launch [전역값]    엔진 실행. 전역값 예:
#                             "gv_UserDiv=,gv_SsoId=...,gv_formUrl=,gv_UserIp=...,gv_SsoEcd=..."
#                             생략하면 SSO 없이 실행되어 프로그램 자체 로그인 화면이 뜹니다.
#   xpl.sh stop               실행 중인 엔진(Wine 프로세스) 종료
#   xpl.sh reset              Wine 환경 삭제 (다음 setup 때 다시 만듦)
#   xpl.sh winecfg            Wine 설정 창 열기
#
# macOS 기본 bash(3.2)에서 동작하도록 작성했습니다. 테스트용으로 아래 환경변수를 덮어쓸 수 있습니다.
#   XPL_HOME, XPL_PREFIX, XPL_WINE, XPL_WINE_URL, XPL_WINE_SHA256, XPL_ENGINE_URL, XPL_XADL, XPL_KEY

set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
XPL_HOME="${XPL_HOME:-$HOME/Library/Application Support/SCHInfo}"
PREFIX="${XPL_PREFIX:-$XPL_HOME/prefix}"
LOG="$XPL_HOME/xpl.log"
DL_DIR="$XPL_HOME/downloads"

WINE_URL="${XPL_WINE_URL:-https://github.com/Gcenx/macOS_Wine_builds/releases/download/11.0_1/wine-stable-11.0_1-osx64.tar.xz}"
WINE_SHA256="${XPL_WINE_SHA256:-b50dc50ec7f41d58b115a6b685d4d1315ba3c797bd3aa0f49213f2703cb82388}"
WINE_SIZE=185303032

ENGINE_URL="${XPL_ENGINE_URL:-https://st.sch.ac.kr/web/install/Download/XPLATFORM9.2_SetupEngine_SCH.exe}"
SPLASH_URL="https://st.sch.ac.kr/web/install/img/loading_img.gif"
FONT_URL="https://raw.githubusercontent.com/google/fonts/main/ofl/nanumgothic"
XADL="${XPL_XADL:-https://st.sch.ac.kr/web/SCH.xadl}"
KEY="${XPL_KEY:-xui}"

# 학교 런처(TPLSvc)가 쓰는 것과 같은 위치/이름
ENGINE_WIN='C:\Program Files (x86)\TOBESOFT\XPLATFORM\SCH'
ENGINE_DIR="$PREFIX/drive_c/Program Files (x86)/TOBESOFT/XPLATFORM/SCH"
ENGINE_FILES="XPlatform.exe XPlatformLib92.dll XBasicLib92.dll XClassLib92.dll XHttpLib92.dll XMemPoolLib92.dll default.xtheme"

mkdir -p "$XPL_HOME" "$DL_DIR"

log() { printf '%s %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*" >>"$LOG"; }
progress() { printf 'PROGRESS %s %s\n' "$1" "$2"; log "[$1%] $2"; }
die() { printf 'ERROR %s\n' "$*"; log "ERROR $*"; exit 1; }

# ---------------------------------------------------------------- Wine 찾기

find_wine() {
    WINE=""
    if [ -n "${XPL_WINE:-}" ]; then
        WINE="$XPL_WINE"
    else
        for c in "$XPL_HOME/wine/Wine Stable.app/Contents/Resources/wine/bin/wine" \
                 "/Applications/Wine Stable.app/Contents/Resources/wine/bin/wine"; do
            if [ -x "$c" ]; then WINE="$c"; break; fi
        done
    fi
    [ -n "$WINE" ] || return 1
    WINESERVER="$(dirname "$WINE")/wineserver"
    [ -x "$WINESERVER" ] || WINESERVER="$(command -v wineserver 2>/dev/null || echo wineserver)"
    return 0
}

wine_env() {
    env WINEPREFIX="$PREFIX" WINEDEBUG="${WINEDEBUG:--all}" \
        LANG=ko_KR.UTF-8 LC_ALL=ko_KR.UTF-8 \
        WINEDLLOVERRIDES="winemenubuilder.exe=d" "$@"
}

w() { wine_env "$WINE" "$@"; }

wait_wineserver() { wine_env "$WINESERVER" -w >>"$LOG" 2>&1; }

# Apple Silicon 에서는 x86_64 용 Wine 을 Rosetta 2 로 실행합니다.
rosetta_state() {
    if [ "$(uname -s)" != "Darwin" ] || [ "$(uname -m)" != "arm64" ]; then
        echo "na"
    elif /usr/bin/arch -x86_64 /usr/bin/true >/dev/null 2>&1; then
        echo "ok"
    else
        echo "missing"
    fi
}

sha256_of() {
    if command -v shasum >/dev/null 2>&1; then shasum -a 256 "$1" | awk '{print $1}'
    else sha256sum "$1" | awk '{print $1}'; fi
}

file_size() { wc -c <"$1" | tr -d ' '; }

# download URL 저장경로 예상크기 시작% 끝% 설명
download() {
    local url="$1" dest="$2" size="$3" from="$4" to="$5" label="$6" pid cur pct
    rm -f "$dest.part"
    log "download $url -> $dest"
    curl -fL --retry 3 --connect-timeout 20 -sS -o "$dest.part" "$url" >>"$LOG" 2>&1 &
    pid=$!
    while kill -0 "$pid" 2>/dev/null; do
        if [ "$size" -gt 0 ] && [ -f "$dest.part" ]; then
            cur=$(file_size "$dest.part")
            pct=$(( from + (to - from) * cur / size ))
            [ "$pct" -gt "$to" ] && pct=$to
            progress "$pct" "$label ($(( cur / 1048576 ))/$(( size / 1048576 ))MB)"
        fi
        sleep 1
    done
    if ! wait "$pid"; then
        rm -f "$dest.part"
        return 1
    fi
    mv -f "$dest.part" "$dest"
}

# ---------------------------------------------------------------- 설치 단계

ensure_wine() {
    if find_wine; then
        log "wine: $WINE"
        return 0
    fi
    local tarball="$DL_DIR/$(basename "$WINE_URL")"
    if [ ! -f "$tarball" ] || [ "$(sha256_of "$tarball")" != "$WINE_SHA256" ]; then
        download "$WINE_URL" "$tarball" "$WINE_SIZE" 2 40 "Wine 내려받는 중" \
            || die "Wine 다운로드에 실패했습니다. 인터넷 연결을 확인해 주세요."
    fi
    [ "$(sha256_of "$tarball")" = "$WINE_SHA256" ] || {
        rm -f "$tarball"
        die "내려받은 Wine 파일이 손상되었습니다. 다시 시도해 주세요."
    }
    progress 41 "Wine 압축 푸는 중..."
    rm -rf "$XPL_HOME/wine"
    mkdir -p "$XPL_HOME/wine"
    tar -xJf "$tarball" -C "$XPL_HOME/wine" >>"$LOG" 2>&1 || die "Wine 압축 해제에 실패했습니다."
    # curl 로 받은 파일엔 격리(quarantine) 속성이 없지만, 혹시 모를 경우를 대비해 제거
    command -v xattr >/dev/null 2>&1 && xattr -dr com.apple.quarantine "$XPL_HOME/wine" 2>/dev/null
    rm -f "$tarball"
    find_wine || die "Wine 실행 파일을 찾지 못했습니다."
}

ensure_prefix() {
    if [ -f "$PREFIX/system.reg" ] && [ -d "$PREFIX/drive_c/windows" ]; then
        return 0
    fi
    progress 45 "Wine 환경 만드는 중... (처음 한 번만, 1~2분 걸릴 수 있습니다)"
    mkdir -p "$PREFIX"
    w wineboot --init >>"$LOG" 2>&1 || die "Wine 환경을 만들지 못했습니다. 로그: $LOG"
    wait_wineserver
    [ -f "$PREFIX/system.reg" ] || die "Wine 환경을 만들지 못했습니다. 로그: $LOG"
}

# 윈도우용 사용자 폴더 (drive_c/users/<이름>)
wine_user() {
    local d
    for d in "$PREFIX/drive_c/users"/*; do
        [ -d "$d" ] || continue
        case "$(basename "$d")" in Public|public) continue ;; esac
        basename "$d"
        return 0
    done
    echo "${USER:-$(id -un)}"
}

# .reg 파일(UTF-8)을 UTF-16LE 로 바꿔 regedit 으로 가져오기
import_reg() {
    local src="$1" tmp="$XPL_HOME/import.reg"
    { printf '\xff\xfe'; iconv -f UTF-8 -t UTF-16LE "$src"; } >"$tmp" || return 1
    w regedit /S "$(wine_env "$WINE" winepath -w "$tmp" 2>/dev/null | tr -d '\r')" >>"$LOG" 2>&1
    wait_wineserver
    rm -f "$tmp"
}

# 문자열 여러 개를 .reg 의 REG_MULTI_SZ 값(hex(7) 바이트 목록)으로
reg_multi_sz() {
    local s out=""
    for s in "$@"; do
        out="$out$(printf '%s' "$s" | iconv -f UTF-8 -t UTF-16LE | od -An -tx1 -v | tr -s ' \n' '  ' \
            | sed -e 's/^ *//' -e 's/ *$//' -e 's/ /,/g'),00,00,"
    done
    printf '%s00,00' "$out"
}

# 설정 내용을 바꾸면 올려서, 이미 설치한 Mac 에도 다음 실행 때 다시 적용되게 합니다.
SETTINGS_VERSION=5

# 한글 글꼴(나눔고딕), 글꼴 대체·연결, macOS 키보드 설정
ensure_settings() {
    local fdir="$PREFIX/drive_c/windows/Fonts" f="NanumGothic-Regular.ttf" face="NanumGothic"
    mkdir -p "$fdir"
    # 종합정보시스템은 글자를 안티앨리어싱 없이 그리는데, 이때 Wine 은 나눔고딕 Bold 파일이 있으면
    # 돋움·굴림의 굵은 글씨를 굵게 그리지 못합니다. Regular 만 두면 Wine 이 굵게를 합성해 줍니다.
    rm -f "$fdir/NanumGothic-Bold.ttf"
    if [ ! -s "$fdir/$f" ]; then
        if [ -s "$SCRIPT_DIR/fonts/$f" ]; then
            cp "$SCRIPT_DIR/fonts/$f" "$fdir/$f"
        else
            download "$FONT_URL/$f" "$fdir/$f" 2060000 60 62 "한글 글꼴(나눔고딕) 내려받는 중" \
                || log "font download failed: $f"
        fi
    fi
    if [ ! -s "$fdir/$f" ]; then
        # 글꼴을 구하지 못한 경우엔 macOS 기본 한글 글꼴로 대신합니다.
        face="Apple SD Gothic Neo"
    fi
    # 나눔고딕에 없는 한자와 기호(①, ㈜, Ⅰ, ㎡ 등)를 채울 백묵 돋움 (앱에 포함)
    if [ -s "$SCRIPT_DIR/fonts/baekmuk-dotum.ttf" ] && [ ! -s "$fdir/baekmuk-dotum.ttf" ]; then
        cp "$SCRIPT_DIR/fonts/baekmuk-dotum.ttf" "$fdir/baekmuk-dotum.ttf"
    fi
    [ -f "$PREFIX/.xpl-settings-v$SETTINGS_VERSION-$face" ] && return 0
    progress 63 "한글 글꼴 설정 중..."
    local reg="$XPL_HOME/settings.reg" n latin_link hanja_link
    if [ -s "$fdir/baekmuk-dotum.ttf" ]; then
        latin_link="$(reg_multi_sz "NanumGothic-Regular.ttf,NanumGothic" "baekmuk-dotum.ttf,Baekmuk Dotum")"
        hanja_link="$(reg_multi_sz "baekmuk-dotum.ttf,Baekmuk Dotum")"
    else
        latin_link="$(reg_multi_sz "NanumGothic-Regular.ttf,NanumGothic")"
        hanja_link=""
    fi
    {
        printf 'Windows Registry Editor Version 5.00\r\n\r\n'
        # 지운 Bold 글꼴이 Wine 글꼴 캐시에 남아 있지 않도록 캐시를 비웁니다. (다음 실행 때 다시 만들어짐)
        printf '[-HKEY_CURRENT_USER\\Software\\Wine\\Fonts\\Cache]\r\n\r\n'
        # ⌘C/⌘V 같은 Command 조합이 윈도우 프로그램 안에서 Ctrl 조합으로 동작하도록
        printf '[HKEY_CURRENT_USER\\Software\\Wine\\Mac Driver]\r\n'
        printf '"LeftCommandIsCtrl"="y"\r\n"RightCommandIsCtrl"="y"\r\n\r\n'
        # macOS 의 Wine 은 기본으로 글꼴을 부드럽게 그리지 않으므로 회색조 안티앨리어싱을 켭니다.
        # (Wine 대화상자 등에 적용됩니다. 종합정보시스템 본문은 프로그램이 직접 안티앨리어싱 없이 그립니다.
        #  서브픽셀 방식은 Retina 화면에서 색 번짐이 생겨 쓰지 않습니다.)
        printf '[HKEY_CURRENT_USER\\Control Panel\\Desktop]\r\n'
        printf '"FontSmoothing"="2"\r\n"FontSmoothingType"=dword:00000001\r\n'
        printf '"FontSmoothingGamma"=dword:00000578\r\n"FontSmoothingOrientation"=dword:00000001\r\n\r\n'
        printf '[HKEY_LOCAL_MACHINE\\Software\\Microsoft\\Windows NT\\CurrentVersion\\FontSubstitutes]\r\n'
        for n in "Dotum" "DotumChe" "Gulim" "GulimChe" "Batang" "BatangChe" "Gungsuh" "Malgun Gothic" \
                 "돋움" "돋움체" "굴림" "굴림체" "바탕" "바탕체" "궁서" "맑은 고딕" "MS Shell Dlg" "MS Shell Dlg 2"; do
            printf '"%s"="%s"\r\n' "$n" "$face"
        done
        printf '\r\n[HKEY_CURRENT_USER\\Software\\Wine\\Fonts\\Replacements]\r\n'
        for n in "Dotum" "DotumChe" "Gulim" "GulimChe" "Batang" "BatangChe" "Gungsuh" "Malgun Gothic" \
                 "돋움" "돋움체" "굴림" "굴림체" "바탕" "바탕체" "궁서" "맑은 고딕"; do
            printf '"%s"="%s"\r\n' "$n" "$face"
        done
        # 윈도우처럼 글꼴에 없는 글자는 다른 글꼴로 이어 그리도록 글꼴 연결(SystemLink)을 겁니다.
        # - 학교 화면에 많은 Arial·Tahoma·Verdana 등 영문 글꼴: 한글은 나눔고딕, 한자·기호는 백묵 돋움
        # - 나눔고딕(돋움·굴림 대신 쓰는 글꼴): 한자·기호는 백묵 돋움
        if [ "$face" = "NanumGothic" ]; then
            printf '\r\n[HKEY_LOCAL_MACHINE\\Software\\Microsoft\\Windows NT\\CurrentVersion\\FontLink\\SystemLink]\r\n'
            for n in "Arial" "Tahoma" "Verdana" "Microsoft Sans Serif" "MS Shell Dlg" "MS Shell Dlg 2" "Segoe UI" \
                     "Times New Roman" "Courier New" "Lucida Sans Unicode" "Trebuchet MS" "Georgia" "Helvetica" \
                     "Lucida Grande" "Liberation Sans" "DejaVu Sans"; do
                printf '"%s"=hex(7):%s\r\n' "$n" "$latin_link"
            done
            if [ -n "$hanja_link" ]; then
                for n in "NanumGothic" "Dotum" "DotumChe" "Gulim" "GulimChe" "Batang" "BatangChe" "Gungsuh" \
                         "Malgun Gothic" "돋움" "돋움체" "굴림" "굴림체" "바탕" "바탕체" "궁서" "맑은 고딕"; do
                    printf '"%s"=hex(7):%s\r\n' "$n" "$hanja_link"
                done
            fi
        fi
    } >"$reg"
    import_reg "$reg" || log "registry import failed"
    rm -f "$reg" "$PREFIX"/.xpl-settings-*
    touch "$PREFIX/.xpl-settings-v$SETTINGS_VERSION-$face"
}

engine_ok() {
    local f
    for f in $ENGINE_FILES; do
        [ -s "$ENGINE_DIR/$f" ] || return 1
    done
    return 0
}

# 학교 공식 엔진 설치파일(XPLATFORM9.2_SetupEngine_SCH.exe)은 엔진 파일을 PE 리소스("XFILES")로
# 담고 있습니다. 설치 프로그램을 띄우지 않고 그 리소스를 그대로 꺼내 설치 위치에 복사합니다.
extract_engine() {
    /usr/bin/env perl - "$1" "$2" <<'PERL'
use strict;
use warnings;
my ($exe, $out) = @ARGV;
open(my $fh, '<:raw', $exe) or die "open $exe: $!\n";
my $d = do { local $/; <$fh> };
close $fh;
my $pe = unpack('V', substr($d, 0x3C, 4));
die "not a PE file\n" unless substr($d, $pe, 4) eq "PE\0\0";
my $nsec  = unpack('v', substr($d, $pe + 6, 2));
my $optsz = unpack('v', substr($d, $pe + 20, 2));
my $opt   = $pe + 24;
my $ddir  = $opt + (unpack('v', substr($d, $opt, 2)) == 0x10b ? 96 : 112);
my $rsrc  = unpack('V', substr($d, $ddir + 16, 4));
my @secs;
for my $i (0 .. $nsec - 1) {
    my ($vs, $va, $rs, $rp) = unpack('V4', substr($d, $opt + $optsz + $i * 40 + 8, 16));
    push @secs, [$va, ($vs > $rs ? $vs : $rs), $rp];
}
sub off {
    my $r = shift;
    for my $s (@secs) { return $r - $s->[0] + $s->[2] if $r >= $s->[0] && $r < $s->[0] + $s->[1] }
    die sprintf("bad rva %x\n", $r);
}
my $base = off($rsrc);
sub entries {
    my $o = shift;
    my ($nn, $ni) = unpack('v2', substr($d, $base + $o + 12, 4));
    return map { [unpack('V2', substr($d, $base + $o + 16 + $_ * 8, 8))] } 0 .. $nn + $ni - 1;
}
sub rname {
    my $n = shift;
    return '' unless $n & 0x80000000;
    my $o = $base + ($n & 0x7fffffff);
    my $s = substr($d, $o + 2, unpack('v', substr($d, $o, 2)) * 2);
    $s =~ s/(.)\0/$1/gs;
    return $s;
}
sub orig_name {
    my $data = shift;
    my $key = join('', map { "$_\0" } split //, 'OriginalFilename');
    my $i = index($data, $key);
    return '' if $i < 0;
    my $j = $i + length($key);
    $j += 2 while substr($data, $j, 2) eq "\0\0";
    my $s = '';
    while ($j + 1 < length($data)) {
        my $c = substr($data, $j, 2);
        last if $c eq "\0\0";
        $s .= substr($c, 0, 1);
        $j += 2;
    }
    return $s;
}
my %map = (
    'XPlatform.exe' => qr/^XPlatform\.exe/i,  'XPlatformLib92.dll' => qr/^XPlatformLib/i,
    'XBasicLib92.dll' => qr/^XBasicLib/i,     'XClassLib92.dll' => qr/^XClassLib/i,
    'XHttpLib92.dll' => qr/^XHttpLib/i,       'XMemPoolLib92.dll' => qr/^XMemPoolLib/i,
    'XPlatformAX92.dll' => qr/^XPlatformAX/i, 'vcredist_x86.exe' => qr/^WEXTRACT/i,
);
my $count = 0;
for my $t (entries(0)) {
    next unless ($t->[0] & 0x80000000) && rname($t->[0]) eq 'XFILES';
    for my $id (entries($t->[1] & 0x7fffffff)) {
        for my $lang (entries($id->[1] & 0x7fffffff)) {
            my ($rva, $size) = unpack('V2', substr($d, $base + $lang->[1], 8));
            my $data = substr($d, off($rva), $size);
            my $name = '';
            if (substr($data, 0, 2) eq 'MZ') {
                my $o = orig_name($data);
                for my $k (keys %map) { $name = $k if $o =~ $map{$k} }
            } elsif (index(substr($data, 0, 64), 'TOBESOFT-XTHEME') >= 0) {
                $name = 'default.xtheme';
            } elsif (substr($data, 0, 13) eq "\xEF\xBB\xBFOpenSource") {
                $name = 'OpenSource License.txt';
            }
            next unless $name;
            open(my $o, '>:raw', "$out/$name") or die "write $name: $!\n";
            print $o $data;
            close $o;
            print "extracted $name ($size bytes)\n";
            $count++;
        }
    }
}
die "no engine files found\n" unless $count;
PERL
}

ensure_engine() {
    engine_ok && return 0
    local setup="$DL_DIR/XPLATFORM9.2_SetupEngine_SCH.exe"
    if [ ! -s "$setup" ]; then
        download "$ENGINE_URL" "$setup" 14573232 65 80 "XPLATFORM 엔진 내려받는 중 (학교 서버)" \
            || die "학교 서버에서 엔진 설치파일을 받지 못했습니다. ($ENGINE_URL)"
    fi
    progress 82 "XPLATFORM 엔진 설치 중..."
    mkdir -p "$ENGINE_DIR"
    extract_engine "$setup" "$ENGINE_DIR" >>"$LOG" 2>&1 || die "엔진 파일을 꺼내지 못했습니다. 로그: $LOG"
    engine_ok || die "엔진 설치가 완전하지 않습니다. 로그: $LOG"
}

# 엔진이 쓰는 VC++ 2005 런타임: Wine 내장 구현으로 부족할 때를 대비해 설치파일 안의 vcredist 를 조용히 설치
ensure_vcrun() {
    [ -f "$PREFIX/.xpl-vcrun2005" ] && return 0
    if [ -s "$ENGINE_DIR/vcredist_x86.exe" ]; then
        progress 88 "Visual C++ 2005 런타임 설치 중..."
        (cd "$ENGINE_DIR" && w vcredist_x86.exe /q >>"$LOG" 2>&1)
        wait_wineserver
        rm -f "$ENGINE_DIR/vcredist_x86.exe"
    fi
    touch "$PREFIX/.xpl-vcrun2005"
}

cmd_setup() {
    progress 1 "설치를 시작합니다"
    if [ "$(rosetta_state)" = "missing" ]; then
        die "Apple Silicon Mac 에서는 Rosetta 2 가 필요합니다. 터미널에서 'softwareupdate --install-rosetta --agree-to-license' 를 실행해 주세요."
    fi
    ensure_wine
    ensure_prefix
    ensure_settings
    ensure_engine
    ensure_vcrun
    progress 100 "설치 완료"
    log "setup done"
}

# ---------------------------------------------------------------- 실행

xml_attr() { printf '%s' "$1" | sed -e 's/&/\&amp;/g' -e 's/"/\&quot;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g'; }

cmd_launch() {
    local gv="${1:-gv_UserDiv=,gv_SsoId=,gv_formUrl=,gv_UserIp=,gv_SsoEcd=}"
    find_wine || die "Wine 이 설치되어 있지 않습니다. 먼저 설치를 진행해 주세요."
    engine_ok || die "XPLATFORM 엔진이 설치되어 있지 않습니다. 먼저 설치를 진행해 주세요."
    # 앱이 업데이트되며 글꼴 설정이 바뀌었으면 여기서 다시 적용합니다. (이미 최신이면 바로 넘어감)
    ensure_settings

    local wuser ll_unix ll_win comp_win tmpname splash
    wuser="$(wine_user)"
    ll_unix="$PREFIX/drive_c/users/$wuser/AppData/LocalLow/TOBESOFT/XPLATFORM"
    ll_win="C:\\users\\$wuser\\AppData\\LocalLow\\TOBESOFT\\XPLATFORM"
    comp_win="$ll_win\\SCH\\Component\\"
    mkdir -p "$ll_unix/9.2/Cache" "$ll_unix/SCH/Component"

    splash=""
    if [ ! -s "$ll_unix/SCH/Component/loading_img.gif" ]; then
        curl -fsSL --connect-timeout 10 -o "$ll_unix/SCH/Component/loading_img.gif" "$SPLASH_URL" >>"$LOG" 2>&1 \
            || rm -f "$ll_unix/SCH/Component/loading_img.gif"
    fi
    [ -s "$ll_unix/SCH/Component/loading_img.gif" ] && splash="${comp_win}loading_img.gif"

    # TPLSvc 와 같은 방식: 전역값을 Cache\xplXXXX.tmp 에 NUL 로 끝나게 쓰고, xplatform.xml 에 파일명을 적습니다.
    rm -f "$ll_unix/9.2/Cache"/xpl*.tmp
    tmpname="$(printf 'xpl%04X.tmp' $(( (RANDOM << 1) % 65536 )))"
    printf '%s\0' "$gv" >"$ll_unix/9.2/Cache/$tmpname"

    cat >"$ll_unix/9.2/xplatform.xml" <<EOF
<?xml version="1.0" encoding="utf-8"?>
<xplatform>
  <settings/>
  <key id="$(xml_attr "$KEY")" xadl="$(xml_attr "$XADL")" componentpath="$(xml_attr "$comp_win")" errfile="xplatform.xml" globalvalue="$tmpname" splashimage="$(xml_attr "$splash")" loadingimage="$(xml_attr "$splash")" commthreadcount="3" commthreadwaittime="1" version="9.2" onlyone="false" showiniterror="false" usewininet="true" splashmessage=""/>
</xplatform>
EOF

    # macOS 의 bash 3.2 는 $( ) 안의 case 패턴 괄호를 잘못 해석하므로 밖에서 계산합니다.
    local sso=yes
    case "$gv" in *gv_SsoId=,*|*gv_SsoId=) sso=no ;; esac
    log "launch key=$KEY xadl=$XADL sso=$sso"
    cd "$ENGINE_DIR" || die "엔진 폴더를 열 수 없습니다."
    nohup env WINEPREFIX="$PREFIX" WINEDEBUG="${WINEDEBUG:--all}" LANG=ko_KR.UTF-8 LC_ALL=ko_KR.UTF-8 \
        WINEDLLOVERRIDES="winemenubuilder.exe=d" \
        "$WINE" "$ENGINE_WIN\\XPlatform.exe" -K "'$KEY'" -X "'$XADL'" >>"$LOG" 2>&1 </dev/null &
    echo "LAUNCHED $!"
}

engine_running() {
    pgrep -f 'XPlatform\.exe' >/dev/null 2>&1
}

cmd_status() {
    if find_wine; then echo "wine=ok"; echo "wine_path=$WINE"; else echo "wine=missing"; fi
    if [ -f "$PREFIX/system.reg" ]; then echo "prefix=ok"; else echo "prefix=missing"; fi
    if engine_ok; then echo "engine=ok"; else echo "engine=missing"; fi
    echo "rosetta=$(rosetta_state)"
    if engine_running; then echo "running=yes"; else echo "running=no"; fi
    echo "log=$LOG"
}

cmd_stop() {
    find_wine || exit 0
    wine_env "$WINESERVER" -k >>"$LOG" 2>&1
    echo "STOPPED"
}

cmd_reset() {
    if find_wine; then wine_env "$WINESERVER" -k >>"$LOG" 2>&1; fi
    # 학교가 엔진을 바꿨을 수 있으니 엔진 설치파일도 다시 받도록 지웁니다. (Wine 은 유지)
    rm -rf "$PREFIX" "$DL_DIR"/XPLATFORM*.exe
    log "prefix reset"
    echo "RESET"
}

case "${1:-status}" in
    status)  cmd_status ;;
    setup)   cmd_setup ;;
    launch)  shift; cmd_launch "${1:-}" ;;
    stop)    cmd_stop ;;
    reset)   cmd_reset ;;
    winecfg) find_wine || die "Wine 이 없습니다."; w winecfg >>"$LOG" 2>&1 & ;;
    *)       echo "usage: $0 {status|setup|launch [globalvalue]|stop|reset|winecfg}" >&2; exit 2 ;;
esac
