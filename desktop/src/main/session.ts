/**
 * 학교 서버와의 HTTP. 전용 세션 파티션(쿠키 저장소)을 써서 로그인 세션(JSESSIONID 등)을 유지한다.
 * 요청은 학교 서버(st.sch.ac.kr)로만 보낸다.
 */
import { session, type Session } from 'electron'
import { XpClient, type XpTransport } from '@shared/xplatform/client'
import { isSchUrl } from '@shared/xplatform/services'
import { logger } from './log'

export const PARTITION = 'persist:infosys'

export function infosysSession(): Session {
  return session.fromPartition(PARTITION)
}

/** UA 에서 Electron/앱 이름 표시를 빼서 일반 Chrome 처럼 보이게 한다 */
export function chromeLikeUserAgent(ua: string): string {
  return ua.replace(/\s(sch-info|SCH Info|Electron)\/\S+/gi, '')
}

export function setupSession(): void {
  const ses = infosysSession()
  ses.setUserAgent(chromeLikeUserAgent(ses.getUserAgent()))
  ses.setPermissionRequestHandler((_wc, _permission, callback) => callback(false))
}

/** 세션 쿠키로 학교 서버에 요청하는 전송 계층 */
export const sessionTransport: XpTransport = async (req) => {
  if (!isSchUrl(req.url)) throw new Error(`학교 서버가 아닌 주소로는 요청하지 않아요: ${req.url}`)
  const res = await infosysSession().fetch(req.url, {
    method: req.method,
    headers: req.headers,
    body: req.body,
    credentials: 'include',
    cache: 'no-store',
    signal: AbortSignal.timeout(req.timeoutMs ?? 60_000)
  })
  const body = await res.text()
  if (res.status !== 200) logger.warn(`HTTP ${res.status} ${req.url}`)
  return { status: res.status, body }
}

export const client = new XpClient(sessionTransport)

/** 로그아웃: 학교 서버 쿠키·캐시를 모두 지운다 */
export async function clearSession(): Promise<void> {
  const ses = infosysSession()
  await ses.clearStorageData()
  await ses.clearCache()
  await ses.clearAuthCache()
}
