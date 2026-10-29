import { describe, expect, it } from 'vitest'
import { child, decodeEntities, descendants, elements, parseXml, textOf } from '@shared/xplatform/xml'
import { buildRequestXml, makeDataset, oneRow, parseResponseXml } from '@shared/xplatform/dataset'
import { commonCallToCall } from '@shared/xplatform/client'
import { isSchUrl, programIdOf, resolveFormUrl, resolveServiceUrl } from '@shared/xplatform/services'

describe('XML 읽기', () => {
  it('요소·속성·텍스트·CDATA·주석을 읽는다', () => {
    const root = parseXml(`<?xml version="1.0"?>\n<!-- c --><a x="1" y='q"'><b>t&amp;x</b><c/><![CDATA[<raw>]]><d:e/></a>`)
    expect(root.name).toBe('a')
    expect(root.attrs).toEqual({ x: '1', y: 'q"' })
    expect(child(root, 'b') && textOf(child(root, 'b')!)).toBe('t&x')
    expect(elements(root).map((e) => e.name)).toEqual(['b', 'c', 'e'])
    expect(root.children.includes('<raw>')).toBe(true)
  })
  it('엔티티', () => {
    expect(decodeEntities('a&#32;b&#x41;&lt;&gt;&quot;&apos;&amp;&zz;')).toBe('a bA<>"\'&&zz;')
  })
  it('짝이 안 맞으면 예외', () => {
    expect(() => parseXml('<a><b></a>')).toThrow()
    expect(() => parseXml('<html><body>login</body></html>').name).not.toThrow()
  })
  it('자손 찾기', () => {
    const root = parseXml('<r><x><y id="1"/><z><y id="2"/></z></x></r>')
    expect(descendants(root, 'y').map((e) => e.attrs.id)).toEqual(['1', '2'])
  })
})

describe('요청 XML', () => {
  it('파라미터와 데이터셋을 XPLATFORM 규격으로 만든다', () => {
    const xml = buildRequestXml({
      params: { ncTrId: 'COMFRAME_dSearchUserDivCd', SCHKEY: '' },
      datasets: [oneRow('ncFieldMap', { USER_IP: '10.0.0.1', NM: 'a<b&c' })]
    })
    expect(xml).toContain('<Root xmlns="http://www.tobesoft.com/platform/dataset" ver="4000">')
    expect(xml).toContain('<Parameter id="ncTrId">COMFRAME_dSearchUserDivCd</Parameter>')
    expect(xml).toContain('<Dataset id="ncFieldMap">')
    expect(xml).toContain('<Column id="USER_IP" type="STRING" size="256"/>')
    expect(xml).toContain('<Col id="NM">a&lt;b&amp;c</Col>')
  })
  it('변경 행 종류와 원본 행', () => {
    const ds = makeDataset('DS_SAVE', [{ A: '1' }, { A: '2' }], ['A'])
    ds.rowTypes = ['insert', 'update']
    ds.orgRows = [undefined, { A: '0' }]
    const xml = buildRequestXml({ params: {}, datasets: [ds] })
    expect(xml).toContain('<Row type="insert"><Col id="A">1</Col></Row>')
    expect(xml).toContain('<Row type="update"><Col id="A">2</Col><OrgRow><Col id="A">0</Col></OrgRow></Row>')
  })
})

describe('응답 XML', () => {
  const sample = `<?xml version="1.0" encoding="UTF-8"?>
<Root xmlns="http://www.tobesoft.com/platform/dataset" ver="5000">
	<Parameters>
		<Parameter id="ncTrId" type="string">COMCODE_pSearchCmnCode</Parameter>
		<Parameter id="ncMsgId" type="string">MSGI0001</Parameter>
		<Parameter id="ncMsg" type="string">조회가&#32;완료되었습니다.</Parameter>
		<Parameter id="ncMsgFlag" type="string">OK</Parameter>
		<Parameter id="ErrorCode" type="string">0</Parameter>
		<Parameter id="ErrMsg" type="string">OK</Parameter>
	</Parameters>
	<Dataset id="DS_SMT">
		<ColumnInfo>
			<Column id="CMN_NM" type="string" size="255"/>
			<Column id="CMN_CD" type="string" size="255"/>
		</ColumnInfo>
		<Rows>
			<Row><Col id="CMN_CD">F</Col></Row>
			<Row><Col id="CMN_NM">1학기</Col><Col id="CMN_CD">U0130001</Col></Row>
		</Rows>
	</Dataset>
</Root>`
  it('파라미터·데이터셋·행을 읽고 빠진 Col 은 빈 문자열', () => {
    const res = parseResponseXml(sample)
    expect(res.errorCode).toBe(0)
    expect(res.msgFlag).toBe('OK')
    expect(res.msg).toBe('조회가 완료되었습니다.')
    expect(res.datasets.DS_SMT.columns.map((c) => c.id)).toEqual(['CMN_NM', 'CMN_CD'])
    expect(res.datasets.DS_SMT.rows).toEqual([
      { CMN_NM: '', CMN_CD: 'F' },
      { CMN_NM: '1학기', CMN_CD: 'U0130001' }
    ])
  })
  it('데이터셋 형식이 아니면 예외', () => {
    expect(() => parseResponseXml('<html><body>login</body></html>')).toThrow()
  })
})

describe('공통 서비스 호출 (gfn_CommTransaction)', () => {
  it('IN/OUT_DATASET_LIST 를 원래 스크립트와 같은 모양으로 만든다', () => {
    const call = commonCallToCall({
      compNm: 'ULETKLS',
      target: 'SvnNexcoreUPJ::standard.xpl',
      search: oneRow('DS_SEARCH', { YY: '2026', SMT: 'U0130001' }),
      outputs: { DS_LIST: 'DULE_TM_TBL_SEARCH.S_UleTmTblSearch_HTML' }
    })
    expect(call.trId).toBe('ULETKLS_pExecuteCommonService')
    expect(call.params).toEqual({ IN_DATASET_LIST: '', OUT_DATASET_LIST: 'DS_LIST=DULE_TM_TBL_SEARCH.S_UleTmTblSearch_HTML(DS_SEARCH) ' })
    expect(call.datasets?.map((d) => d.id)).toEqual(['DS_SEARCH'])
  })
  it('저장 입력은 :u 를 첫 번째만 지운다', () => {
    const ds = oneRow('DS_SBJT_ALL', { A: '1' })
    const call = commonCallToCall({
      compNm: 'URCSINQ',
      inputs: { DS_SBJT_ALL: { service: 'DURC_SINQ_COMSVC.URC_SBJT_AL', mode: 'U', dataset: ds } }
    })
    expect(call.params?.IN_DATASET_LIST).toBe('DS_SBJT_ALL=DURC_SINQ_COMSVC.URC_SBJT_AL ')
  })
})

describe('주소 해석', () => {
  it('서비스 접두어', () => {
    expect(resolveServiceUrl(undefined)).toBe('https://st.sch.ac.kr/web/cpj/standard.xpl')
    expect(resolveServiceUrl('SvnNexcoreUPJ::standard.xpl')).toBe('https://st.sch.ac.kr/web/upj/standard.xpl')
    expect(resolveServiceUrl('SvnNexcoreCPJ::login.xpl')).toBe('https://st.sch.ac.kr/web/cpj/login.xpl')
    expect(resolveServiceUrl('SvnNexcoreSPJ::standard.xpl')).toBe('https://st.sch.ac.kr/sugang/standard.xpl')
  })
  it('화면 접두어', () => {
    expect(resolveFormUrl('upj_ule_tkls::UleTmTblSearch.xfdl')).toBe('https://st.sch.ac.kr/web/upj/ule/tkls/UleTmTblSearch.xfdl')
    expect(resolveFormUrl('Frame::MainPage.xfdl')).toBe('https://st.sch.ac.kr/web/frame/MainPage.xfdl')
    expect(resolveFormUrl('tpj_tdm_aply', 'TdmPassAnnouInq.xfdl?A=1')).toBe('https://st.sch.ac.kr/web/tpj/tdm/aply/TdmPassAnnouInq.xfdl')
    expect(programIdOf('UleTmTblSearch.xfdl?x=1')).toBe('UleTmTblSearch')
  })
  it('학교 서버만', () => {
    expect(isSchUrl('https://st.sch.ac.kr/web/cpj/standard.xpl')).toBe(true)
    expect(isSchUrl('http://st.sch.ac.kr/web/')).toBe(false)
    expect(isSchUrl('https://evil.com/st.sch.ac.kr')).toBe(false)
  })
})
