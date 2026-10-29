/** 메인 프로세스 ↔ 화면(렌더러) 사이의 계약 (LMS Dash 의 common/ipc.ts 와 같은 방식) */
import type { CallOptions, CommonCallOptions } from '@shared/xplatform/client'
import type { XpResponse } from '@shared/xplatform/dataset'
import type { AuthUser, MenuAllow, MenuNode, MyMenuItem, OtherSession, SessionGlobals, UserDivision, UserInfo } from '@shared/infosys/types'
import type { MonthCalendar } from '@shared/infosys/home'
import type { NoticeRow } from '@shared/infosys/types'

export type ThemeSetting = 'system' | 'light' | 'dark'

export interface Settings {
  theme: ThemeSetting
  /** 앱 화면 확대 단계 (Ctrl +/−/0, Ctrl+휠 — 0 이 100%) */
  zoomLevel: number
  /** 창을 닫을 때 로그아웃(세션 반납)할지 */
  logoutOnClose: boolean
  /** 홈에서 바로 열 즐겨찾기 화면 (프로그램 코드) — 마이메뉴와 별개로 이 PC 에만 저장 */
  pinned: string[]
  /** 최근 연 화면 (프로그램 코드, 최신이 앞) */
  recent: string[]
  /** 표 글자 크기 등 화면 밀도 */
  density: 'comfortable' | 'compact'
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  zoomLevel: 0,
  logoutOnClose: true,
  pinned: [],
  recent: [],
  density: 'comfortable'
}

export type AuthStatus = 'checking' | 'loggedOut' | 'loggingIn' | 'authCode' | 'loggedIn'

export interface LoginCredentials {
  divCode: string
  id: string
  password: string
  /** 비밀번호를 암호화해 저장하고 세션이 끝나면 자동으로 다시 로그인 */
  remember: boolean
}

export type LoginResult =
  | { ok: true }
  /** 추가인증: 휴대폰(masked)으로 보낸 인증번호를 verifyAuthCode 로 보내야 한다 */
  | { ok: false; stage: 'auth-code'; masked: string }
  | { ok: false; stage?: undefined; error: string; reason?: string; notices?: string[] }

export interface AuthState {
  status: AuthStatus
  user?: UserInfo
  /** 화면들이 서버를 부를 때 쓰는 전역값 (로그인 뒤) */
  globals?: SessionGlobals
  authUsers?: AuthUser[]
  /** 같은 계정의 다른 세션 (로그인 때 알려 준다, 끊을 수 있다) */
  otherSessions?: OtherSession[]
  error?: string
  /** 마지막으로 로그인한 학번/사번 (비밀번호 아님) */
  savedLoginId?: string
  savedDivCode?: string
  /** 비밀번호가 저장되어 자동 로그인이 켜져 있는지 */
  autoLogin?: boolean
  /** 추가인증 대기 중이면 가린 휴대폰 번호 */
  authCodeMasked?: string
  /** 마지막 서버 요청 시각 (ms) — 화면이 세션 남은 시간을 센다 */
  lastActivityAt?: number
  /** 이 시간(ms) 동안 요청이 없으면 자동 로그아웃 (원래 앱: 2시간) */
  sessionTimeoutMs: number
}

export interface MenuState {
  /** 왼쪽 트리 (학부생은 H001 아래) */
  tree: MenuNode[]
  /** 상단 대분류 (MENU_LEVEL 0) */
  top: MenuNode[]
  /** 빠른 검색용 말단 화면 전부 */
  leaves: MenuNode[]
  myMenu: MyMenuItem[]
  loadedAt?: number
  error?: string
}

export interface AppState {
  version: string
  auth: AuthState
  menu: MenuState
  settings: Settings
  /** 로그인 화면의 사용자구분 목록 (서버에서 받음, 실패하면 기본값) */
  divisions: UserDivision[]
  /** 브라우저 미리보기(데모 데이터) 모드 */
  demo?: boolean
}

/** 서버 호출 결과 — 오류는 던지지 않고 값으로 돌려준다 (IPC 를 건너면 Error 종류가 사라지므로) */
export type TxResult =
  | { ok: true; response: XpResponse }
  | { ok: false; error: string; code?: number; msgId?: string; /** 세션이 끊어져 다시 로그인해야 함 */ session?: boolean }

export type FormResult = { ok: true; xml: string; url: string } | { ok: false; error: string }

export interface HomeData {
  notices: NoticeRow[]
  calendar: MonthCalendar | null
  fetchedAt: number
}

export interface AppApi {
  getState(): Promise<AppState>
  onState(listener: (state: AppState) => void): () => void
  onNavigate(listener: (page: string) => void): () => void
  login(credentials: LoginCredentials): Promise<LoginResult>
  verifyAuthCode(code: string): Promise<LoginResult>
  resendAuthCode(): Promise<{ ok: true } | { ok: false; error: string }>
  cancelAuthCode(): Promise<void>
  logout(): Promise<void>
  /** 저장된 비밀번호 삭제 (자동 로그인 끄기) */
  forgetPassword(): Promise<void>
  /** 로그인한 채로 자동 로그인 켜기: 지금 계정의 비밀번호를 암호화해 저장 */
  enableAutoLogin(password: string): Promise<{ ok: true } | { ok: false; error: string }>
  /** 세션 연장 (가벼운 요청을 보내 서버 세션도 살린다) */
  extendSession(): Promise<void>
  /** 같은 계정의 다른 세션 끊기 */
  endOtherSessions(): Promise<{ ok: true } | { ok: false; error: string }>
  refreshMenu(): Promise<void>
  /** 메뉴 열기 전 허용 검사와 접근 이력. 열 수 없으면 reason */
  openMenu(menuCode: string): Promise<MenuAllow>
  addMyMenu(pgmCode: string): Promise<void>
  removeMyMenu(pgmCode: string): Promise<void>
  /** 화면이 쓰는 서버 호출 (원래 앱의 gfn_Transaction / gfn_CommTransaction) */
  transaction(opts: CallOptions): Promise<TxResult>
  commonTransaction(opts: CommonCallOptions): Promise<TxResult>
  /** 화면 정의 파일(.xfdl) 받기. ref 는 "upj_ule_tkls::UleTmTblSearch.xfdl" */
  fetchForm(ref: string): Promise<FormResult>
  /** 홈 자료 (공지·이번 달 학사 일정). month 는 YYYYMM, 생략하면 이번 달 */
  home(month?: string): Promise<HomeData>
  updateSettings(patch: Partial<Settings>): Promise<void>
  /** 기본 브라우저로 열기 */
  openExternal(url: string): Promise<void>
  openDataFolder(): Promise<void>
  /** 오픈소스 라이선스 안내문 열기. 못 열면 이유 ('' = 성공) */
  openNotices(): Promise<string>
}

export const IPC = {
  getState: 'app:get-state',
  state: 'app:state',
  navigate: 'app:navigate',
  login: 'auth:login',
  verifyAuthCode: 'auth:verify-code',
  resendAuthCode: 'auth:resend-code',
  cancelAuthCode: 'auth:cancel-code',
  logout: 'auth:logout',
  forgetPassword: 'auth:forget-password',
  enableAutoLogin: 'auth:enable-auto-login',
  extendSession: 'auth:extend',
  endOtherSessions: 'auth:end-others',
  refreshMenu: 'menu:refresh',
  openMenu: 'menu:open',
  addMyMenu: 'menu:add-my',
  removeMyMenu: 'menu:remove-my',
  transaction: 'xp:call',
  commonTransaction: 'xp:common-call',
  fetchForm: 'xp:fetch-form',
  home: 'home:get',
  updateSettings: 'settings:update',
  openExternal: 'app:open-external',
  openDataFolder: 'app:open-data-folder',
  openNotices: 'app:open-notices'
} as const

/** 학부생 기본값 (서버에서 목록을 못 받았을 때) */
export const DEFAULT_DIVISIONS: UserDivision[] = [
  { code: 'C0080003', name: '학부생' },
  { code: 'C0080004', name: '대학원생' },
  { code: 'C0080000', name: '교직원' }
]

/** 원래 앱의 세션 제한 (gv_SessionTimeout = 7200초) */
export const SESSION_TIMEOUT_MS = 2 * 60 * 60 * 1000
