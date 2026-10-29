/**
 * 메뉴: 상단 대분류, 왼쪽 트리, 마이메뉴, 메뉴 열기 허용 검사, 화면 버튼 권한, 접근 이력.
 * 원래 앱의 TopFrame.xfdl · MenuFrame.xfdl · CommButton.xfdl · comsvc_script.xjs 의 호출을 옮긴 것
 */
import { oneRow, type XpRow } from '../xplatform/dataset'
import type { XpCaller } from '../xplatform/client'
import { yn } from '../util'
import type { ButtonRoles, MenuAllow, MenuNode, MyMenuItem, SessionGlobals } from './types'

/** 학부생은 왼쪽 메뉴를 이 코드로 조회한다 (TopFrame: gv_UserDivCd == 'C0080003' → fn_LeftFrameSearch("H001")) */
export const STUDENT_MENU_ROOT = 'H001'

export function rowToMenu(r: XpRow): MenuNode {
  return {
    code: r.MENU_CD ?? '',
    name: (r.MENU_NM ?? '').trim(),
    level: Number(r.MENU_LEVEL ?? '0') || 0,
    upCode: r.UP_MENU_CD ?? '',
    leaf: yn(r.LEAF_YN),
    order: Number(r.MRK_ORD ?? '0') || 0,
    pgmCode: r.PGM_CD || undefined,
    pgmPath: r.PGM_PATH_NM || undefined,
    pgmFile: r.PGM_FILE_NM || undefined,
    fullPath: r.FULL_PATH_NM || undefined,
    helpPath: r.HELP_PATH_NM || undefined,
    personalInfo: r.PRSNL_INFO_INCL_YN ? yn(r.PRSNL_INFO_INCL_YN) : undefined,
    useDivCode: r.USE_DIV_CD || undefined,
    unitAfarCode: r.UNIT_AFAR_CD || undefined,
    children: []
  }
}

/** 메뉴 파라미터 (USER_NO·USER_DIV·AUTHRT_USER_NO·언어) */
function menuParams(g: SessionGlobals): Record<string, string> {
  return { USER_NO: g.userNo, USER_DIV: g.userDiv, AUTHRT_USER_NO: g.authUserNo, MULT_LANG_LANG_DIV_CD: g.language }
}

/** 상단 메뉴 전체 (대분류 MENU_LEVEL 0 과 그 아래 전부 — 빠른 검색에도 쓴다) */
export async function fetchTopMenu(client: XpCaller, g: SessionGlobals): Promise<MenuNode[]> {
  const res = await client.call({ trId: 'COMFRAME_pSearchTopFrameMenu', params: menuParams(g) })
  return (res.datasets.RS_TOP_FRAME_MENU_LIST?.rows ?? []).map(rowToMenu)
}

/** 어떤 대분류(또는 H001) 아래의 왼쪽 트리 */
export async function fetchLeftMenu(client: XpCaller, g: SessionGlobals, menuCode: string): Promise<MenuNode[]> {
  const res = await client.call({ trId: 'COMFRAME_pSearchLeftFrameMenu', params: { MENU_CD: menuCode, ...menuParams(g) } })
  return (res.datasets.RS_LEFT_FRAME_MENU_LIST?.rows ?? []).map(rowToMenu)
}

/**
 * 평평한 목록을 트리로. UP_MENU_CD 가 있으면 그것으로, 없으면 MENU_LEVEL 순서(트리 그리드가 그리던 방식)로 잇는다.
 * 뿌리에 해당하는 항목(부모가 목록에 없음)이 여러 개면 모두 돌려준다
 */
export function buildMenuTree(rows: MenuNode[]): MenuNode[] {
  const nodes = rows.map((r) => ({ ...r, children: [] as MenuNode[] }))
  const byCode = new Map(nodes.map((n) => [n.code, n]))
  const hasParents = nodes.some((n) => n.upCode && byCode.has(n.upCode))
  const roots: MenuNode[] = []
  if (hasParents) {
    for (const n of nodes) {
      const p = n.upCode ? byCode.get(n.upCode) : undefined
      if (p && p !== n) p.children.push(n)
      else roots.push(n)
    }
  } else {
    const stack: MenuNode[] = []
    for (const n of nodes) {
      while (stack.length && stack[stack.length - 1].level >= n.level) stack.pop()
      const p = stack[stack.length - 1]
      if (p) p.children.push(n)
      else roots.push(n)
      stack.push(n)
    }
  }
  const sortAll = (list: MenuNode[]): void => {
    list.sort((a, b) => a.order - b.order)
    for (const n of list) sortAll(n.children)
  }
  sortAll(roots)
  return roots
}

/** 트리에서 말단(열 수 있는 화면)만 */
export function leafMenus(tree: MenuNode[], out: MenuNode[] = []): MenuNode[] {
  for (const n of tree) {
    if (n.children.length === 0 && (n.leaf || n.pgmFile)) out.push(n)
    leafMenus(n.children, out)
  }
  return out
}

export function findMenu(tree: MenuNode[], code: string): MenuNode | undefined {
  for (const n of tree) {
    if (n.code === code) return n
    const c = findMenu(n.children, code)
    if (c) return c
  }
  return undefined
}

/** 메뉴를 열기 전 허용 검사 (교내 전산망 전용·특정 IP 전용 화면) */
export async function checkMenuAllowed(client: XpCaller, userIp: string, menuCode: string): Promise<MenuAllow> {
  const res = await client.call({ trId: 'COMFRAME_dAllowIpYn', params: { USER_IP: userIp, MENU_CD: menuCode } })
  const row = res.datasets.RS_ALLOW_INFO?.rows[0] ?? {}
  const allowed = (row.ALLOW_YN ?? 'Y') !== 'N'
  return {
    allowed,
    reason: allowed ? undefined : row.RES_MTHD === 'C0600002' ? 'campus-only' : 'ip-restricted',
    pgmCode: row.PGM_CD || menuCode
  }
}

export async function fetchMyMenu(client: XpCaller, g: SessionGlobals): Promise<MyMenuItem[]> {
  const res = await client.call({ trId: 'COMFRAME_pSearchMyMenu', params: { USER_NO: g.userNo, MULT_LANG_LANG_DIV_CD: g.language } })
  return (res.datasets.RS_COM_MY_MENU_LIST?.rows ?? []).map((r) => ({
    pgmCode: r.PGM_CD ?? r.MENU_CD ?? '',
    pgmName: (r.PGM_NM ?? r.MENU_NM ?? '').trim(),
    pgmPath: r.PGM_PATH_NM || undefined,
    pgmFile: r.PGM_FILE_NM || undefined,
    fullPath: r.FULL_PATH_NM || undefined
  }))
}

export async function addMyMenu(client: XpCaller, g: SessionGlobals, pgmCode: string): Promise<void> {
  await client.call({ trId: 'COMFRAME_pInsertMyMenu', params: { USER_NO: g.userNo, PGM_CD: pgmCode } })
}

export async function removeMyMenu(client: XpCaller, g: SessionGlobals, pgmCode: string): Promise<void> {
  await client.call({ trId: 'COMFRAME_pDeleteMyMenu', params: { USER_NO: g.userNo, PGM_CD: pgmCode } })
}

/** 화면 위 공통 버튼(조회·저장·엑셀·출력 …) 중 이 사용자에게 보이는 것 */
export async function fetchButtonRoles(client: XpCaller, g: SessionGlobals, menuCode: string): Promise<ButtonRoles> {
  const res = await client.call({
    trId: 'COMFRAME_pSearchProgramByBtnRole',
    params: { MENU_CD: menuCode, USER_NO: g.userNo, AUTHRT_USER_NO: g.authUserNo }
  })
  const r = res.datasets.RS_PROG_BTN_ROLE_LIST?.rows[0] ?? {}
  const on = (k: string): boolean => r[k] === '1' || yn(r[k])
  return {
    search: on('BTN_COM_SEARCH'),
    add: on('BTN_COM_ADD'),
    del: on('BTN_COM_DELETE'),
    save: on('BTN_COM_SAVE'),
    excel: on('BTN_COM_EXCEL'),
    print: on('BTN_COM_PRINT'),
    sms: on('BTN_COM_SMS'),
    mail: on('BTN_COM_MAIL'),
    memo: on('BTN_COM_MEMO'),
    help: on('BTN_COM_HELP'),
    changeReq: on('BTN_COM_CHG_REQ')
  }
}

/** 프로그램 접근 이력 (화면을 열 때 C0130001). 원래 앱이 화면마다 남기던 것 — 서버가 세션 키를 함께 확인한다 */
export async function recordAccess(client: XpCaller, g: SessionGlobals, pgmCode: string, accessCode = 'C0130001'): Promise<string> {
  const res = await client.call({
    trId: 'COMHIST_pInsertAccesHist',
    datasets: [
      oneRow('ncFieldMap', {
        USER_NO: g.transactionUserId,
        PGM_CD: pgmCode,
        PGM_ACCES_DIV_CD: accessCode,
        IP: g.userIp,
        TRANSATION_ECDKEY: g.ecdKey,
        EMP_STD_NO: g.stdNo,
        DEPT_CD: g.deptCode,
        USER_DIV_CD: g.divCode,
        USER_DTL_DIV_CD: g.dtlDivCode,
        EMP_DIV_CD: g.empDivCode,
        SCH_REGI_DIV_CD: g.schRegiDivCode,
        AUTHRT_HANDOW_YN: g.transactionUserId !== g.userNo ? 'Y' : 'N'
      })
    ]
  })
  // MSGI0132 = 연결이 끊어졌습니다 (원래 앱은 이때 종료한다)
  return res.msgId
}
