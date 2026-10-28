/**
 * 앱 상태(로그인·세션·메뉴·설정)를 한곳에서 관리한다 — 데스크톱 main/controller.ts 의 모바일판 (상태 모양은 common/ipc.ts 의 AppState 와 같다).
 * 화면은 useSyncExternalStore 로 구독한다. 서버 호출은 backend 가 하고, 세션이 끊어지면 저장된 비밀번호로 조용히 다시 로그인한다.
 */
import Constants from 'expo-constants'
import { LoginFailed, type LoginInput, type LoginSession } from '@shared/infosys/auth'
import { fetchHomeNotices, fetchMonthCalendar, type MonthCalendar } from '@shared/infosys/home'
import { STUDENT_MENU_ROOT, addMyMenu, buildMenuTree, checkMenuAllowed, fetchLeftMenu, fetchMyMenu, fetchTopMenu, leafMenus, recordAccess, removeMyMenu } from '@shared/infosys/menu'
import { USER_DIV, type AuthUser, type MenuAllow, type MenuNode, type MyMenuItem, type NoticeRow, type OtherSession, type SessionGlobals, type UserDivision, type UserInfo } from '@shared/infosys/types'
import { ymd } from '@shared/format'
import { errorMessage } from '@shared/util'
import { XpError, XpSessionError, XpTransportError, type XpCaller } from '@shared/xplatform/client'
import { resolveFormUrl } from '@shared/xplatform/services'
import type { Backend } from './backend'
import { DEFAULT_SETTINGS, pushRecent, sanitizeSettings, type Settings } from './settings'
import { storage, type Account } from './storage'

/** 원래 앱의 세션 제한 (gv_SessionTimeout = 7200초) */
export const SESSION_TIMEOUT_MS = 2 * 60 * 60 * 1000

/** 학부생 기본값 (서버에서 목록을 못 받았을 때) */
export const DEFAULT_DIVISIONS: UserDivision[] = [
  { code: 'C0080003', name: '학부생' },
  { code: 'C0080004', name: '대학원생' },
  { code: 'C0080000', name: '교직원' }
]

export type AuthStatus = 'checking' | 'loggedOut' | 'loggingIn' | 'authCode' | 'loggedIn'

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
  autoLogin: boolean
  /** 추가인증 대기 중이면 가린 휴대폰 번호 */
  authCodeMasked?: string
  /** 마지막 서버 요청 시각 (ms) — 화면이 세션 남은 시간을 센다 */
  lastActivityAt?: number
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
  /** 저장된 설정을 읽었는지 */
  ready: boolean
  version: string
  /** 웹 미리보기(데모 데이터) */
  demo: boolean
  auth: AuthState
  menu: MenuState
  settings: Settings
  /** 로그인 화면의 사용자구분 목록 (서버에서 받음, 실패하면 기본값) */
  divisions: UserDivision[]
}

export interface LoginCredentials {
  divCode: string
  id: string
  password: string
  /** 비밀번호를 기기에 암호화해 저장하고 세션이 끝나면 자동으로 다시 로그인 */
  remember: boolean
}

export type LoginResult =
  | { ok: true }
  /** 추가인증: 휴대폰(masked)으로 보낸 인증번호를 verifyAuthCode 로 보내야 한다 */
  | { ok: false; stage: 'auth-code'; masked: string }
  | { ok: false; stage?: undefined; error: string; reason?: string; notices?: string[] }

export interface HomeData {
  notices: NoticeRow[]
  calendar: MonthCalendar | null
  fetchedAt: number
}

export type FormResult = { ok: true; xml: string; url: string } | { ok: false; error: string }

function friendlyError(e: unknown): string {
  const msg = errorMessage(e)
  if (/Network request failed|network|timed? ?out|aborted|ENOTFOUND|ECONN|Failed to fetch/i.test(msg)) return '인터넷 연결을 확인해 주세요. (학교 서버에 연결할 수 없어요)'
  if (e instanceof XpTransportError && e.status && e.status >= 500) return `학교 서버가 응답하지 않아요 (HTTP ${e.status}). 잠시 후 다시 시도해 주세요.`
  return msg
}

interface PendingAuthCode {
  input: LoginInput
  user: UserInfo
  cellPhone: string
  remember: boolean
}

const EMPTY_MENU: MenuState = { tree: [], top: [], leaves: [], myMenu: [] }

export class Controller {
  private readonly listeners = new Set<() => void>()
  private loginTask: Promise<LoginResult> | null = null
  private pending: PendingAuthCode | null = null
  private idleTimer: ReturnType<typeof setTimeout> | null = null
  private ip = '127.0.0.1'
  /** 저장된 학번과 비밀번호 유무 (저장소는 비동기라 메모리에 들고 있는다) */
  private account: Account = {}
  private hasPassword = false
  /** 세션이 끊어져 다시 로그인하는 중 (여러 호출이 동시에 부탁해도 한 번만) */
  private reauth: Promise<boolean> | null = null
  state: AppState

  constructor(private readonly backend: Backend) {
    this.state = {
      ready: false,
      version: Constants.expoConfig?.version ?? '0.0.0',
      demo: backend.demo,
      auth: { status: 'checking', autoLogin: false, sessionTimeoutMs: SESSION_TIMEOUT_MS },
      menu: EMPTY_MENU,
      settings: DEFAULT_SETTINGS,
      divisions: DEFAULT_DIVISIONS
    }
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getState = (): AppState => this.state

  get settings(): Settings {
    return this.state.settings
  }

  private patch(p: Partial<AppState>): void {
    this.state = { ...this.state, ...p }
    for (const l of this.listeners) l()
  }

  private setAuth(auth: Omit<AuthState, 'savedLoginId' | 'savedDivCode' | 'autoLogin' | 'sessionTimeoutMs'>): void {
    this.patch({
      auth: { savedLoginId: this.account.loginId, savedDivCode: this.account.divCode, autoLogin: this.hasPassword, sessionTimeoutMs: SESSION_TIMEOUT_MS, ...auth }
    })
  }

  /** 화면이 쓰는 서버 호출 — 세션이 끊어졌으면 저장된 비밀번호로 조용히 다시 로그인한 뒤 한 번 더 시도한다 */
  readonly caller: XpCaller = {
    call: (opts) => this.guarded(() => this.backend.caller.call(opts)),
    commonCall: (opts) => this.guarded(() => this.backend.caller.commonCall(opts)),
    fetchText: (url) => this.backend.caller.fetchText(url)
  }

  private async guarded<T>(fn: () => Promise<T>): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      try {
        const r = await fn()
        this.touch()
        return r
      } catch (e) {
        if (attempt === 0 && (await this.handleCallError(e))) continue
        throw e
      }
    }
  }

  /** 앱 시작: 저장된 설정·학번을 읽고, 저장된 비밀번호가 있으면 조용히 로그인 */
  async start(): Promise<void> {
    const [settings, account, password] = await Promise.all([storage.loadSettings(), storage.loadAccount(), storage.loadPassword()])
    this.account = account
    this.hasPassword = !!password
    this.patch({ ready: true, settings })
    this.setAuth({ status: password ? 'checking' : 'loggedOut' })
    this.ip = await this.backend.localIp()
    void this.loadDivisions()
    if (password) {
      const ok = await this.silentLogin(password)
      if (!ok && this.state.auth.status !== 'loggedIn') this.setAuth({ status: 'loggedOut', error: this.state.auth.error })
    }
  }

  private async loadDivisions(): Promise<void> {
    try {
      const list = await this.backend.divisions(this.ip)
      const order: string[] = [USER_DIV.undergraduate, USER_DIV.graduate, USER_DIV.staff]
      list.sort((a, b) => (order.indexOf(a.code) === -1 ? 99 : order.indexOf(a.code)) - (order.indexOf(b.code) === -1 ? 99 : order.indexOf(b.code)))
      if (list.length) this.patch({ divisions: list })
    } catch {
      /* 기본값 그대로 */
    }
  }

  /** 저장된 비밀번호로 조용히 로그인 (자동 로그인). 성공하면 true */
  private async silentLogin(password?: string | null): Promise<boolean> {
    const pw = password ?? (await storage.loadPassword())
    const { loginId, divCode } = this.account
    if (!pw || !loginId || !divCode) return false
    this.setAuth({ status: 'loggingIn' })
    const result = await this.doLogin({ id: loginId, divCode, password: pw, remember: true })
    if (result.ok) return true
    if (result.stage === 'auth-code') return false
    if (result.reason === 'bad-credentials' || result.reason === 'locked') {
      // 틀린 비밀번호로 반복 시도하면 계정이 잠길 수 있으므로 바로 지운다
      await storage.clearPassword()
      this.hasPassword = false
      this.setAuth({ status: 'loggedOut', error: `자동 로그인 실패: ${result.error}` })
    } else {
      this.setAuth({ status: 'loggedOut', error: result.error })
    }
    return false
  }

  /** 로그인 화면에서 */
  login(credentials: LoginCredentials): Promise<LoginResult> {
    if (this.loginTask) return this.loginTask
    this.setAuth({ status: 'loggingIn' })
    this.loginTask = this.doLogin(credentials).finally(() => {
      this.loginTask = null
    })
    return this.loginTask
  }

  private async doLogin(creds: LoginCredentials): Promise<LoginResult> {
    const input: LoginInput = { divCode: creds.divCode, id: creds.id, password: creds.password, ip: this.ip }
    try {
      const step = await this.backend.beginLogin(input)
      if (step.stage === 'auth-code') {
        this.pending = { input, user: step.user, cellPhone: step.cellPhone, remember: creds.remember }
        this.setAuth({ status: 'authCode', user: step.user, authCodeMasked: step.masked })
        return { ok: false, stage: 'auth-code', masked: step.masked }
      }
      await this.complete(step.session, creds)
      return { ok: true }
    } catch (e) {
      return this.loginFailure(e)
    }
  }

  private loginFailure(e: unknown): LoginResult {
    if (e instanceof LoginFailed) {
      this.setAuth({ status: 'loggedOut', error: e.message })
      return { ok: false, error: e.message, reason: e.reason, notices: e.notices }
    }
    const error = e instanceof XpError ? e.message : friendlyError(e)
    this.setAuth({ status: 'loggedOut', error })
    return { ok: false, error, reason: 'server' }
  }

  /** 추가인증 번호 확인 → 로그인 마무리 */
  async verifyAuthCode(code: string): Promise<LoginResult> {
    const p = this.pending
    if (!p) return { ok: false, error: '인증을 다시 시작해 주세요.', reason: 'server' }
    try {
      const r = await this.backend.checkAuthNumber({ userNo: p.user.userNo, ip: this.ip, code })
      if (r === 'wrong') return { ok: false, error: '인증번호가 달라요. 다시 입력해 주세요.', reason: 'auth-wrong' }
      if (r === 'exceeded') return { ok: false, error: '인증 실패 횟수를 넘었어요. 인증번호를 다시 받아 주세요.', reason: 'auth-exceeded' }
      if (r === 'failed') {
        this.pending = null
        this.setAuth({ status: 'loggedOut', error: '인증에 실패했어요.' })
        return { ok: false, error: '인증에 실패했어요.', reason: 'auth-failed' }
      }
      const session = await this.backend.finishLogin(p.input, p.user)
      this.pending = null
      await this.complete(session, { id: p.input.id, password: p.input.password, divCode: p.input.divCode, remember: p.remember })
      return { ok: true }
    } catch (e) {
      return this.loginFailure(e)
    }
  }

  async resendAuthCode(): Promise<{ ok: true } | { ok: false; error: string }> {
    const p = this.pending
    if (!p) return { ok: false, error: '인증을 다시 시작해 주세요.' }
    try {
      await this.backend.createAuthNumber({ userNo: p.user.userNo, ip: this.ip, cellPhone: p.cellPhone })
      return { ok: true }
    } catch (e) {
      return { ok: false, error: friendlyError(e) }
    }
  }

  cancelAuthCode(): void {
    this.pending = null
    this.setAuth({ status: 'loggedOut' })
  }

  private async complete(session: LoginSession, creds: LoginCredentials): Promise<void> {
    this.account = { loginId: creds.id, divCode: creds.divCode }
    await storage.saveAccount(this.account)
    if (creds.remember) this.hasPassword = await storage.savePassword(creds.password)
    else {
      await storage.clearPassword()
      this.hasPassword = false
    }
    this.setAuth({
      status: 'loggedIn',
      user: session.user,
      globals: session.globals,
      authUsers: session.authUsers,
      otherSessions: session.otherSessions,
      lastActivityAt: Date.now()
    })
    this.touch()
    void this.loadMenu()
  }

  /** 서버 요청이 있을 때마다: 세션 남은 시간을 처음부터 다시 센다 (원래 앱의 gv_Timeout 초기화) */
  private touch(): void {
    if (this.state.auth.status !== 'loggedIn') return
    this.patch({ auth: { ...this.state.auth, lastActivityAt: Date.now() } })
    if (this.idleTimer) clearTimeout(this.idleTimer)
    this.idleTimer = setTimeout(() => void this.endSession('세션 시간(2시간)이 지나 자동으로 로그아웃됐어요.'), SESSION_TIMEOUT_MS)
  }

  /** 앱이 다시 화면에 나왔을 때: 세션 시간이 지났으면 끝내고 저장된 비밀번호로 다시 로그인 */
  async onForeground(): Promise<void> {
    const a = this.state.auth
    if (a.status !== 'loggedIn' || !a.lastActivityAt || Date.now() - a.lastActivityAt < SESSION_TIMEOUT_MS) return
    await this.endSession('세션 시간(2시간)이 지나 자동으로 로그아웃됐어요.')
    if (this.hasPassword) await this.silentLogin()
  }

  async extendSession(): Promise<void> {
    const g = this.state.auth.globals
    if (!g) return
    try {
      await this.caller.call({ trId: 'COMFRAME_pSearchMyMenu', params: { USER_NO: g.userNo, MULT_LANG_LANG_DIV_CD: g.language } })
    } catch {
      /* guarded 가 세션 처리를 했다 */
    }
  }

  /** 서버 세션을 끝낸다 (세션 키 반납 + 쿠키 삭제). 저장된 비밀번호는 그대로 두어 다음에 자동 로그인할 수 있게 */
  async endSession(error?: string): Promise<void> {
    if (this.idleTimer) clearTimeout(this.idleTimer)
    this.idleTimer = null
    const g = this.state.auth.globals
    if (g) await this.backend.releaseSession(g).catch(() => undefined)
    await this.backend.clearSession().catch(() => undefined)
    this.pending = null
    this.patch({ menu: EMPTY_MENU })
    this.setAuth({ status: 'loggedOut', error })
  }

  /** 사용자가 직접 로그아웃: 세션을 끝내고 저장된 비밀번호도 지운다 (학번은 다음 로그인 화면에 미리 채우려고 남긴다) */
  async logout(): Promise<void> {
    await this.endSession()
    await storage.clearPassword()
    this.hasPassword = false
    this.setAuth({ status: 'loggedOut' })
  }

  async forgetPassword(): Promise<void> {
    await storage.clearPassword()
    this.hasPassword = false
    this.patch({ auth: { ...this.state.auth, autoLogin: false } })
  }

  /** 로그인한 채로 자동 로그인 켜기: 지금 계정의 비밀번호를 암호화해 저장. 틀리면 다음 자동 로그인 때 한 번 실패하고 바로 지운다 */
  async enableAutoLogin(password: string): Promise<{ ok: true } | { ok: false; error: string }> {
    if (this.state.auth.status !== 'loggedIn' || !this.account.loginId || !this.account.divCode) return { ok: false, error: '먼저 로그인해 주세요.' }
    if (!password) return { ok: false, error: '비밀번호를 입력해 주세요.' }
    if (!(await storage.savePassword(password))) return { ok: false, error: '이 기기에서는 암호화 저장을 쓸 수 없어요.' }
    this.hasPassword = true
    this.patch({ auth: { ...this.state.auth, autoLogin: true } })
    return { ok: true }
  }

  async endOtherSessions(): Promise<{ ok: true } | { ok: false; error: string }> {
    const g = this.state.auth.globals
    if (!g) return { ok: false, error: '로그인이 필요해요.' }
    try {
      await this.backend.endOtherSessions(g)
      this.patch({ auth: { ...this.state.auth, otherSessions: [] } })
      this.touch()
      return { ok: true }
    } catch (e) {
      return { ok: false, error: friendlyError(e) }
    }
  }

  /* ───────── 메뉴 ───────── */

  async loadMenu(): Promise<void> {
    const g = this.state.auth.globals
    if (!g) return
    const client = this.backend.caller
    try {
      const all = await fetchTopMenu(client, g)
      const top = all.filter((m) => m.level === 0)
      const rootCode = g.divCode === USER_DIV.undergraduate ? STUDENT_MENU_ROOT : (top[0]?.code ?? STUDENT_MENU_ROOT)
      const left = await fetchLeftMenu(client, g, rootCode)
      const tree = buildMenuTree(left)
      const leaves = leafMenus(buildMenuTree(all))
      const seen = new Set(leaves.map((l) => l.code))
      for (const l of leafMenus(tree)) if (!seen.has(l.code)) leaves.push(l)
      let myMenu = this.state.menu.myMenu
      try {
        myMenu = await fetchMyMenu(client, g)
      } catch {
        /* 마이메뉴는 없어도 된다 */
      }
      this.patch({ menu: { tree, top, leaves, myMenu, loadedAt: Date.now() } })
      this.touch()
    } catch (e) {
      this.patch({ menu: { ...this.state.menu, error: friendlyError(e) } })
      await this.handleCallError(e)
    }
  }

  refreshMenu(): Promise<void> {
    return this.loadMenu()
  }

  /** 메뉴 열기 전 허용 검사와 접근 이력 (원래 앱과 같은 순서). 열 수 없으면 reason */
  async openMenu(menuCode: string): Promise<MenuAllow> {
    const g = this.state.auth.globals
    if (!g) return { allowed: false, pgmCode: menuCode, reason: 'ip-restricted' }
    const allow = await checkMenuAllowed(this.caller, this.ip, menuCode)
    if (allow.allowed) {
      recordAccess(this.backend.caller, g, allow.pgmCode).then(
        (msgId) => {
          // MSGI0132 = 연결이 끊어졌습니다 (원래 앱은 이때 종료한다)
          if (msgId === 'MSGI0132') void this.endSession('연결이 끊어졌어요. 다시 로그인해 주세요.')
        },
        () => undefined
      )
      void this.updateSettings({ recent: pushRecent(this.settings.recent, allow.pgmCode) })
    }
    return allow
  }

  async addMyMenu(pgmCode: string): Promise<void> {
    const g = this.state.auth.globals
    if (!g) return
    await addMyMenu(this.caller, g, pgmCode)
    this.patch({ menu: { ...this.state.menu, myMenu: await fetchMyMenu(this.caller, g) } })
  }

  async removeMyMenu(pgmCode: string): Promise<void> {
    const g = this.state.auth.globals
    if (!g) return
    await removeMyMenu(this.caller, g, pgmCode)
    this.patch({ menu: { ...this.state.menu, myMenu: await fetchMyMenu(this.caller, g) } })
  }

  /* ───────── 화면의 서버 호출 ───────── */

  /** 세션이 끊어졌으면 저장된 비밀번호로 조용히 다시 로그인한다. 다시 시도해도 되면 true */
  private async handleCallError(e: unknown): Promise<boolean> {
    if (!(e instanceof XpSessionError)) return false
    if (this.hasPassword && this.state.auth.status === 'loggedIn') {
      this.reauth ??= this.silentLogin().finally(() => (this.reauth = null))
      if (await this.reauth) return true
    }
    if (this.state.auth.status === 'loggedIn') {
      await this.backend.clearSession().catch(() => undefined)
      this.patch({ menu: EMPTY_MENU })
      this.setAuth({ status: 'loggedOut', error: '세션이 끊어졌어요. 다시 로그인해 주세요.' })
    }
    return false
  }

  /** 화면 정의 파일(.xfdl) 받기. ref 는 "upj_ule_tkls::UleTmTblSearch.xfdl" */
  async fetchForm(ref: string): Promise<FormResult> {
    try {
      const url = resolveFormUrl(ref)
      const xml = await this.backend.caller.fetchText(url)
      return { ok: true, xml, url }
    } catch (e) {
      return { ok: false, error: friendlyError(e) }
    }
  }

  /** 홈 자료 (공지·이번 달 학사 일정). month 는 YYYYMM, 생략하면 이번 달 */
  async home(month?: string): Promise<HomeData> {
    const g = this.state.auth.globals
    const m = month ?? ymd().slice(0, 6)
    const [notices, calendar] = await Promise.all([
      fetchHomeNotices(this.caller).catch(() => [] as NoticeRow[]),
      fetchMonthCalendar(this.caller, m, g?.language ?? '').catch(() => null)
    ])
    return { notices, calendar, fetchedAt: Date.now() }
  }

  /* ───────── 설정 ───────── */

  async updateSettings(patch: Partial<Settings>): Promise<void> {
    const settings = sanitizeSettings({ ...this.settings, ...patch })
    this.patch({ settings })
    await storage.saveSettings(settings)
  }
}
