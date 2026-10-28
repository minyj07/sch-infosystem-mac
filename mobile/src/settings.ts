/** 모바일 앱 설정 (순수 함수 — 테스트 가능). 데스크톱 common/ipc.ts 의 Settings 와 이름을 맞춘다 */

export type ThemeSetting = 'system' | 'light' | 'dark'

/** 첫 실행 안내(비공식 앱·본인 계정·비밀번호 저장)의 버전 — 내용이 크게 바뀌면 올려서 다시 보여 준다 */
export const FIRST_RUN_NOTICE_VERSION = 1

export interface Settings {
  theme: ThemeSetting
  /** 최근 연 화면 (프로그램 코드, 최신이 앞) */
  recent: string[]
  /** 조회 결과 표를 처음에 어떻게 보여 줄지: 카드(한 건이 카드 하나) 또는 표(옆으로 넘기며 보는 원래 모양) */
  gridView: 'cards' | 'table'
  /** 확인한 첫 실행 안내의 버전 (0 = 아직 안 봄) */
  firstRunNoticeSeen: number
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  recent: [],
  gridView: 'cards',
  firstRunNoticeSeen: 0
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const codeList = (v: unknown, max: number): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && /^[A-Za-z0-9_.-]{1,64}$/.test(x)))].slice(0, max) : []

/** 저장된 값(이전 버전 포함)을 믿지 않고 형식을 맞춘다 */
export function sanitizeSettings(raw: unknown): Settings {
  const s = isObj(raw) ? raw : {}
  return {
    theme: s.theme === 'light' || s.theme === 'dark' ? s.theme : 'system',
    recent: codeList(s.recent, 12),
    gridView: s.gridView === 'table' ? 'table' : 'cards',
    firstRunNoticeSeen: typeof s.firstRunNoticeSeen === 'number' && Number.isInteger(s.firstRunNoticeSeen) && s.firstRunNoticeSeen > 0 ? s.firstRunNoticeSeen : 0
  }
}

/** 최근 연 화면 목록에 하나를 맨 앞으로 */
export function pushRecent(recent: string[], code: string, max = 12): string[] {
  return [code, ...recent.filter((c) => c !== code)].slice(0, max)
}
