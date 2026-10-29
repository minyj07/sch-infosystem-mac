/**
 * 웹 미리보기용 가짜 서버가 로그인·메뉴 흐름을 데스크톱 데모와 같게 흉내 내는지 (Controller 가 쓰는 순서대로).
 * React Native 모듈(AsyncStorage·SecureStore)은 가짜로 바꾼다
 */
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fetchLeftMenu, fetchMyMenu, fetchTopMenu, buildMenuTree, leafMenus } from '@shared/infosys/menu'
import { DEMO_GLOBALS } from '@shared/demo-data'
import type { Backend } from '../src/backend'

vi.mock('@react-native-async-storage/async-storage', () => {
  const m = new Map<string, string>()
  return {
    default: {
      getItem: async (k: string) => m.get(k) ?? null,
      setItem: async (k: string, v: string) => void m.set(k, v),
      removeItem: async (k: string) => void m.delete(k),
      multiRemove: async (ks: string[]) => ks.forEach((k) => m.delete(k))
    }
  }
})
vi.mock('expo-secure-store', () => ({ getItemAsync: async () => null, setItemAsync: async () => undefined, deleteItemAsync: async () => undefined, WHEN_UNLOCKED_THIS_DEVICE_ONLY: 1 }))
vi.mock('react-native', () => ({ Platform: { OS: 'web' } }))
vi.mock('expo-constants', () => ({ default: { expoConfig: { version: '0.1.0' } } }))
vi.mock('expo-network', () => ({ getIpAddressAsync: async () => '10.0.0.7' }))

let backend: Backend
beforeAll(async () => {
  const { createDemoBackend } = await import('../src/demo-backend')
  backend = createDemoBackend()
})

describe('데모 서버', () => {
  it('로그인: 보통은 바로, sms 는 추가인증, wrong 은 실패', async () => {
    const base = { divCode: 'C0080003', id: '20261234', ip: '10.0.0.7' }
    const done = await backend.beginLogin({ ...base, password: 'ok' })
    expect(done.stage).toBe('done')
    const sms = await backend.beginLogin({ ...base, password: 'sms' })
    expect(sms.stage).toBe('auth-code')
    expect(await backend.checkAuthNumber({ userNo: '1', ip: '', code: '000000' })).toBe('wrong')
    expect(await backend.checkAuthNumber({ userNo: '1', ip: '', code: '123456' })).toBe('ok')
    await expect(backend.beginLogin({ ...base, password: 'wrong' })).rejects.toMatchObject({ reason: 'bad-credentials' })
  })
  it('메뉴: 상단·왼쪽 트리·마이메뉴를 서버 응답 모양으로 준다', async () => {
    const all = await fetchTopMenu(backend.caller, DEMO_GLOBALS)
    expect(all.some((m) => m.level === 0 && m.name === '학생')).toBe(true)
    const left = await fetchLeftMenu(backend.caller, DEMO_GLOBALS, 'H001')
    const tree = buildMenuTree(left)
    expect(tree.map((t) => t.name)).toEqual(['학사정보', '등록·장학', '생활관'])
    expect(leafMenus(tree).length).toBeGreaterThan(5)
    const my = await fetchMyMenu(backend.caller, DEMO_GLOBALS)
    expect(my.length).toBe(2)
    await backend.caller.call({ trId: 'COMFRAME_pDeleteMyMenu', params: { USER_NO: '1', PGM_CD: my[0].pgmCode } })
    expect((await fetchMyMenu(backend.caller, DEMO_GLOBALS)).length).toBe(1)
  })
  it('화면 정의는 데모 성적 화면', async () => {
    const xml = await backend.caller.fetchText('https://st.sch.ac.kr/web/upj/urc/sinq/UrcA100s.xfdl')
    expect(xml).toContain('<Form id="DemoGrades"')
  })
})
