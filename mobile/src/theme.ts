/**
 * 색 (LMS Dash mobile 의 theme.ts 와 같은 이름·값 — 데스크톱 styles.css 의 토큰과 맞춘다. 합칠 때 그대로 쓸 수 있게)
 */
import { createContext, useContext } from 'react'

export interface Palette {
  dark: boolean
  bg: string
  card: string
  cardAlt: string
  border: string
  text: string
  sub: string
  muted: string
  accent: string
  accentSoft: string
  onAccent: string
  critical: string
  criticalSoft: string
  urgent: string
  urgentSoft: string
  soon: string
  soonSoft: string
  ok: string
  okSoft: string
  video: string
  videoSoft: string
  assign: string
  assignSoft: string
}

export const LIGHT: Palette = {
  dark: false,
  bg: '#F4F5F9',
  card: '#FFFFFF',
  cardAlt: '#F0F2F7',
  border: '#E3E6EE',
  text: '#161A26',
  sub: '#4A5163',
  // 보조 글자: 카드·바탕 모두 4.5:1 이상 (WCAG AA)
  muted: '#656D80',
  accent: '#4F46E5',
  accentSoft: '#EAE9FD',
  onAccent: '#FFFFFF',
  critical: '#DC2626',
  criticalSoft: '#FDE8E8',
  urgent: '#EA580C',
  urgentSoft: '#FFEEDF',
  soon: '#B7791F',
  soonSoft: '#FDF3DC',
  ok: '#16A34A',
  okSoft: '#E3F6E9',
  video: '#0284C7',
  videoSoft: '#E0F1FB',
  assign: '#7C3AED',
  assignSoft: '#F0E8FE'
}

export const DARK: Palette = {
  dark: true,
  bg: '#0F1117',
  card: '#181B24',
  cardAlt: '#20242F',
  border: '#2A2F3C',
  text: '#ECEEF4',
  sub: '#B4BACA',
  muted: '#868D9F',
  accent: '#8B85FF',
  accentSoft: '#27264A',
  onAccent: '#0F1117',
  critical: '#F87171',
  criticalSoft: '#3A1D22',
  urgent: '#FB923C',
  urgentSoft: '#3A2618',
  soon: '#FACC15',
  soonSoft: '#332C12',
  ok: '#4ADE80',
  okSoft: '#16301F',
  video: '#38BDF8',
  videoSoft: '#132C3A',
  assign: '#C4A1FF',
  assignSoft: '#2A2140'
}

export const ThemeContext = createContext<Palette>(LIGHT)
export const usePalette = (): Palette => useContext(ThemeContext)
