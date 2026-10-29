/**
 * 화면들이 공통으로 쓰는 조회: 공통코드(콤보 목록), 현재 학년도·학기.
 * 원래 앱의 gfn_SetCommSeach(DS_COMCON → COMCODE_pSearchCmnCode) 와 fn_GetNowYySmt 를 옮긴 것
 */
import { makeDataset, oneRow, type XpRow } from '../xplatform/dataset'
import type { XpCaller } from '../xplatform/client'
import type { CodeItem, YearSemester } from './types'

/** 화면의 DS_COMCON 한 줄: 어떤 콤보(component)에 어떤 코드 그룹을 어떤 데이터셋 이름으로 받을지 */
export interface CommonCodeRequest {
  component: string
  outDs: string
  group: string
  inQuery?: string
  /** 'F' 면 맨 앞에 '전체' 빈 항목(CMN_CD=F) 이 붙는다 (서버 동작) */
  outIdxf?: string
}

/** 서버가 돌려준 코드 목록. outDs 이름 → 항목 */
export type CommonCodes = Record<string, CodeItem[]>

export function toCodeItems(rows: XpRow[] | undefined): CodeItem[] {
  return (rows ?? []).map((r) => ({ code: r.CMN_CD ?? r.CODE ?? '', name: r.CMN_NM ?? r.VALUE ?? r.CMN_ALIAS_NM ?? '' }))
}

/** 공통코드 조회 (로그인 없이도 된다 — 2026-10 확인) */
export async function fetchCommonCodes(client: XpCaller, requests: CommonCodeRequest[], language = ''): Promise<CommonCodes> {
  if (requests.length === 0) return {}
  const rows: XpRow[] = requests.map((r) => ({
    COMPNT_NM: r.component,
    OUT_DS: r.outDs,
    CMN_GRP_CD: r.group,
    IN_QUERY: r.inQuery ?? '',
    OUT_IDXF: r.outIdxf ?? ''
  }))
  const res = await client.call({
    trId: 'COMCODE_pSearchCmnCode',
    params: { MULTI_LANG_DIV: language },
    datasets: [makeDataset('DS_COMCON', rows, ['COMPNT_NM', 'OUT_DS', 'CMN_GRP_CD', 'IN_QUERY', 'OUT_IDXF'])]
  })
  const out: CommonCodes = {}
  for (const r of requests) out[r.outDs] = toCodeItems(res.datasets[r.outDs]?.rows)
  return out
}

/**
 * 현재 학년도·학기 (UCMCOM_dGetNowYySmt). 학부 화면은 SvnNexcoreUPJ, 대학원은 GPJ 서버로 묻는다.
 * @param afarProcTermCd 업무처리기간구분 (예: C0100002 = 수강신청?)
 * @param unitAfarCd 단위업무구분 (예: ULE)
 */
export async function fetchNowYearSemester(
  client: XpCaller,
  target: string,
  afarProcTermCd: string,
  unitAfarCd: string,
  defaultYn = 'Y'
): Promise<YearSemester> {
  const res = await client.call({
    trId: 'UCMCOM_dGetNowYySmt',
    target,
    datasets: [oneRow('ncFieldMap', { AFAR_PROC_TERM_CD: afarProcTermCd, UNIT_AFAR_CD: unitAfarCd, DEFAULT_YN: defaultYn })]
  })
  const row = res.datasets.ncFieldMap?.rows[0] ?? Object.values(res.datasets)[0]?.rows[0] ?? {}
  return { yy: row.YY ?? '', smt: row.SMT ?? '', smtName: row.SMT_NM, raw: row }
}
