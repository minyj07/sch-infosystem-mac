/**
 * 웹 미리보기용 가짜 서버 (npm run web). 실제 학교 서버에 접속하지 않고 shared/demo-data.ts 의 데모 자료를 보여 준다.
 * 주소 끝에 ?login 을 붙이면 로그인 화면부터 시작한다. 비밀번호 sms = 추가인증(인증번호 123456), wrong = 실패, 학번 dup = 다른 세션 있음
 */
import { LoginFailed, type LoginInput, type LoginSession } from '@shared/infosys/auth'
import { DEMO_FORM_GRADES, DEMO_GLOBALS, DEMO_USER, demoCommonTransaction, demoMenu, demoMenuRows, demoTransaction } from '@shared/demo-data'
import type { MenuNode, MyMenuItem } from '@shared/infosys/types'
import type { XpCaller } from '@shared/xplatform/client'
import { makeDataset, type XpDataset, type XpResponse, type XpRow } from '@shared/xplatform/dataset'
import type { Backend } from './backend'
import { DEFAULT_DIVISIONS } from './controller'
import { storage } from './storage'

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

const ok = (datasets: XpDataset[]): XpResponse => ({
  params: { ncMsgId: 'MSGI0001', ncMsg: '조회가 완료되었습니다.', ncMsgFlag: 'OK', ErrorCode: '0', ErrMsg: 'OK' },
  datasets: Object.fromEntries(datasets.map((d) => [d.id, d])),
  errorCode: 0,
  errorMsg: 'OK',
  msgId: 'MSGI0001',
  msg: '조회가 완료되었습니다.',
  msgFlag: 'OK'
})

/** 메뉴 트리 항목 → 서버 응답 행 (rowToMenu 가 읽는 컬럼) */
function menuRow(n: MenuNode): XpRow {
  return {
    MENU_CD: n.code,
    MENU_NM: n.name,
    MENU_LEVEL: String(n.level),
    UP_MENU_CD: n.upCode,
    LEAF_YN: n.leaf ? 'Y' : 'N',
    MRK_ORD: String(n.order),
    PGM_CD: n.pgmCode ?? '',
    PGM_PATH_NM: n.pgmPath ?? '',
    PGM_FILE_NM: n.pgmFile ?? '',
    FULL_PATH_NM: n.fullPath ?? '',
    USE_DIV_CD: n.useDivCode ?? '',
    UNIT_AFAR_CD: n.unitAfarCode ?? ''
  }
}

const myMenuRow = (m: MyMenuItem): XpRow => ({ PGM_CD: m.pgmCode, PGM_NM: m.pgmName, PGM_PATH_NM: m.pgmPath ?? '', PGM_FILE_NM: m.pgmFile ?? '', FULL_PATH_NM: m.fullPath ?? '' })

export function createDemoBackend(): Backend {
  const startLoggedOut = typeof location !== 'undefined' && /[?&]login\b/.test(location.search)
  const rows = demoMenuRows()
  const menu = demoMenu()
  let myMenu = [...menu.myMenu]
  if (!startLoggedOut) {
    // 자동 로그인으로 바로 들어가게 (웹 미리보기의 저장소는 메모리)
    void storage.saveAccount({ loginId: '20261234', divCode: 'C0080003' })
    void storage.savePassword('demo')
  }
  const session = (input: LoginInput): LoginSession => ({
    user: DEMO_USER,
    globals: DEMO_GLOBALS,
    authUsers: [],
    otherSessions: input.id === 'dup' ? [{ userId: input.id, ip: '10.0.0.9', loginAt: '20261027213000', active: 'Y' }] : []
  })
  const caller: XpCaller = {
    async call(opts) {
      await sleep(250)
      switch (opts.trId) {
        case 'COMFRAME_pSearchTopFrameMenu':
          return ok([makeDataset('RS_TOP_FRAME_MENU_LIST', rows.map(menuRow))])
        case 'COMFRAME_pSearchLeftFrameMenu':
          return ok([makeDataset('RS_LEFT_FRAME_MENU_LIST', rows.filter((r) => r.level >= 1).map(menuRow))])
        case 'COMFRAME_pSearchMyMenu':
          return ok([makeDataset('RS_COM_MY_MENU_LIST', myMenu.map(myMenuRow))])
        case 'COMFRAME_pInsertMyMenu': {
          const code = opts.params?.PGM_CD ?? ''
          const leaf = menu.leaves.find((l) => (l.pgmCode ?? l.code) === code)
          if (leaf && !myMenu.some((m) => m.pgmCode === code)) myMenu = [...myMenu, { pgmCode: code, pgmName: leaf.name, pgmPath: leaf.pgmPath, pgmFile: leaf.pgmFile, fullPath: leaf.fullPath }]
          return ok([])
        }
        case 'COMFRAME_pDeleteMyMenu':
          myMenu = myMenu.filter((m) => m.pgmCode !== opts.params?.PGM_CD)
          return ok([])
        case 'COMHIST_pInsertAccesHist':
        case 'COMFRAME_pReleaseStEcdKey':
        case 'COMFRAME_dDeleteComEcdkeySt':
          return ok([])
        default:
          return demoTransaction(opts)
      }
    },
    async commonCall(opts) {
      await sleep(250)
      return demoCommonTransaction(opts)
    },
    async fetchText() {
      await sleep(200)
      return DEMO_FORM_GRADES
    }
  }
  return {
    demo: true,
    caller,
    localIp: async () => '10.0.0.7',
    divisions: async () => DEFAULT_DIVISIONS,
    async beginLogin(input) {
      await sleep(600)
      if (input.password === 'wrong') throw new LoginFailed('bad-credentials', '학번(사번)이나 비밀번호가 맞지 않아요.', ['비밀번호 5회 오류 시 로그인이 제한됩니다. (현재 1회)'])
      if (input.password === 'sms') return { stage: 'auth-code', user: DEMO_USER, cellPhone: '01012345678', masked: '010-1**4-5*78' }
      return { stage: 'done', session: session(input) }
    },
    finishLogin: async (input) => session(input),
    createAuthNumber: async () => undefined,
    checkAuthNumber: async (p) => (p.code === '123456' ? 'ok' : 'wrong'),
    releaseSession: async () => undefined,
    endOtherSessions: async () => undefined,
    clearSession: async () => undefined
  }
}
