import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, FIRST_RUN_NOTICE_VERSION, pushRecent, sanitizeSettings } from '../src/settings'

describe('설정 정리', () => {
  it('없거나 이상한 값은 기본값으로', () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(sanitizeSettings({ theme: 'blue', recent: 'x', gridView: 3, firstRunNoticeSeen: -1 })).toEqual(DEFAULT_SETTINGS)
  })
  it('올바른 값은 그대로, 최근 목록은 코드만 12개까지', () => {
    const s = sanitizeSettings({ theme: 'dark', gridView: 'table', firstRunNoticeSeen: FIRST_RUN_NOTICE_VERSION, recent: ['H001', 'H001', 'bad code!', ...Array.from({ length: 20 }, (_, i) => `R${i}`)] })
    expect(s.theme).toBe('dark')
    expect(s.gridView).toBe('table')
    expect(s.firstRunNoticeSeen).toBe(FIRST_RUN_NOTICE_VERSION)
    expect(s.recent).toHaveLength(12)
    expect(s.recent[0]).toBe('H001')
    expect(s.recent).not.toContain('bad code!')
  })
  it('최근 연 화면은 맨 앞으로, 중복 없이', () => {
    expect(pushRecent(['A', 'B', 'C'], 'B')).toEqual(['B', 'A', 'C'])
    expect(pushRecent(['A', 'B'], 'C', 2)).toEqual(['C', 'A'])
  })
})
