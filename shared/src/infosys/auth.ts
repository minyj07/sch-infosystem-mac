/**
 * 로그인 절차 (원래 앱의 frame/Login.xfdl · EnhAuth.xfdl · SessionChk.xfdl 을 옮긴 것).
 *
 *   1. 사용자구분 목록            COMFRAME_dSearchUserDivCd
 *   2. 비밀번호 오류 횟수 확인     COMFRAME_dSearchPmSession   (5회 넘으면 안내문만 보여 주고 멈춤)
 *   3. 로그인                     login.xpl                   (실패하면 MSGI0004/0005 + COMFRAME_dCheckAfterLogin 의 안내문)
 *   4. 추가인증(SMS) 필요 여부     COMFRAME_pSearchEnhAuthYn   → 필요하면 인증번호 발급·확인
 *   5. 세션 키·중복 로그인 확인    COMFRAME_pGetStEcdKey
 *   6. 권한 목록                  COMFRAME_pSearchUserDiv
 *
 * 비밀번호는 학교 서버(st.sch.ac.kr, HTTPS)에만 보낸다.
 */
import { firstRow, oneRow, type XpRow } from '../xplatform/dataset'
import { XpError, type XpCaller } from '../xplatform/client'
import { SERVICE_TARGETS } from '../xplatform/services'
import type { AuthUser, OtherSession, SessionGlobals, UserDivision, UserInfo } from './types'

export interface LoginInput {
  divCode: string
  id: string
  password: string
  ip: string
}

export type LoginFailReason = 'bad-credentials' | 'locked' | 'retired' | 'auth-failed' | 'server'

export class LoginFailed extends Error {
  readonly reason: LoginFailReason
  /** 서버가 함께 준 안내문 (비밀번호 오류 횟수 등) */
  readonly notices: string[]
  constructor(reason: LoginFailReason, message: string, notices: string[] = []) {
    super(message)
    this.name = 'LoginFailed'
    this.reason = reason
    this.notices = notices
  }
}

export interface LoginSession {
  user: UserInfo
  globals: SessionGlobals
  authUsers: AuthUser[]
  /** 같은 계정으로 다른 곳에 열려 있는 세션 (끊을 수 있다) */
  otherSessions: OtherSession[]
}

export type LoginStep =
  | { stage: 'done'; session: LoginSession }
  /** 추가인증: 휴대폰으로 보낸 6자리 인증번호가 필요하다 (인증번호는 이미 보냈다) */
  | { stage: 'auth-code'; user: UserInfo; cellPhone: string; masked: string }

/** 로그인 데이터셋(DS_LOGIN) 한 행 — 뒤 단계(세션 키)에서도 같은 행을 보낸다 */
function loginRow(input: LoginInput, extra: XpRow = {}): XpRow {
  return {
    USER_DIV_CD: input.divCode,
    EMP_STD_NO: input.id,
    PASSWD: input.password,
    USER_IP: input.ip,
    SERVER_URL: SERVICE_TARGETS.SvnNexcoreCPJ,
    USER_ID: '',
    MSG_ID: '',
    ...extra
  }
}

/** 로그인 화면의 사용자구분 목록 (로그인 없이 된다) */
export async function fetchUserDivisions(client: XpCaller, ip: string): Promise<UserDivision[]> {
  const res = await client.call({ trId: 'COMFRAME_dSearchUserDivCd', datasets: [oneRow('ncFieldMap', { USER_IP: ip })] })
  return (res.datasets.RS_USER_DIV_CD?.rows ?? []).map((r) => ({ code: r.CMN_CD ?? '', name: (r.CMN_NM ?? '').trim() })).filter((d) => d.code)
}

export function rowToUser(r: XpRow): UserInfo {
  return {
    userNo: r.USER_NO ?? '',
    stdNo: r.EMP_STD_NO ?? '',
    name: (r.USER_NM ?? '').trim(),
    engName: r.ENG_NM || undefined,
    deptCode: r.DEPT_CD ?? '',
    deptName: (r.DEPT_NM ?? '').trim(),
    divCode: r.USER_DIV_CD ?? '',
    dtlDivCode: r.USER_DTL_DIV_CD ?? '',
    empDivCode: r.EMP_DIV_CD ?? '',
    holdOffiStsCode: r.HOLD_OFFI_STS_CD ?? '',
    schRegiDivCode: r.SCH_REGI_DIV_CD ?? '',
    cellPhone: r.CELL_PHONE || undefined,
    email: r.EMAIL || undefined,
    language: r.MULT_LANG_DIV_CD ?? '',
    fwkKey: r.FWK_KEY ?? '',
    mainPgmCode: r.PGM_CD || undefined
  }
}

function rowToAuthUser(r: XpRow): AuthUser {
  return {
    userDiv: r.USER_DIV ?? '',
    userName: (r.USER_NM ?? '').trim(),
    userNo: r.USER_NO ?? '',
    authUserNo: r.AUTHRT_USER_NO ?? '',
    authUserName: (r.AUTHRT_USER_NM ?? '').trim(),
    divCode: r.USER_DIV_CD ?? '',
    dtlDivCode: r.USER_DTL_DIV_CD ?? '',
    stdNo: r.EMP_STD_NO ?? '',
    deptCode: r.DEPT_CD ?? '',
    deptName: (r.DEPT_NM ?? '').trim(),
    ownDeptCode: r.OWN_DEPT_CD ?? '',
    ownDeptName: (r.OWN_DEPT_NM ?? '').trim()
  }
}

/** 로그인 응답과 권한 목록으로 화면들이 쓸 전역값을 만든다 (원래 앱의 Login.xfdl 'login' 분기) */
export function makeGlobals(user: UserInfo, ip: string, ecdKey: string, authUsers: AuthUser[]): SessionGlobals {
  const first = authUsers[0]
  return {
    userNo: user.userNo,
    userName: user.name,
    stdNo: user.stdNo,
    divCode: user.divCode,
    dtlDivCode: user.dtlDivCode,
    empDivCode: user.empDivCode,
    deptCode: user.deptCode,
    deptName: user.deptName,
    schRegiDivCode: user.schRegiDivCode,
    holdOffiStsCode: user.holdOffiStsCode,
    cellPhone: user.cellPhone ?? '',
    email: user.email ?? '',
    language: user.language,
    authKey: user.fwkKey,
    transactionUserId: user.userNo,
    ecdKey,
    userIp: ip,
    // 권한 이양 없이 본인 계정으로 쓸 때: 원래 앱도 gv_AuthUserNo 를 비워 둔 채 메뉴를 조회한다
    authUserNo: '',
    authUserName: '',
    ownDeptCode: first?.ownDeptCode ?? '',
    ownDeptName: first?.ownDeptName ?? '',
    userDiv: first?.userDiv ?? ''
  }
}

/** 비밀번호 오류 횟수·안내문 */
async function preLogin(client: XpCaller, input: LoginInput): Promise<{ failCount: number; notices: string[] }> {
  const res = await client.call({
    trId: 'COMFRAME_dSearchPmSession',
    datasets: [oneRow('ncFieldMap', { USER_DIV_CD: input.divCode, EMP_STD_NO: input.id })]
  })
  const ds = res.datasets.RS_PM_SESSION
  const row = firstRow(ds)
  const failCount = ds && ds.rows.length ? Number(row.PWD_FAIL_CNT ?? '0') || 0 : 0
  return { failCount, notices: [row.PW_NOTICE1, row.PW_NOTICE2].filter((s): s is string => !!s && s.trim() !== '') }
}

/** 로그인 실패 뒤 안내문 (COMFRAME_dCheckAfterLogin) */
async function postLoginNotices(client: XpCaller, input: LoginInput, msgId: string): Promise<string[]> {
  try {
    const res = await client.call({ trId: 'COMFRAME_dCheckAfterLogin', datasets: [oneRow('ncFieldMap', loginRow(input, { MSG_ID: msgId }))] })
    const row = firstRow(res.datasets.RS_PM_SESSION)
    return [row.PW_NOTICE1, row.PW_NOTICE2].filter((s): s is string => !!s && s.trim() !== '')
  } catch {
    return []
  }
}

/** 로그인 1~4 단계. 추가인증이 필요하면 'auth-code' 를 돌려주고, 아니면 끝까지 간다 */
export async function beginLogin(client: XpCaller, input: LoginInput): Promise<LoginStep> {
  const pre = await preLogin(client, input)
  if (pre.failCount > 4) {
    throw new LoginFailed('locked', pre.notices[0] ?? '비밀번호를 여러 번 틀려 로그인이 제한됐어요. 포털에서 비밀번호를 다시 설정해 주세요.', pre.notices)
  }
  let user: UserInfo
  try {
    const res = await client.call({ trId: 'login', target: 'SvnNexcoreCPJ::login.xpl', datasets: [oneRow('ncFieldMap', loginRow(input))] })
    const row = res.datasets.ncFieldMap?.rows[0] ?? Object.values(res.datasets)[0]?.rows[0]
    if (!row || !row.USER_NO) throw new LoginFailed('server', '로그인 응답에 사용자 정보가 없어요.')
    user = rowToUser(row)
  } catch (e) {
    if (e instanceof XpError && (e.msgId === 'MSGI0004' || e.msgId === 'MSGI0005' || /일치하는 정보/.test(e.message))) {
      const notices = await postLoginNotices(client, input, e.msgId)
      throw new LoginFailed('bad-credentials', '학번(사번)이나 비밀번호가 맞지 않아요.', notices)
    }
    throw e
  }
  if (user.holdOffiStsCode === '2') throw new LoginFailed('retired', '퇴직한 사용자예요.')

  const enh = await client.call({ trId: 'COMFRAME_pSearchEnhAuthYn', datasets: [oneRow('ncFieldMap', loginRow(input, { USER_ID: user.userNo }))] })
  if (firstRow(enh.datasets.RS_ENH_AUTH_YN).ENH_AUTH_YN === 'Y') {
    const cellPhone = (user.cellPhone ?? '').replace(/[^0-9]/g, '')
    await createAuthNumber(client, { userNo: user.userNo, ip: input.ip, cellPhone })
    return { stage: 'auth-code', user, cellPhone, masked: maskPhone(cellPhone) }
  }
  return { stage: 'done', session: await finishLogin(client, input, user) }
}

/** 010-1**4-5*78 처럼 가린다 (원래 앱과 같은 모양) */
export function maskPhone(digits: string): string {
  if (digits.length < 10) return digits
  return `${digits.slice(0, 3)}-${digits.slice(3, 4)}**${digits.slice(6, 7)}-${digits.slice(7, 8)}*${digits.slice(9, 11)}`
}

/** 추가인증 번호 발급 (SMS) */
export async function createAuthNumber(client: XpCaller, p: { userNo: string; ip: string; cellPhone: string; transDiv?: string }): Promise<void> {
  await client.call({
    trId: 'COMFRAME_dCreateAuthNum',
    datasets: [oneRow('ncFieldMap', { USER_NO: p.userNo, USER_IP: p.ip, CELL_PHONE: p.cellPhone, TRANS_DIV: p.transDiv ?? 'SMS' })]
  })
}

export type AuthCodeResult = 'ok' | 'wrong' | 'exceeded' | 'failed'

/** 추가인증 번호 확인 */
export async function checkAuthNumber(client: XpCaller, p: { userNo: string; ip: string; code: string }): Promise<AuthCodeResult> {
  const res = await client.call({
    trId: 'COMFRAME_dCheckAuthNum',
    datasets: [oneRow('ncFieldMap', { USER_NO: p.userNo, USER_IP: p.ip, AUTH_NUM: p.code })]
  })
  switch (firstRow(res.datasets.RS_RESULT).RESULT) {
    case '1':
      return 'ok'
    case '2':
      return 'wrong'
    case '3':
      return 'exceeded'
    default:
      return 'failed'
  }
}

/** 로그인 5~6 단계: 세션 키와 중복 로그인, 권한 목록 */
export async function finishLogin(client: XpCaller, input: LoginInput, user: UserInfo): Promise<LoginSession> {
  const ecd = await client.call({
    trId: 'COMFRAME_pGetStEcdKey',
    datasets: [oneRow('ncFieldMap', loginRow(input, { USER_ID: user.userNo }))]
  })
  const ecdKey = firstRow(ecd.datasets.RS_ECDKEY).TRANSACTION_ECDKEY ?? ''
  const otherSessions: OtherSession[] = (ecd.datasets.RS_COM_ECDKEY_ST?.rows ?? []).map((r) => ({
    userId: r.USER_ID ?? '',
    ip: r.USER_IP ?? '',
    loginAt: r.LOGIN_DT_TM ?? '',
    active: r.ACTIVE ?? ''
  }))
  const au = await client.call({ trId: 'COMFRAME_pSearchUserDiv', params: { USER_NO: user.userNo } })
  const authUsers = (au.datasets.RS_USER_DIV_LIST?.rows ?? []).map(rowToAuthUser)
  return { user, globals: makeGlobals(user, input.ip, ecdKey, authUsers), authUsers, otherSessions }
}

/** 다른 곳의 세션 끊기 (SessionChk 의 '예') */
export async function endOtherSessions(client: XpCaller, g: Pick<SessionGlobals, 'userNo' | 'userIp'>): Promise<void> {
  await client.call({ trId: 'COMFRAME_dDeleteComEcdkeySt', params: { USER_ID: g.userNo, USER_IP: g.userIp } })
}

/** 로그아웃: 세션 키 반납 (TopFrame_onbeforeclose) */
export async function releaseSession(client: XpCaller, g: Pick<SessionGlobals, 'userNo' | 'userIp' | 'ecdKey'>): Promise<void> {
  await client.call({ trId: 'COMFRAME_pReleaseStEcdKey', params: { USER_ID: g.userNo, USER_IP: g.userIp, TRANSATION_ECDKEY: g.ecdKey } })
}
