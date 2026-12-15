"""각 시나리오에 독립된 가짜 Wine·curl을 제공하고 실제 xpl.sh를 병렬 실행한다."""
import os
import subprocess
import tempfile
import time
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
XPL = ROOT / "mac/Resources/xpl.sh"
OUT = ROOT / "out"
PUBLIC, LOCAL = "203.0.113.42", "192.168.1.7"
GLOBALS = "gv_UserDiv=,gv_SsoId=,gv_formUrl=,gv_UserIp={},gv_SsoEcd="
SSO = "gv_UserDiv=,gv_SsoId=test-id,gv_formUrl=,gv_UserIp={},gv_SsoEcd=test-token"

CURL = r'''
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
        echo launched >> "$XPL_HOME/started"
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
        result = subprocess.run(["/bin/bash", XPL, *args], env=env, timeout=12,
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
    assert faces.split("\0")[:2] == [
        "NanumGothic-ExtraBold.ttf,NanumGothicExtraBold", "baekmuk-dotum.ttf,Baekmuk Dotum",
    ]
    assert faces.endswith("\0\0")
    for name in ("NanumGothic-ExtraBold.ttf", "baekmuk-dotum.ttf"):
        assert (font_dir / name).read_bytes() == (XPL.parent / "fonts" / name).read_bytes()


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


def test(case):
    name, check = case
    with tempfile.TemporaryDirectory(prefix="실행 검사 ", dir=OUT) as tmp:
        try:
            check(Launcher(Path(tmp)))
        except Exception as error:
            raise AssertionError(name) from error
    print("PASS", name, flush=True)


if __name__ == "__main__":
    cases = {
        "공식 주소만 전달 · 글꼴 업데이트": fonts,
        "레지스트리 실패 후 재시도 · 보통 굵기": retry,
        "사용자 지정 화면 XML": custom,
        "명시한 SSO 값 유지": lambda app: app.success(app.launch(SSO.format(LOCAL)), SSO.format(LOCAL), 0),
        "잘못된 주소로 실행 방지": lambda app: app.failure(app.launch(GLOBALS="", LOCAL="127.0.0.1")),
        "전송 실패 시 일부 응답 무시": lambda app: app.failure(app.launch(CURL_CODE="28")),
        "시작 중 중복 실행 방지": concurrent,
        "엔진 실행 중 잠금 · 종료 시 해제": running,
    }
    for name, invalid in [
        ("빈 값", ""), ("여러 주소", PUBLIC + ",10.0.0.2"),
        ("중복 필드", PUBLIC + ",gv_UserIp=10.0.0.2"), ("범위 오류", "256.1.2.3"),
        ("잘못된 문자", PUBLIC + ";x"),
    ]:
        cases[f"경로 주소로 대체 ({name})"] = lambda app, ip=invalid: app.success(
            app.launch(GLOBALS=SSO.format(ip)), GLOBALS.format(LOCAL))
    OUT.mkdir(exist_ok=True)
    with ThreadPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as pool:
        list(pool.map(test, cases.items()))
    print(f"총 {len(cases)}개 검사 통과")
