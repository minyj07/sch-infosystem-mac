순천향 종합정보시스템 비공식 모바일 앱 (Expo SDK 57 / React Native, Android 우선 · iPhone). LMS Dash 의 `mobile/`(`C:\dev\lmsdash\mobile`) 과 **같은 구조·이름**으로 만들어 나중에 두 앱을 합칠 수 있게 한다.

## 구조

- 데이터·통신·화면 엔진은 저장소 루트의 `shared/src` (데스크톱 앱과 공용)를 `@shared/*` 로 가져다 쓴다. `metro.config.js` 가 `../shared` 를 번들에 포함한다. 서버 규격은 거기에만 둔다 (루트 AGENTS.md 의 규칙).
- 화면 이동은 Expo Router 를 쓰지 않고 `src/App.tsx` 의 탭(홈 · 전체 메뉴 · 설정) + 스택 상태로 직접 관리한다 (LMS Dash 와 같음). 쌓이는 화면은 `src/app-context.tsx` 의 `Route` (`form` = 자동 변환 화면, `licenses`).
- 상태는 `src/controller.ts` 하나 (데스크톱 `main/controller.ts` 의 모바일판 — `AppState`·`AuthState`·`MenuState` 모양이 `desktop/src/common/ipc.ts` 와 같다). 화면은 `useSyncExternalStore` 로 구독한다.
- 서버 접속은 `src/backend.ts`: RN `fetch` 로 `XpClient` 를 돌린다 (쿠키는 기기 저장소에 남는다). 웹 미리보기는 `src/demo-backend.ts` (shared/demo-data.ts 의 데모 자료).
- 로그인은 WebView 없이 `shared/infosys/auth.ts` 의 절차를 그대로 (비밀번호 오류 횟수 → login.xpl → 추가인증(SMS) → 세션 키 → 권한). 비밀번호는 학교 서버(st.sch.ac.kr)로만 보내고, 저장은 `src/storage.ts` 의 SecureStore(Android Keystore · iOS 키체인)로만.
- 자동 변환 화면은 `src/screens/FormScreen.tsx` + `src/form/useFormUnit.ts` (데스크톱 `pages/FormPage.tsx` 와 같은 순서: 화면 정의 → 명세 → 공통코드 → 열 때 호출 → 조회). 표·칸 계산은 `shared/xfdl/view.ts` (`tableModel`·`recordLines`·`fieldDisplay`)를 쓰고, 휴대폰에서는 표를 **카드 보기**(한 건 = 카드 하나, `recordLines`)로 그리고 '표' 로 바꿀 수 있다 (설정의 기본값, 넓은 화면은 표).
- UI 요소는 `src/ui/components.tsx` (LMS Dash 와 같은 이름: Card·Button·Chip·Segmented·SettingRow …), 입력칸은 `src/ui/fields.tsx`, 색은 `src/theme.ts` (LMS Dash 와 같은 팔레트), 움직임은 `src/motion.tsx` (LMS Dash 와 같은 파일, 값은 `shared/motion.ts`, 규칙은 루트 `MOTION.md`).
- 조회(읽기) 요청만 자동으로 보낸다. 신청·저장·삭제 버튼은 보이기만 한다 (루트 AGENTS.md 의 규칙).
- 아이콘은 `scripts/make-icon.mjs` 가 그린다 (데스크톱과 같은 학생증 그림). 오픈소스 안내문은 `scripts/third-party-notices.mjs` → `src/generated/third-party-notices.ts` (의존성을 바꾸면 다시 만들어 커밋).

## 명령

```bash
npm run typecheck   # tsc
npm test            # vitest (test/ — 순수 로직만: 설정, 데모 서버)
npm run web         # 브라우저 미리보기 (데모 데이터, http://localhost:5198, ?login 붙이면 로그인 화면)
npm run android     # USB 로 연결한 휴대폰·에뮬레이터에서 실행 (Android Studio 필요)
npm run bundle      # Android JS 번들 확인 (expo export)
npm run icon        # 아이콘 PNG 다시 그리기
node scripts/third-party-notices.mjs   # 오픈소스 라이선스 안내문 다시 만들기
```

- 패키지는 `npx expo install <package>` 로 추가한다 (SDK 호환 버전). 네이티브 모듈을 더하지 않는다 (지금은 AsyncStorage·SecureStore·Network 뿐).
- `android/`, `ios/` 는 `expo prebuild` 가 만든다 (저장소에 넣지 않음). 네이티브 설정은 `app.config.js` 에서.
- APK 는 GitHub Actions(`.github/workflows/android.yml`)가 만든다.
