import type { ReactNode } from 'react'
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { usePalette } from '../theme'
import { SessionPill } from './components'

/**
 * 탭 화면 공용 틀: 제목 + 세션 남은 시간 + (당겨서 새로고침)
 */
export function Screen({
  title,
  sub,
  children,
  right,
  onRefresh,
  refreshing = false
}: {
  title: string
  sub?: string
  children: ReactNode
  right?: ReactNode
  onRefresh?: () => void
  refreshing?: boolean
}): ReactNode {
  const p = usePalette()
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: p.bg }}
      contentContainerStyle={st.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[p.accent]} tintColor={p.accent} /> : undefined}
    >
      <View style={st.head}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[st.title, { color: p.text }]}>{title}</Text>
          {sub ? <Text style={{ color: p.sub, fontSize: 14, lineHeight: 20 }}>{sub}</Text> : null}
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <SessionPill />
          {right}
        </View>
      </View>
      {children}
    </ScrollView>
  )
}

const st = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingTop: 4 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 }
})
