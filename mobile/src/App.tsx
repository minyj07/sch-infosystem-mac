/**
 * 앱 뼈대 (LMS Dash mobile/src/App.tsx 와 같은 방식): 탭(홈·전체 메뉴·설정) + 그 위에 쌓이는 화면(자동 변환 화면 …).
 * Expo Router 를 쓰지 않고 상태로 직접 관리한다 — 화면이 적고 Android 뒤로 가기를 직접 제어하려고.
 * 화면 바꾸기는 usePageSlide (옛 화면과 새 화면이 붙은 채 가로로 같이 넘어간다, MOTION.md)
 */
import { StatusBar } from 'expo-status-bar'
import { Activity, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Animated, AppState as RNAppState, BackHandler, Platform, Pressable, StyleSheet, Text, View, useColorScheme, type LayoutRectangle } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import type { MenuNode } from '@shared/infosys/types'
import { AppContext, backInterceptors, type AppContextValue, type Route, type Tab } from './app-context'
import { createDeviceBackend } from './backend'
import { Controller } from './controller'
import { createDemoBackend } from './demo-backend'
import { TabGlide, pillAround, usePageSlide, type SlideDir } from './motion'
import { FormScreen } from './screens/FormScreen'
import { Home } from './screens/Home'
import { Licenses } from './screens/Licenses'
import { Login } from './screens/Login'
import { Menus } from './screens/Menus'
import { Settings } from './screens/Settings'
import { DARK, LIGHT, ThemeContext } from './theme'
import { Icon, Loading, type IconName } from './ui/components'

const controller = new Controller(Platform.OS === 'web' ? createDemoBackend() : createDeviceBackend())

const TABS: { key: Tab; label: string; icon: IconName; iconActive: IconName }[] = [
  { key: 'home', label: '홈', icon: 'home-outline', iconActive: 'home' },
  { key: 'menus', label: '전체 메뉴', icon: 'grid-outline', iconActive: 'grid' },
  { key: 'settings', label: '설정', icon: 'settings-outline', iconActive: 'settings' }
]

/** 탭 칸 안에서 아이콘 가운데의 높이 (st.tab 의 위 여백 2 + 아이콘 22 의 절반) — 선택 표시 알약이 아이콘을 감싼다 */
const TAB_ICON_CENTER = 13

const sameLayout = (a: LayoutRectangle | undefined, b: LayoutRectangle): boolean =>
  !!a && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5

/** 화면(층)의 key — 탭은 'tab:home', 쌓인 화면은 쌓을 때 붙인 번호로 ('route:3'). 뒤로 가서 빠지는 화면도 같은 key 로 계속 그린다 */
const tabKey = (t: Tab): string => `tab:${t}`
const tabOrder = (key: string): number => TABS.findIndex((t) => tabKey(t.key) === key)
const routeIds = new WeakMap<Route, number>()
let lastRouteId = 0
function routeKey(r: Route): string {
  let id = routeIds.get(r)
  if (id === undefined) {
    id = ++lastRouteId
    routeIds.set(r, id)
  }
  return `route:${id}`
}

/** 1분마다 '지금'을 갱신 (인사말 등) — 세션 남은 시간은 SessionPill 이 혼자 1초마다 센다 */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(t)
  }, [])
  return now
}

function RouteView({ route }: { route: Route }): ReactNode {
  switch (route.name) {
    case 'form':
      return <FormScreen menu={route.menu} />
    case 'licenses':
      return <Licenses />
  }
}

function TabView({ tab }: { tab: Tab }): ReactNode {
  switch (tab) {
    case 'home':
      return <Home />
    case 'menus':
      return <Menus />
    case 'settings':
      return <Settings />
  }
}

interface Toast {
  id: number
  message: string
  tone: 'info' | 'error'
}

function Toasts({ list, palette }: { list: Toast[]; palette: typeof LIGHT }): ReactNode {
  if (!list.length) return null
  return (
    <View style={st.toasts} pointerEvents="none">
      {list.map((t) => (
        <View key={t.id} style={[st.toast, { backgroundColor: t.tone === 'error' ? palette.critical : palette.text }]}>
          <Text style={{ color: t.tone === 'error' ? '#fff' : palette.bg, fontSize: 13.5, lineHeight: 19 }}>{t.message}</Text>
        </View>
      ))}
    </View>
  )
}

function Main(): ReactNode {
  const state = useSyncExternalStore(controller.subscribe, controller.getState)
  const now = useNow()
  const scheme = useColorScheme()
  const palette = state.settings.theme === 'dark' || (state.settings.theme === 'system' && scheme === 'dark') ? DARK : LIGHT
  const [tab, setTabState] = useState<Tab>('home')
  /** 들러 본 탭 — 다른 탭에 다녀와도 검색어·펼침·스크롤이 그대로 남게 계속 띄워 둔다 (보이지 않는 탭은 Activity 로 숨김) */
  const [visited, setVisited] = useState<ReadonlySet<Tab>>(() => new Set<Tab>(['home']))
  const [menusRequest, setMenusRequest] = useState<{ category: string | null; seq: number }>({ category: null, seq: 0 })
  const [stack, setStack] = useState<Route[]>([])
  /** 뒤로 가서 빠지는 중인 화면들 — 다 빠질 때까지 그대로 그린다 */
  const [leaving, setLeaving] = useState<readonly Route[]>([])
  const slide = usePageSlide(() => setLeaving([]))
  const startSlide = slide.start
  const topKey = stack.length ? routeKey(stack[stack.length - 1]) : tabKey(tab)
  const shown = useRef({ key: topKey, tab, stack })
  useLayoutEffect(() => {
    shown.current = { key: topKey, tab, stack }
  })
  const [tabCells, setTabCells] = useState<Partial<Record<Tab, LayoutRectangle>>>({})
  const [toasts, setToasts] = useState<Toast[]>([])
  const toastSeq = useRef(0)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    void controller.start()
  }, [])

  // 앱이 다시 화면에 나오면: 세션 시간이 지났으면 끝내고 다시 로그인
  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (s) => {
      if (s === 'active') void controller.onForeground()
    })
    return () => sub.remove()
  }, [])

  const toast = useCallback((message: string, tone: 'info' | 'error' = 'info') => {
    const id = ++toastSeq.current
    setToasts((l) => [...l.slice(-2), { id, message, tone }])
    setTimeout(() => setToasts((l) => l.filter((t) => t.id !== id)), tone === 'error' ? 6000 : 3500)
  }, [])

  // 화면들은 옆으로 나란히 있다: 아래 탭은 탭 순서대로, 새 화면은 오른쪽에서, 뒤로 가면 왼쪽에서
  const setTab = useCallback(
    (t: Tab, category?: string) => {
      const { key: from, stack: s } = shown.current
      const to = tabKey(t)
      const dir: SlideDir = s.length > 0 || tabOrder(to) < tabOrder(from) ? -1 : 1
      const top = s.at(-1)
      if (startSlide(from, to, dir) && top) setLeaving((l) => [...l, top])
      setStack([])
      setTabState(t)
      setVisited((v) => (v.has(t) ? v : new Set([...v, t])))
      if (t === 'menus' && category !== undefined) setMenusRequest((r) => ({ category, seq: r.seq + 1 }))
    },
    [startSlide]
  )
  const push = useCallback(
    (r: Route) => {
      const entry = { ...r }
      startSlide(shown.current.key, routeKey(entry), 1)
      setStack((s) => [...s, entry])
    },
    [startSlide]
  )
  const back = useCallback(() => {
    const { key: from, tab: t, stack: s } = shown.current
    const top = s.at(-1)
    if (top && startSlide(from, s.length > 1 ? routeKey(s[s.length - 2]) : tabKey(t), -1)) setLeaving((l) => [...l, top])
    setStack((cur) => cur.slice(0, -1))
  }, [startSlide])

  const openMenu = useCallback(
    async (menu: MenuNode) => {
      if (!menu.pgmFile || !menu.pgmPath) {
        toast('이 메뉴에는 열 화면이 없어요.', 'error')
        return
      }
      try {
        const allow = await controller.openMenu(menu.code)
        if (!allow.allowed) {
          toast(allow.reason === 'campus-only' ? '교내 전산망에서만 열 수 있는 화면이에요.' : '특정 IP 에서만 열 수 있는 화면이에요.', 'error')
          return
        }
      } catch (e) {
        toast(`화면을 열지 못했어요: ${(e as Error).message}`, 'error')
        return
      }
      push({ name: 'form', menu })
    },
    [push, toast]
  )

  // 로그아웃되면 쌓인 화면도 닫는다
  const loggedIn = state.auth.status === 'loggedIn'
  useEffect(() => {
    if (!loggedIn) {
      setStack([])
      setTabState('home')
    }
  }, [loggedIn])

  // Android 뒤로 가기: 화면 안에서 먼저 → 쌓인 화면 → 홈 탭 → 앱 종료
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      for (let i = backInterceptors.length - 1; i >= 0; i--) if (backInterceptors[i]()) return true
      if (stack.length) {
        back()
        return true
      }
      if (tab !== 'home') {
        setTab('home')
        return true
      }
      return false
    })
    return () => sub.remove()
  }, [stack, tab, back, setTab])

  const ctx = useMemo<AppContextValue>(
    () => ({ state, now, ctl: controller, tab, setTab, menusCategory: menusRequest.category, menusCategorySeq: menusRequest.seq, push, back, openMenu, toast }),
    [state, now, tab, setTab, menusRequest, push, back, openMenu, toast]
  )
  const top = stack.at(-1)
  const modeOf = (key: string): 'visible' | 'hidden' => (key === topKey || slide.moving(key) ? 'visible' : 'hidden')
  const routes = [...stack, ...leaving.filter((r) => !stack.includes(r) && slide.moving(routeKey(r)))]

  let body: ReactNode
  if (!state.ready) body = <Loading />
  else if (!loggedIn) body = <Login state={state} ctl={controller} />
  else
    body = (
      <>
        <View style={st.pages}>
          {TABS.filter((t) => visited.has(t.key)).map((t) => {
            const key = tabKey(t.key)
            return (
              <Activity key={key} mode={modeOf(key)}>
                <Animated.View style={[st.layer, { backgroundColor: palette.bg }, slide.layer(key)]}>
                  <TabView tab={t.key} />
                </Animated.View>
              </Activity>
            )
          })}
          {routes.map((r) => {
            const key = routeKey(r)
            return (
              <Activity key={key} mode={modeOf(key)}>
                <Animated.View style={[st.layer, { backgroundColor: palette.bg }, slide.layer(key)]}>
                  <RouteView route={r} />
                </Animated.View>
              </Activity>
            )
          })}
        </View>
        {!top ? (
          <View style={[st.tabs, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <TabGlide box={tabCells[tab] ? pillAround(tabCells[tab], TAB_ICON_CENTER) : null} color={palette.accentSoft} solidColor={palette.accent} />
            {TABS.map((t) => {
              const active = tab === t.key
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setTab(t.key)}
                  onLayout={(e) => {
                    const l = e.nativeEvent.layout
                    setTabCells((c) => (sameLayout(c[t.key], l) ? c : { ...c, [t.key]: l }))
                  }}
                  style={st.tab}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={t.label}
                >
                  <Icon name={active ? t.iconActive : t.icon} size={22} color={active ? palette.accent : palette.muted} />
                  <Text style={{ fontSize: 11, color: active ? palette.accent : palette.muted, fontWeight: active ? '700' : '500' }}>{t.label}</Text>
                </Pressable>
              )
            })}
          </View>
        ) : null}
      </>
    )

  return (
    <ThemeContext.Provider value={palette}>
      <AppContext.Provider value={ctx}>
        <SafeAreaView style={{ flex: 1, backgroundColor: top ? palette.card : palette.bg }} edges={['top', 'left', 'right', 'bottom']}>
          <StatusBar style={palette.dark ? 'light' : 'dark'} />
          {body}
          <Toasts list={toasts} palette={palette} />
        </SafeAreaView>
      </AppContext.Provider>
    </ThemeContext.Provider>
  )
}

export default function App(): ReactNode {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  )
}

const st = StyleSheet.create({
  pages: { flex: 1, overflow: 'hidden' },
  layer: StyleSheet.absoluteFill,
  tabs: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 6, paddingBottom: 4 },
  tab: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 2, minHeight: 48 },
  toasts: { position: 'absolute', left: 16, right: 16, bottom: 72, gap: 8, alignItems: 'center' },
  toast: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, maxWidth: 480 }
})
