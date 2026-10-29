/** 한국어 날짜·숫자 표시 (데스크톱·모바일 공용) */

export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']
const pad = (n: number): string => String(n).padStart(2, '0')

export function startOfDay(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function weekday(d: Date): string {
  return WEEKDAYS[d.getDay()]
}

/** "9월 26일 (금)" — 올해가 아니면 연도도 */
export function fmtDate(d: Date, now: number = Date.now()): string {
  const y = d.getFullYear() !== new Date(now).getFullYear() ? `${d.getFullYear()}년 ` : ''
  return `${y}${d.getMonth() + 1}월 ${d.getDate()}일 (${weekday(d)})`
}

export function fmtTime(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** "YYYYMMDD" — 서버가 날짜 파라미터로 받는 모양 */
export function ymd(d: Date = new Date()): string {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
}

/** "YYYYMMDD" · "YYYY-MM-DD" · "YYYY.MM.DD" · "YYYYMMDDHHmmss" 를 Date 로 (아니면 null) */
export function parseServerDate(s: string | undefined | null): Date | null {
  if (!s) return null
  const digits = s.replace(/[^\d]/g, '')
  if (digits.length < 8) return null
  const y = Number(digits.slice(0, 4))
  const m = Number(digits.slice(4, 6))
  const d = Number(digits.slice(6, 8))
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null
  const hh = digits.length >= 10 ? Number(digits.slice(8, 10)) : 0
  const mm = digits.length >= 12 ? Number(digits.slice(10, 12)) : 0
  return new Date(y, m - 1, d, hh, mm)
}

/** 서버 날짜를 "2026-03-02" 로 (읽을 수 없으면 그대로) */
export function fmtServerDate(s: string | undefined | null): string {
  const d = parseServerDate(s)
  if (!d) return s ?? ''
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** "방금 전", "5분 전", "3시간 전", "어제", "9월 3일" */
export function fmtRelative(ts: number, now: number): string {
  const diff = now - ts
  if (diff < MINUTE) return '방금 전'
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}분 전`
  const today = startOfDay(now)
  if (ts >= today) return `${Math.floor(diff / HOUR)}시간 전`
  if (ts >= today - DAY) return '어제'
  if (ts >= today - 6 * DAY) return `${Math.round((today - startOfDay(ts)) / DAY)}일 전`
  return fmtDate(new Date(ts), now).replace(/ \(.\)$/, '')
}

/** 남은 초를 "1:59:30" 또는 "59:30" 으로 */
export function fmtCountdown(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${m}:${pad(r)}`
}

/** 숫자 문자열에 천 단위 쉼표 ("1234567" → "1,234,567"). 숫자가 아니면 그대로 */
export function fmtNumber(s: string | number | undefined | null): string {
  if (s === undefined || s === null || s === '') return ''
  const n = typeof s === 'number' ? s : Number(String(s).replace(/,/g, ''))
  if (!Number.isFinite(n)) return String(s)
  return n.toLocaleString('ko-KR')
}

/** 금액 "1,234,567원" */
export function fmtWon(s: string | number | undefined | null): string {
  const t = fmtNumber(s)
  return t ? `${t}원` : ''
}
