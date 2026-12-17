"""각 시나리오에 독립된 가짜 Wine·curl을 제공하고 실제 xpl.sh를 병렬 실행한다."""
import fcntl
import hashlib
import os
import re
import subprocess
import tempfile
import time
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
XPL = ROOT / "mac/Resources/xpl.sh"
OUT = ROOT / "out/work/launcher-tests"
WEB = "https://st.sch.ac.kr/web/"
ORIGINAL = WEB + "SCH.xadl"
DISPLAY = r"C:\SCHInfoDisplay\SCH.xadl"
PUBLIC, LOCAL = "203.0.113.42", "192.168.1.7"
GLOBALS = "gv_UserDiv=,gv_SsoId=,gv_formUrl=,gv_UserIp={},gv_SsoEcd="
SSO = "gv_UserDiv=,gv_SsoId=test-id,gv_formUrl=,gv_UserIp={},gv_SsoEcd=test-token"

CURL = r'''
if [[ "${!#}" != "https://st.sch.ac.kr/web/index.jsp" ]]; then
    url="${!#}"
    echo "$url" >> "$XPL_HOME/static-requests"
    [[ "$1" == -q && "$*" == *"--proto =https"* && "$*" != *--location* && "$*" != *"-L "* ]] || exit 3
    case "$url" in
        https://st.sch.ac.kr/web/SCH.xadl|https://st.sch.ac.kr/web/default_typedef.xml|https://st.sch.ac.kr/web/Css/Template.css) ;;
        *) exit 3 ;;
    esac
    while [[ "$#" -gt 1 && "$1" != -o ]]; do shift; done
    [[ "$1" == -o && -f "$XPL_HOME/${url##*/}" ]] || exit 22
    cp "$XPL_HOME/${url##*/}" "$2" || exit 3
    printf '%s' "${STATIC_CODE:-200}"
    exit "${STATIC_EXIT:-0}"
fi
echo requested >> "$XPL_HOME/requests"
[[ "$*" == *https://st.sch.ac.kr/web/index.jsp* && "$*" == *'XPL_LOCAL=%{local_ip}'* ]] || exit 3
if [ -n "$HOLD" ]; then
    for i in {1..100}; do [ -f "$XPL_HOME/release" ] && break; sleep 0.05; done
fi
printf '<script>\r\n  var strGlobalvalue = "%s";\r\n</script>\r\n\nXPL_LOCAL=%s\n' "$GLOBALS" "$LOCAL"
exit "${CURL_CODE:-0}"
'''

WINE = r'''
case "$1" in
    winepath) printf '%s\r\n' "$3" ;;
    regedit)
        [ "$2" = /S ] || exit 2
        cp "$3" "$XPL_HOME/imported.reg" || exit 3
        exit "${REG_CODE:-0}" ;;
    *XPlatform.exe)
        [[ "$4" == "-X" ]] || exit 4
        printf '%s' "$5" > "$XPL_HOME/xadl-arg"
        echo launched >> "$XPL_HOME/started"
        if [ -n "$SLOW_EXIT" ]; then sleep 0.15; fi
        if [ -n "$HOLD_ENGINE" ]; then
            for i in {1..100}; do [ -f "$XPL_HOME/closed" ] && break; sleep 0.05; done
        fi ;;
    *) exit 4 ;;
esac
'''


def wait_for(path):
    for _ in range(150):
        if path.exists() and path.stat().st_size:
            return
        time.sleep(0.02)
    raise AssertionError("파일 생성 시간 초과: " + path.name)


class Launcher:
    def __init__(self, home):
        self.home = home
        self.script = XPL
        self.prefix = home / "prefix"
        drive = self.prefix / "drive_c"
        engine = drive / "Program Files (x86)/TOBESOFT/XPLATFORM/SCH"
        engine.mkdir(parents=True)
        for filename in ("XPlatform.exe", "XPlatformLib92.dll", "XBasicLib92.dll",
                         "XClassLib92.dll", "XHttpLib92.dll", "XMemPoolLib92.dll", "default.xtheme"):
            (engine / filename).write_bytes(b"fake")
        ll = drive / "users/test/AppData/LocalLow/TOBESOFT/XPLATFORM"
        self.config = ll / "9.2/xplatform.xml"
        (ll / "SCH/Component").mkdir(parents=True)
        self.splash = ll / "SCH/Component/loading_img.gif"
        self.splash.write_bytes(b"fake")
        for tool, body in {"curl": CURL, "wine": WINE, "wineserver": "exit 0", "lsof": "exit 1"}.items():
            path = home / tool
            path.write_text("#!/bin/bash\n" + body)
            path.chmod(0o700)

    def launch(self, *args, **options):
        return self.call("launch", *args, **options)

    def call(self, *args, **options):
        env = dict(HOME=str(self.home), TMPDIR=str(self.home), PATH=f"{self.home}:/usr/bin:/bin:/usr/sbin:/sbin",
                   XPL_HOME=str(self.home), XPL_WINE=str(self.home / "wine"),
                   GLOBALS=SSO.format(PUBLIC), LOCAL=LOCAL, https_proxy="http://127.0.0.1:1")
        env.update(options)
        result = subprocess.run(["/bin/bash", self.script, *args], env=env, timeout=12,
                                stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        log = self.home / "xpl.log"
        output = result.stdout + (log.read_text() if log.is_file() else "")
        for secret in (PUBLIC, LOCAL, "test-id", "test-token"):
            assert secret not in output, "로그 또는 표준 출력에 접속 정보가 남음"
        return result

    def success(self, result, expected=GLOBALS.format(PUBLIC), requests=1):
        assert result.returncode == 0 and "LAUNCHED " in result.stdout, result.stdout
        wait_for(self.home / "started")
        assert (self.home / "started").read_text().splitlines() == ["launched"]
        calls = self.home / "requests"
        count = len(calls.read_text().splitlines()) if calls.exists() else 0
        assert count == requests, f"주소 조회 {count}회 (기대 {requests}회)"
        key = ET.parse(self.config).find("key")
        assert (self.home / "xadl-arg").read_text() == "'" + key.attrib["xadl"] + "'"
        data = self.config.parent / "Cache" / key.attrib["globalvalue"]
        assert data.parent == self.config.parent / "Cache" and data.match("xpl*.tmp")
        assert data.stat().st_mode & 0o077 == 0, "접속 정보 파일 권한이 너무 넓음"
        assert data.read_bytes() == expected.encode() + b"\0", "전역값 또는 NUL 종료 오류"
        return key

    def failure(self, result):
        assert result.returncode != 0 and "ERROR " in result.stdout, result.stdout
        assert not (self.home / "started").exists() and not self.config.exists()


def fonts(app):
    # 이전 버전의 설치본에서도 첫 실행에 새 글꼴을 적용한다.
    (app.prefix / ".xpl-settings-v5-NanumGothic").touch()
    font_dir = app.prefix / "drive_c/windows/Fonts"
    font_dir.mkdir(parents=True)
    (font_dir / "baekmuk-dotum.ttf").write_bytes(b"damaged")
    app.success(app.launch())
    reg = (app.home / "imported.reg").read_text(encoding="utf-16")
    assert '"Dotum"="NanumGothicExtraBold"' in reg and '"굴림"="NanumGothicExtraBold"' in reg
    # 영문 글꼴을 지정한 표에서도 한글에는 선택한 굵기를, 한자에는 백묵을 쓴다.
    link = next(line for line in reg.splitlines() if line.startswith('"Arial"=hex(7):'))
    faces = bytes.fromhex(link.split(":", 1)[1].replace(",", " ")).decode("utf-16le")
    assert faces.split("\0")[:3] == [
        "NanumGothic-ExtraBold.ttf,NanumGothicExtraBold", "NanumGothic.ttc,NanumGothicExtraBold",
        "baekmuk-dotum.ttf,Baekmuk Dotum",
    ]
    assert faces.endswith("\0\0")
    for name in ("NanumGothic-ExtraBold.ttf", "baekmuk-dotum.ttf"):
        assert (font_dir / name).read_bytes() == (XPL.parent / "fonts" / name).read_bytes()


def migrate_settings(app):
    # 기존 앱을 최신 상태로 사용 중이던 경우에도 글꼴 파일을 바꾸지 않고 연결을 갱신한다.
    font_dir = app.prefix / "drive_c/windows/Fonts"
    font_dir.mkdir(parents=True)
    for name in ("NanumGothic-Regular.ttf", "baekmuk-dotum.ttf"):
        (font_dir / name).write_bytes((XPL.parent / "fonts" / name).read_bytes())
    old = app.prefix / ".xpl-settings-v6-NanumGothic"
    old.touch()
    app.success(app.launch(XPL_FONT_WEIGHT="regular"))
    assert not old.exists() and (app.prefix / ".xpl-settings-v7-NanumGothic").exists()
    reg = (app.home / "imported.reg").read_text(encoding="utf-16")
    link = next(line for line in reg.splitlines() if line.startswith('"Tahoma"=hex(7):'))
    names = bytes.fromhex(link.split(":", 1)[1].replace(",", " ")).decode("utf-16le").split("\0")
    assert names[:2] == ["NanumGothic-Regular.ttf,NanumGothic", "NanumGothic.ttc,NanumGothic"]


def retry(app):
    app.failure(app.launch(REG_CODE="1"))
    assert not list(app.prefix.glob(".xpl-settings-*"))
    (app.home / "imported.reg").unlink()
    app.success(app.launch(XPL_FONT_WEIGHT="regular"), requests=2)
    reg = (app.home / "imported.reg").read_text(encoding="utf-16")
    assert '"돋움"="NanumGothic"' in reg and list(app.prefix.glob(".xpl-settings-*"))


def custom(app):
    app.splash.unlink()  # 로컬 테스트 화면은 학교 시작 이미지도 받지 않아야 한다.
    url = 'C:\\한글 & "테스트" <1>.xadl'
    key = app.success(app.launch(XPL_XADL=url), GLOBALS.format(""), requests=0)
    assert key.attrib["xadl"] == url
    assert not (app.home / "static-requests").exists()


def fixture(app, service="./frame/"):
    # 학교 원문을 저장하거나 실행하지 않는다. 테스트용 사본에만 모의 자료의 해시를 고정한다.
    files = {
        "SCH.xadl": (
            '<ADL><TypeDefinition url="default_typedef.xml"/><GlobalVariables url="globalvars.xml"/>'
            '<Application themeid="SCH.xtheme" licenseurl="XPLATFORM_Client_License.xml">'
            '<Style url="Css::Template.css"/></Application>'
            '<Script type="xscript4.0"><![CDATA[// font:Dotum,9;\r\n// 한글]]></Script></ADL>'),
        "default_typedef.xml": (
            f'<TypeDefinition><Service url="{service}"/><Service url="{WEB}cpj/"/>'
            f'<Update><Item url="{WEB}install/Component/"/></Update></TypeDefinition>'),
        "Template.css": (
            'Static { font : Dotum,9; }\r\nGrid { cellfont: Dotum,8,bold underline; '
            'cellfont2:Dotum,9,bold; selectfont:Tahoma, 9, bold ; background:URL("theme://base/bg.png"); }'),
    }
    script = XPL.read_text()
    for name, text in files.items():
        data = text.encode("utf-8-sig")
        (app.home / name).write_bytes(data)
        prefix = f"verified('{name}', '"
        script, count = re.subn(re.escape(prefix) + r"[0-9a-f]{64}", prefix + hashlib.sha256(data).hexdigest(), script)
        assert count == 1
    app.script = app.home / "xpl.sh"
    app.script.write_text(script)
    (app.home / "fonts").symlink_to(XPL.parent / "fonts", target_is_directory=True)


def smoothing(app):
    fixture(app)
    key = app.success(app.launch())
    assert key.attrib["xadl"] == DISPLAY
    assert sorted((app.home / "static-requests").read_text().splitlines()) == sorted(
        [ORIGINAL, WEB + "default_typedef.xml", WEB + "Css/Template.css"])
    display = app.prefix / "drive_c/SCHInfoDisplay"
    assert display.stat().st_mode & 0o077 == 0
    assert all(f.stat().st_mode & 0o077 == 0 for f in display.iterdir())
    assert not list(display.parent.glob(".sch-display.*"))
    adl = ET.parse(display / "SCH.xadl")
    assert adl.find("GlobalVariables").attrib["url"] == WEB + "globalvars.xml"
    assert adl.find("Application").attrib == {
        "licenseurl": WEB + "XPLATFORM_Client_License.xml", "themeid": WEB + "SCH.xtheme"}
    assert adl.find("Application/Style").attrib["url"] == "Template.css"
    assert (display / "SCH.xadl").read_bytes().split(b"<Script")[1] == (
        app.home / "SCH.xadl").read_bytes().split(b"<Script")[1]
    urls = [node.attrib["url"] for node in ET.parse(display / "default_typedef.xml").iter() if "url" in node.attrib]
    assert urls == [WEB + "frame/", WEB + "cpj/", WEB + "install/Component/"]
    css = (display / "Template.css").read_bytes()
    assert b"Dotum,9,antialias;" in css and b"Dotum,8,bold underline antialias;" in css
    assert b"cellfont2:Dotum,9,bold antialias;" in css
    assert b"Tahoma, 9, bold antialias ;" in css
    assert css.replace(b",antialias", b"").replace(b" antialias", b"") == (app.home / "Template.css").read_bytes()


def original(app):
    fixture(app)
    assert app.success(app.launch(XPL_FONT_SMOOTHING="off")).attrib["xadl"] == ORIGINAL
    assert not (app.home / "static-requests").exists()


def fallback(app, changed=None, **env):
    fixture(app, service=env.pop("service", "./frame/"))
    if changed:
        with (app.home / changed).open("ab") as stream:
            stream.write(b"\n")
    display = app.prefix / "drive_c/SCHInfoDisplay"
    display.mkdir()
    (display / "SCH.xadl").write_text("stale")
    assert app.success(app.launch(**env)).attrib["xadl"] == ORIGINAL
    assert (display / "SCH.xadl").read_text() == "stale"
    assert not list(display.parent.glob(".sch-display.*"))


def unsafe_display(app):
    fixture(app)
    outside = app.home / "elsewhere"
    outside.mkdir()
    (app.prefix / "drive_c/SCHInfoDisplay").symlink_to(outside, target_is_directory=True)
    assert app.success(app.launch()).attrib["xadl"] == ORIGINAL
    assert not list(outside.iterdir())


def concurrent(app):
    # 첫 실행이 접속 주소를 받는 동안 다른 실행이 설정과 임시 파일을 덮어쓰면 안 된다.
    with ThreadPoolExecutor(max_workers=1) as worker:
        first = worker.submit(app.launch, HOLD="1")
        try:
            wait_for(app.home / "requests")
            second = app.launch()
            assert "LAUNCHED " not in second.stdout
        finally:
            (app.home / "release").touch()
        app.success(first.result())


def running(app):
    try:
        result = app.launch(HOLD_ENGINE="1")
        app.success(result)
        assert "running=yes" in app.call("status").stdout
        assert app.launch().returncode != 0
        app.success(result)  # 기존 설정과 전역값은 그대로 남아 있어야 한다.
    finally:
        (app.home / "closed").touch()
    for _ in range(25):
        if "running=no" in app.call("status").stdout:
            return
        time.sleep(0.02)
    raise AssertionError("엔진 종료 후에도 실행 차단됨")


def template_profiles(app):
    users = app.prefix / "drive_c/users"
    for name in ("All Users", "Default", "default user", "PUBLIC"):
        (users / name).mkdir()
    (users / "aaa-other-name").mkdir()
    app.success(app.launch(USER="test"))
    assert not any((d / "AppData").exists() for d in users.iterdir() if d.name != "test")


def buffered_app(app):
    target = app.home / "graphics-11.23"
    target.mkdir(exist_ok=True)
    other = Launcher(target)
    engine = target / "wine/Wine Devel.app/Contents/Resources/wine/bin"
    (target / "wine").rename(target / "stub")
    engine.mkdir(parents=True)
    (target / "stub").rename(engine / "wine")
    (target / "wineserver").rename(engine / "wineserver")
    return other


def graphics_paths(app):
    # 주입한 실행 파일이 없으면 새 경로만 사용한다. 안정판으로 몰래 돌아가지 않는다.
    missing = app.call("status", XPL_WINE="")
    assert {"wine=missing", "engine=missing", "graphics=buffered"} <= set(missing.stdout.splitlines())
    classic = app.call("status", XPL_GRAPHICS="classic")
    assert {"wine=ok", "engine=ok", "graphics=classic"} <= set(classic.stdout.splitlines())
    modern = buffered_app(app)
    status = app.call("status", XPL_WINE="")
    assert "wine=ok" in status.stdout and "Wine Devel.app/" in status.stdout
    modern.success(app.launch(XPL_WINE=""))
    assert not app.config.exists() and not (app.home / "imported.reg").exists()
    assert not (app.home / "requests").exists()
    assert app.call("status", XPL_GRAPHICS="invalid").returncode != 0


def independent_profiles(app, start):
    modern = buffered_app(app)
    new_args = dict(XPL_GRAPHICS="buffered", XPL_WINE="")
    old_args = dict(XPL_GRAPHICS="classic")
    active, inactive, args, other_args = ((modern, app, new_args, old_args) if start == "buffered"
                                          else (app, modern, old_args, new_args))
    try:
        active.success(app.launch(HOLD_ENGINE="1", **args))
        assert "other_running=no" in app.call("status", **args).stdout
        check = app.call("status", **other_args)
        assert {"other_running=yes", "running=yes"} <= set(check.stdout.splitlines())
        for command in ("launch", "setup", "reset"):
            inactive.failure(app.call(command, **other_args))
        assert not (inactive.home / "imported.reg").exists()
        assert not (inactive.home / "requests").exists()
    finally:
        (active.home / "closed").touch()
    for _ in range(35):
        if "running=no" in app.call("status", **other_args).stdout.splitlines():
            break
        time.sleep(0.02)
    inactive.success(app.launch(**other_args))
    assert active.config.exists()


def pre_update(app):
    # 이전 1.1.1 실행기는 개별 prefix에만 잠금을 둔다.
    modern = buffered_app(app)
    with (app.prefix / ".xpl-launch.lock").open("ab") as held:
        fcntl.flock(held, fcntl.LOCK_EX)
        assert "other_running=yes" in app.call("status", XPL_WINE="").stdout
        modern.failure(app.launch(XPL_WINE=""))
    modern.success(app.launch(XPL_WINE=""))


def missing_runtime(app):
    modern = buffered_app(app)
    (modern.home / "wine/Wine Devel.app/Contents/Resources/wine/bin/wineserver").unlink()
    assert "wine=missing" in app.call("status", XPL_WINE="").stdout
    modern.failure(app.launch(XPL_WINE=""))


def unsafe_environment(app):
    target = app.home / "unrelated"
    target.mkdir()
    (app.home / "graphics-11.23").symlink_to(target, target_is_directory=True)
    assert app.call("setup", XPL_WINE="").returncode != 0 and not list(target.iterdir())


def wait_for_exit(home):
    # LAUNCHED는 시작 표시다. 백그라운드 실행기가 최종 로그를 쓰고 잠금을
    # 반납하기 전에 임시 폴더를 지우면 드물게 로그가 다시 만들어진다.
    lock = home / ".xpl-session.lock"
    if not lock.exists():
        return
    deadline = time.monotonic() + 10
    with lock.open("ab") as handle:
        while True:
            try:
                fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
                return
            except BlockingIOError:
                if time.monotonic() > deadline:
                    raise AssertionError("모의 엔진이 실행 잠금을 반납하지 않았습니다.")
                time.sleep(0.02)


def test(case):
    name, check = case
    with tempfile.TemporaryDirectory(prefix="실행 검사 ", dir=OUT) as tmp:
        try:
            check(Launcher(Path(tmp)))
        except Exception as error:
            raise AssertionError(name) from error
        finally:
            wait_for_exit(Path(tmp))
    print("PASS", name, flush=True)


if __name__ == "__main__":
    cases = {
        "종료 로그 기록까지 대기": lambda app: app.success(app.launch(SLOW_EXIT="1")),
        "Wine 사용자와 Default 템플릿 구분": template_profiles,
        "이중 버퍼 기본값 · 독립 Wine 경로": graphics_paths,
        "이전 버전 실행 중 중복 방지": pre_update,
        "기존 환경 실행 중 이중 버퍼 진입 차단": lambda app: independent_profiles(app, "classic"),
        "이중 버퍼 실행 중 기존 환경 진입 차단": lambda app: independent_profiles(app, "buffered"),
        "대응 wineserver가 없을 때 설치 필요": missing_runtime,
        "별도 환경의 심볼릭 링크 거부": unsafe_environment,
        "공식 주소만 전달 · 글꼴 업데이트": fonts,
        "기존 설치본의 보통 굵기 · macOS TTC 연결 갱신": migrate_settings,
        "레지스트리 실패 후 재시도 · 보통 굵기": retry,
        "사용자 지정 화면 XML": custom,
        "공통 글꼴 효과 · 서비스 주소 · 스크립트 유지": smoothing,
        "원본 모드로 실행": original,
        "학교 외부 서비스 주소 차단": lambda app: fallback(app, service="https://example.invalid/"),
        "리다이렉트 응답 무시": lambda app: fallback(app, STATIC_CODE="302"),
        "정적 파일 전송 실패 시 원본 사용": lambda app: fallback(app, STATIC_EXIT="28"),
        "글꼴 설정 폴더의 심볼릭 링크 거부": unsafe_display,
        "명시한 SSO 값 유지": lambda app: app.success(app.launch(SSO.format(LOCAL)), SSO.format(LOCAL), 0),
        "잘못된 주소로 실행 방지": lambda app: app.failure(app.launch(GLOBALS="", LOCAL="127.0.0.1")),
        "전송 실패 시 일부 응답 무시": lambda app: app.failure(app.launch(CURL_CODE="28")),
        "시작 중 중복 실행 방지": concurrent,
        "엔진 실행 중 잠금 · 종료 시 해제": running,
    }
    for name in ("SCH.xadl", "default_typedef.xml", "Template.css"):
        cases[name + " 변경 시 학교 원본 사용"] = lambda app, file=name: fallback(app, file)
    for name, invalid in [
        ("빈 값", ""), ("여러 주소", PUBLIC + ",10.0.0.2"),
        ("중복 필드", PUBLIC + ",gv_UserIp=10.0.0.2"), ("범위 오류", "256.1.2.3"),
        ("잘못된 문자", PUBLIC + ";x"),
    ]:
        cases[f"경로 주소로 대체 ({name})"] = lambda app, ip=invalid: app.success(
            app.launch(GLOBALS=SSO.format(ip)), GLOBALS.format(LOCAL))
    OUT.mkdir(exist_ok=True, parents=True)
    with ThreadPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as pool:
        list(pool.map(test, cases.items()))
    print(f"총 {len(cases)}개 검사 통과")
