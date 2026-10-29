/**
 * 종합정보시스템 서버와 대화하는 클라이언트 (플랫폼 독립).
 *
 * 원래 화면들은 공통 함수 gfn_Transaction / gfn_CommTransaction 으로 서버를 부른다.
 * 여기서는 그 두 함수가 만들어 보내는 요청과 똑같은 요청을 만든다. HTTP 는 바깥에서 주입한다
 * (데스크톱: Electron session.fetch, 모바일: RN fetch, 브라우저 미리보기: 데모).
 */
import { buildRequestXml, parseResponseXml, type XpDataset, type XpResponse } from './dataset'
import { resolveServiceUrl } from './services'

export interface XpHttpRequest {
  url: string
  method: 'GET' | 'POST'
  headers?: Record<string, string>
  body?: string
  timeoutMs?: number
}

export interface XpHttpResponse {
  status: number
  body: string
}

export type XpTransport = (req: XpHttpRequest) => Promise<XpHttpResponse>

export class XpError extends Error {
  readonly code: number
  readonly msgId: string
  readonly response?: XpResponse
  constructor(message: string, code: number, msgId = '', response?: XpResponse) {
    super(message)
    this.name = 'XpError'
    this.code = code
    this.msgId = msgId
    this.response = response
  }
}

/** 세션이 끊어졌을 때 (서버가 -666666666 / SESSION ERROR 를 돌려준다) */
export class XpSessionError extends XpError {
  constructor(response?: XpResponse) {
    super('세션이 끊어졌어요. 다시 로그인해 주세요.', -666666666, 'SESSION', response)
    this.name = 'XpSessionError'
  }
}

export class XpTransportError extends Error {
  readonly status?: number
  constructor(message: string, status?: number) {
    super(message)
    this.name = 'XpTransportError'
    this.status = status
  }
}

/** IPC 로 넘길 수 있는 모양 (함수 없음) */
export interface CallOptions {
  /** 처리 ID (ncTrId). 예: COMFRAME_dSearchUserDivCd */
  trId: string
  /** "SvnNexcoreUPJ::standard.xpl" 형태. 생략하면 공통 서버 standard.xpl */
  target?: string
  /** 추가 파라미터 (화면 스크립트의 argument 문자열에서 "KEY=값" 으로 넘기던 것) */
  params?: Record<string, string | undefined>
  /** 보낼 데이터셋. id 는 서버가 받는 이름 (예: ncFieldMap) */
  datasets?: XpDataset[]
  /** 기대하는 응답 데이터셋 (서버 이름 → 클라이언트 이름). 실제 서버 호출에는 보내지 않고, 미리보기(데모)가 가짜 행을 만들 때만 참고한다 */
  outputs?: Record<string, string>
  timeoutMs?: number
}

export interface CommonCallOptions {
  /** 업무 컴포넌트 이름 (ncCompNm). 예: ULETKLS → ncTrId 는 ULETKLS_pExecuteCommonService */
  compNm: string
  target?: string
  /** 조회조건 데이터셋 (ncFieldMap=DS_SEARCH 에 해당). 서버에는 같은 이름으로 전부(:A) 보낸다 */
  search?: XpDataset
  /** 저장용 입력 데이터셋: 클라이언트 이름 → { 서버 서비스 이름, 모드 } */
  inputs?: Record<string, { service: string; mode?: 'A' | 'U' | ''; dataset: XpDataset }>
  /** 출력: 클라이언트 데이터셋 이름 → 서버 쿼리 이름 (예: DS_LIST → DULE_TM_TBL_SEARCH.S_UleTmTblSearch_HTML) */
  outputs?: Record<string, string>
  timeoutMs?: number
}

export const DEFAULT_TIMEOUT_MS = 60_000

/**
 * 서버를 부르는 쪽이 쓰는 최소 인터페이스. 메인 프로세스에서는 XpClient(실제 HTTP),
 * 화면(렌더러)에서는 IPC 로 메인에 넘기는 구현이 이 모양을 맞춘다 — 그래서 infosys/ 의 조회 함수를 양쪽에서 같이 쓴다
 */
export interface XpCaller {
  call(opts: CallOptions): Promise<XpResponse>
  commonCall(opts: CommonCallOptions): Promise<XpResponse>
  fetchText(url: string): Promise<string>
}

export class XpClient implements XpCaller {
  constructor(readonly transport: XpTransport) {}

  /** gfn_Transaction 과 같은 요청. 오류 응답(ErrorCode < 0)은 XpError 로 던진다 */
  async call(opts: CallOptions): Promise<XpResponse> {
    const url = resolveServiceUrl(opts.target)
    const params: Record<string, string> = { ncTrId: opts.trId }
    for (const [k, v] of Object.entries(opts.params ?? {})) params[k] = v ?? ''
    // 원래 클라이언트는 모든 요청 끝에 SCHKEY= 를 붙인다
    if (!('SCHKEY' in params)) params.SCHKEY = ''
    const body = buildRequestXml({ params, datasets: opts.datasets ?? [] })
    const res = await this.transport({
      url,
      method: 'POST',
      headers: { 'Content-Type': 'text/xml; charset=utf-8', Accept: 'text/xml, application/xml' },
      body,
      timeoutMs: opts.timeoutMs ?? DEFAULT_TIMEOUT_MS
    })
    if (res.status !== 200) throw new XpTransportError(`서버가 ${res.status} 응답을 보냈어요 (${opts.trId})`, res.status)
    let parsed: XpResponse
    try {
      parsed = parseResponseXml(res.body)
    } catch (e) {
      throw new XpTransportError(`서버 응답을 읽을 수 없어요 (${opts.trId}): ${(e as Error).message}`)
    }
    if (parsed.errorCode === -666666666 || /SESSION ERROR/i.test(parsed.errorMsg)) throw new XpSessionError(parsed)
    if (parsed.errorCode < 0 || /^(ERROR|FAIL|NG)$/i.test(parsed.msgFlag)) {
      throw new XpError(parsed.msg || parsed.errorMsg || '요청을 처리하지 못했어요.', parsed.errorCode || -1, parsed.msgId, parsed)
    }
    return parsed
  }

  /**
   * gfn_CommTransaction 과 같은 요청.
   * 서버의 공통 서비스(<COMP>_pExecuteCommonService)에 IN_DATASET_LIST / OUT_DATASET_LIST 로
   * 어떤 쿼리를 어떤 데이터셋으로 돌릴지 알려 준다
   */
  commonCall(opts: CommonCallOptions): Promise<XpResponse> {
    return this.call(commonCallToCall(opts))
  }

  /** 화면 정의(.xfdl) 같은 정적 파일 */
  async fetchText(url: string): Promise<string> {
    const res = await this.transport({ url, method: 'GET', timeoutMs: DEFAULT_TIMEOUT_MS })
    if (res.status !== 200) throw new XpTransportError(`파일을 받지 못했어요 (${res.status}): ${url}`, res.status)
    return res.body
  }
}

/** gfn_CommTransaction 의 문자열 조립을 그대로 따라 일반 호출로 바꾼다 */
export function commonCallToCall(opts: CommonCallOptions): CallOptions {
  const datasets: XpDataset[] = []
  let inList = ''
  let searchName = ''
  if (opts.search) {
    searchName = opts.search.id
    datasets.push(opts.search)
  }
  for (const [name, spec] of Object.entries(opts.inputs ?? {})) {
    datasets.push({ ...spec.dataset, id: name })
    inList += `${name}=${spec.service}${spec.mode ? ':' + spec.mode.toLowerCase() : ''} `
  }
  let outList = ''
  for (const [name, service] of Object.entries(opts.outputs ?? {})) {
    outList += `${name}=${service}`
    if (searchName) outList += `(${searchName})`
    outList += ' '
  }
  // 원래 스크립트는 첫 번째 ":a"/":u" 만 지운다 (JS replace 의 동작). 그대로 따른다
  inList = inList.replace(':a', '').replace(':u', '')
  return {
    trId: `${opts.compNm}_pExecuteCommonService`,
    target: opts.target,
    params: { IN_DATASET_LIST: inList, OUT_DATASET_LIST: outList },
    datasets,
    timeoutMs: opts.timeoutMs
  }
}
