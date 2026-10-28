import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { analyzeScript, callbackBranch, tokenize } from '@shared/xfdl/analyze'
import { buildPageSpec } from '@shared/xfdl/layout'
import { flattenComponents, parsePosition, parseXfdl } from '@shared/xfdl/parse'
import { buildInputDataset, resolveValue, type PageContext } from '@shared/xfdl/runtime'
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
