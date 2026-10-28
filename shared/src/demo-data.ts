/**
 * 브라우저 미리보기(npm run web)·테스트용 데모 자료. 실제 학교 서버에 접속하지 않는다.
 * 데모 화면 정의는 실제 .xfdl 과 같은 모양으로 적어 두어 화면 엔진(xfdl/)을 그대로 거친다.
 */
import type { CallOptions, CommonCallOptions } from './xplatform/client'
import { makeDataset, type XpDataset, type XpResponse } from './xplatform/dataset'
import type { MenuNode, MyMenuItem, SessionGlobals, UserInfo } from './infosys/types'
import { buildMenuTree, leafMenus } from './infosys/menu'

export const DEMO_USER: UserInfo = {
  userNo: '900001',
  stdNo: '20261234',
  name: '김순향',
  deptCode: '40105',
  deptName: '컴퓨터소프트웨어공학과',
  divCode: 'C0080003',
  dtlDivCode: 'C0493003',
  empDivCode: '',
  holdOffiStsCode: '1',
  schRegiDivCode: 'U0040001',
  cellPhone: '01012345678',
  email: 'demo@sch.ac.kr',
  language: 'KO',
  fwkKey: 'demo'
}

export const DEMO_GLOBALS: SessionGlobals = {
  userNo: DEMO_USER.userNo,
  userName: DEMO_USER.name,
  stdNo: DEMO_USER.stdNo,
  divCode: DEMO_USER.divCode,
  dtlDivCode: DEMO_USER.dtlDivCode,
  empDivCode: '',
  deptCode: DEMO_USER.deptCode,
  deptName: DEMO_USER.deptName,
  schRegiDivCode: DEMO_USER.schRegiDivCode,
  holdOffiStsCode: '1',
  cellPhone: '01012345678',
  email: 'demo@sch.ac.kr',
  language: 'KO',
  authKey: 'demo',
  transactionUserId: DEMO_USER.userNo,
  ecdKey: 'DEMO-ECD-KEY',
  userIp: '10.0.0.7',
  authUserNo: '',
  authUserName: '',
  ownDeptCode: '',
  ownDeptName: '',
  userDiv: 'U'
}

type Raw = Record<string, string>
const m = (r: Raw): Raw => r

const RAW_MENU: Raw[] = [
  m({ MENU_CD: 'H001', MENU_NM: '학생', MENU_LEVEL: '0', UP_MENU_CD: '', LEAF_YN: 'N', MRK_ORD: '1' }),
  m({ MENU_CD: 'H00101', MENU_NM: '학사정보', MENU_LEVEL: '1', UP_MENU_CD: 'H001', LEAF_YN: 'N', MRK_ORD: '1' }),
  m({ MENU_CD: 'H0010101', MENU_NM: '성적', MENU_LEVEL: '2', UP_MENU_CD: 'H00101', LEAF_YN: 'N', MRK_ORD: '1' }),
  m({ MENU_CD: 'H001010101', MENU_NM: '개인별 누적 성적 조회', MENU_LEVEL: '3', UP_MENU_CD: 'H0010101', LEAF_YN: 'Y', MRK_ORD: '1', PGM_CD: 'H001010101', PGM_PATH_NM: 'upj_urc_sinq', PGM_FILE_NM: 'UrcA100s.xfdl', FULL_PATH_NM: '> 학사정보 > 성적 > 개인별 누적 성적 조회', USE_DIV_CD: 'C0090001', UNIT_AFAR_CD: 'URC' }),
  m({ MENU_CD: 'H001010102', MENU_NM: '성적 열람', MENU_LEVEL: '3', UP_MENU_CD: 'H0010101', LEAF_YN: 'Y', MRK_ORD: '2', PGM_CD: 'H001010102', PGM_PATH_NM: 'upj_urc_sinq', PGM_FILE_NM: 'UrcA200s.xfdl', FULL_PATH_NM: '> 학사정보 > 성적 > 성적 열람' }),
  m({ MENU_CD: 'H0010102', MENU_NM: '수업', MENU_LEVEL: '2', UP_MENU_CD: 'H00101', LEAF_YN: 'N', MRK_ORD: '2' }),
  m({ MENU_CD: 'H001010201', MENU_NM: '개설강좌 조회', MENU_LEVEL: '3', UP_MENU_CD: 'H0010102', LEAF_YN: 'Y', MRK_ORD: '1', PGM_CD: 'H001010201', PGM_PATH_NM: 'upj_ule_tkls', PGM_FILE_NM: 'UleTmTblSearch.xfdl', FULL_PATH_NM: '> 학사정보 > 수업 > 개설강좌 조회' }),
  m({ MENU_CD: 'H001010202', MENU_NM: '강의평가', MENU_LEVEL: '3', UP_MENU_CD: 'H0010102', LEAF_YN: 'Y', MRK_ORD: '2', PGM_CD: 'H001010202', PGM_PATH_NM: 'upj_ule_eval', PGM_FILE_NM: 'UleLectEvalReg__.xfdl', FULL_PATH_NM: '> 학사정보 > 수업 > 강의평가' }),
  m({ MENU_CD: 'H0010103', MENU_NM: '학적', MENU_LEVEL: '2', UP_MENU_CD: 'H00101', LEAF_YN: 'N', MRK_ORD: '3' }),
  m({ MENU_CD: 'H001010301', MENU_NM: '학적사항 조회', MENU_LEVEL: '3', UP_MENU_CD: 'H0010103', LEAF_YN: 'Y', MRK_ORD: '1', PGM_CD: 'H001010301', PGM_PATH_NM: 'upj_usr_sreg', PGM_FILE_NM: 'UsrSchoolRegInq__.xfdl', FULL_PATH_NM: '> 학사정보 > 학적 > 학적사항 조회' }),
  m({ MENU_CD: 'H001010302', MENU_NM: '휴학 신청', MENU_LEVEL: '3', UP_MENU_CD: 'H0010103', LEAF_YN: 'Y', MRK_ORD: '2', PGM_CD: 'H001010302', PGM_PATH_NM: 'upj_usr_chgf', PGM_FILE_NM: 'UsrSchRegChgAplyS01__.xfdl', FULL_PATH_NM: '> 학사정보 > 학적 > 휴학 신청' }),
  m({ MENU_CD: 'H00102', MENU_NM: '등록·장학', MENU_LEVEL: '1', UP_MENU_CD: 'H001', LEAF_YN: 'N', MRK_ORD: '2' }),
  m({ MENU_CD: 'H0010201', MENU_NM: '장학 이력 조회', MENU_LEVEL: '2', UP_MENU_CD: 'H00102', LEAF_YN: 'Y', MRK_ORD: '1', PGM_CD: 'H0010201', PGM_PATH_NM: 'upj_uss_stat', PGM_FILE_NM: 'UssSchoCertPrt__.xfdl', FULL_PATH_NM: '> 등록·장학 > 장학 이력 조회' }),
  m({ MENU_CD: 'H0010202', MENU_NM: '등록금 납부 내역', MENU_LEVEL: '2', UP_MENU_CD: 'H00102', LEAF_YN: 'Y', MRK_ORD: '2', PGM_CD: 'H0010202', PGM_PATH_NM: 'upj_ure_regi', PGM_FILE_NM: 'UreIndiEduPayPaidCert__.xfdl', FULL_PATH_NM: '> 등록·장학 > 등록금 납부 내역' }),
  m({ MENU_CD: 'H00103', MENU_NM: '생활관', MENU_LEVEL: '1', UP_MENU_CD: 'H001', LEAF_YN: 'N', MRK_ORD: '3' }),
  m({ MENU_CD: 'H0010301', MENU_NM: '배정 결과 조회', MENU_LEVEL: '2', UP_MENU_CD: 'H00103', LEAF_YN: 'Y', MRK_ORD: '1', PGM_CD: 'H0010301', PGM_PATH_NM: 'tpj_tdm_asgn', PGM_FILE_NM: 'TdmAsgnResultInq.xfdl', FULL_PATH_NM: '> 생활관 > 배정 결과 조회' }),
  m({ MENU_CD: 'H0010302', MENU_NM: '외박 신청', MENU_LEVEL: '2', UP_MENU_CD: 'H00103', LEAF_YN: 'Y', MRK_ORD: '2', PGM_CD: 'H0010302', PGM_PATH_NM: 'tpj_tdm_slep', PGM_FILE_NM: 'TdmNewSleepOutApply.xfdl', FULL_PATH_NM: '> 생활관 > 외박 신청' }),
  m({ MENU_CD: 'H0010303', MENU_NM: '상벌점 보기', MENU_LEVEL: '2', UP_MENU_CD: 'H00103', LEAF_YN: 'Y', MRK_ORD: '3', PGM_CD: 'H0010303', PGM_PATH_NM: 'tpj_tdm_rwpn', PGM_FILE_NM: 'TdmRewnpunResptView.xfdl', FULL_PATH_NM: '> 생활관 > 상벌점 보기' })
]

export function demoMenuRows(): MenuNode[] {
  return RAW_MENU.map((r) => ({
    code: r.MENU_CD,
    name: r.MENU_NM,
    level: Number(r.MENU_LEVEL),
    upCode: r.UP_MENU_CD,
    leaf: r.LEAF_YN === 'Y',
    order: Number(r.MRK_ORD),
    pgmCode: r.PGM_CD,
    pgmPath: r.PGM_PATH_NM,
    pgmFile: r.PGM_FILE_NM,
    fullPath: r.FULL_PATH_NM,
    useDivCode: r.USE_DIV_CD,
    unitAfarCode: r.UNIT_AFAR_CD,
    children: []
  }))
}

export function demoMenu(): { tree: MenuNode[]; top: MenuNode[]; leaves: MenuNode[]; myMenu: MyMenuItem[] } {
  const rows = demoMenuRows()
  const top = rows.filter((r) => r.level === 0)
  const tree = buildMenuTree(rows.filter((r) => r.level >= 1))
  const leaves = leafMenus(tree)
  const myMenu: MyMenuItem[] = [
    { pgmCode: 'H001010101', pgmName: '개인별 누적 성적 조회', pgmPath: 'upj_urc_sinq', pgmFile: 'UrcA100s.xfdl', fullPath: '> 학사정보 > 성적 > 개인별 누적 성적 조회' },
    { pgmCode: 'H001010201', pgmName: '개설강좌 조회', pgmPath: 'upj_ule_tkls', pgmFile: 'UleTmTblSearch.xfdl', fullPath: '> 학사정보 > 수업 > 개설강좌 조회' }
  ]
  return { tree, top, leaves, myMenu }
}

/** 실제 화면(UrcA100s 개인별 누적 성적 조회)과 같은 구조의 작은 데모 화면 — 테스트와 미리보기가 쓴다 */
export const DEMO_FORM_GRADES = `<?xml version="1.0" encoding="utf-8"?>
<FDL version="1.5">
  <Form id="DemoGrades" classname="DemoGrades" position="absolute 0 0 1060 732" titletext="개인별 누적 성적 조회" oninit="frm_oninit">
    <Layouts>
      <Layout>
        <Static id="Static15" class="sta_WFSA_BG" position2="absolute l:20 r:20 t:7 h:40" positiontype="position2"/>
        <Static id="Static07" text="년도" class="sta_WFSA_labelP" position2="absolute l:44 w:60 t:17 h:20" positiontype="position2"/>
        <Spin id="spYySh" taborder="1" position2="absolute l:104 w:80 t:17 h:20" positiontype="position2" value="2026"/>
        <Static id="Static01" text="학기" class="sta_WFSA_labelP" position2="absolute l:233 w:60 t:17 h:20" positiontype="position2"/>
        <Combo id="cbSmtSh" taborder="2" innerdataset="@DS_SMT" codecolumn="CMN_CD" datacolumn="CMN_NM" position2="absolute l:296 w:120 t:17 h:20" positiontype="position2"/>
        <Static id="Static11" text="학기별 누적 성적" class="sta_WF_subtitle" position2="absolute l:21 w:200 t:62 h:24" positiontype="position2"/>
        <Grid id="gdSmtAccmt" binddataset="DS_SMT_ACCMT" formatid="default" position2="absolute l:20 r:20 t:90 h:200" positiontype="position2" formats="&lt;Formats&gt;&lt;Format id=&quot;default&quot;&gt;&lt;Columns&gt;&lt;Col size=&quot;80&quot;/&gt;&lt;Col size=&quot;60&quot;/&gt;&lt;Col size=&quot;60&quot;/&gt;&lt;/Columns&gt;&lt;Rows&gt;&lt;Row band=&quot;head&quot; size=&quot;24&quot;/&gt;&lt;Row band=&quot;body&quot; size=&quot;24&quot;/&gt;&lt;/Rows&gt;&lt;Band id=&quot;head&quot;&gt;&lt;Cell col=&quot;0&quot; text=&quot;과목명&quot;/&gt;&lt;Cell col=&quot;1&quot; text=&quot;학점&quot;/&gt;&lt;Cell col=&quot;2&quot; text=&quot;성적&quot;/&gt;&lt;/Band&gt;&lt;Band id=&quot;body&quot;&gt;&lt;Cell col=&quot;0&quot; text=&quot;bind:SBJT_NM&quot;/&gt;&lt;Cell col=&quot;1&quot; text=&quot;bind:CDT&quot; style=&quot;align:right;&quot;/&gt;&lt;Cell col=&quot;2&quot; text=&quot;bind:GRADE&quot; style=&quot;align:center;&quot;/&gt;&lt;/Band&gt;&lt;/Format&gt;&lt;/Formats&gt;"/>
        <Static id="Static06" text="누적 성적" class="sta_WF_subtitle" position2="absolute l:21 w:200 t:310 h:24" positiontype="position2"/>
        <Static id="Static09" text="평점" class="sta_WFDA_labelB" position2="absolute l:20 w:80 t:340 h:26" positiontype="position2"/>
        <Edit id="edPct" readonly="true" position2="absolute l:104 w:100 t:343 h:20" positiontype="position2"/>
        <Static id="Static05" text="취득학점" class="sta_WFDA_labelB" position2="absolute l:233 w:80 t:340 h:26" positiontype="position2"/>
        <Edit id="edCdt" readonly="true" position2="absolute l:316 w:100 t:343 h:20" positiontype="position2"/>
        <Static id="Static25" text="※ 상단의 학기별 누적 성적을 클릭하시면 학기별 성적 상세내역이 보여집니다." position2="absolute l:20 w:600 t:380 h:20" positiontype="position2"/>
        <Button id="btnPrint" text="성적표 출력" position2="absolute r:20 w:100 t:62 h:24" positiontype="position2" onclick="btnPrint_onclick"/>
      </Layout>
    </Layouts>
    <Objects>
      <Dataset id="DS_SEARCH"><ColumnInfo><Column id="STD_NO" type="STRING" size="256"/><Column id="YY" type="STRING" size="256"/><Column id="SMT" type="STRING" size="256"/></ColumnInfo></Dataset>
      <Dataset id="DS_SMT_ACCMT"/>
      <Dataset id="DS_STD_INFO"/>
      <Dataset id="DS_YYSMT"/>
      <Dataset id="DS_COMCON">
        <ColumnInfo><Column id="COMPNT_NM" type="STRING" size="256"/><Column id="OUT_DS" type="STRING" size="256"/><Column id="CMN_GRP_CD" type="STRING" size="256"/><Column id="IN_QUERY" type="STRING" size="256"/><Column id="OUT_IDXF" type="STRING" size="256"/></ColumnInfo>
        <Rows><Row><Col id="COMPNT_NM">cbSmtSh</Col><Col id="OUT_DS">DS_SMT</Col><Col id="CMN_GRP_CD">U013</Col><Col id="IN_QUERY"/><Col id="OUT_IDXF"/></Row></Rows>
      </Dataset>
    </Objects>
    <Bind>
      <BindItem id="item0" compid="edPct" propid="value" datasetid="DS_STD_INFO" columnid="PCT"/>
      <BindItem id="item1" compid="edCdt" propid="value" datasetid="DS_STD_INFO" columnid="CDT"/>
    </Bind>
    <Script type="xscript4.0"><![CDATA[
/************************************************************************************************
 * 01. 업무구분 : 성적
 * 03. 화면 설명 : 개인별 성적누계
 ************************************************************************************************/
include "lib::common_script.xjs";
var serviceTarget = "SvnNexcoreUPJ::standard.xpl";
function frm_oninit(obj:Form, e:InitEventInfo) { gfn_FormSetEnv(obj); }
function gfn_SetCSCallBack(sSvcId, nErrorCode, sErrorMsg) {
  if (sSvcId == "SEARCH_COMCON") { fn_GetNowYySmt("C0100002", "ULE"); }
}
function fn_GetNowYySmt(strAfarProcTermCd, strUnitAfarCd) {
  DS_SEARCH_YYSMT.clearData(); DS_SEARCH_YYSMT.addRow();
  DS_SEARCH_YYSMT.setColumn(0, "AFAR_PROC_TERM_CD", strAfarProcTermCd);
  DS_SEARCH_YYSMT.setColumn(0, "UNIT_AFAR_CD", strUnitAfarCd);
  DS_SEARCH_YYSMT.setColumn(0, "DEFAULT_YN", "Y");
  var trID = "UCMCOM_dGetNowYySmt";
  gfn_Transaction("GET_NOW_YY_SMT", serviceTarget, "ncFieldMap=DS_SEARCH_YYSMT", "DS_YYSMT=ncFieldMap", "ncTrId=" + trID, "fn_CallBack");
}
function cfn_searchClick(obj:Button, e:ClickEventInfo) { fn_Search(); }
function fn_Search() {
  DS_SEARCH.clearData(); DS_SEARCH.addRow();
  DS_SEARCH.setColumn(0, "STD_NO", gv_UserEmpStdNo);
  DS_SEARCH.setColumn(0, "YY", spYySh.value);
  DS_SEARCH.setColumn(0, "SMT", cbSmtSh.value);
  var trID = "URCSINQ_pSearchDemo";
  gfn_Transaction("SEARCH", serviceTarget, "ncFieldMap=DS_SEARCH", "DS_STD_INFO=RS_STD_INFO DS_SMT_ACCMT=RS_SMT_ACCMT", "ncTrId=" + trID, "fn_CallBack");
}
function fn_CallBack(sSvcId, nErrorCode, sErrorMsg) {
  if (nErrorCode < 0) { gfn_MsgManage(sErrorMsg, "E"); return; }
  switch (sSvcId) {
    case "GET_NOW_YY_SMT" : spYySh.value = DS_YYSMT.getColumn(0, "YY"); cbSmtSh.value = DS_YYSMT.getColumn(0, "SMT"); break;
    case "SEARCH" : break;
  }
}
function btnPrint_onclick(obj:Button, e:ClickEventInfo) { gfn_MsgAlert("출력"); }
]]></Script>
  </Form>
</FDL>`

const ok = (datasets: XpDataset[], msg = '조회가 완료되었습니다.'): XpResponse => ({
  params: { ncMsgId: 'MSGI0001', ncMsg: msg, ncMsgFlag: 'OK', ErrorCode: '0', ErrMsg: 'OK' },
  datasets: Object.fromEntries(datasets.map((d) => [d.id, d])),
  errorCode: 0,
  errorMsg: 'OK',
  msgId: 'MSGI0001',
  msg,
  msgFlag: 'OK'
})

/** 미리보기에서 실제 화면 파일을 열 때 가짜 행을 만들 수 있게, 화면이 정의한 데이터셋의 컬럼 (클라이언트 이름 → 컬럼) */
export const demoFormColumns: Record<string, string[]> = {}

/** 컬럼 이름 모양에 맞춘 그럴듯한 값 */
function fakeValue(col: string, i: number): string {
  if (/_YN$/.test(col)) return i % 2 ? 'N' : 'Y'
  if (/(_DT|_DATE|DT_TM|_YMD|_DAY)$/.test(col)) return `2026102${i % 8}`
  if (/^(YY|YEAR|ENTN_YY)$/.test(col)) return '2026'
  if (/_NO$/.test(col)) return String(20260100 + i)
  if (/^F_ID$/.test(col)) return 'default'
  if (/(CDT|SCO|CNT|AMT|NUM|TOT|SUM|RATE|PCT|SCORE|POINT|HR|TM|SHYR|GRADE_MRKS)$/.test(col)) return String((i + 1) * 3)
  return `${col.toLowerCase().replace(/_/g, ' ')} ${i + 1}`
}

/** 화면이 정의한 컬럼으로 만든 가짜 데이터셋 (컬럼을 모르면 공통코드 모양) */
export function fakeDataset(server: string, client: string, n = 3): XpDataset {
  const cols = demoFormColumns[client] ?? ['CMN_CD', 'CMN_NM']
  const rows = Array.from({ length: n }, (_, i) => Object.fromEntries(cols.map((c) => [c, fakeValue(c, i)])))
  return makeDataset(server, rows, cols)
}

/** 데모 서버: 처리 ID 별 가짜 응답 */
export function demoTransaction(opts: CallOptions): XpResponse {
  switch (opts.trId) {
    case 'COMCODE_pSearchCmnCode': {
      const req = opts.datasets?.find((d) => d.id === 'DS_COMCON')
      const out: XpDataset[] = []
      for (const r of req?.rows ?? []) {
        out.push(
          makeDataset(r.OUT_DS, [
            { CMN_CD: 'U0130001', CMN_NM: '1학기' },
            { CMN_CD: 'U0130002', CMN_NM: '여름학기' },
            { CMN_CD: 'U0130003', CMN_NM: '2학기' },
            { CMN_CD: 'U0130004', CMN_NM: '겨울학기' }
          ])
        )
      }
      return ok(out)
    }
    case 'UCMCOM_dGetNowYySmt':
      return ok([makeDataset('ncFieldMap', [{ YY: '2026', SMT: 'U0130003', SMT_NM: '2학기' }])])
    case 'URCSINQ_pSearchDemo':
    case 'URCSINQ_pSearchUrcSngjInq':
      return ok([
        makeDataset('RS_STD_INFO', [{ PCT: '3.87', CDT: '96', UNIV: '공과대학', SUST: '컴퓨터소프트웨어공학과', SHYR: '3' }]),
        makeDataset('RS_SMT_ACCMT', [
          { SBJT_NM: '자료구조', CDT: '3', GRADE: 'A+', YY: '2026', SMT: 'U0130003' },
          { SBJT_NM: '운영체제', CDT: '3', GRADE: 'A0', YY: '2026', SMT: 'U0130003' },
          { SBJT_NM: '확률과 통계', CDT: '3', GRADE: 'B+', YY: '2026', SMT: 'U0130003' },
          { SBJT_NM: '캡스톤디자인(융합SW프로젝트)', CDT: '3', GRADE: 'A+', YY: '2026', SMT: 'U0130003' },
          { SBJT_NM: '데이터베이스', CDT: '3', GRADE: 'A0', YY: '2026', SMT: 'U0130003' }
        ])
      ])
    case 'COMFRAME_pSearchGongjiTmp':
      return ok([
        makeDataset('RS_GONGJI_TMP_LIST', [
          { TITLE: '2026학년도 2학기 수강신청 정정 기간 안내', REG_DT: '20261020' },
          { TITLE: '종합정보시스템 점검 안내 (11/2 02:00~06:00)', REG_DT: '20261027' },
          { TITLE: '국가장학금 2차 신청 안내', REG_DT: '20261015' }
        ])
      ])
    case 'COMFRAME_pSearchMainCalendar':
      return ok([
        makeDataset('RS_CALENDAR_LIST', [
          { CAL_DATE: '03', CAL_DIV: 'H' },
          { CAL_DATE: '09', CAL_DIV: 'H' },
          { CAL_DATE: '20', CAL_DIV: 'I' },
          { CAL_DATE: '27', CAL_DIV: 'I' }
        ]),
        makeDataset('RS_CALENDAR_CONTENT_LIST', [
          { CAL_DATE: '20', CAL_DIV: 'I', CAL_CONTENTS: '중간고사 기간 (10.20 ~ 10.24)' },
          { CAL_DATE: '27', CAL_DIV: 'I', CAL_CONTENTS: '수강 철회 신청 마감' },
          { CAL_DATE: '03', CAL_DIV: 'H', CAL_CONTENTS: '개천절' },
          { CAL_DATE: '09', CAL_DIV: 'H', CAL_CONTENTS: '한글날' }
        ])
      ])
    case 'COMFRAME_dAllowIpYn':
      return ok([makeDataset('RS_ALLOW_INFO', [{ ALLOW_YN: 'Y', PGM_CD: opts.params?.MENU_CD ?? '' }])])
    default: {
      // 실제 화면 파일로 미리보기할 때: 화면이 기대하는 데이터셋을 가짜 행으로
      const outs = Object.entries(opts.outputs ?? {})
      if (outs.length) return ok(outs.map(([server, client]) => fakeDataset(server, client)))
      return ok([], '데모에는 이 요청의 자료가 없어요.')
    }
  }
}

export function demoCommonTransaction(opts: CommonCallOptions): XpResponse {
  const out: XpDataset[] = []
  for (const name of Object.keys(opts.outputs ?? {})) {
    if (demoFormColumns[name]) {
      out.push(fakeDataset(name, name))
      continue
    }
    out.push(
      makeDataset(name, [
        { CORS_NO: '10231', SBJT_KOR_NM: '자료구조', CDT: '3', EMP_NM: '홍교수', DAY_NM: '월', START_LTTM: '3', LECT_ROOM_NM: '공학관 301' },
        { CORS_NO: '10404', SBJT_KOR_NM: '운영체제', CDT: '3', EMP_NM: '김교수', DAY_NM: '화', START_LTTM: '5', LECT_ROOM_NM: '공학관 405' }
      ])
    )
  }
  return ok(out)
}
