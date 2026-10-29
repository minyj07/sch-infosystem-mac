/**
 * 자동 로그인용 계정 정보 저장 (LMS Dash 와 같은 방식).
 * - 학번/사용자구분(비밀 아님): account.json
 * - 비밀번호: credentials.json — Electron safeStorage(Windows DPAPI · macOS 키체인)로 암호화해서 저장.
 *   같은 운영체제 사용자 계정에서만 복호화할 수 있다.
 */
import { safeStorage } from 'electron'
import { logger } from './log'
import { JsonStore } from './store'

export interface Credentials {
  id: string
  password: string
  divCode: string
}

export interface Account {
  loginId?: string
  divCode?: string
}

const accountStore = new JsonStore<Account>('account.json')
const credentialStore = new JsonStore<{ v: 1; data: string }>('credentials.json')

export function loadAccount(): Account {
  return accountStore.read() ?? {}
}

export function saveAccount(account: Account): void {
  accountStore.write(account)
}

export function hasCredentials(): boolean {
  return !!credentialStore.read()?.data
}

/** 암호화를 쓸 수 없으면 저장하지 않고 false */
export function saveCredentials(c: Credentials): boolean {
  if (!safeStorage.isEncryptionAvailable()) {
    logger.warn('암호화를 사용할 수 없어 비밀번호를 저장하지 않음')
    return false
  }
  const data = safeStorage.encryptString(JSON.stringify({ id: c.id, password: c.password, divCode: c.divCode }))
  credentialStore.write({ v: 1, data: data.toString('base64') })
  return true
}

let readFailed = false

export function loadCredentials(): Credentials | null {
  const stored = credentialStore.read()
  if (!stored?.data || !safeStorage.isEncryptionAvailable()) return null
  try {
    const c = JSON.parse(safeStorage.decryptString(Buffer.from(stored.data, 'base64'))) as Credentials
    return c.id && c.password ? c : null
  } catch {
    // 암호화 키가 바뀐 경우 복호화할 수 없다 → 지우고 다시 로그인하게 한다
    logger.warn('저장된 비밀번호를 읽지 못함 — 삭제')
    credentialStore.clear()
    readFailed = true
    return null
  }
}

/** 직전에 저장된 비밀번호를 읽지 못했는지 (한 번 확인하면 초기화) */
export function takeCredentialReadFailure(): boolean {
  const v = readFailed
  readFailed = false
  return v
}

export function clearCredentials(): void {
  credentialStore.clear()
}
