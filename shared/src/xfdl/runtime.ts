/**
 * 화면 명세(PageSpec)의 호출 계획을 실제 값으로 채워 서버를 부른다 (데스크톱·모바일 공용).
 */
import type { CodeItem, SessionGlobals } from '../infosys/types'
import { fetchCommonCodes, type CommonCodes } from '../infosys/common'
import { makeDataset, type XpDataset, type XpRow } from '../xplatform/dataset'
import type { XpCaller } from '../xplatform/client'
import { GLOBAL_MAP, callbackBranch, type ScriptInfo, type TransactionCall } from './analyze'
import type { CallPlan, PageSpec, ValueSource } from './layout'
import type { FormModel } from './parse'

export interface PageContext {
  globals: SessionGlobals
  /** 메뉴에서 온 화면 단위 값 */
  page: { menuCode: string; programId: string; useDivCode?: string; unitAfarCode?: string; title: string }
  /** 입력칸 현재 값 (구성 요소 id → 값) */
  values: Record<string, string>
  /** 지금까지 받은 데이터셋 (클라이언트 이름 → 데이터셋) */
  datasets: Record<string, XpDataset>
}

export function resolveValue(src: ValueSource, ctx: PageContext): string {
  switch (src.kind) {
    case 'const':
      return src.value
    case 'component':
      return ctx.values[src.id] ?? ''
    case 'global': {
      const key = GLOBAL_MAP[src.name] as keyof SessionGlobals | undefined
      return key ? String(ctx.globals[key] ?? '') : ''
    }
    case 'page':
      switch (src.name) {
        case 'gv_UseDivCd':
        case 'pv_useDivCd':
          return ctx.page.useDivCode ?? ''
        case 'gv_UnitAfarCd':
        case 'pv_unitAfarCd':
          return ctx.page.unitAfarCode ?? ''
        case 'pv_menuId':
          return ctx.page.menuCode
        case 'pv_programId':
          return ctx.page.programId
        case 'pv_menuTitle':
          return ctx.page.title
        default:
          return ''
      }
    case 'dataset': {
      const ds = ctx.datasets[src.dataset]
      return ds?.rows[src.row ?? 0]?.[src.column] ?? ''
    }
    default:
      return ''
  }
}

/** 계획대로 데이터셋을 만든다 */
export function buildInputDataset(plan: CallPlan['inputs'][number], form: FormModel, ctx: PageContext): XpDataset {
  if (plan.sendAll) {
    // setColumn 이 없는 데이터셋: 화면에 있는 그대로(정적 행) 또는 지금 받아 둔 것을 보낸다
    const have = ctx.datasets[plan.client]
    if (have) return { ...have, id: plan.server }
    const def = form.datasets.find((d) => d.id === plan.client)
    return makeDataset(plan.server, def?.rows ?? [{}], def?.columns.length ? def.columns : undefined)
  }
  const row: XpRow = {}
  const def = form.datasets.find((d) => d.id === plan.client)
  for (const col of def?.columns ?? []) row[col] = ''
  for (const c of plan.columns) row[c.column] = resolveValue(c.source, ctx)
  // 바인딩된 입력칸 값도 넣는다 (BindItem)
  for (const b of form.binds) if (b.datasetId === plan.client && ctx.values[b.compId] !== undefined && !(b.columnId in row && row[b.columnId])) row[b.columnId] = ctx.values[b.compId]
  return makeDataset(plan.server, [row])
}

export interface RunResult {
  /** 받은 데이터셋 (클라이언트 이름으로) */
  datasets: Record<string, XpDataset>
  /** 서버 메시지 */
  message?: string
  msgId?: string
}

/** 호출 계획 하나(와 이어지는 호출들)를 실행하고 받은 데이터셋을 ctx.datasets 에도 넣는다 */
export async function runPlan(caller: XpCaller, plan: CallPlan, form: FormModel, ctx: PageContext, onStep?: (label: string) => void): Promise<RunResult> {
  const tx = plan.tx
  onStep?.(tx.svcId)
  const datasets = plan.inputs.map((inp) => buildInputDataset(inp, form, ctx))
  const params: Record<string, string> = {}
  for (const p of plan.params) params[p.key] = resolveValue(p.source, ctx)
  let res
  if (tx.common && tx.compNm) {
    const search = datasets[0]
    const outputs: Record<string, string> = {}
    for (const o of tx.outputs) outputs[o.client] = o.server
    res = await caller.commonCall({ compNm: tx.compNm, target: tx.target || undefined, search: search ? { ...search, id: plan.inputs[0].client } : undefined, outputs })
  } else {
    res = await caller.call({ trId: tx.trId ?? tx.svcId, target: tx.target || undefined, params, datasets })
  }
  const got: Record<string, XpDataset> = {}
  for (const o of tx.outputs) {
    const ds = res.datasets[o.server]
    if (ds) got[o.client] = { ...ds, id: o.client }
  }
  // 출력 이름을 안 적은 응답 데이터셋도 같은 이름으로 둔다
  for (const [id, ds] of Object.entries(res.datasets)) if (!tx.outputs.some((o) => o.server === id)) got[id] = ds
  Object.assign(ctx.datasets, got)
  const result: RunResult = { datasets: got, message: res.msg, msgId: res.msgId }
  for (const n of plan.next) {
    try {
      const r = await runPlan(caller, n, form, ctx, onStep)
      Object.assign(result.datasets, r.datasets)
    } catch (e) {
      // 이어지는 호출 하나가 실패해도 앞의 결과는 보여 준다
      result.message = (e as Error).message
    }
  }
  return result
}

/** 공통코드로 채워야 하는 콤보 목록을 받아 ctx.datasets 에 넣는다 */
export async function loadCommonCodes(caller: XpCaller, spec: PageSpec, ctx: PageContext): Promise<CommonCodes> {
  if (!spec.comcon.length) return {}
  const codes = await fetchCommonCodes(caller, spec.comcon, ctx.globals.language)
  for (const [name, items] of Object.entries(codes)) ctx.datasets[name] = makeDataset(name, items.map((i) => ({ CMN_CD: i.code, CMN_NM: i.name })), ['CMN_CD', 'CMN_NM'])
  return codes
}

/**
 * 호출이 끝난 뒤 콜백이 입력칸에 넣는 값 (예: spYySh.value = DS_YYSMT.getColumn(0, "YY")).
 * 스크립트를 실행하지 않으므로 이런 대입만 흉내 낸다
 */
export function assignmentsAfter(info: ScriptInfo, tx: TransactionCall): { component: string; dataset: string; column: string; row: number }[] {
  if (!tx.callback) return []
  const branch = callbackBranch(info, tx.callback, tx.svcId)
  const out: { component: string; dataset: string; column: string; row: number }[] = []
  const re = /(?:this\.)?([A-Za-z_$][\w$]*)\.(?:value|text)\s*=\s*(?:this\.)?([A-Za-z_$][\w$]*)\.getColumn\(\s*(\d+)\s*,\s*["']([^"']+)["']\s*\)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(branch))) out.push({ component: m[1], dataset: m[2], column: m[4], row: Number(m[3]) })
  return out
}

/** 콤보 항목: 고정 항목 또는 데이터셋에서 */
export function optionsFor(field: { options?: CodeItem[]; optionsFrom?: { dataset: string; codeColumn: string; dataColumn: string } }, ctx: PageContext): CodeItem[] {
  if (field.options?.length) return field.options
  if (field.optionsFrom) {
    const ds = ctx.datasets[field.optionsFrom.dataset]
    if (ds) return ds.rows.map((r) => ({ code: r[field.optionsFrom!.codeColumn] ?? '', name: r[field.optionsFrom!.dataColumn] ?? '' }))
  }
  return []
}
