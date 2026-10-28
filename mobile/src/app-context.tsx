/** 화면 공용 상태: 앱 상태 + 화면 이동 + 지금 시각 (LMS Dash mobile 의 app-context.tsx 와 같은 틀) */
import { createContext, useContext } from 'react'
import type { MenuNode } from '@shared/infosys/types'
import type { AppState, Controller } from './controller'

export type Tab = 'home' | 'menus' | 'settings'

export type Route =
  /** 자동 변환 화면 (메뉴의 화면 하나) */
  | { name: 'form'; menu: MenuNode }
  /** 설정 → 정보 → 오픈소스 라이선스 */
  | { name: 'licenses' }

export interface AppContextValue {
  state: AppState
  now: number
  ctl: Controller
  tab: Tab
  /** 탭으로 가기. category: 전체 메뉴 탭을 그 분류로 */
  setTab: (tab: Tab, category?: string) => void
  /** 전체 메뉴 탭이 보여 줄 분류 (setTab 으로 정한 것) 와 그때마다 바뀌는 번호 */
  menusCategory: string | null
  menusCategorySeq: number
  push: (route: Route) => void
  back: () => void
  /** 메뉴를 연다 (허용 검사 → 접근 이력 → 화면 쌓기). 열 수 없으면 알림 */
  openMenu: (menu: MenuNode) => Promise<void>
  /** 알림 띠 (오류 등) */
  toast: (message: string, tone?: 'info' | 'error') => void
}

/**
 * 화면이 먼저 처리할 Android 뒤로 가기 (예: 열린 고르기 창 닫기).
 * true 를 돌려주면 처리한 것 — 아니면 앱이 화면을 닫는다
 */
export const backInterceptors: (() => boolean)[] = []

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp(): AppContextValue {
  const v = useContext(AppContext)
  if (!v) throw new Error('AppContext 없음')
  return v
}
