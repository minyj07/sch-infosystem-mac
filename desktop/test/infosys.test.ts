import { describe, expect, it } from 'vitest'
import { buildMenuTree, leafMenus, rowToMenu } from '@shared/infosys/menu'
import { makeGlobals, maskPhone, rowToUser } from '@shared/infosys/auth'
import { noticeTitle } from '@shared/infosys/home'
import { fmtCountdown, fmtNumber, fmtServerDate, parseServerDate, ymd } from '@shared/format'
import { parseCallOptions, parseCommonCallOptions, parseCredentials, parseFormRef } from '../src/common/validate'

describe('메뉴 트리', () => {
  const rawRows: Record<string, string>[] = [
    { MENU_CD: 'A', MENU_NM: '학사', MENU_LEVEL: '1', UP_MENU_CD: '', LEAF_YN: 'N', MRK_ORD: '1' },
    { MENU_CD: 'A1', MENU_NM: '성적', MENU_LEVEL: '2', UP_MENU_CD: 'A', LEAF_YN: 'N', MRK_ORD: '2' },
    { MENU_CD: 'A11', MENU_NM: '성적조회', MENU_LEVEL: '3', UP_MENU_CD: 'A1', LEAF_YN: 'Y', MRK_ORD: '1', PGM_PATH_NM: 'upj_urc_sinq', PGM_FILE_NM: 'UrcA100s.xfdl' },
    { MENU_CD: 'A0', MENU_NM: '시간표', MENU_LEVEL: '2', UP_MENU_CD: 'A', LEAF_YN: 'Y', MRK_ORD: '1', PGM_PATH_NM: 'upj_ule_tkls', PGM_FILE_NM: 'UleTmTblSearch.xfdl' }
  ]
  const rows = rawRows.map(rowToMenu)

  it('UP_MENU_CD 로 잇고 차례로 정렬한다', () => {
    const tree = buildMenuTree(rows)
    expect(tree.map((n) => n.code)).toEqual(['A'])
    expect(tree[0].children.map((n) => n.code)).toEqual(['A0', 'A1'])
    expect(tree[0].children[1].children[0].code).toBe('A11')
    expect(leafMenus(tree).map((n) => n.code)).toEqual(['A0', 'A11'])
  })

  it('UP_MENU_CD 가 없으면 MENU_LEVEL 차례로 잇는다', () => {
    const flat = rows.map((r) => ({ ...r, upCode: '' }))
    const tree = buildMenuTree(flat)
    expect(tree.length).toBe(1)
    expect(tree[0].children.map((n) => n.code)).toEqual(['A0', 'A1'])
  })
})

describe('로그인 자료', () => {
  it('사용자 정보와 전역값', () => {
    const user = rowToUser({ USER_NO: '1', USER_NM: ' 홍길동 ', EMP_STD_NO: '20261234', USER_DIV_CD: 'C0080003', DEPT_NM: '컴퓨터소프트웨어공학과', HOLD_OFFI_STS_CD: '1', MULT_LANG_DIV_CD: 'KO' })
    expect(user.name).toBe('홍길동')
    const g = makeGlobals(user, '10.0.0.5', 'KEY', [{ userDiv: 'U', userName: '홍길동', userNo: '1', authUserNo: '', authUserName: '', divCode: 'C0080003', dtlDivCode: '', stdNo: '20261234', deptCode: '', deptName: '', ownDeptCode: '', ownDeptName: '' }])
    expect(g.userDiv).toBe('U')
    expect(g.ecdKey).toBe('KEY')
    expect(g.userIp).toBe('10.0.0.5')
    expect(g.authUserNo).toBe('')
  })
  it('휴대폰 번호 가리기', () => {
    expect(maskPhone('01012345678')).toBe('010-1**4-5*78')
  })
})

describe('홈 공지', () => {
  it('제목처럼 보이는 값을 고른다', () => {
    expect(noticeTitle({ REG_DT: '20260301', TITLE: ' 수강신청 안내 ' })).toBe('수강신청 안내')
    expect(noticeTitle({ REG_DT: '20260301', X: '긴 문장이 제목처럼 보임', Y: '짧음' })).toBe('긴 문장이 제목처럼 보임')
  })
})

describe('형식', () => {
  it('서버 날짜', () => {
    expect(fmtServerDate('20260302')).toBe('2026-03-02')
    expect(fmtServerDate('2026-03-02 10:00')).toBe('2026-03-02')
    expect(parseServerDate('abc')).toBeNull()
    expect(ymd(new Date(2026, 9, 5))).toBe('20261005')
  })
  it('숫자·시간', () => {
    expect(fmtNumber('1234567')).toBe('1,234,567')
    expect(fmtNumber('abc')).toBe('abc')
    expect(fmtCountdown(7199)).toBe('1:59:59')
    expect(fmtCountdown(59)).toBe('0:59')
  })
})

describe('IPC 입력 확인', () => {
  it('서버 호출 모양', () => {
    const o = parseCallOptions({ trId: 'COMFRAME_x', target: 'SvnNexcoreUPJ::standard.xpl', params: { A: 'b', 'bad key': 'x' }, datasets: [{ id: 'ncFieldMap', columns: ['YY'], rows: [{ YY: '2026', ZZ: 'drop' }] }] })
    expect(o?.params).toEqual({ A: 'b' })
    expect(o?.datasets?.[0].rows).toEqual([{ YY: '2026' }])
    expect(parseCallOptions({ trId: 'bad id!' })).toBeNull()
    expect(parseCallOptions({ trId: 'ok', target: 'https://evil' })?.target).toBeUndefined()
  })
  it('공통 서비스 호출 모양', () => {
    const o = parseCommonCallOptions({ compNm: 'ULETKLS', search: { id: 'DS_SEARCH', columns: ['YY'], rows: [{ YY: '2026' }] }, outputs: { DS_LIST: 'DULE.S_X', bad: 'nope!' } })
    expect(o?.outputs).toEqual({ DS_LIST: 'DULE.S_X' })
    expect(o?.search?.id).toBe('DS_SEARCH')
  })
  it('로그인 정보·화면 참조', () => {
    expect(parseCredentials({ id: ' 20261234 ', password: 'pw', divCode: 'C0080003', remember: true })).toEqual({ id: '20261234', password: 'pw', divCode: 'C0080003', remember: true })
    expect(parseCredentials({ id: '', password: 'pw', divCode: 'C0080003' })).toBeNull()
    expect(parseFormRef('upj_ule_tkls::UleTmTblSearch.xfdl')).toBe('upj_ule_tkls::UleTmTblSearch.xfdl')
    expect(parseFormRef('../x.xfdl')).toBeNull()
  })
})
