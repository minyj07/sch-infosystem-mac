/**
 * 브라우저 미리보기용 데모 API (npm run web). 실제 학교 서버에 접속하지 않는다.
 * 주소 끝에 ?login 을 붙이면 로그인 화면, 로그인 화면에서 비밀번호를 sms 로 넣으면 추가인증 화면을 볼 수 있다.
 */
import { DEFAULT_DIVISIONS, DEFAULT_SETTINGS, SESSION_TIMEOUT_MS, type AppApi, type AppState, type LoginResult } from '@common/ipc'
import { DEMO_FORM_GRADES, DEMO_GLOBALS, DEMO_USER, demoCommonTransaction, demoFormColumns, demoMenu, demoMenuRows, demoTransaction } from '@shared/demo-data'
import { buildMenuTree, leafMenus } from '@shared/infosys/menu'
import type { MenuNode } from '@shared/infosys/types'
import { flattenComponents, parseXfdl } from '@shared/xfdl/parse'
import { makeDataset } from '@shared/xplatform/dataset'
import { fetchHomeNotices, fetchMonthCalendar } from '@shared/infosys/home'
import type { XpCaller } from '@shared/xplatform/client'

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

export function createDemoApi(): AppApi {
  const params = new URLSearchParams(location.search)
  const loginPreview = params.has('login')
  const menu = demoMenu()
  let state: AppState = {
    version: '0.1.0',
    demo: true,
    auth: loginPreview
      ? { status: 'loggedOut', savedLoginId: '20261234', savedDivCode: 'C0080003', sessionTimeoutMs: SESSION_TIMEOUT_MS }
      : { status: 'loggedIn', user: DEMO_USER, globals: DEMO_GLOBALS, authUsers: [], otherSessions: [], lastActivityAt: Date.now(), savedLoginId: '20261234', savedDivCode: 'C0080003', autoLogin: true, sessionTimeoutMs: SESSION_TIMEOUT_MS },
    menu: loginPreview ? { tree: [], top: [], leaves: [], myMenu: [] } : { ...menu, loadedAt: Date.now() },
    settings: { ...DEFAULT_SETTINGS, recent: ['H001010101', 'H0010201'] },
    divisions: DEFAULT_DIVISIONS
  }
  const listeners = new Set<(s: AppState) => void>()
  const set = (patch: Partial<AppState>): void => {
    state = { ...state, ...patch }
    for (const l of listeners) l(state)
  }
  const touch = (): void => set({ auth: { ...state.auth, lastActivityAt: Date.now() } })
  // 개발 서버가 실제 화면 파일을 주면 (desktop/.local/sch-forms) 메뉴에 '실제 화면' 을 붙인다
  if (!loginPreview) {
    void loadRealForms().then((rows) => {
      if (!rows.length) return
      const tree = buildMenuTree([...demoMenuRows().filter((r) => r.level >= 1), ...rows])
      set({ menu: { ...state.menu, tree, leaves: leafMenus(tree), loadedAt: Date.now() } })
    })
  }
  const caller: XpCaller = {
    call: async (o) => demoTransaction(o),
    commonCall: async (o) => demoCommonTransaction(o),
    fetchText: async () => DEMO_FORM_GRADES
  }

  return {
    getState: async () => state,
    onState: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    onNavigate: () => () => undefined,
    login: async (c): Promise<LoginResult> => {
      set({ auth: { ...state.auth, status: 'loggingIn' } })
      await sleep(600)
      if (c.password === 'sms') {
        set({ auth: { ...state.auth, status: 'authCode', user: DEMO_USER, authCodeMasked: '010-1**4-5*78' } })
        return { ok: false, stage: 'auth-code', masked: '010-1**4-5*78' }
      }
      if (c.password === 'wrong') {
        set({ auth: { ...state.auth, status: 'loggedOut', error: '학번(사번)이나 비밀번호가 맞지 않아요.' } })
        return { ok: false, error: '학번(사번)이나 비밀번호가 맞지 않아요.', reason: 'bad-credentials', notices: ['비밀번호 5회 오류 시 로그인이 제한됩니다. (현재 1회)'] }
      }
      set({
        auth: { status: 'loggedIn', user: DEMO_USER, globals: DEMO_GLOBALS, authUsers: [], otherSessions: c.id === 'dup' ? [{ userId: c.id, ip: '10.0.0.9', loginAt: '20261027213000', active: 'Y' }] : [], lastActivityAt: Date.now(), savedLoginId: c.id, savedDivCode: c.divCode, autoLogin: c.remember, sessionTimeoutMs: SESSION_TIMEOUT_MS },
        menu: { ...menu, loadedAt: Date.now() }
      })
      return { ok: true }
    },
    verifyAuthCode: async (code) => {
      await sleep(400)
      if (code !== '123456') return { ok: false, error: '인증번호가 달라요. 다시 입력해 주세요. (데모: 123456)', reason: 'auth-wrong' }
      set({ auth: { ...state.auth, status: 'loggedIn', globals: DEMO_GLOBALS, authUsers: [], otherSessions: [], lastActivityAt: Date.now(), autoLogin: true }, menu: { ...menu, loadedAt: Date.now() } })
      return { ok: true }
    },
    resendAuthCode: async () => ({ ok: true }),
    cancelAuthCode: async () => set({ auth: { ...state.auth, status: 'loggedOut' } }),
    logout: async () => set({ auth: { ...state.auth, status: 'loggedOut', user: undefined, globals: undefined, autoLogin: false }, menu: { tree: [], top: [], leaves: [], myMenu: [] } }),
    forgetPassword: async () => set({ auth: { ...state.auth, autoLogin: false } }),
    enableAutoLogin: async () => {
      set({ auth: { ...state.auth, autoLogin: true } })
      return { ok: true }
    },
    extendSession: async () => touch(),
    endOtherSessions: async () => {
      set({ auth: { ...state.auth, otherSessions: [] } })
      return { ok: true }
    },
    refreshMenu: async () => set({ menu: { ...menu, loadedAt: Date.now() } }),
    openMenu: async (menuCode) => {
      const recent = [menuCode, ...state.settings.recent.filter((c) => c !== menuCode)].slice(0, 12)
      set({ settings: { ...state.settings, recent } })
      touch()
      return { allowed: true, pgmCode: menuCode }
    },
    addMyMenu: async (pgmCode) => {
      const leaf = state.menu.leaves.find((l) => (l.pgmCode ?? l.code) === pgmCode)
      if (leaf && !state.menu.myMenu.some((m) => m.pgmCode === pgmCode)) set({ menu: { ...state.menu, myMenu: [...state.menu.myMenu, { pgmCode, pgmName: leaf.name, pgmPath: leaf.pgmPath, pgmFile: leaf.pgmFile, fullPath: leaf.fullPath }] } })
    },
    removeMyMenu: async (pgmCode) => set({ menu: { ...state.menu, myMenu: state.menu.myMenu.filter((m) => m.pgmCode !== pgmCode) } }),
    transaction: async (opts) => {
      await sleep(350)
      touch()
      return { ok: true, response: demoTransaction(opts) }
    },
    commonTransaction: async (opts) => {
      await sleep(350)
      touch()
      return { ok: true, response: demoCommonTransaction(opts) }
    },
    fetchForm: async (ref) => {
      await sleep(250)
      const [pgmPath = '', pgmFile = ''] = ref.split('::')
      const file = pgmFile.replace(/\?.*$/, '')
      const real = await fetchRealForm(`${pgmPath.replace(/_/g, '/')}/${file}`)
      if (real) return { ok: true, xml: real, url: `https://st.sch.ac.kr/web/${pgmPath.replace(/_/g, '/')}/${file}` }
      // 데모에는 화면 파일이 하나뿐이라 제목만 메뉴 이름으로 바꿔 보여 준다
      const leaf = state.menu.leaves.find((l) => `${l.pgmPath}::${l.pgmFile}` === ref)
      const xml = leaf ? DEMO_FORM_GRADES.replace('titletext="개인별 누적 성적 조회"', `titletext="${leaf.name}"`) : DEMO_FORM_GRADES
      return { ok: true, xml, url: `https://st.sch.ac.kr/web/${ref.replace('::', '/')}` }
    },
    home: async (month) => {
      await sleep(300)
      const m = month ?? new Date().toISOString().slice(0, 7).replace('-', '')
      return { notices: await fetchHomeNotices(caller), calendar: await fetchMonthCalendar(caller, m), fetchedAt: Date.now() }
    },
    updateSettings: async (patch) => set({ settings: { ...state.settings, ...patch } }),
    openExternal: async (url) => {
      window.open(url, '_blank', 'noopener')
    },
    openDataFolder: async () => undefined,
    openNotices: async () => '브라우저 미리보기에서는 열 수 없어요.'
  }
}

/** 테스트·미리보기에서 쓰는 빈 데이터셋 */
export const emptyDataset = makeDataset('EMPTY', [])

/* ───────── 실제 화면 파일로 미리보기 (vite.web.config.ts 의 /sch-forms) ───────── */

async function loadRealForms(): Promise<MenuNode[]> {
  try {
    const res = await fetch('/sch-forms/index.json')
    if (!res.ok) return []
    const list = (await res.json()) as { path: string; title: string }[]
    const rows: MenuNode[] = [{ code: 'DEV', name: '실제 화면 (개발용)', level: 1, upCode: 'H001', leaf: false, order: 99, children: [] }]
    const groups = new Set<string>()
    list.forEach((f, i) => {
      const parts = f.path.split('/')
      const file = parts.pop() ?? ''
      const groupName = parts.slice(0, 2).join('/')
      const groupCode = `DEV_${parts.slice(0, 2).join('_')}`
      if (!groups.has(groupCode)) {
        groups.add(groupCode)
        rows.push({ code: groupCode, name: groupName, level: 2, upCode: 'DEV', leaf: false, order: groups.size, children: [] })
      }
      const name = `${file.replace(/\.xfdl$/, '')}${f.title ? ` · ${f.title}` : ''}`
      rows.push({ code: `DEV${String(i).padStart(4, '0')}`, name, level: 3, upCode: groupCode, leaf: true, order: i, pgmCode: `DEV${i}`, pgmPath: parts.join('_'), pgmFile: file, fullPath: `> 실제 화면 > ${groupName} > ${name}`, children: [] })
    })
    return rows
  } catch {
    return []
  }
}

async function fetchRealForm(path: string): Promise<string | null> {
  try {
    const res = await fetch(`/sch-forms/${path}`)
    if (!res.ok) return null
    const xml = await res.text()
    registerFormColumns(xml)
    return xml
  } catch {
    return null
  }
}

/** 가짜 응답 행을 만들 수 있게 화면이 정의한 데이터셋의 컬럼(정의·바인딩·표의 칸)을 기억한다 */
function registerFormColumns(xml: string): void {
  try {
    const form = parseXfdl(xml)
    const cols = new Map<string, Set<string>>()
    const add = (ds: string, col: string): void => {
      if (!ds || !col) return
      let set = cols.get(ds)
      if (!set) cols.set(ds, (set = new Set()))
      set.add(col)
    }
    for (const d of form.datasets) for (const c of d.columns) add(d.id, c)
    for (const b of form.binds) add(b.datasetId, b.columnId)
    for (const { comp } of flattenComponents(form.components)) {
      const ds = comp.grid?.bindDataset
      if (!ds) continue
      for (const f of comp.grid?.formats ?? []) for (const cell of f.body) if (cell.bind) add(ds, cell.bind)
    }
    for (const [ds, set] of cols) demoFormColumns[ds] = [...set]
  } catch {
    /* 화면을 못 읽으면 가짜 행 없이 */
  }
}
