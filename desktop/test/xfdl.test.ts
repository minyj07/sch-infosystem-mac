import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { analyzeScript, callbackBranch, tokenize } from '@shared/xfdl/analyze'
import { buildPageSpec } from '@shared/xfdl/layout'
import { flattenComponents, headerLabels, parsePosition, parseXfdl } from '@shared/xfdl/parse'
import { applyAfter, buildInputDataset, lookupRef, resolveValue, type PageContext } from '@shared/xfdl/runtime'
import { makeDataset } from '@shared/xplatform/dataset'
import { DEMO_FORM_GRADES } from '@shared/demo-data'
import { makeGlobals, rowToUser } from '@shared/infosys/auth'

const globals = makeGlobals(rowToUser({ USER_NO: '1', USER_NM: '홍길동', EMP_STD_NO: '20261234', USER_DIV_CD: 'C0080003' }), '10.0.0.2', 'ECD', [])
const ctx = (values: Record<string, string> = {}): PageContext => ({
  globals,
  page: { menuCode: 'M1', programId: 'Demo', title: '데모' },
  values,
  datasets: {}
})

describe('위치 읽기', () => {
  it('position2 와 position', () => {
    expect(parsePosition({ positiontype: 'position2', position2: 'absolute l:480 w:82 t:102 h:20' }, 1060, 732)).toMatchObject({ left: 480, width: 82, top: 102, height: 20, right: 562, bottom: 122 })
    expect(parsePosition({ position: 'absolute 213 20 273 43' }, 1060, 732)).toMatchObject({ left: 213, top: 20, right: 273, bottom: 43, width: 60, height: 23 })
    expect(parsePosition({ positiontype: 'position2', position2: 'absolute l:16.89% w:16.04% t:71 h:20' }, 1000, 732)).toMatchObject({ left: 169, width: 160 })
    expect(parsePosition({ positiontype: 'position2', position2: 'absolute l:20 r:20 t:238 b:20' }, 1060, 732)).toMatchObject({ left: 20, right: 1040, width: 1020, bottom: 712 })
  })
})

describe('스크립트 분석', () => {
  it('문자열 연결 토큰', () => {
    expect(tokenize('"ncTrId=" + trID + " STD_NO=" + gv_UserEmpStdNo')).toEqual([
      { kind: 'str', value: 'ncTrId=' },
      { kind: 'ref', value: 'trID' },
      { kind: 'str', value: ' STD_NO=' },
      { kind: 'ref', value: 'gv_UserEmpStdNo' }
    ])
  })
  it('호출·setColumn·콜백 분기를 읽는다', () => {
    const info = analyzeScript(`
      var serviceTarget = "SvnNexcoreUPJ::standard.xpl";
      function cfn_searchClick(obj, e) { fn_Search(); }
      function fn_Search() {
        DS_SEARCH.clearData(); DS_SEARCH.addRow();
        DS_SEARCH.setColumn(0, "STD_NO", gv_UserEmpStdNo); // 학번
        DS_SEARCH.setColumn(0, "YY", spYy.value);
        var trID = "URCSINQ_pSearchUrcSngjInq";
        gfn_Transaction("SEARCH", serviceTarget, "ncFieldMap=DS_SEARCH", "DS_STD_INFO=RS_STD_INFO DS_SMT_ACCMT=RS_SMT_ACCMT", "ncTrId=" + trID + " A=1", "fn_CallBack");
      }
      function fn_CallBack(sSvcId, nErrorCode, sErrorMsg) {
        switch (sSvcId) { case "SEARCH" : fn_Detail(); break; }
      }
      function fn_Detail() { gfn_CommTransaction("SEARCH2", serviceTarget, "ncFieldMap=DS_SEARCH", "DS_LIST=DULE.S_X", "ncCompNm=ULETKLS", "fn_CallBack"); }
    `)
    expect(Object.keys(info.functions)).toEqual(['cfn_searchClick', 'fn_Search', 'fn_CallBack', 'fn_Detail'])
    expect(info.calls.cfn_searchClick).toEqual(['fn_Search'])
    const tx = info.transactions[0]
    expect(tx.svcId).toBe('SEARCH')
    expect(tx.target).toBe('SvnNexcoreUPJ::standard.xpl')
    expect(tx.trId).toBe('URCSINQ_pSearchUrcSngjInq')
    expect(tx.inputs).toEqual([{ server: 'ncFieldMap', client: 'DS_SEARCH', mode: undefined }])
    expect(tx.outputs).toEqual([
      { client: 'DS_STD_INFO', server: 'RS_STD_INFO' },
      { client: 'DS_SMT_ACCMT', server: 'RS_SMT_ACCMT' }
    ])
    expect(info.transactions[1].common).toBe(true)
    expect(info.transactions[1].compNm).toBe('ULETKLS')
    expect(info.setColumns.map((s) => s.column)).toEqual(['STD_NO', 'YY'])
    expect(callbackBranch(info, 'fn_CallBack', 'SEARCH')).toContain('fn_Detail()')
  })
})

describe('화면 명세', () => {
  it('데모 화면: 조회조건·표·조회 계획', () => {
    const form = parseXfdl(DEMO_FORM_GRADES)
    expect(form.id).toBe('DemoGrades')
    const spec = buildPageSpec(form)
    expect(spec.filters.map((f) => `${f.label}:${f.id}`)).toEqual(['년도:spYySh', '학기:cbSmtSh'])
    expect(spec.sections.filter((s) => s.kind === 'grid').map((s) => s.kind === 'grid' && s.columns.map((c) => c.header))).toEqual([['과목명', '학점', '성적']])
    expect(spec.search?.tx.trId).toBe('URCSINQ_pSearchDemo')
    expect(spec.search?.inputs[0].columns.map((c) => `${c.column}=${c.source.kind}`)).toEqual(['STD_NO=global', 'YY=component', 'SMT=component'])
    expect(spec.comcon.map((c) => c.outDs)).toEqual(['DS_SMT'])
    expect(spec.init.map((p) => p.tx.trId)).toEqual(['UCMCOM_dGetNowYySmt'])
    const c = ctx({ spYySh: '2026', cbSmtSh: 'U0130001' })
    expect(resolveValue(spec.search!.inputs[0].columns[0].source, c)).toBe('20261234')
    const ds = buildInputDataset(spec.search!.inputs[0], form, c)
    expect(ds.id).toBe('ncFieldMap')
    expect(ds.rows[0]).toMatchObject({ STD_NO: '20261234', YY: '2026', SMT: 'U0130001' })
    expect(flattenComponents(form.components).length).toBeGreaterThan(5)
  })
})

/** 졸업진도 화면 같은 모양: 자식 <Formats>, 머리글 2줄·본문 4줄 표, 바인딩된 Static, 진행 막대, 행·열 레이블 격자, 콜백 대입 */
const FORM_RICH = `<?xml version="1.0" encoding="utf-8"?>
<FDL version="1.5">
  <Form id="RichDemo" position="absolute 0 0 1060 732" titletext="02.장학이력상세조회">
    <Layouts><Layout>
      <Div id="divMain" position2="absolute l:0 w:1060 t:0 h:732" positiontype="position2"><Layouts><Layout>
        <Static id="st_title" text="학적 기본정보" class="sta_WF_subtitle" position2="absolute l:16 w:192 t:10 h:24" positiontype="position2"/>
        <Static id="st_l1" text="이름" class="sta_WFDA_labelB" position2="absolute l:15 w:70 t:40 h:26" positiontype="position2"/>
        <Static id="st_v1" text="" class="sta_WFDA_B" position2="absolute l:84 w:120 t:40 h:26" positiontype="position2"/>
        <Static id="st_l2" text="" class="sta_WFDA_labelB" position2="absolute l:203 w:70 t:40 h:26" positiontype="position2"/>
        <Static id="st_v2" text="" class="sta_WFDA_B" position2="absolute l:272 w:120 t:40 h:26" positiontype="position2"/>
        <Static id="st_bad" text="" class="sta_WFDA_B" position2="absolute l:400 w:120 t:40 h:26" positiontype="position2"/>
        <Static id="st_rate" text="이수율 (수강신청 포함)" position2="absolute l:600 w:200 t:80 h:20" positiontype="position2"/>
        <Static id="st_lib" text="교양" position2="absolute l:600 w:50 t:110 h:20" positiontype="position2"/>
        <ProgressBar id="pbLib" max="100" min="0" position2="absolute l:660 w:192 t:110 h:20" positiontype="position2"/>
        <Static id="st_pct" text="0%" position2="absolute l:860 w:40 t:110 h:20" positiontype="position2"/>
        <Grid id="gdBasi" binddataset="DS_BASI" position2="absolute l:20 w:500 t:110 h:118" positiontype="position2">
          <Formats><Format id="default">
            <Columns><Column size="120"/><Column size="50"/><Column size="50"/><Column size="0"/></Columns>
            <Rows><Row size="25" band="head"/><Row size="25" band="head"/><Row size="25"/><Row size="25"/></Rows>
            <Band id="head">
              <Cell rowspan="2" text="교육과정이수현황"/><Cell col="1" colspan="2" text="교양"/><Cell col="3" rowspan="2" text="숨김"/>
              <Cell row="1" col="1" text="공통"/><Cell row="1" col="2" text="선택"/>
            </Band>
            <Band id="body">
              <Cell text="이수조건ⓐ"/><Cell col="1" text="bind:CR_LIB_CDT"/><Cell col="2" text="bind:S_LIB_CDT"/><Cell col="3" text="bind:HIDDEN"/>
              <Cell row="1" text="이수학점ⓑ"/><Cell row="1" col="1" text="bind:CCR_LIB_CDT"/><Cell row="1" col="2" text="bind:CS_LIB_CDT"/>
            </Band>
          </Format></Formats>
        </Grid>
        <Static id="st_c1" text="사전교육" class="sta_WFDA_labelB" position2="absolute l:175 w:60 t:300 h:28" positiontype="position2"/>
        <Static id="st_c2" text="평가교육" class="sta_WFDA_labelB" position2="absolute l:234 w:60 t:300 h:28" positiontype="position2"/>
        <Static id="st_r1" text="이수기준" class="sta_WFDA_B" position2="absolute l:26 w:150 t:327 h:28" positiontype="position2"/>
        <Static id="st_r2" text="이수내역" class="sta_WFDA_B" position2="absolute l:26 w:150 t:354 h:28" positiontype="position2"/>
        <Edit id="ed11" readonly="true" position2="absolute l:175 w:60 t:327 h:28" positiontype="position2"/>
        <Edit id="ed12" readonly="true" position2="absolute l:234 w:60 t:327 h:28" positiontype="position2"/>
        <Edit id="ed21" readonly="true" position2="absolute l:175 w:60 t:354 h:28" positiontype="position2"/>
        <Edit id="ed22" readonly="true" position2="absolute l:234 w:60 t:354 h:28" positiontype="position2"/>
        <Static id="st_note" text="※ 실시간 자료가 아닙니다." position2="absolute l:20 w:300 t:400 h:20" positiontype="position2"/>
      </Layout></Layouts></Div>
    </Layout></Layouts>
    <Objects>
      <Dataset id="DS_SEARCH"><ColumnInfo><Column id="STD_NO" type="STRING" size="256"/></ColumnInfo></Dataset>
      <Dataset id="DS_REGI"/><Dataset id="DS_BASI"/><Dataset id="DS_SRST"/>
    </Objects>
    <Bind>
      <BindItem id="i1" compid="divMain.st_v1" propid="text" datasetid="DS_REGI" columnid="NM"/>
      <BindItem id="i2" compid="divMain.st_l2" propid="text" datasetid="DS_REGI" columnid="LABEL1"/>
      <BindItem id="i3" compid="divMain.st_v2" propid="text" datasetid="DS_REGI" columnid="VALUE1"/>
      <BindItem id="i4" compid="divMain.st_bad" propid="text" datasetid="DS_NOPE" columnid="X"/>
      <BindItem id="i5" compid="divMain.pbLib" propid="max" datasetid="DS_BASI" columnid="LIB_CDT"/>
      <BindItem id="i6" compid="divMain.pbLib" propid="pos" datasetid="DS_BASI" columnid="TLIB_CDT"/>
      <BindItem id="i7" compid="divMain.ed11" propid="value" datasetid="DS_SRST" columnid="A1"/>
      <BindItem id="i8" compid="divMain.ed12" propid="value" datasetid="DS_SRST" columnid="A2"/>
      <BindItem id="i9" compid="divMain.ed21" propid="value" datasetid="DS_SRST" columnid="B1"/>
      <BindItem id="i10" compid="divMain.ed22" propid="value" datasetid="DS_SRST" columnid="B2"/>
    </Bind>
    <Script type="xscript4.0"><![CDATA[
      var serviceTarget = "SvnNexcoreUPJ::standard.xpl";
      function frm_onload(obj, e) { fn_Search(); }
      function fn_Search() {
        DS_SEARCH.clearData(); DS_SEARCH.addRow();
        DS_SEARCH.setColumn(0, "STD_NO", gv_UserEmpStdNo);
        gfn_Transaction("SEARCH", serviceTarget, "ncFieldMap=DS_SEARCH", "DS_REGI=RS_REGI DS_BASI=RS_BASI DS_SRST=RS_SRST", "ncTrId=UGSASSM_pSearchStdProc", "fn_SearchCallBack");
      }
      function fn_SearchCallBack(sSvcId, nErrorCode, sErrorMsg) {
        if (nErrorCode < 0) return;
        switch (sSvcId) {
          case "SEARCH" :
            divMain.gdBasi.formatid = DS_REGI.getColumn(0, "F_ID")
            var nLib = toNumber(DS_BASI.getColumn(0, "LIB_CDT"));
            var nLibCom = toNumber(DS_BASI.getColumn(0, "TLIB_CDT"));
            divMain.pbLib.text = nLibCom + " / " + nLib;
            divMain.st_pct.text = Math.floor((nLibCom / nLib) * 100) + "%";
            divMain.st_rate.text = "교육과정 이수율";
            break;
        }
      }
    ]]></Script>
  </Form>
</FDL>`

describe('표 형식·표시 칸·콜백 대입', () => {
  const form = parseXfdl(FORM_RICH)
  const spec = buildPageSpec(form)
  const grid = spec.sections.find((s) => s.kind === 'grid')
  const details = spec.sections.filter((s) => s.kind === 'detail')

  it('자식 <Formats> 의 머리글 2줄·본문 2줄 표를 읽고 숨긴 열을 뺀다', () => {
    expect(grid?.kind === 'grid' && grid.formats[0]).toMatchObject({ id: 'default', colSizes: [120, 50, 50, 0], headRows: 2, bodyRows: 2 })
    const f = grid!.kind === 'grid' ? grid!.formats[0] : undefined
    expect(headerLabels(f!)).toEqual(['교육과정이수현황', '교양 공통', '교양 선택', '숨김'])
    expect(f!.body.filter((c) => c.row === 1).map((c) => c.text ?? c.bind)).toEqual(['이수학점ⓑ', 'CCR_LIB_CDT', 'CS_LIB_CDT'])
    expect(grid!.kind === 'grid' && grid!.columns.map((c) => c.header)).toEqual(['교육과정이수현황', '교양 공통', '교양 선택'])
  })

  it('바인딩된 Static 은 레이블과 함께 표시 칸이 되고, 없는 데이터셋 바인딩은 무시한다', () => {
    const basic = details.find((s) => s.kind === 'detail' && s.title === '학적 기본정보')
    expect(basic).toBeTruthy()
    const fields = basic!.kind === 'detail' ? basic!.fields : []
    expect(fields.map((f) => f.id)).toEqual(['st_v1', 'st_v2'])
    expect(fields[0]).toMatchObject({ label: '이름', display: true, readonly: true, bind: { dataset: 'DS_REGI', column: 'NM' } })
    expect(fields[1].labelBind).toEqual({ dataset: 'DS_REGI', column: 'LABEL1' })
  })

  it('현재값·최댓값이 바인딩된 진행 막대와 그 위의 짧은 글(제목)', () => {
    const rate = details.find((s) => s.kind === 'detail' && s.title === '이수율 (수강신청 포함)')
    expect(rate).toBeTruthy()
    const f = rate!.kind === 'detail' ? rate!.fields[0] : undefined
    expect(f).toMatchObject({ id: 'pbLib', kind: 'progress', label: '교양', bind: { dataset: 'DS_BASI', column: 'TLIB_CDT' }, maxBind: { dataset: 'DS_BASI', column: 'LIB_CDT' } })
  })

  it('행·열 레이블이 있는 칸 격자를 표로 본다', () => {
    const m = details.find((s) => s.kind === 'detail' && s.matrix)
    expect(m?.kind === 'detail' && m.matrix).toMatchObject({ cols: ['사전교육', '평가교육'] })
    const matrix = m!.kind === 'detail' ? m!.matrix! : undefined
    expect(matrix!.rows.map((r) => `${r.label}:${r.cells.map((c) => c?.id).join(',')}`)).toEqual(['이수기준:ed11,ed12', '이수내역:ed21,ed22'])
    expect(matrix!.rows[1].cells[1]?.label).toBe('이수내역 평가교육')
    expect(spec.sections.filter((s) => s.kind === 'text').map((s) => s.kind === 'text' && s.text)).toEqual(['※ 실시간 자료가 아닙니다.'])
  })

  it('콜백이 데이터에서 넣는 값(formatid, 이어 붙인 글)만 흉내 내고 실행한다', () => {
    expect(spec.search?.tx.trId).toBe('UGSASSM_pSearchStdProc')
    const after = spec.search!.after.map((a) => `${a.component}.${a.prop}=${a.source.kind}`)
    expect(after).toEqual(['gdBasi.formatid=dataset', 'pbLib.text=concat'])
    const c = ctx()
    c.datasets.DS_REGI = makeDataset('DS_REGI', [{ F_ID: 'EDU', NM: '홍길동', LABEL1: '학부', VALUE1: '공과대학' }])
    c.datasets.DS_BASI = makeDataset('DS_BASI', [{ LIB_CDT: '30', TLIB_CDT: '21' }])
    applyAfter(spec.search!, c)
    expect(c.props?.gdBasi?.formatid).toBe('EDU')
    expect(c.values.pbLib).toBe('21 / 30')
    expect(lookupRef({ dataset: 'DS_REGI', column: 'NM' }, c)).toBe('홍길동')
  })
})

/** 학교 서버에서 받은 실제 화면 파일로 대량 확인 (SCH_FORMS_DIR 환경 변수가 있을 때만) */
const dir = process.env.SCH_FORMS_DIR
describe.skipIf(!dir || !existsSync(dir))('실제 화면 파일', () => {
  const files: string[] = []
  const walk = (d: string): void => {
    for (const e of readdirSync(d)) {
      const p = join(d, e)
      if (statSync(p).isDirectory()) walk(p)
      else if (e.endsWith('.xfdl')) files.push(p)
    }
  }
  if (dir && existsSync(dir)) walk(dir)

  it(`${files.length}개 화면을 모두 읽고 명세를 만든다`, () => {
    const stats = { forms: 0, withSearch: 0, withGrid: 0, filters: 0, unresolved: 0, failed: [] as string[] }
    const lines: string[] = []
    for (const f of files) {
      try {
        const form = parseXfdl(readFileSync(f, 'utf8'))
        const spec = buildPageSpec(form)
        stats.forms++
        if (spec.search) stats.withSearch++
        if (spec.sections.some((s) => s.kind === 'grid')) stats.withGrid++
        stats.filters += spec.filters.length
        stats.unresolved += spec.unresolved.length
        lines.push(`${form.id.padEnd(34)} filters=${spec.filters.length} grids=${spec.sections.filter((s) => s.kind === 'grid').length} search=${spec.search?.tx.trId ?? '-'} init=${spec.init.length} unresolved=${spec.unresolved.length}`)
      } catch (e) {
        stats.failed.push(`${f}: ${(e as Error).message}`)
      }
    }
    console.log(lines.join('\n'))
    console.log(stats)
    expect(stats.failed).toEqual([])
    expect(stats.forms).toBe(files.length)
  })
})
