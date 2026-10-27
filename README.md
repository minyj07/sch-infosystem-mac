# 순천향대 종합정보시스템 for Mac (비공식)

윈도우에서만 돌아가는 순천향대학교 종합정보시스템(TOBESOFT XPLATFORM 9.2)을 **Mac에 설치해서 쓰는 앱**입니다.
포털에 들어가 버튼을 누르지 않아도, **앱 아이콘만 누르면 바로 실행**됩니다.

> 학교 공식 앱이 아닙니다. 학교 서버의 공식 엔진 설치파일과 화면을 그대로 받아 [Wine](https://www.winehq.org/)으로 실행할 뿐,
> 학교 시스템을 고치거나 인증을 우회하지 않습니다. 로그인은 학교 통합로그인(SSO) 그대로 거칩니다.

## 동작 원리

윈도우에서 포털의 '종합정보시스템'을 누르면 이렇게 실행됩니다.

```
포털 로그인 → st.sch.ac.kr/web/index.jsp (서버가 SSO 값 gv_SsoId 등을 페이지에 넣어 줌)
            → 페이지 스크립트가 TPLSvc(127.0.0.1:7895, 런처 서비스)로 전달
            → TPLSvc 가 전역값 파일(xplXXXX.tmp)과 xplatform.xml 을 쓰고
              XPlatform.exe -K 'xui' -X 'https://st.sch.ac.kr/web/SCH.xadl' 실행
```

이 앱은 TPLSvc 역할을 대신합니다.

| 윈도우                         | 이 앱 (Mac)                                                             |
| ------------------------------ | ----------------------------------------------------------------------- |
| 브라우저로 포털 로그인          | 앱 안의 웹 창으로 통합로그인 (원하면 키체인 계정으로 자동 로그인)          |
| index.jsp → TPLSvc 로 SSO 값 전달 | 앱이 index.jsp 를 화면 밖에서 열어 SSO 값(`strGlobalvalue`)을 읽음        |
| TPLSvc 가 XPlatform.exe 실행    | `xpl.sh` 가 같은 설정 파일을 쓰고 Wine 으로 XPlatform.exe 실행            |
| 엔진 설치 프로그램              | 학교 서버의 공식 설치파일에서 엔진 파일을 그대로 꺼내 설치                  |

SSO 값이 없으면(직접 로그인) 종합정보시스템 자체 로그인 화면이 뜹니다. 학교 앱이 원래 그렇게 만들어져 있습니다.

## 필요한 것

- macOS 11 이상 (Intel, Apple Silicon 모두)
- Apple Silicon Mac: Rosetta 2 (없으면 앱이 설치 버튼을 보여 줍니다)
- 첫 설치 때 인터넷 (약 210MB 내려받음), 디스크 약 1.5GB
- 직접 빌드할 때만: Xcode 명령줄 도구

## 설치

### 방법 1. Mac에서 직접 빌드 (권장)

1. 이 폴더 전체를 Mac으로 옮깁니다. (예: `~/potal`)
2. 터미널에서 Xcode 명령줄 도구를 설치합니다. (이미 있으면 건너뜀)

   ```bash
   xcode-select --install
   ```

3. 빌드하고 응용 프로그램 폴더에 설치합니다.

   ```bash
   cd ~/potal && bash build.sh --install
   ```

4. Launchpad나 응용 프로그램 폴더에서 **순천향 종합정보시스템**을 실행합니다.

### 방법 2. GitHub Actions로 만든 DMG 쓰기

저장소에 올리면 `.github/workflows/build-macos.yml` 이 macOS에서 빌드해 DMG를 **Releases 의 `latest`** 에 올립니다.
(저장소 → Releases → `SCH-Infosystem.dmg`)

DMG를 열어 앱을 응용 프로그램 폴더로 끌어다 놓으세요.
인터넷이나 AirDrop으로 받은 앱은 Apple 공증이 없어 처음 열 때 "확인되지 않은 개발자" 경고가 뜹니다.
**시스템 설정 → 개인정보 보호 및 보안 → 그래도 열기**를 누르세요. (macOS 14 이하는 앱을 우클릭 → 열기도 됩니다)
그래도 열리지 않으면 터미널에서 아래 명령으로 격리 표시를 지운 뒤 다시 여세요.

```bash
xattr -dr com.apple.quarantine "/Applications/순천향 종합정보시스템.app"
```

## 처음 실행

창의 **설치 시작**을 누르면 아래를 자동으로 설치합니다. 인터넷 속도에 따라 몇 분 걸립니다.

1. Wine (macOS용 공식 빌드 [Gcenx/macOS_Wine_builds](https://github.com/Gcenx/macOS_Wine_builds) wine-stable 11.0, SHA-256 검증)
2. 한글 글꼴 나눔고딕과 글꼴 대체 설정 (돋움·굴림·맑은 고딕 → 나눔고딕)
3. 학교 서버의 `XPLATFORM9.2_SetupEngine_SCH.exe` 에서 엔진 파일 추출 + VC++ 2005 런타임

설치 위치: `~/Library/Application Support/SCHInfo/`

## 사용법

- **종합정보시스템 실행**: 포털에 로그인돼 있으면 바로 실행되고, 아니면 통합로그인 창이 뜹니다. 로그인하면 자동으로 실행됩니다.
- **직접 로그인**: SSO 없이 실행합니다. 종합정보시스템 자체 로그인 화면에서 학번과 비밀번호를 넣습니다.
  (학교 서버 정책에 따라 학생 계정은 이 방식이 막혀 있을 수 있습니다. 그럴 땐 위의 포털 방식을 쓰세요.)
- **포털 열기**: 앱 안의 창으로 포털을 씁니다. 포털의 '종합정보시스템' 메뉴를 누르면 앱이 실행해 줍니다.

옵션 두 가지를 켜 두면 **Dock 아이콘 한 번으로 바로 실행**됩니다.

- **앱을 열면 바로 종합정보시스템 실행** (기본 켜짐)
- **포털 자동 로그인**: 처음 로그인할 때 저장 여부를 묻고, 저장하면 다음부터 자동으로 로그인합니다.
  계정은 이 Mac의 키체인에만 저장되며, 메인 창에서 끄거나 '문제 해결 → 저장된 포털 계정 삭제'로 지울 수 있습니다.

종합정보시스템 창 안에서는 ⌘C, ⌘V 같은 Command 조합이 윈도우의 Ctrl 조합처럼 동작합니다.

## 문제 해결

메인 창의 **문제 해결** 메뉴를 쓰세요.

| 증상 | 해결 |
| --- | --- |
| 실행했는데 창이 안 보임 | 10~30초 기다리기. Dock의 Wine 아이콘 확인. 그래도 없으면 '엔진 강제 종료' 후 다시 실행 |
| "SSO 정보를 받지 못했습니다" | 포털 창 오른쪽 위 '종합정보시스템 실행'을 다시 누르기. 계속되면 '직접 로그인' |
| 글자가 깨지거나 화면이 이상함 | 'Wine 환경 초기화…' 후 다시 설치 |
| 학교가 엔진을 업데이트함 | 'Wine 환경 초기화…' (엔진 설치파일도 새로 받습니다) |
| 원인을 알고 싶음 | '로그 파일 보기' (`~/Library/Application Support/SCHInfo/xpl.log`) |

XPLATFORM 자체 로그는 `~/Library/Application Support/SCHInfo/prefix/drive_c/users/<사용자>/AppData/LocalLow/TOBESOFT/XPLATFORM/9.2/XPLATFORM_.log` 에 있습니다.

## 알려진 제한

- 증명서 출력 같은 리포트 화면(OZ Report)이나 ActiveX를 쓰는 일부 화면은 Wine에서 동작하지 않을 수 있습니다.
- 한글 입력은 macOS 입력기로 되지만, 조합 중인 글자 표시가 어색할 수 있습니다.
- Retina 화면에서는 Wine 기본 설정상 약간 흐리게 보입니다.

## 삭제

1. 응용 프로그램에서 앱 삭제
2. `~/Library/Application Support/SCHInfo` 폴더 삭제
3. (자동 로그인을 썼다면) 키체인 접근에서 `local.schinfo.launcher.portal` 항목 삭제

## 검증한 것

- 윈도우 PC에서 TPLSvc 동작을 관찰해 엔진 실행 명령과 전역값 파일 형식(`Cache\xplXXXX.tmp`, NUL 종료)을 확인
- Mac용 Wine과 같은 방식(순수 WoW64)으로 빌드된 Linux Wine 11.20에서 `xpl.sh` 를 그대로 실행
  - 설치 약 45초, 학교 서버에서 컴포넌트 자동 다운로드, 로그인 화면 정상 표시(서버 통신 포함)
  - 가짜 SSO 값을 넘기면 로그인 화면 없이 SSO 검증 단계로 진입 → 전역값 전달 확인
- macOS 기본 bash 3.2에서 `xpl.sh` 문법·동작 확인
- 실제 macOS 15 (GitHub Actions, Apple Silicon + Rosetta 2)에서
  - 앱 빌드(유니버설 arm64 + x86_64), 서명 검증, 실행 후 메인 창 표시
  - `xpl.sh setup` → `launch` 로 Wine 11.0 설치부터 종합정보시스템 로그인 화면 표시까지 (`macOS Wine 실행 테스트` 워크플로)

아직 확인하지 못한 것: 실제 계정으로 포털 SSO 로그인 후 자동 실행.

## 개발자용

```
build.sh                       macOS 앱 빌드 (--install, --dmg)
mac/Info.plist
mac/Sources/                   Swift(AppKit + WebKit) 런처
  AppDelegate.swift            앱 진입점, 메뉴
  MainWindowController.swift   상태 · 설치 · 실행 흐름
  PortalWindowController.swift 포털/통합로그인 웹 창, 자동 로그인
  GlobalValueProbe.swift       index.jsp 에서 SSO 전역값 읽기
  Engine.swift                 xpl.sh 호출
  Keychain.swift, Config.swift
mac/Resources/xpl.sh           Wine 설치 · 엔진 추출 · TPLSvc 방식 실행 (bash 3.2 호환)
mac/Icon/AppIcon.png           tools/make_icon.py 로 생성
tools/linux-wine-test/         Docker(Linux Wine)로 xpl.sh 검증
```

학교가 주소나 키를 바꾸면 `mac/Sources/Config.swift` 와 `mac/Resources/xpl.sh` 상단의 값만 고치면 됩니다.

Linux Wine으로 검증하기 (Docker):

```bash
docker build -t sch-winetest tools/linux-wine-test
```

```bash
docker run --rm -v "$PWD:/src" -v "$PWD/out:/out" sch-winetest bash /src/tools/linux-wine-test/run.sh
```

`out/` 에 화면 캡처(`launch-*.png`)와 로그가 저장됩니다.
