/** 화면(렌더러)에서 IPC 로 받은 값을 메인 프로세스가 믿기 전에 모양을 확인한다 (LMS Dash 의 parse* 함수들과 같은 역할) */
import type { CallOptions, CommonCallOptions } from '@shared/xplatform/client'
import type { XpColumn, XpDataset, XpRow, XpRowType } from '@shared/xplatform/dataset'
import type { LoginCredentials } from './ipc'

const MAX_TEXT = 100_000
const ID_RE = /^[A-Za-z0-9_.:\-]{1,128}$/

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function text(v: unknown, max = MAX_TEXT): string {
  return typeof v === 'string' ? v.slice(0, max) : typeof v === 'number' && Number.isFinite(v) ? String(v) : ''
}

function id(v: unknown): string | null {
  return typeof v === 'string' && ID_RE.test(v) ? v : null
}

function row(v: unknown, columns: XpColumn[]): XpRow {
  const out: XpRow = {}
  if (!isObj(v)) return out
  for (const c of columns) out[c.id] = text(v[c.id])
  return out
}

export function parseDataset(v: unknown): XpDataset | null {
  if (!isObj(v)) return null
  const dsId = id(v.id)
  if (!dsId) return null
  const columns: XpColumn[] = []
  if (Array.isArray(v.columns)) {
    for (const c of v.columns.slice(0, 500)) {
      const cid = isObj(c) ? id(c.id) : typeof c === 'string' ? id(c) : null
      if (!cid) continue
      const col: XpColumn = { id: cid }
      if (isObj(c)) {
        if (typeof c.type === 'string' && /^[A-Za-z]{1,20}$/.test(c.type)) col.type = c.type
        if (typeof c.size === 'number' && Number.isInteger(c.size) && c.size > 0 && c.size <= 100_000) col.size = c.size
      }
      columns.push(col)
    }
  }
  const rows = Array.isArray(v.rows) ? v.rows.slice(0, 20_000).map((r) => row(r, columns)) : []
  const ds: XpDataset = { id: dsId, columns, rows }
  const rowTypes: unknown = v.rowTypes
  if (Array.isArray(rowTypes)) {
    ds.rowTypes = rows.map((_, i) => {
      const t: unknown = rowTypes[i]
      return t === 'insert' || t === 'update' || t === 'delete' ? (t as XpRowType) : undefined
    })
  }
  const orgRows: unknown = v.orgRows
  if (Array.isArray(orgRows)) ds.orgRows = rows.map((_, i) => (isObj(orgRows[i]) ? row(orgRows[i], columns) : undefined))
  return ds
}

function params(v: unknown): Record<string, string> {
  const out: Record<string, string> = {}
  if (!isObj(v)) return out
  for (const [k, val] of Object.entries(v)) if (ID_RE.test(k)) out[k] = text(val, 10_000)
  return out
}

function target(v: unknown): string | undefined {
  return typeof v === 'string' && /^[A-Za-z0-9]+::[A-Za-z0-9_./-]+$/.test(v) ? v : undefined
}

export function parseCallOptions(v: unknown): CallOptions | null {
  if (!isObj(v)) return null
  const trId = id(v.trId)
  if (!trId) return null
  const datasets = Array.isArray(v.datasets) ? v.datasets.map(parseDataset).filter((d): d is XpDataset => !!d) : []
  return { trId, target: target(v.target), params: params(v.params), datasets, timeoutMs: timeout(v.timeoutMs) }
}

function timeout(v: unknown): number | undefined {
  return typeof v === 'number' && Number.isFinite(v) && v >= 1000 && v <= 300_000 ? v : undefined
}

export function parseCommonCallOptions(v: unknown): CommonCallOptions | null {
  if (!isObj(v)) return null
  const compNm = id(v.compNm)
  if (!compNm) return null
  const search = parseDataset(v.search) ?? undefined
  const inputs: CommonCallOptions['inputs'] = {}
  if (isObj(v.inputs)) {
    for (const [k, spec] of Object.entries(v.inputs)) {
      if (!ID_RE.test(k) || !isObj(spec)) continue
      const service = typeof spec.service === 'string' && /^[A-Za-z0-9_.:]{1,128}$/.test(spec.service) ? spec.service : null
      const dataset = parseDataset(spec.dataset)
      if (!service || !dataset) continue
      const mode = spec.mode === 'A' || spec.mode === 'U' ? spec.mode : ''
      inputs[k] = { service, mode, dataset }
    }
  }
  const outputs: Record<string, string> = {}
  if (isObj(v.outputs)) {
    for (const [k, s] of Object.entries(v.outputs)) if (ID_RE.test(k) && typeof s === 'string' && /^[A-Za-z0-9_.:]{1,128}$/.test(s)) outputs[k] = s
  }
  return { compNm, target: target(v.target), search, inputs, outputs, timeoutMs: timeout(v.timeoutMs) }
}

export function parseCredentials(c: unknown): LoginCredentials | null {
  if (!isObj(c)) return null
  const { id: loginId, password, divCode, remember } = c
  if (typeof loginId !== 'string' || typeof password !== 'string' || !loginId.trim() || !password) return null
  if (typeof divCode !== 'string' || !/^[A-Z0-9]{1,16}$/.test(divCode)) return null
  return { id: loginId.trim().slice(0, 64), password: password.slice(0, 256), divCode, remember: remember === true }
}

/** "upj_ule_tkls::UleTmTblSearch.xfdl" 모양만 */
export function parseFormRef(v: unknown): string | null {
  return typeof v === 'string' && /^[A-Za-z0-9_]+::[A-Za-z0-9_./-]+\.xfdl(\?.*)?$/.test(v) && v.length < 300 ? v : null
}

export function parseMenuCode(v: unknown): string | null {
  return typeof v === 'string' && /^[A-Za-z0-9_.-]{1,64}$/.test(v) ? v : null
}

export function parseMonth(v: unknown): string | null {
  return typeof v === 'string' && /^\d{6}$/.test(v) ? v : null
}
