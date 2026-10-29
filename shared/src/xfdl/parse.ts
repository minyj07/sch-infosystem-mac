/**
 * XPLATFORM 화면 정의(.xfdl) 읽기 (플랫폼 독립).
 *
 * 학교 서버가 공개로 내려 주는 화면 파일에서 구성 요소(입력칸·콤보·표·버튼…), 데이터셋, 바인딩, 스크립트를 꺼낸다.
 * 이 앱은 원래 엔진 대신 이 정보를 새 디자인으로 다시 그린다 (xfdl/layout.ts) — 그래서 메뉴의 모든 화면을 열 수 있다.
 */
import type { CommonCodeRequest } from '../infosys/common'
import type { CodeItem } from '../infosys/types'
import type { XpRow } from '../xplatform/dataset'
import { child, elements, parseXml, textOf, type XmlElement } from '../xplatform/xml'

/** 위치 (픽셀, 퍼센트는 폼 너비 기준으로 환산). 알 수 없는 값은 undefined */
export interface Position {
  left?: number
  top?: number
  right?: number
  bottom?: number
  width?: number
  height?: number
}

/** 표의 셀 하나 (머리글 또는 본문) */
export interface GridCell {
  row: number
  col: number
  rowspan: number
  colspan: number
  /** 고정 글자 (머리글 제목, 본문의 줄 제목) */
  text?: string
  /** bind:COL 의 COL */
  bind?: string
  /** expr:… 식 (계산 열) */
  expr?: string
  displayType?: string
  editType?: string
  align?: string
  combo?: { dataset: string; codeColumn: string; dataColumn: string }
}

export interface GridFormat {
  id: string
  /** 열 너비 (0 이면 숨긴 열) */
  colSizes: number[]
  headRows: number
  bodyRows: number
  head: GridCell[]
  body: GridCell[]
}

/** 본문 첫 줄 기준으로 납작하게 본 열 (간단한 표) */
export interface GridColumn {
  col: number
  header: string
  bind?: string
  expr?: string
  text?: string
  displayType?: string
  editType?: string
  align?: string
  width?: number
  combo?: { dataset: string; codeColumn: string; dataColumn: string }
  visible: boolean
}

export interface Component {
  /** Edit, Combo, Grid, Static, Button, Calendar, Spin, Radio, CheckBox, TextArea, MaskEdit, Div, Tab, Tabpage, ImageViewer … */
  type: string
  id: string
  attrs: Record<string, string>
  pos: Position
  text?: string
  cls?: string
  visible: boolean
  enabled: boolean
  readonly: boolean
  /** 표: 쓰는 형식(formatid)과 모든 형식 */
  grid?: { formatId: string; formats: GridFormat[]; bindDataset?: string }
  /** 콤보·라디오: 항목 데이터셋 */
  innerDataset?: string
  codeColumn?: string
  dataColumn?: string
  /** 안에 적어 둔 항목 (innerdataset 을 요소 안에 둔 경우) */
  innerItems?: CodeItem[]
  /** Div 가 다른 화면(url)을 끼워 넣는 경우 */
  url?: string
  /** Tabpage 제목 */
  tabTitle?: string
  children: Component[]
}

export interface DatasetDef {
  id: string
  columns: string[]
  rows: XpRow[]
  description?: string
}

export interface BindItem {
  /** 구성 요소 id (경로의 마지막 조각) */
  compId: string
  /** 원래 적힌 경로 ("divMain.divA.edX") — 같은 id 가 여러 Div 에 있을 때 구분 */
  compPath: string
  propId: string
  datasetId: string
  columnId: string
}

export interface FormModel {
  id: string
  title: string
  width: number
  height: number
  components: Component[]
  datasets: DatasetDef[]
  binds: BindItem[]
  script: string
  /** include "lib::…" */
  includes: string[]
  /** DS_COMCON 의 행 (공통코드로 채울 콤보) */
  comcon: CommonCodeRequest[]
  /** 화면 머리 주석의 업무구분·설명 */
  biz?: string
  description?: string
}

export const INPUT_TYPES = new Set(['Edit', 'MaskEdit', 'TextArea', 'Combo', 'Calendar', 'Spin', 'CheckBox', 'Radio', 'ListBox'])
export const CONTAINER_TYPES = new Set(['Div', 'Tab', 'Tabpage', 'PopupDiv', 'Form'])

const num = (s: string | undefined): number | undefined => {
  if (s === undefined || s === '') return undefined
  const n = Number(s)
  return Number.isFinite(n) ? n : undefined
}

/** "16.89%" 는 기준 길이의 비율, 아니면 픽셀 */
function len(s: string | undefined, base: number): number | undefined {
  if (s === undefined || s === '') return undefined
  const t = s.trim().replace(/px$/, '')
  if (t.endsWith('%')) {
    const p = Number(t.slice(0, -1))
    return Number.isFinite(p) ? Math.round((p / 100) * base) : undefined
  }
  return num(t)
}

/**
 * position2="absolute l:480 w:82 t:102 h:20" 또는 position="absolute 213 20 273 43" (left top right bottom).
 * r:/b: 는 오른쪽·아래 여백이라 폼 크기로 환산한다
 */
export function parsePosition(attrs: Record<string, string>, formW: number, formH: number): Position {
  const p: Position = {}
  const p2 = attrs.position2
  if (attrs.positiontype === 'position2' && p2) {
    for (const part of p2.replace(/^absolute\s*/, '').split(/\s+/)) {
      const m = /^([lrtbwh]):(.+)$/.exec(part)
      if (!m) continue
      const base = m[1] === 't' || m[1] === 'b' || m[1] === 'h' ? formH : formW
      const v = len(m[2], base)
      if (v === undefined) continue
      if (m[1] === 'l') p.left = v
      else if (m[1] === 'r') p.right = formW - v
      else if (m[1] === 't') p.top = v
      else if (m[1] === 'b') p.bottom = formH - v
      else if (m[1] === 'w') p.width = v
      else if (m[1] === 'h') p.height = v
    }
  } else if (attrs.position) {
    const parts = attrs.position.replace(/^absolute\s*/, '').split(/\s+/)
    if (parts.length >= 4) {
      p.left = len(parts[0], formW)
      p.top = len(parts[1], formH)
      p.right = len(parts[2], formW)
      p.bottom = len(parts[3], formH)
    }
  }
  if (p.left !== undefined && p.width !== undefined && p.right === undefined) p.right = p.left + p.width
  if (p.left !== undefined && p.right !== undefined && p.width === undefined) p.width = p.right - p.left
  if (p.right !== undefined && p.width !== undefined && p.left === undefined) p.left = p.right - p.width
  if (p.top !== undefined && p.height !== undefined && p.bottom === undefined) p.bottom = p.top + p.height
  if (p.top !== undefined && p.bottom !== undefined && p.height === undefined) p.height = p.bottom - p.top
  if (p.bottom !== undefined && p.height !== undefined && p.top === undefined) p.top = p.bottom - p.height
  return p
}

const cleanText = (s: string): string => s.replace(/&#1[03];|[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim()

function parseCell(el: XmlElement): GridCell {
  const a = el.attrs
  const cell: GridCell = { row: num(a.row) ?? 0, col: num(a.col) ?? 0, rowspan: num(a.rowspan) ?? 1, colspan: num(a.colspan) ?? 1 }
  const text = a.text ?? ''
  if (text.startsWith('bind:')) cell.bind = text.slice(5).trim()
  else if (text.startsWith('expr:')) cell.expr = text.slice(5).trim()
  else if (text) cell.text = cleanText(text)
  // 따로 적은 expr 속성 (text="bind:Column0" expr="expr:currow+1" 처럼 줄 번호를 식으로)
  if (a.expr) cell.expr = a.expr.replace(/^expr:/, '').trim()
  const displayType = a.displaytype ?? a.disptype
  if (displayType) cell.displayType = displayType
  if (a.edittype) cell.editType = a.edittype
  const align = /align:\s*(left|right|center)/.exec(a.style ?? '')
  if (align) cell.align = align[1]
  if (a.combodataset) cell.combo = { dataset: a.combodataset, codeColumn: a.combocodecol ?? 'CMN_CD', dataColumn: a.combodatacol ?? 'CMN_NM' }
  return cell
}

/** <Formats> 요소(속성에 적힌 XML 을 읽은 것이거나 Grid 의 자식) → 형식들 */
function parseFormatsEl(root: XmlElement): GridFormat[] {
  const out: GridFormat[] = []
  for (const f of elements(root, 'Format')) {
    const colSizes: number[] = []
    const cols = child(f, 'Columns')
    if (cols) for (const c of elements(cols)) if (c.name === 'Col' || c.name === 'Column') colSizes.push(num(c.attrs.size) ?? 0)
    let headRows = 0
    let bodyRows = 0
    const rows = child(f, 'Rows')
    if (rows) {
      for (const r of elements(rows, 'Row')) {
        if (r.attrs.band === 'head') headRows++
        else if (!r.attrs.band || r.attrs.band === 'body') bodyRows++
      }
    }
    const head: GridCell[] = []
    const body: GridCell[] = []
    for (const band of elements(f, 'Band')) {
      const list = band.attrs.id === 'head' ? head : band.attrs.id === 'body' ? body : null
      if (!list) continue
      for (const cell of elements(band, 'Cell')) list.push(parseCell(cell))
    }
    headRows = Math.max(headRows, ...head.map((c) => c.row + c.rowspan), 0)
    bodyRows = Math.max(bodyRows, ...body.map((c) => c.row + c.rowspan), 0)
    const count = Math.max(colSizes.length, ...head.map((c) => c.col + c.colspan), ...body.map((c) => c.col + c.colspan), 0)
    while (colSizes.length < count) colSizes.push(80)
    out.push({ id: f.attrs.id ?? 'default', colSizes, headRows, bodyRows, head, body })
  }
  return out
}

/** 형식은 자식 <Formats> 요소나 formats 속성에 있다. 둘 다 있으면 자식이 진짜고 속성은 만들다 남은 것(Column0 …)이 많아 자식을 우선한다 */
function parseGridFormats(el: XmlElement): GridFormat[] {
  const formats = child(el, 'Formats')
  const out = formats ? parseFormatsEl(formats) : []
  const attr = el.attrs.formats
  if (attr) {
    try {
      for (const f of parseFormatsEl(parseXml(attr))) if (!out.some((x) => x.id === f.id)) out.push(f)
    } catch {
      /* 속성이 깨져 있으면 자식 요소만 */
    }
  }
  return out
}

/** 머리글 여러 줄을 한 열의 이름으로 ("교양 공통") */
export function headerLabels(f: GridFormat): string[] {
  const labels: string[][] = Array.from({ length: f.colSizes.length }, () => [])
  const sorted = [...f.head].sort((a, b) => a.row - b.row || a.col - b.col)
  for (const c of sorted) {
    if (!c.text) continue
    for (let i = c.col; i < c.col + c.colspan && i < labels.length; i++) labels[i].push(c.text)
  }
  return labels.map((l) => [...new Set(l)].join(' '))
}

/** 형식을 본문 첫 줄 기준의 납작한 열 목록으로 (간단한 표용) */
export function flatColumns(f: GridFormat): GridColumn[] {
  const headers = headerLabels(f)
  const cols: GridColumn[] = []
  for (let i = 0; i < f.colSizes.length; i++) {
    const cell = f.body.find((c) => c.row === 0 && c.col === i)
    cols.push({
      col: i,
      header: headers[i] ?? '',
      width: f.colSizes[i],
      visible: f.colSizes[i] > 0,
      bind: cell?.bind,
      expr: cell?.expr,
      text: cell?.text,
      displayType: cell?.displayType,
      editType: cell?.editType,
      align: cell?.align,
      combo: cell?.combo
    })
  }
  return cols
}

function parseInnerItems(el: XmlElement): CodeItem[] | undefined {
  const ds = elements(el, 'Dataset').find((d) => d.attrs.id === 'innerdataset')
  if (!ds) return undefined
  const rows = child(ds, 'Rows')
  if (!rows) return []
  const items: CodeItem[] = []
  for (const r of elements(rows, 'Row')) {
    const row: XpRow = {}
    for (const c of elements(r, 'Col')) row[c.attrs.id ?? ''] = textOf(c)
    items.push({ code: row.codecolumn ?? row.CODE ?? '', name: row.datacolumn ?? row.VALUE ?? '' })
  }
  return items
}

function parseComponent(el: XmlElement, formW: number, formH: number): Component {
  const a = el.attrs
  const c: Component = {
    type: el.name,
    id: a.id ?? '',
    attrs: a,
    pos: parsePosition(a, formW, formH),
    text: a.text !== undefined ? a.text : undefined,
    cls: a.class,
    visible: a.visible !== 'false',
    enabled: a.enable !== 'false',
    readonly: a.readonly === 'true',
    children: []
  }
  if (el.name === 'Grid') c.grid = { formatId: a.formatid ?? 'default', formats: parseGridFormats(el), bindDataset: a.binddataset }
  if (a.innerdataset) c.innerDataset = a.innerdataset.replace(/^@/, '')
  if (a.codecolumn) c.codeColumn = a.codecolumn
  if (a.datacolumn) c.dataColumn = a.datacolumn
  if (el.name === 'Combo' || el.name === 'Radio' || el.name === 'ListBox') c.innerItems = parseInnerItems(el)
  if (el.name === 'Div' && a.url) c.url = a.url
  if (el.name === 'Tabpage') c.tabTitle = a.text
  // Div / Tab / Tabpage 안의 구성 요소: 위치는 그 안 기준이라 부모 크기로 환산
  const w = c.pos.width ?? formW
  const h = c.pos.height ?? formH
  for (const layouts of elements(el, 'Layouts')) {
    for (const layout of elements(layouts, 'Layout')) {
      for (const ch of elements(layout)) c.children.push(parseComponent(ch, w, h))
    }
  }
  if (el.name === 'Tab') {
    const pages = child(el, 'Tabpages')
    if (pages) for (const tp of elements(pages, 'Tabpage')) c.children.push(parseComponent(tp, w, h))
  }
  return c
}

function parseDatasetDef(el: XmlElement): DatasetDef {
  const columns: string[] = []
  const info = child(el, 'ColumnInfo')
  if (info) for (const col of elements(info)) if (col.name === 'Column' || col.name === 'ConstColumn') columns.push(col.attrs.id ?? '')
  const rows: XpRow[] = []
  const rowsEl = child(el, 'Rows')
  if (rowsEl) {
    for (const r of elements(rowsEl, 'Row')) {
      const row: XpRow = {}
      for (const c of elements(r, 'Col')) row[c.attrs.id ?? ''] = textOf(c)
      rows.push(row)
    }
  }
  return { id: el.attrs.id ?? '', columns, rows, description: el.attrs.description }
}

/** 화면 머리 주석 ("01. 업무구분 : …", "03. 화면 설명 : …") */
function headerComment(script: string): { biz?: string; description?: string } {
  const biz = /01\.\s*업무구분\s*:\s*(.*)/.exec(script)?.[1]?.trim()
  const description = /03\.\s*화면\s*설명\s*:\s*(.*)/.exec(script)?.[1]?.trim()
  return { biz: biz || undefined, description: description || undefined }
}

export function parseXfdl(xml: string): FormModel {
  const root = parseXml(xml)
  const form = root.name === 'Form' ? root : child(root, 'Form')
  if (!form) throw new Error('화면 정의(Form)가 없어요')
  const fp = /absolute\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)/.exec(form.attrs.position ?? '')
  const width = fp ? Number(fp[3]) - Number(fp[1]) : 1060
  const height = fp ? Number(fp[4]) - Number(fp[2]) : 732
  const components: Component[] = []
  for (const layouts of elements(form, 'Layouts')) {
    for (const layout of elements(layouts, 'Layout')) {
      for (const el of elements(layout)) components.push(parseComponent(el, width, height))
    }
  }
  const datasets: DatasetDef[] = []
  const objects = child(form, 'Objects')
  if (objects) for (const d of elements(objects, 'Dataset')) datasets.push(parseDatasetDef(d))
  const binds: BindItem[] = []
  const bind = child(form, 'Bind')
  if (bind) {
    for (const b of elements(bind, 'BindItem')) {
      const compPath = b.attrs.compid ?? ''
      const compId = compPath.split('.').pop() ?? ''
      binds.push({ compId, compPath, propId: b.attrs.propid ?? 'value', datasetId: b.attrs.datasetid ?? '', columnId: b.attrs.columnid ?? '' })
    }
  }
  const scriptEl = child(form, 'Script')
  const script = scriptEl ? textOf(scriptEl) : ''
  const includes = [...script.matchAll(/include\s+"([^"]+)"/g)].map((m) => m[1])
  const comconDs = datasets.find((d) => d.id === 'DS_COMCON')
  const comcon: CommonCodeRequest[] = (comconDs?.rows ?? [])
    .filter((r) => r.COMPNT_NM && r.OUT_DS)
    .map((r) => ({ component: r.COMPNT_NM, outDs: r.OUT_DS, group: r.CMN_GRP_CD ?? '', inQuery: r.IN_QUERY || undefined, outIdxf: r.OUT_IDXF || undefined }))
  return {
    id: form.attrs.id ?? '',
    title: (form.attrs.titletext ?? '').trim(),
    width,
    height,
    components,
    datasets,
    binds,
    script,
    includes,
    comcon,
    ...headerComment(script)
  }
}

/** 모든 구성 요소를 깊이 우선으로 (Div 안까지), 부모 기준 위치를 폼 기준 절대 위치로 바꿔서 */
export function flattenComponents(list: Component[], dx = 0, dy = 0, out: { comp: Component; abs: Position; parent?: Component }[] = [], parent?: Component): typeof out {
  for (const c of list) {
    const abs: Position = {
      left: c.pos.left !== undefined ? c.pos.left + dx : undefined,
      top: c.pos.top !== undefined ? c.pos.top + dy : undefined,
      right: c.pos.right !== undefined ? c.pos.right + dx : undefined,
      bottom: c.pos.bottom !== undefined ? c.pos.bottom + dy : undefined,
      width: c.pos.width,
      height: c.pos.height
    }
    out.push({ comp: c, abs, parent })
    if (c.children.length) flattenComponents(c.children, abs.left ?? dx, abs.top ?? dy, out, c)
  }
  return out
}

/** 표가 실제로 쓰는 형식 */
export function gridFormat(c: Component): GridFormat | undefined {
  if (!c.grid) return undefined
  return c.grid.formats.find((x) => x.id === c.grid!.formatId) ?? c.grid.formats[0]
}

/** 표가 실제로 쓰는 형식의 열 (본문 첫 줄 기준) */
export function gridColumns(c: Component): GridColumn[] {
  const f = gridFormat(c)
  return f ? flatColumns(f) : []
}
