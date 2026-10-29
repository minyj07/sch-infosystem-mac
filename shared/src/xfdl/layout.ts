/**
 * 화면 정의 + 스크립트 분석 → 새 디자인으로 그릴 '화면 명세'(PageSpec).
 *
 * 원래 화면은 절대 좌표로 놓인 입력칸·표·버튼의 모음이다. 여기서는 좌표로 짝을 찾아
 * (레이블 ← 입력칸, 소제목 ↓ 표) 조회조건·표·상세 정보 칸으로 묶고, 스크립트에서 '조회' 가
 * 어떤 요청을 어떤 값으로 보내는지 계획을 세운다. 실행은 runtime.ts.
 */
import type { CodeItem } from '../infosys/types'
import type { CommonCodeRequest } from '../infosys/common'
import {
  GLOBAL_CONST,
  GLOBAL_MAP,
  PAGE_GLOBALS,
  PARENT_KNOWN,
  analyzeScript,
  callbackBranch,
  calledFunctions,
  isReadTransaction,
  matchClose,
  splitArgs,
  tokenize,
  type ScriptInfo,
  type TransactionCall,
  type ValueToken
} from './analyze'
import { INPUT_TYPES, flattenComponents, gridColumns, type BindItem, type Component, type FormModel, type GridColumn, type GridFormat, type Position } from './parse'

export type ValueSource =
  | { kind: 'const'; value: string }
  | { kind: 'component'; id: string; prop: 'value' | 'text' }
  | { kind: 'global'; name: string }
  | { kind: 'page'; name: string }
  | { kind: 'dataset'; dataset: string; column: string; row?: number }
  /** 부모 화면(끼워 넣은 쪽)의 값 — 실행 때 부모 ctx 에서 찾는다 */
  | { kind: 'parent'; source: ValueSource }
  | { kind: 'substr'; source: ValueSource; start: number; end?: number }
  /** 오늘 날짜 (YYYYMMDD) — gfn_GetToday() 같은 도우미 */
  | { kind: 'today' }
  /** 문자열 이어 붙이기 (a + " / " + b) */
  | { kind: 'concat'; parts: ValueSource[] }
  | { kind: 'unknown'; expr: string }

export type FieldKind = 'text' | 'number' | 'select' | 'date' | 'check' | 'radio' | 'textarea' | 'progress'

/** 데이터셋의 한 칸 */
export interface DataRef {
  dataset: string
  column: string
}

export interface FilterField {
  id: string
  label: string
  kind: FieldKind
  /** 고정 항목 (innerdataset 을 안에 둔 콤보·라디오) */
  options?: CodeItem[]
  /** 항목을 이 데이터셋에서 (공통코드·조회 결과) */
  optionsFrom?: { dataset: string; codeColumn: string; dataColumn: string }
  /** 바인딩: 데이터셋.컬럼 (진행 막대는 현재값) */
  bind?: DataRef
  /** 레이블 글자도 데이터에서 올 때 */
  labelBind?: DataRef
  /** 진행 막대(ProgressBar)의 최댓값 */
  maxBind?: DataRef
  /** 보여 주기만 하는 칸 (바인딩된 Static, 진행 막대) */
  display?: boolean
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
  /** 기본 형식의 열을 납작하게 본 것 (간단한 표·테스트용) */
  columns: GridColumn[]
  /** 실제 형식들 — 머리글 여러 줄, 한 건이 여러 줄인 표. 실행 때 formatid 가 바뀌기도 한다 */
  formatId: string
  formats: GridFormat[]
  pos: Position
}

/** 행·열 레이블이 있는 격자 모양의 칸 묶음 (예: 봉사학습 이수기준/이수내역 × 사전교육/평가교육…) */
export interface MatrixLayout {
  cols: string[]
  rows: { label: string; cells: (FilterField | null)[] }[]
}

export interface DetailSection {
  kind: 'detail'
  title?: string
  fields: FilterField[]
  matrix?: MatrixLayout
  pos: Position
}

export interface TextSection {
  kind: 'text'
  text: string
  pos: Position
}

export type Section = GridSection | DetailSection | TextSection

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

/** 호출이 끝난 뒤 콜백이 구성 요소에 넣는 값 (stX.text = …, gdX.formatid = …) */
export interface PlanAssign {
  component: string
  prop: string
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
  /** 이 호출이 끝나면 콜백이 화면에 넣는 값 (값이 데이터에서 오는 것만 — 조건에 따라 다른 고정 글자는 흉내 내지 않는다) */
  after: PlanAssign[]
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

export interface BuildOptions {
  /** 끼워 넣어진 화면이면 부모 화면의 스크립트 (parent.X 를 풀 때) */
  parent?: ScriptInfo
}

const LABEL_CLASS = /label|sta_WFSA|sta_WFDA/i
const SUBTITLE_CLASS = /title|sta_WF_sub/i
const BG_CLASS = /_BG$|sta_WFSA_BG|sta_WFDA_B$/i

interface Placed {
  comp: Component
  abs: Position
}

const mid = (p: Position, axis: 'x' | 'y'): number => (axis === 'x' ? ((p.left ?? 0) + (p.right ?? p.left ?? 0)) / 2 : ((p.top ?? 0) + (p.bottom ?? p.top ?? 0)) / 2)

/**
 * 화면의 바인딩 중 실제로 있는 데이터셋을 가리키는 것만 (복사해 쓰다 남은 엉뚱한 바인딩이 흔하다).
 * 같은 id(Edit01 …)가 여러 Div·탭에 있으므로 경로("divMain.divA.edX")로 먼저 맞추고, 경로가 안 맞으면 id 가 하나뿐일 때만 id 로
 */
class Binds {
  private readonly dsIds: Set<string>
  private readonly paths = new Map<Component, string>()
  private readonly idCount = new Map<string, number>()
  constructor(
    readonly form: FormModel,
    flat: { comp: Component; parent?: Component }[]
  ) {
    this.dsIds = new Set(form.datasets.map((d) => d.id))
    for (const x of flat) {
      const pp = x.parent ? this.paths.get(x.parent) : undefined
      this.paths.set(x.comp, pp ? `${pp}.${x.comp.id}` : x.comp.id)
      this.idCount.set(x.comp.id, (this.idCount.get(x.comp.id) ?? 0) + 1)
    }
  }
  of(c: Component, props: string[]): BindItem | undefined {
    const path = this.paths.get(c)
    const ok = (b: BindItem): boolean => props.includes(b.propId) && this.dsIds.has(b.datasetId)
    const exact = this.form.binds.find((b) => ok(b) && b.compPath === path)
    if (exact) return exact
    if ((this.idCount.get(c.id) ?? 0) === 1) return this.form.binds.find((b) => ok(b) && b.compId === c.id)
    return undefined
  }
  value(c: Component): BindItem | undefined {
    return this.of(c, ['value', 'text'])
  }
}

const ref = (b: BindItem): DataRef => ({ dataset: b.datasetId, column: b.columnId })

type StaticRole = 'label' | 'display' | 'subtitle' | 'note'

/**
 * Static 의 역할: 소제목(클래스), 데이터가 들어오는 표시 칸(바인딩), 안내 글(※… 또는 긴 글), 그 밖의 짧은 글은 레이블.
 * 바인딩된 레이블 클래스(sta_WFDA_labelB)는 글자가 데이터에서 오는 레이블이다
 */
function staticRole(c: Component, binds: Binds): StaticRole | null {
  if (c.type !== 'Static' || !c.visible) return null
  const t = (c.text ?? '').trim()
  const cls = c.cls ?? ''
  if (SUBTITLE_CLASS.test(cls)) return t ? 'subtitle' : null
  if (binds.value(c)) return /label/i.test(cls) ? 'label' : 'display'
  if (!t || /^\d+$/.test(t)) return null
  if (/^[※◎*]/.test(t)) return 'note'
  if (LABEL_CLASS.test(cls)) return 'label'
  if (t.length > 14 || /[.。!?]/.test(t)) return 'note'
  return 'label'
}

/** 레이블 글자: 앞의 글머리표와 뒤의 콜론을 뗀다 ("• 최신 새로고침일시 :" → "최신 새로고침일시") */
const labelText = (c: Component): string =>
  (c.text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[•·▪■◆◇▶►]\s*/, '')
    .replace(/\s*[:：]\s*$/, '')

function fieldKind(c: Component): FieldKind {
  switch (c.type) {
    case 'ProgressBar':
      return 'progress'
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

interface LabelHit {
  text: string
  bind?: DataRef
}

/** 입력칸의 왼쪽(같은 줄) 또는 바로 위의 짧은 Static 을 레이블로 */
function findLabel(input: Placed, labels: Placed[], used: Set<Component>, binds: Binds): LabelHit {
  const ip = input.abs
  if (ip.left === undefined || ip.top === undefined) return { text: '' }
  let best: { comp: Component; score: number } | null = null
  for (const l of labels) {
    const lp = l.abs
    if (lp.left === undefined || lp.top === undefined) continue
    const sameRow = Math.abs(mid(lp, 'y') - mid(ip, 'y')) <= 10
    // 레이블 상자가 입력칸과 겹치게 그려진 화면이 많아 오른쪽 끝이 아니라 왼쪽 끝으로 본다
    const gap = ip.left - lp.left
    const leftOf = gap >= 10 && gap <= 170
    const above = Math.abs(lp.left - ip.left) <= 30 && ip.top - (lp.bottom ?? lp.top) >= -2 && ip.top - (lp.bottom ?? lp.top) <= 14
    let score = -1
    if (sameRow && leftOf) score = 170 - gap
    else if (above) score = 40 - (ip.top - (lp.bottom ?? lp.top))
    if (score < 0) continue
    if (used.has(l.comp)) score -= 50
    if (!best || score > best.score) best = { comp: l.comp, score }
  }
  if (!best) return { text: '' }
  used.add(best.comp)
  const b = binds.value(best.comp)
  return { text: labelText(best.comp), bind: b ? ref(b) : undefined }
}

function toField(c: Component, abs: Position, label: LabelHit, binds: Binds): FilterField {
  const isStatic = c.type === 'Static'
  const isBar = c.type === 'ProgressBar'
  const f: FilterField = {
    id: c.id,
    label: label.text,
    kind: fieldKind(c),
    readonly: isStatic || isBar || c.readonly || c.attrs.enable === 'false',
    enabled: c.enabled,
    visible: c.visible,
    pos: abs,
    initial: isStatic ? (c.text ?? '').trim() || undefined : (c.attrs.value ?? c.attrs.text ?? undefined)
  }
  if (isStatic || isBar) f.display = true
  if (label.bind) f.labelBind = label.bind
  if (isBar) {
    const pos = binds.of(c, ['pos'])
    const max = binds.of(c, ['max'])
    if (pos) f.bind = ref(pos)
    if (max) f.maxBind = ref(max)
  } else {
    const bind = binds.value(c)
    if (bind) f.bind = ref(bind)
  }
  if (c.innerItems && c.innerItems.length) f.options = c.innerItems
  else if (c.innerDataset && c.innerDataset !== 'innerdataset') f.optionsFrom = { dataset: c.innerDataset, codeColumn: c.codeColumn ?? 'CMN_CD', dataColumn: c.dataColumn ?? 'CMN_NM' }
  if (c.attrs.maxlength) f.maxLength = Number(c.attrs.maxlength) || undefined
  if (c.attrs.password === 'true') f.inputType = 'password'
  return f
}

/** 소제목 중 요소 바로 위(가장 가까운, 위쪽 60px 안)에 있는 것. overlap 만큼은 요소와 겹쳐도 된다 (제목 줄에 날짜 칸이 같이 있는 경우) */
function titleAbove(pos: Position, subtitles: Placed[], used: Set<Component>, overlap = 4): string | undefined {
  if (pos.top === undefined) return undefined
  let best: { comp: Component; d: number } | null = null
  for (const s of subtitles) {
    if (used.has(s.comp) || s.abs.top === undefined) continue
    const d = pos.top - (s.abs.bottom ?? s.abs.top)
    if (d < -overlap || d > 60) continue
    if (!best || d < best.d) best = { comp: s.comp, d }
  }
  if (!best) return undefined
  used.add(best.comp)
  return (best.comp.text ?? '').trim()
}

/** 소제목이 없을 때: 칸 묶음 바로 위에서 가로로 겹치는, 아직 안 쓴 짧은 글 ("이수율 (수강신청 포함)") */
function captionAbove(box: Position, labels: Placed[], used: Set<Component>): string | undefined {
  if (box.top === undefined) return undefined
  let best: { comp: Component; d: number } | null = null
  for (const l of labels) {
    if (used.has(l.comp) || l.abs.top === undefined || l.abs.left === undefined) continue
    const d = box.top - (l.abs.bottom ?? l.abs.top)
    if (d < -4 || d > 40) continue
    const overlaps = (l.abs.right ?? l.abs.left) > (box.left ?? 0) && l.abs.left < (box.right ?? Infinity)
    if (!overlaps) continue
    if (!best || d < best.d) best = { comp: l.comp, d }
  }
  if (!best) return undefined
  used.add(best.comp)
  return labelText(best.comp)
}

/** 가까운 값끼리 묶어 대표값(첫 값)만 (오름차순) */
function cluster(values: number[], tol: number): number[] {
  const out: number[] = []
  for (const v of [...values].sort((a, b) => a - b)) if (!out.length || v - out[out.length - 1] > tol) out.push(v)
  return out
}

interface PlacedField {
  field: FilterField
  abs: Position
}

/**
 * 칸 묶음이 격자(줄 ≥ 2, 칸 ≥ 2)이고 열마다 위에 레이블이 있으면 행·열 레이블이 있는 표로 본다.
 * 칸의 레이블은 "행 레이블 열 레이블" 로 바꿔 둔다 (표로 못 그리는 곳을 위해)
 */
function detectMatrix(group: PlacedField[], labels: Placed[], used: Set<Component>): MatrixLayout | undefined {
  if (group.length < 4) return undefined
  const tops = cluster(
    group.map((g) => g.abs.top ?? 0),
    6
  )
  const lefts = cluster(
    group.map((g) => g.abs.left ?? 0),
    6
  )
  if (tops.length < 2 || lefts.length < 2) return undefined
  const idx = (keys: number[], v: number): number => keys.findIndex((k) => Math.abs(k - v) <= 6)
  const cells: (PlacedField | null)[][] = tops.map(() => lefts.map(() => null))
  for (const g of group) {
    const r = idx(tops, g.abs.top ?? 0)
    const c = idx(lefts, g.abs.left ?? 0)
    if (r < 0 || c < 0 || cells[r][c]) return undefined
    cells[r][c] = g
  }
  if (group.length < tops.length * lefts.length * 0.6) return undefined
  if (cells.some((row) => row.filter(Boolean).length < 2)) return undefined
  // 열 레이블: 첫 줄 바로 위, 같은 x 에 있는 글
  const colLabels = lefts.map((left) => {
    let best: { comp: Component; d: number } | null = null
    for (const l of labels) {
      if (l.abs.left === undefined || l.abs.top === undefined) continue
      const d = tops[0] - (l.abs.bottom ?? l.abs.top)
      if (d < -4 || d > 30 || Math.abs(l.abs.left - left) > 30) continue
      if (!best || d < best.d) best = { comp: l.comp, d }
    }
    return best?.comp
  })
  if (colLabels.filter(Boolean).length < lefts.length / 2) return undefined
  // 행 레이블: 줄의 첫 칸 왼쪽, 같은 줄에 있는 글
  const rowLabels = cells.map((rowCells) => {
    const first = rowCells.find(Boolean)
    if (!first) return undefined
    let best: { comp: Component; d: number } | null = null
    for (const l of labels) {
      if (l.abs.left === undefined || l.abs.top === undefined) continue
      const right = l.abs.right ?? l.abs.left
      const d = (first.abs.left ?? 0) - right
      if (d < -6 || d > 160 || Math.abs(mid(l.abs, 'y') - mid(first.abs, 'y')) > 12) continue
      if (!best || d < best.d) best = { comp: l.comp, d }
    }
    return best?.comp
  })
  for (const c of [...colLabels, ...rowLabels]) if (c) used.add(c)
  const cols = colLabels.map((c) => (c ? labelText(c) : ''))
  const rows = cells.map((rowCells, r) => {
    const label = rowLabels[r] ? labelText(rowLabels[r]!) : ''
    for (const [c, cell] of rowCells.entries()) if (cell) cell.field.label = [label, cols[c]].filter(Boolean).join(' ')
    return { label, cells: rowCells.map((cell) => cell?.field ?? null) }
  })
  return { cols, rows }
}

/* ───────── 값의 출처 풀기 ───────── */

/** 값을 바꾸지 않고 넘기는 함수들 (안의 식만 보면 된다) */
const PASS_THROUGH = /^(?:gfn_Trim|gfn_TransNullToEmpty|gfn_TransNullToNumber|gfn_Quote|gfn_setComComboValue|String|toNumber|parseInt|parseFloat|Number|nvl|gfn_Nvl|trim)\s*\(/
/** 오늘 날짜를 돌려주는 도우미들 */
const TODAY_FN = /^(?:gfn_GetToday|gfn_Today|gfn_GetClientToday|gfn_GetNowDate|gfn_GetSysDate|gfn_GetDate|gfn_GetCurDate|gfn_getToday|gfn_GetCurrentDate)\s*\(\s*\)$/

const RANK: Record<ValueSource['kind'], number> = { dataset: 5, global: 4, page: 4, component: 4, parent: 3, substr: 3, today: 3, concat: 3, const: 2, unknown: 0 }

function rank(s: ValueSource): number {
  if (s.kind === 'const') return s.value === '' ? 1 : 2
  return RANK[s.kind]
}

/** 호출까지 거쳐 온 함수들과, 거기서 매개변수에 묶인 인자 식 */
interface Scope {
  /** 함수 이름 (바깥 → 안쪽) */
  chain: string[]
  /** 함수 → 매개변수 이름 → { 인자 식, 그 식을 풀 바깥 함수 } */
  bindings: Record<string, Record<string, { expr: string; inFn: string }>>
}

export class Resolver {
  readonly unresolved = new Set<string>()
  constructor(
    readonly info: ScriptInfo,
    readonly components: Set<string>,
    readonly parent?: ScriptInfo
  ) {}

  resolve(exprRaw: string, scope: Scope, fn: string | null, depth = 0): ValueSource {
    let e = exprRaw.trim().replace(/^this\./, '')
    if (depth > 6) return { kind: 'unknown', expr: e }
    // (식)
    while (e.startsWith('(') && matchClose(e, 0, ['(', ')']) === e.length - 1) e = e.slice(1, -1).trim()
    if (e === '' || e === 'null' || e === 'undefined') return { kind: 'const', value: '' }
    if (/^-?\d+(\.\d+)?$/.test(e)) return { kind: 'const', value: e }
    const toks = tokenize(e)
    if (toks.length === 1 && toks[0].kind === 'str') return { kind: 'const', value: toks[0].value }
    // a + " / " + b
    if (toks.length > 1) {
      const parts = toks.map((t) => (t.kind === 'str' ? ({ kind: 'const', value: t.value } as ValueSource) : this.resolve(t.value, scope, fn, depth + 1)))
      if (parts.some((p) => p.kind === 'unknown')) return { kind: 'unknown', expr: e }
      return { kind: 'concat', parts }
    }
    // 값을 바꾸지 않는 함수
    const pass = PASS_THROUGH.exec(e)
    if (pass) {
      const close = matchClose(e, pass[0].length - 1, ['(', ')'])
      if (close === e.length - 1) return this.resolve(splitArgs(e.slice(pass[0].length, close))[0] ?? '', scope, fn, depth + 1)
    }
    if (TODAY_FN.test(e)) return { kind: 'today' }
    // .toString() / .trim() / .toFormatString("…") (날짜 모양 바꾸기는 흉내 내지 않고 원래 값)
    const tail = /^(.*)\.(?:toString|trim|toFormatString)\([^()]*\)$/.exec(e)
    if (tail) return this.resolve(tail[1], scope, fn, depth + 1)
    // .substr(a, b) / .substring(a, b) / .slice(a, b)
    const sub = /^(.*)\.(substr|substring|slice)\(\s*(\d+)\s*(?:,\s*(\d+)\s*)?\)$/.exec(e)
    if (sub) {
      const inner = this.resolve(sub[1], scope, fn, depth + 1)
      const start = Number(sub[3])
      const len = sub[4] !== undefined ? Number(sub[4]) : undefined
      const end = len === undefined ? undefined : sub[2] === 'substr' ? start + len : len
      return inner.kind === 'unknown' ? { kind: 'unknown', expr: e } : { kind: 'substr', source: inner, start, end }
    }
    // 전역값
    if (GLOBAL_MAP[e]) return { kind: 'global', name: e }
    if (GLOBAL_CONST[e] !== undefined) return { kind: 'const', value: GLOBAL_CONST[e] }
    if (PAGE_GLOBALS.has(e)) return { kind: 'page', name: e }
    // 부모 화면의 값
    const par = /^parent\.([A-Za-z_$][\w$]*)$/.exec(e)
    if (par) {
      if (this.parent) {
        const r = new Resolver(this.parent, new Set(), undefined)
        const s = r.resolve(par[1], { chain: [], bindings: {} }, null, depth + 1)
        if (s.kind !== 'unknown') return { kind: 'parent', source: s }
      }
      const known = PARENT_KNOWN[par[1]]
      if (known) return known.kind === 'global' ? { kind: 'global', name: known.name } : { kind: 'const', value: known.value }
      return { kind: 'unknown', expr: e }
    }
    // 입력칸 (Div 안의 것은 divX.compId.value — 끼워 넣은 화면의 입력칸이면 이 화면에는 없고 실행 때 자식 ctx 에서 찾는다)
    let m = /^(?:[A-Za-z_$][\w$]*\.)*([A-Za-z_$][\w$]*)\.(value|text)$/.exec(e)
    if (m && (this.components.has(m[1]) || (e.includes('.') && /^div|^pop/i.test(e)))) return { kind: 'component', id: m[1], prop: m[2] as 'value' | 'text' }
    // 데이터셋 값
    m = /^(?:[A-Za-z_$][\w$]*\.)*([A-Za-z_$][\w$]*)\.getColumn\(\s*([^,]+?)\s*,\s*["']([^"']+)["']\s*\)$/.exec(e)
    if (m) return { kind: 'dataset', dataset: m[1], column: m[3], row: /^\d+$/.test(m[2].trim()) ? Number(m[2]) : undefined }
    // 변수: 매개변수에 묶인 인자 → 대입문
    if (/^[A-Za-z_$][\w$]*$/.test(e)) {
      const bound = fn ? scope.bindings[fn]?.[e] : undefined
      if (bound) return this.resolve(bound.expr, scope, bound.inFn, depth + 1)
      const best = this.fromAssignments(e, scope, fn, depth)
      if (best) return best
    }
    this.unresolved.add(e)
    return { kind: 'unknown', expr: e }
  }

  /** 변수에 대입된 식들 중 가장 믿을 만한 것 (같은 함수 → 거쳐 온 함수 → 맨 위 → 다른 함수) */
  private fromAssignments(name: string, scope: Scope, fn: string | null, depth: number): ValueSource | null {
    const all = this.info.assignments.filter((a) => a.name === name && a.expr !== name)
    if (!all.length) return null
    const groups: Assignment[][] = [
      all.filter((a) => a.fn === fn),
      all.filter((a) => a.fn !== fn && a.fn !== null && scope.chain.includes(a.fn)),
      all.filter((a) => a.fn === null),
      all.filter((a) => a.fn !== fn && a.fn !== null && !scope.chain.includes(a.fn))
    ]
    for (const g of groups) {
      if (!g.length) continue
      let best: ValueSource | null = null
      for (const a of g) {
        const s = this.resolve(a.expr, scope, a.fn, depth + 1)
        if (!best || rank(s) > rank(best)) best = s
      }
      if (best && best.kind !== 'unknown') return best
    }
    return null
  }
}

type Assignment = ScriptInfo['assignments'][number]

function argParams(tokens: ValueToken[], r: Resolver, scope: Scope, fn: string): PlanParam[] {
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
      params.push({ key: pendingKey, source: r.resolve(t.value, scope, fn) })
      pendingKey = null
    }
  }
  flushConst()
  return params.filter((p) => p.key !== 'ncTrId' && p.key !== 'SCHKEY' && p.key !== 'ncCompNm')
}

/** 호출 전에 실행되는 setColumn 으로 조회조건 값을 정한다 (같은 함수 + 거쳐 온 함수들) */
function inputColumns(r: Resolver, tx: TransactionCall, clientDs: string, scope: Scope): PlanInput[] {
  const cols = new Map<string, ValueSource>()
  const fns = [...scope.chain, tx.fn]
  for (const fn of fns) {
    for (const sc of r.info.setColumns) {
      if (sc.fn !== fn || sc.dataset !== clientDs) continue
      const src = r.resolve(sc.expr, scope, fn)
      // 같은 컬럼을 여러 번 넣으면(라디오 분기) 더 믿을 만한 값을 둔다
      const cur = cols.get(sc.column)
      if (!cur || rank(src) > rank(cur)) cols.set(sc.column, src)
    }
  }
  return [...cols.entries()].map(([column, source]) => ({ column, source }))
}

interface Reach {
  tx: TransactionCall
  scope: Scope
}

/** fn 에서 (직접 부르는 함수들을 따라가) 도달하는 호출들, 거쳐 온 함수와 매개변수 묶음과 함께 */
function transactionsReachable(info: ScriptInfo, fn: string, scope: Scope, visited = new Set<string>()): Reach[] {
  if (visited.has(fn) || !info.functions[fn]) return []
  visited.add(fn)
  const out: Reach[] = []
  for (const tx of info.transactions) if (tx.fn === fn) out.push({ tx, scope })
  for (const callee of info.calls[fn] ?? []) {
    const args = info.callArgs[fn]?.[callee] ?? []
    const params = info.params[callee] ?? []
    const bound: Record<string, { expr: string; inFn: string }> = {}
    params.forEach((p, i) => {
      if (args[i] !== undefined) bound[p] = { expr: args[i], inFn: fn }
    })
    const next: Scope = { chain: [...scope.chain, fn], bindings: { ...scope.bindings, [callee]: { ...(scope.bindings[callee] ?? {}), ...bound } } }
    out.push(...transactionsReachable(info, callee, next, visited))
  }
  return out
}

/** 콜백에서 이 호출(svcId)에 해당하는 부분. 분기가 아예 없는 콜백이면 본문 전체 */
function branchOf(info: ScriptInfo, callback: string, svcId: string): string {
  const b = callbackBranch(info, callback, svcId)
  if (b) return b
  const body = info.functions[callback] ?? ''
  return /\bcase\s*["']|==\s*["']/.test(body) ? '' : body
}

const PROP_ASSIGN = /(?:^|[;{}\n\r])\s*(?:this\.)?(?:[A-Za-z_$][\w$]*\.)*([A-Za-z_$][\w$]*)\.(text|value|formatid)\s*=(?![=])\s*([^;\n\r]+?)\s*(?=;|[\n\r]|$)/g

/** 콜백(과 거기서 부르는 함수)이 구성 요소에 넣는 값 중 데이터에서 오는 것 */
function afterAssignments(r: Resolver, tx: TransactionCall, branch: string): PlanAssign[] {
  if (!branch) return []
  const bodies: { fn: string; text: string }[] = [{ fn: tx.callback, text: branch }]
  for (const f of calledFunctions(r.info, branch)) bodies.push({ fn: f, text: r.info.functions[f] ?? '' })
  const out = new Map<string, PlanAssign>()
  for (const { fn, text } of bodies) {
    const scope: Scope = { chain: [tx.callback], bindings: {} }
    PROP_ASSIGN.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = PROP_ASSIGN.exec(text))) {
      const id = m[1]
      if (!r.components.has(id)) continue
      const src = r.resolve(m[3], scope, fn)
      if (src.kind === 'unknown' || src.kind === 'const') continue
      // 같은 속성을 여러 번 넣으면 마지막 것
      out.set(`${id}.${m[2]}`, { component: id, prop: m[2], source: src })
    }
  }
  return [...out.values()]
}

function makePlan(r: Resolver, reach: Reach, depth: number, seen: Set<TransactionCall>): CallPlan {
  const { tx, scope } = reach
  seen.add(tx)
  const inputs = tx.inputs.map((inp) => {
    const columns = inputColumns(r, tx, inp.client, scope)
    return { server: inp.server, client: inp.client, mode: inp.mode, columns, sendAll: columns.length === 0 }
  })
  const branch = tx.callback ? branchOf(r.info, tx.callback, tx.svcId) : ''
  const plan: CallPlan = { tx, inputs, params: argParams(tx.args, r, scope, tx.fn), next: [], after: afterAssignments(r, tx, branch) }
  if (depth < 4 && branch) {
    for (const fn of calledFunctions(r.info, branch)) {
      // 콜백이 넘기는 인자(예: fn_search(DS_YYSMT.getColumn(0, "YY"), …))를 매개변수에 묶는다
      const args = r.info.callArgs[tx.callback]?.[fn] ?? []
      const bound: Record<string, { expr: string; inFn: string }> = {}
      ;(r.info.params[fn] ?? []).forEach((p, i) => {
        if (args[i] !== undefined) bound[p] = { expr: args[i], inFn: tx.callback }
      })
      for (const t of transactionsReachable(r.info, fn, { chain: [tx.callback], bindings: { [fn]: bound } })) {
        if (seen.has(t.tx) || !isReadTransaction(t.tx)) continue
        plan.next.push(makePlan(r, t, depth + 1, seen))
      }
    }
  }
  return plan
}

const SEARCH_ROOTS = ['cfn_searchClick', 'fn_Search', 'fn_search', 'fn_preSearch', 'btn_Search_onclick', 'btnSearch_onclick', 'fn_SearchList', 'fn_Retrieve']
const INIT_ROOTS = ['frm_onload', 'frm_oninit', 'form_onload', 'gfn_SetCSCallBack', 'fn_Init', 'fn_init', 'fn_InitSet', 'fn_initSet']
/** 조회로 고를 때 뒤로 미루는 호출 (첨부파일·공통 조회 등 화면의 본 내용이 아닌 것) */
const SIDE_CALL = /COMFILE_|AttachFile|CmnFileGrpNo|GetStEcdKey|GetNowYySmt|SearchCmnCode|pSearchBaseYear|pSearchHostelYear|SearchMessageTotal|pSearchUserInfo|dSearchUleUniv|dSearchUleSust|GradsCode|pSearchLeftFrameMenu/i

function scoreCandidate(reach: Reach, fromSearchRoot: boolean): number {
  const tx = reach.tx
  let s = 0
  if (tx.outputs.length) s += 2 + Math.min(tx.outputs.length, 3)
  if (tx.inputs.some((i) => i.server === 'ncFieldMap' || /SEARCH|SH$|COND/i.test(i.client))) s += 2
  if (fromSearchRoot) s += 3
  if (SIDE_CALL.test(`${tx.trId ?? ''} ${tx.svcId}`)) s -= 6
  if (/ECD_KEY|STD_NO/.test(tx.raw)) s += 1
  return s
}

export function buildPageSpec(form: FormModel, options: BuildOptions = {}): PageSpec {
  const info = analyzeScript(form.script)
  const flat = flattenComponents(form.components)
  const binds = new Binds(form, flat)
  const componentIds = new Set(flat.map((x) => x.comp.id))
  const resolver = new Resolver(info, componentIds, options.parent)
  // 보이지 않는 Div·PopupDiv 안의 것은 모두 보이지 않는 것으로 (팝업 조각이 화면에 섞이지 않게)
  const hidden = new Set<Component>()
  for (const x of flat) if (!x.comp.visible || (x.parent && hidden.has(x.parent))) hidden.add(x.comp)
  const shown = (c: Component): boolean => !hidden.has(c)
  const roles = new Map<Component, StaticRole>()
  for (const x of flat) {
    const role = shown(x.comp) ? staticRole(x.comp, binds) : null
    if (role) roles.set(x.comp, role)
  }
  const labels = flat.filter((x) => roles.get(x.comp) === 'label')
  const subtitles = flat.filter((x) => roles.get(x.comp) === 'subtitle')
  const usedLabels = new Set<Component>()
  const usedTitles = new Set<Component>()

  // 조회조건 영역: 검색 바탕(sta_WFSA_BG)이 있으면 그 세로 범위, 없으면 첫 표 위쪽 (표도 없는 화면은 입력칸을 조회조건으로 보지 않는다)
  const bgs = flat.filter((x) => x.comp.type === 'Static' && BG_CLASS.test(x.comp.cls ?? '') && /WFSA/.test(x.comp.cls ?? ''))
  const grids = flat.filter((x) => x.comp.type === 'Grid' && shown(x.comp))
  const firstGridTop = grids.reduce((m, g) => Math.min(m, g.abs.top ?? Infinity), Infinity)
  const inSearchArea = (p: Position): boolean => {
    if (p.top === undefined) return false
    if (bgs.length) return bgs.some((b) => b.abs.top !== undefined && p.top! >= b.abs.top - 4 && p.top! <= (b.abs.bottom ?? b.abs.top + 40) + 4)
    return grids.length > 0 && p.top < firstGridTop
  }

  // 칸: 입력 요소, 데이터가 들어오는 Static, 현재값·최댓값이 바인딩된 진행 막대
  const filters: FilterField[] = []
  const detailFields: PlacedField[] = []
  for (const x of flat) {
    const c = x.comp
    const isInput = INPUT_TYPES.has(c.type)
    const isBar = c.type === 'ProgressBar' && !!binds.of(c, ['pos']) && !!binds.of(c, ['max'])
    if (!isInput && !isBar && roles.get(c) !== 'display') continue
    const label = findLabel(x, labels, usedLabels, binds)
    const field = toField(c, x.abs, label, binds)
    const searchy = isInput && (inSearchArea(x.abs) || /Sh$|_SH$|Search/.test(c.id))
    if (searchy && !c.readonly) filters.push(field)
    else if (shown(c)) detailFields.push({ field, abs: x.abs })
  }
  filters.sort((a, b) => (a.pos.top ?? 0) - (b.pos.top ?? 0) || (a.pos.left ?? 0) - (b.pos.left ?? 0))
  // 공통코드(DS_COMCON)로 채우는 콤보는 원래 엔진이 innerdataset 을 OUT_DS 로 바꿔 끼운다 — 화면에 적힌 innerdataset(빈 DS_SMT 등)보다 우선
  for (const r of form.comcon) {
    for (const f of [...filters, ...detailFields.map((d) => d.field)]) {
      if (f.id === r.component && (f.kind === 'select' || f.kind === 'radio')) f.optionsFrom = { dataset: r.outDs, codeColumn: 'CMN_CD', dataColumn: 'CMN_NM' }
    }
  }

  // 섹션: 표, 상세 칸 묶음(세로로 가까운 것끼리), 안내 글
  const sections: Section[] = []
  for (const g of grids) {
    sections.push({
      kind: 'grid',
      id: g.comp.id,
      title: titleAbove(g.abs, subtitles, usedTitles),
      dataset: g.comp.grid?.bindDataset ?? '',
      columns: gridColumns(g.comp).filter((c) => c.visible && (c.header || c.bind)),
      formatId: g.comp.grid?.formatId ?? 'default',
      formats: g.comp.grid?.formats ?? [],
      pos: g.abs
    })
  }
  detailFields.sort((a, b) => (a.abs.top ?? 0) - (b.abs.top ?? 0) || (a.abs.left ?? 0) - (b.abs.left ?? 0))
  let group: PlacedField[] = []
  const flushGroup = (): void => {
    if (!group.length) return
    const box: Position = {
      top: group[0].abs.top,
      left: Math.min(...group.map((g) => g.abs.left ?? Infinity)),
      right: Math.max(...group.map((g) => g.abs.right ?? g.abs.left ?? 0))
    }
    const matrix = detectMatrix(group, labels, usedLabels)
    const title = titleAbove(box, subtitles, usedTitles, 30) ?? captionAbove(box, labels, usedLabels)
    sections.push({ kind: 'detail', title, fields: group.map((g) => g.field), matrix, pos: box })
    group = []
  }
  for (const d of detailFields) {
    const last = group[group.length - 1]
    if (last && (d.abs.top ?? 0) - (last.abs.bottom ?? last.abs.top ?? 0) > 40) flushGroup()
    group.push(d)
  }
  flushGroup()
  for (const x of flat) {
    if (roles.get(x.comp) === 'note') sections.push({ kind: 'text', text: (x.comp.text ?? '').trim(), pos: x.abs })
  }
  sections.sort((a, b) => (a.pos.top ?? 0) - (b.pos.top ?? 0) || (a.pos.left ?? 0) - (b.pos.left ?? 0))

  const actions: ActionButton[] = flat
    .filter((x) => x.comp.type === 'Button' && shown(x.comp) && (x.comp.text ?? '').trim() && x.comp.id !== 'btnSearch' && !/^btn_?Search/i.test(x.comp.id) && !/조회|검색/.test(x.comp.text ?? ''))
    .map((x) => ({ id: x.comp.id, label: (x.comp.text ?? '').trim(), handler: x.comp.attrs.onclick, pos: x.abs }))

  const embeds = flat.filter((x) => x.comp.type === 'Div' && x.comp.url).map((x) => ({ id: x.comp.id, url: x.comp.url!, pos: x.abs }))

  // 조회 후보: 조회 뿌리(공통 '조회' 버튼, 화면 안의 조회·검색 버튼, 이름이 조회처럼 생긴 함수)와 초기화 뿌리에서 닿는 읽기 호출 전부
  const searchButtons = flat.filter((x) => x.comp.type === 'Button' && /조회|검색|찾기/.test(x.comp.text ?? '') && x.comp.attrs.onclick).map((x) => x.comp.attrs.onclick)
  const namedSearch = Object.keys(info.functions).filter((f) => /^(c?fn_)?(pre)?(search|select|retrieve|inq|list)/i.test(f) && !/callback|after|call$/i.test(f))
  const searchRoots = [...new Set([...SEARCH_ROOTS, ...searchButtons, ...namedSearch])].filter((f) => info.functions[f])
  const initRoots = INIT_ROOTS.filter((f) => info.functions[f])
  const candidates: { reach: Reach; score: number; order: number }[] = []
  const seenTx = new Set<TransactionCall>()
  let order = 0
  for (const root of [...searchRoots, ...initRoots]) {
    const fromSearch = searchRoots.includes(root)
    for (const reach of transactionsReachable(info, root, { chain: [], bindings: {} })) {
      if (seenTx.has(reach.tx) || !isReadTransaction(reach.tx)) continue
      seenTx.add(reach.tx)
      candidates.push({ reach, score: scoreCandidate(reach, fromSearch), order: order++ })
    }
  }
  candidates.sort((a, b) => b.score - a.score || a.order - b.order)
  const seen = new Set<TransactionCall>()
  let search: CallPlan | null = null
  if (candidates.length && candidates[0].score > 0) search = makePlan(resolver, candidates[0].reach, 0, seen)
  // 열 때: 초기화 뿌리에서 닿는 읽기 호출 (조회로 고른 것과 그 뒤에 이어지는 것은 빼고), 나타나는 차례로
  const init: CallPlan[] = []
  for (const root of initRoots) {
    for (const r of transactionsReachable(info, root, { chain: [], bindings: {} })) {
      if (seen.has(r.tx) || !isReadTransaction(r.tx)) continue
      init.push(makePlan(resolver, r, 0, seen))
    }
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
