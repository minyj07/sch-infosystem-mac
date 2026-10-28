/** shared/xfdl/view.ts — 표 형식을 그릴 셀 모형으로, 한 건을 카드 줄로 (데스크톱·모바일 공용) */
import { describe, expect, it } from 'vitest'
import { parseXfdl, flattenComponents, gridFormat } from '@shared/xfdl/parse'
import { makeDataset } from '@shared/xplatform/dataset'
import { cellText, recordLines, tableModel } from '@shared/xfdl/view'

const FORM = `<?xml version="1.0" encoding="utf-8"?>
<FDL version="1.5">
  <Form id="T" position="absolute 0 0 600 400" titletext="표">
    <Layouts><Layout>
      <Grid id="gd" binddataset="DS" formatid="default" position2="absolute l:0 r:0 t:0 h:200" positiontype="position2">
        <Formats>
          <Format id="default">
            <Columns><Column size="40"/><Column size="120"/><Column size="60"/><Column size="0"/><Column size="80"/></Columns>
            <Rows><Row band="head" size="24"/><Row band="head" size="24"/><Row band="body" size="24"/><Row band="body" size="24"/></Rows>
            <Band id="head">
              <Cell col="0" rowspan="2" text="번호"/><Cell col="1" rowspan="2" text="과목"/><Cell col="2" colspan="3" text="학점"/>
              <Cell row="1" col="2" text="이수"/><Cell row="1" col="3" text="숨김"/><Cell row="1" col="4" text="성적"/>
            </Band>
            <Band id="body">
              <Cell col="0" rowspan="2" expr="expr:currow+1"/><Cell col="1" rowspan="2" text="bind:SBJT_NM"/><Cell col="2" text="기준"/><Cell col="3" text="bind:HIDDEN"/><Cell col="4" text="bind:GRADE" style="align:center;"/>
              <Cell row="1" col="2" text="취득"/><Cell row="1" col="3" text="bind:HIDDEN2"/><Cell row="1" col="4" text="bind:CDT"/>
            </Band>
          </Format>
        </Formats>
      </Grid>
    </Layout></Layouts>
    <Objects><Dataset id="DS"/></Objects>
    <Script type="xscript4.0"><![CDATA[ ]]></Script>
  </Form>
</FDL>`

function format() {
  const form = parseXfdl(FORM)
  const grid = flattenComponents(form.components).find((c) => c.comp.type === 'Grid')!.comp
  return gridFormat(grid)!
}

describe('표 → 셀 모형·카드 줄', () => {
  const rows = [
    { SBJT_NM: '자료구조', GRADE: 'A+', CDT: '3', HIDDEN: 'x', HIDDEN2: 'y' },
    { SBJT_NM: '운영체제', GRADE: 'B0', CDT: '3', HIDDEN: 'x', HIDDEN2: 'y' }
  ]
  it('숨긴 열(너비 0)을 빼고 colspan 을 줄이며, 숫자 열은 오른쪽', () => {
    const m = tableModel(format(), rows, {})
    expect(m.columns).toEqual([0, 1, 2, 4])
    expect(m.multi).toBe(true)
    expect(m.head[0].map((c) => [c.cell.text, c.span, c.rowspan])).toEqual([
      ['번호', 1, 2],
      ['과목', 1, 2],
      ['학점', 2, 1]
    ])
    const second = m.body[1].map((c) => [c.kind, c.align])
    expect(second).toEqual([
      ['label', ''],
      ['number', 'right']
    ])
    expect(m.body[0].map((c) => c.kind)).toEqual(['rownum', 'text', 'label', 'text'])
    expect(cellText(m.body[0][0], rows[1], 1)).toBe('2')
    expect(cellText(m.body[0][3], rows[0], 0)).toBe('A+')
  })
  it('카드 줄: 줄 번호와 빈 값은 빼고, 여러 줄 표는 줄 제목을 머리글 앞에 붙인다', () => {
    const f = format()
    const m = tableModel(f, rows, {})
    const lines = recordLines(f, m, rows[0], 0)
    expect(lines.map((l) => [l.label, l.text])).toEqual([
      ['과목', '자료구조'],
      ['기준 · 학점 성적', 'A+'],
      ['취득 · 학점 성적', '3']
    ])
    expect(lines[2].kind).toBe('number')
  })
  it('콤보 열은 코드를 이름으로', () => {
    const f = format()
    f.body[4].combo = { dataset: 'DS_G', codeColumn: 'CMN_CD', dataColumn: 'CMN_NM' }
    const m = tableModel(f, rows, { DS_G: makeDataset('DS_G', [{ CMN_CD: 'A+', CMN_NM: '에이플러스' }]) })
    expect(cellText(m.body[0][3], rows[0], 0)).toBe('에이플러스')
  })
})
