/**
 * 자동 변환 화면: 학교 서버의 화면 정의(.xfdl)를 받아 새 모습으로 그리고, 원래 화면과 같은 조회 요청을 보낸다.
 * (shared/xfdl — parse → layout → runtime)
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Bug, CircleAlert, LoaderCircle, RefreshCw, Search, Star, StarOff, Table2 } from 'lucide-react'
import type { CodeItem } from '@shared/infosys/types'
import { fmtServerDate } from '@shared/format'
import { errorMessage } from '@shared/util'
import { XpSessionError } from '@shared/xplatform/client'
import type { XpDataset } from '@shared/xplatform/dataset'
import { buildPageSpec, type CallPlan, type DetailSection, type FilterField, type GridSection, type PageSpec, type Section } from '@shared/xfdl/layout'
import { parseXfdl, type FormModel } from '@shared/xfdl/parse'
import { assignmentsAfter, loadCommonCodes, optionsFor, runPlan, type PageContext } from '@shared/xfdl/runtime'
import { REFRESH_EVENT } from '../App'
import { api } from '../api'
import { caller } from '../caller'
import { useApp, type OpenPage } from '../app-context'
import { Banner, Card, DataTable, Empty, SelectField, SkeletonList, type TableColumn } from '../components'

interface Loaded {
  form: FormModel
  spec: PageSpec
}

type Phase = 'loading' | 'ready' | 'error'

export function FormPage({ page, active }: { page: OpenPage; active: boolean }): ReactNode {
  const { state, toast } = useApp()
  const menu = page.menu
  const [phase, setPhase] = useState<Phase>('loading')
  const [error, setError] = useState<string | null>(null)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [datasets, setDatasets] = useState<Record<string, XpDataset>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [debug, setDebug] = useState(false)
  const ctxRef = useRef<PageContext | null>(null)
  const valuesRef = useRef(values)
  valuesRef.current = values

  const globals = state.auth.globals
  const ref = `${menu.pgmPath}::${menu.pgmFile}`

  const makeCtx = useCallback(
    (vals: Record<string, string>, ds: Record<string, XpDataset>): PageContext | null => {
      if (!globals) return null
      return {
        globals,
        page: { menuCode: menu.code, programId: (menu.pgmFile ?? '').replace(/\.xfdl.*$/, ''), useDivCode: menu.useDivCode, unitAfarCode: menu.unitAfarCode, title: menu.name },
        values: { ...vals },
        datasets: { ...ds }
      }
    },
    [globals, menu]
  )

  /** 호출 계획 실행 → 데이터셋·입력값 반영 */
  const execute = useCallback(
    async (l: Loaded, plan: CallPlan, label: string): Promise<boolean> => {
      const ctx = makeCtx(valuesRef.current, ctxRef.current?.datasets ?? {})
      if (!ctx) return false
      setBusy(label)
      try {
        const r = await runPlan(caller, plan, l.form, ctx, (s) => setBusy(s))
        ctxRef.current = ctx
        setDatasets({ ...ctx.datasets })
        // 콜백이 입력칸에 넣던 값 (현재 학기 등)
        const patch: Record<string, string> = {}
        const apply = (p: CallPlan): void => {
          for (const a of assignmentsAfter(l.spec.script, p.tx)) {
            const v = ctx.datasets[a.dataset]?.rows[a.row]?.[a.column]
            if (v !== undefined) patch[a.component] = v
          }
          p.next.forEach(apply)
        }
        apply(plan)
        if (Object.keys(patch).length) setValues((v) => ({ ...v, ...patch }))
        if (r.message && r.msgId !== 'MSGI0001') setMessage(r.message)
        return true
      } catch (e) {
        if (e instanceof XpSessionError) toast('세션이 끊어졌어요. 다시 로그인해 주세요.', 'error')
        setMessage(errorMessage(e))
        return false
      } finally {
        setBusy(null)
      }
    },
    [makeCtx, toast]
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
  const load = useCallback(async () => {
    setPhase('loading')
    setError(null)
    setMessage(null)
    try {
      const r = await api.fetchForm(ref)
      if (!r.ok) throw new Error(r.error)
      const form = parseXfdl(r.xml)
      const spec = buildPageSpec(form)
      const l: Loaded = { form, spec }
      // 입력칸 초기값: 적혀 있는 값, 없으면 콤보의 첫 항목
      const init: Record<string, string> = {}
      for (const f of spec.filters) if (f.initial) init[f.id] = f.initial
      setValues(init)
      valuesRef.current = init
      const ctx = makeCtx(init, {})
      if (!ctx) throw new Error('로그인이 필요해요')
      ctxRef.current = ctx
      setLoaded(l)
      setPhase('ready')
      try {
        await loadCommonCodes(caller, spec, ctx)
        setDatasets({ ...ctx.datasets })
        // 콤보 첫 항목으로 채우기
        const fill: Record<string, string> = {}
        for (const f of spec.filters) {
          if (f.kind === 'select' && !init[f.id]) {
            const opts = optionsFor(f, ctx)
            if (opts[0]) fill[f.id] = opts[0].code
          }
        }
        if (Object.keys(fill).length) {
          setValues((v) => ({ ...v, ...fill }))
          valuesRef.current = { ...valuesRef.current, ...fill }
        }
      } catch (e) {
        setMessage(`공통코드를 받지 못했어요: ${errorMessage(e)}`)
      }
      for (const p of spec.init) await execute(l, p, p.tx.svcId || '불러오는 중')
      if (spec.search && !spec.init.includes(spec.search)) await execute(l, spec.search, '조회')
    } catch (e) {
      setError(errorMessage(e))
      setPhase('error')
    }
  }, [ref, makeCtx, execute])

  useEffect(() => {
    void load()
    // 화면을 열 때 한 번
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref])

  useEffect(() => {
    if (!active) return
    const on = (): void => void runSearch()
    window.addEventListener(REFRESH_EVENT, on)
    return () => window.removeEventListener(REFRESH_EVENT, on)
  }, [active, runSearch])

  const ctxForView = useMemo(() => makeCtx(values, datasets), [makeCtx, values, datasets])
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

  const setValue = (id: string, v: string): void => setValues((cur) => ({ ...cur, [id]: v }))

  return (
    <div className="page form-page">
      <div className="page-head">
        <div className="grow">
          <div className="crumbs">{(menu.fullPath ?? '').replace(/^>\s*/, '') || menu.name}</div>
          <h1>{loaded?.spec.title && loaded.spec.title !== loaded.form.id ? loaded.spec.title : menu.name}</h1>
          <p className="page-sub">
            {loaded?.spec.description ? `${loaded.spec.description} · ` : ''}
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
          <button className="icon-btn bordered" title="화면 정의 다시 받기" onClick={() => void load()}>
            <RefreshCw size={15} />
          </button>
          {loaded?.spec.search && (
            <button className="btn primary" onClick={() => void runSearch()} disabled={!!busy}>
              {busy ? <LoaderCircle size={15} className="spin" /> : <Search size={15} />}
              조회
            </button>
          )}
        </div>
      </div>

      {phase === 'loading' && (
        <Card>
          <SkeletonList n={4} />
        </Card>
      )}
      {phase === 'error' && (
        <Banner tone="error" icon={CircleAlert} action={<button className="btn sm" onClick={() => void load()}>다시 시도</button>}>
          화면을 불러오지 못했어요: {error}
        </Banner>
      )}
      {loaded && ctxForView && (
        <>
          {message && (
            <Banner tone={/실패|오류|없|못/.test(message) ? 'warn' : 'info'}>{message}</Banner>
          )}
          {loaded.spec.filters.length > 0 && (
            <Card className="filters-card">
              <form
                className="filters"
                onSubmit={(e) => {
                  e.preventDefault()
                  void runSearch()
                }}
              >
                {loaded.spec.filters
                  .filter((f) => f.visible)
                  .map((f) => (
                    <Field key={f.id} field={f} value={values[f.id] ?? ''} options={optionsFor(f, ctxForView)} onChange={(v) => setValue(f.id, v)} />
                  ))}
                <button type="submit" hidden />
              </form>
            </Card>
          )}
          {loaded.spec.sections.map((s, i) => (
            <SectionView key={i} section={s} datasets={datasets} values={values} ctx={ctxForView} />
          ))}
          {loaded.spec.sections.length === 0 && loaded.spec.filters.length === 0 && <Card><Empty icon={Table2} title="이 화면에는 보여 줄 표나 입력칸이 없어요" desc="팝업이나 다른 화면에 끼워 쓰는 조각일 수 있어요." /></Card>}
          {loaded.spec.actions.length > 0 && (
            <div className="form-actions">
              {loaded.spec.actions.map((a) => (
                <button key={a.id} className="btn" disabled title="신청·저장·출력 같은 동작은 아직 자동 변환되지 않았어요. 원래 프로그램에서 해 주세요.">
                  {a.label}
                </button>
              ))}
              <span className="form-actions-note">신청·저장·출력 동작은 아직 지원하지 않아요 (조회만)</span>
            </div>
          )}
          {debug && <DebugPanel loaded={loaded} datasets={datasets} />}
        </>
      )}
    </div>
  )
}

function Field({ field: f, value, options, onChange }: { field: FilterField; value: string; options: CodeItem[]; onChange: (v: string) => void }): ReactNode {
  const disabled = f.readonly || !f.enabled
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

function SectionView({ section, datasets, values, ctx }: { section: Section; datasets: Record<string, XpDataset>; values: Record<string, string>; ctx: PageContext }): ReactNode {
  switch (section.kind) {
    case 'grid':
      return <GridView s={section} datasets={datasets} />
    case 'detail':
      return <DetailView s={section} datasets={datasets} values={values} ctx={ctx} />
    case 'text':
      return <p className="form-note">{section.text}</p>
    default:
      return null
  }
}

function GridView({ s, datasets }: { s: GridSection; datasets: Record<string, XpDataset> }): ReactNode {
  const ds = datasets[s.dataset]
  const rows = ds?.rows ?? []
  const columns = useMemo<TableColumn[]>(() => {
    const cols = s.columns.filter((c) => c.bind || c.header)
    return cols.map((c) => {
      const col: TableColumn = { key: c.bind ?? `__${c.col}`, header: c.header || c.bind || '', align: c.align as TableColumn['align'] }
      if (c.displayType === 'checkbox') col.kind = 'check'
      if (c.combo) {
        const cds = datasets[c.combo.dataset]
        if (cds) col.map = new Map(cds.rows.map((r) => [r[c.combo!.codeColumn] ?? '', r[c.combo!.dataColumn] ?? '']))
      }
      return col
    })
  }, [s.columns, datasets])
  return (
    <Card title={s.title ?? (ds ? '' : undefined)} icon={s.title ? Table2 : undefined} count={ds ? rows.length : undefined} className="grid-card">
      {!ds ? <Empty icon={Table2} title="조회하면 여기에 표가 나와요" /> : <DataTable columns={columns} rows={rows} />}
    </Card>
  )
}

function DetailView({ s, datasets, values, ctx }: { s: DetailSection; datasets: Record<string, XpDataset>; values: Record<string, string>; ctx: PageContext }): ReactNode {
  const items = s.fields.filter((f) => f.visible)
  if (!items.length) return null
  return (
    <Card title={s.title} className="detail-card">
      <dl className="detail-grid">
        {items.map((f) => {
          let v = values[f.id] ?? ''
          if (f.bind) v = datasets[f.bind.dataset]?.rows[0]?.[f.bind.column] ?? v
          const opts = optionsFor(f, ctx)
          const shown = opts.find((o) => o.code === v)?.name ?? (f.kind === 'date' ? fmtServerDate(v) : v)
          return (
            <div key={f.id} className="detail-item">
              <dt>{f.label || f.id}</dt>
              <dd className={shown ? '' : 'none'}>{shown || '—'}</dd>
            </div>
          )
        })}
      </dl>
    </Card>
  )
}

function DebugPanel({ loaded, datasets }: { loaded: Loaded; datasets: Record<string, XpDataset> }): ReactNode {
  const spec = loaded.spec
  const plans: string[] = []
  const walk = (p: CallPlan, d: number): void => {
    plans.push(`${'  '.repeat(d)}${p.tx.common ? '[공통] ' : ''}${p.tx.trId ?? p.tx.svcId} (${p.tx.svcId}) ← ${p.inputs.map((i) => `${i.client}:${i.columns.map((c) => `${c.column}=${c.source.kind}`).join(',') || '전체'}`).join(' ')} → ${p.tx.outputs.map((o) => o.client).join(',')}`)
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
  return (
    <Card title="원본 화면 정보" icon={Bug} className="debug-card">
      <div className="mono debug">
        <div>화면: {loaded.form.id} · 데이터셋 {loaded.form.datasets.length}개 · 공통코드 {spec.comcon.map((c) => `${c.component}→${c.outDs}(${c.group})`).join(', ') || '없음'}</div>
        <div>{plans.join('\n')}</div>
        {spec.unresolved.length > 0 && <div>자동으로 못 채운 값: {spec.unresolved.join(' · ')}</div>}
        {spec.embeds.length > 0 && <div>끼워 넣은 화면(아직 미지원): {spec.embeds.map((e) => e.url).join(', ')}</div>}
        <div>받은 데이터셋: {Object.entries(datasets).map(([k, v]) => `${k}(${v.rows.length})`).join(', ') || '없음'}</div>
      </div>
    </Card>
  )
}
