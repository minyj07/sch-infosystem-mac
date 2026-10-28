/**
 * 자동 변환 화면: 학교 서버의 화면 정의(.xfdl)를 받아 새 모습으로 그리고, 원래 화면과 같은 조회 요청을 보낸다.
 * (shared/xfdl — parse → layout → runtime)
 *
 * 한 메뉴 화면은 '단위'(FormUnit) 여러 개로 이루어질 수 있다: 메뉴의 화면 자체와, 그 안에 Div 로 끼워 넣은 화면들
 * (예: 외박신청관리 → 외박신청조회). 끼워 넣은 화면은 부모 화면의 값(parent.X)과 데이터셋을 볼 수 있다.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react'
import { Bug, CircleAlert, LoaderCircle, RefreshCw, Search, Star, StarOff, Table2 } from 'lucide-react'
import type { CodeItem, MenuNode } from '@shared/infosys/types'
import { fmtServerDate } from '@shared/format'
import { errorMessage } from '@shared/util'
import { XpSessionError } from '@shared/xplatform/client'
import { makeDataset, type XpDataset, type XpRow } from '@shared/xplatform/dataset'
import { moduleTarget } from '@shared/xplatform/services'
import type { ScriptInfo } from '@shared/xfdl/analyze'
import { buildPageSpec, type CallPlan, type DetailSection, type FilterField, type GridSection, type PageSpec } from '@shared/xfdl/layout'
import { parseXfdl, type FormModel, type GridCell, type GridFormat } from '@shared/xfdl/parse'
import { loadCommonCodes, lookupRef, optionsFor, runPlan, type PageContext } from '@shared/xfdl/runtime'
import { REFRESH_EVENT } from '../App'
import { api } from '../api'
import { caller } from '../caller'
import { useApp, type OpenPage } from '../app-context'
import { Banner, Card, Empty, SelectField, SkeletonList } from '../components'

interface Loaded {
  form: FormModel
  spec: PageSpec
}

interface UnitLink {
  ctxRef: MutableRefObject<PageContext | null>
  info: ScriptInfo
}

type Props = Record<string, Record<string, string>>

export function FormPage({ page, active }: { page: OpenPage; active: boolean }): ReactNode {
  const { state, toast } = useApp()
  const menu = page.menu
  const ref = `${menu.pgmPath}::${menu.pgmFile}`
  const [tick, setTick] = useState(0)
  const [reloadTick, setReloadTick] = useState(0)
  const [busy, setBusy] = useState(0)
  const [debug, setDebug] = useState(false)
  const [main, setMain] = useState<{ spec: PageSpec; link: UnitLink } | null>(null)

  useEffect(() => {
    if (!active) return
    const on = (): void => setTick((t) => t + 1)
    window.addEventListener(REFRESH_EVENT, on)
    return () => window.removeEventListener(REFRESH_EVENT, on)
  }, [active])

  const inMyMenu = state.menu.myMenu.some((m) => m.pgmCode === (menu.pgmCode ?? menu.code))
  const toggleMyMenu = async (): Promise<void> => {
    const code = menu.pgmCode ?? menu.code
    try {
      if (inMyMenu) await api.removeMyMenu(code)
      else await api.addMyMenu(code)
      toast(inMyMenu ? '마이메뉴에서 뺐어요.' : '마이메뉴에 넣었어요.')
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }
  const embeds = main?.spec.embeds ?? []
  const hasSearch = !!main?.spec.search || embeds.length > 0

  return (
    <div className="page form-page">
      <div className="page-head">
        <div className="grow">
          <div className="crumbs">{(menu.fullPath ?? '').replace(/^>\s*/, '') || menu.name}</div>
          {/* 화면 파일의 제목은 다른 화면을 복사한 채 남은 것이 많아(예: 졸업진도 화면에 "장학이력상세조회") 메뉴 이름을 쓴다 */}
          <h1>{menu.name}</h1>
          <p className="page-sub">
            <span className="pgm-id">{(menu.pgmFile ?? '').replace(/\.xfdl.*$/, '')}</span>
            <span className="auto-tag" title="학교 서버의 화면 정의를 받아 자동으로 새 모습으로 그린 화면이에요">
              자동 변환
            </span>
          </p>
        </div>
        <div className="head-actions">
          <button className="icon-btn bordered" title={inMyMenu ? '마이메뉴에서 빼기' : '마이메뉴에 넣기'} onClick={() => void toggleMyMenu()}>
            {inMyMenu ? <StarOff size={15} /> : <Star size={15} />}
          </button>
          <button className="icon-btn bordered" title="원본 화면 정보 (디버그)" onClick={() => setDebug((v) => !v)}>
            <Bug size={15} />
          </button>
          <button className="icon-btn bordered" title="화면 정의 다시 받기" onClick={() => setReloadTick((t) => t + 1)}>
            <RefreshCw size={15} />
          </button>
          {hasSearch && (
            <button className="btn primary" onClick={() => setTick((t) => t + 1)} disabled={busy > 0}>
              {busy > 0 ? <LoaderCircle size={15} className="spin" /> : <Search size={15} />}
              조회
            </button>
          )}
        </div>
      </div>
      <FormUnit key={`${ref}#${reloadTick}`} formRef={ref} menu={menu} tick={tick} debug={debug} onBusy={(d) => setBusy((b) => Math.max(0, b + d))} onLoaded={(spec, link) => setMain({ spec, link })} />
      {main &&
        embeds.map((e) => (
          <FormUnit key={`${e.url}#${reloadTick}`} formRef={e.url} menu={menu} tick={tick} debug={debug} parent={main.link} onBusy={(d) => setBusy((b) => Math.max(0, b + d))} />
        ))}
    </div>
  )
}

/** 화면 정의 하나 = 조회조건·표·상세 칸과 그 호출 계획 */
function FormUnit({
  formRef,
  menu,
  tick,
  debug,
  parent,
  onBusy,
  onLoaded
}: {
  formRef: string
  menu: MenuNode
  /** 바뀔 때마다 조회 */
  tick: number
  debug: boolean
  parent?: UnitLink
  onBusy: (delta: 1 | -1) => void
  onLoaded?: (spec: PageSpec, link: UnitLink) => void
}): ReactNode {
  const { state, toast } = useApp()
  const [phase, setPhase] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [datasets, setDatasets] = useState<Record<string, XpDataset>>({})
  const [props, setProps] = useState<Props>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const ctxRef = useRef<PageContext | null>(null)
  const lastTick = useRef(tick)
  const globals = state.auth.globals

  /** 화면 값·데이터셋을 ctx 에서 화면 상태로 */
  const sync = useCallback(() => {
    const ctx = ctxRef.current
    if (!ctx) return
    setValues({ ...ctx.values })
    setDatasets({ ...ctx.datasets })
    setProps({ ...(ctx.props ?? {}) })
  }, [])

  /** 호출 계획 실행 → 데이터셋·입력값 반영 */
  const execute = useCallback(
    async (l: Loaded, plan: CallPlan, label: string): Promise<boolean> => {
      const ctx = ctxRef.current
      if (!ctx) return false
      setBusy(label)
      onBusy(1)
      try {
        const r = await runPlan(caller, plan, l.form, ctx, (s) => setBusy(s))
        sync()
        if (r.message && r.msgId !== 'MSGI0001') setMessage(r.message)
        return true
      } catch (e) {
        if (e instanceof XpSessionError) toast('세션이 끊어졌어요. 다시 로그인해 주세요.', 'error')
        setMessage(errorMessage(e))
        return false
      } finally {
        setBusy(null)
        onBusy(-1)
      }
    },
    [onBusy, sync, toast]
  )

  const runSearch = useCallback(
    async (l: Loaded | null = loaded) => {
      if (!l?.spec.search) return
      setMessage(null)
      await execute(l, l.spec.search, '조회')
    },
    [execute, loaded]
  )

  // 화면 정의 받기 → 명세 → 공통코드 → 열 때 호출 → 조회
  useEffect(() => {
    let alive = true
    const load = async (): Promise<void> => {
      setPhase('loading')
      setError(null)
      setMessage(null)
      try {
        const r = await api.fetchForm(formRef)
        if (!r.ok) throw new Error(r.error)
        const form = parseXfdl(r.xml)
        const spec = buildPageSpec(form, { parent: parent?.info })
        const l: Loaded = { form, spec }
        if (!globals) throw new Error('로그인이 필요해요')
        const ctx: PageContext = {
          globals,
          page: {
            menuCode: menu.code,
            programId: (menu.pgmFile ?? '').replace(/\.xfdl.*$/, ''),
            useDivCode: menu.useDivCode,
            unitAfarCode: menu.unitAfarCode,
            title: menu.name,
            defaultTarget: moduleTarget(formRef.split('::')[0]) ?? moduleTarget(menu.pgmPath)
          },
          values: {},
          datasets: {},
          props: {},
          parent: parent?.ctxRef.current ?? undefined
        }
        // 화면 파일에 행이 적힌 데이터셋(라디오·콤보 항목 등)은 그대로 쓴다
        for (const d of form.datasets) if (d.rows.length) ctx.datasets[d.id] = makeDataset(d.id, d.rows, d.columns.length ? d.columns : undefined)
        for (const f of allFields(spec)) if (f.initial) ctx.values[f.id] = f.initial
        ctxRef.current = ctx
        // 부모 화면이 divX.compId.value 로 이 화면의 입력칸을 읽을 수 있게
        const pctx = parent?.ctxRef.current
        if (pctx) (pctx.children ??= []).push(ctx)
        if (!alive) return
        setLoaded(l)
        sync()
        setPhase('ready')
        onLoaded?.(spec, { ctxRef, info: spec.script })
        try {
          await loadCommonCodes(caller, spec, ctx)
          for (const f of spec.filters) {
            if (f.kind === 'select' && !ctx.values[f.id]) {
              const opts = optionsFor(f, ctx)
              if (opts[0]) ctx.values[f.id] = opts[0].code
            }
          }
          sync()
        } catch (e) {
          setMessage(`공통코드를 받지 못했어요: ${errorMessage(e)}`)
        }
        for (const p of spec.init) if (alive) await execute(l, p, p.tx.svcId || '불러오는 중')
        if (alive && spec.search && !spec.init.includes(spec.search)) await execute(l, spec.search, '조회')
      } catch (e) {
        if (!alive) return
        setError(errorMessage(e))
        setPhase('error')
      }
    }
    void load()
    return () => {
      alive = false
    }
    // 화면을 열 때 한 번 (formRef 가 바뀌면 새로)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formRef])

  // 위의 조회 버튼·F5
  useEffect(() => {
    if (tick === lastTick.current) return
    lastTick.current = tick
    void runSearch()
  }, [tick, runSearch])

  const setValue = (id: string, v: string): void => {
    if (ctxRef.current) ctxRef.current.values[id] = v
    setValues((cur) => ({ ...cur, [id]: v }))
  }
  const ctx = ctxRef.current

  if (phase === 'loading') {
    return (
      <Card>
        <SkeletonList n={4} />
      </Card>
    )
  }
  if (phase === 'error' || !loaded || !ctx) {
    return (
      <Banner tone="error" icon={CircleAlert}>
        화면을 불러오지 못했어요: {error}
        {parent && <span className="text-muted"> ({formRef})</span>}
      </Banner>
    )
  }
  const spec = loaded.spec
  return (
    <>
      {parent && spec.title && spec.title !== spec.id && <h2 className="unit-title">{spec.title}</h2>}
      {message && <Banner tone={/실패|오류|없|못/.test(message) ? 'warn' : 'info'}>{message}</Banner>}
      {spec.filters.length > 0 && (
        <Card className="filters-card">
          <form
            className="filters"
            onSubmit={(e) => {
              e.preventDefault()
              void runSearch()
            }}
          >
            {spec.filters
              .filter((f) => f.visible)
              .map((f) => (
                <Field key={f.id} field={f} value={values[f.id] ?? ''} options={optionsFor(f, ctx)} onChange={(v) => setValue(f.id, v)} />
              ))}
            <button type="submit" hidden />
          </form>
        </Card>
      )}
      <Sections spec={spec} datasets={datasets} values={values} props={props} ctx={ctx} />
      {spec.sections.length === 0 && spec.filters.length === 0 && spec.embeds.length === 0 && (
        <Card>
          <Empty icon={Table2} title="이 화면에는 보여 줄 표나 입력칸이 없어요" desc="팝업이나 다른 화면에 끼워 쓰는 조각일 수 있어요." />
        </Card>
      )}
      {spec.actions.length > 0 && (
        <div className="form-actions">
          {spec.actions.map((a) => (
            <button key={a.id} className="btn" disabled title="신청·저장·출력 같은 동작은 아직 자동 변환되지 않았어요. 원래 프로그램에서 해 주세요.">
              {a.label}
            </button>
          ))}
          <span className="form-actions-note">신청·저장·출력 동작은 아직 지원하지 않아요 (조회만)</span>
        </div>
      )}
      {busy && <div className="loading-row">{busy} 중…</div>}
      {debug && <DebugPanel loaded={loaded} datasets={datasets} props={props} />}
    </>
  )
}

function allFields(spec: PageSpec): FilterField[] {
  return [...spec.filters, ...spec.sections.flatMap((s) => (s.kind === 'detail' ? s.fields : []))]
}

function Field({ field: f, value, options, onChange }: { field: FilterField; value: string; options: CodeItem[]; onChange: (v: string) => void }): ReactNode {
  const disabled = f.readonly || !f.enabled
  // 항목이 없는 라디오는 고를 수 없으니 숨긴다 (항목을 스크립트가 만드는 화면)
  if (f.kind === 'radio' && !options.length) return null
  let input: ReactNode
  switch (f.kind) {
    case 'select':
    case 'radio':
      input = options.length ? <SelectField value={value} options={options} onChange={onChange} disabled={disabled} /> : <input className="text-input" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
      break
    case 'check':
      input = (
        <label className="check">
          <input type="checkbox" checked={value === '1' || value === 'Y' || value === 'true'} onChange={(e) => onChange(e.target.checked ? '1' : '0')} disabled={disabled} />
          {f.label || f.id}
        </label>
      )
      break
    case 'date':
      input = <input className="text-input" type="date" value={toInputDate(value)} onChange={(e) => onChange(e.target.value.replace(/-/g, ''))} disabled={disabled} />
      break
    case 'number':
      input = <input className="text-input" inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
      break
    case 'textarea':
      input = <textarea className="text-input area" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
      break
    default:
      input = <input className="text-input" type={f.inputType ?? 'text'} value={value} maxLength={f.maxLength} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
  }
  return (
    <div className={`field ${f.kind}`}>
      {f.kind !== 'check' && <label className="field-label">{f.label || f.id}</label>}
      {input}
    </div>
  )
}

function toInputDate(v: string): string {
  const d = v.replace(/\D/g, '')
  return d.length >= 8 ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}` : ''
}

/** 섹션들: 잇달아 나오는 안내 글은 한 상자로 묶는다 */
function Sections({ spec, datasets, values, props, ctx }: { spec: PageSpec; datasets: Record<string, XpDataset>; values: Record<string, string>; props: Props; ctx: PageContext }): ReactNode {
  const out: ReactNode[] = []
  let notes: string[] = []
  const flush = (): void => {
    if (!notes.length) return
    out.push(
      <div key={`notes-${out.length}`} className="form-notes">
        {notes.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </div>
    )
    notes = []
  }
  spec.sections.forEach((s, i) => {
    if (s.kind === 'text') {
      notes.push(s.text)
      return
    }
    flush()
    out.push(s.kind === 'grid' ? <GridView key={i} s={s} datasets={datasets} props={props} /> : <DetailView key={i} s={s} values={values} datasets={datasets} ctx={ctx} />)
  })
  flush()
  return <>{out}</>
}

function GridView({ s, datasets, props }: { s: GridSection; datasets: Record<string, XpDataset>; props: Props }): ReactNode {
  const ds = datasets[s.dataset]
  const rows = ds?.rows ?? []
  // 콜백이 formatid 를 바꾸는 화면 (예: 학생 구분에 따라 다른 열)
  const fmtId = props[s.id]?.formatid || s.formatId
  const format = s.formats.find((f) => f.id === fmtId) ?? s.formats.find((f) => f.id === s.formatId) ?? s.formats[0]
  return (
    <Card title={s.title} icon={s.title ? Table2 : undefined} count={s.title && ds ? rows.length : undefined} className="grid-card">
      {!ds ? <Empty icon={Table2} title="조회하면 여기에 표가 나와요" /> : !format ? <Empty title="표 모양을 읽지 못했어요" /> : <GridTable format={format} rows={rows} datasets={datasets} />}
    </Card>
  )
}

interface CellSpec {
  cell: GridCell
  rowspan: number
  span: number
  align: string
  kind: 'text' | 'number' | 'date' | 'check' | 'rownum' | 'label'
  map?: Map<string, string>
}

interface TableModel {
  head: CellSpec[][]
  body: CellSpec[][]
  /** 한 건이 여러 줄 */
  multi: boolean
}

const MAX_ROWS = 300

/** 표 형식 → 그릴 셀 (숨긴 열은 빼고 colspan 을 줄인다, 숫자 열은 오른쪽 정렬) */
function tableModel(f: GridFormat, rows: XpRow[], datasets: Record<string, XpDataset>): TableModel {
  // 너비 0 인 열과, 본문 칸이 하나도 없는 열(머리글만 남은 것)은 뺀다
  const covered = f.colSizes.map(() => f.body.length === 0)
  for (const c of f.body) for (let i = c.col; i < c.col + c.colspan && i < covered.length; i++) covered[i] = true
  const visible = f.colSizes.map((s, i) => s > 0 && covered[i])
  const spanOf = (col: number, colspan: number): number => visible.slice(col, col + colspan).filter(Boolean).length
  const kindOf = (c: GridCell): CellSpec['kind'] => {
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
  return { head, body, multi: f.bodyRows > 1 }
}

function cellText(s: CellSpec, row: XpRow, index: number): string {
  if (s.kind === 'rownum') return String(index + 1)
  if (s.kind === 'label') return s.cell.text ?? ''
  const raw = s.cell.bind ? (row[s.cell.bind] ?? '') : ''
  if (s.map) return s.map.get(raw) ?? raw
  if (s.kind === 'date') return fmtServerDate(raw)
  if (s.kind === 'check') return raw === 'Y' || raw === '1' || raw === 'true' ? '✓' : ''
  return raw
}

/** 원래 표 모양 그대로: 머리글 여러 줄(rowspan·colspan), 한 건이 여러 줄인 표 */
function GridTable({ format: f, rows, datasets }: { format: GridFormat; rows: XpRow[]; datasets: Record<string, XpDataset> }): ReactNode {
  const [limit, setLimit] = useState(MAX_ROWS)
  const model = useMemo(() => tableModel(f, rows, datasets), [f, rows, datasets])
  if (rows.length === 0) return <Empty title="조회된 내용이 없어요" />
  return (
    <div className="table-wrap">
      <table className={`data-table${model.multi ? ' multi' : ''}`}>
        {model.head.length > 0 && (
          <thead>
            {model.head.map((cells, r) => (
              <tr key={r}>
                {cells.map((c) => (
                  <th key={c.cell.col} rowSpan={c.rowspan} colSpan={c.span} className={c.align}>
                    {c.cell.text}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
        )}
        <tbody>
          {rows.slice(0, limit).map((row, i) =>
            model.body.map((cells, br) => (
              <tr key={`${i}-${br}`} className={model.multi && br === 0 ? 'rec-first' : ''}>
                {cells.map((c) => {
                  const text = cellText(c, row, i)
                  return c.kind === 'label' && model.multi ? (
                    <th key={c.cell.col} scope="row" className="row-head" rowSpan={c.rowspan} colSpan={c.span}>
                      {text}
                    </th>
                  ) : (
                    <td key={c.cell.col} rowSpan={c.rowspan} colSpan={c.span} className={`${c.align}${c.kind === 'label' ? ' muted' : ''}`} title={text}>
                      {text}
                    </td>
                  )
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {rows.length > limit && (
        <button className="btn sm table-more" onClick={() => setLimit((l) => l + MAX_ROWS)}>
          {rows.length - limit}개 더 보기
        </button>
      )}
    </div>
  )
}

interface Shown {
  label: string
  text: string
  pos: number
  max: number
}

/** 칸에 보여 줄 레이블·값 (바인딩 → 데이터셋, 콤보 → 이름, 진행 막대 → 현재/최대) */
function fieldDisplay(f: FilterField, values: Record<string, string>, ctx: PageContext): Shown {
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
  const text = named ?? (f.kind === 'date' ? fmtServerDate(v) : f.kind === 'check' ? (v === 'Y' || v === '1' || v === 'true' ? '예' : v ? '아니오' : '') : v)
  return { label, text, pos: 0, max: 0 }
}

function Progress({ value, max }: { value: number; max: number }): ReactNode {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0
  return (
    <div className="progress-wrap">
      <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
        <div className="progress-bar" style={{ width: `${pct}%` }} />
      </div>
      <span className="progress-text">
        {value} / {max} · {pct}%
      </span>
    </div>
  )
}

function DetailView({ s, values, ctx }: { s: DetailSection; values: Record<string, string>; datasets: Record<string, XpDataset>; ctx: PageContext }): ReactNode {
  if (s.matrix) {
    return (
      <Card title={s.title} className="detail-card">
        <div className="table-wrap">
          <table className="data-table matrix">
            <thead>
              <tr>
                <th />
                {s.matrix.cols.map((c, i) => (
                  <th key={i} className="center">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.matrix.rows.map((r, i) => (
                <tr key={i}>
                  <th scope="row" className="row-head">
                    {r.label}
                  </th>
                  {r.cells.map((cell, j) => (
                    <td key={j} className="center">
                      {cell ? fieldDisplay(cell, values, ctx).text : ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    )
  }
  // 레이블도 값도 없는 칸(복사하다 남은 것)은 숨긴다
  const items = s.fields
    .filter((f) => f.visible)
    .map((f) => ({ f, d: fieldDisplay(f, values, ctx) }))
    .filter(({ f, d }) => f.kind === 'progress' || d.label || d.text)
  if (!items.length) return null
  return (
    <Card title={s.title} className="detail-card">
      <dl className="detail-grid">
        {items.map(({ f, d }) => (
          <div key={f.id} className={`detail-item${f.kind === 'progress' ? ' progress-item' : ''}`}>
            <dt>{d.label || <span className="muted-id">{f.id}</span>}</dt>
            <dd className={d.text ? '' : 'none'}>{f.kind === 'progress' ? <Progress value={d.pos} max={d.max} /> : d.text || '—'}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function DebugPanel({ loaded, datasets, props }: { loaded: Loaded; datasets: Record<string, XpDataset>; props: Props }): ReactNode {
  const spec = loaded.spec
  const plans: string[] = []
  const walk = (p: CallPlan, d: number): void => {
    plans.push(`${'  '.repeat(d)}${p.tx.common ? '[공통] ' : ''}${p.tx.trId ?? p.tx.svcId} (${p.tx.svcId}, ${p.tx.target || '기본 서버'}) ← ${p.inputs.map((i) => `${i.client}:${i.columns.map((c) => `${c.column}=${c.source.kind}`).join(',') || '전체'}`).join(' ')} → ${p.tx.outputs.map((o) => o.client).join(',')}`)
    if (p.after.length) plans.push(`${'  '.repeat(d + 1)}뒤에: ${p.after.map((a) => `${a.component}.${a.prop}=${a.source.kind}`).join(' ')}`)
    p.next.forEach((n) => walk(n, d + 1))
  }
  if (spec.search) {
    plans.push('조회:')
    walk(spec.search, 1)
  }
  if (spec.init.length) {
    plans.push('열 때:')
    spec.init.forEach((p) => walk(p, 1))
  }
  const propLines = Object.entries(props).flatMap(([id, ps]) => Object.entries(ps).map(([k, v]) => `${id}.${k}=${v}`))
  return (
    <Card title="원본 화면 정보" icon={Bug} className="debug-card">
      <div className="mono debug">
        <div>
          화면: {loaded.form.id} · 제목 "{loaded.form.title}"{loaded.form.description ? ` · 설명 "${loaded.form.description}"` : ''} · 데이터셋 {loaded.form.datasets.length}개 · 공통코드 {spec.comcon.map((c) => `${c.component}→${c.outDs}(${c.group})`).join(', ') || '없음'}
        </div>
        <div>{plans.join('\n')}</div>
        {spec.unresolved.length > 0 && <div>자동으로 못 채운 값: {spec.unresolved.join(' · ')}</div>}
        {spec.embeds.length > 0 && <div>끼워 넣은 화면: {spec.embeds.map((e) => e.url).join(', ')}</div>}
        {propLines.length > 0 && <div>바뀐 속성: {propLines.join(' · ')}</div>}
        <div>받은 데이터셋: {Object.entries(datasets).map(([k, v]) => `${k}(${v.rows.length})`).join(', ') || '없음'}</div>
      </div>
    </Card>
  )
}
