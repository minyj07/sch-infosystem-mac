import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock3,
  Home,
  Info,
  LayoutGrid,
  LoaderCircle,
  PanelsTopLeft,
  RefreshCw,
  Search,
  Settings as SettingsIcon,
  Star,
  Timer,
  X,
  type LucideIcon
} from 'lucide-react'
import type { AppState } from '@common/ipc'
import type { CodeItem, MenuNode } from '@shared/infosys/types'
import { fmtCountdown, fmtServerDate } from '@shared/format'
import { searchKey } from '@shared/util'
import logoUrl from '../../../resources/icon.png'
import { api } from './api'
import { useApp, type Page } from './app-context'
import { GlideMark } from './motion'

export const cssVars = (vars: Record<string, string | undefined>): CSSProperties => vars as CSSProperties

/* ───────── 제목 표시줄 ───────── */

export function SessionPill({ state, now }: { state: AppState; now: number }): ReactNode {
  const auth = state.auth
  if (auth.status !== 'loggedIn' || !auth.lastActivityAt) return null
  const left = Math.max(0, Math.round((auth.lastActivityAt + auth.sessionTimeoutMs - now) / 1000))
  const urgent = left < 300
  return (
    <button className={`session-pill ${urgent ? 'urgent' : ''}`} onClick={() => void api.extendSession()} title="세션 남은 시간 — 누르면 연장돼요 (서버 요청을 보낼 때마다 다시 2시간)">
      <Timer size={14} />
      <span className="mono-num">{fmtCountdown(left)}</span>
      <span className="session-ext">연장</span>
    </button>
  )
}

export function TitleBar({ state, now, minimal = false, onRefresh }: { state: AppState; now: number; minimal?: boolean; onRefresh?: () => void }): ReactNode {
  return (
    <header className="titlebar">
      <div className="brand">
        <img src={logoUrl} alt="" />
        <span>순천향 종합정보시스템</span>
        {state.demo && <span className="demo-tag">데모</span>}
      </div>
      <div className="grow" />
      {!minimal && state.auth.status === 'loggedIn' && (
        <div className="sync-status">
          <SessionPill state={state} now={now} />
          {onRefresh && (
            <button className="icon-btn" title="이 화면 새로고침 (F5)" onClick={onRefresh}>
              <RefreshCw size={16} />
            </button>
          )}
        </div>
      )}
    </header>
  )
}

/* ───────── 사이드바 ───────── */

const NAV: { name: Page['name']; label: string; icon: LucideIcon }[] = [
  { name: 'home', label: '홈', icon: Home },
  { name: 'menus', label: '전체 메뉴', icon: LayoutGrid }
]

export function Sidebar(): ReactNode {
  const { state, page, navigate, openPages, openMenu, closePage } = useApp()
  const nav = useRef<HTMLElement>(null)
  const user = state.auth.user
  const myMenu = state.menu.myMenu
  const leafByPgm = useMemo(() => new Map(state.menu.leaves.map((l) => [l.pgmCode ?? l.code, l])), [state.menu.leaves])
  const navButton = (name: Page['name'], label: string, Icon: LucideIcon): ReactNode => (
    <button key={name} className={`nav-item ${page.name === name ? 'active' : ''}`} onClick={() => navigate({ name } as Page)} title={label}>
      <Icon size={18} />
      <span className="nav-label">{label}</span>
    </button>
  )
  return (
    <nav className="sidebar" ref={nav}>
      <GlideMark host={nav} selector=".nav-item.active" watch={page.name === 'work' ? page.key : page.name} className="nav-glide" />
      {NAV.map((n) => navButton(n.name, n.label, n.icon))}
      {myMenu.length > 0 && (
        <>
          <div className="nav-section">
            <Star size={12} /> 마이메뉴
          </div>
          {myMenu.map((m) => {
            const leaf = leafByPgm.get(m.pgmCode) ?? (m.pgmFile ? ({ code: m.pgmCode, name: m.pgmName, level: 9, upCode: '', leaf: true, order: 0, pgmCode: m.pgmCode, pgmPath: m.pgmPath, pgmFile: m.pgmFile, fullPath: m.fullPath, children: [] } as MenuNode) : undefined)
            const active = page.name === 'work' && openPages.find((p) => p.key === page.key)?.menu.pgmCode === m.pgmCode
            return (
              <button key={m.pgmCode} className={`nav-item sub ${active ? 'active' : ''}`} disabled={!leaf} onClick={() => leaf && void openMenu(leaf)} title={m.fullPath ?? m.pgmName}>
                <span className="nav-label">{m.pgmName}</span>
              </button>
            )
          })}
        </>
      )}
      {openPages.length > 0 && (
        <>
          <div className="nav-section">
            <PanelsTopLeft size={12} /> 열린 화면
            <span className="nav-count">{openPages.length}</span>
          </div>
          {openPages.map((p) => (
            <div key={p.key} className={`nav-item sub tab ${page.name === 'work' && page.key === p.key ? 'active' : ''}`} role="button" tabIndex={0} onClick={() => navigate({ name: 'work', key: p.key })} onKeyDown={(e) => e.key === 'Enter' && navigate({ name: 'work', key: p.key })} title={p.menu.fullPath ?? p.menu.name}>
              <span className="nav-label">{p.menu.name}</span>
              <button
                className="nav-close"
                title="닫기"
                onClick={(e) => {
                  e.stopPropagation()
                  closePage(p.key)
                }}
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </>
      )}
      <div className="grow" />
      {navButton('settings', '설정', SettingsIcon)}
      {user && (
        <div className="user-card" title={`${user.name} (${user.stdNo}) · ${user.deptName}`}>
          <div className="avatar">{user.name.slice(0, 1) || '?'}</div>
          <div className="user-text">
            <div className="user-name">{user.name}</div>
            <div className="user-id">{user.stdNo}</div>
          </div>
        </div>
      )}
    </nav>
  )
}

/* ───────── 작은 조각들 ───────── */

export function Card({ title, icon: Icon, action, count, children, className = '' }: { title?: ReactNode; icon?: LucideIcon; action?: ReactNode; count?: number; children: ReactNode; className?: string }): ReactNode {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <div className="card-head">
          <h2 className="card-title">
            {Icon && <Icon size={16} />}
            {title}
            {count !== undefined && <span className="count">{count}</span>}
          </h2>
          {action}
        </div>
      )}
      <div className="card-body">{children}</div>
    </section>
  )
}

export function Empty({ icon: Icon = Info, title, desc }: { icon?: LucideIcon; title: string; desc?: string }): ReactNode {
  return (
    <div className="empty">
      <Icon size={28} />
      <div className="empty-title">{title}</div>
      {desc && <div className="empty-desc">{desc}</div>}
    </div>
  )
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }): ReactNode {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} className={`switch ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}>
      <i />
    </button>
  )
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string; icon?: LucideIcon }[]; onChange: (v: T) => void }): ReactNode {
  const host = useRef<HTMLDivElement>(null)
  return (
    <div className="segmented" role="radiogroup" ref={host}>
      <GlideMark host={host} selector="button.active" watch={value} className="seg-glide" />
      {options.map(({ value: v, label, icon: Icon }) => (
        <button key={v} role="radio" aria-checked={v === value} className={v === value ? 'active' : ''} onClick={() => onChange(v)}>
          {Icon && <Icon size={14} />}
          {label}
        </button>
      ))}
    </div>
  )
}

export function Banner({ tone = 'info', icon: Icon = Info, children, action }: { tone?: 'info' | 'warn' | 'error'; icon?: LucideIcon; children: ReactNode; action?: ReactNode }): ReactNode {
  return (
    <div className={`banner ${tone}`}>
      <Icon size={17} />
      <div className="grow">{children}</div>
      {action}
    </div>
  )
}

export function Spinner({ label }: { label?: string }): ReactNode {
  return (
    <div className="loading-row">
      <LoaderCircle size={18} className="spin" />
      {label && <span>{label}</span>}
    </div>
  )
}

export function SkeletonList({ n = 4 }: { n?: number }): ReactNode {
  return (
    <div className="skeleton-list">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="skeleton" />
      ))}
    </div>
  )
}

/* ───────── 알림 상자 ───────── */

export interface Toast {
  id: number
  message: string
  tone: 'info' | 'error'
}

export function Toasts({ list, onClose }: { list: Toast[]; onClose: (id: number) => void }): ReactNode {
  if (!list.length) return null
  return (
    <div className="toasts">
      {list.map((t) => (
        <div key={t.id} className={`toast ${t.tone}`} role="status">
          {t.tone === 'error' ? <CircleAlert size={16} /> : <Info size={16} />}
          <span className="grow">{t.message}</span>
          <button className="icon-btn" onClick={() => onClose(t.id)} title="닫기">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}

/* ───────── 메뉴 트리 ───────── */

export function MenuTree({ nodes, depth = 0, filter }: { nodes: MenuNode[]; depth?: number; filter?: string }): ReactNode {
  return (
    <div className={`menu-tree depth-${depth}`}>
      {nodes.map((n) => (
        <MenuBranch key={n.code} node={n} depth={depth} filter={filter} />
      ))}
    </div>
  )
}

function matches(node: MenuNode, key: string): boolean {
  if (!key) return true
  if (searchKey(node.name).includes(key)) return true
  return node.children.some((c) => matches(c, key))
}

function MenuBranch({ node, depth, filter }: { node: MenuNode; depth: number; filter?: string }): ReactNode {
  const { openMenu, openPages, page } = useApp()
  const key = filter ? searchKey(filter) : ''
  const [open, setOpen] = useState(depth < 1)
  const expanded = key ? true : open
  if (!matches(node, key)) return null
  if (node.children.length === 0) {
    const active = page.name === 'work' && openPages.find((p) => p.key === page.key)?.menu.code === node.code
    const opened = openPages.some((p) => p.menu.code === node.code)
    return (
      <button className={`leaf-row ${active ? 'active' : ''}`} onClick={(e) => void openMenu(node, { from: e.currentTarget })} title={node.fullPath ?? node.name}>
        <ChevronRight size={16} className="leaf-arrow" />
        <span className="leaf-name">{node.name}</span>
        {opened && <span className="leaf-open">열림</span>}
      </button>
    )
  }
  return (
    <div className="menu-group">
      <button className="group-row" onClick={() => setOpen((v) => !v)} aria-expanded={expanded}>
        <ChevronDown size={17} className={`group-arrow ${expanded ? '' : 'collapsed'}`} />
        <span className="group-name">{node.name}</span>
        <span className="group-count">{countLeaves(node)}</span>
      </button>
      {expanded && <MenuTree nodes={node.children} depth={depth + 1} filter={filter} />}
    </div>
  )
}

export function countLeaves(n: MenuNode): number {
  if (n.children.length === 0) return 1
  return n.children.reduce((s, c) => s + countLeaves(c), 0)
}

/* ───────── 빠른 열기 (⌘K / Ctrl+K) ───────── */

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }): ReactNode {
  const { state, openMenu, openPages } = useApp()
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (open) {
      setQ('')
      setIdx(0)
      setTimeout(() => input.current?.focus(), 0)
    }
  }, [open])
  const results = useMemo(() => {
    const key = searchKey(q)
    const leaves = state.menu.leaves
    if (!key) {
      const recent = state.settings.recent.map((c) => leaves.find((l) => (l.pgmCode ?? l.code) === c)).filter((l): l is MenuNode => !!l)
      return recent.length ? recent.slice(0, 8) : leaves.slice(0, 8)
    }
    return leaves
      .map((l) => ({ l, score: searchKey(l.name).startsWith(key) ? 3 : searchKey(l.name).includes(key) ? 2 : searchKey(l.fullPath ?? '').includes(key) ? 1 : 0 }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.l.name.localeCompare(b.l.name, 'ko'))
      .slice(0, 12)
      .map((x) => x.l)
  }, [q, state.menu.leaves, state.settings.recent])
  if (!open) return null
  const pick = (m: MenuNode): void => {
    onClose()
    void openMenu(m)
  }
  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div className="palette" role="dialog" aria-label="화면 빠른 열기" onMouseDown={(e) => e.stopPropagation()}>
        <div className="palette-input">
          <Search size={17} />
          <input
            ref={input}
            value={q}
            placeholder="화면 이름으로 찾기 (예: 성적, 시간표, 장학)"
            onChange={(e) => {
              setQ(e.target.value)
              setIdx(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setIdx((i) => Math.min(results.length - 1, i + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setIdx((i) => Math.max(0, i - 1))
              } else if (e.key === 'Enter' && results[idx]) pick(results[idx])
              else if (e.key === 'Escape') onClose()
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="palette-list">
          {results.length === 0 && <div className="palette-empty">맞는 화면이 없어요</div>}
          {results.map((m, i) => (
            <button key={m.code} className={`palette-row ${i === idx ? 'active' : ''}`} onMouseEnter={() => setIdx(i)} onClick={() => pick(m)}>
              <span className="palette-name">{m.name}</span>
              <span className="palette-path">{(m.fullPath ?? '').replace(/^>\s*/, '')}</span>
              {openPages.some((p) => p.menu.code === m.code) && <span className="leaf-open">열림</span>}
            </button>
          ))}
        </div>
        <div className="palette-foot">
          {!q && state.settings.recent.length > 0 ? <span>최근 연 화면</span> : <span>↑↓ 고르기 · Enter 열기</span>}
          <Clock3 size={12} />
        </div>
      </div>
    </div>
  )
}

/* ───────── 표 ───────── */

export interface TableColumn {
  key: string
  header: string
  align?: 'left' | 'right' | 'center'
  /** 코드 → 이름 */
  map?: Map<string, string>
  kind?: 'check' | 'date' | 'number' | 'text'
}

/** 열 값이 전부 숫자면 오른쪽 정렬, 8자리 날짜면 날짜로 */
export function inferKinds(columns: TableColumn[], rows: Record<string, string>[]): TableColumn[] {
  return columns.map((c) => {
    if (c.kind || c.map) return c
    const vals = rows.map((r) => r[c.key] ?? '').filter((v) => v !== '')
    if (!vals.length) return c
    if (vals.every((v) => /^-?[\d,]+(\.\d+)?$/.test(v))) return { ...c, kind: 'number', align: c.align ?? 'right' }
    if (vals.every((v) => /^\d{8}$/.test(v) || /^\d{4}-\d{2}-\d{2}/.test(v))) return { ...c, kind: 'date', align: c.align ?? 'center' }
    return c
  })
}

export function cellText(c: TableColumn, v: string): string {
  if (c.map) return c.map.get(v) ?? v
  if (c.kind === 'date') return fmtServerDate(v)
  if (c.kind === 'check') return v === 'Y' || v === '1' || v === 'true' ? '✓' : ''
  return v
}

export function DataTable({ columns, rows, max = 300, emptyText = '조회된 내용이 없어요', onRowClick }: { columns: TableColumn[]; rows: Record<string, string>[]; max?: number; emptyText?: string; onRowClick?: (row: Record<string, string>, index: number) => void }): ReactNode {
  const [limit, setLimit] = useState(max)
  const cols = useMemo(() => inferKinds(columns, rows), [columns, rows])
  if (rows.length === 0) return <Empty title={emptyText} />
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.key} className={c.align ?? ''}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, limit).map((r, i) => (
            <tr key={i} className={onRowClick ? 'clickable' : ''} onClick={onRowClick ? () => onRowClick(r, i) : undefined}>
              {cols.map((c) => (
                <td key={c.key} className={c.align ?? ''} title={r[c.key]}>
                  {cellText(c, r[c.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > limit && (
        <button className="btn sm table-more" onClick={() => setLimit((l) => l + max)}>
          {rows.length - limit}개 더 보기
        </button>
      )}
    </div>
  )
}

/* ───────── 입력칸 ───────── */

export function SelectField({ value, options, onChange, disabled, placeholder = '선택' }: { value: string; options: CodeItem[]; onChange: (v: string) => void; disabled?: boolean; placeholder?: string }): ReactNode {
  const has = options.some((o) => o.code === value)
  return (
    <select className="text-input" value={has ? value : ''} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
      {!has && <option value="">{value || placeholder}</option>}
      {options.map((o, i) => (
        <option key={`${o.code}-${i}`} value={o.code}>
          {o.name || o.code || '(전체)'}
        </option>
      ))}
    </select>
  )
}

export function Kbd({ children }: { children: ReactNode }): ReactNode {
  return <kbd className="kbd">{children}</kbd>
}
