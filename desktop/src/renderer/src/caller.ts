/**
 * 화면(렌더러)에서 쓰는 서버 호출 — 실제 HTTP 는 메인 프로세스가 한다 (IPC).
 * shared/ 의 조회 함수들이 받는 XpCaller 모양을 맞춘다.
 */
import type { TxResult } from '@common/ipc'
import { XpError, XpSessionError, type XpCaller } from '@shared/xplatform/client'
import type { XpResponse } from '@shared/xplatform/dataset'
import { SCH_WEB_BASE } from '@shared/xplatform/services'
import { api } from './api'

function unwrap(r: TxResult): XpResponse {
  if (r.ok) return r.response
  if (r.session) throw new XpSessionError()
  throw new XpError(r.error, r.code ?? -1, r.msgId ?? '')
}

/** https://st.sch.ac.kr/web/upj/ule/tkls/X.xfdl → upj_ule_tkls::X.xfdl */
export function refFromUrl(url: string): string {
  if (!url.startsWith(SCH_WEB_BASE)) throw new Error('학교 화면 주소가 아니에요')
  const rel = url.slice(SCH_WEB_BASE.length)
  const parts = rel.split('/')
  const file = parts.pop() ?? ''
  const prefix = parts[0] === 'frame' ? 'Frame' : parts.join('_')
  return `${prefix}::${file}`
}

export const caller: XpCaller = {
  call: async (opts) => unwrap(await api.transaction(opts)),
  commonCall: async (opts) => unwrap(await api.commonTransaction(opts)),
  fetchText: async (url) => {
    const r = await api.fetchForm(refFromUrl(url))
    if (!r.ok) throw new Error(r.error)
    return r.xml
  }
}
