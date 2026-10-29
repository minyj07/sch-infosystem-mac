# 순천향 종합정보시스템 — 비공식 데스크톱·모바일 앱

윈도우에서만 돌아가는 순천향대학교 종합정보시스템(TOBESOFT XPLATFORM 9.2)을 **새 디자인의 Windows·macOS 앱**(`desktop/`)과 **Android·iPhone 앱**(`mobile/`)으로 쓰는 개인 프로젝트입니다.
학교 공식 앱이 아닙니다. 같은 개발자의 [LMS Dash](https://github.com/minyj07/LMS-Dash)(e-class 대시보드)와 **같은 구조·디자인**(desktop/ + mobile/ + shared/)으로 만들어, 나중에 두 앱을 하나로 합칠 수 있게 했습니다.

> 데스크톱 앱(`desktop/`)과 모바일 앱(`mobile/`)이 이 저장소의 본체입니다. 예전에 만든 "엔진을 Wine 으로 Mac 에서 돌리는 실행기"(`mac/`, `build.sh`)는 그대로 두었지만 더 손대지 않습니다.

> **2026-10-29 · LMS Dash 에 합쳐졌습니다.** 이 저장소의 `shared/src/{xplatform,infosys,xfdl}`, 데스크톱 메인·화면, 모바일 화면을 [LMS Dash](https://github.com/minyj07/SCH-lms-dash) 로 옮겨(데스크톱 사이드바 '종합정보', 모바일 '종합정보' 탭, `desktop/src/*/infosys`, `mobile/src/infosys`) e-class 와 종합정보시스템을 한 앱에서 씁니다. 앞으로의 개발은 그쪽에서 하고, 이 저장소는 원본·참고용으로 둡니다 (아래 '[LMS Dash 와 합치기](#lms-dash-와-합치기)' 의 계획이 그대로 적용됨).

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
                     # desktop/.local/sch-forms/ 에 학교 서버의 .xfdl 을 upj/ugr/objm/UgsStdGrdProc__.xfdl 처럼 두면 (또는 SCH_FORMS_DIR)
                     # 메뉴에 '실제 화면 (개발용)' 이 생기고, 화면이 정의한 컬럼으로 만든 가짜 행으로 모양을 확인할 수 있다
npm test             # 단위 테스트 (SCH_FORMS_DIR=<xfdl 폴더> 를 주면 실제 화면 파일 전부로 엔진 검사)
npm run typecheck
npm run dist         # 설치판 + 포터블 exe → desktop/dist/
npm run dist:mac     # macOS dmg (macOS 에서만)
```

개발·테스트용으로 별도 데이터 폴더로 실행: `SCH_INFO_USER_DATA=<폴더> npm run dev`.

### 폴더 구조

```
potal/
├─ .github/workflows/     # desktop-build.yml: Windows exe · macOS dmg, android.yml: 모바일 검사·테스트용 APK (Artifacts)
├─ shared/src/            # 플랫폼 독립 코드 (데스크톱·모바일 공용, Electron/Node/DOM/React Native API 없음)
│  ├─ xplatform/          #   XPLATFORM 데이터셋 XML(dataset.ts, xml.ts), 서비스 주소(services.ts), 호출(client.ts)
│  ├─ infosys/            #   로그인 절차(auth.ts), 메뉴(menu.ts), 홈(home.ts), 공통코드(common.ts), 모델(types.ts)
│  ├─ xfdl/               #   화면 정의 엔진: parse(읽기) → analyze(스크립트) → layout(화면 명세) → runtime(실행) → view(표 셀·카드 줄·칸 표시)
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
├─ mobile/                # Android·iPhone 앱 (Expo / React Native) — 아래 '모바일 앱' 참고, LMS Dash mobile/ 과 같은 구조
│  ├─ src/                #   App.tsx(탭 + 스택), controller.ts(상태·로그인·세션·메뉴), backend.ts(RN fetch), demo-backend.ts(웹 미리보기)
│  ├─ src/screens/        #   Login · Home · Menus · Settings · FormScreen(자동 변환 화면) · Licenses
│  ├─ src/ui/             #   공용 UI 요소(components.tsx), 입력칸(fields.tsx), 화면 틀(Screen·StackScreen)
│  ├─ src/form/           #   useFormUnit.ts — 화면 정의 → 명세 → 공통코드 → 조회 (데스크톱 FormPage 와 같은 순서)
│  ├─ test/               #   순수 로직 테스트 (설정, 데모 서버)
│  └─ scripts/            #   아이콘 생성, 오픈소스 안내문
├─ mac/, build.sh, tools/ # 옛 방식: XPLATFORM 엔진을 Wine 으로 Mac 에서 돌리는 실행기 (보관)
└─ MOTION.md              # 화면 움직임 원칙·값·패턴 (LMS Dash 와 공유)
```

### LMS Dash 와 합치기

두 앱은 같은 틀(electron-vite, `@shared/*`, `common/ipc.ts` 의 `AppApi`·`AppState`, `renderer/src/App.tsx` 의 `Page`·`navigate`·`pageTransition`, `styles.css` 토큰, 모바일은 Expo + 탭/스택 `App.tsx`·`controller.ts`·`ui/components.tsx`·`motion.tsx`)을 씁니다. 합칠 때는:

1. `shared/src/{xplatform,infosys,xfdl}` 를 LMS Dash 의 `shared/src` 로 옮긴다 (의존하는 것이 없다).
2. `desktop/src/main/{session,controller,credentials}.ts` 의 종합정보시스템 부분을 LMS Dash 메인에 모듈로 넣고, `common/ipc.ts` 의 `AppApi` 항목(`login`·`transaction`·`fetchForm`·`openMenu` …)을 더한다.
3. `renderer/src/pages/{Home,Menus,Work,FormPage}.tsx` 와 `app.css` 를 가져가고, 사이드바에 "종합정보" 메뉴를 더한다. 로그인은 학교 SSO(LMS Dash) 와 종합정보시스템 자체 로그인이 다르므로 둘 다 둔다.
4. 모바일은 `mobile/src/{controller,backend}.ts` 를 LMS Dash mobile 의 Controller 옆에 두고, `screens/{Menus,FormScreen}.tsx`·`form/useFormUnit.ts`·`ui/fields.tsx` 를 가져가 탭 하나("종합정보")를 더한다. `ui/components.tsx`·`motion.tsx`·`theme.ts` 는 같은 파일이라 그대로.

## macOS 앱

데스크톱 앱은 macOS 에서도 동작합니다 (LMS Dash 와 같은 electron-builder 설정: 칩별 dmg, 임시 서명). 맥 전용 처리(메뉴 막대의 ⌘C/⌘V/⌘Q, 창 왼쪽 위 신호등 자리)도 같습니다. 실제 맥에서의 실행은 GitHub Actions 의 macOS 작업으로 빌드만 확인했고, 손으로는 아직 확인하지 않았습니다.

## 모바일 앱 (Android · iPhone)

`mobile/` 은 같은 기능을 휴대폰에서 쓰는 앱입니다 (Expo SDK 57 / React Native). 서버 통신·로그인 절차·화면 정의 엔진은 데스크톱과 같은 `shared/` 를 그대로 쓰고, LMS Dash 의 `mobile/` 과 같은 틀(탭 + 스택, `controller.ts`, `ui/components.tsx`, `motion.tsx`, 색)로 만들어 나중에 합칠 수 있습니다.

- **로그인**: 데스크톱과 같은 요청을 React Native 의 `fetch` 로 보냅니다 (WebView 없음). 세션 쿠키는 기기의 쿠키 저장소에 남고, 요청은 `*.sch.ac.kr` 로만 보냅니다. 자동 로그인을 켜면 비밀번호를 Android Keystore / iOS 키체인으로 암호화해 휴대폰에만 저장하고, 세션이 끊어지면(2시간) 조용히 다시 로그인합니다. 추가인증(SMS)도 앱 안에서.
- **홈 · 전체 메뉴 · 설정** 탭: 자주 쓰는 화면(마이메뉴 + 최근), 분류별 메뉴, 학사 일정, 공지 / 이름으로 찾기·분류 칩 / 테마·자동 로그인·로그아웃.
- **자동 변환 화면**: 메뉴의 화면을 열면 화면 정의(.xfdl)를 받아 휴대폰에 맞게 그립니다. 조회 조건은 칸 하나씩 세로로(고르기는 아래에서 올라오는 목록), 조회 결과 **표는 기본으로 카드 보기**(한 건 = 카드 하나, 머리글이 레이블로, 여러 줄 표는 "이수조건 · 교양 공통"처럼 줄 제목을 붙임)이고, '표' 로 바꾸면 원래 모양대로 옆으로 넘기며 봅니다 (태블릿·가로 화면은 표가 기본). 상세 칸·진행 막대·안내 글·☆ 마이메뉴·🐞 디버그는 데스크톱과 같습니다. 조회만 되고 신청·저장은 아직입니다.
- 표·칸을 그리는 계산(`shared/src/xfdl/view.ts`: 숨긴 열, 숫자 정렬, 콤보 이름, 카드 줄)은 데스크톱 표와 같은 코드입니다.

```bash
cd mobile
npm install
npm run web          # 브라우저 미리보기 (데모 데이터, http://localhost:5198, ?login 붙이면 로그인 화면 — 비밀번호 sms = 추가인증, wrong = 실패)
npm run android      # USB 로 연결한 휴대폰·에뮬레이터에서 실행 (Android Studio 필요)
npm test             # 순수 로직 테스트
npm run typecheck
```

- **테스트용 APK**: 저장소의 **Actions → Android → Run workflow** 로 만들어 Artifacts 에서 받습니다 (`.github/workflows/android.yml`, 서명 키 Secrets 가 없으면 디버그 키). 정식 릴리스·자동 업데이트·OTA 는 LMS Dash 의 방식을 가져오면 됩니다 (아래 '다음 작업').
- iPhone 은 Expo 설정(`app.config.js`)만 되어 있고 실제 기기에서는 아직 확인하지 않았습니다.

## 자동 변환 화면이 그리는 것

화면 정의(.xfdl)를 `shared/src/xfdl` 이 읽어 새 모습으로 그린다. 원래 화면의 요소는 이렇게 바뀐다.

- **표(Grid)**: 자식 `<Formats>` 와 `formats` 속성 모두 읽고, 머리글 여러 줄(rowspan·colspan), 한 건이 여러 줄인 표(이수조건/이수학점…), 너비 0 인 열 숨김, `expr:currow+1` 줄 번호, 콤보·체크·날짜 표시를 그대로 그린다. 콜백이 `formatid` 를 데이터로 바꾸는 화면(학생 구분별 열)도 따라간다.
- **상세 칸**: 입력 요소와 **바인딩된 Static**(`sta_WFDA_B`)을 레이블(왼쪽·위의 짧은 글)과 짝지어 보여 준다. 레이블 글자가 데이터에서 오면(`sta_WFDA_labelB` + 바인딩) 그것도 따른다. 줄·열 레이블이 모두 있는 칸 격자(봉사학습 이수기준/이수내역 × 사전교육/평가교육…)는 표로 그린다.
- **진행 막대(ProgressBar)**: `pos`·`max` 바인딩이 있으면 현재/최대·백분율 막대로.
- **안내 글**: `※`로 시작하거나 긴 Static 은 잇달아 한 상자로 묶는다. 보이지 않는 Div·PopupDiv 안의 것은 그리지 않는다.
- **콜백 대입**: 호출 뒤 콜백이 `X.value|text|formatid = …` 로 넣는 값 중 데이터에서 오는 것(getColumn, 이어 붙이기)만 흉내 낸다. 조건에 따라 다른 고정 글자는 흉내 내지 않는다 (`layout.ts` 의 `after`).
- **제목**: 화면 파일의 titletext 는 다른 화면을 복사한 채 남은 것이 많아(졸업진도 화면에 "장학이력상세조회") 메뉴 이름을 쓴다. 원본 제목은 디버그(🐞) 상자에.
- 바인딩은 경로(`divMain.divA.edX`)로 맞춘다 — 같은 id(Edit01)가 여러 Div·탭에 있는 화면이 많다. 없는 데이터셋을 가리키는 바인딩은 무시.

## 다음 작업

- **신청·저장 화면**: 자동 변환 화면은 조회만 합니다. 휴학·수강·장학·생활관 신청처럼 저장하는 화면은 원래 스크립트의 검증 로직까지 옮겨야 하므로 화면마다 손으로 만든 네이티브 화면(`pages/native/`)으로 하나씩 — 성적·학적·시간표처럼 많이 쓰는 조회 화면도 더 보기 좋게 네이티브로.
- **끼워 넣은 화면(Div url)**: 학생 검색·학과 선택 같은 공통 조각(`upj_com_comp::DivStdNoSh.xfdl` 등)이 조회조건에 끼워져 있는 화면은 그 조각의 입력칸을 아직 그리지 않습니다 (디버그 패널에 표시됨).
- **출력물(증명서·성적표)**: OZ Report 뷰어(자바 애플릿)라 앱에서 열 수 없습니다. 학교 서버가 PDF 를 주는지 확인 뒤 결정.
- **수강신청(sugang)**: NetFUNNEL 대기열이 붙어 있어 따로 봐야 합니다.
- 실제 계정으로 조회가 되는지 확인하기 (2026-10-28: 로그인·메뉴는 되지만 조회가 안 된다는 보고 → 조회 계획 엔진을 고침: 처리 ID 의 동사로 읽기/쓰기 판별, 지역 변수·매개변수·`parent.X`·Div 안 입력칸 값 풀기, 끼워 넣은 화면 지원, 모듈별 기본 서버. 실제 화면 110개 기준 조회 요청을 찾은 화면 41 → 84개). 메인 프로세스가 서버 호출마다 처리 ID·데이터셋·행 수·서버 메시지를 `%APPDATA%\SCH Info\logs\main.log` 에 적으므로(값은 적지 않음) 안 되는 화면이 있으면 그 로그와 화면의 🐞 패널로 원인을 봅니다.
  - 창 없이 돌려 보는 진단: `SCH_INFO_USER_DATA=<임시 폴더> SCH_INFO_DIAG=1 SCH_INFO_DIAG_MENUS=<메뉴 코드,…> npx electron-vite dev` (`desktop/src/main/diag.ts`). 자동 로그인을 쓰려면 실제 앱 폴더의 `credentials.json` 과 `Local State` 를 임시 폴더에 복사합니다. 결과는 `<임시 폴더>/logs/diag.log`.
- **LMS Dash 와 로그인 연동 (포털 SSO)**: 종합정보시스템에는 비밀번호 없이 포털 SSO 로 들어오는 길이 이미 있습니다 — 원래 프로그램은 포털이 넘긴 `gv_SsoId`·`gv_SsoEcd` 로 `frame/SsoLogin.xfdl` 을 띄워 `cpj/ssoLogin.xpl`(ncFieldMap: `SSO_ID`) → `COMFRAME_pSearchEnhAuthYnSso` → `COMFRAME_pGetStEcdKeySso`(`SSO_ECD`, `PASSWD`=sso) 순서로 로그인합니다. LMS Dash 는 학교 SSO(sso.sch.ac.kr) 세션을 이미 갖고 있으므로, 그 세션으로 포털의 "종합정보시스템" 메뉴가 실행기(TPLSvc)에 넘기는 값(gv_SsoId·gv_SsoEcd)을 받아 오면 이 앱도 비밀번호 없이 로그인할 수 있습니다. 실행기 페이지 `https://st.sch.ac.kr/web/index.jsp` 는 (Windows 브라우저로 열면) 본문에 `var strGlobalvalue = "gv_UserDiv=,gv_SsoId=…,gv_formUrl=,gv_UserIp=…,gv_SsoEcd=…"` 를 넣어 `newlauncher.js` 가 실행기(TPLSvc, 127.0.0.1:7895 `/launcher/xplatform`)에 넘기는 구조입니다 (2026-10-28 확인 — 포털을 거치지 않으면 두 값이 비어 있음). 그러므로 ① LMS Dash 의 SSO 세션(숨김 창)으로 포털에 들어가 "종합정보시스템" 메뉴가 여는 주소로 이동하고, ② 도착한 `index.jsp` 본문에서 `gv_SsoId`·`gv_SsoEcd` 를 읽은 뒤, ③ `shared/src/infosys/auth.ts` 에 더할 `beginSsoLogin(ssoId, ssoEcd)` 로 로그인하면 됩니다. 포털의 로그인 전 첫 화면에는 `https://st.sch.ac.kr` 링크만 있으므로(①의 실제 메뉴 주소는 로그인한 포털에서 확인) 이 부분은 계정으로 포털에 들어가 봐야 합니다. 합칠 때는 LMS Dash 의 로그인 세션 하나로 두 시스템을 쓰게 합니다.
- 모바일 앱: 실제 휴대폰에서 로그인·조회 확인 (지금은 웹 미리보기와 타입 검사·테스트까지). 자동 변환 화면의 조회 조건 중 날짜 칸은 글자 입력이라 달력 고르기로 바꾸면 더 편합니다.
- 릴리스·자동 업데이트: LMS Dash 의 release 스크립트·서명 방식(데스크톱 release.yml, 모바일 android.yml 의 릴리스·OTA 부분)을 가져오면 됩니다.

## 알려진 제한

- 종합정보시스템과 관계없는 비공식 앱이며, 학교가 비공식 프로그램 사용을 제한할 수 있습니다. 본인 계정으로만 쓰세요.
- 자동 변환 화면의 조회 조건을 스크립트에서 못 읽은 경우(함수 호출로 계산하는 값 등) 그 값은 비워 보냅니다. 디버그 패널의 "자동으로 못 채운 값"에서 확인할 수 있습니다.
- 그리드의 계산 열(expr)·합계 줄·셀 병합은 표시하지 않습니다.

## 글꼴·라이선스

앱 글꼴은 시스템 글꼴(Pretendard 가 있으면 그것, 없으면 Segoe UI·Malgun Gothic·Apple SD Gothic Neo)을 씁니다. 오픈소스 패키지의 라이선스 안내는 설정 → 정보 → 오픈소스 라이선스. 옛 Wine 실행기의 글꼴 라이선스는 `mac/Resources/fonts/`.
