import { app } from 'electron'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/*
 * 로그는 모아 두었다가 파일 전체를 새로 써서 바꿔 끼운다 (임시 파일 → 이름 바꾸기).
 * 일부 PC 에서 탐색기로 실행한 앱의 이어 쓰기(append)가 오류 없이 사라지는 현상이 있어,
 * 설정·캐시 파일과 같은 방식으로 기록한다.
 */

const MAX_BYTES = 1_000_000
const KEEP_BYTES = 500_000

let file: string | null = null
let pending: string[] = []
let flushTimer: NodeJS.Timeout | null = null
let writeErrors = 0
let lastWriteError: string | undefined

/** 진단용: 로그 파일 위치와 기록 실패 횟수 */
export function logHealth(): { file: string | null; writeErrors: number; lastWriteError?: string; pending: number } {
  return { file, writeErrors, lastWriteError, pending: pending.length }
}

function logFile(): string {
  if (!file) {
    const dir = join(app.getPath('userData'), 'logs')
    mkdirSync(dir, { recursive: true })
    file = join(dir, 'main.log')
  }
  return file
}

/** 모아 둔 로그를 파일에 반영 (종료 직전에도 호출) */
export function flushLog(): void {
  if (flushTimer) {
    clearTimeout(flushTimer)
    flushTimer = null
  }
  if (pending.length === 0) return
  try {
    const f = logFile()
    let text = ''
    try {
      text = readFileSync(f, 'utf8')
    } catch {
      /* 첫 기록 */
    }
    text += pending.join('')
    if (text.length > MAX_BYTES) text = text.slice(text.indexOf('\n', text.length - KEEP_BYTES) + 1)
    const tmp = `${f}.tmp`
    writeFileSync(tmp, text, 'utf8')
    renameSync(tmp, f)
    pending = []
  } catch (e) {
    // 로그 기록 실패는 앱 동작에 영향을 주지 않게 무시하되, 진단 정보에 남긴다
    writeErrors++
    lastWriteError = e instanceof Error ? e.message : String(e)
    if (pending.length > 2000) pending = pending.slice(-1000)
  }
}

function fmt(p: unknown): string {
  if (p instanceof Error) return p.stack ?? p.message
  if (typeof p === 'string') return p
  try {
    return JSON.stringify(p)
  } catch {
    return String(p)
  }
}

function write(level: 'INFO' | 'WARN' | 'ERROR', parts: unknown[]): void {
  const line = `[${new Date().toISOString()}] ${level} ${parts.map(fmt).join(' ')}\n`
  if (!app.isPackaged) process.stdout.write(line)
  pending.push(line)
  flushTimer ??= setTimeout(flushLog, 1_500)
}

/** 개인정보(과제 제목 등)는 기록하지 않는다 */
export const logger = {
  info: (...parts: unknown[]): void => write('INFO', parts),
  warn: (...parts: unknown[]): void => write('WARN', parts),
  error: (...parts: unknown[]): void => write('ERROR', parts)
}
