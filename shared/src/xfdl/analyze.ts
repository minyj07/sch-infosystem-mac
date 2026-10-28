/**
 * 화면 스크립트(xscript — 자바스크립트와 거의 같다) 분석.
 *
 * 스크립트를 실행하지는 않는다. 대신 어떤 함수가 어떤 서버 호출(gfn_Transaction / gfn_CommTransaction)을 하고,
 * 그 전에 조회조건 데이터셋에 어떤 값을 넣는지(DS_X.setColumn), 변수에 무엇을 대입하는지, 함수를 어떤 인자로
 * 부르는지를 읽어 둔다. 그러면 '조회' 버튼이 원래 화면과 같은 요청을 보낼 수 있다.
 */

export interface ValueToken {
  kind: 'str' | 'ref'
  value: string
}

export interface TransactionCall {
  /** 호출이 들어 있는 함수 이름 */
  fn: string
  /** 사용자 지정 서비스 ID (콜백의 case 에 쓰인다) */
  svcId: string
  /** "SvnNexcoreUPJ::standard.xpl" (변수면 풀어 둔다, 없으면 '') */
  target: string
  /** target 을 못 풀었을 때 원래 식 (예: parent.serviceTarget_tpj) */
  targetExpr?: string
  /** 보내는 데이터셋: 서버 이름=클라이언트 이름(:모드) */
  inputs: { server: string; client: string; mode?: string }[]
  /** 받는 데이터셋: 클라이언트 이름=서버 이름 */
  outputs: { client: string; server: string }[]
  /** argument 문자열의 토큰 ("ncTrId=" + trID + " STD_NO=" + gv_UserEmpStdNo …) */
  args: ValueToken[]
  /** ncTrId 값 (풀 수 있으면) */
  trId?: string
  callback: string
  /** gfn_CommTransaction 이면 ncCompNm */
  compNm?: string
  common: boolean
  /** 호출 문 전체 (디버그용) */
  raw: string
}

export interface SetColumn {
  fn: string
  dataset: string
  column: string
  /** 값 식 (그대로) */
  expr: string
  tokens: ValueToken[]
}

export interface Assignment {
  /** 함수 밖(스크립트 맨 위)이면 null */
  fn: string | null
  name: string
  expr: string
  /** 함수 본문 안에서의 위치 (차례 판단용) */
  at: number
}

export interface ScriptInfo {
  functions: Record<string, string>
  /** 함수 이름 → 매개변수 이름 */
  params: Record<string, string[]>
  /** 스크립트 맨 위의 var 선언 (serviceTarget 등) — 문자열 값만 */
  vars: Record<string, string>
  /** 모든 대입문 (var 포함). 변수 값이 어디서 오는지 따라갈 때 쓴다 */
  assignments: Assignment[]
  transactions: TransactionCall[]
  setColumns: SetColumn[]
  /** 함수 → 그 안에서 부르는 스크립트 함수들 (나타나는 차례로) */
  calls: Record<string, string[]>
  /** 함수 → (부르는 함수 → 처음 부를 때의 인자 식들) */
  callArgs: Record<string, Record<string, string[]>>
}

/** 주석을 지운다 (문자열 안의 // 는 대강 보호) */
export function stripComments(s: string): string {
  let out = ''
  let i = 0
  const n = s.length
  while (i < n) {
    const c = s[i]
    if (c === '"' || c === "'") {
      let j = i + 1
      while (j < n && s[j] !== c) {
        if (s[j] === '\\') j++
        j++
      }
      out += s.slice(i, j + 1)
      i = j + 1
      continue
    }
    if (c === '/' && s[i + 1] === '/') {
      while (i < n && s[i] !== '\n') i++
      continue
    }
    if (c === '/' && s[i + 1] === '*') {
      const end = s.indexOf('*/', i + 2)
      i = end < 0 ? n : end + 2
      continue
    }
    out += c
    i++
  }
  return out
}

/** 괄호·따옴표 짝을 맞춰 가며 open 위치부터 닫는 짝의 위치를 찾는다 */
export function matchClose(s: string, open: number, pair: [string, string]): number {
  let depth = 0
  for (let i = open; i < s.length; i++) {
    const c = s[i]
    if (c === '"' || c === "'") {
      let j = i + 1
      while (j < s.length && s[j] !== c) {
        if (s[j] === '\\') j++
        j++
      }
      i = j
      continue
    }
    if (c === pair[0]) depth++
    else if (c === pair[1] && --depth === 0) return i
  }
  return -1
}

/** 함수 정의를 이름 → 본문으로, 매개변수도 함께 */
export function extractFunctions(script: string): { functions: Record<string, string>; params: Record<string, string[]> } {
  const functions: Record<string, string> = {}
  const params: Record<string, string[]> = {}
  const re = /function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/g
  let m: RegExpExecArray | null
  while ((m = re.exec(script))) {
    const open = m.index + m[0].length - 1
    const close = matchClose(script, open, ['{', '}'])
    if (close < 0) break
    functions[m[1]] = script.slice(open + 1, close)
    params[m[1]] = m[2]
      .split(',')
      .map((p) => p.trim().replace(/\s*:.*$/, ''))
      .filter(Boolean)
    re.lastIndex = close
  }
  return { functions, params }
}

/** 최상위 쉼표로 인자 나누기 */
export function splitArgs(s: string): string[] {
  const args: string[] = []
  let cur = ''
  let depth = 0
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '"' || c === "'") {
      let j = i + 1
      while (j < s.length && s[j] !== c) {
        if (s[j] === '\\') j++
        j++
      }
      cur += s.slice(i, j + 1)
      i = j
      continue
    }
    if (c === '(' || c === '[' || c === '{') depth++
    if (c === ')' || c === ']' || c === '}') depth--
    if (c === ',' && depth === 0) {
      args.push(cur.trim())
      cur = ''
    } else cur += c
  }
  if (cur.trim()) args.push(cur.trim())
  return args
}

export function unquote(s: string): string {
  return s.slice(1, -1).replace(/\\(.)/g, '$1')
}

/** "a" + b + "c" 를 토큰으로. 문자열이 아닌 조각은 ref (식 그대로) */
export function tokenize(expr: string): ValueToken[] {
  const parts: string[] = []
  let cur = ''
  let depth = 0
  for (let i = 0; i < expr.length; i++) {
    const c = expr[i]
    if (c === '"' || c === "'") {
      let j = i + 1
      while (j < expr.length && expr[j] !== c) {
        if (expr[j] === '\\') j++
        j++
      }
      cur += expr.slice(i, j + 1)
      i = j
      continue
    }
    if (c === '(' || c === '[') depth++
    if (c === ')' || c === ']') depth--
    if (c === '+' && depth === 0) {
      parts.push(cur.trim())
      cur = ''
    } else cur += c
  }
  if (cur.trim()) parts.push(cur.trim())
  return parts.map((p) => (/^["']/.test(p) ? { kind: 'str', value: unquote(p) } : { kind: 'ref', value: p }))
}

/** 토큰 중 문자열만 이어 붙인다 (ref 는 refs 에서, 없으면 빈 글자) */
export function joinStrings(tokens: ValueToken[], refs: Record<string, string> = {}): string {
  return tokens.map((t) => (t.kind === 'str' ? t.value : (refs[t.value] ?? ''))).join('')
}

function parseDsMap(s: string, direction: 'in' | 'out'): { a: string; b: string; mode?: string }[] {
  const out: { a: string; b: string; mode?: string }[] = []
  for (const part of s.split(/\s+/)) {
    if (!part) continue
    const eq = part.indexOf('=')
    if (eq < 0) continue
    let a = part.slice(0, eq)
    let b = part.slice(eq + 1)
    let mode: string | undefined
    const target = direction === 'in' ? b : a
    const colon = target.lastIndexOf(':')
    if (colon > 0 && /^[AaUuNn]$/.test(target.slice(colon + 1))) {
      mode = target.slice(colon + 1).toUpperCase()
      if (direction === 'in') b = target.slice(0, colon)
      else a = target.slice(0, colon)
    }
    out.push({ a, b, mode })
  }
  return out
}

/** var trID = "…" 같은 문자열 선언을 모은다 */
function collectStringVars(body: string, into: Record<string, string>): void {
  const re = /(?:var\s+)?([A-Za-z_$][\w$]*)\s*=\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')\s*;/g
  let m: RegExpExecArray | null
  while ((m = re.exec(body))) into[m[1]] = unquote(m[2])
}

/** 모든 대입문 (name = 식; · var name = 식;) — 비교(==·!=·<=·>=)는 제외 */
function collectAssignments(fn: string | null, body: string, into: Assignment[]): void {
  const re = /(?:^|[;{}\n\r])\s*(?:var\s+)?([A-Za-z_$][\w$]*)\s*=(?![=])\s*([^;\n]+?)\s*;/g
  let m: RegExpExecArray | null
  while ((m = re.exec(body))) {
    const expr = m[2].trim()
    if (!expr || /^function\b/.test(expr)) continue
    into.push({ fn, name: m[1], expr, at: m.index })
  }
}

function findTransactions(fn: string, body: string, vars: Record<string, string>): TransactionCall[] {
  const out: TransactionCall[] = []
  const local = { ...vars }
  collectStringVars(body, local)
  const re = /gfn_(Comm)?Transaction\s*\(/g
  let m: RegExpExecArray | null
  while ((m = re.exec(body))) {
    const open = m.index + m[0].length - 1
    const close = matchClose(body, open, ['(', ')'])
    if (close < 0) break
    const args = splitArgs(body.slice(open + 1, close))
    const common = !!m[1]
    const str = (i: number): string => (args[i] ? joinStrings(tokenize(args[i]), local) : '')
    const argTokens = tokenize(args[4] ?? '')
    const argStr = joinStrings(argTokens, local)
    const targetTokens = tokenize(args[1] ?? '')
    const target = joinStrings(targetTokens, local)
    const tx: TransactionCall = {
      fn,
      svcId: str(0),
      target,
      targetExpr: target ? undefined : args[1]?.trim() || undefined,
      inputs: parseDsMap(str(2), 'in').map((x) => ({ server: x.a, client: x.b, mode: x.mode })),
      outputs: parseDsMap(str(3), 'out').map((x) => ({ client: x.a, server: x.b })),
      args: argTokens,
      callback: str(5),
      common,
      raw: body.slice(m.index, close + 1)
    }
    if (common) {
      const comp = /ncCompNm=([A-Za-z0-9_]+)/.exec(argStr)
      tx.compNm = comp?.[1]
      tx.trId = tx.compNm ? `${tx.compNm}_pExecuteCommonService` : undefined
    } else {
      const tr = /ncTrId=([A-Za-z0-9_.]+)/.exec(argStr)
      tx.trId = tr?.[1]
    }
    out.push(tx)
    re.lastIndex = close
  }
  return out
}

function findSetColumns(fn: string, body: string): SetColumn[] {
  const out: SetColumn[] = []
  const re = /([A-Za-z_$][\w$.]*)\.setColumn\s*\(/g
  let m: RegExpExecArray | null
  while ((m = re.exec(body))) {
    const open = m.index + m[0].length - 1
    const close = matchClose(body, open, ['(', ')'])
    if (close < 0) break
    const args = splitArgs(body.slice(open + 1, close))
    const col = args[1]
    if (col && /^["']/.test(col)) {
      const dataset = m[1].replace(/^this\./, '').replace(/^.*\./, '')
      out.push({ fn, dataset, column: unquote(col), expr: args[2] ?? '', tokens: tokenize(args[2] ?? '') })
    }
    re.lastIndex = close
  }
  return out
}

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** 글(함수 본문 조각) 안에서 부르는 스크립트 함수 이름들 (나타나는 차례로) */
function calledIn(names: string[], text: string, except?: string): { name: string; at: number; args: string[] }[] {
  const out: { name: string; at: number; args: string[] }[] = []
  for (const name of names) {
    if (name === except) continue
    const m = new RegExp(`(?<![\\w$.])${escapeRe(name)}\\s*\\(`).exec(text)
    if (!m) continue
    const open = m.index + m[0].length - 1
    const close = matchClose(text, open, ['(', ')'])
    out.push({ name, at: m.index, args: close > 0 ? splitArgs(text.slice(open + 1, close)) : [] })
  }
  return out.sort((a, b) => a.at - b.at)
}

export function analyzeScript(scriptRaw: string): ScriptInfo {
  const script = stripComments(scriptRaw)
  const { functions, params } = extractFunctions(script)
  // 함수 밖의 선언
  let top = script
  for (const body of Object.values(functions)) top = top.replace(body, '')
  const vars: Record<string, string> = {}
  collectStringVars(top, vars)
  const assignments: Assignment[] = []
  collectAssignments(null, top, assignments)
  const transactions: TransactionCall[] = []
  const setColumns: SetColumn[] = []
  const calls: Record<string, string[]> = {}
  const callArgs: Record<string, Record<string, string[]>> = {}
  const names = Object.keys(functions)
  for (const [fn, body] of Object.entries(functions)) {
    transactions.push(...findTransactions(fn, body, vars))
    setColumns.push(...findSetColumns(fn, body))
    collectAssignments(fn, body, assignments)
    const list = calledIn(names, body, fn)
    calls[fn] = list.map((c) => c.name)
    callArgs[fn] = Object.fromEntries(list.map((c) => [c.name, c.args]))
  }
  return { functions, params, vars, assignments, transactions, setColumns, calls, callArgs }
}

/** 콜백 함수 안에서 case "svcId" 로 시작해 다음 case/break 까지의 글 (그 안의 호출을 따라가려고) */
export function callbackBranch(info: ScriptInfo, callback: string, svcId: string): string {
  const body = info.functions[callback]
  if (!body) return ''
  const re = new RegExp(`case\\s*["']${escapeRe(svcId)}["']\\s*:`)
  const m = re.exec(body)
  if (!m) {
    // if (sSvcId == "X") 모양
    const m2 = new RegExp(`==\\s*["']${escapeRe(svcId)}["']\\s*\\)\\s*\\{`).exec(body)
    if (!m2) return ''
    const open = m2.index + m2[0].length - 1
    const close = matchClose(body, open, ['{', '}'])
    return close > 0 ? body.slice(open + 1, close) : ''
  }
  const start = m.index + m[0].length
  const rest = body.slice(start)
  const end = rest.search(/\n\s*case\s|\bbreak\s*;|\bdefault\s*:/)
  return end < 0 ? rest : rest.slice(0, end)
}

/** 글 안에서 부르는 스크립트 함수 이름들 (나타나는 차례로) */
export function calledFunctions(info: ScriptInfo, text: string): string[] {
  return calledIn(Object.keys(info.functions), text).map((c) => c.name)
}

const READ_VERB = /^(search|select|get|inq|list|check|find|load|retrieve|read|view|cnt|count|exist|valid)/i
const WRITE_VERB = /^(save|insert|update|delete|del|create|apply|aply|cancel|submit|send|reg|modify|upload|print|excel|release|exec|proc|set|init|clear|confirm|approve|reject|move|copy|gen|make)/i

/**
 * 읽기(조회)로 보이는 호출인지 — 저장·신청·삭제는 자동으로 실행하지 않는다.
 * 처리 ID 는 "모듈_(p|d)동사…" 모양이라(USRSREG_pSearchSchStdReqInfo, TDMAPLY_pSearch…) 모듈 이름이 아니라 동사로 판단한다
 */
export function isReadTransaction(tx: TransactionCall): boolean {
  if (tx.common) {
    // 공통 서비스: 저장용 입력(:U/:A 로 적은 데이터셋)이 없고 받는 데이터셋이 있으면 조회
    const saving = tx.inputs.some((i) => i.mode === 'U' || (i.mode === 'A' && i.server !== 'ncFieldMap' && !/SEARCH|COND|SH$/i.test(i.client)))
    if (saving) return false
    if (/SAVE|DEL|INSERT|UPDATE|APPLY|APLY|CANCEL|SUBMIT|REG\b/i.test(tx.svcId) && !/SEARCH|SELECT|LIST|GET/i.test(tx.svcId)) return false
    return tx.outputs.length > 0
  }
  const trId = tx.trId ?? ''
  const method = trId.includes('_') ? trId.slice(trId.indexOf('_') + 1).replace(/^[pd](?=[A-Z])/, '') : trId
  if (READ_VERB.test(method)) return true
  if (WRITE_VERB.test(method)) return false
  const svc = tx.svcId.toUpperCase()
  if (/SEARCH|SELECT|GET|LIST|INQ|LOAD|RETRIEVE|CHECK|FIND/.test(svc)) return true
  if (/SAVE|DEL|INS|UPD|CREATE|APPLY|APLY|CANCEL|SUBMIT|SEND|REG|PRINT|EXCEL|UPLOAD|RELEASE/.test(svc)) return false
  return tx.outputs.length > 0
}

/** 원래 앱의 전역값 이름 → SessionGlobals 키 */
export const GLOBAL_MAP: Record<string, string> = {
  gv_UserNo: 'userNo',
  gv_UserNm: 'userName',
  gv_UserEmpStdNo: 'stdNo',
  gv_UserDivCd: 'divCode',
  gv_UserDtlDivCd: 'dtlDivCode',
  gv_UserEmpDivCd: 'empDivCode',
  gv_UserDeptCd: 'deptCode',
  gv_UserDeptNm: 'deptName',
  gv_UserSchRegiDivCd: 'schRegiDivCode',
  gv_UserHoldOffiStsCd: 'holdOffiStsCode',
  gv_UserCellPhone: 'cellPhone',
  gv_UserEmail: 'email',
  gv_Language: 'language',
  gv_AuthKey: 'authKey',
  gv_transactionUserId: 'transactionUserId',
  gv_transationEcd: 'ecdKey',
  gv_UserIp: 'userIp',
  gv_AuthUserNo: 'authUserNo',
  gv_AuthUserNm: 'authUserName',
  gv_OwnDeptCd: 'ownDeptCode',
  gv_OwnDeptNm: 'ownDeptName'
}

/** 값이 정해진 전역값 (globalvars.xml 의 initval) */
export const GLOBAL_CONST: Record<string, string> = {
  gv_ServerUrl: 'https://st.sch.ac.kr/web/cpj/',
  gv_ServiceTarget: 'SvnNexcoreCPJ::standard.xpl',
  gv_MainFormUrl: 'Frame::MainPage.xfdl',
  gv_ReportUrl: 'https://report.sch.ac.kr/oz/ozappletviewer/',
  gv_InitWidth: '1060',
  gv_InitHeight: '732'
}

/** 화면 단위 값 (메뉴에서 온 것) */
export const PAGE_GLOBALS = new Set(['gv_UseDivCd', 'gv_UnitAfarCd', 'pv_menuId', 'pv_programId', 'pv_useDivCd', 'pv_unitAfarCd', 'pv_menuTitle'])

/** 끼워 넣어진 화면이 parent.X 로 읽는 값 중 뜻이 분명한 것 */
export const PARENT_KNOWN: Record<string, { kind: 'global'; name: string } | { kind: 'const'; value: string }> = {
  STD_NO: { kind: 'global', name: 'gv_UserEmpStdNo' },
  ECD_KEY: { kind: 'global', name: 'gv_transationEcd' },
  USER_NO: { kind: 'global', name: 'gv_UserNo' },
  USER_IP: { kind: 'global', name: 'gv_UserIp' },
  // 학생 화면들이 한결같이 넣는 사용구분 (학생)
  USE_DIV: { kind: 'const', value: 'C0090001' },
  SERVER_URL: { kind: 'const', value: 'https://st.sch.ac.kr/web/cpj/' }
}
