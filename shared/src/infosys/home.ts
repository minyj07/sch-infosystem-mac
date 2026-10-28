/**
 * 홈 화면 자료 (원래 앱의 frame/MainPage.xfdl): 공지, 학사 일정(달력), 하루 일정.
 */
import type { XpCaller } from '../xplatform/client'
import type { XpRow } from '../xplatform/dataset'
import type { CalendarEntry, NoticeRow } from './types'

/** 홈 공지 목록 (RS_GONGJI_TMP_LIST — 컬럼 이름이 문서에 없어 행을 그대로 둔다) */
export async function fetchHomeNotices(client: XpCaller): Promise<NoticeRow[]> {
  const res = await client.call({ trId: 'COMFRAME_pSearchGongjiTmp' })
  return res.datasets.RS_GONGJI_TMP_LIST?.rows ?? []
}

export interface MonthCalendar {
  /** YYYYMM */
  month: string
  /** 표시할 날 (CAL_DATE 는 "DD", CAL_DIV 'H' = 휴일, 'I' = 일정 있음) */
  marks: { day: string; div: string }[]
  entries: CalendarEntry[]
}

/** 한 달의 학사 일정. month 는 YYYYMM */
export async function fetchMonthCalendar(client: XpCaller, month: string, language = ''): Promise<MonthCalendar> {
  const res = await client.call({ trId: 'COMFRAME_pSearchMainCalendar', params: { DT_TM: month, MULT_LANG_DIC_NO: language } })
  const marks = (res.datasets.RS_CALENDAR_LIST?.rows ?? []).map((r) => ({ day: r.CAL_DATE ?? '', div: r.CAL_DIV ?? '' }))
  const entries = (res.datasets.RS_CALENDAR_CONTENT_LIST?.rows ?? []).map(toEntry)
  return { month, marks, entries }
}

function toEntry(r: XpRow): CalendarEntry {
  return { date: r.CAL_DATE ?? '', div: r.CAL_DIV ?? '', contents: (r.CAL_CONTENTS ?? '').trim() }
}

/** 하루의 일정 (SEL_DAY = YYYYMMDD) */
export async function fetchDaySchedule(client: XpCaller, day: string): Promise<string[]> {
  const res = await client.call({ trId: 'COMFRAME_dSearchDaySchedule', params: { SEL_DAY: day } })
  return (res.datasets.RS_SCHEDULE?.rows ?? []).map((r) => (r.SCHEDULE ?? Object.values(r)[0] ?? '').trim()).filter(Boolean)
}

/** 공지 행에서 제목·날짜처럼 보이는 값을 찾는다 (컬럼 이름이 바뀌어도 대강 보이게) */
export function noticeTitle(r: NoticeRow): string {
  for (const k of ['TITLE', 'GONGJI_TITLE', 'NOTI_TITLE', 'SUBJECT', 'TTL', 'GONGJI_NM', 'CONTENTS', 'CONTENT'])
    if (r[k]) return r[k].trim()
  const longest = Object.entries(r)
    .filter(([k]) => !/DT|DATE|NO$|CD$|YN$/.test(k))
    .sort((a, b) => b[1].length - a[1].length)[0]
  return longest?.[1]?.trim() ?? ''
}

export function noticeDate(r: NoticeRow): string {
  for (const k of ['REG_DT_TM', 'REG_DT', 'GONGJI_DT', 'NOTI_DT', 'START_DT', 'DT_TM', 'DATE'])
    if (r[k]) return r[k]
  return ''
}
