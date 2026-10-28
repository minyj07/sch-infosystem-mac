import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LayoutGrid, RefreshCw, Search, X } from 'lucide-react'
import type { MenuNode } from '@shared/infosys/types'
import { api } from '../api'
import { useApp } from '../app-context'
import { Card, Empty, MenuTree, SkeletonList, countLeaves } from '../components'
import { GlideMark } from '../motion'

export function MenusPage({ category }: { category?: string }): ReactNode {
  const { state } = useApp()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string | null>(category ?? null)
  const chips = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (category) setCat(category)
  }, [category])
  const tree = state.menu.tree
  const shown = useMemo<MenuNode[]>(() => (cat ? tree.filter((t) => t.code === cat) : tree), [tree, cat])
  const total = tree.reduce((s, c) => s + countLeaves(c), 0)
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>전체 메뉴</h1>
          <p className="page-sub">종합정보시스템에서 내 계정에 보이는 화면 {total}개. 이름으로 찾거나 분류를 골라 보세요.</p>
        </div>
        <div className="head-actions">
          <button className="icon-btn bordered" title="메뉴 다시 받기" onClick={() => void api.refreshMenu()}>
            <RefreshCw size={15} />
          </button>
        </div>
      </div>
      <div className="menus-toolbar">
        <div className="search">
          <Search size={16} />
          <input value={q} placeholder="화면 이름으로 찾기" onChange={(e) => setQ(e.target.value)} />
          {q && (
            <button className="icon-btn" onClick={() => setQ('')} title="지우기">
              <X size={14} />
            </button>
          )}
        </div>
        <div className="chips has-glide" ref={chips}>
          <GlideMark host={chips} selector=".chip.active" watch={cat ?? ''} className="seg-glide" />
          <button className={`chip ${cat === null ? 'active' : ''}`} onClick={() => setCat(null)}>
            전체
          </button>
          {tree.map((t) => (
            <button key={t.code} className={`chip ${cat === t.code ? 'active' : ''}`} onClick={() => setCat(t.code)}>
              {t.name}
            </button>
          ))}
        </div>
      </div>
      {tree.length === 0 ? (
        <Card>{state.menu.error ? <Empty icon={LayoutGrid} title="메뉴를 받지 못했어요" desc={state.menu.error} /> : <SkeletonList n={6} />}</Card>
      ) : (
        <div className="menu-cols">
          {shown.map((t) => (
            <Card key={t.code} title={t.name} count={countLeaves(t)} className="menu-card">
              <MenuTree nodes={t.children} depth={1} filter={q} />
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
