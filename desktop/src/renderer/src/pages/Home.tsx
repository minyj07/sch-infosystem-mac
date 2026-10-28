import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock3, LayoutGrid, Megaphone, Search, Star, UserRound } from 'lucide-react'
import type { HomeData } from '@common/ipc'
import { noticeDate, noticeTitle } from '@shared/infosys/home'
import type { MenuNode } from '@shared/infosys/types'
import { fmtServerDate } from '@shared/format'
import { REFRESH_EVENT } from '../App'
import { api } from '../api'
import { useApp } from '../app-context'
import { Banner, Card, Empty, SkeletonList } from '../components'
import { OS } from '../platform'

function greeting(now: number): string {
  const h = new Date(now).getHours()
  if (h < 5) return '늦은 밤이에요'
  if (h < 11) return '좋은 아침이에요'
  if (h < 18) return '안녕하세요'
  return '좋은 저녁이에요'
}

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']

function MonthCalendar({ data, month, onMonth }: { data: HomeData | null; month: string; onMonth: (m: string) => void }): ReactNode {
  const y = Number(month.slice(0, 4))
  const m = Number(month.slice(4, 6))
  const first = new Date(y, m - 1, 1)
  const days = new Date(y, m, 0).getDate()
  const today = new Date()
  const isThisMonth = today.getFullYear() === y && today.getMonth() + 1 === m
  const cal = data?.calendar
  const marks = new Map<string, string>()
  for (const mk of cal?.marks ?? []) marks.set(mk.day, (marks.get(mk.day) ?? '') + mk.div)
  const byDay = new Map<string, string[]>()
  for (const e of cal?.entries ?? []) {
    const d = e.date.replace(/\D/g, '').slice(-2)
    byDay.set(d, [...(byDay.get(d) ?? []), e.contents])
  }
  const [sel, setSel] = useState<string | null>(null)
  const shift = (delta: number): void => {
    const d = new Date(y, m - 1 + delta, 1)
    onMonth(`${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`)
    setSel(null)
  }
  const cells: ReactNode[] = []
  for (let i = 0; i < first.getDay(); i++) cells.push(<div key={`e${i}`} className="cal-cell empty" />)
  for (let d = 1; d <= days; d++) {
    const dd = String(d).padStart(2, '0')
    const mk = marks.get(dd) ?? ''
    const has = byDay.has(dd) || mk.includes('I')
    const dow = (first.getDay() + d - 1) % 7
    cells.push(
      <button
        key={d}
        className={`cal-cell ${isThisMonth && today.getDate() === d ? 'today' : ''} ${mk.includes('H') || dow === 0 ? 'holiday' : ''} ${dow === 6 ? 'sat' : ''} ${has ? 'has' : ''} ${sel === dd ? 'sel' : ''}`}
        onClick={() => setSel(sel === dd ? null : dd)}
        title={byDay.get(dd)?.join('\n')}
      >
        <span>{d}</span>
        {has && <i />}
      </button>
    )
  }
  const list = sel ? (byDay.get(sel) ?? []) : (cal?.entries ?? []).map((e) => `${Number(e.date.replace(/\D/g, '').slice(-2))}일 · ${e.contents}`)
  return (
    <div className="cal">
      <div className="cal-head">
        <button className="icon-btn" onClick={() => shift(-1)} title="지난달">
          <ChevronLeft size={16} />
        </button>
        <div className="cal-title">
          {y}년 {m}월
        </div>
        <button className="icon-btn" onClick={() => shift(1)} title="다음달">
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="cal-grid">
        {DAY_NAMES.map((n, i) => (
          <div key={n} className={`cal-dow ${i === 0 ? 'holiday' : i === 6 ? 'sat' : ''}`}>
            {n}
          </div>
        ))}
        {cells}
      </div>
      <div className="cal-list">
        {sel && <div className="cal-list-title">{Number(sel)}일</div>}
        {!data ? <SkeletonList n={2} /> : list.length === 0 ? <div className="cal-none">{sel ? '이 날은 일정이 없어요' : '이번 달 학사 일정이 없어요'}</div> : list.slice(0, 12).map((t, i) => <div key={i} className="cal-item">{t}</div>)}
      </div>
    </div>
  )
}

export function HomePage(): ReactNode {
  const { state, now, navigate, openMenu, toast } = useApp()
  const user = state.auth.user
  const [data, setData] = useState<HomeData | null>(null)
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [loading, setLoading] = useState(false)

  const load = useCallback(
    async (m: string) => {
      setLoading(true)
      try {
        setData(await api.home(m))
      } catch (e) {
        toast(`홈 자료를 받지 못했어요: ${(e as Error).message}`, 'error')
      } finally {
        setLoading(false)
      }
    },
    [toast]
  )
  useEffect(() => {
    void load(month)
  }, [load, month])
  useEffect(() => {
    const on = (): void => void load(month)
    window.addEventListener(REFRESH_EVENT, on)
    return () => window.removeEventListener(REFRESH_EVENT, on)
  }, [load, month])

  const leaves = state.menu.leaves
  const byCode = useMemo(() => new Map(leaves.map((l) => [l.pgmCode ?? l.code, l])), [leaves])
  const recent = state.settings.recent.map((c) => byCode.get(c)).filter((l): l is MenuNode => !!l).slice(0, 6)
  const myMenu = state.menu.myMenu
    .map((m) => byCode.get(m.pgmCode) ?? (m.pgmFile ? ({ code: m.pgmCode, name: m.pgmName, level: 9, upCode: '', leaf: true, order: 0, pgmCode: m.pgmCode, pgmPath: m.pgmPath, pgmFile: m.pgmFile, fullPath: m.fullPath, children: [] } as MenuNode) : undefined))
    .filter((l): l is MenuNode => !!l)
  const categories = state.menu.tree
  const others = state.auth.otherSessions ?? []

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>
            {greeting(now)}
            {user?.name ? `, ${user.name}님` : ''}
          </h1>
          <p className="page-sub">
            {user ? `${user.deptName} · ${user.stdNo}` : ''}
            {state.menu.loadedAt ? ` · 열 수 있는 화면 ${leaves.length}개` : state.menu.error ? ' · 메뉴를 받지 못했어요' : ' · 메뉴를 불러오는 중…'}
          </p>
        </div>
        <div className="head-actions">
          <button className="btn" onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: OS.name === 'Windows', metaKey: OS.name === 'macOS' }))} title={`${OS.modKey}+K`}>
            <Search size={15} /> 화면 찾기 <kbd className="kbd">{OS.modKey} K</kbd>
          </button>
        </div>
      </div>

      {others.length > 0 && (
        <Banner
          tone="warn"
          icon={UserRound}
          action={
            <button className="btn sm" onClick={() => void api.endOtherSessions().then((r) => toast(r.ok ? '다른 곳의 세션을 끊었어요.' : r.error, r.ok ? 'info' : 'error'))}>
              다른 세션 끊기
            </button>
          }
        >
          같은 계정이 다른 곳에서도 로그인되어 있어요 ({others.map((o) => `${o.ip} · ${fmtServerDate(o.loginAt)}`).join(', ')}).
        </Banner>
      )}
      {state.menu.error && (
        <Banner tone="error" action={<button className="btn sm" onClick={() => void api.refreshMenu()}>다시 받기</button>}>
          메뉴를 받지 못했어요: {state.menu.error}
        </Banner>
      )}

      <div className="home-grid">
        <div className="stack">
          <Card title="자주 쓰는 화면" icon={Star} action={<button className="link-btn" onClick={() => navigate({ name: 'menus' })}>전체 메뉴 <ArrowRight size={13} /></button>}>
            {myMenu.length === 0 && recent.length === 0 ? (
              <Empty icon={LayoutGrid} title="아직 연 화면이 없어요" desc="전체 메뉴에서 화면을 열면 여기에 모여요. 화면 위의 ☆ 로 마이메뉴에 넣을 수도 있어요." />
            ) : (
              <div className="quick-grid">
                {myMenu.map((m) => (
                  <button key={`my-${m.code}`} className="quick" onClick={(e) => void openMenu(m, { from: e.currentTarget })} title={m.fullPath}>
                    <span className="quick-icon my">
                      <Star size={15} />
                    </span>
                    <span className="quick-text">
                      <span className="quick-name">{m.name}</span>
                      <span className="quick-path">{(m.fullPath ?? '마이메뉴').replace(/^>\s*/, '')}</span>
                    </span>
                  </button>
                ))}
                {recent
                  .filter((r) => !myMenu.some((m) => m.code === r.code))
                  .map((m) => (
                    <button key={`rc-${m.code}`} className="quick" onClick={(e) => void openMenu(m, { from: e.currentTarget })} title={m.fullPath}>
                      <span className="quick-icon">
                        <Clock3 size={15} />
                      </span>
                      <span className="quick-text">
                        <span className="quick-name">{m.name}</span>
                        <span className="quick-path">{(m.fullPath ?? '최근').replace(/^>\s*/, '')}</span>
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </Card>

          <Card title="메뉴" icon={LayoutGrid} count={leaves.length || undefined}>
            {categories.length === 0 ? (
              <SkeletonList n={3} />
            ) : (
              <div className="cat-grid">
                {categories.map((c, i) => (
                  <button key={c.code} className={`cat tone-${i % 6}`} onClick={(e) => navigate({ name: 'menus', category: c.code }, { from: e.currentTarget })}>
                    <span className="cat-name">{c.name}</span>
                    <span className="cat-sub">{countAll(c)}개 화면</span>
                    <span className="cat-items">
                      {firstLeaves(c, 3)
                        .map((l) => l.name)
                        .join(' · ')}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="stack dash-side">
          <Card title="학사 일정" icon={CalendarDays}>
            <MonthCalendar data={loading && data?.calendar?.month !== month ? null : data} month={month} onMonth={setMonth} />
          </Card>
          <Card title="공지" icon={Megaphone} count={data?.notices.length}>
            {!data ? (
              <SkeletonList n={3} />
            ) : data.notices.length === 0 ? (
              <Empty icon={Megaphone} title="새 공지가 없어요" />
            ) : (
              <div className="notice-list">
                {data.notices.slice(0, 8).map((n, i) => (
                  <div key={i} className="notice-row">
                    <div className="notice-title">{noticeTitle(n)}</div>
                    {noticeDate(n) && <div className="notice-meta">{fmtServerDate(noticeDate(n))}</div>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

function countAll(n: MenuNode): number {
  return n.children.length === 0 ? 1 : n.children.reduce((s, c) => s + countAll(c), 0)
}

function firstLeaves(n: MenuNode, max: number, out: MenuNode[] = []): MenuNode[] {
  for (const c of n.children) {
    if (out.length >= max) break
    if (c.children.length === 0) out.push(c)
    else firstLeaves(c, max, out)
  }
  return out
}
