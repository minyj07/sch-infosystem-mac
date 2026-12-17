#!/usr/bin/env python3
"""실제 XPLATFORM과 127.0.0.1로 조회·제출·첨부를 시험합니다. 두 Wine 환경은 매번 새로 만듭니다."""
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import unquote
import os
import secrets
import shutil
import subprocess
import time
import xml.etree.ElementTree as ET
import zlib

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
XPL = ROOT / "mac/Resources/xpl.sh"
WORK = ROOT / "out/work/transactions"
SOURCE = Path(os.environ.get("XPL_HOME", Path.home() / "Library/Application Support/SCHInfo"))
BUFFERED = SOURCE / "graphics-11.23"
MODERN = BUFFERED / "wine/Wine Devel.app/Contents/Resources/wine/bin/wine"
LEGACY = SOURCE / "wine/Wine Stable.app/Contents/Resources/wine/bin/wine"
MODE = os.environ.get("XPL_GRAPHICS", "buffered" if MODERN.is_file() else "classic")
WINE = Path(os.environ.get("XPL_WINE", MODERN if MODE == "buffered" else LEGACY)).resolve()
WINESERVER = WINE.with_name("wineserver")
ENGINE = Path("drive_c/Program Files (x86)/TOBESOFT/XPLATFORM/SCH")
COMPONENT = Path("AppData/LocalLow/TOBESOFT/XPLATFORM/SCH/Component/XComCmp.dll")
FILE = "첨부 확인.txt"
DATA = "로컬 첨부 검증\n".encode()
ROUTES = ["/cpj/begin", "/upj/query", "/upj/submit", "/attach?filename=" + FILE, "/cpj/done"]
FORM = "/web/frame/Local.xfdl"
RESPONSE = """<?xml version="1.0" encoding="utf-8"?>
<Root xmlns="http://www.tobesoft.com/platform/dataset" ver="5000">
  <Parameters><Parameter id="ErrorCode" type="int">0</Parameter></Parameters>
  <Dataset id="result"><ColumnInfo><Column id="MSG" type="STRING" size="256"/></ColumnInfo>
    <Rows><Row><Col id="MSG">조회 완료</Col></Row></Rows>
  </Dataset>
</Root>""".encode()


class Mock(BaseHTTPRequestHandler):
    timeout = 3

    def log_message(self, *args):
        pass

    def do_GET(self):
        data = self.server.resources.get(self.path)
        if data is None:
            self.send_error(404)
            return
        self.server.loaded.add(self.path)
        self.send_response(200)
        self.send_header("Content-Type", "application/octet-stream" if self.path.endswith(".xtheme")
                         else "text/xml; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        size = int(self.headers.get("Content-Length", "0"))
        if not 0 < size < 65536:
            self.send_error(400)
            return
        self.server.received.append((unquote(self.path), self.headers, self.rfile.read(size)))
        self.send_response(200)
        if self.path == ROUTES[0]:
            self.send_header("Set-Cookie", self.server.cookie + "; Path=/; HttpOnly")
        self.send_header("Content-Type", "text/xml; charset=utf-8")
        self.send_header("Content-Length", str(len(RESPONSE)))
        self.end_headers()
        self.wfile.write(RESPONSE)


def prepare(home, env, server, binary):
    # 설치본에서 실행 파일만 가져옵니다. 레지스트리, 쿠키 및 사용자 캐시는 복사하지 않습니다.
    prefix = home / "prefix"
    subprocess.run([WINE, "wineboot", "--init"], env=env, check=True, timeout=90)
    subprocess.run([WINESERVER, "-w"], env=env, check=True, timeout=30)
    user = next(d for d in (prefix / "drive_c/users").iterdir() if d.is_dir() and not d.is_symlink()
                and d.name.lower() not in {"default", "default user", "all users", "public"})
    docs = user / "Documents"
    if docs.is_symlink() or prefix not in docs.resolve().parents:
        raise RuntimeError("Wine 문서 폴더가 시험 환경 밖에 있습니다.")
    docs.mkdir(exist_ok=True)
    (docs / FILE).write_bytes(DATA)
    source = next((root / "prefix" for root in (BUFFERED, SOURCE)
                   if (root / "prefix" / ENGINE / "XPlatform.exe").is_file()
                   and (root / "prefix/drive_c/users" / user.name / COMPONENT).is_file()), None)
    if source is None:
        raise RuntimeError("설치한 앱에서 한 번 로그인 화면까지 열어 주세요.")
    (prefix / ENGINE).mkdir(parents=True)
    for name in ("XPlatform.exe", "XPlatformLib92.dll", "XBasicLib92.dll", "XClassLib92.dll",
                 "XHttpLib92.dll", "XMemPoolLib92.dll", "default.xtheme"):
        shutil.copyfile(source / ENGINE / name, prefix / ENGINE / name)
    (user / COMPONENT).parent.mkdir(parents=True)
    shutil.copyfile(source / "drive_c/users" / user.name / COMPONENT, user / COMPONENT)
    # 글꼴 보정 때와 같이 시작 파일과 스타일은 로컬, 화면과 업무 요청은 서버에서 처리합니다.
    form = prefix / "drive_c/SCHInfoDisplay"
    form.mkdir()
    (form / "Template.css").write_text("Form { font:Dotum,9,antialias; }", encoding="utf-8")
    server.resources = {"/web/default.xtheme": (prefix / ENGINE / "default.xtheme").read_bytes()}
    server.loaded = set()
    for name in ("Local.xadl", "Local.xfdl", "typedef.xml", "globals.xml"):
        template = (HERE / name).read_text(encoding="utf-8")
        text = template.replace("@PORT@", str(server.server_port)).replace("@BINARY@", "1" if binary else "0")
        data = text.replace("@COMPRESS@", "true" if binary else "false").encode()
        if name in ("Local.xadl", "typedef.xml"):
            (form / name).write_bytes(data)
        if name != "Local.xadl":
            server.resources[FORM if name == "Local.xfdl" else "/web/" + name] = data


def check(server, address, binary):
    if server.loaded != set(server.resources):
        raise RuntimeError("모의 서버에서 화면 또는 화면 리소스를 불러오지 못했습니다.")
    paths = [path for path, _, _ in server.received]
    if paths != ROUTES:
        raise RuntimeError(f"전송 순서·횟수 오류 {paths}")
    for path, headers, body in server.received:
        if path != ROUTES[0] and server.cookie not in headers.get("Cookie", "").split("; "):
            raise RuntimeError(f"{path} 쿠키 누락")
        if path == ROUTES[3]:
            if headers.get_content_type() != "multipart/form-data" or not headers.get_boundary():
                raise RuntimeError("첨부 요청 형식 오류")
            boundary = b"--" + headers.get_boundary().encode()
            if FILE.encode() not in body or b"\r\n\r\n" + DATA + b"\r\n" + boundary + b"--" not in body:
                raise RuntimeError("첨부 파일명 또는 내용이 다릅니다.")
            continue
        if headers.get("Referer") != f"http://127.0.0.1:{server.server_port}{FORM}":
            raise RuntimeError(f"{path} 요청에 원래 화면 주소가 누락됐습니다.")
        if binary and path.startswith("/upj/"):
            if not body.startswith(b"\xff\xad"):
                raise RuntimeError("압축 이진 요청이 아닙니다.")
            data = zlib.decompress(body[2:])
            # XPLATFORM 9.2의 문자열형(0x15)과 2바이트 길이까지 검사해 주소 목록도 걸러냅니다.
            field = b"USER_IP\x00\x15" + len(address).to_bytes(2, "big") + address.encode()
            if data.count(field) != 1:
                raise RuntimeError(f"{path} 접속 주소 불일치")
        else:
            request = ET.fromstring(body)
            if request.findtext("Parameters/Parameter[@id='USER_IP']") != address:
                raise RuntimeError(f"{path} 접속 주소 누락")
            data = "".join(request.itertext()).encode()
        if path == ROUTES[2] and not all(s.encode() in data for s in ["시험 제출", "조회 완료"]):
            raise RuntimeError("제출 데이터셋의 수정 전·후 값이 다릅니다.")


def test(binary):
    mode = "binary" if binary else "xml"
    address = "192.0.2.1" if binary else "192.0.2.2"
    with TemporaryDirectory(dir=WORK, prefix=mode + "-") as directory, HTTPServer(("127.0.0.1", 0), Mock) as server:
        home = Path(directory)
        env = {key: value for key, value in os.environ.items() if not key.lower().endswith("_proxy")}
        env.update(HOME=directory, TMPDIR=directory, XPL_GRAPHICS="classic", XPL_WINE=str(WINE), XPL_HOME=directory,
                   XPL_PREFIX=str(home / "prefix"), WINEPREFIX=str(home / "prefix"), WINEDEBUG="-all",
                   LANG="ko_KR.UTF-8", LC_ALL="ko_KR.UTF-8", WINEDLLOVERRIDES="winemenubuilder.exe=d",
                   MVK_CONFIG_LOG_LEVEL="0", XPL_XADL=r"C:\SCHInfoDisplay\Local.xadl", XPL_KEY="txntest")
        server.cookie = "JSESSIONID=" + secrets.token_hex(8)
        server.received = []
        server.timeout = 0.5
        try:
            prepare(home, env, server, binary)
            subprocess.run(["/bin/bash", XPL, "launch", "gv_UserIp=" + address], check=True, env=env, timeout=60)
            deadline = time.monotonic() + 25
            while time.monotonic() < deadline and len(server.received) < len(ROUTES):
                server.handle_request()
            check(server, address, binary)
            subprocess.run([WINESERVER, "-w"], env=env, check=True, timeout=15)
            print(f"PASS {mode} · 원격 화면 주소, 세션 유지, 한글 조회, 더미 제출 1회, 첨부 파일명과 본문")
        except BaseException:
            # 이 시험의 WINEPREFIX 안에서만 정리합니다.
            subprocess.run([WINESERVER, "-k"], env=env, timeout=10)
            subprocess.run([WINESERVER, "-w"], env=env, timeout=10)
            raise


if __name__ == "__main__":
    if not WINE.is_file() or not WINESERVER.is_file() or not any((d / "prefix" / ENGINE / "XPlatform.exe").is_file() for d in (BUFFERED, SOURCE)):
        raise SystemExit("Wine과 XPLATFORM 설치가 필요합니다. XPL_HOME과 XPL_WINE 경로를 확인해 주세요.")
    WORK.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(test, [False, True]))
