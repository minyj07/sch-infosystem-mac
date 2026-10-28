/**
 * 학교 서버 접속 (실제 기기) — React Native 의 fetch 로 shared/ 의 XpClient 를 돌린다.
 * 로그인 세션 쿠키(JSESSIONID 등)는 기기의 쿠키 저장소(Android OkHttp CookieManager · iOS NSHTTPCookieStorage)에 남아
 * 다음 요청에 실린다. 요청은 학교 서버(*.sch.ac.kr, HTTPS)로만 보낸다.
 */
import * as Network from 'expo-network'
import { Platform } from 'react-native'
import {
  beginLogin,
  checkAuthNumber,
  createAuthNumber,
  endOtherSessions,
  fetchUserDivisions,
  finishLogin,
  releaseSession,
  type AuthCodeResult,
  type LoginInput,
  type LoginSession,
  type LoginStep
} from '@shared/infosys/auth'
import type { SessionGlobals, UserDivision, UserInfo } from '@shared/infosys/types'
import { XpClient, type XpCaller, type XpTransport } from '@shared/xplatform/client'
import { isSchUrl } from '@shared/xplatform/services'

/** 앱이 서버와 하는 일 — 실제 기기는 아래 createDeviceBackend, 웹 미리보기는 demo-backend.ts */
export interface Backend {
  readonly demo: boolean
  /** 서버 호출 (화면의 조회, 메뉴, 홈, 공통코드) */
  readonly caller: XpCaller
  /** 학교 서버로 나갈 때 쓰는 내 기기의 IP (원래 앱은 ExtCommon.dll 로 알아낸다) — 로그인·메뉴 허용 검사에 보낸다 */
  localIp(): Promise<string>
  divisions(ip: string): Promise<UserDivision[]>
  beginLogin(input: LoginInput): Promise<LoginStep>
  finishLogin(input: LoginInput, user: UserInfo): Promise<LoginSession>
  createAuthNumber(p: { userNo: string; ip: string; cellPhone: string }): Promise<void>
  checkAuthNumber(p: { userNo: string; ip: string; code: string }): Promise<AuthCodeResult>
  releaseSession(g: SessionGlobals): Promise<void>
  endOtherSessions(g: SessionGlobals): Promise<void>
  /** 로그아웃: 기기에 남은 학교 서버 쿠키를 지운다 */
  clearSession(): Promise<void>
}

/** 세션 쿠키로 학교 서버에 요청하는 전송 계층 (데스크톱 session.ts 의 sessionTransport 와 같은 역할) */
export const deviceTransport: XpTransport = async (req) => {
  if (!isSchUrl(req.url)) throw new Error(`학교 서버가 아닌 주소로는 요청하지 않아요: ${req.url}`)
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), req.timeoutMs ?? 60_000)
  try {
    const res = await fetch(req.url, {
      method: req.method,
      headers: req.headers,
      body: req.body,
      credentials: 'include',
      cache: 'no-store',
      signal: ctrl.signal
    })
    return { status: res.status, body: await res.text() }
  } finally {
    clearTimeout(timer)
  }
}

export function createDeviceBackend(): Backend {
  const client = new XpClient(deviceTransport)
  return {
    demo: false,
    caller: client,
    async localIp() {
      try {
        const ip = await Network.getIpAddressAsync()
        if (ip && ip !== '0.0.0.0') return ip
      } catch {
        /* 아래 기본값 */
      }
      return '127.0.0.1'
    },
    divisions: (ip) => fetchUserDivisions(client, ip),
    beginLogin: (input) => beginLogin(client, input),
    finishLogin: (input, user) => finishLogin(client, input, user),
    createAuthNumber: (p) => createAuthNumber(client, p),
    checkAuthNumber: (p) => checkAuthNumber(client, p),
    releaseSession: (g) => releaseSession(client, g),
    endOtherSessions: (g) => endOtherSessions(client, g),
    clearSession() {
      if (Platform.OS === 'web') return Promise.resolve()
      return new Promise((resolve) => {
        try {
          // RN 내장 네트워킹 모듈: 기기의 쿠키 저장소를 모두 지운다 (LMS Dash 와 같은 방법)
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          const net = require('react-native/Libraries/Network/RCTNetworking').default as { clearCookies(cb: (ok: boolean) => void): void }
          net.clearCookies(() => resolve())
        } catch {
          resolve()
        }
      })
    }
  }
}
