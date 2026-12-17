#!/usr/bin/env python3
"""학교 계정 없이 XPLATFORM 모달·모델리스 팝업의 입력, 다시 그리기와 닫기를 시험합니다."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, HTTPServer
import os
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory
from time import monotonic
import xml.etree.ElementTree as ET

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/popup-repro'
SOURCE = Path(os.environ.get('XPL_HOME', Path.home() / 'Library/Application Support/SCHInfo'))
ENGINE = Path('drive_c/Program Files (x86)/TOBESOFT/XPLATFORM/SCH')
COMPONENT = Path('AppData/LocalLow/TOBESOFT/XPLATFORM/SCH/Component/XComCmp.dll')
BUFFERED = SOURCE / 'graphics-11.23'
MODERN = BUFFERED / 'wine/Wine Devel.app/Contents/Resources/wine/bin/wine'
LEGACY = SOURCE / 'wine/Wine Stable.app/Contents/Resources/wine/bin/wine'
MODE = os.environ.get('XPL_GRAPHICS', 'buffered' if MODERN.is_file() else 'classic')
WINE = Path(os.environ.get('XPL_WINE', MODERN if MODE == 'buffered' else LEGACY)).resolve()
SERVER = WINE.with_name('wineserver')
RESPONSE = b'<?xml version="1.0" encoding="utf-8"?><Root xmlns="http://www.tobesoft.com/platform/dataset" ver="5000"><Parameters><Parameter id="ErrorCode" type="int">0</Parameter></Parameters></Root>'


class Handler(BaseHTTPRequestHandler):
    timeout = 2

    def log_message(self, *args):
        pass

    def send_xml(self, data):
        self.send_response(200)
        self.send_header('Content-Type', 'text/xml; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        resource = self.server.resources.get(self.path.split('?', 1)[0])
        if resource is None:
            self.send_error(404)
            return
        self.send_xml(resource)

    def do_POST(self):
        size = int(self.headers.get('Content-Length', '0'))
        if self.path not in ('/ready', '/complete', '/closed') or not 0 < size < 8192:
            self.send_error(400)
            return
        body = ET.fromstring(self.rfile.read(size))
        values = {node.get('id'): node.text for node in body.findall('Parameters/Parameter')
                  if node.get('id') in {'CHANGES', 'COLORS', 'ACTIVATED', 'LOST', 'DONE'}}
        self.server.events.append((self.path, values))
        self.send_xml(RESPONSE)


def initialize(prefix, env):
    subprocess.run([WINE, 'wineboot', '--init'], env={**env, 'WINEDEBUG': '-all'}, check=True, timeout=120)
    subprocess.run([SERVER, '-w'], env=env, check=True, timeout=45)
    user = next(d for d in (prefix / 'drive_c/users').iterdir() if not d.is_symlink() and d.is_dir()
                and d.name.lower() not in {'default', 'default user', 'all users', 'public'})
    # 학교 설치본에서 실행에 필요한 파일만 사용한다. 기존 프로필과 캐시는 복사하지 않는다.
    source = next((p for p in (BUFFERED / 'prefix', SOURCE / 'prefix')
                   if (p / ENGINE / 'XPlatform.exe').is_file() and
                   (p / 'drive_c/users' / user.name / COMPONENT).is_file()), None)
    if not source:
        raise RuntimeError('XPLATFORM 엔진과 XComCmp.dll을 먼저 설치해 주세요.')
    (prefix / ENGINE).mkdir(parents=True)
    for name in ('XPlatform.exe', 'XPlatformLib92.dll', 'XBasicLib92.dll', 'XClassLib92.dll',
                 'XHttpLib92.dll', 'XMemPoolLib92.dll', 'default.xtheme'):
        shutil.copyfile(source / ENGINE / name, prefix / ENGINE / name)
    (user / COMPONENT).parent.mkdir(parents=True)
    shutil.copyfile(source / 'drive_c/users' / user.name / COMPONENT, user / COMPONENT)
    form = prefix / 'drive_c/SCHInfoDisplay'
    form.mkdir()
    shutil.copyfile(prefix / ENGINE / 'default.xtheme', form / 'default.xtheme')
    return form


def run_case(form, env, modeless, layered, smooth, manual):
    with HTTPServer(('127.0.0.1', 0), Handler) as server:
        server.events = []
        server.resources = {}
        server.timeout = 0.25
        options = {'PORT': server.server_port, 'MANUAL': manual, 'MODELESS': modeless,
                   'LAYERED': layered, 'READONLY': not manual}
        for name in ('Local.xadl', 'Local.xfdl', 'Child.xfdl', 'typedef.xml', 'globals.xml'):
            template = (HERE / name).read_text(encoding='utf8')
            for key, value in options.items():
                template = template.replace('@' + key + '@', str(value).lower())
            if name in ('Local.xadl', 'typedef.xml', 'globals.xml'):
                (form / name).write_text(template, encoding='utf8')
            if name.endswith('.xfdl') or name == 'typedef.xml':
                server.resources['/web/frame/' + name] = template.encode()
        font = 'Dotum,9,antialias' if smooth else 'Dotum,9'
        css = '\n'.join(f'{control} {{ font:{font}; }}' for control in ('Form', 'Button', 'Static', 'TextArea'))
        (form / 'Template.css').write_text(css, encoding='utf8')
        log = Path(env['HOME']) / 'xpl.log'
        log.write_text('')
        subprocess.run(['/bin/bash', ROOT / 'mac/Resources/xpl.sh', 'launch', 'gv_UserIp=192.0.2.1'],
                       check=True, env=env, timeout=60)
        deadline = monotonic() + (100 if manual else 35)
        while monotonic() < deadline:
            server.handle_request()
            if server.events and server.events[-1][0] == '/closed':
                break
        if [name for name, _ in server.events] != ['/ready', '/complete', '/closed']:
            raise RuntimeError(f'팝업 열기·시험 완료·닫기 순서 오류 {[name for name, _ in server.events]}')
        subprocess.run([SERVER, '-w'], env=env, check=True, timeout=25)
        counts = server.events[1][1]
        trace = log.read_text(encoding='utf8', errors='replace')
        if server.events[-1][1].get('DONE') != 'Y' or 'engine exit=0' not in trace:
            raise RuntimeError('자식 창 또는 엔진이 정상 종료되지 않았습니다.')
        label = ('modeless' if modeless else 'modal') + f' layered={layered} antialias={smooth}'
        if manual:
            print('수동 시험 종료', label)
            return
        if (counts.get('CHANGES') != '12' or counts.get('COLORS') != '12'
                or not counts.get('ACTIVATED') or not counts.get('LOST')):
            raise RuntimeError('입력 변경 또는 활성화 측정 실패')
        # 시험용 470×200 자식 창만 센다. macOS에 실제 보인 픽셀을 캡처하지 않는다.
        frames = trace.count('bounds (0,0)-(470,200), dirty')
        updates = len(re.findall(r'NtUserUpdateLayeredWindow .*?window \(-12000,-12000\)-\(-11530,-11800\)', trace))
        if layered and (updates < 2 or frames < 1):
            raise RuntimeError('합성 팝업 갱신 내역이 없거나 Wine 추적 출력 형식이 다릅니다.')
        if not layered and updates:
            raise RuntimeError('비합성 팝업에도 UpdateLayeredWindow 호출이 있습니다.')
        print(f"PASS {label} · 입력 12회 · 색 변경 12회 · 활성화 {counts['ACTIVATED']} · 비활성화 {counts['LOST']} · "
              f"UpdateLayeredWindow {updates} · 전체 영역 flush {frames}", flush=True)


def test(modeless, args):
    with TemporaryDirectory(dir=WORK, prefix='trial-') as folder:
        prefix = Path(folder) / 'prefix'
        env = dict(PATH='/usr/bin:/bin:/usr/sbin:/sbin', HOME=folder, TMPDIR=folder, CFFIXED_USER_HOME=folder,
                   XPL_HOME=folder, XPL_WINE=str(WINE), XPL_PREFIX=str(prefix), WINEPREFIX=str(prefix),
                   XPL_GRAPHICS='classic', XPL_XADL=r'C:\SCHInfoDisplay\Local.xadl', XPL_KEY='popuptest',
                   WINEDEBUG='-all' if args.manual else '-all,+win', WINEDLLOVERRIDES='winemenubuilder.exe=d',
                   MVK_CONFIG_LOG_LEVEL='0', LANG='ko_KR.UTF-8', LC_ALL='ko_KR.UTF-8')
        try:
            form = initialize(prefix, env)
            cases = [(not args.opaque, not args.plain_font)] if args.manual else [(True, True), (True, False), (False, True)]
            for layered, smooth in cases:
                run_case(form, env, modeless, layered, smooth, args.manual)
        except BaseException:
            # 시험 디렉터리 안의 Wine 서버만 정리한다.
            subprocess.run([SERVER, '-k'], env=env, timeout=10)
            subprocess.run([SERVER, '-w'], env=env, timeout=20)
            raise


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--manual', action='store_true', help='60초 동안 시험용 팝업 한 개를 직접 확인')
    parser.add_argument('--modeless', action='store_true', help='수동 시험에서 모델리스 팝업 사용')
    parser.add_argument('--opaque', action='store_true', help='수동 시험에서 합성 기능 끄기')
    parser.add_argument('--plain-font', action='store_true', help='수동 시험에서 글자 가장자리 보정 끄기')
    args = parser.parse_args()
    if not args.manual and (args.modeless or args.opaque or args.plain_font):
        parser.error('옵션은 --manual과 함께 지정해 주세요.')
    if not WINE.is_file() or not SERVER.is_file():
        parser.error('Wine 설치 경로를 확인하거나 XPL_WINE에 실행 파일을 지정해 주세요.')
    WORK.mkdir(parents=True, exist_ok=True)
    if args.manual:
        test(args.modeless, args)
    else:
        with ThreadPoolExecutor(max_workers=2) as pool:
            list(pool.map(lambda mode: test(mode, args), [False, True]))
