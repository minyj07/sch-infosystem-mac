/**
 * 화면 명세의 표·칸을 그리기 위한 계산 (데스크톱·모바일 공용 — DOM·React Native 를 모른다).
 * 표 형식(GridFormat)을 그릴 셀 모형(TableModel)으로, 칸(FilterField)을 보여 줄 레이블·값(Shown)으로 바꾼다.
 * 모바일의 카드 보기(한 건 = 카드)에 쓰는 줄 목록(recordLines)도 여기서 만든다.
 */
import { fmtServerDate } from '../format'
import type { XpDataset, XpRow } from '../xplatform/dataset'
import type { FilterField, PageSpec } from './layout'
import { headerLabels, type GridCell, type GridFormat } from './parse'
import { lookupRef, optionsFor, type PageContext } from './runtime'

export type CellKind = 'text' | 'number' | 'date' | 'check' | 'rownum' | 'label'

export interface CellSpec {
  cell: GridCell
  rowspan: number
  span: number
  align: string
  kind: CellKind
  /** 콤보 열: 코드 → 이름 */
  map?: Map<string, string>
}

export interface TableModel {
  head: CellSpec[][]
  body: CellSpec[][]
  /** 한 건이 여러 줄 */
  multi: boolean
  /** 보이는 열의 번호 (원래 열 번호) */
  columns: number[]
}

/** 'Y'·'1'·'true' */
export const isTruthy = (v: string | undefined): boolean => v === 'Y' || v === '1' || v === 'true'

/** 표 형식 → 그릴 셀 (숨긴 열은 빼고 colspan 을 줄인다, 숫자 열은 오른쪽 정렬) */
export function tableModel(f: GridFormat, rows: XpRow[], datasets: Record<string, XpDataset>): TableModel {
  // 너비 0 인 열과, 본문 칸이 하나도 없는 열(머리글만 남은 것)은 뺀다
  const covered = f.colSizes.map(() => f.body.length === 0)
  for (const c of f.body) for (let i = c.col; i < c.col + c.colspan && i < covered.length; i++) covered[i] = true
  const visible = f.colSizes.map((s, i) => s > 0 && covered[i])
  const spanOf = (col: number, colspan: number): number => visible.slice(col, col + colspan).filter(Boolean).length
  const kindOf = (c: GridCell): CellKind => {
    if (c.expr && /currow\s*\+\s*1/.test(c.expr)) return 'rownum'
    if (!c.bind && !c.expr) return 'label'
    if (c.displayType === 'checkbox' || c.editType === 'checkbox') return 'check'
    if (c.displayType === 'date') return 'date'
    if (c.displayType === 'number' || c.displayType === 'currency') return 'number'
    if (c.bind) {
      const vals = rows.map((r) => r[c.bind!] ?? '').filter((v) => v !== '')
      if (vals.length && vals.every((v) => /^-?[\d,]+(\.\d+)?$/.test(v))) return 'number'
      if (vals.length && vals.every((v) => /^\d{8}$/.test(v))) return 'date'
    }
    return 'text'
  }
  const place = (cells: GridCell[], nrows: number, head: boolean): CellSpec[][] => {
    const byRow: CellSpec[][] = Array.from({ length: nrows }, () => [])
    for (const c of [...cells].sort((a, b) => a.row - b.row || a.col - b.col)) {
      const span = spanOf(c.col, c.colspan)
      if (!span || c.row >= nrows) continue
      const kind = head ? 'label' : kindOf(c)
      const align = c.align ?? (kind === 'number' ? 'right' : kind === 'date' || kind === 'check' || kind === 'rownum' ? 'center' : '')
      const spec: CellSpec = { cell: c, rowspan: Math.min(c.rowspan, nrows - c.row), span, align, kind }
      if (c.combo) {
        const cds = datasets[c.combo.dataset]
        if (cds) spec.map = new Map(cds.rows.map((r) => [r[c.combo!.codeColumn] ?? '', r[c.combo!.dataColumn] ?? '']))
      }
      byRow[c.row].push(spec)
    }
    return byRow
  }
  const body = place(f.body, Math.max(f.bodyRows, 1), false)
  const head = place(f.head, f.headRows, true)
  // 머리글(한 열짜리)은 본문 첫 줄의 정렬을 따른다
  const bodyAlign = new Map<number, string>()
  for (const s of body[0] ?? []) if (s.span === 1) bodyAlign.set(s.cell.col, s.align)
  for (const row of head) for (const s of row) s.align = head.length > 1 || s.span > 1 ? 'center' : (bodyAlign.get(s.cell.col) ?? '')
  const columns = visible.map((v, i) => (v ? i : -1)).filter((i) => i >= 0)
  return { head, body, multi: f.bodyRows > 1, columns }
}

export function cellText(s: CellSpec, row: XpRow, index: number): string {
  if (s.kind === 'rownum') return String(index + 1)
  if (s.kind === 'label') return s.cell.text ?? ''
  const raw = s.cell.bind ? (row[s.cell.bind] ?? '') : ''
  if (s.map) return s.map.get(raw) ?? raw
  if (s.kind === 'date') return fmtServerDate(raw)
  if (s.kind === 'check') return isTruthy(raw) ? '✓' : ''
  return raw
}

/** 카드 보기의 한 줄: 머리글(레이블)과 값 */
export interface CardLine {
  label: string
  text: string
  kind: CellKind
  align: string
}

/**
 * 한 건(row)을 (머리글, 값) 줄로 — 휴대폰처럼 좁은 화면에서 표 대신 카드로 그릴 때.
 * 한 건이 여러 줄인 표는 본문의 줄 제목("이수조건")을 머리글 앞에 붙인다. 줄 번호 열과 빈 값은 뺀다
 */
export function recordLines(f: GridFormat, model: TableModel, row: XpRow, index: number): CardLine[] {
  const headers = headerLabels(f)
  const out: CardLine[] = []
  for (const cells of model.body) {
    const rowTitle = model.multi ? (cells.find((c) => c.kind === 'label')?.cell.text ?? '').trim() : ''
    for (const c of cells) {
      if (c.kind === 'rownum' || (c.kind === 'label' && model.multi)) continue
      const text = cellText(c, row, index).trim()
      if (!text) continue
      const cols = Array.from({ length: c.cell.colspan }, (_, i) => c.cell.col + i)
      const header = [...new Set(cols.map((i) => (headers[i] ?? '').trim()).filter(Boolean))].join(' ')
      // 한 건 전체에 걸친 칸(과목명처럼 rowspan 이 본문 줄 수만큼)은 어느 줄의 것도 아니다
      const whole = c.rowspan >= model.body.length
      const label = [whole ? '' : rowTitle, header].filter(Boolean).join(' · ')
      out.push({ label, text, kind: c.kind, align: c.align })
    }
  }
  return out
}

export interface Shown {
  label: string
  text: string
  pos: number
  max: number
}

/** 칸에 보여 줄 레이블·값 (바인딩 → 데이터셋, 콤보 → 이름, 진행 막대 → 현재/최대) */
export function fieldDisplay(f: FilterField, values: Record<string, string>, ctx: PageContext): Shown {
  const label = (f.labelBind ? lookupRef(f.labelBind, ctx) : undefined) || f.label
  if (f.kind === 'progress') {
    const pos = Number(f.bind ? lookupRef(f.bind, ctx) : '') || 0
    const max = Number(f.maxBind ? lookupRef(f.maxBind, ctx) : '') || 0
    return { label, text: max ? `${pos} / ${max}` : '', pos, max }
  }
  let v = values[f.id] ?? ''
  if (f.bind) v = lookupRef(f.bind, ctx) ?? v
  const opts = optionsFor(f, ctx)
  const named = opts.find((o) => o.code === v)?.name
  const text = named ?? (f.kind === 'date' ? fmtServerDate(v) : f.kind === 'check' ? (isTruthy(v) ? '예' : v ? '아니오' : '') : v)
  return { label, text, pos: 0, max: 0 }
}

/** 진행 막대의 백분율 (0~100) */
export function progressPct(value: number, max: number): number {
  return max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0
}

/** 조회조건과 상세 칸의 모든 입력 (초기값을 넣을 때) */
export function allFields(spec: PageSpec): FilterField[] {
  return [...spec.filters, ...spec.sections.flatMap((s) => (s.kind === 'detail' ? s.fields : []))]
}

/** "20261028" → "2026-10-28" (날짜 입력칸 값) */
export function toInputDate(v: string): string {
  const d = v.replace(/\D/g, '')
  return d.length >= 8 ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}` : ''
}
