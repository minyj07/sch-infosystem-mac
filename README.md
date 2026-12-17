# 순천향대 종합정보시스템 for Mac (비공식)

윈도우에서만 돌아가는 순천향대학교 종합정보시스템(TOBESOFT XPLATFORM 9.2)을 **Mac에 설치해서 쓰는 앱**입니다.
포털에 들어가 버튼을 누르지 않아도, **앱 아이콘만 누르면 종합정보시스템 로그인 화면이 바로 뜹니다.**

> 비공식 앱입니다. 학교의 공식 엔진을 [Wine](https://www.winehq.org/)으로 실행하고, Mac에서 공통 글꼴을 부드럽게 표시합니다.
> 로그인과 업무 처리는 종합정보시스템 자체 화면에서 합니다.

## 동작 원리

윈도우에서는 포털의 '종합정보시스템'을 누르면 런처 서비스(TPLSvc)가 엔진을 이렇게 실행합니다.

```
XPlatform.exe -K 'xui' -X 'https://st.sch.ac.kr/web/SCH.xadl'
```

이 앱은 같은 일을 Mac에서 합니다.

| 윈도우                 | 이 앱 (Mac)                                                     |
| ---------------------- | --------------------------------------------------------------- |
| 엔진 설치 프로그램      | 학교 서버의 공식 설치파일에서 엔진 파일을 그대로 꺼내 Wine 에 설치 |
| TPLSvc 가 엔진 실행     | `xpl.sh` 가 학교가 확인한 접속 주소 한 개를 받아 실행 설정을 쓰고 Wine으로 실행 |
| 윈도우 글꼴(돋움·굴림)  | 나눔고딕의 진한 글씨가 기본입니다. 보통 굵기도 선택할 수 있습니다. 한자와 기호는 백묵 돋움 등으로 이어 그립니다. |

글씨를 부드럽게 표시할 때는 시작 시 학교 HTTPS에서 `SCH.xadl`, `default_typedef.xml`, `Css/Template.css`를 받아 세 파일의 SHA-256을 확인합니다. 확인한 배포본에 한해 사용자 전용 Wine 폴더에 사본을 만들고 [XPLATFORM 글꼴의 안티앨리어싱 옵션](https://docs.tobesoft.com/getting_started_xplatform_ko.pdf#page=242)을 공통 스타일에 추가합니다. 글자 크기와 굵기, 학교 스크립트는 그대로 유지합니다. 화면, 구성 요소, 라이선스, 업무 서비스는 기존 학교 HTTPS 주소에서 불러옵니다. 학교가 파일을 변경하거나 검증에 실패하면 그 실행에서는 자동으로 원래 학교 주소로 시작합니다.

로그인과 메뉴 접근에 쓰는 `gv_UserIp`를 비워 두면 Wine에서 학교의 `ExtCommon.getIPAddress()`가 네트워크 장치 여러 개의 주소를 쉼표로 묶어 반환할 수 있습니다. 1.1.0부터 [학교 실행기](https://st.sch.ac.kr/web/index.jsp)가 돌려준 IPv4 주소 하나를 확인합니다. 페이지 형식이 바뀌었을 때는 해당 HTTPS 연결에 쓰인 로컬 주소 하나로 대체합니다. 주소를 확인하지 못하면 다시 실행할 수 있도록 오류를 표시합니다. 접속 주소와 인증값은 실행기 로그에 남기지 않습니다.

포털 SSO(로그인 한 번으로 바로 들어가기)는 지금은 쓰지 않습니다. 나중에 모바일 앱 등을 만들 때 붙일 예정이며,
`xpl.sh launch "<SSO 전역값>"` 처럼 전역값을 넘기는 기능은 스크립트에 남아 있습니다.

## 필요한 것

- macOS 11 이상 (Intel, Apple Silicon 모두)
- Apple Silicon Mac: Rosetta 2 (없으면 앱이 설치 버튼을 보여 줍니다)
- 첫 설치 때 인터넷 (약 240MB 내려받음), 디스크 여유 공간 약 2GB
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

1. [Wine 11.23 개발판](https://github.com/Gcenx/macOS_Wine_builds/releases/tag/11.23) (기본) 또는 [Wine 11.0 안정판](https://github.com/Gcenx/macOS_Wine_builds/releases/tag/11.0_1) (이전 방식). 실행기가 내려받은 압축 파일의 SHA-256을 검사합니다.
2. 한글 글꼴 나눔고딕·백묵 돋움(앱에 포함)과 글꼴 대체·연결 설정
3. 학교 서버의 `XPLATFORM9.2_SetupEngine_SCH.exe` 에서 엔진 파일 추출 + VC++ 2005 런타임

설치 위치: `~/Library/Application Support/SCHInfo/`

## 팝업에서 글자를 입력할 때마다 깜빡이는 경우

1. 열어 둔 내용을 저장하고 종합정보시스템을 정상 종료합니다.
2. 실행기에서 **팝업 깜빡임 줄이기**를 켭니다. 1.1.2부터 기본으로 켜져 있습니다. ‘설치 시작’이 보이면 한 번 눌러 별도 환경을 준비합니다.
3. 종합정보시스템을 열고 다시 로그인합니다. 한글 입력기나 다른 프로그램과의 호환성 문제가 있으면 종료 후 체크를 해제해 기존 환경으로 돌아갈 수 있습니다.

XPLATFORM의 일부 팝업은 입력할 때마다 투명 창 전체를 다시 그립니다. 새 방식은 [Wine의 Mac 화면 처리 변경](https://github.com/wine-mirror/wine/commit/b77a5f9b6009bbf7b94c225b7abea0d72943df9d)을 이용해 다음 화면을 별도 버퍼에 그린 뒤 표시합니다. 학교가 제공하는 팝업 스크립트나 제출 동작은 변경하지 않습니다.

새 환경은 설치 폴더의 `graphics-11.23/`에 있습니다. 이전 환경의 `wine/`, `prefix/`, 로그인 정보와 캐시는 그대로 두며 새 환경으로 복사하지 않습니다. 두 환경을 동시에 실행할 수 없습니다. ‘Wine 환경 초기화’는 현재 선택한 환경의 엔진과 캐시만 지웁니다.

## 사용법

- **종합정보시스템 실행**을 누르면 종합정보시스템 로그인 화면이 뜹니다. 사용자구분을 고르고 학번·비밀번호로 로그인하세요.
- **앱을 열면 바로 종합정보시스템 실행** (기본 켜짐): Dock 아이콘 한 번으로 로그인 화면까지 열립니다.
- **종합정보시스템 글씨를 진하게 표시**는 기본으로 켜져 있습니다. 끄면 다음 실행부터 보통 굵기로 돌아갑니다. Arial·Tahoma 등으로 지정된 칸의 한글도 선택한 굵기의 나눔고딕으로 표시합니다. Wine이 Mac에 이미 설치된 나눔고딕 모음(TTC)을 등록하면 해당 모음에서도 같은 굵기를 찾습니다. 설정을 바꾼 뒤 Wine을 초기화할 필요가 없습니다.
- **글자 가장자리 부드럽게**는 기본으로 켜져 있습니다. 본문, 표, 버튼 등에서 작은 글자의 계단 현상을 줄입니다. 끄면 다음 실행부터 학교의 원본 화면 설정으로 열립니다. 굵기와 따로 조절할 수 있습니다.
- 실행기를 다시 열어도 사용 중인 종합정보시스템의 설정과 세션을 덮어쓰지 않습니다. 같은 Wine 환경에서는 한 창만 실행합니다.
- 조회·신청·저장·제출·첨부는 학교 화면에서 그대로 진행합니다. 제출 도중 연결이 끊기면 재제출 전에 접수 내역을 확인하세요. 실행기가 제출을 자동으로 반복하지 않습니다.
- 상단 **LMS Dash** 메뉴에서 강의평가, ASP 활동, 수강신청 확인서·시간표를 지원하는 Mac용 LMS Dash로 이동할 수 있습니다. 해당 앱이 설치되어 있어야 하며 화면 이름만 전달합니다.
- **LMS Dash에서 확인서·시간표 열기**를 누르면 수강신청 확인서 화면으로 이동합니다. 수강한 학년도와 학기를 고른 뒤 원하는 문서를 여세요. 단독 앱에서도 같은 조건을 직접 선택할 수 있습니다.
- 종합정보시스템 창 안에서는 ⌘C, ⌘V 같은 Command 조합이 윈도우의 Ctrl 조합처럼 동작합니다.

## 문제 해결

메인 창의 **문제 해결** 메뉴를 쓰세요.

| 증상 | 해결 |
| --- | --- |
| 실행했는데 창이 안 보임 | 10~30초 기다리기. Dock의 Wine 아이콘 확인. 그래도 없으면 '엔진 강제 종료' 후 다시 실행 |
| 메뉴를 누르면 연결이 끊긴다고 나옴 | 1.1.0 이상에서 학교 계정으로 다시 로그인하세요. 사용 중 네트워크가 바뀌었거나 다른 곳에서 같은 계정에 접속한 경우에도 재로그인이 필요할 수 있습니다. |
| 학교 서버에서 접속 주소를 확인하지 못함 | 학교 서버 접속 또는 네트워크 상태를 확인하고 다시 실행하세요. 계정 정보 입력 전에 주소를 확인합니다. |
| OZ 확인서·시간표에 ‘조회된 데이터가 없습니다’가 뜸 | 원래 수강신청 확인서 화면으로 돌아가 학년도와 학기를 확인하세요. 계절학기를 수강하지 않았다면 하계는 1학기, 동계는 2학기로 바꾼 뒤 문서를 다시 여세요. |
| 작은 글씨가 울퉁불퉁하거나 뭉쳐 보임 | **글자 가장자리 부드럽게**를 켜고 종합정보시스템을 닫았다가 다시 여세요. 글씨가 너무 진하면 **종합정보시스템 글씨를 진하게 표시**를 끄세요. |
| 글꼴 설정을 바꾼 뒤 특정 화면이 안 열림 | **글자 가장자리 부드럽게**를 끄고 종합정보시스템을 다시 열면 학교 원본 주소로 실행합니다. |
| 학교가 엔진을 업데이트함 | 'Wine 환경 초기화…' (엔진 설치파일도 새로 받습니다) |
| 원인을 알고 싶음 | '로그 파일 보기'에서 선택한 환경의 `xpl.log` 확인 |

XPLATFORM 자체 로그는 선택한 환경 폴더 아래의 `prefix/drive_c/users/<사용자>/AppData/LocalLow/TOBESOFT/XPLATFORM/9.2/XPLATFORM_.log` 에 있습니다.

## 알려진 제한

- 증명서 출력 같은 리포트 화면(OZ Report)이나 ActiveX를 쓰는 일부 화면은 Wine에서 동작하지 않을 수 있습니다.
- 한글 입력은 macOS 입력기로 되지만, 조합 중인 글자 표시가 어색할 수 있습니다.
- 로그인 안내문이나 제목처럼 개별 화면이 글꼴을 직접 지정하면 공통 스타일이 적용되지 않을 수 있습니다. 나눔고딕은 윈도우의 돋움·굴림과 모양과 폭에 차이가 있습니다.
- 표의 고정된 칸과 입력 위치를 유지하기 위해 Wine의 화면 배율은 바꾸지 않습니다. Retina 화면에서는 확대된 글씨가 다소 흐릴 수 있습니다.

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
- `tools/font-test`의 위아래 두 줄에서 8~9pt 본문과 굵은 글씨를 원본(왼쪽)과 부드럽게 표시한 결과(오른쪽)로 비교할 수 있습니다. 표, 입력칸, 영문 글꼴, 한자와 기호도 함께 확인합니다.
- `bash tools/test-launcher.sh`로 접속 주소 검증, 설정 복구, 중복 실행 방지 등을 독립된 환경에서 병렬로 확인합니다.
- macOS에서는 위 명령으로 글꼴 설정 네 조합과 보고서 바로가기도 검사합니다. 창 배치와 접근성 설명 검사는 그래픽 세션이 있을 때 실행합니다. Swift 검사만 하려면 `bash tools/launcher-test/test-ui.sh`를 실행하세요.
- 실제 엔진 설치 후 `python3 tools/transaction-test/run.py`로 [로컬 통신 시험](tools/transaction-test/README.md)을 실행할 수 있습니다. 두 가지 전송 형식으로 세션, 조회, 더미 제출과 한글 파일 첨부를 확인합니다. 실제 학사 시스템의 접수 여부나 개별 메뉴 권한을 시험하지 않습니다.
- [팝업 시험](tools/popup-test/README.md)은 계정 없이 입력란과 버튼이 바뀔 때 창 활성화·그리기 요청·종료를 확인합니다. 화면의 순간적인 깜빡임을 픽셀로 판정하지는 않습니다.

## 개발자용

```
build.sh                       macOS 앱 빌드 (--install, --dmg)
mac/Info.plist
mac/Sources/                   Swift(AppKit) 런처: 상태 표시 · 설치 · 실행
mac/Resources/xpl.sh           Wine 설치 · 엔진 추출 · 글꼴 설정 · 실행 (bash 3.2 호환)
mac/Resources/fonts/           나눔고딕 (SIL OFL 1.1), 백묵 돋움 (Baekmuk License)
mac/Icon/AppIcon.png           tools/make_icon.py 로 생성
tools/popup-test/              입력 및 마우스 상태 변경 시 추가 창 갱신 시험
tools/font-test/               글꼴 테스트 화면(XPLATFORM 폼)과 윈도우 기준 캡처 스크립트
tools/linux-wine-test/         Docker(Linux Wine)로 xpl.sh · 글꼴 테스트 검증
.github/workflows/             macOS 빌드(DMG → Releases latest), macOS Wine 실행 테스트
```

실행기 스크립트에서도 `XPL_GRAPHICS=buffered`나 `XPL_GRAPHICS=classic`으로 표시 방식을 선택할 수 있습니다. 독립 환경에서 `XPL_PREFIX` 또는 `XPL_WINE`을 직접 지정한 시험에는 기본적으로 기존 폴더 구조를 사용합니다.

학교의 정적 파일이 바뀌면 `mac/Resources/xpl.sh`의 `prepare_smooth_fonts`에서 새 원본의 경로와 스크립트, 글꼴 선언을 검토한 뒤 해시를 갱신합니다. 원본 실행과 비교할 때는 `XPL_FONT_SMOOTHING=off`를 사용합니다. `XPL_XADL`로 지정한 별도 테스트 화면에는 학교용 스타일 변환을 적용하지 않습니다.

Linux Wine으로 검증하기 (Docker):

```bash
docker build -t sch-winetest tools/linux-wine-test
```

```bash
docker run --rm -v "$PWD:/src" -v "$PWD/out:/out" sch-winetest bash /src/tools/linux-wine-test/run.sh
```

`out/` 에 화면 캡처(`launch-*.png`, `fonttest.png`)와 로그가 저장됩니다.
