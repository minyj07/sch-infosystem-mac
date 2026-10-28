# 순천향 종합정보시스템 — 비공식 데스크톱 앱

윈도우에서만 돌아가는 순천향대학교 종합정보시스템(TOBESOFT XPLATFORM 9.2)을 **새 디자인의 Windows·macOS 앱**으로 쓰는 개인 프로젝트입니다.
학교 공식 앱이 아닙니다. 같은 개발자의 [LMS Dash](https://github.com/minyj07/LMS-Dash)(e-class 대시보드)와 **같은 구조·디자인**으로 만들어, 나중에 두 앱을 하나로 합칠 수 있게 했습니다.

> 데스크톱 앱(`desktop/`)이 이 저장소의 본체입니다. 예전에 만든 "엔진을 Wine 으로 Mac 에서 돌리는 실행기"(`mac/`, `build.sh`)는 그대로 두었지만 더 손대지 않습니다.

## 주요 기능

- **앱 자체 로그인 화면** (사용자구분 · 학번 · 비밀번호, 자동 로그인) — 포털이나 XPLATFORM 엔진 설치 없이 바로 로그인
  - 원래 프로그램과 같은 순서로 서버에 묻습니다: 비밀번호 오류 횟수 → 로그인 → 추가인증(SMS) 필요 여부 → 세션 키·중복 로그인 → 권한 목록
  - 추가인증이 필요한 계정은 앱 안에서 6자리 인증번호를 입력합니다. 같은 계정이 다른 곳에 로그인되어 있으면 알려 주고 끊을 수 있습니다
  - 자동 로그인을 켜면 비밀번호가 Windows 계정(DPAPI) / macOS 키체인으로 암호화되어 이 PC 에만 저장되고, 세션이 끊어지면 조용히 다시 로그인합니다
- **홈**: 자주 쓰는 화면(서버의 마이메뉴 + 최근 연 화면), 분류별 메뉴, 학사 일정 달력, 공지
- **전체 메뉴**: 내 계정에 보이는 메뉴 트리 전부 — 이름으로 찾기, 분류 칩. `Ctrl+K`(맥 `⌘K`)로 어디서든 화면 이름을 쳐서 바로 열기
- **모든 화면을 새 디자인으로 — 자동 변환 화면**: 메뉴의 화면을 열면 학교 서버에서 그 화면의 정의 파일(.xfdl)을 받아 조회조건·표·상세 정보로 다시 그리고, 원래 화면이 보내던 것과 같은 조회 요청을 보냅니다 (`shared/src/xfdl`). 그래서 메뉴에 있는 화면은 모두 열립니다.
  - 공통코드(학기 등 콤보 목록)와 "현재 학기" 같은 초기값도 원래 스크립트에서 읽어 채웁니다
  - 지금은 **조회(읽기)만** 자동으로 합니다. 신청·저장·출력 버튼은 보이지만 동작하지 않습니다 (아래 '다음 작업')
  - 화면마다 ☆ 로 서버의 마이메뉴에 넣고 뺄 수 있고, 🐞 로 원본 화면의 호출 계획을 볼 수 있습니다
- **열린 화면 탭**: 원래 프로그램처럼 화면을 여러 개(최대 15개) 열어 두고 오갑니다. 입력한 조건과 조회 결과가 탭마다 남습니다. `Ctrl+W` 로 닫기, `F5` 로 다시 조회
- **세션**: 제목 표시줄에 남은 시간(2시간), 누르면 연장. 서버 요청을 보낼 때마다 다시 2시간. 창을 닫으면 세션을 반납합니다(설정에서 끌 수 있음)
- 라이트/다크 테마, 표 밀도, `Ctrl +/−/0` 화면 확대 — LMS Dash 와 같은 움직임([MOTION.md](MOTION.md))

## 설치 / 실행

- **Windows**: `SCHInfo-Setup-<버전>.exe`(설치판) 또는 `SCHInfo-<버전>-portable.exe`. "Windows의 PC 보호" 창이 뜨면 **추가 정보 → 실행**.
- **macOS**: Apple 칩 `SCHInfo-<버전>-mac-arm64.dmg`, Intel `SCHInfo-<버전>-mac-x64.dmg`. 임시(ad-hoc) 서명만 되어 있어 처음 열 때 시스템 설정 → 개인정보 보호 및 보안 → **그래도 열기**.
- 설치 파일은 GitHub Actions 의 **Desktop build** 워크플로(Artifacts)에서 받습니다. 아직 Releases 공개·자동 업데이트는 없습니다.

## 동작 방식

```
[앱 로그인 화면] 사용자구분·학번·비밀번호
     │  원래 프로그램과 같은 XML 데이터셋 요청 (XPLATFORM 규격)
     ▼
st.sch.ac.kr/web/cpj/login.xpl → 세션 쿠키 (앱 전용 쿠키 저장소)
     ├─ cpj/standard.xpl : 메뉴 트리, 마이메뉴, 메뉴 허용 검사, 공통코드, 홈 공지·학사 일정
     ├─ upj·gpj·tpj·… /standard.xpl : 각 화면의 조회 (화면 정의에서 읽은 처리 ID·데이터셋으로)
     └─ web/<경로>/<화면>.xfdl : 화면 정의 파일 (공개, 로그인 불필요)
```

- 종합정보시스템 서버는 TOBESOFT XPLATFORM 의 **데이터셋 XML**(`<Root xmlns="http://www.tobesoft.com/platform/dataset">`)을 주고받습니다. 원래 엔진은 압축한 이진 형식을 쓰지만 서버는 평문 XML 도 받습니다 (2026-10 확인: 로그인 없이 되는 사용자구분·공통코드 조회로 검증). 자체 XML 파서(`shared/src/xplatform/xml.ts`)를 써서 Node·브라우저·React Native 어디서나 같은 코드가 돕니다.
- 원래 화면들의 공통 함수 `gfn_Transaction`(처리 ID + 데이터셋) 과 `gfn_CommTransaction`(공통 서비스: `IN_DATASET_LIST`/`OUT_DATASET_LIST`) 이 만드는 요청을 그대로 만듭니다 (`shared/src/xplatform/client.ts`).
- **화면 정의 엔진** (`shared/src/xfdl`): .xfdl 의 구성 요소 좌표로 레이블↔입력칸, 소제목↔표를 짝짓고, 스크립트에서 `gfn_Transaction` 호출과 `DS_X.setColumn(…)` 을 읽어 '조회' 가 어떤 값을 보내는지 계획을 세웁니다. 스크립트를 실행하지는 않습니다 — 값이 입력칸·전역값(학번 등)·고정값 중 어디서 오는지만 읽습니다. 콜백이 입력칸에 넣는 값(현재 학기)도 흉내 냅니다. 읽기로 보이지 않는 호출(저장·삭제·신청·출력)은 보내지 않습니다.
- 메뉴를 열기 전에 원래 프로그램처럼 허용 검사(교내 전산망 전용 화면)를 하고 접근 이력을 남깁니다.
- 로그인 세션은 Electron 세션 파티션(`persist:infosys`)의 쿠키 저장소에 있고, 로그아웃·창 닫기 때 서버에 세션 키를 반납하고 쿠키를 지웁니다. 요청은 `*.sch.ac.kr` 로만 보냅니다.

데이터 저장 위치: `%APPDATA%\SCH Info` (설정, 로그, 암호화된 비밀번호) — macOS 는 `~/Library/Application Support/SCH Info`

## 개발

요구사항: Node.js 22.12 이상

```bash
cd desktop
npm install
npm run dev          # Electron 개발 실행 (핫 리로드, F12 = 개발자 도구)
npm run web          # UI 만 브라우저에서 보기 (데모 데이터, http://localhost:5199, ?login 붙이면 로그인 화면, 비밀번호 sms = 추가인증, wrong = 실패)
npm test             # 단위 테스트 (SCH_FORMS_DIR=<xfdl 폴더> 를 주면 실제 화면 파일 전부로 엔진 검사)
npm run typecheck
npm run dist         # 설치판 + 포터블 exe → desktop/dist/
npm run dist:mac     # macOS dmg (macOS 에서만)
```

개발·테스트용으로 별도 데이터 폴더로 실행: `SCH_INFO_USER_DATA=<폴더> npm run dev`.

### 폴더 구조

```
potal/
├─ .github/workflows/desktop-build.yml   # Windows exe · macOS dmg 빌드 (Artifacts)
├─ shared/src/            # 플랫폼 독립 코드 (데스크톱·모바일 공용, Electron/Node/DOM API 없음)
│  ├─ xplatform/          #   XPLATFORM 데이터셋 XML(dataset.ts, xml.ts), 서비스 주소(services.ts), 호출(client.ts)
│  ├─ infosys/            #   로그인 절차(auth.ts), 메뉴(menu.ts), 홈(home.ts), 공통코드(common.ts), 모델(types.ts)
│  ├─ xfdl/               #   화면 정의 엔진: parse(읽기) → analyze(스크립트) → layout(화면 명세) → runtime(실행)
│  ├─ demo-data.ts        #   브라우저 미리보기·테스트용 데모 자료
│  ├─ motion.ts           #   화면 움직임 값 (LMS Dash 와 같은 파일, MOTION.md)
│  └─ format.ts, util.ts, about.ts
├─ desktop/               # Windows·macOS 앱 (Electron + React + TypeScript, electron-vite)
│  ├─ src/main/           #   메인 프로세스: 학교 서버 HTTP(session.ts), 로그인·세션·메뉴·설정(controller.ts), 비밀번호 저장(credentials.ts)
│  ├─ src/preload/        #   화면 ↔ 메인 연결 (contextBridge)
│  ├─ src/common/         #   IPC 계약(ipc.ts), 입력 확인(validate.ts)
│  ├─ src/renderer/src/   #   화면 (React): App.tsx, pages/(Login·Home·Menus·Work·FormPage·Settings), components.tsx
│  │                      #   styles.css = LMS Dash 와 같은 바탕(토큰·공통 요소·움직임), app.css = 이 앱 고유
│  ├─ test/               #   단위 테스트 (shared/ 포함, vitest)
│  └─ scripts/            #   아이콘 생성(make-icon.mjs), 오픈소스 안내문(third-party-notices.mjs)
├─ mac/, build.sh, tools/ # 옛 방식: XPLATFORM 엔진을 Wine 으로 Mac 에서 돌리는 실행기 (보관)
└─ MOTION.md              # 화면 움직임 원칙·값·패턴 (LMS Dash 와 공유)
```

### LMS Dash 와 합치기

두 앱은 같은 틀(electron-vite, `@shared/*`, `common/ipc.ts` 의 `AppApi`·`AppState`, `renderer/src/App.tsx` 의 `Page`·`navigate`·`pageTransition`, `styles.css` 토큰)을 씁니다. 합칠 때는:

1. `shared/src/{xplatform,infosys,xfdl}` 를 LMS Dash 의 `shared/src` 로 옮긴다 (의존하는 것이 없다).
2. `desktop/src/main/{session,controller,credentials}.ts` 의 종합정보시스템 부분을 LMS Dash 메인에 모듈로 넣고, `common/ipc.ts` 의 `AppApi` 항목(`login`·`transaction`·`fetchForm`·`openMenu` …)을 더한다.
3. `renderer/src/pages/{Home,Menus,Work,FormPage}.tsx` 와 `app.css` 를 가져가고, 사이드바에 "종합정보" 메뉴를 더한다. 로그인은 학교 SSO(LMS Dash) 와 종합정보시스템 자체 로그인이 다르므로 둘 다 둔다.

## macOS 앱

데스크톱 앱은 macOS 에서도 동작합니다 (LMS Dash 와 같은 electron-builder 설정: 칩별 dmg, 임시 서명). 맥 전용 처리(메뉴 막대의 ⌘C/⌘V/⌘Q, 창 왼쪽 위 신호등 자리)도 같습니다. 실제 맥에서의 실행은 GitHub Actions 의 macOS 작업으로 빌드만 확인했고, 손으로는 아직 확인하지 않았습니다.

## 다음 작업

- **신청·저장 화면**: 자동 변환 화면은 조회만 합니다. 휴학·수강·장학·생활관 신청처럼 저장하는 화면은 원래 스크립트의 검증 로직까지 옮겨야 하므로 화면마다 손으로 만든 네이티브 화면(`pages/native/`)으로 하나씩 — 성적·학적·시간표처럼 많이 쓰는 조회 화면도 더 보기 좋게 네이티브로.
- **끼워 넣은 화면(Div url)**: 학생 검색·학과 선택 같은 공통 조각(`upj_com_comp::DivStdNoSh.xfdl` 등)이 조회조건에 끼워져 있는 화면은 그 조각의 입력칸을 아직 그리지 않습니다 (디버그 패널에 표시됨).
- **출력물(증명서·성적표)**: OZ Report 뷰어(자바 애플릿)라 앱에서 열 수 없습니다. 학교 서버가 PDF 를 주는지 확인 뒤 결정.
- **수강신청(sugang)**: NetFUNNEL 대기열이 붙어 있어 따로 봐야 합니다.
- 실제 계정으로 로그인·메뉴·조회를 확인하기 (개발 중에는 로그인 없이 되는 호출만 검증했음). 서버가 거부하면 `%APPDATA%\SCH Info\logs\main.log` 와 화면의 🐞 패널로 원인을 봅니다.
- 모바일 앱(Expo / React Native): `shared/` 는 그대로 쓰고, 화면만 LMS Dash `mobile/` 의 방식(탭 + 스택, WebView 없이 RN fetch)으로.
- 릴리스·자동 업데이트: LMS Dash 의 release 스크립트·서명 방식을 가져오면 됩니다.

## 알려진 제한

- 종합정보시스템과 관계없는 비공식 앱이며, 학교가 비공식 프로그램 사용을 제한할 수 있습니다. 본인 계정으로만 쓰세요.
- 자동 변환 화면의 조회 조건을 스크립트에서 못 읽은 경우(함수 호출로 계산하는 값 등) 그 값은 비워 보냅니다. 디버그 패널의 "자동으로 못 채운 값"에서 확인할 수 있습니다.
- 그리드의 계산 열(expr)·합계 줄·셀 병합은 표시하지 않습니다.

## 글꼴·라이선스

앱 글꼴은 시스템 글꼴(Pretendard 가 있으면 그것, 없으면 Segoe UI·Malgun Gothic·Apple SD Gothic Neo)을 씁니다. 오픈소스 패키지의 라이선스 안내는 설정 → 정보 → 오픈소스 라이선스. 옛 Wine 실행기의 글꼴 라이선스는 `mac/Resources/fonts/`.
