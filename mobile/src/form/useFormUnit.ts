/**
 * 화면 정의 하나(= 조회조건·표·상세 칸과 그 호출 계획)를 불러와 실행하는 훅 — 데스크톱 pages/FormPage.tsx 의 FormUnit 과 같은 순서:
 * 화면 정의 받기 → 명세(buildPageSpec) → 공통코드 → 열 때 호출(init) → 조회(search). 서버 호출은 shared/xfdl/runtime 의 runPlan.
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { MenuNode } from '@shared/infosys/types'
import { errorMessage } from '@shared/util'
import { XpSessionError } from '@shared/xplatform/client'
import { makeDataset, type XpDataset } from '@shared/xplatform/dataset'
import { moduleTarget } from '@shared/xplatform/services'
import type { ScriptInfo } from '@shared/xfdl/analyze'
import { buildPageSpec, type CallPlan, type PageSpec } from '@shared/xfdl/layout'
import { parseXfdl, type FormModel } from '@shared/xfdl/parse'
import { loadCommonCodes, optionsFor, runPlan, type PageContext } from '@shared/xfdl/runtime'
import { allFields } from '@shared/xfdl/view'
import { useApp } from '../app-context'

export interface Loaded {
  form: FormModel
  spec: PageSpec
}

/** 끼워 넣은 화면이 부모 화면의 값·데이터셋을 보게 잇는 고리 */
export interface UnitLink {
  ctxRef: RefObject<PageContext | null>
  info: ScriptInfo
}

/** 스크립트가 바꾼 구성 요소 속성 (id → 속성 → 값) */
export type UnitProps = Record<string, Record<string, string>>

export interface FormUnit {
  phase: 'loading' | 'ready' | 'error'
  error: string | null
  loaded: Loaded | null
  values: Record<string, string>
  datasets: Record<string, XpDataset>
  props: UnitProps
  /** 지금 하는 일 (조회 중…) */
  busy: string | null
  /** 서버 메시지·오류 */
  message: string | null
  ctx: PageContext | null
  setValue: (id: string, v: string) => void
  runSearch: () => Promise<void>
}

export function useFormUnit({
  formRef,
  menu,
  parent,
  tick,
  onLoaded,
  onBusy
}: {
  formRef: string
  menu: MenuNode
  parent?: UnitLink
  /** 바뀔 때마다 조회 */
  tick: number
  onLoaded?: (spec: PageSpec, link: UnitLink) => void
  onBusy?: (delta: 1 | -1) => void
}): FormUnit {
  const { state, ctl, toast } = useApp()
  const [phase, setPhase] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [datasets, setDatasets] = useState<Record<string, XpDataset>>({})
  const [props, setProps] = useState<UnitProps>({})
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
    async (l: Loaded, plan: CallPlan): Promise<boolean> => {
      const ctx = ctxRef.current
      if (!ctx) return false
      setBusy('조회')
      onBusy?.(1)
      try {
        const r = await runPlan(ctl.caller, plan, l.form, ctx, (s) => setBusy(s))
        sync()
        if (r.message && r.msgId !== 'MSGI0001') setMessage(r.message)
        return true
      } catch (e) {
        if (e instanceof XpSessionError) toast('세션이 끊어졌어요. 다시 로그인해 주세요.', 'error')
        setMessage(errorMessage(e))
        return false
      } finally {
        setBusy(null)
        onBusy?.(-1)
      }
    },
    [ctl, onBusy, sync, toast]
  )

  const runSearch = useCallback(async () => {
    if (!loaded?.spec.search) return
    setMessage(null)
    await execute(loaded, loaded.spec.search)
  }, [execute, loaded])

  // 화면 정의 받기 → 명세 → 공통코드 → 열 때 호출 → 조회
  useEffect(() => {
    let alive = true
    const load = async (): Promise<void> => {
      setPhase('loading')
      setError(null)
      setMessage(null)
      try {
        const r = await ctl.fetchForm(formRef)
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
          await loadCommonCodes(ctl.caller, spec, ctx)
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
        for (const p of spec.init) if (alive) await execute(l, p)
        if (alive && spec.search && !spec.init.includes(spec.search)) await execute(l, spec.search)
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

  // 위의 조회 버튼
  useEffect(() => {
    if (tick === lastTick.current) return
    lastTick.current = tick
    void runSearch()
  }, [tick, runSearch])

  const setValue = useCallback((id: string, v: string): void => {
    if (ctxRef.current) ctxRef.current.values[id] = v
    setValues((cur) => ({ ...cur, [id]: v }))
  }, [])

  return { phase, error, loaded, values, datasets, props, busy, message, ctx: ctxRef.current, setValue, runSearch }
}
