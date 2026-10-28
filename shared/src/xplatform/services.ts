/**
 * 종합정보시스템의 서비스 주소 표 (학교 서버의 default_typedef.xml 에 있는 <Services> 를 옮긴 것).
 *
 * 화면 스크립트는 "SvnNexcoreUPJ::standard.xpl" 처럼 접두어::파일 로 서버를 가리키고,
 * 화면 파일은 "upj_ule_tkls::UleTmTblSearch.xfdl" 처럼 가리킨다.
 */

export const SCH_ORIGIN = 'https://st.sch.ac.kr'
export const SCH_WEB_BASE = `${SCH_ORIGIN}/web/`

/** 업무 서버(JSP 서비스) 접두어 → 기본 주소 */
export const SERVICE_TARGETS: Record<string, string> = {
  SvnNexcoreUPJ: `${SCH_WEB_BASE}upj/`, // 학부 학사
  SvnNexcoreGPJ: `${SCH_WEB_BASE}gpj/`, // 대학원
  SvnNexcoreAPJ: `${SCH_WEB_BASE}apj/`, // 행정
  SvnNexcoreRPJ: `${SCH_WEB_BASE}rpj/`, // 연구
  SvnNexcoreTPJ: `${SCH_WEB_BASE}tpj/`, // 학생지원 (생활관·국제교류 등)
  SvnNexcoreIPJ: `${SCH_WEB_BASE}ipj/`,
  SvnNexcoreCPJ: `${SCH_WEB_BASE}cpj/`, // 공통 (로그인·메뉴)
  SvnNexcoreSPJ: `${SCH_ORIGIN}/sugang/`, // 수강신청
  PHTDown: `${SCH_WEB_BASE}cpj/`
}

export const DEFAULT_SERVICE_TARGET = 'SvnNexcoreCPJ::standard.xpl'

/** 화면(.xfdl)·파일 접두어 → 상대 경로 */
const FIXED_FORM_PREFIXES: Record<string, string> = {
  Guide: 'Guide/',
  Css: 'Css/',
  tmpl: 'tmpl/',
  Frame: 'frame/',
  lib: 'lib/',
  NetFUNNELlib: 'NetFUNNELlib/',
  NetFUNNEL: 'NetFUNNEL/'
}

/** "SvnNexcoreUPJ::standard.xpl" → 절대 URL. 접두어가 없으면 공통 서버(cpj)로 본다 */
export function resolveServiceUrl(target: string | undefined): string {
  const t = target && target.trim() ? target.trim() : DEFAULT_SERVICE_TARGET
  const idx = t.indexOf('::')
  if (idx < 0) return SERVICE_TARGETS.SvnNexcoreCPJ + t
  const prefix = t.slice(0, idx)
  const file = t.slice(idx + 2)
  const base = SERVICE_TARGETS[prefix]
  if (!base) throw new Error(`알 수 없는 서비스 접두어: ${prefix}`)
  return base + file
}

/**
 * "upj_ule_tkls::UleTmTblSearch.xfdl" 또는 ("upj_ule_tkls", "UleTmTblSearch.xfdl") → 절대 URL.
 * 접두어 aaa_bbb_ccc 는 ./aaa/bbb/ccc/ 디렉터리를 뜻한다 (typedef 의 규칙)
 */
export function resolveFormUrl(prefixOrRef: string, file?: string): string {
  let prefix = prefixOrRef
  let name = file ?? ''
  if (file === undefined) {
    const idx = prefixOrRef.indexOf('::')
    if (idx < 0) throw new Error(`화면 참조 형식이 아니에요: ${prefixOrRef}`)
    prefix = prefixOrRef.slice(0, idx)
    name = prefixOrRef.slice(idx + 2)
  }
  const q = name.indexOf('xfdl?')
  if (q > 0) name = name.slice(0, q + 4)
  const rel = FIXED_FORM_PREFIXES[prefix] ?? `${prefix.split('_').join('/')}/`
  return SCH_WEB_BASE + rel + name
}

/** 화면 접두어(upj_ule_tkls)가 속한 모듈의 서비스 ("SvnNexcoreUPJ::standard.xpl"). 모르면 undefined */
export function moduleTarget(pgmPath: string | undefined): string | undefined {
  const mod = (pgmPath ?? '').split('_')[0]?.toUpperCase()
  if (!mod || mod === 'FRAME') return undefined
  const key = `SvnNexcore${mod}`
  return SERVICE_TARGETS[key] ? `${key}::standard.xpl` : undefined
}

/** 화면 참조에서 프로그램 ID(파일명에서 확장자를 뗀 것) */
export function programIdOf(fileName: string): string {
  const base = fileName.split('/').pop() ?? fileName
  const q = base.indexOf('?')
  const clean = q >= 0 ? base.slice(0, q) : base
  return clean.replace(/\.xfdl$/i, '')
}

/** 학교 서버 주소인지 (메인 프로세스가 이 주소로만 요청을 보낸다) */
export function isSchUrl(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' && (u.hostname === 'st.sch.ac.kr' || u.hostname.endsWith('.sch.ac.kr'))
  } catch {
    return false
  }
}
