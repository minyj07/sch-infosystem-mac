/**
 * XPLATFORM 데이터셋 XML 규격 (플랫폼 독립).
 *
 * 종합정보시스템 서버(NEXCORE + TOBESOFT XPLATFORM 어댑터)는 다음 모양의 XML 을 주고받는다.
 *
 *   <Root xmlns="http://www.tobesoft.com/platform/dataset" ver="4000">
 *     <Parameters><Parameter id="ncTrId">COMFRAME_dSearchUserDivCd</Parameter></Parameters>
 *     <Dataset id="ncFieldMap">
 *       <ColumnInfo><Column id="USER_IP" type="STRING" size="256"/></ColumnInfo>
 *       <Rows><Row><Col id="USER_IP">1.2.3.4</Col></Row></Rows>
 *     </Dataset>
 *   </Root>
 *
 * 값은 전부 문자열로 다룬다 (서버가 bigdecimal 등으로 표기해도 화면에서는 문자열이 안전하다).
 * 2026-10 에 로그인 없이 되는 호출(사용자구분 목록, 공통코드)로 규격이 맞는 것을 확인했다.
 */
import { child, elements, encodeAttr, encodeText, parseXml, textOf, type XmlElement } from './xml'

export type XpRowType = 'insert' | 'update' | 'delete'

export interface XpColumn {
  id: string
  type?: string
  size?: number
}

export type XpRow = Record<string, string>

export interface XpDataset {
  id: string
  columns: XpColumn[]
  rows: XpRow[]
  /** 변경 전송(:U)에 쓰는 행 상태. 없으면 전부 일반 행 */
  rowTypes?: (XpRowType | undefined)[]
  /** update 행의 원래 값 */
  orgRows?: (XpRow | undefined)[]
}

export interface XpRequest {
  params: Record<string, string>
  datasets: XpDataset[]
}

export interface XpResponse {
  params: Record<string, string>
  datasets: Record<string, XpDataset>
  errorCode: number
  errorMsg: string
  /** 서버 메시지 코드 (MSGI0001 = 조회 완료, MSGI0004/0005 = 로그인 실패 …) */
  msgId: string
  msg: string
  msgFlag: string
}

export const XP_NS = 'http://www.tobesoft.com/platform/dataset'

/** 행 목록으로 데이터셋을 만든다. 컬럼 정의가 없으면 행의 키를 모아 만든다 */
export function makeDataset(id: string, rows: XpRow[], columns?: (string | XpColumn)[]): XpDataset {
  let cols: XpColumn[]
  if (columns && columns.length) {
    cols = columns.map((c) => (typeof c === 'string' ? { id: c } : c))
  } else {
    const seen = new Set<string>()
    cols = []
    for (const r of rows) {
      for (const k of Object.keys(r)) {
        if (!seen.has(k)) {
          seen.add(k)
          cols.push({ id: k })
        }
      }
    }
  }
  return { id, columns: cols, rows }
}

/** 한 행짜리 데이터셋 (조회 조건용) */
export function oneRow(id: string, row: XpRow): XpDataset {
  return makeDataset(id, [row])
}

export function firstRow(ds: XpDataset | undefined): XpRow {
  return ds?.rows[0] ?? {}
}

function columnXml(c: XpColumn): string {
  const type = (c.type ?? 'STRING').toUpperCase()
  return `<Column id="${encodeAttr(c.id)}" type="${encodeAttr(type)}" size="${c.size ?? 256}"/>`
}

function colsXml(columns: XpColumn[], row: XpRow): string {
  return columns.map((c) => `<Col id="${encodeAttr(c.id)}">${encodeText(row[c.id] ?? '')}</Col>`).join('')
}

function rowXml(ds: XpDataset, index: number): string {
  const row = ds.rows[index]
  const type = ds.rowTypes?.[index]
  const org = ds.orgRows?.[index]
  const orgXml = type === 'update' && org ? `<OrgRow>${colsXml(ds.columns, org)}</OrgRow>` : ''
  return `<Row${type ? ` type="${type}"` : ''}>${colsXml(ds.columns, row)}${orgXml}</Row>`
}

export function datasetXml(ds: XpDataset): string {
  const cols = ds.columns.map(columnXml).join('')
  const rows = ds.rows.map((_, i) => rowXml(ds, i)).join('')
  return `<Dataset id="${encodeAttr(ds.id)}"><ColumnInfo>${cols}</ColumnInfo><Rows>${rows}</Rows></Dataset>`
}

/** 서버로 보낼 요청 본문 */
export function buildRequestXml(req: XpRequest): string {
  const params = Object.entries(req.params)
    .map(([k, v]) => `<Parameter id="${encodeAttr(k)}">${encodeText(v ?? '')}</Parameter>`)
    .join('')
  const datasets = req.datasets.map(datasetXml).join('')
  return `<?xml version="1.0" encoding="utf-8"?><Root xmlns="${XP_NS}" ver="4000"><Parameters>${params}</Parameters>${datasets}</Root>`
}

function parseDataset(el: XmlElement): XpDataset {
  const id = el.attrs.id ?? ''
  const columns: XpColumn[] = []
  const info = child(el, 'ColumnInfo')
  if (info) {
    for (const c of elements(info)) {
      if (c.name === 'Column' || c.name === 'ConstColumn') {
        columns.push({ id: c.attrs.id ?? '', type: c.attrs.type, size: c.attrs.size ? Number(c.attrs.size) : undefined })
      }
    }
  }
  const rows: XpRow[] = []
  const rowTypes: (XpRowType | undefined)[] = []
  const rowsEl = child(el, 'Rows')
  if (rowsEl) {
    for (const r of elements(rowsEl, 'Row')) {
      const row: XpRow = {}
      for (const c of columns) row[c.id] = ''
      for (const col of elements(r, 'Col')) row[col.attrs.id ?? ''] = textOf(col)
      rows.push(row)
      const t = r.attrs.type
      rowTypes.push(t === 'insert' || t === 'update' || t === 'delete' ? t : undefined)
    }
  }
  return { id, columns, rows, rowTypes: rowTypes.some(Boolean) ? rowTypes : undefined }
}

/** 서버 응답 XML 을 읽는다. XML 이 아니면 예외 */
export function parseResponseXml(xml: string): XpResponse {
  const root = parseXml(xml.trim())
  if (root.name !== 'Root') throw new Error('서버 응답이 XPLATFORM 데이터셋 형식이 아니에요')
  const params: Record<string, string> = {}
  const ps = child(root, 'Parameters')
  if (ps) for (const p of elements(ps, 'Parameter')) params[p.attrs.id ?? ''] = textOf(p)
  const datasets: Record<string, XpDataset> = {}
  for (const d of elements(root, 'Dataset')) {
    const ds = parseDataset(d)
    datasets[ds.id] = ds
  }
  const code = Number(params.ErrorCode ?? '0')
  return {
    params,
    datasets,
    errorCode: Number.isFinite(code) ? code : -1,
    errorMsg: params.ErrMsg ?? params.ErrorMsg ?? '',
    msgId: params.ncMsgId ?? '',
    msg: params.ncMsg ?? '',
    msgFlag: params.ncMsgFlag ?? ''
  }
}
