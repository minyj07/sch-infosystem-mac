/**
 * 종합정보시스템 데이터 모델 (플랫폼 독립 — Electron/Node/DOM API 를 쓰지 않는다. 모바일 앱에서도 재사용).
 * 서버 응답(XPLATFORM 데이터셋)의 대문자 컬럼을 여기 모양으로 옮긴다.
 */

/** 사용자구분 (로그인 화면의 첫 번째 선택) — 학부생 C0080003, 대학원생 C0080004, 교직원 C0080000 … */
export interface UserDivision {
  code: string
  name: string
}

export const USER_DIV = {
  staff: 'C0080000',
  undergraduate: 'C0080003',
  graduate: 'C0080004'
} as const

/** 로그인 응답(login.xpl 의 ncFieldMap)에서 옮긴 사용자 정보 */
export interface UserInfo {
  /** 내부 사용자번호 (gv_UserNo) */
  userNo: string
  /** 학번/사번 (gv_UserEmpStdNo) */
  stdNo: string
  name: string
  engName?: string
  deptCode: string
  deptName: string
  /** 사용자구분코드 (gv_UserDivCd) */
  divCode: string
  /** 사용자상세구분코드 (gv_UserDtlDivCd) */
  dtlDivCode: string
  empDivCode: string
  /** 재직상태코드 ('2' = 퇴직) */
  holdOffiStsCode: string
  /** 학적구분코드 */
  schRegiDivCode: string
  cellPhone?: string
  email?: string
  /** 다국어구분 (gv_Language) */
  language: string
  /** 사용자 고유키 (gv_AuthKey) */
  fwkKey: string
  /** 사용자가 지정한 주 업무 프로그램 (PGM_CD) */
  mainPgmCode?: string
}

/**
 * 화면들이 서버를 부를 때 같이 보내는 전역값 (원래 앱의 gv_*).
 * 로그인 뒤 메인 프로세스가 채우고 화면에도 넘긴다
 */
export interface SessionGlobals {
  userNo: string
  userName: string
  stdNo: string
  divCode: string
  dtlDivCode: string
  empDivCode: string
  deptCode: string
  deptName: string
  schRegiDivCode: string
  holdOffiStsCode: string
  cellPhone: string
  email: string
  language: string
  /** FWK_KEY */
  authKey: string
  /** 실제 로그인한 사람의 사용자번호 (권한 이양과 상관없이) — gv_transactionUserId */
  transactionUserId: string
  /** 로그인 세션 키 (gv_transationEcd) — 조회 조건의 ECD_KEY, 접근 이력에 함께 보낸다 */
  ecdKey: string
  /** 내 PC 의 IP (gv_UserIp) */
  userIp: string
  /** 권한 이양자 (gv_AuthUserNo / gv_AuthUserNm) — 기본은 빈 값 */
  authUserNo: string
  authUserName: string
  ownDeptCode: string
  ownDeptName: string
  /** 사용자가 고른 사용자 역할 (gds_AuthUser 의 USER_DIV) */
  userDiv: string
}

/** 권한 이양을 받은 사용자 목록의 한 줄 (gds_AuthUser) */
export interface AuthUser {
  userDiv: string
  userName: string
  userNo: string
  authUserNo: string
  authUserName: string
  divCode: string
  dtlDivCode: string
  stdNo: string
  deptCode: string
  deptName: string
  ownDeptCode: string
  ownDeptName: string
}

/** 같은 계정으로 다른 곳에서 열려 있는 세션 (로그인 때 알려 준다) */
export interface OtherSession {
  userId: string
  ip: string
  loginAt: string
  active: string
}

/** 메뉴 한 항목 (상단 대분류 ~ 말단 프로그램) */
export interface MenuNode {
  code: string
  name: string
  /** 0 = 상단 대분류, 1~ = 왼쪽 트리 */
  level: number
  upCode: string
  leaf: boolean
  order: number
  /** 말단이면 프로그램 코드·화면 파일 */
  pgmCode?: string
  /** 화면 접두어 (예: upj_ule_tkls) */
  pgmPath?: string
  /** 화면 파일 (예: UleTmTblSearch.xfdl, 인자가 붙기도 한다) */
  pgmFile?: string
  /** "대분류 > 중분류 > 화면" */
  fullPath?: string
  helpPath?: string
  personalInfo?: boolean
  useDivCode?: string
  unitAfarCode?: string
  children: MenuNode[]
}

/** 마이메뉴 한 항목 */
export interface MyMenuItem {
  pgmCode: string
  pgmName: string
  pgmPath?: string
  pgmFile?: string
  fullPath?: string
}

/** 메뉴 열기 허용 여부 (COMFRAME_dAllowIpYn) */
export interface MenuAllow {
  allowed: boolean
  /** C0600002 = 교내 전산망에서만 */
  reason?: 'campus-only' | 'ip-restricted'
  pgmCode: string
}

/** 화면 위 공통 버튼 권한 (RS_PROG_BTN_ROLE_LIST 의 '1' 인 것) */
export interface ButtonRoles {
  search: boolean
  add: boolean
  del: boolean
  save: boolean
  excel: boolean
  print: boolean
  sms: boolean
  mail: boolean
  memo: boolean
  help: boolean
  changeReq: boolean
}

/** 학사 일정 한 줄 (RS_CALENDAR_CONTENT_LIST) */
export interface CalendarEntry {
  /** YYYYMMDD 또는 YYYY-MM-DD 등 서버 표기 그대로 */
  date: string
  div: string
  contents: string
}

/** 홈 공지 한 줄 (RS_GONGJI_TMP_LIST — 서버 컬럼을 그대로 둔다) */
export type NoticeRow = Record<string, string>

/** 공통코드 한 항목 (CMN_CD / CMN_NM) */
export interface CodeItem {
  code: string
  name: string
}

/** 현재 학년도·학기 (UCMCOM_dGetNowYySmt) */
export interface YearSemester {
  yy: string
  smt: string
  smtName?: string
  raw: Record<string, string>
}
