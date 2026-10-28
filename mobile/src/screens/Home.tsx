/** 홈: 자주 쓰는 화면(마이메뉴 + 최근), 메뉴 분류, 학사 일정, 공지 (데스크톱 pages/Home.tsx 의 모바일판) */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { noticeDate, noticeTitle } from '@shared/infosys/home'
import type { MenuNode } from '@shared/infosys/types'
import { fmtServerDate } from '@shared/format'
import { useApp } from '../app-context'
import type { HomeData } from '../controller'
import { PressScale, Rise } from '../motion'
import { usePalette } from '../theme'
import { Banner, Button, Card, Empty, Icon, Loading, type IconName } from '../ui/components'
import { Screen } from '../ui/Screen'

function greeting(now: number): string {
  const h = new Date(now).getHours()
  if (h < 5) return '늦은 밤이에요'
  if (h < 11) return '좋은 아침이에요'
  if (h < 18) return '안녕하세요'
  return '좋은 저녁이에요'
}

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']
const TONES: IconName[] = ['school-outline', 'card-outline', 'home-outline', 'briefcase-outline', 'people-outline', 'library-outline']

function countAll(n: MenuNode): number {
  return n.children.length === 0 ? 1 : n.children.reduce((s, c) => s + countAll(c), 0)
}

function firstLeaves(n: MenuNode, max: number, out: MenuNode[] = []): MenuNode[] {
  for (const c of n.children) {
    if (out.length >= max) break
    if (c.children.length === 0) out.push(c)
    else firstLeaves(c, max, out)
  }
  return out
}

/** 자주 쓰는 화면 한 줄 */
function QuickRow({ menu, icon, first }: { menu: MenuNode; icon: IconName; first: boolean }): ReactNode {
  const p = usePalette()
  const { openMenu } = useApp()
  const path = (menu.fullPath ?? '').replace(/^>\s*/, '').replace(/\s*>\s*[^>]*$/, '')
  return (
    <PressScale to={0.98} onPress={() => void openMenu(menu)} style={({ pressed }) => [st.row, first && st.first, { borderColor: p.border, backgroundColor: pressed ? p.cardAlt : 'transparent' }]} accessibilityRole="button" accessibilityLabel={menu.name}>
      <View style={[st.rowIcon, { backgroundColor: p.accentSoft }]}>
        <Icon name={icon} size={17} color={p.accent} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: p.text, fontSize: 15.5, fontWeight: '600' }} numberOfLines={1}>
          {menu.name}
        </Text>
        {path ? (
          <Text style={{ color: p.muted, fontSize: 12 }} numberOfLines={1}>
            {path}
          </Text>
        ) : null}
      </View>
      <Icon name="chevron-forward" size={18} color={p.muted} />
    </PressScale>
  )
}

function MonthCalendar({ data, month, onMonth }: { data: HomeData | null; month: string; onMonth: (m: string) => void }): ReactNode {
  const p = usePalette()
  const y = Number(month.slice(0, 4))
  const m = Number(month.slice(4, 6))
  const first = new Date(y, m - 1, 1)
  const days = new Date(y, m, 0).getDate()
  const today = new Date()
  const isThisMonth = today.getFullYear() === y && today.getMonth() + 1 === m
  const cal = data?.calendar
  const marks = new Map<string, string>()
  for (const mk of cal?.marks ?? []) marks.set(mk.day, (marks.get(mk.day) ?? '') + mk.div)
  const byDay = new Map<string, string[]>()
  for (const e of cal?.entries ?? []) {
    const d = e.date.replace(/\D/g, '').slice(-2)
    byDay.set(d, [...(byDay.get(d) ?? []), e.contents])
  }
  const [sel, setSel] = useState<string | null>(null)
  const shift = (delta: number): void => {
    const d = new Date(y, m - 1 + delta, 1)
    onMonth(`${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`)
    setSel(null)
  }
  const cells: ReactNode[] = []
  for (let i = 0; i < first.getDay(); i++) cells.push(<View key={`e${i}`} style={st.cell} />)
  for (let d = 1; d <= days; d++) {
    const dd = String(d).padStart(2, '0')
    const mk = marks.get(dd) ?? ''
    const has = byDay.has(dd) || mk.includes('I')
    const dow = (first.getDay() + d - 1) % 7
    const isToday = isThisMonth && today.getDate() === d
    const holiday = mk.includes('H') || dow === 0
    const color = holiday ? p.critical : dow === 6 ? p.video : p.text
    cells.push(
      <Pressable key={d} onPress={() => setSel(sel === dd ? null : dd)} style={[st.cell, isToday && { backgroundColor: p.accentSoft }, sel === dd && { borderWidth: 1.5, borderColor: p.accent }]} accessibilityRole="button" accessibilityLabel={`${d}일${has ? ', 일정 있음' : ''}`}>
        <Text style={{ color: isToday ? p.accent : color, fontSize: 14, fontWeight: isToday ? '800' : '500' }}>{d}</Text>
        <View style={[st.dot, { backgroundColor: has ? p.accent : 'transparent' }]} />
      </Pressable>
    )
  }
  const list = sel ? (byDay.get(sel) ?? []) : (cal?.entries ?? []).map((e) => `${Number(e.date.replace(/\D/g, '').slice(-2))}일 · ${e.contents}`)
  return (
    <View style={{ gap: 8 }}>
      <View style={st.calHead}>
        <Pressable onPress={() => shift(-1)} hitSlop={10} accessibilityLabel="지난달" accessibilityRole="button" style={st.calNav}>
          <Icon name="chevron-back" size={20} color={p.sub} />
        </Pressable>
        <Text style={{ color: p.text, fontSize: 15.5, fontWeight: '700' }}>
          {y}년 {m}월
        </Text>
        <Pressable onPress={() => shift(1)} hitSlop={10} accessibilityLabel="다음달" accessibilityRole="button" style={st.calNav}>
          <Icon name="chevron-forward" size={20} color={p.sub} />
        </Pressable>
      </View>
      <View style={st.grid}>
        {DAY_NAMES.map((n, i) => (
          <View key={n} style={st.dow}>
            <Text style={{ color: i === 0 ? p.critical : i === 6 ? p.video : p.muted, fontSize: 12, fontWeight: '600' }}>{n}</Text>
          </View>
        ))}
        {cells}
      </View>
      <View style={{ gap: 4 }}>
        {sel ? <Text style={{ color: p.sub, fontSize: 13, fontWeight: '700' }}>{Number(sel)}일</Text> : null}
        {!data ? (
          <Loading />
        ) : list.length === 0 ? (
          <Text style={{ color: p.muted, fontSize: 13.5, paddingVertical: 4 }}>{sel ? '이 날은 일정이 없어요' : '이번 달 학사 일정이 없어요'}</Text>
        ) : (
          list.slice(0, 12).map((t, i) => (
            <Text key={i} style={{ color: p.text, fontSize: 14, lineHeight: 21 }}>
              {t}
            </Text>
          ))
        )}
      </View>
    </View>
  )
}

export function Home(): ReactNode {
  const p = usePalette()
  const { state, now, ctl, setTab, toast } = useApp()
  const user = state.auth.user
  const [data, setData] = useState<HomeData | null>(null)
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(
    async (m: string) => {
      setLoading(true)
      try {
        setData(await ctl.home(m))
      } catch (e) {
        toast(`홈 자료를 받지 못했어요: ${(e as Error).message}`, 'error')
      } finally {
        setLoading(false)
      }
    },
    [ctl, toast]
  )
  const loggedIn = state.auth.status === 'loggedIn'
  useEffect(() => {
    if (loggedIn) void load(month)
  }, [load, month, loggedIn])
  const refresh = async (): Promise<void> => {
    setRefreshing(true)
    await Promise.all([load(month), ctl.refreshMenu()])
    setRefreshing(false)
  }

  const leaves = state.menu.leaves
  const byCode = useMemo(() => new Map(leaves.map((l) => [l.pgmCode ?? l.code, l])), [leaves])
  const myMenu = state.menu.myMenu
    .map((m) => byCode.get(m.pgmCode) ?? (m.pgmFile ? ({ code: m.pgmCode, name: m.pgmName, level: 9, upCode: '', leaf: true, order: 0, pgmCode: m.pgmCode, pgmPath: m.pgmPath, pgmFile: m.pgmFile, fullPath: m.fullPath, children: [] } as MenuNode) : undefined))
    .filter((l): l is MenuNode => !!l)
  const recent = state.settings.recent
    .map((c) => byCode.get(c))
    .filter((l): l is MenuNode => !!l && !myMenu.some((m) => m.code === l.code))
    .slice(0, 6)
  const categories = state.menu.tree
  const others = state.auth.otherSessions ?? []
  let quickIndex = 0

  return (
    <Screen title={`${greeting(now)}${user?.name ? `, ${user.name}님` : ''}`} sub={`${user ? `${user.deptName} · ${user.stdNo}` : ''}${state.menu.loadedAt ? ` · 화면 ${leaves.length}개` : state.menu.error ? ' · 메뉴를 받지 못했어요' : ' · 메뉴를 불러오는 중…'}`} onRefresh={() => void refresh()} refreshing={refreshing}>
      {others.length > 0 ? (
        <Banner tone="warn" icon="people-outline" action={<Button small kind="secondary" label="끊기" onPress={() => void ctl.endOtherSessions().then((r) => toast(r.ok ? '다른 곳의 세션을 끊었어요.' : r.error, r.ok ? 'info' : 'error'))} />}>
          같은 계정이 다른 곳에서도 로그인되어 있어요 ({others.map((o) => `${o.ip} · ${fmtServerDate(o.loginAt)}`).join(', ')}).
        </Banner>
      ) : null}
      {state.menu.error ? (
        <Banner tone="error" action={<Button small kind="secondary" label="다시 받기" onPress={() => void ctl.refreshMenu()} />}>
          메뉴를 받지 못했어요: {state.menu.error}
        </Banner>
      ) : null}

      <Rise index={0}>
        <Card title="자주 쓰는 화면" icon="star-outline" action={{ label: '전체 메뉴', onPress: () => setTab('menus') }}>
          {myMenu.length === 0 && recent.length === 0 ? (
            <Empty icon="grid-outline" title="아직 연 화면이 없어요" desc="전체 메뉴에서 화면을 열면 여기에 모여요. 화면 위의 ☆ 로 마이메뉴에 넣을 수도 있어요." />
          ) : (
            <View>
              {myMenu.map((m) => (
                <QuickRow key={`my-${m.code}`} menu={m} icon="star" first={quickIndex++ === 0} />
              ))}
              {recent.map((m) => (
                <QuickRow key={`rc-${m.code}`} menu={m} icon="time-outline" first={quickIndex++ === 0} />
              ))}
            </View>
          )}
        </Card>
      </Rise>

      <Rise index={1}>
        <Card title="메뉴" icon="grid-outline" count={leaves.length || undefined}>
          {categories.length === 0 ? (
            <Loading label={state.menu.error ? undefined : '메뉴를 불러오는 중'} />
          ) : (
            <View style={st.cats}>
              {categories.map((c, i) => (
                <PressScale key={c.code} onPress={() => setTab('menus', c.code)} style={[st.cat, { backgroundColor: p.cardAlt }]} accessibilityRole="button" accessibilityLabel={`${c.name}, 화면 ${countAll(c)}개`}>
                  <Icon name={TONES[i % TONES.length]} size={20} color={p.accent} />
                  <Text style={{ color: p.text, fontSize: 15.5, fontWeight: '700' }} numberOfLines={1}>
                    {c.name}
                  </Text>
                  <Text style={{ color: p.muted, fontSize: 12 }}>{countAll(c)}개 화면</Text>
                  <Text style={{ color: p.sub, fontSize: 12, lineHeight: 17 }} numberOfLines={2}>
                    {firstLeaves(c, 3)
                      .map((l) => l.name)
                      .join(' · ')}
                  </Text>
                </PressScale>
              ))}
            </View>
          )}
        </Card>
      </Rise>

      <Rise index={2}>
        <Card title="학사 일정" icon="calendar-outline">
          <MonthCalendar data={loading && data?.calendar?.month !== month ? null : data} month={month} onMonth={setMonth} />
        </Card>
      </Rise>

      <Rise index={3}>
        <Card title="공지" icon="megaphone-outline" count={data?.notices.length}>
          {!data ? (
            <Loading />
          ) : data.notices.length === 0 ? (
            <Empty icon="megaphone-outline" title="새 공지가 없어요" />
          ) : (
            data.notices.slice(0, 8).map((n, i) => (
              <View key={i} style={[st.notice, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: p.border }]}>
                <Text style={{ color: p.text, fontSize: 15, lineHeight: 21 }}>{noticeTitle(n)}</Text>
                {noticeDate(n) ? <Text style={{ color: p.muted, fontSize: 12 }}>{fmtServerDate(noticeDate(n))}</Text> : null}
              </View>
            ))
          )}
        </Card>
      </Rise>
    </Screen>
  )
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 2, borderTopWidth: StyleSheet.hairlineWidth, minHeight: 56 },
  first: { borderTopWidth: 0 },
  rowIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cat: { flexGrow: 1, flexBasis: '45%', borderRadius: 14, padding: 14, gap: 4, minHeight: 110 },
  calHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  calNav: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dow: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 6, borderRadius: 10, minHeight: 42, gap: 2 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  notice: { paddingVertical: 10, gap: 3 }
})
