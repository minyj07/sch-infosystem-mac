import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import type { MenuNode } from '@shared/infosys/types'
import { api } from './api'
import { AppContext, PAGE_ORDER, useAppState, useNow, type AppCtx, type OpenPage, type Page } from './app-context'
import { CommandPalette, Sidebar, TitleBar, Toasts, type Toast } from './components'
import { FocusGlide, pageTransition, type PageMove } from './motion'
import { IS_MAC } from './platform'
import { HomePage } from './pages/Home'
import { LoginScreen } from './pages/Login'
import { MenusPage } from './pages/Menus'
import { SettingsPage } from './pages/SettingsPage'
import { WorkPage } from './pages/Work'

/** 새로고침 버튼·F5: 지금 보이는 화면에 알린다 */
export const REFRESH_EVENT = 'schinfo:refresh'

/**
 * 화면들은 사이드바 차례로 위아래로 나란히 있다 (홈 → 전체 메뉴 → 열린 화면 → 설정).
 * 열린 화면끼리는 탭 차례로 옆으로 넘어간다
 */
function slideOf(from: Page, to: Page, pages: OpenPage[]): Pick<PageMove, 'axis' | 'dir'> {
  const at = (p: Page): number => PAGE_ORDER.indexOf(p.name)
  if (from.name === 'work' && to.name === 'work') {
    const a = pages.findIndex((p) => p.key === from.key)
    const b = pages.findIndex((p) => p.key === to.key)
    return { axis: 'x', dir: b >= a ? 'next' : 'prev' }
  }
  return { axis: 'y', dir: at(to) >= at(from) ? 'next' : 'prev' }
}

export default function App(): ReactNode {
  const state = useAppState()
  const now = useNow(1000)
  const [page, setPage] = useState<Page>({ name: 'home' })
  const [openPages, setOpenPages] = useState<OpenPage[]>([])
  const [palette, setPalette] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const contentRef = useRef<HTMLElement>(null)
  const seq = useRef(0)

  const theme = state?.settings.theme
  useEffect(() => {
    if (theme && theme !== 'system') document.documentElement.dataset.theme = theme
    else delete document.documentElement.dataset.theme
  }, [theme])
  const density = state?.settings.density
  useEffect(() => {
    document.documentElement.dataset.density = density ?? 'comfortable'
  }, [density])

  const toast = useCallback((message: string, tone: 'info' | 'error' = 'info') => {
    const id = ++seq.current
    setToasts((l) => [...l.slice(-3), { id, message, tone }])
    setTimeout(() => setToasts((l) => l.filter((t) => t.id !== id)), tone === 'error' ? 8000 : 4000)
  }, [])

  const pageRef = useRef(page)
  pageRef.current = page
  const pagesRef = useRef(openPages)
  pagesRef.current = openPages

  const navigate = useCallback((p: Page, given?: PageMove) => {
    const cur = pageRef.current
    const show = (): void => {
      setPage(p)
      contentRef.current?.scrollTo({ top: 0 })
    }
    if (JSON.stringify(p) === JSON.stringify(cur)) return
    pageTransition(show, { ...slideOf(cur, p, pagesRef.current), ...given })
  }, [])

  const openMenu = useCallback(
    async (menu: MenuNode, move?: PageMove) => {
      const existing = pagesRef.current.find((p) => p.menu.code === menu.code)
      if (existing) {
        navigate({ name: 'work', key: existing.key }, move)
        return
      }
      if (!menu.pgmFile || !menu.pgmPath) {
        toast('이 메뉴에는 열 화면이 없어요.', 'error')
        return
      }
      if (pagesRef.current.length >= 15) {
        toast('화면은 15개까지 열 수 있어요. 쓰지 않는 화면을 닫아 주세요.', 'error')
        return
      }
      try {
        const allow = await api.openMenu(menu.code)
        if (!allow.allowed) {
          toast(allow.reason === 'campus-only' ? '교내 전산망에서만 열 수 있는 화면이에요.' : '특정 IP 에서만 열 수 있는 화면이에요.', 'error')
          return
        }
      } catch (e) {
        toast(`화면을 열지 못했어요: ${(e as Error).message}`, 'error')
        return
      }
      const key = `${menu.pgmCode ?? menu.code}-${Date.now().toString(36)}`
      setOpenPages((l) => [...l, { key, menu, openedAt: Date.now() }])
      navigate({ name: 'work', key }, move)
    },
    [navigate, toast]
  )

  const closePage = useCallback(
    (key: string) => {
      const list = pagesRef.current
      const i = list.findIndex((p) => p.key === key)
      const next = list.filter((p) => p.key !== key)
      setOpenPages(next)
      if (pageRef.current.name === 'work' && pageRef.current.key === key) {
        const neighbor = next[Math.min(i, next.length - 1)]
        if (neighbor) navigate({ name: 'work', key: neighbor.key }, { axis: 'x', dir: 'prev' })
        else navigate({ name: 'home' })
      }
    },
    [navigate]
  )

  const closeAllPages = useCallback(() => {
    setOpenPages([])
    if (pageRef.current.name === 'work') navigate({ name: 'home' })
  }, [navigate])

  // 로그아웃되면 열어 둔 화면도 닫는다
  const status = state?.auth.status
  useEffect(() => {
    if (status === 'loggedOut') {
      setOpenPages([])
      setPage({ name: 'home' })
    }
  }, [status])

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const mod = IS_MAC ? e.metaKey : e.ctrlKey
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((v) => !v)
      } else if (mod && e.key.toLowerCase() === 'w') {
        if (pageRef.current.name === 'work') {
          e.preventDefault()
          closePage(pageRef.current.key)
        }
      } else if (e.key === 'F5' || (mod && e.key.toLowerCase() === 'r')) {
        e.preventDefault()
        window.dispatchEvent(new Event(REFRESH_EVENT))
      } else if (e.key === 'Escape' && palette) setPalette(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closePage, palette])

  useEffect(
    () =>
      api.onNavigate((name) => {
        if (name === 'settings' || name === 'home' || name === 'menus') navigate({ name } as Page)
      }),
    [navigate]
  )

  const ctx = useMemo<AppCtx | null>(
    () =>
      state && {
        state,
        now,
        page,
        navigate,
        openPages,
        openMenu,
        closePage,
        closeAllPages,
        openExternal: (url) => {
          if (url) void api.openExternal(url)
        },
        toast
      },
    [state, now, page, navigate, openPages, openMenu, closePage, closeAllPages, toast]
  )

  if (!state || !ctx) {
    return (
      <div className="splash">
        <LoaderCircle size={28} className="spin" />
      </div>
    )
  }
  if (state.auth.status !== 'loggedIn') return <LoginScreen state={state} now={now} />

  return (
    <AppContext.Provider value={ctx}>
      <div className="app">
        <TitleBar state={state} now={now} onRefresh={() => window.dispatchEvent(new Event(REFRESH_EVENT))} />
        <div className="body">
          <Sidebar />
          <main className="content" ref={contentRef}>
            <div className="content-inner">
              {page.name === 'home' && <HomePage />}
              {page.name === 'menus' && <MenusPage category={page.category} />}
              {page.name === 'settings' && <SettingsPage />}
              <WorkPage activeKey={page.name === 'work' ? page.key : null} />
            </div>
          </main>
        </div>
        <CommandPalette open={palette} onClose={() => setPalette(false)} />
        <Toasts list={toasts} onClose={(id) => setToasts((l) => l.filter((t) => t.id !== id))} />
        <FocusGlide />
      </div>
    </AppContext.Provider>
  )
}
