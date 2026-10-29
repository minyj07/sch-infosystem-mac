순천향 종합정보시스템 비공식 앱. 자세한 설명은 `README.md`. LMS Dash(`C:\dev\lmsdash`, 같은 개발자의 e-class 앱)와 **같은 구조·디자인**(desktop/ + mobile/ + shared/)으로 만들어 나중에 두 앱을 합칠 수 있게 한다.

## 구조

- `desktop/`: Windows·macOS 앱 (Electron + React + TypeScript, electron-vite). 화면은 `desktop/src/renderer/src`.
  - `src/main/`: 메인 프로세스 — 학교 서버 HTTP(`session.ts`, 전용 쿠키 파티션), 로그인·세션·메뉴·설정(`controller.ts`), 비밀번호 암호화 저장(`credentials.ts`).
  - `src/common/ipc.ts`: 메인 ↔ 화면 계약 (`AppApi`·`AppState`), `validate.ts`: 화면에서 온 값 확인.
  - `src/renderer/src/`: `App.tsx`(사이드바 차례·열린 화면 탭), `pages/FormPage.tsx`(자동 변환 화면), `components.tsx`, `styles.css`(LMS Dash 와 같은 바탕 — 토큰·공통 요소·움직임) + `app.css`(이 앱 고유).
- `mobile/`: Android·iPhone 앱 (Expo SDK 57 / React Native) — LMS Dash `mobile/` 과 같은 구조. 자세한 것은 `mobile/AGENTS.md`.
  - `src/controller.ts`(데스크톱 controller 의 모바일판, 같은 `AppState`), `src/backend.ts`(RN fetch 로 XpClient), `src/App.tsx`(탭 + 스택), `src/screens/FormScreen.tsx`(자동 변환 화면 — 카드/표 보기), `src/ui/`.
- `shared/src/`: 플랫폼 독립 TypeScript (`@shared/*`) — 데스크톱·모바일이 같이 쓴다. Electron/Node/DOM/React Native API 를 쓰지 않는다.
  - `xplatform/`: 종합정보시스템(TOBESOFT XPLATFORM 9.2 + NEXCORE) 통신 — 데이터셋 XML(`dataset.ts`, 자체 XML 파서 `xml.ts`), 서비스 주소(`services.ts`), 호출(`client.ts`: gfn_Transaction / gfn_CommTransaction 과 같은 요청).
  - `infosys/`: 로그인 절차(`auth.ts`), 메뉴(`menu.ts`), 홈(`home.ts`), 공통코드(`common.ts`), 모델(`types.ts`).
  - `xfdl/`: 화면 정의(.xfdl) 엔진 — 읽기(`parse.ts`) → 스크립트 분석(`analyze.ts`) → 화면 명세(`layout.ts`) → 실행(`runtime.ts`) → 그릴 모형(`view.ts`: 표 셀·카드 줄·칸 표시). 학교 서버의 화면 파일을 받아 새 디자인으로 그리고 원래와 같은 조회 요청을 보낸다.
  - `motion.ts`: 움직임 값 (LMS Dash 와 같은 파일).
- `mac/`, `build.sh`, `tools/`: 옛 방식 — 원래 XPLATFORM 엔진을 Wine 으로 Mac 에서 돌리던 실행기 (더 손대지 않음).

## 규칙

- 서버 통신 규격은 `shared/src/xplatform` 에만 둔다. 요청 모양은 원래 화면 스크립트(gfn_Transaction)가 보내던 것과 같아야 한다 — 바꾸기 전에 학교 서버의 `lib/comsvc_script.xjs` 를 다시 확인.
- 비밀번호는 학교 서버(st.sch.ac.kr)로만 보내고, 저장은 Electron safeStorage 로만 한다. 로그는 개인정보를 적지 않는다.
- 자동 변환 화면은 **조회(읽기) 요청만** 자동으로 보낸다 (`analyze.ts` 의 `isReadTransaction`). 저장·신청·삭제는 화면에 버튼만 보이고 동작하지 않는다 — 사람이 확인하는 네이티브 화면으로 만들기 전까지.
- 애니메이션·전환을 넣거나 고칠 때는 `MOTION.md` 를 먼저 읽고 그 값과 패턴을 쓴다. 값은 `shared/src/motion.ts` 에만 둔다.
- 디자인 토큰·공통 요소(`styles.css` 앞부분)는 LMS Dash 와 같게 유지한다. 새 요소는 `app.css` 에. 모바일의 색(`mobile/src/theme.ts`)·UI 요소 이름도 LMS Dash mobile 과 같게.
- 표·칸을 그리는 계산(숨긴 열, 숫자 정렬, 콤보 이름, 카드 줄)은 `shared/src/xfdl/view.ts` 에 두고 데스크톱·모바일이 같이 쓴다. 화면 쪽에는 그리기만.

## 명령

```bash
cd desktop
npm install
npm run dev          # Electron 개발 실행 (핫 리로드, F12 = 개발자 도구)
npm run web          # 화면만 브라우저에서 (데모 데이터, http://localhost:5199, ?login 붙이면 로그인 화면)
npm test             # vitest — SCH_FORMS_DIR=<xfdl 폴더> 를 주면 실제 화면 파일로도 검사
npm run typecheck
npm run dist         # Windows 설치판·포터블 → desktop/dist/
npm run dist:mac     # macOS dmg (macOS 에서만)

cd mobile
npm install
npm run web          # 모바일 화면을 브라우저에서 (데모 데이터, http://localhost:5198, ?login 붙이면 로그인 화면)
npm run android      # 연결한 휴대폰·에뮬레이터에서 실행
npm test · npm run typecheck
```
