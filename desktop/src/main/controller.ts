/** 앱 상태(로그인·메뉴·설정)를 한곳에서 관리하고 화면에 전달한다 (LMS Dash 의 Controller 와 같은 구조) */
import { app } from 'electron'
import { lookup } from 'node:dns/promises'
import { createSocket } from 'node:dgram'
import { networkInterfaces } from 'node:os'
import {
  DEFAULT_DIVISIONS,
  SESSION_TIMEOUT_MS,
  type AppState,
  type AuthState,
  type HomeData,
  type LoginCredentials,
  type LoginResult,
  type Settings,
  type TxResult
} from '@common/ipc'
import {
  LoginFailed,
  beginLogin,
  checkAuthNumber,
  createAuthNumber,
  endOtherSessions,
  fetchUserDivisions,
  finishLogin,
  releaseSession,
  type LoginInput,
  type LoginSession
} from '@shared/infosys/auth'
import { fetchHomeNotices, fetchMonthCalendar } from '@shared/infosys/home'
import {
  STUDENT_MENU_ROOT,
  addMyMenu,
  buildMenuTree,
  checkMenuAllowed,
  fetchLeftMenu,
  fetchMyMenu,
  fetchTopMenu,
  leafMenus,
  recordAccess,
  removeMyMenu
} from '@shared/infosys/menu'
import { USER_DIV, type MenuAllow, type UserInfo } from '@shared/infosys/types'
import { XpError, XpSessionError, XpTransportError, type CallOptions, type CommonCallOptions } from '@shared/xplatform/client'
import type { XpDataset } from '@shared/xplatform/dataset'
import { resolveFormUrl } from '@shared/xplatform/services'
import { ymd } from '@shared/format'
import { errorMessage } from '@shared/util'
import { clearCredentials, hasCredentials, loadAccount, loadCredentials, saveAccount, saveCredentials, takeCredentialReadFailure } from './credentials'
import { logger } from './log'
import { clearSession, client } from './session'
import { JsonStore, sanitizeSettings } from './store'

export interface ControllerEnv {
  /** 설정의 확대 단계가 바뀌면 창에 적용 */
  applyZoom: (level: number) => void
}

function friendlyError(e: unknown): string {
  const msg = errorMessage(e)
  if (/ERR_INTERNET_DISCONNECTED|ERR_NETWORK_CHANGED|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION|ERR_TIMED_OUT|ERR_ADDRESS_UNREACHABLE|fetch failed|aborted|TimeoutError/i.test(msg)) {
    return '인터넷 연결을 확인해 주세요. (학교 서버에 연결할 수 없어요)'
  }
  if (e instanceof XpTransportError && e.status && e.status >= 500) return `학교 서버가 응답하지 않아요 (HTTP ${e.status}). 잠시 후 다시 시도해 주세요.`
  return msg
}

/** 학교 서버로 나갈 때 쓰는 내 PC 의 IP (원래 앱은 ExtCommon.dll 로 알아낸다). 로그인·메뉴 허용 검사에 보낸다 */
export async function localIp(): Promise<string> {
  try {
    const { address } = await lookup('st.sch.ac.kr', { family: 4 })
    const ip = await new Promise<string>((resolve, reject) => {
      const s = createSocket('udp4')
      s.once('error', reject)
      s.connect(443, address, () => {
        try {
          resolve(s.address().address)
        } catch (e) {
          reject(e as Error)
        } finally {
          s.close()
        }
      })
    })
    if (ip && ip !== '0.0.0.0') return ip
  } catch {
    /* 아래 대안 */
  }
  for (const list of Object.values(networkInterfaces())) {
    for (const ni of list ?? []) if (ni.family === 'IPv4' && !ni.internal) return ni.address
  }
  return '127.0.0.1'
}

interface PendingAuthCode {
  input: LoginInput
  user: UserInfo
  cellPhone: string
  remember: boolean
}

export class Controller {
  private readonly settingsStore = new JsonStore<Partial<Settings>>('settings.json')
  private readonly listeners = new Set<(s: AppState) => void>()
  private loginTask: Promise<LoginResult> | null = null
  private pending: PendingAuthCode | null = null
  private idleTimer: NodeJS.Timeout | null = null
  private ip = '127.0.0.1'
  state: AppState

  constructor(private readonly env: ControllerEnv) {
    const settings = sanitizeSettings(this.settingsStore.read())
    this.state = {
      version: app.getVersion(),
      auth: { ...this.accountInfo(), status: 'checking', sessionTimeoutMs: SESSION_TIMEOUT_MS },
      menu: { tree: [], top: [], leaves: [], myMenu: [] },
      settings,
      divisions: DEFAULT_DIVISIONS
    }
  }

  get settings(): Settings {
    return this.state.settings
  }

  onChange(listener: (s: AppState) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private patch(p: Partial<AppState>): void {
    this.state = { ...this.state, ...p }
    for (const l of this.listeners) l(this.state)
  }

  /** 로그인 화면에 미리 채울 학번과 자동 로그인 여부 (비밀번호는 포함하지 않음) */
  private accountInfo(): Pick<AuthState, 'savedLoginId' | 'savedDivCode' | 'autoLogin'> {
    const account = loadAccount()
    return { savedLoginId: account.loginId, savedDivCode: account.divCode, autoLogin: hasCredentials() }
  }

  private setAuth(auth: Omit<AuthState, 'savedLoginId' | 'savedDivCode' | 'autoLogin' | 'sessionTimeoutMs'>): void {
    this.patch({ auth: { ...this.accountInfo(), sessionTimeoutMs: SESSION_TIMEOUT_MS, ...auth } })
  }

  async start(): Promise<void> {
    this.ip = await localIp()
    logger.info(`내 IP: ${this.ip}`)
    void this.loadDivisions()
    const ok = await this.silentLogin()
    if (!ok && this.state.auth.status !== 'loggedIn') {
      this.setAuth({ status: 'loggedOut', error: this.state.auth.error })
    }
  }

  private async loadDivisions(): Promise<void> {
    try {
      const list = await fetchUserDivisions(client, this.ip)
      // 원래 로그인 화면처럼 학부생·대학원생·교직원이 앞에 오게
      const order: string[] = [USER_DIV.undergraduate, USER_DIV.graduate, USER_DIV.staff]
      list.sort((a, b) => (order.indexOf(a.code) === -1 ? 99 : order.indexOf(a.code)) - (order.indexOf(b.code) === -1 ? 99 : order.indexOf(b.code)))
      if (list.length) this.patch({ divisions: list })
      logger.info(`사용자구분 ${list.length}개 받음 (학교 서버 연결 확인)`)
    } catch (e) {
      logger.warn('사용자구분 목록을 받지 못함:', errorMessage(e))
    }
  }

  /** 저장된 비밀번호로 조용히 로그인 (자동 로그인) */
  private async silentLogin(): Promise<boolean> {
    const c = loadCredentials()
    if (takeCredentialReadFailure()) {
      this.setAuth({ status: 'loggedOut', error: '저장된 자동 로그인 정보를 읽지 못해 삭제했어요. 다시 로그인해 주세요.' })
      return false
    }
    if (!c) return false
    this.setAuth({ status: 'loggingIn' })
    const result = await this.doLogin({ id: c.id, password: c.password, divCode: c.divCode, remember: true })
    if (result.ok) return true
    if (result.stage === 'auth-code') return false
    if (result.reason === 'bad-credentials' || result.reason === 'locked') {
      // 틀린 비밀번호로 반복 시도하면 계정이 잠길 수 있으므로 바로 지운다
      clearCredentials()
      logger.warn('저장된 비밀번호로 로그인 실패 — 저장된 비밀번호 삭제')
      this.setAuth({ status: 'loggedOut', error: `자동 로그인 실패: ${result.error}` })
    } else {
      this.setAuth({ status: 'loggedOut', error: result.error })
    }
    return false
  }

  /** 앱 로그인 화면에서 호출 */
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
      const step = await beginLogin(client, input)
      if (step.stage === 'auth-code') {
        this.pending = { input, user: step.user, cellPhone: step.cellPhone, remember: creds.remember }
        this.setAuth({ status: 'authCode', user: step.user, authCodeMasked: step.masked })
        return { ok: false, stage: 'auth-code', masked: step.masked }
      }
      this.complete(step.session, creds)
      return { ok: true }
    } catch (e) {
      return this.loginFailure(e)
    }
  }

  private loginFailure(e: unknown): LoginResult {
    if (e instanceof LoginFailed) {
      logger.warn(`로그인 실패 (${e.reason}): ${e.message}`)
      this.setAuth({ status: 'loggedOut', error: e.message })
      return { ok: false, error: e.message, reason: e.reason, notices: e.notices }
    }
    const error = e instanceof XpError ? e.message : friendlyError(e)
    logger.warn('로그인 오류:', errorMessage(e))
    this.setAuth({ status: 'loggedOut', error })
    return { ok: false, error, reason: 'server' }
  }

  /** 추가인증 번호 확인 → 로그인 마무리 */
  async verifyAuthCode(code: string): Promise<LoginResult> {
    const p = this.pending
    if (!p) return { ok: false, error: '인증을 다시 시작해 주세요.', reason: 'server' }
    try {
      const r = await checkAuthNumber(client, { userNo: p.user.userNo, ip: this.ip, code })
      if (r === 'wrong') return { ok: false, stage: undefined, error: '인증번호가 달라요. 다시 입력해 주세요.', reason: 'auth-wrong' }
      if (r === 'exceeded') return { ok: false, error: '인증 실패 횟수를 넘었어요. 인증번호를 다시 받아 주세요.', reason: 'auth-exceeded' }
      if (r === 'failed') {
        this.pending = null
        this.setAuth({ status: 'loggedOut', error: '인증에 실패했어요.' })
        return { ok: false, error: '인증에 실패했어요.', reason: 'auth-failed' }
      }
      const session = await finishLogin(client, p.input, p.user)
      this.pending = null
      this.complete(session, { id: p.input.id, password: p.input.password, divCode: p.input.divCode, remember: p.remember })
      return { ok: true }
    } catch (e) {
      return this.loginFailure(e)
    }
  }

  async resendAuthCode(): Promise<{ ok: true } | { ok: false; error: string }> {
    const p = this.pending
    if (!p) return { ok: false, error: '인증을 다시 시작해 주세요.' }
    try {
      await createAuthNumber(client, { userNo: p.user.userNo, ip: this.ip, cellPhone: p.cellPhone })
      return { ok: true }
    } catch (e) {
      return { ok: false, error: friendlyError(e) }
    }
  }

  async cancelAuthCode(): Promise<void> {
    this.pending = null
    this.setAuth({ status: 'loggedOut' })
  }

  private complete(session: LoginSession, creds: LoginCredentials): void {
    saveAccount({ loginId: creds.id, divCode: creds.divCode })
    if (creds.remember) saveCredentials({ id: creds.id, password: creds.password, divCode: creds.divCode })
    else clearCredentials()
    logger.info(`로그인: ${session.user.divCode} (${session.authUsers.length}개 권한, 다른 세션 ${session.otherSessions.length}개)`)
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
    this.idleTimer = setTimeout(() => {
      logger.info('세션 시간이 다 되어 자동 로그아웃')
      void this.endSession('세션 시간(2시간)이 지나 자동으로 로그아웃됐어요.')
    }, SESSION_TIMEOUT_MS)
  }

  async extendSession(): Promise<void> {
    const g = this.state.auth.globals
    if (!g) return
    try {
      await fetchMyMenu(client, g)
      this.touch()
    } catch (e) {
      await this.handleCallError(e)
    }
  }

  /**
   * 서버 세션을 끝낸다 (세션 키 반납 + 쿠키 삭제). 저장된 비밀번호는 그대로 두어 다음에 자동 로그인할 수 있게 —
   * 창을 닫을 때와 세션 시간이 다 됐을 때 쓴다
   */
  async endSession(error?: string): Promise<void> {
    if (this.idleTimer) clearTimeout(this.idleTimer)
    this.idleTimer = null
    const g = this.state.auth.globals
    if (g) {
      try {
        await releaseSession(client, g)
      } catch (e) {
        logger.warn('세션 반납 실패:', errorMessage(e))
      }
    }
    await clearSession().catch((e: unknown) => logger.warn('세션 정리 실패:', errorMessage(e)))
    this.pending = null
    this.patch({ menu: { tree: [], top: [], leaves: [], myMenu: [] } })
    this.setAuth({ status: 'loggedOut', error })
  }

  /** 사용자가 직접 로그아웃: 세션을 끝내고 저장된 비밀번호도 지운다 */
  async logout(): Promise<void> {
    await this.endSession()
    clearCredentials()
    this.patch({ auth: { ...this.state.auth, autoLogin: false } })
  }

  async forgetPassword(): Promise<void> {
    clearCredentials()
    this.patch({ auth: { ...this.state.auth, autoLogin: false } })
  }

  async enableAutoLogin(password: string): Promise<{ ok: true } | { ok: false; error: string }> {
    const account = loadAccount()
    if (this.state.auth.status !== 'loggedIn' || !account.loginId || !account.divCode) return { ok: false, error: '먼저 로그인해 주세요.' }
    if (!password) return { ok: false, error: '비밀번호를 입력해 주세요.' }
    if (!saveCredentials({ id: account.loginId, password, divCode: account.divCode })) return { ok: false, error: '이 PC 에서는 암호화 저장을 쓸 수 없어요.' }
    this.patch({ auth: { ...this.state.auth, autoLogin: true } })
    return { ok: true }
  }

  async endOtherSessions(): Promise<{ ok: true } | { ok: false; error: string }> {
    const g = this.state.auth.globals
    if (!g) return { ok: false, error: '로그인이 필요해요.' }
    try {
      await endOtherSessions(client, g)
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
    try {
      const all = await fetchTopMenu(client, g)
      const top = all.filter((m) => m.level === 0)
      const rootCode = g.divCode === USER_DIV.undergraduate ? STUDENT_MENU_ROOT : (top[0]?.code ?? STUDENT_MENU_ROOT)
      const left = await fetchLeftMenu(client, g, rootCode)
      const tree = buildMenuTree(left)
      const leaves = leafMenus(buildMenuTree(all))
      const fromTree = leafMenus(tree)
      // 왼쪽 트리의 말단도 검색에 포함 (상단 목록에 없을 수 있다)
      const seen = new Set(leaves.map((l) => l.code))
      for (const l of fromTree) if (!seen.has(l.code)) leaves.push(l)
      let myMenu = this.state.menu.myMenu
      try {
        myMenu = await fetchMyMenu(client, g)
      } catch (e) {
        logger.warn('마이메뉴를 받지 못함:', errorMessage(e))
      }
      this.patch({ menu: { tree, top, leaves, myMenu, loadedAt: Date.now() } })
      this.touch()
      logger.info(`메뉴: 대분류 ${top.length}, 트리 ${left.length}, 화면 ${leaves.length}`)
    } catch (e) {
      logger.warn('메뉴를 받지 못함:', errorMessage(e))
      this.patch({ menu: { ...this.state.menu, error: friendlyError(e) } })
      await this.handleCallError(e)
    }
  }

  async openMenu(menuCode: string): Promise<MenuAllow> {
    const g = this.state.auth.globals
    if (!g) return { allowed: false, pgmCode: menuCode, reason: 'ip-restricted' }
    const allow = await checkMenuAllowed(client, this.ip, menuCode)
    if (allow.allowed) {
      recordAccess(client, g, allow.pgmCode).then(
        (msgId) => {
          if (msgId === 'MSGI0132') void this.endSession('연결이 끊어졌어요. 다시 로그인해 주세요.')
        },
        (e: unknown) => logger.warn('접근 이력 기록 실패:', errorMessage(e))
      )
      const recent = [allow.pgmCode, ...this.settings.recent.filter((c) => c !== allow.pgmCode)].slice(0, 12)
      this.updateSettings({ recent })
    }
    this.touch()
    return allow
  }

  async addMyMenu(pgmCode: string): Promise<void> {
    const g = this.state.auth.globals
    if (!g) return
    await addMyMenu(client, g, pgmCode)
    this.patch({ menu: { ...this.state.menu, myMenu: await fetchMyMenu(client, g) } })
    this.touch()
  }

  async removeMyMenu(pgmCode: string): Promise<void> {
    const g = this.state.auth.globals
    if (!g) return
    await removeMyMenu(client, g, pgmCode)
    this.patch({ menu: { ...this.state.menu, myMenu: await fetchMyMenu(client, g) } })
    this.touch()
  }

  /* ───────── 화면의 서버 호출 ───────── */

  /** 세션이 끊어졌으면 저장된 비밀번호로 조용히 다시 로그인한다. 다시 시도해도 되면 true */
  private async handleCallError(e: unknown): Promise<boolean> {
    if (!(e instanceof XpSessionError)) return false
    logger.warn('세션이 끊어짐')
    if (hasCredentials() && this.state.auth.status === 'loggedIn') {
      const ok = await this.silentLogin()
      if (ok) return true
    }
    if (this.state.auth.status === 'loggedIn') this.setAuth({ status: 'loggedOut', error: '세션이 끊어졌어요. 다시 로그인해 주세요.' })
    return false
  }

  private txError(e: unknown): TxResult {
    if (e instanceof XpSessionError) return { ok: false, error: e.message, code: e.code, msgId: e.msgId, session: true }
    if (e instanceof XpError) return { ok: false, error: e.message, code: e.code, msgId: e.msgId }
    return { ok: false, error: friendlyError(e) }
  }

  /** 호출 결과를 로그에 (개인정보 없이: 처리 ID·데이터셋 이름·행 수·서버 메시지) */
  private logTx(label: string, datasets: XpDataset[] | undefined, outcome: TxResult): void {
    const inputs = (datasets ?? []).map((d) => `${d.id}[${d.columns.map((c) => c.id).join(',')}]×${d.rows.length}`).join(' ')
    if (outcome.ok) {
      const r = outcome.response
      const outs = Object.values(r.datasets).map((d) => `${d.id}(${d.rows.length})`).join(',')
      logger.info(`TX ${label} ← ${inputs || '-'} → ${r.msgId || 'OK'} ${r.msg ? `"${r.msg.slice(0, 120)}"` : ''} ${outs || '데이터셋 없음'}`)
    } else {
      logger.warn(`TX ${label} ← ${inputs || '-'} → 실패 code=${outcome.code ?? '-'} msgId=${outcome.msgId ?? '-'} "${outcome.error.slice(0, 200)}"${outcome.session ? ' (세션)' : ''}`)
    }
  }

  async transaction(opts: CallOptions): Promise<TxResult> {
    const label = `${opts.trId} @${opts.target ?? '기본'}`
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await client.call(opts)
        this.touch()
        const r: TxResult = { ok: true, response }
        this.logTx(label, opts.datasets, r)
        return r
      } catch (e) {
        if (attempt === 0 && (await this.handleCallError(e))) continue
        const r = this.txError(e)
        this.logTx(label, opts.datasets, r)
        return r
      }
    }
    return { ok: false, error: '요청을 처리하지 못했어요.' }
  }

  async commonTransaction(opts: CommonCallOptions): Promise<TxResult> {
    const label = `${opts.compNm}_pExecuteCommonService @${opts.target ?? '기본'} out=${Object.values(opts.outputs ?? {}).join(',')}`
    const datasets = [...(opts.search ? [opts.search] : []), ...Object.values(opts.inputs ?? {}).map((i) => i.dataset)]
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await client.commonCall(opts)
        this.touch()
        const r: TxResult = { ok: true, response }
        this.logTx(label, datasets, r)
        return r
      } catch (e) {
        if (attempt === 0 && (await this.handleCallError(e))) continue
        const r = this.txError(e)
        this.logTx(label, datasets, r)
        return r
      }
    }
    return { ok: false, error: '요청을 처리하지 못했어요.' }
  }

  async fetchForm(ref: string): Promise<{ ok: true; xml: string; url: string } | { ok: false; error: string }> {
    try {
      const url = resolveFormUrl(ref)
      const xml = await client.fetchText(url)
      logger.info(`화면 정의 ${ref} (${xml.length}자)`)
      return { ok: true, xml, url }
    } catch (e) {
      logger.warn(`화면 정의 ${ref} 실패: ${errorMessage(e)}`)
      return { ok: false, error: friendlyError(e) }
    }
  }

  async home(month?: string): Promise<HomeData> {
    const g = this.state.auth.globals
    const m = month ?? ymd().slice(0, 6)
    const [notices, calendar] = await Promise.all([
      fetchHomeNotices(client).catch((e: unknown) => {
        logger.warn('홈 공지를 받지 못함:', errorMessage(e))
        return []
      }),
      fetchMonthCalendar(client, m, g?.language ?? '').catch((e: unknown) => {
        logger.warn('학사 일정을 받지 못함:', errorMessage(e))
        return null
      })
    ])
    this.touch()
    return { notices, calendar, fetchedAt: Date.now() }
  }

  /* ───────── 설정 ───────── */

  updateSettings(patch: Partial<Settings>): void {
    const settings = sanitizeSettings({ ...this.settings, ...patch })
    const zoomChanged = settings.zoomLevel !== this.settings.zoomLevel
    this.settingsStore.write(settings)
    this.patch({ settings })
    if (zoomChanged) this.env.applyZoom(settings.zoomLevel)
  }
}
