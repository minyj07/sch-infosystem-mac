import { createContext, useContext, useEffect, useState } from 'react'
import type { AppState } from '@common/ipc'
import type { MenuNode } from '@shared/infosys/types'
import { api } from './api'
import type { PageMove } from './motion'

/** 열어 둔 업무 화면 하나 (원래 앱의 MDI 탭) */
export interface OpenPage {
  /** 탭 키 (프로그램 코드 + 열린 순서) */
  key: string
  menu: MenuNode
  openedAt: number
}

export type Page =
  | { name: 'home' }
  /** 전체 메뉴 (카테고리별 화면 목록) */
  | { name: 'menus'; category?: string }
  /** 열어 둔 업무 화면 */
  | { name: 'work'; key: string }
  | { name: 'settings' }

/** 사이드바 차례 — 화면들은 이 차례로 위아래로 나란히 있다 (App 의 화면 바꾸기 방향) */
export const PAGE_ORDER: readonly Page['name'][] = ['home', 'menus', 'work', 'settings']

export interface AppCtx {
  state: AppState
  now: number
  page: Page
  /** 화면 바꾸기 — move 로 움직임을 고른다 (motion.tsx 의 pageTransition) */
  navigate: (page: Page, move?: PageMove) => void
  /** 열어 둔 업무 화면들 */
  openPages: OpenPage[]
  /** 메뉴를 연다 (허용 검사 → 탭 추가 → 이동). 이미 열려 있으면 그 탭으로 */
  openMenu: (menu: MenuNode, move?: PageMove) => Promise<void>
  closePage: (key: string) => void
  closeAllPages: () => void
  openExternal: (url: string | null | undefined) => void
  /** 알림 띠 (오류 등) */
  toast: (message: string, tone?: 'info' | 'error') => void
}

export const AppContext = createContext<AppCtx | null>(null)

export function useApp(): AppCtx {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('AppContext 가 없습니다')
  return ctx
}

export function useAppState(): AppState | null {
  const [state, setState] = useState<AppState | null>(null)
  useEffect(() => {
    let alive = true
    void api.getState().then((s) => alive && setState(s))
    const off = api.onState(setState)
    return () => {
      alive = false
      off()
    }
  }, [])
  return state
}

/** 남은 시간 표시가 계속 갱신되도록 주기적으로 현재 시각을 바꾼다 */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs)
    const onVisible = (): void => {
      if (document.visibilityState === 'visible') setNow(Date.now())
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [intervalMs])
  return now
}
