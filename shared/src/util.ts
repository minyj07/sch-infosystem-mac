/** 작은 도우미들 (데스크톱·모바일 공용) */

export function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message
  if (typeof e === 'string') return e
  try {
    return JSON.stringify(e)
  } catch {
    return String(e)
  }
}

/** 'Y'/'1'/'true' 를 참으로 */
export function yn(v: string | undefined | null): boolean {
  if (!v) return false
  const s = v.trim().toUpperCase()
  return s === 'Y' || s === '1' || s === 'TRUE'
}

/** 빈 값이면 undefined */
export function opt(v: string | undefined | null): string | undefined {
  return v && v.trim() ? v : undefined
}

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

/** 같은 키로 동시에 부르면 하나만 돈다 (중복 요청 합치기) */
export class Once<T> {
  private pending = new Map<string, Promise<T>>()
  run(key: string, fn: () => Promise<T>): Promise<T> {
    const cur = this.pending.get(key)
    if (cur) return cur
    const p = fn().finally(() => {
      this.pending.delete(key)
    })
    this.pending.set(key, p)
    return p
  }
}

/** 문자열 안의 한글·숫자만 남긴 검색 키 (띄어쓰기·기호 무시) */
export function searchKey(s: string): string {
  return s.toLowerCase().replace(/[\s\-_()\[\]·.,/]/g, '')
}
