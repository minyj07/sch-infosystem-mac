import type { ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useApp } from '../app-context'
import { usePalette } from '../theme'
import { Icon } from './components'

/** 위에 쌓이는 화면의 머리글 (뒤로 가기 + 제목) */
export function StackHeader({ title, sub, right }: { title: string; sub?: ReactNode; right?: ReactNode }): ReactNode {
  const p = usePalette()
  const { back } = useApp()
  return (
    <View style={[st.bar, { backgroundColor: p.card, borderColor: p.border }]}>
      <Pressable onPress={back} hitSlop={12} accessibilityLabel="뒤로" accessibilityRole="button" style={st.back}>
        <Icon name="arrow-back" size={22} color={p.text} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text style={{ color: p.text, fontSize: 16.5, fontWeight: '700' }} numberOfLines={1}>
          {title}
        </Text>
        {sub ? (
          typeof sub === 'string' ? (
            <Text style={{ color: p.muted, fontSize: 12 }} numberOfLines={1}>
              {sub}
            </Text>
          ) : (
            sub
          )
        ) : null}
      </View>
      {right}
    </View>
  )
}

export function StackScreen({ title, sub, right, children }: { title: string; sub?: ReactNode; right?: ReactNode; children: ReactNode }): ReactNode {
  const p = usePalette()
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <StackHeader title={title} sub={sub} right={right} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  )
}

const st = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, minHeight: 56 },
  back: { padding: 6 }
})
