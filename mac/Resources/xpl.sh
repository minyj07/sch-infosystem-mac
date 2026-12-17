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
#   XPL_FONT_WEIGHT=regular 이면 이전 버전의 보통 굵기로 실행합니다.
#   XPL_FONT_SMOOTHING=off 이면 학교의 원본 XADL과 CSS를 그대로 실행합니다.
#   XPL_GRAPHICS=buffered (Mac 이중 버퍼) 또는 classic (기존 Wine 환경).

set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_HOME="${XPL_HOME:-$HOME/Library/Application Support/SCHInfo}"
# 기존 버전으로 돌아갈 수 있도록 Wine뿐 아니라 레지스트리·캐시·엔진도 분리합니다.
# 직접 지정한 시험용 Wine이나 prefix의 기존 경로를 유지합니다.
GRAPHICS="${XPL_GRAPHICS:-}"
if [ -z "$GRAPHICS" ]; then
    if [ -n "${XPL_WINE:-}${XPL_PREFIX:-}${XPL_WINE_URL:-}" ]; then GRAPHICS=classic; else GRAPHICS=buffered; fi
fi
BUFFERED_HOME="$ROOT_HOME/graphics-11.23"
case "$GRAPHICS" in
    buffered)
        XPL_HOME="$BUFFERED_HOME"
        OTHER_PREFIX="$ROOT_HOME/prefix"
        WINE_BUNDLE="Wine Devel.app"
        WINE_URL="${XPL_WINE_URL:-https://github.com/Gcenx/macOS_Wine_builds/releases/download/11.23/wine-devel-11.23-macos-x64.tar.xz}"
        WINE_SHA256="${XPL_WINE_SHA256:-65b8b5c9a3efce2c9048e3f1210d2e16800266fd641b4ed608a74332fad23a40}"
        WINE_SIZE=225802776
        ;;
    classic)
        XPL_HOME="$ROOT_HOME"
        OTHER_PREFIX="$BUFFERED_HOME/prefix"
        WINE_BUNDLE="Wine Stable.app"
        WINE_URL="${XPL_WINE_URL:-https://github.com/Gcenx/macOS_Wine_builds/releases/download/11.0_1/wine-stable-11.0_1-macos-x64.tar.xz}"
        WINE_SHA256="${XPL_WINE_SHA256:-b50dc50ec7f41d58b115a6b685d4d1315ba3c797bd3aa0f49213f2703cb82388}"
        WINE_SIZE=185303032
        ;;
    *) echo "ERROR 올바른 화면 표시 방식을 선택해 주세요."; exit 2 ;;
esac
PREFIX="${XPL_PREFIX:-$XPL_HOME/prefix}"
[ -z "${XPL_PREFIX:-}" ] || OTHER_PREFIX=""
LOG="$XPL_HOME/xpl.log"
DL_DIR="$XPL_HOME/downloads"
WINE_RELATIVE="$WINE_BUNDLE/Contents/Resources/wine/bin"

ENGINE_URL="${XPL_ENGINE_URL:-https://st.sch.ac.kr/web/install/Download/XPLATFORM9.2_SetupEngine_SCH.exe}"
SPLASH_URL="https://st.sch.ac.kr/web/install/img/loading_img.gif"
LAUNCHER_URL="https://st.sch.ac.kr/web/index.jsp"
SCHOOL_XADL="https://st.sch.ac.kr/web/SCH.xadl"
XADL="${XPL_XADL:-$SCHOOL_XADL}"
KEY="${XPL_KEY:-xui}"

# 학교 런처(TPLSvc)가 쓰는 것과 같은 위치/이름
ENGINE_WIN='C:\Program Files (x86)\TOBESOFT\XPLATFORM\SCH'
ENGINE_RELATIVE="drive_c/Program Files (x86)/TOBESOFT/XPLATFORM/SCH"
ENGINE_DIR="$PREFIX/$ENGINE_RELATIVE"
ENGINE_FILES="XPlatform.exe XPlatformLib92.dll XBasicLib92.dll XClassLib92.dll XHttpLib92.dll XMemPoolLib92.dll default.xtheme"

if [ -L "$BUFFERED_HOME" ]; then
    echo "ERROR 새 Wine 환경의 저장 위치를 확인해 주세요."
    exit 1
fi
mkdir -p "$XPL_HOME" "$DL_DIR" || exit 1

log() { printf '%s %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*" >>"$LOG"; }
progress() { printf 'PROGRESS %s %s\n' "$1" "$2"; log "[$1%] $2"; }
die() { printf 'ERROR %s\n' "$*"; log "ERROR $*"; exit 1; }

# ---------------------------------------------------------------- Wine 찾기

find_wine() {
    WINE=""
    if [ -n "${XPL_WINE:-}" ]; then
        WINE="$XPL_WINE"
    elif [ -x "$XPL_HOME/wine/$WINE_RELATIVE/wine" ] && [ -x "$XPL_HOME/wine/$WINE_RELATIVE/wineserver" ]; then
        WINE="$XPL_HOME/wine/$WINE_RELATIVE/wine"
    elif [ "$GRAPHICS" = classic ] && [ -x "/Applications/$WINE_RELATIVE/wine" ]; then
        WINE="/Applications/$WINE_RELATIVE/wine"
    fi
    [ -x "$WINE" ] || return 1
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
    curl -q -fL --proto '=https' --proto-redir '=https' --retry 3 --connect-timeout 20 -sS -o "$dest.part" "$url" >>"$LOG" 2>&1 &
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
    local tarball="$DL_DIR/$(basename "$WINE_URL")" stage
    if [ ! -f "$tarball" ] || [ "$(sha256_of "$tarball")" != "$WINE_SHA256" ]; then
        download "$WINE_URL" "$tarball" "$WINE_SIZE" 2 40 "Wine 내려받는 중" \
            || die "Wine 다운로드에 실패했습니다. 인터넷 연결을 확인해 주세요."
    fi
    [ "$(sha256_of "$tarball")" = "$WINE_SHA256" ] || {
        rm -f "$tarball"
        die "내려받은 Wine 파일이 손상되었습니다. 다시 시도해 주세요."
    }
    progress 41 "Wine 압축 푸는 중..."
    local target="$XPL_HOME/wine/$WINE_BUNDLE"
    [ ! -L "$XPL_HOME/wine" ] && mkdir -p "$XPL_HOME/wine" || die "Wine 설치 경로를 확인해 주세요."
    stage=$(mktemp -d "$XPL_HOME/wine/.extract.XXXXXXXX") || die "Wine 설치 폴더를 만들지 못했습니다."
    if ! tar -xJf "$tarball" -C "$stage" >>"$LOG" 2>&1 ||
       [ ! -x "$stage/$WINE_RELATIVE/wine" ] || [ ! -x "$stage/$WINE_RELATIVE/wineserver" ]; then
        rm -rf "$stage"
        die "Wine 압축 해제에 실패했습니다."
    fi
    if [ -e "$target" ] || [ -L "$target" ]; then
        mv "$target" "$stage/previous" || die "기존 Wine 설치를 확인해 주세요."
    fi
    if ! mv "$stage/$WINE_BUNDLE" "$target"; then
        [ ! -e "$stage/previous" ] || mv "$stage/previous" "$target"
        die "Wine을 설치하지 못했습니다."
    fi
    rm -rf "$stage"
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
    # Wine 11.23은 사용자 폴더에 Default 템플릿도 만듭니다.
    local d name current="${USER:-$(id -un)}" first=""
    for d in "$PREFIX/drive_c/users"/*; do
        [ -d "$d" ] && [ ! -L "$d" ] || continue
        name="${d##*/}"
        case "$(printf '%s' "$name" | LC_ALL=C tr '[:upper:]' '[:lower:]')" in
            public|default|"default user"|"all users") continue ;;
        esac
        if [ "$name" = "$current" ]; then printf '%s\n' "$name"; return; fi
        [ -n "$first" ] || first="$name"
    done
    printf '%s\n' "${first:-$current}"
}

# .reg 파일(UTF-8)을 UTF-16LE 로 바꿔 regedit 으로 가져오기
import_reg() {
    local src="$1" tmp="$XPL_HOME/import.reg" win_path result=1
    { printf '\xff\xfe'; iconv -f UTF-8 -t UTF-16LE "$src"; } >"$tmp" || return 1
    if win_path="$(w winepath -w "$tmp" 2>>"$LOG")" && [ -n "$win_path" ]; then
        w regedit /S "${win_path%$'\r'}" >>"$LOG" 2>&1 && wait_wineserver && result=0
    fi
    rm -f "$tmp"
    return "$result"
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
SETTINGS_VERSION=7

# 한글 글꼴(나눔고딕), 글꼴 대체·연결, macOS 키보드 설정
ensure_settings() {
    local fdir="$PREFIX/drive_c/windows/Fonts" f face file changed=no
    # XPLATFORM 은 8~9pt 본문에 굵게 속성을 주지 않습니다. 기본 서체 자체를
    # Wine 에서 별도 패밀리로 인식되는 ExtraBold 로 바꿔 본문과 표에도 적용합니다.
    if [ "${XPL_FONT_WEIGHT:-}" = regular ]; then
        f="NanumGothic-Regular.ttf"; face="NanumGothic"
    else
        f="NanumGothic-ExtraBold.ttf"; face="NanumGothicExtraBold"
    fi
    mkdir -p "$fdir" || die "Wine 글꼴 폴더를 만들 수 없습니다."
    # 예전 설치본의 Bold 는 같은 패밀리의 Regular 와 충돌합니다.
    if [ -f "$fdir/NanumGothic-Bold.ttf" ]; then
        rm -f "$fdir/NanumGothic-Bold.ttf" || die "이전 글꼴을 갱신할 수 없습니다."
        changed=yes
    fi
    for file in "$f" baekmuk-dotum.ttf; do
        [ -s "$SCRIPT_DIR/fonts/$file" ] || die "앱에 필요한 글꼴이 없습니다. 앱을 다시 설치해 주세요."
        if ! cmp -s "$SCRIPT_DIR/fonts/$file" "$fdir/$file"; then
            cp "$SCRIPT_DIR/fonts/$file" "$fdir/$file" || die "한글 글꼴을 설치할 수 없습니다."
            changed=yes
        fi
    done
    local marker="$PREFIX/.xpl-settings-v$SETTINGS_VERSION-$face"
    [ "$changed" = no ] && [ -f "$marker" ] && return 0
    rm -f "$PREFIX"/.xpl-settings-* || die "이전 글꼴 설정을 갱신할 수 없습니다."
    progress 63 "한글 글꼴 설정 중..."
    local reg="$XPL_HOME/settings.reg" n latin_link hanja_link
    local korean=("Dotum" "DotumChe" "Gulim" "GulimChe" "Batang" "BatangChe" "Gungsuh" "Malgun Gothic"
                  "돋움" "돋움체" "굴림" "굴림체" "바탕" "바탕체" "궁서" "맑은 고딕")
    local fallback=("baekmuk-dotum.ttf,Baekmuk Dotum")
    # macOS 에 이미 있는 글꼴로 체크 표시 등 KS X 1001 밖의 기호도 표시합니다.
    if [ -f "/System/Library/Fonts/Supplemental/Arial Unicode.ttf" ]; then
        fallback+=("Arial Unicode.ttf,Arial Unicode MS")
    fi
    # macOS에 내려받은 나눔고딕 모음이 있으면 Wine이 같은 패밀리의 TTF 대신
    # 시스템 TTC를 등록할 수 있습니다. 두 파일명을 모두 연결해 선택한 굵기를 유지합니다.
    latin_link="$(reg_multi_sz "$f,$face" "NanumGothic.ttc,$face" "${fallback[@]}")"
    hanja_link="$(reg_multi_sz "${fallback[@]}")"
    {
        printf 'Windows Registry Editor Version 5.00\r\n\r\n'
        # 지운 Bold 글꼴이 Wine 글꼴 캐시에 남아 있지 않도록 캐시를 비웁니다. (다음 실행 때 다시 만들어짐)
        printf '[-HKEY_CURRENT_USER\\Software\\Wine\\Fonts\\Cache]\r\n\r\n'
        # ⌘C/⌘V 같은 Command 조합이 윈도우 프로그램 안에서 Ctrl 조합으로 동작하도록
        printf '[HKEY_CURRENT_USER\\Software\\Wine\\Mac Driver]\r\n'
        printf '"LeftCommandIsCtrl"="y"\r\n"RightCommandIsCtrl"="y"\r\n\r\n'
        # macOS 의 Wine 은 기본으로 글꼴을 부드럽게 그리지 않으므로 회색조 안티앨리어싱을 켭니다.
        # (Wine 대화상자 등에 적용됩니다. XPLATFORM 본문은 아래의 스타일에 별도로 지정합니다.
        #  서브픽셀 방식은 Retina 화면에서 색 번짐이 생겨 쓰지 않습니다.)
        printf '[HKEY_CURRENT_USER\\Control Panel\\Desktop]\r\n'
        printf '"FontSmoothing"="2"\r\n"FontSmoothingType"=dword:00000001\r\n'
        printf '"FontSmoothingGamma"=dword:00000578\r\n"FontSmoothingOrientation"=dword:00000001\r\n\r\n'
        printf '[HKEY_LOCAL_MACHINE\\Software\\Microsoft\\Windows NT\\CurrentVersion\\FontSubstitutes]\r\n'
        for n in "${korean[@]}" "MS Shell Dlg" "MS Shell Dlg 2"; do
            printf '"%s"="%s"\r\n' "$n" "$face"
        done
        printf '\r\n[HKEY_CURRENT_USER\\Software\\Wine\\Fonts\\Replacements]\r\n'
        for n in "${korean[@]}"; do
            printf '"%s"="%s"\r\n' "$n" "$face"
        done
        # 윈도우처럼 글꼴에 없는 글자는 다른 글꼴로 이어 그리도록 글꼴 연결(SystemLink)을 겁니다.
        # - 학교 화면에 많은 Arial·Tahoma·Verdana 등 영문 글꼴: 한글은 나눔고딕, 한자·기호는 백묵 돋움
        # - 나눔고딕(돋움·굴림 대신 쓰는 글꼴): 한자·기호는 백묵 돋움
        printf '\r\n[HKEY_LOCAL_MACHINE\\Software\\Microsoft\\Windows NT\\CurrentVersion\\FontLink\\SystemLink]\r\n'
        for n in "Arial" "Tahoma" "Verdana" "Microsoft Sans Serif" "MS Sans Serif" "MS Shell Dlg" "MS Shell Dlg 2" \
                 "Segoe UI" "Times New Roman" "Courier New" "Lucida Sans Unicode" "Trebuchet MS" "Georgia" \
                 "Helvetica" "Lucida Grande" "Liberation Sans" "DejaVu Sans"; do
            printf '"%s"=hex(7):%s\r\n' "$n" "$latin_link"
        done
        for n in "NanumGothic" "나눔고딕" "NanumGothicExtraBold" "나눔고딕 ExtraBold" "${korean[@]}"; do
            printf '"%s"=hex(7):%s\r\n' "$n" "$hanja_link"
        done
    } >"$reg" || die "글꼴 설정 파일을 만들 수 없습니다."
    import_reg "$reg" || die "한글 글꼴 설정을 적용하지 못했습니다. Wine 창을 닫고 다시 실행해 주세요."
    rm -f "$reg"
    touch "$marker" || die "글꼴 설정을 저장할 수 없습니다."
}

# XPLATFORM은 화면 글자를 직접 그려 Wine 글꼴 설정만으로는 계단 현상이 남습니다.
# 확인한 학교 배포본에만 XPLATFORM의 font 속성 antialias를 추가합니다.
# 변경된 배포본, 다운로드/검증 오류, 사용자 지정 화면에서는 기존 실행 경로를 유지합니다.
prepare_smooth_fonts() (
    local work dest="$PREFIX/drive_c/SCHInfoDisplay" file pid failed=no
    local jobs=()
    umask 077
    work="$(mktemp -d "$PREFIX/drive_c/.sch-display.XXXXXXXX")" || return 1
    trap 'rm -rf "$work"' EXIT
    cd "$work" || return 1
    for file in SCH.xadl default_typedef.xml Css/Template.css; do
        (
            # 리다이렉트, 사용자 curl 설정, 로그인 정보 전달을 허용하지 않습니다.
            code="$(curl -q -fsS --proto '=https' --connect-timeout 4 --max-time 8 --max-filesize 262144 \
                -w '%{http_code}' -o "${file##*/}" "https://st.sch.ac.kr/web/$file" 2>/dev/null)" &&
                [ "$code" = 200 ]
        ) &
        jobs+=("$!")
    done
    for pid in "${jobs[@]}"; do wait "$pid" || failed=yes; done
    [ "$failed" = no ] || return 1
    /usr/bin/perl - <<'PERL' || return 1
use strict;
use warnings;
use Digest::SHA qw(sha256_hex);

sub verified {
    my ($file, $sha) = @_;
    open my $in, '<:raw', $file or exit 1;
    my $bytes = do { local $/; <$in> };
    exit 1 unless defined $bytes && sha256_hex($bytes) eq $sha;
    return $bytes;
}
sub save {
    my ($file, $bytes) = @_;
    open my $out, '>:raw', $file or exit 1;
    print {$out} $bytes or exit 1;
    close $out or exit 1;
}
my $adl = verified('SCH.xadl', '505d2f433c5eb5aa8328be380ee71f01f6f197c8c75b5daaea0c19e7b7715694');
my $types = verified('default_typedef.xml', '718442562b0588ebf2e040135fa02c86221d96e373365d1e2c5c5791ab76a027');
my $css = verified('Template.css', 'bfbd7ed1a8d56885e6ed8a928acd4954f84495ec9ad30dcefdfb1eded009cfde');

# 실행 스크립트는 원문 그대로 둡니다. 라이선스, 구성 요소 업데이트, 화면,
# 서비스 등은 학교 HTTPS 주소로 계속 읽고 CSS와 타입 정의만 옆에서 읽습니다.
my $web = 'https://st.sch.ac.kr/web/';
my ($header, $script) = split /(?=<Script )/, $adl, 2;
exit 1 unless defined $script;
$header =~ s{<GlobalVariables url="globalvars\.xml"/>}{<GlobalVariables url="${web}globalvars.xml"/>} or exit 1;
$header =~ s{themeid="SCH\.xtheme"}{themeid="${web}SCH.xtheme"} or exit 1;
$header =~ s{licenseurl="XPLATFORM_Client_License\.xml"}{licenseurl="${web}XPLATFORM_Client_License.xml"} or exit 1;
$header =~ s{<Style url="Css::Template\.css"/>}{<Style url="Template.css"/>} or exit 1;
$types =~ s{ url="\./}{ url="$web}g or exit 1;
exit 1 if $types =~ / url="(?!https:\/\/st\.sch\.ac\.kr\/(?:web|sugang)\/)/;

# 본문, 표의 셀·선택 행, 달력 등 모든 *font 속성의 서체/크기/기존 효과는 유지합니다.
$css =~ s{(\b[a-z]*font2?[ \t]*:[ \t]*[A-Za-z]+,[ \t]*\d+)(,[ \t]*(?:bold(?: underline)?|underline))?(?=[ \t]*;)}
         {$1 . ($2 ? "$2 antialias" : ",antialias")}egi or exit 1;
save('Template.css', $css);
save('default_typedef.xml', $types);
save('SCH.xadl', $header . $script);
PERL
    [ ! -L "$dest" ] && mkdir -p "$dest" && chmod 700 "$dest" || return 1
    for file in Template.css default_typedef.xml SCH.xadl; do
        [ ! -L "$dest/$file" ] && [ ! -d "$dest/$file" ] && mv -f "$file" "$dest/$file" || return 1
    done
)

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
    reserve_environment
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

# 학교 실행기의 접속 주소 한 개만 가져옵니다. 이 값이 비어 있으면 SCH.xadl 이
# ExtCommon.getIPAddress()를 호출하는데 Wine 은 VPN 등 여러 주소를 쉼표로 잇습니다.
# 로그인·메뉴·접근 이력에서 같은 값이 쓰이도록 하고, 응답의 SSO 값은 사용하지 않습니다.
school_address() (
    set -o pipefail
    # index.jsp 는 Windows 브라우저일 때만 XPLATFORM 용 전역값을 돌려줍니다.
    curl -q -fsS --proto '=https' --connect-timeout 5 --max-time 12 --max-filesize 65536 \
        -A 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36' \
        -w '\nXPL_LOCAL=%{local_ip}\n' "$LAUNCHER_URL" 2>>"$LOG" |
    /usr/bin/perl -0777 -e '
        sub valid_ip {
            my ($ip) = @_;
            return 0 unless defined $ip && $ip =~ /\A[0-9]{1,3}(?:\.[0-9]{1,3}){3}\z/;
            my @parts = split /\./, $ip;
            return 0 if grep { $_ > 255 || /^0./ } @parts;
            return $parts[0] > 0 && $parts[0] != 127 && $parts[0] < 224 &&
                   !($parts[0] == 169 && $parts[1] == 254);
        }
        $_ = <STDIN> // exit 1;
        my ($local) = /\nXPL_LOCAL=([^\n]*)\n?\z/;
        my @globals = /\bstrGlobalvalue\s*=\s*["\x27]([^"\x27\r\n]*)["\x27]/g;
        if (@globals == 1) {
            my @fields = split /,/, $globals[0], -1;
            my @ips = map { /^gv_UserIp=(.*)$/ } @fields;
            if (@ips == 1 && valid_ip($ips[0]) && !grep { !/^\w+=/ } @fields) {
                print "school $ips[0]"; exit;
            }
        }
        # 페이지 형식이 바뀌면 해당 HTTPS 연결에 실제로 쓰인 인터페이스만 사용합니다.
        if (valid_ip($local)) { print "route $local"; exit; }
        exit 1;
    '
)

# 설정부터 엔진이 종료될 때까지 같은 Wine 환경에서 2개를 띄우지 않습니다.
# bash 3.2 에서도 동작하도록 이미 사용하는 Perl 로 열린 파일에 잠금을 겁니다.
# 마지막 파일 핸들이 닫히면 잠금이 풀리므로 비정상 종료 때도 수동 정리가 필요 없습니다.
lock_launch() {
    exec 9>>"$PREFIX/.xpl-launch.lock" || return 1
    /usr/bin/perl -MFcntl=:flock -e 'open my $f, ">&=9" or die; flock($f, LOCK_EX | LOCK_NB) or exit 1'
}

# 업데이트 전부터 열려 있던 창도 확인합니다. 다른 Wine 환경의 실행은 무관합니다.
engine_open() {
    [ -f "$ENGINE_DIR/XPlatform.exe" ] && command -v lsof >/dev/null 2>&1 &&
        lsof -nP -t -a -d txt "$ENGINE_DIR/XPlatform.exe" >/dev/null 2>&1
}

engine_running() {
    if [ -f "$PREFIX/.xpl-launch.lock" ] && ! (lock_launch); then return 0; fi
    engine_open
}

other_engine_running() (
    [ -n "$OTHER_PREFIX" ] && [ -d "$OTHER_PREFIX" ] || return 1
    PREFIX="$OTHER_PREFIX"
    ENGINE_DIR="$PREFIX/$ENGINE_RELATIVE"
    engine_running
)

# 표시 방식이 다른 두 실행기가 동시에 시작되어도 하나만 사용합니다.
# 앱 업데이트 전부터 열려 있던 엔진은 기존 prefix의 잠금과 실행 파일로 감지합니다.
reserve_environment() {
    exec 8>>"$ROOT_HOME/.xpl-session.lock" || die "실행 상태를 확인할 수 없습니다."
    /usr/bin/perl -MFcntl=:flock -e 'open my $f, ">&=8" or die; flock($f, LOCK_EX | LOCK_NB) or exit 1' \
        || die "종합정보시스템이 이미 실행 중이거나 설치 중입니다."
    if engine_running || other_engine_running; then
        die "종합정보시스템이 이미 실행 중입니다. Dock에서 Wine 창을 확인해 주세요."
    fi
}

xml_attr() { printf '%s' "$1" | sed -e 's/&/\&amp;/g' -e 's/"/\&quot;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g'; }

cmd_launch() {
    local gv="${1:-}" address ip=""
    find_wine || die "Wine 이 설치되어 있지 않습니다. 먼저 설치를 진행해 주세요."
    engine_ok || die "XPLATFORM 엔진이 설치되어 있지 않습니다. 먼저 설치를 진행해 주세요."
    reserve_environment
    if ! lock_launch || engine_open; then
        die "종합정보시스템이 이미 실행 중입니다. Dock에서 Wine 창을 확인해 주세요."
    fi
    if [ -z "$gv" ]; then
        if [ "$XADL" = "$SCHOOL_XADL" ]; then
            address="$(school_address)" || die "학교 서버에서 접속 주소를 확인하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 실행해 주세요."
            ip="${address#* }"
            log "접속 주소 확인 (${address%% *})"
        fi
        gv="gv_UserDiv=,gv_SsoId=,gv_formUrl=,gv_UserIp=$ip,gv_SsoEcd="
    fi
    # 앱이 업데이트되며 글꼴 설정이 바뀌었으면 여기서 다시 적용합니다. (이미 최신이면 바로 넘어감)
    ensure_settings

    local wuser ll_unix ll_win comp_win tmpname splash
    wuser="$(wine_user)"
    ll_unix="$PREFIX/drive_c/users/$wuser/AppData/LocalLow/TOBESOFT/XPLATFORM"
    ll_win="C:\\users\\$wuser\\AppData\\LocalLow\\TOBESOFT\\XPLATFORM"
    comp_win="$ll_win\\SCH\\Component\\"
    mkdir -p "$ll_unix/9.2/Cache" "$ll_unix/SCH/Component" || die "실행 설정 폴더를 만들 수 없습니다."

    splash=""
    if [ "$XADL" = "$SCHOOL_XADL" ] && [ ! -s "$ll_unix/SCH/Component/loading_img.gif" ]; then
        curl -fsSL --connect-timeout 5 --max-time 10 -o "$ll_unix/SCH/Component/loading_img.gif" "$SPLASH_URL" >>"$LOG" 2>&1 \
            || rm -f "$ll_unix/SCH/Component/loading_img.gif"
    fi
    [ -s "$ll_unix/SCH/Component/loading_img.gif" ] && splash="${comp_win}loading_img.gif"

    if [ "$XADL" = "$SCHOOL_XADL" ] && [ "${XPL_FONT_SMOOTHING:-on}" = on ]; then
        if prepare_smooth_fonts; then
            XADL='C:\SCHInfoDisplay\SCH.xadl'
            log "학교 공통 글꼴 부드럽게 표시"
        else
            log "화면 파일 검증 실패 또는 학교 업데이트로 원본 화면 사용"
        fi
    fi

    # TPLSvc 와 같은 방식: 전역값을 Cache\xplXXXX.tmp 에 NUL 로 끝나게 쓰고, xplatform.xml 에 파일명을 적습니다.
    rm -f "$ll_unix/9.2/Cache"/xpl*.tmp
    tmpname="$(printf 'xpl%04X.tmp' $(( (RANDOM << 1) % 65536 )))"
    (umask 077; printf '%s\0' "$gv" >"$ll_unix/9.2/Cache/$tmpname") || die "접속 정보를 저장할 수 없습니다."

    cat >"$ll_unix/9.2/xplatform.xml" <<EOF || die "실행 설정을 저장할 수 없습니다."
<?xml version="1.0" encoding="utf-8"?>
<xplatform>
  <settings/>
  <key id="$(xml_attr "$KEY")" xadl="$(xml_attr "$XADL")" componentpath="$(xml_attr "$comp_win")" globalvalue="$tmpname" splashimage="$(xml_attr "$splash")" loadingimage="$(xml_attr "$splash")" commthreadcount="3" commthreadwaittime="1" version="9.2" onlyone="false" showiniterror="false" usewininet="true" splashmessage=""/>
</xplatform>
EOF

    # 로그에는 주소·인증값·개인정보가 들어갈 수 있는 URL을 남기지 않습니다.
    local sso=yes
    case "$gv" in *gv_SsoId=,*|*gv_SsoId=) sso=no ;; esac
    log "launch sso=$sso"
    cd "$ENGINE_DIR" || die "엔진 폴더를 열 수 없습니다."
    (
        trap '' HUP
        w "$ENGINE_WIN\\XPlatform.exe" -K "'$KEY'" -X "'$XADL'" 8>&- 9>&-
        log "engine exit=$?"
    ) >>"$LOG" 2>&1 </dev/null &
    echo "LAUNCHED $!"
}

cmd_status() {
    if find_wine; then echo "wine=ok"; echo "wine_path=$WINE"; else echo "wine=missing"; fi
    if [ -f "$PREFIX/system.reg" ]; then echo "prefix=ok"; else echo "prefix=missing"; fi
    if engine_ok; then echo "engine=ok"; else echo "engine=missing"; fi
    echo "rosetta=$(rosetta_state)"
    if other_engine_running; then
        echo "running=yes"
        echo "other_running=yes"
    else
        if engine_running; then echo "running=yes"; else echo "running=no"; fi
        echo "other_running=no"
    fi
    echo "graphics=$GRAPHICS"
    echo "log=$LOG"
}

cmd_stop() {
    find_wine || exit 0
    wine_env "$WINESERVER" -k >>"$LOG" 2>&1
    echo "STOPPED"
}

cmd_reset() {
    reserve_environment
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
