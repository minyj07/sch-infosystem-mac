import { app } from 'electron'
import { mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DEFAULT_SETTINGS, type Settings } from '@common/ipc'

/**
 * userData 폴더(%APPDATA%\SCH Info)의 JSON 파일 하나 (LMS Dash 와 같은 방식: 임시 파일 → 이름 바꾸기).
 * 경로는 처음 쓸 때 정한다 — 모듈을 불러올 때 정하면 index.ts 의 app.setPath('userData', …)(진단·테스트용 별도 폴더)보다
 * 먼저 실행되어 실제 앱 폴더의 파일을 건드린다 (2026-10-28 진단 실행이 실제 credentials.json 을 지웠던 원인)
 */
export class JsonStore<T> {
  private readonly name: string
  private path: string | null = null

  constructor(name: string) {
    this.name = name
  }

  get file(): string {
    this.path ??= join(app.getPath('userData'), this.name)
    return this.path
  }

  read(): T | null {
    try {
      return JSON.parse(readFileSync(this.file, 'utf8')) as T
    } catch {
      return null
    }
  }

  write(value: T): void {
    mkdirSync(dirname(this.file), { recursive: true })
    const tmp = `${this.file}.tmp`
    writeFileSync(tmp, JSON.stringify(value), 'utf8')
    renameSync(tmp, this.file)
  }

  clear(): void {
    removeFile(this.file)
  }
}

/** 파일 지우기 (없으면 무시). fs.rmSync 는 일부 Node 24 버전에서 한글 경로에 문제가 있어 unlink 를 쓴다 */
export function removeFile(path: string): void {
  try {
    unlinkSync(path)
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
  }
}

/** 확대 단계: -3(약 58%) ~ 4(약 207%), 0.5 단위 */
export function clampZoom(v: unknown): number {
  const n = Number(v)
  return Number.isFinite(n) ? Math.round(Math.min(4, Math.max(-3, n)) * 2) / 2 : 0
}

const codeList = (v: unknown, max: number): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && /^[A-Za-z0-9_.-]{1,64}$/.test(x)))].slice(0, max) : []

/** 파일에서 읽은 값이나 화면에서 보낸 값을 안전한 설정으로 정리 */
export function sanitizeSettings(input: Partial<Settings> | null | undefined): Settings {
  const s = input ?? {}
  const d = DEFAULT_SETTINGS
  return {
    theme: s.theme === 'light' || s.theme === 'dark' || s.theme === 'system' ? s.theme : d.theme,
    zoomLevel: clampZoom(s.zoomLevel),
    logoutOnClose: typeof s.logoutOnClose === 'boolean' ? s.logoutOnClose : d.logoutOnClose,
    pinned: codeList(s.pinned, 30),
    recent: codeList(s.recent, 12),
    density: s.density === 'compact' ? 'compact' : 'comfortable'
  }
}
