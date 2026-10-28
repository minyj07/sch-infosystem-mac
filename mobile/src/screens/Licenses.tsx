/**
 * 설정 → 정보 → 오픈소스 라이선스: 앱에 들어간 오픈소스 패키지와 라이선스 전문.
 * 내용은 scripts/third-party-notices.mjs 가 package-lock.json 에서 만든 src/generated/third-party-notices.ts (LMS Dash 와 같은 방식)
 */
import { useMemo, type ReactNode } from 'react'
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native'
import { THIRD_PARTY_NOTICES } from '../generated/third-party-notices'
import { usePalette } from '../theme'
import { StackHeader } from '../ui/StackScreen'

/** 안내문의 항목 구분선 (만드는 스크립트와 같은 값) — 수백 KB 를 Text 하나로 그리면 느려서 항목마다 나눠 목록으로 그린다 */
const RULE = '='.repeat(72)

export function Licenses(): ReactNode {
  const p = usePalette()
  const sections = useMemo(() => THIRD_PARTY_NOTICES.split(`\n${RULE}\n`), [])
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <StackHeader title="오픈소스 라이선스" sub="앱에 들어간 오픈소스 소프트웨어와 라이선스 전문" />
      <FlatList
        data={sections}
        keyExtractor={(_, i) => String(i)}
        initialNumToRender={3}
        contentContainerStyle={st.content}
        renderItem={({ item, index }) => (
          <View style={[st.section, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: p.border }]}>
            <Text selectable style={[st.text, { color: p.sub }]}>
              {item}
            </Text>
          </View>
        )}
      />
    </View>
  )
}

const st = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingVertical: 8, paddingBottom: 32 },
  section: { paddingVertical: 12 },
  text: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), fontSize: 11, lineHeight: 16 }
})
