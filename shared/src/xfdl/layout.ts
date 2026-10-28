/**
 * 화면 정의 + 스크립트 분석 → 새 디자인으로 그릴 '화면 명세'(PageSpec).
 *
 * 원래 화면은 절대 좌표로 놓인 입력칸·표·버튼의 모음이다. 여기서는 좌표로 짝을 찾아
 * (레이블 ← 입력칸, 소제목 ↓ 표) 조회조건·표·상세 정보 칸으로 묶고, 스크립트에서 '조회' 가
 * 어떤 요청을 어떤 값으로 보내는지 계획을 세운다. 실행은 runtime.ts.
 */
import type { CodeItem } from '../infosys/types'
import type { CommonCodeRequest } from '../infosys/common'
import { GLOBAL_MAP, PAGE_GLOBALS, analyzeScript, callbackBranch, calledFunctions, isReadTransaction, type ScriptInfo, type TransactionCall, type ValueToken } from './analyze'
import { INPUT_TYPES, flattenComponents, gridColumns, type Component, type FormModel, type GridColumn, type Position } from './parse'

export type ValueSource =
  | { kind: 'const'; value: string }
  | { kind: 'component'; id: string; prop: 'value' | 'text' }
  | { kind: 'global'; name: string }
  | { kind: 'page'; name: string }
  | { kind: 'dataset'; dataset: string; column: string; row?: number }
  | { kind: 'unknown'; expr: string }

export type FieldKind = 'text' | 'number' | 'select' | 'date' | 'check' | 'radio' | 'textarea'

export interface FilterField {
  id: string
  label: string
  kind: FieldKind
  /** 고정 항목 (innerdataset 을 안에 둔 콤보·라디오) */
  options?: CodeItem[]
  /** 항목을 이 데이터셋에서 (공통코드·조회 결과) */
  optionsFrom?: { dataset: string; codeColumn: string; dataColumn: string }
  /** 바인딩: 데이터셋.컬럼 */
  bind?: { dataset: string; column: string }
  initial?: string
  readonly: boolean
  enabled: boolean
  visible: boolean
  maxLength?: number
  /** 'password' 등 */
  inputType?: string
  pos: Position
}

export interface GridSection {
  kind: 'grid'
  id: string
  title?: string
  dataset: string
  columns: GridColumn[]
  pos: Position
}

export interface DetailSection {
  kind: 'detail'
  title?: string
  fields: FilterField[]
  pos: Position
}

export interface TextSection {
  kind: 'text'
  text: string
  pos: Position
}

export interface TabSection {
  kind: 'tabs'
  id: string
  pages: { id: string; title: string; sections: Section[]; filters: FilterField[] }[]
  pos: Position
}

export type Section = GridSection | DetailSection | TextSection | TabSection

export interface ActionButton {
  id: string
  label: string
  /** onclick 핸들러 이름 */
  handler?: string
  pos: Position
}

export interface PlanInput {
  column: string
  source: ValueSource
}

export interface PlanParam {
  key: string
  source: ValueSource
}

/** 서버 호출 하나를 어떤 값으로 보낼지 */
export interface CallPlan {
  tx: TransactionCall
  /** 조회조건 데이터셋 (서버 이름 → 클라이언트 이름) 과 그 값 */
  inputs: { server: string; client: string; mode?: string; columns: PlanInput[]; sendAll: boolean }[]
  params: PlanParam[]
  /** 이 호출이 끝나면 이어서 부르는 호출 (콜백의 case 에서) */
  next: CallPlan[]
}

export interface PageSpec {
  id: string
  title: string
  description?: string
  filters: FilterField[]
  sections: Section[]
  actions: ActionButton[]
  comcon: CommonCodeRequest[]
  /** '조회' 를 눌렀을 때 */
  search: CallPlan | null
  /** 화면을 열 때 (읽기 호출만) */
  init: CallPlan[]
  /** 값이 없어서 자동으로 채우지 못한 입력 (안내용) */
  unresolved: string[]
  /** 화면 안에 끼워 넣은 다른 화면 (Div url) */
  embeds: { id: string; url: string; pos: Position }[]
  /** 분석에 쓴 정보 (디버그 보기) */
  script: ScriptInfo
}

const LABEL_CLASS = /label|sta_WFSA|sta_WFDA/i
const SUBTITLE_CLASS = /subtitle|sta_WF_title|sta_WF_sub/i
const BG_CLASS = /_BG$|sta_WFSA_BG|sta_WFDA_B$/i

const mid = (p: Position, axis: 'x' | 'y'): number => (axis === 'x' ? ((p.left ?? 0) + (p.right ?? p.left ?? 0)) / 2 : ((p.top ?? 0) + (p.bottom ?? p.top ?? 0)) / 2)

function isLabelStatic(c: Component): boolean {
  if (c.type !== 'Static' || !c.visible) return false
  const t = (c.text ?? '').trim()
  if (!t || /^\d+$/.test(t)) return false
  if (LABEL_CLASS.test(c.cls ?? '')) return !SUBTITLE_CLASS.test(c.cls ?? '')
  return t.length <= 14 && !/[※.。!?]/.test(t)
}

function isSubtitle(c: Component): boolean {
  return c.type === 'Static' && c.visible && !!(c.text ?? '').trim() && SUBTITLE_CLASS.test(c.cls ?? '')
}

function isNote(c: Component): boolean {
  const t = (c.text ?? '').trim()
  return c.type === 'Static' && c.visible && t.length > 14 && !isLabelStatic(c) && !isSubtitle(c) && !/^\d+$/.test(t)
}

function fieldKind(c: Component): FieldKind {
  switch (c.type) {
    case 'Combo':
    case 'ListBox':
      return 'select'
    case 'Calendar':
      return 'date'
    case 'Spin':
      return 'number'
    case 'CheckBox':
      return 'check'
    case 'Radio':
      return 'radio'
    case 'TextArea':
      return 'textarea'
    default:
      return c.attrs.inputtype === 'number' || c.attrs.inputtype === 'digit' ? 'number' : 'text'
  }
}

/** 입력칸의 왼쪽(같은 줄) 또는 바로 위의 짧은 Static 을 레이블로 */
function findLabel(input: { abs: Position }, labels: { comp: Component; abs: Position }[], used: Set<Component>): string {
  const ip = input.abs
  if (ip.left === undefined || ip.top === undefined) return ''
  let best: { comp: Component; score: number } | null = null
  for (const l of labels) {
    const lp = l.abs
    if (lp.left === undefined || lp.top === undefined) continue
    const sameRow = Math.abs(mid(lp, 'y') - mid(ip, 'y')) <= 10
    const leftOf = (lp.right ?? lp.left) <= ip.left + 6 && ip.left - (lp.right ?? lp.left) <= 120
    const above = Math.abs(lp.left - ip.left) <= 30 && ip.top - (lp.bottom ?? lp.top) >= -2 && ip.top - (lp.bottom ?? lp.top) <= 14
    let score = -1
    if (sameRow && leftOf) score = 100 - (ip.left - (lp.right ?? lp.left))
    else if (above) score = 40 - (ip.top - (lp.bottom ?? lp.top))
    if (score < 0) continue
    if (used.has(l.comp)) score -= 50
    if (!best || score > best.score) best = { comp: l.comp, score }
  }
  if (!best) return ''
  used.add(best.comp)
  return (best.comp.text ?? '').trim().replace(/\s*[:：]\s*$/, '')
}

function toField(c: Component, abs: Position, label: string, form: FormModel): FilterField {
  const bind = form.binds.find((b) => b.compId === c.id && (b.propId === 'value' || b.propId === 'text'))
  const f: FilterField = {
    id: c.id,
    label,
    kind: fieldKind(c),
    readonly: c.readonly || c.attrs.enable === 'false',
    enabled: c.enabled,
    visible: c.visible,
    pos: abs,
    initial: c.attrs.value ?? c.attrs.text ?? undefined
  }
  if (bind) f.bind = { dataset: bind.datasetId, column: bind.columnId }
  if (c.innerItems && c.innerItems.length) f.options = c.innerItems
  else if (c.innerDataset && c.innerDataset !== 'innerdataset') f.optionsFrom = { dataset: c.innerDataset, codeColumn: c.codeColumn ?? 'CMN_CD', dataColumn: c.dataColumn ?? 'CMN_NM' }
  if (c.attrs.maxlength) f.maxLength = Number(c.attrs.maxlength) || undefined
  if (c.attrs.password === 'true') f.inputType = 'password'
  if (c.type === 'Edit' && (c.attrs.imemode === 'none' || c.attrs.inputtype === 'number')) f.inputType = f.inputType ?? 'text'
  return f
}

/** 소제목 중 요소 바로 위(가장 가까운, 위쪽 60px 안)에 있는 것 */
function titleAbove(pos: Position, subtitles: { comp: Component; abs: Position }[], used: Set<Component>): string | undefined {
  if (pos.top === undefined) return undefined
  let best: { comp: Component; d: number } | null = null
  for (const s of subtitles) {
    if (used.has(s.comp) || s.abs.top === undefined) continue
    const d = pos.top - (s.abs.bottom ?? s.abs.top)
    if (d < -4 || d > 60) continue
    if (!best || d < best.d) best = { comp: s.comp, d }
  }
  if (!best) return undefined
  used.add(best.comp)
  return (best.comp.text ?? '').trim()
}

/** 토큰을 값 출처로 */
export function sourceOf(expr: string, components: Set<string>): ValueSource {
  const e = expr.trim()
  if (/^["']/.test(e)) return { kind: 'const', value: e.slice(1, -1) }
  if (/^-?\d+(\.\d+)?$/.test(e)) return { kind: 'const', value: e }
  if (e === '' || e === 'null' || e === 'undefined') return { kind: 'const', value: '' }
  if (GLOBAL_MAP[e]) return { kind: 'global', name: e }
  if (PAGE_GLOBALS.has(e)) return { kind: 'page', name: e }
  let m = /^(?:this\.)?([A-Za-z_$][\w$]*)\.(value|text)$/.exec(e)
  if (m && components.has(m[1])) return { kind: 'component', id: m[1], prop: m[2] as 'value' | 'text' }
  m = /^(?:this\.)?([A-Za-z_$][\w$]*)\.getColumn\(\s*(\d+|[A-Za-z_$][\w$.]*)\s*,\s*["']([^"']+)["']\s*\)$/.exec(e)
  if (m) return { kind: 'dataset', dataset: m[1], column: m[3], row: /^\d+$/.test(m[2]) ? Number(m[2]) : undefined }
  // 콤보의 값을 다른 이름으로 읽는 경우 (cbX.value.toString() 등)
  m = /^(?:this\.)?([A-Za-z_$][\w$]*)\.value\./.exec(e)
  if (m && components.has(m[1])) return { kind: 'component', id: m[1], prop: 'value' }
  return { kind: 'unknown', expr: e }
}

function argParams(tokens: ValueToken[], components: Set<string>): PlanParam[] {
  // "ncTrId=" + trID + " STD_NO=" + gv_UserEmpStdNo + " YY=" + spYy.value
  const params: PlanParam[] = []
  let pendingKey: string | null = null
  let constAcc = ''
  const flushConst = (): void => {
    for (const part of constAcc.split(/\s+/)) {
      const eq = part.indexOf('=')
      if (eq > 0) params.push({ key: part.slice(0, eq), source: { kind: 'const', value: part.slice(eq + 1) } })
    }
    constAcc = ''
  }
  for (const t of tokens) {
    if (t.kind === 'str') {
      const s = t.value
      // 앞 ref 의 값이 이어지는 경우는 드물다. "…KEY=" 로 끝나면 다음 ref 가 그 값
      const m = /(?:^|\s)([A-Za-z0-9_]+)=$/.exec(s)
      if (m) {
        constAcc += s.slice(0, s.length - m[0].length + (m[0].startsWith(' ') ? 1 : 0))
        flushConst()
        pendingKey = m[1]
      } else {
        constAcc += s
        pendingKey = null
      }
    } else if (pendingKey) {
      params.push({ key: pendingKey, source: sourceOf(t.value, components) })
      pendingKey = null
    }
  }
  flushConst()
  return params.filter((p) => p.key !== 'ncTrId' && p.key !== 'SCHKEY' && p.key !== 'ncCompNm')
}

/** 함수 fn 에서 호출 tx 전에 실행되는 setColumn 을 모아 조회조건 값을 정한다 (같은 함수 + 그 함수를 부른 함수들) */
function inputColumns(info: ScriptInfo, tx: TransactionCall, clientDs: string, chain: string[], components: Set<string>): PlanInput[] {
  const cols = new Map<string, ValueSource>()
  const fns = [...chain, tx.fn]
  for (const fn of fns) {
    for (const sc of info.setColumns) {
      if (sc.fn !== fn || sc.dataset !== clientDs) continue
      const src = sc.tokens.length === 1 ? sourceOf(sc.tokens[0].kind === 'str' ? `"${sc.tokens[0].value}"` : sc.tokens[0].value, components) : { kind: 'unknown' as const, expr: sc.expr }
      // 같은 컬럼을 여러 번 넣으면(라디오 분기) 첫 값을 두되 알 수 없는 값은 아는 값으로 덮는다
      const cur = cols.get(sc.column)
      if (!cur || (cur.kind === 'unknown' && src.kind !== 'unknown')) cols.set(sc.column, src)
    }
  }
  return [...cols.entries()].map(([column, source]) => ({ column, source }))
}

function makePlan(info: ScriptInfo, tx: TransactionCall, chain: string[], components: Set<string>, depth: number, seen: Set<TransactionCall>): CallPlan {
  seen.add(tx)
  const inputs = tx.inputs.map((inp) => {
    const columns = inputColumns(info, tx, inp.client, chain, components)
    return { server: inp.server, client: inp.client, mode: inp.mode, columns, sendAll: columns.length === 0 }
  })
  const plan: CallPlan = { tx, inputs, params: argParams(tx.args, components), next: [] }
  if (depth < 4 && tx.callback) {
    const branch = callbackBranch(info, tx.callback, tx.svcId)
    for (const fn of calledFunctions(info, branch)) {
      for (const t of transactionsReachable(info, fn, [])) {
        if (seen.has(t.tx) || !isReadTransaction(t.tx)) continue
        plan.next.push(makePlan(info, t.tx, t.chain, components, depth + 1, seen))
      }
    }
  }
  return plan
}

/** fn 에서 (직접 부르는 함수들을 따라가) 도달하는 호출들. chain 은 거쳐 온 함수들 */
function transactionsReachable(info: ScriptInfo, fn: string, chain: string[], visited = new Set<string>()): { tx: TransactionCall; chain: string[] }[] {
  if (visited.has(fn) || !info.functions[fn]) return []
  visited.add(fn)
  const out: { tx: TransactionCall; chain: string[] }[] = []
  for (const tx of info.transactions) if (tx.fn === fn) out.push({ tx, chain })
  for (const callee of info.calls[fn] ?? []) out.push(...transactionsReachable(info, callee, [...chain, fn], visited))
  return out
}

const SEARCH_ROOTS = ['cfn_searchClick', 'fn_Search', 'fn_search', 'fn_preSearch', 'btn_Search_onclick', 'btnSearch_onclick', 'fn_SearchList', 'fn_Retrieve']
const INIT_ROOTS = ['frm_onload', 'frm_oninit', 'form_onload', 'gfn_SetCSCallBack', 'fn_Init', 'fn_init', 'fn_InitSet', 'fn_initSet']

export function buildPageSpec(form: FormModel): PageSpec {
  const info = analyzeScript(form.script)
  const flat = flattenComponents(form.components)
  const componentIds = new Set(flat.map((x) => x.comp.id))
  const labels = flat.filter((x) => isLabelStatic(x.comp))
  const subtitles = flat.filter((x) => isSubtitle(x.comp))
  const usedLabels = new Set<Component>()
  const usedTitles = new Set<Component>()

  // 조회조건 영역: 검색 바탕(sta_WFSA_BG)이 있으면 그 세로 범위, 없으면 첫 표 위쪽
  const bgs = flat.filter((x) => x.comp.type === 'Static' && BG_CLASS.test(x.comp.cls ?? '') && /WFSA/.test(x.comp.cls ?? ''))
  const grids = flat.filter((x) => x.comp.type === 'Grid' && x.comp.visible)
  const firstGridTop = grids.reduce((m, g) => Math.min(m, g.abs.top ?? Infinity), Infinity)
  const inSearchArea = (p: Position): boolean => {
    if (p.top === undefined) return false
    if (bgs.length) return bgs.some((b) => b.abs.top !== undefined && p.top! >= b.abs.top - 4 && p.top! <= (b.abs.bottom ?? b.abs.top + 40) + 4)
    // 검색 바탕이 없으면 첫 표 위쪽만. 표도 없는 화면(신청서 등)은 입력칸을 조회조건으로 보지 않는다
    return grids.length > 0 && p.top < firstGridTop
  }

  const filters: FilterField[] = []
  const detailFields: { field: FilterField; abs: Position }[] = []
  for (const x of flat) {
    const c = x.comp
    if (!INPUT_TYPES.has(c.type)) continue
    const label = findLabel(x, labels, usedLabels)
    const field = toField(c, x.abs, label, form)
    const searchy = inSearchArea(x.abs) || /Sh$|_SH$|Search/.test(c.id)
    if (searchy && !c.readonly) filters.push(field)
    else detailFields.push({ field, abs: x.abs })
  }
  filters.sort((a, b) => (a.pos.top ?? 0) - (b.pos.top ?? 0) || (a.pos.left ?? 0) - (b.pos.left ?? 0))

  // 섹션: 표, 상세 칸 묶음(세로로 가까운 것끼리), 안내 글
  const sections: Section[] = []
  for (const g of grids) {
    sections.push({
      kind: 'grid',
      id: g.comp.id,
      title: titleAbove(g.abs, subtitles, usedTitles),
      dataset: g.comp.grid?.bindDataset ?? '',
      columns: gridColumns(g.comp).filter((c) => c.visible && (c.header || c.bind)),
      pos: g.abs
    })
  }
  detailFields.sort((a, b) => (a.abs.top ?? 0) - (b.abs.top ?? 0) || (a.abs.left ?? 0) - (b.abs.left ?? 0))
  let group: { field: FilterField; abs: Position }[] = []
  const flushGroup = (): void => {
    if (!group.length) return
    const top = group[0].abs
    sections.push({ kind: 'detail', title: titleAbove(top, subtitles, usedTitles), fields: group.map((g) => g.field), pos: top })
    group = []
  }
  for (const d of detailFields) {
    const last = group[group.length - 1]
    if (last && (d.abs.top ?? 0) - (last.abs.bottom ?? last.abs.top ?? 0) > 40) flushGroup()
    group.push(d)
  }
  flushGroup()
  for (const x of flat) {
    if (isNote(x.comp)) sections.push({ kind: 'text', text: (x.comp.text ?? '').trim(), pos: x.abs })
  }
  // 탭: 각 탭 페이지 안의 요소는 이미 flat 에 들어 있다. 탭 제목만 안내로 남긴다
  sections.sort((a, b) => (a.pos.top ?? 0) - (b.pos.top ?? 0) || (a.pos.left ?? 0) - (b.pos.left ?? 0))

  const actions: ActionButton[] = flat
    .filter((x) => x.comp.type === 'Button' && x.comp.visible && (x.comp.text ?? '').trim() && x.comp.id !== 'btnSearch' && !/^btn_?Search/i.test(x.comp.id))
    .map((x) => ({ id: x.comp.id, label: (x.comp.text ?? '').trim(), handler: x.comp.attrs.onclick, pos: x.abs }))

  const embeds = flat.filter((x) => x.comp.type === 'Div' && x.comp.url).map((x) => ({ id: x.comp.id, url: x.comp.url!, pos: x.abs }))

  // 조회 계획: 조회 뿌리 함수(공통 '조회' 버튼, 화면 안의 조회·검색 버튼, 이름이 조회처럼 생긴 함수)에서 처음 닿는 읽기 호출
  const seen = new Set<TransactionCall>()
  const searchButtons = flat
    .filter((x) => x.comp.type === 'Button' && /조회|검색|찾기/.test(x.comp.text ?? '') && x.comp.attrs.onclick)
    .map((x) => x.comp.attrs.onclick)
  const namedSearch = Object.keys(info.functions).filter((f) => /^(c?fn_)?(pre)?(search|select|retrieve|inq|list)/i.test(f) && !/callback|after|call$/i.test(f))
  let search: CallPlan | null = null
  for (const root of [...SEARCH_ROOTS, ...searchButtons, ...namedSearch]) {
    const reach = transactionsReachable(info, root, []).filter((r) => isReadTransaction(r.tx))
    if (reach.length) {
      search = makePlan(info, reach[0].tx, reach[0].chain, componentIds, 0, seen)
      break
    }
  }
  // 열 때: 초기화 뿌리에서 닿는 읽기 호출 (조회와 같은 것은 빼고)
  const init: CallPlan[] = []
  for (const root of INIT_ROOTS) {
    for (const r of transactionsReachable(info, root, [])) {
      if (seen.has(r.tx) || !isReadTransaction(r.tx)) continue
      init.push(makePlan(info, r.tx, r.chain, componentIds, 0, seen))
    }
  }
  // 조회 뿌리를 못 찾았으면, 열 때 부르는 호출 중 결과 데이터셋이 가장 많은 것을 '조회' 로 삼는다 (다시 조회 버튼용)
  if (!search && init.length) {
    const best = [...init].sort((a, b) => b.tx.outputs.length - a.tx.outputs.length)[0]
    if (best.tx.outputs.length > 0) search = best
  }

  const unresolved: string[] = []
  const walk = (p: CallPlan): void => {
    for (const inp of p.inputs) for (const c of inp.columns) if (c.source.kind === 'unknown') unresolved.push(`${inp.client}.${c.column} = ${c.source.expr}`)
    for (const q of p.params) if (q.source.kind === 'unknown') unresolved.push(`${q.key} = ${q.source.expr}`)
    p.next.forEach(walk)
  }
  if (search) walk(search)
  init.forEach(walk)

  return {
    id: form.id,
    title: form.title && form.title !== 'New Form' ? form.title : form.id,
    description: form.description,
    filters,
    sections,
    actions,
    comcon: form.comcon,
    search,
    init,
    unresolved,
    embeds,
    script: info
  }
}
