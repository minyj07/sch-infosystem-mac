/**
 * 자동 변환 화면 (모바일): 학교 서버의 화면 정의(.xfdl)를 받아 휴대폰에 맞게 그리고, 원래 화면과 같은 조회 요청을 보낸다.
 * (shared/xfdl — parse → layout → runtime → view). 데스크톱 pages/FormPage.tsx 와 같은 구성:
 * 조회조건 카드 → 표(카드 보기 / 표 보기) · 상세 칸 · 안내 글 → 동작 버튼(아직 조회만) → 디버그.
 * 한 메뉴 화면은 '단위' 여러 개일 수 있다: 메뉴의 화면 자체와 그 안에 Div 로 끼워 넣은 화면들
 */
import { useMemo, useState, type ReactNode } from 'react'
import { Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import type { CodeItem, MenuNode } from '@shared/infosys/types'
import { errorMessage } from '@shared/util'
import type { XpDataset, XpRow } from '@shared/xplatform/dataset'
import type { CallPlan, DetailSection, FilterField, GridSection, PageSpec } from '@shared/xfdl/layout'
import { headerLabels, type GridFormat } from '@shared/xfdl/parse'
import { optionsFor, type PageContext } from '@shared/xfdl/runtime'
import { cellText, fieldDisplay, isTruthy, progressPct, recordLines, tableModel, type CardLine, type CellSpec, type TableModel } from '@shared/xfdl/view'
import { useApp } from '../app-context'
import { useFormUnit, type Loaded, type UnitLink, type UnitProps } from '../form/useFormUnit'
import { usePalette } from '../theme'
import { Banner, Button, Card, Empty, IconButton, LIST_PAGE, Loading, MoreRow, Segmented } from '../ui/components'
import { CheckField, DateField, RadioField, SelectField, TextField } from '../ui/fields'
import { StackHeader } from '../ui/StackScreen'

export function FormScreen({ menu }: { menu: MenuNode }): ReactNode {
  const p = usePalette()
  const { state, ctl, toast } = useApp()
  const ref = `${menu.pgmPath}::${menu.pgmFile}`
  const [tick, setTick] = useState(0)
  const [reloadTick, setReloadTick] = useState(0)
  const [busy, setBusy] = useState(0)
  const [debug, setDebug] = useState(false)
  const [main, setMain] = useState<{ spec: PageSpec; link: UnitLink } | null>(null)

  const code = menu.pgmCode ?? menu.code
  const inMyMenu = state.menu.myMenu.some((m) => m.pgmCode === code)
  const toggleMyMenu = async (): Promise<void> => {
    try {
      if (inMyMenu) await ctl.removeMyMenu(code)
      else await ctl.addMyMenu(code)
      toast(inMyMenu ? '마이메뉴에서 뺐어요.' : '마이메뉴에 넣었어요.')
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }
  const embeds = main?.spec.embeds ?? []
  const hasSearch = !!main?.spec.search || embeds.length > 0
  const pgmId = (menu.pgmFile ?? '').replace(/\.xfdl.*$/, '')
  const onBusy = (d: 1 | -1): void => setBusy((b) => Math.max(0, b + d))

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      {/* 화면 파일의 제목은 다른 화면을 복사한 채 남은 것이 많아 메뉴 이름을 쓴다 */}
      <StackHeader
        title={menu.name}
        sub={`${pgmId} · 자동 변환`}
        right={
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <IconButton name={inMyMenu ? 'star' : 'star-outline'} label={inMyMenu ? '마이메뉴에서 빼기' : '마이메뉴에 넣기'} active={inMyMenu} onPress={() => void toggleMyMenu()} />
            <IconButton name="bug-outline" label="원본 화면 정보 (디버그)" active={debug} onPress={() => setDebug((v) => !v)} />
            <IconButton name="refresh" label="화면 정의 다시 받기" onPress={() => setReloadTick((t) => t + 1)} />
          </View>
        }
      />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: hasSearch ? 96 : 40 }} keyboardShouldPersistTaps="handled">
        <FormUnitView key={`${ref}#${reloadTick}`} formRef={ref} menu={menu} tick={tick} debug={debug} onBusy={onBusy} onLoaded={(spec, link) => setMain({ spec, link })} onSearch={() => setTick((t) => t + 1)} />
        {main ? embeds.map((e) => <FormUnitView key={`${e.url}#${reloadTick}`} formRef={e.url} menu={menu} tick={tick} debug={debug} parent={main.link} onBusy={onBusy} onSearch={() => setTick((t) => t + 1)} />) : null}
      </ScrollView>
      {hasSearch ? (
        <View style={[st.bottomBar, { backgroundColor: p.card, borderColor: p.border }]}>
          <Button label={busy > 0 ? '조회 중…' : '조회'} icon="search" onPress={() => setTick((t) => t + 1)} busy={busy > 0} />
        </View>
      ) : null}
    </View>
  )
}

/** 화면 정의 하나 = 조회조건·표·상세 칸과 그 호출 계획 */
function FormUnitView({
  formRef,
  menu,
  tick,
  debug,
  parent,
  onBusy,
  onLoaded,
  onSearch
}: {
  formRef: string
  menu: MenuNode
  tick: number
  debug: boolean
  parent?: UnitLink
  onBusy: (delta: 1 | -1) => void
  onLoaded?: (spec: PageSpec, link: UnitLink) => void
  onSearch: () => void
}): ReactNode {
  const p = usePalette()
  const u = useFormUnit({ formRef, menu, parent, tick, onLoaded, onBusy })
  if (u.phase === 'loading') {
    return (
      <Card>
        <Loading label="화면 정의를 받는 중" />
      </Card>
    )
  }
  if (u.phase === 'error' || !u.loaded || !u.ctx) {
    return (
      <Banner tone="error">
        화면을 불러오지 못했어요: {u.error}
        {parent ? ` (${formRef})` : ''}
      </Banner>
    )
  }
  const { spec } = u.loaded
  const ctx = u.ctx
  const filters = spec.filters.filter((f) => f.visible)
  return (
    <>
      {parent && spec.title && spec.title !== spec.id ? <Text style={[st.unitTitle, { color: p.text }]}>{spec.title}</Text> : null}
      {u.message ? <Banner tone={/실패|오류|없|못/.test(u.message) ? 'warn' : 'info'}>{u.message}</Banner> : null}
      {filters.length > 0 ? (
        <Card title="조회 조건" icon="options-outline" action={spec.search ? { label: '조회', onPress: onSearch } : undefined}>
          <View style={{ gap: 12 }}>
            {filters.map((f) => (
              <Field key={f.id} field={f} value={u.values[f.id] ?? ''} options={optionsFor(f, ctx)} onChange={(v) => u.setValue(f.id, v)} />
            ))}
          </View>
        </Card>
      ) : null}
      <Sections spec={spec} datasets={u.datasets} values={u.values} props={u.props} ctx={ctx} />
      {spec.sections.length === 0 && filters.length === 0 && spec.embeds.length === 0 ? (
        <Card>
          <Empty icon="grid-outline" title="이 화면에는 보여 줄 표나 입력칸이 없어요" desc="팝업이나 다른 화면에 끼워 쓰는 조각일 수 있어요." />
        </Card>
      ) : null}
      {spec.actions.length > 0 ? (
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {spec.actions.map((a) => (
              <View key={a.id} style={[st.action, { backgroundColor: p.cardAlt, borderColor: p.border }]}>
                <Text style={{ color: p.muted, fontSize: 13.5 }}>{a.label}</Text>
              </View>
            ))}
          </View>
          <Text style={{ color: p.muted, fontSize: 12.5, lineHeight: 17 }}>신청·저장·출력 동작은 아직 지원하지 않아요 (조회만). 원래 프로그램에서 해 주세요.</Text>
        </View>
      ) : null}
      {u.busy ? <Text style={{ color: p.muted, fontSize: 13 }}>{u.busy} 중…</Text> : null}
      {debug ? <DebugPanel loaded={u.loaded} datasets={u.datasets} props={u.props} /> : null}
    </>
  )
}

function Field({ field: f, value, options, onChange }: { field: FilterField; value: string; options: CodeItem[]; onChange: (v: string) => void }): ReactNode {
  const disabled = f.readonly || !f.enabled
  const label = f.label || f.id
  switch (f.kind) {
    case 'select':
      return options.length ? <SelectField label={label} value={value} options={options} onChange={onChange} disabled={disabled} /> : <TextField label={label} value={value} onChange={onChange} disabled={disabled} />
    case 'radio':
      // 항목이 없는 라디오는 고를 수 없으니 숨긴다 (항목을 스크립트가 만드는 화면)
      return options.length ? <RadioField label={label} value={value} options={options} onChange={onChange} disabled={disabled} /> : null
    case 'check':
      return <CheckField label={label} value={isTruthy(value)} onChange={(v) => onChange(v ? '1' : '0')} disabled={disabled} />
    case 'date':
      return <DateField label={label} value={value} onChange={onChange} disabled={disabled} />
    case 'number':
      return <TextField label={label} value={value} onChange={onChange} disabled={disabled} keyboard="number-pad" />
    case 'textarea':
      return <TextField label={label} value={value} onChange={onChange} disabled={disabled} multiline />
    default:
      return <TextField label={label} value={value} onChange={onChange} disabled={disabled} maxLength={f.maxLength} secure={f.inputType === 'password'} />
  }
}

/** 섹션들: 잇달아 나오는 안내 글은 한 상자로 묶는다 */
function Sections({ spec, datasets, values, props, ctx }: { spec: PageSpec; datasets: Record<string, XpDataset>; values: Record<string, string>; props: UnitProps; ctx: PageContext }): ReactNode {
  const p = usePalette()
  const out: ReactNode[] = []
  let notes: string[] = []
  const flush = (): void => {
    if (!notes.length) return
    out.push(
      <View key={`notes-${out.length}`} style={[st.notes, { borderColor: p.border, backgroundColor: p.card }]}>
        {notes.map((t, i) => (
          <Text key={i} style={{ color: p.sub, fontSize: 13.5, lineHeight: 20 }}>
            {t}
          </Text>
        ))}
      </View>
    )
    notes = []
  }
  spec.sections.forEach((s, i) => {
    if (s.kind === 'text') {
      notes.push(s.text)
      return
    }
    flush()
    out.push(s.kind === 'grid' ? <GridView key={i} s={s} datasets={datasets} props={props} /> : <DetailView key={i} s={s} values={values} ctx={ctx} />)
  })
  flush()
  return <>{out}</>
}

/* ───────── 표 ───────── */

function GridView({ s, datasets, props }: { s: GridSection; datasets: Record<string, XpDataset>; props: UnitProps }): ReactNode {
  const { state } = useApp()
  const { width } = useWindowDimensions()
  const ds = datasets[s.dataset]
  const rows = ds?.rows ?? []
  // 콜백이 formatid 를 바꾸는 화면 (예: 학생 구분에 따라 다른 열)
  const fmtId = props[s.id]?.formatid || s.formatId
  const format = s.formats.find((f) => f.id === fmtId) ?? s.formats.find((f) => f.id === s.formatId) ?? s.formats[0]
  const [view, setView] = useState<'cards' | 'table' | null>(null)
  // 넓은 화면(태블릿·가로)은 표, 휴대폰은 설정대로 (기본 카드)
  const mode = view ?? (width >= 700 ? 'table' : state.settings.gridView)
  const [limit, setLimit] = useState(LIST_PAGE)
  const model = useMemo(() => (format ? tableModel(format, rows, datasets) : null), [format, rows, datasets])
  const toggle = rows.length > 0 && model ? (
    <View style={{ width: 118 }}>
      <Segmented<'cards' | 'table'>
        compact
        value={mode}
        onChange={setView}
        options={[
          { value: 'cards', label: '카드' },
          { value: 'table', label: '표' }
        ]}
      />
    </View>
  ) : undefined
  let body: ReactNode
  if (!ds) body = <Empty icon="grid-outline" title="조회하면 여기에 표가 나와요" />
  else if (!format || !model) body = <Empty title="표 모양을 읽지 못했어요" />
  else if (rows.length === 0) body = <Empty title="조회된 내용이 없어요" />
  else if (mode === 'cards')
    body = (
      <View style={{ gap: 10 }}>
        {rows.slice(0, limit).map((row, i) => (
          <RecordCard key={i} index={i} lines={recordLines(format, model, row, i)} />
        ))}
        {rows.length > limit ? <MoreRow left={rows.length - limit} onPress={() => setLimit((l) => l + LIST_PAGE)} /> : null}
      </View>
    )
  else body = <GridTable format={format} model={model} rows={rows} limit={limit} onMore={() => setLimit((l) => l + LIST_PAGE)} />
  return (
    <Card title={s.title ?? '조회 결과'} icon="list-outline" count={ds ? rows.length : undefined} right={toggle}>
      {body}
    </Card>
  )
}

/** 한 건 = 카드 하나: 첫 글 값은 제목처럼 크게, 나머지는 레이블·값 줄로 */
function RecordCard({ lines, index }: { lines: CardLine[]; index: number }): ReactNode {
  const p = usePalette()
  const titleAt = lines.findIndex((l) => l.kind === 'text' && l.text.length <= 40)
  const title = titleAt >= 0 ? lines[titleAt] : null
  const rest = lines.filter((_, i) => i !== titleAt)
  return (
    <View style={[st.record, { backgroundColor: p.cardAlt }]}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1, gap: 2 }}>
          {title ? (
            <>
              {title.label ? <Text style={{ color: p.muted, fontSize: 11.5 }}>{title.label}</Text> : null}
              <Text style={{ color: p.text, fontSize: 16, fontWeight: '700', lineHeight: 22 }} selectable>
                {title.text}
              </Text>
            </>
          ) : null}
        </View>
        <Text style={{ color: p.muted, fontSize: 11.5, fontWeight: '600' }}>#{index + 1}</Text>
      </View>
      {rest.length ? (
        <View style={{ gap: 5, marginTop: title ? 6 : 0 }}>
          {rest.map((l, i) => (
            <View key={i} style={st.line}>
              <Text style={[st.lineLabel, { color: p.muted }]} numberOfLines={2}>
                {l.label || ' '}
              </Text>
              <Text style={[st.lineText, { color: l.kind === 'label' ? p.muted : p.text }]} selectable>
                {l.text}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  )
}

/** 원래 표 모양: 옆으로 넘기며 본다 (머리글은 한 줄로 합침, 한 건이 여러 줄인 표는 줄마다) */
function GridTable({ format: f, model, rows, limit, onMore }: { format: GridFormat; model: TableModel; rows: XpRow[]; limit: number; onMore: () => void }): ReactNode {
  const p = usePalette()
  const widths = model.columns.map((c) => Math.max(76, Math.min(240, Math.round(f.colSizes[c] * 1.15))))
  const position = new Map(model.columns.map((c, i) => [c, i]))
  const headers = headerLabels(f)
  /** 셀들을 보이는 열 자리에 놓는다 (숨긴 열은 건너뛰고, 빈 자리는 빈 칸으로) */
  const segments = (cells: CellSpec[], row: XpRow, index: number): { key: string; text: string; width: number; align: string; kind: CellSpec['kind'] }[] => {
    const out: { key: string; text: string; width: number; align: string; kind: CellSpec['kind'] }[] = []
    let next = 0
    const gap = (to: number): void => {
      for (let i = next; i < to; i++) out.push({ key: `g${i}`, text: '', width: widths[i], align: '', kind: 'text' })
      next = Math.max(next, to)
    }
    for (const c of [...cells].sort((a, b) => a.cell.col - b.cell.col)) {
      const at = Array.from({ length: c.cell.colspan }, (_, i) => position.get(c.cell.col + i)).filter((i): i is number => i !== undefined)
      if (!at.length) continue
      const start = Math.min(...at)
      if (start < next) continue
      gap(start)
      out.push({ key: `c${c.cell.col}`, text: cellText(c, row, index), width: at.reduce((s, i) => s + widths[i], 0), align: c.align, kind: c.kind })
      next = Math.max(...at) + 1
    }
    gap(widths.length)
    return out
  }
  const cellStyle = (width: number, align: string): object => ({ width, alignItems: align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start' })
  return (
    <View style={{ gap: 6 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View>
          <View style={[st.tr, { backgroundColor: p.cardAlt, borderColor: p.border }]}>
            {model.columns.map((c, i) => (
              <View key={c} style={[st.td, cellStyle(widths[i], 'center'), { borderColor: p.border }]}>
                <Text style={{ color: p.sub, fontSize: 12.5, fontWeight: '700', textAlign: 'center' }} numberOfLines={3}>
                  {headers[c] ?? ''}
                </Text>
              </View>
            ))}
          </View>
          {rows.slice(0, limit).map((row, i) =>
            model.body.map((cells, br) => (
              <View key={`${i}-${br}`} style={[st.tr, { borderColor: p.border }, model.multi && br === 0 && i > 0 && { borderTopWidth: 2 }]}>
                {segments(cells, row, i).map((seg) => (
                  <View key={seg.key} style={[st.td, cellStyle(seg.width, seg.align), { borderColor: p.border }]}>
                    <Text style={{ color: seg.kind === 'label' ? p.muted : p.text, fontSize: 13.5, textAlign: seg.align === 'right' ? 'right' : seg.align === 'center' ? 'center' : 'left' }} numberOfLines={3} selectable>
                      {seg.text}
                    </Text>
                  </View>
                ))}
              </View>
            ))
          )}
        </View>
      </ScrollView>
      {rows.length > limit ? <MoreRow left={rows.length - limit} onPress={onMore} /> : null}
    </View>
  )
}

/* ───────── 상세 칸 ───────── */

function Progress({ value, max }: { value: number; max: number }): ReactNode {
  const p = usePalette()
  const pct = progressPct(value, max)
  return (
    <View style={{ gap: 4 }}>
      <View style={[st.progress, { backgroundColor: p.cardAlt }]} accessibilityRole="progressbar" accessibilityValue={{ now: value, max }}>
        <View style={{ width: `${pct}%`, height: '100%', backgroundColor: p.accent, borderRadius: 4 }} />
      </View>
      <Text style={{ color: p.sub, fontSize: 12.5 }}>
        {value} / {max} · {pct}%
      </Text>
    </View>
  )
}

function DetailView({ s, values, ctx }: { s: DetailSection; values: Record<string, string>; ctx: PageContext }): ReactNode {
  const p = usePalette()
  if (s.matrix) {
    const w = 96
    return (
      <Card title={s.title} icon={s.title ? 'reader-outline' : undefined}>
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            <View style={[st.tr, { backgroundColor: p.cardAlt, borderColor: p.border }]}>
              <View style={[st.td, { width: 110, borderColor: p.border }]} />
              {s.matrix.cols.map((c, i) => (
                <View key={i} style={[st.td, { width: w, alignItems: 'center', borderColor: p.border }]}>
                  <Text style={{ color: p.sub, fontSize: 12.5, fontWeight: '700', textAlign: 'center' }} numberOfLines={3}>
                    {c}
                  </Text>
                </View>
              ))}
            </View>
            {s.matrix.rows.map((r, i) => (
              <View key={i} style={[st.tr, { borderColor: p.border }]}>
                <View style={[st.td, { width: 110, borderColor: p.border }]}>
                  <Text style={{ color: p.sub, fontSize: 13, fontWeight: '700' }} numberOfLines={3}>
                    {r.label}
                  </Text>
                </View>
                {r.cells.map((cell, j) => (
                  <View key={j} style={[st.td, { width: w, alignItems: 'center', borderColor: p.border }]}>
                    <Text style={{ color: p.text, fontSize: 13.5, textAlign: 'center' }} selectable>
                      {cell ? fieldDisplay(cell, values, ctx).text : ''}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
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
    <Card title={s.title} icon={s.title ? 'reader-outline' : undefined}>
      <View style={{ gap: 2 }}>
        {items.map(({ f, d }, i) => (
          <View key={f.id} style={[st.detail, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: p.border }, f.kind === 'progress' && { flexDirection: 'column', alignItems: 'stretch', gap: 6 }]}>
            <Text style={[st.detailLabel, { color: d.label ? p.muted : p.border }, f.kind === 'progress' && { width: undefined }]} numberOfLines={2}>
              {d.label || f.id}
            </Text>
            {f.kind === 'progress' ? (
              <Progress value={d.pos} max={d.max} />
            ) : (
              <Text style={[st.detailText, { color: d.text ? p.text : p.muted }]} selectable>
                {d.text || '—'}
              </Text>
            )}
          </View>
        ))}
      </View>
    </Card>
  )
}

/* ───────── 디버그 ───────── */

function DebugPanel({ loaded, datasets, props }: { loaded: Loaded; datasets: Record<string, XpDataset>; props: UnitProps }): ReactNode {
  const p = usePalette()
  const spec = loaded.spec
  const plans: string[] = []
  const walk = (pl: CallPlan, d: number): void => {
    plans.push(`${'  '.repeat(d)}${pl.tx.common ? '[공통] ' : ''}${pl.tx.trId ?? pl.tx.svcId} (${pl.tx.svcId}, ${pl.tx.target || '기본 서버'}) ← ${pl.inputs.map((i) => `${i.client}:${i.columns.map((c) => `${c.column}=${c.source.kind}`).join(',') || '전체'}`).join(' ')} → ${pl.tx.outputs.map((o) => o.client).join(',')}`)
    if (pl.after.length) plans.push(`${'  '.repeat(d + 1)}뒤에: ${pl.after.map((a) => `${a.component}.${a.prop}=${a.source.kind}`).join(' ')}`)
    pl.next.forEach((n) => walk(n, d + 1))
  }
  if (spec.search) {
    plans.push('조회:')
    walk(spec.search, 1)
  }
  if (spec.init.length) {
    plans.push('열 때:')
    spec.init.forEach((pl) => walk(pl, 1))
  }
  const propLines = Object.entries(props).flatMap(([id, ps]) => Object.entries(ps).map(([k, v]) => `${id}.${k}=${v}`))
  const lines = [
    `화면: ${loaded.form.id} · 제목 "${loaded.form.title}"${loaded.form.description ? ` · 설명 "${loaded.form.description}"` : ''} · 데이터셋 ${loaded.form.datasets.length}개 · 공통코드 ${spec.comcon.map((c) => `${c.component}→${c.outDs}(${c.group})`).join(', ') || '없음'}`,
    ...plans,
    ...(spec.unresolved.length ? [`자동으로 못 채운 값: ${spec.unresolved.join(' · ')}`] : []),
    ...(spec.embeds.length ? [`끼워 넣은 화면: ${spec.embeds.map((e) => e.url).join(', ')}`] : []),
    ...(propLines.length ? [`바뀐 속성: ${propLines.join(' · ')}`] : []),
    `받은 데이터셋: ${Object.entries(datasets)
      .map(([k, v]) => `${k}(${v.rows.length})`)
      .join(', ') || '없음'}`
  ]
  return (
    <Card title="원본 화면 정보" icon="bug-outline">
      <Text selectable style={[st.mono, { color: p.sub }]}>
        {lines.join('\n')}
      </Text>
    </Card>
  )
}

const st = StyleSheet.create({
  bottomBar: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 12, borderTopWidth: StyleSheet.hairlineWidth },
  unitTitle: { fontSize: 17, fontWeight: '700', marginTop: 4 },
  action: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  notes: { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, borderStyle: 'dashed', padding: 14, gap: 6 },
  record: { borderRadius: 14, padding: 12 },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  lineLabel: { width: '38%', fontSize: 12.5, lineHeight: 18 },
  lineText: { flex: 1, fontSize: 14.5, lineHeight: 20 },
  tr: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  td: { paddingVertical: 9, paddingHorizontal: 10, borderRightWidth: StyleSheet.hairlineWidth, justifyContent: 'center' },
  progress: { height: 8, borderRadius: 4, overflow: 'hidden' },
  detail: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10 },
  detailLabel: { width: 110, fontSize: 13, lineHeight: 18, paddingTop: 1 },
  detailText: { flex: 1, fontSize: 15, lineHeight: 21 },
  mono: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), fontSize: 11.5, lineHeight: 16 }
})
