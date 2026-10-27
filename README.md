# 순천향대 종합정보시스템 for Mac (비공식)

윈도우에서만 돌아가는 순천향대학교 종합정보시스템(TOBESOFT XPLATFORM 9.2)을 **Mac에 설치해서 쓰는 앱**입니다.
포털에 들어가 버튼을 누르지 않아도, **앱 아이콘만 누르면 종합정보시스템 로그인 화면이 바로 뜹니다.**

> 학교 공식 앱이 아닙니다. 학교 서버의 공식 엔진 설치파일과 화면을 그대로 받아 [Wine](https://www.winehq.org/)으로 실행할 뿐,
> 학교 시스템을 고치거나 인증을 우회하지 않습니다. 로그인은 종합정보시스템 자체 로그인 화면에서 합니다.

## 동작 원리

윈도우에서는 포털의 '종합정보시스템'을 누르면 런처 서비스(TPLSvc)가 엔진을 이렇게 실행합니다.

```
XPlatform.exe -K 'xui' -X 'https://st.sch.ac.kr/web/SCH.xadl'
```

이 앱은 같은 일을 Mac에서 합니다.

| 윈도우                 | 이 앱 (Mac)                                                     |
| ---------------------- | --------------------------------------------------------------- |
| 엔진 설치 프로그램      | 학교 서버의 공식 설치파일에서 엔진 파일을 그대로 꺼내 Wine 에 설치 |
| TPLSvc 가 엔진 실행     | `xpl.sh` 가 같은 설정 파일(xplatform.xml)을 쓰고 Wine 으로 실행   |
| 윈도우 글꼴(돋움·굴림)  | 나눔고딕으로 대체. 영문 글꼴의 한글은 나눔고딕, 한자·기호는 백묵 돋움으로 이어 그림 |

포털 SSO(로그인 한 번으로 바로 들어가기)는 지금은 쓰지 않습니다. 나중에 모바일 앱 등을 만들 때 붙일 예정이며,
`xpl.sh launch "<SSO 전역값>"` 처럼 전역값을 넘기는 기능은 스크립트에 남아 있습니다.

## 필요한 것

- macOS 11 이상 (Intel, Apple Silicon 모두)
- Apple Silicon Mac: Rosetta 2 (없으면 앱이 설치 버튼을 보여 줍니다)
- 첫 설치 때 인터넷 (약 200MB 내려받음), 디스크 약 1.5GB
- 직접 빌드할 때만: Xcode 명령줄 도구

## 설치

### 방법 1. DMG 쓰기 (권장)

저장소의 **Releases → `latest` → `SCH-Infosystem.dmg`** 를 받아 열고, 앱을 응용 프로그램 폴더로 끌어다 놓으세요.
(저장소에 올리면 `.github/workflows/build-macos.yml` 이 macOS 에서 빌드해 `latest` 에 올립니다.)

Apple 공증을 받지 않은 앱이라 처음 열 때 "확인되지 않은 개발자" 경고가 뜹니다.
**시스템 설정 → 개인정보 보호 및 보안 → 그래도 열기**를 누르세요. (macOS 14 이하는 앱을 우클릭 → 열기도 됩니다)
그래도 열리지 않으면 터미널에서 아래 명령으로 격리 표시를 지운 뒤 다시 여세요.

```bash
xattr -dr com.apple.quarantine "/Applications/순천향 종합정보시스템.app"
```

### 방법 2. Mac에서 직접 빌드

1. 이 폴더 전체를 Mac으로 옮깁니다. (예: `~/potal`)
2. Xcode 명령줄 도구를 설치합니다. (이미 있으면 건너뜀)

   ```bash
   xcode-select --install
   ```

3. 빌드하고 응용 프로그램 폴더에 설치합니다.

   ```bash
   cd ~/potal && bash build.sh --install
   ```

## 처음 실행

창의 **설치 시작**을 누르면 아래를 자동으로 설치합니다. 인터넷 속도에 따라 몇 분 걸립니다.

1. Wine (macOS용 공식 빌드 [Gcenx/macOS_Wine_builds](https://github.com/Gcenx/macOS_Wine_builds) wine-stable 11.0, SHA-256 검증)
2. 한글 글꼴 나눔고딕·백묵 돋움(앱에 포함)과 글꼴 대체·연결 설정
3. 학교 서버의 `XPLATFORM9.2_SetupEngine_SCH.exe` 에서 엔진 파일 추출 + VC++ 2005 런타임

설치 위치: `~/Library/Application Support/SCHInfo/`

## 사용법

- **종합정보시스템 실행**을 누르면 종합정보시스템 로그인 화면이 뜹니다. 사용자구분을 고르고 학번·비밀번호로 로그인하세요.
- **앱을 열면 바로 종합정보시스템 실행** (기본 켜짐): Dock 아이콘 한 번으로 로그인 화면까지 열립니다.
- 종합정보시스템 창 안에서는 ⌘C, ⌘V 같은 Command 조합이 윈도우의 Ctrl 조합처럼 동작합니다.

## 문제 해결

메인 창의 **문제 해결** 메뉴를 쓰세요.

| 증상 | 해결 |
| --- | --- |
| 실행했는데 창이 안 보임 | 10~30초 기다리기. Dock의 Wine 아이콘 확인. 그래도 없으면 '엔진 강제 종료' 후 다시 실행 |
| 글자가 깨지거나 화면이 이상함 | 앱을 최신 버전으로 바꾼 뒤 다시 실행 (글꼴 설정은 실행할 때 자동으로 갱신됩니다). 그래도 이상하면 'Wine 환경 초기화…' 후 다시 설치 |
| 학교가 엔진을 업데이트함 | 'Wine 환경 초기화…' (엔진 설치파일도 새로 받습니다) |
| 원인을 알고 싶음 | '로그 파일 보기' (`~/Library/Application Support/SCHInfo/xpl.log`) |

XPLATFORM 자체 로그는 `~/Library/Application Support/SCHInfo/prefix/drive_c/users/<사용자>/AppData/LocalLow/TOBESOFT/XPLATFORM/9.2/XPLATFORM_.log` 에 있습니다.

## 알려진 제한

- 증명서 출력 같은 리포트 화면(OZ Report)이나 ActiveX를 쓰는 일부 화면은 Wine에서 동작하지 않을 수 있습니다.
- 한글 입력은 macOS 입력기로 되지만, 조합 중인 글자 표시가 어색할 수 있습니다.
- 종합정보시스템은 윈도우에서도 글자를 안티앨리어싱 없이 그립니다. 윈도우의 돋움·굴림은 이 방식에 맞춰져 있지만
  Mac에서는 나눔고딕으로 대신하므로 글자 모양과 폭이 조금 다르고, 굵은 글씨는 Wine이 합성해 약간 두껍게 보입니다.
- Retina 화면에서는 Wine이 화면을 1배로 그린 뒤 확대하므로 글자가 다소 흐리게 보입니다.

## 글꼴 라이선스

- 나눔고딕: Copyright (c) 2010, NHN Corporation. SIL Open Font License 1.1 (`mac/Resources/fonts/OFL.txt`)
- 백묵 돋움: Copyright (c) 1986-2002 Kim Jeong-Hwan. Baekmuk License (`mac/Resources/fonts/Baekmuk-LICENSE.txt`)
  Baekmuk Batang, Baekmuk Dotum, Baekmuk Gulim, and Baekmuk Headline are registered trademarks owned by Kim Jeong-Hwan.

## 삭제

1. 응용 프로그램에서 앱 삭제
2. `~/Library/Application Support/SCHInfo` 폴더 삭제

## 검증한 것

- 윈도우 PC에서 TPLSvc 동작을 관찰해 엔진 실행 명령과 설정 파일 형식을 확인
- Linux Wine 11.20 (Mac 빌드와 같은 순수 WoW64 방식): 설치, 학교 서버 컴포넌트 자동 다운로드, 로그인 화면 표시
- 실제 macOS 15 (GitHub Actions, Apple Silicon + Rosetta 2): 앱 빌드·실행, Wine 설치부터 로그인 화면 표시까지
- 글꼴: 학교 화면과 같은 글꼴 조합(Dotum·Gulim·Arial·Tahoma·Verdana, 굵게 포함)의 테스트 화면(`tools/font-test`)을
  윈도우 기준 화면과 비교. 백묵 돋움·굴림, FreeType v35 힌팅, 안티앨리어싱 강제 등도 시험했으나 나눔고딕(Regular)이 가장 고르게 나왔습니다.

## 개발자용

```
build.sh                       macOS 앱 빌드 (--install, --dmg)
mac/Info.plist
mac/Sources/                   Swift(AppKit) 런처: 상태 표시 · 설치 · 실행
mac/Resources/xpl.sh           Wine 설치 · 엔진 추출 · 글꼴 설정 · 실행 (bash 3.2 호환)
mac/Resources/fonts/           나눔고딕 (SIL OFL 1.1), 백묵 돋움 (Baekmuk License)
mac/Icon/AppIcon.png           tools/make_icon.py 로 생성
tools/font-test/               글꼴 테스트 화면(XPLATFORM 폼)과 윈도우 기준 캡처 스크립트
tools/linux-wine-test/         Docker(Linux Wine)로 xpl.sh · 글꼴 테스트 검증
.github/workflows/             macOS 빌드(DMG → Releases latest), macOS Wine 실행 테스트
```

학교가 주소나 키를 바꾸면 `mac/Resources/xpl.sh` 상단의 값만 고치면 됩니다.

Linux Wine으로 검증하기 (Docker):

```bash
docker build -t sch-winetest tools/linux-wine-test
```

```bash
docker run --rm -v "$PWD:/src" -v "$PWD/out:/out" sch-winetest bash /src/tools/linux-wine-test/run.sh
```

`out/` 에 화면 캡처(`launch-*.png`, `fonttest.png`)와 로그가 저장됩니다.
