/** 전체 메뉴: 내 계정에 보이는 메뉴 트리 전부 — 이름으로 찾기, 분류 칩 (데스크톱 pages/Menus.tsx 의 모바일판) */
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import type { MenuNode } from '@shared/infosys/types'
import { searchKey } from '@shared/util'
import { useApp } from '../app-context'
import { PressScale } from '../motion'
import { usePalette } from '../theme'
import { Card, Chip, Empty, Icon, IconButton, Loading } from '../ui/components'
import { Screen } from '../ui/Screen'

export function countLeaves(n: MenuNode): number {
  if (n.children.length === 0) return 1
  return n.children.reduce((s, c) => s + countLeaves(c), 0)
}

function matches(node: MenuNode, key: string): boolean {
  if (!key) return true
  if (searchKey(node.name).includes(key)) return true
  return node.children.some((c) => matches(c, key))
}

function MenuBranch({ node, depth, filter }: { node: MenuNode; depth: number; filter: string }): ReactNode {
  const p = usePalette()
  const { openMenu } = useApp()
  const [open, setOpen] = useState(depth < 1)
  const expanded = filter ? true : open
  if (!matches(node, filter)) return null
  if (node.children.length === 0) {
    return (
      <PressScale to={0.98} onPress={() => void openMenu(node)} style={({ pressed }) => [st.leaf, { backgroundColor: pressed ? p.cardAlt : 'transparent' }]} accessibilityRole="button" accessibilityLabel={node.fullPath ?? node.name}>
        <Icon name="chevron-forward" size={16} color={p.muted} />
        <Text style={{ color: p.text, fontSize: 15.5, flex: 1, lineHeight: 21 }}>{node.name}</Text>
      </PressScale>
    )
  }
  return (
    <View>
      <Pressable onPress={() => setOpen((v) => !v)} style={st.group} accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={`${node.name}, ${countLeaves(node)}개`}>
        <Icon name={expanded ? 'chevron-down' : 'chevron-forward'} size={17} color={p.sub} />
        <Text style={{ color: p.text, fontSize: 15.5, fontWeight: '700', flex: 1 }}>{node.name}</Text>
        <Text style={{ color: p.muted, fontSize: 12.5, fontWeight: '600' }}>{countLeaves(node)}</Text>
      </Pressable>
      {expanded ? (
        <View style={[st.children, { borderColor: p.border }]}>
          {node.children.map((c) => (
            <MenuBranch key={c.code} node={c} depth={depth + 1} filter={filter} />
          ))}
        </View>
      ) : null}
    </View>
  )
}

export function Menus(): ReactNode {
  const p = usePalette()
  const { state, ctl, menusCategory, menusCategorySeq } = useApp()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string | null>(menusCategory)
  useEffect(() => {
    setCat(menusCategory)
  }, [menusCategory, menusCategorySeq])
  const [refreshing, setRefreshing] = useState(false)
  const tree = state.menu.tree
  const shown = useMemo<MenuNode[]>(() => (cat ? tree.filter((t) => t.code === cat) : tree), [tree, cat])
  const total = tree.reduce((s, c) => s + countLeaves(c), 0)
  const key = searchKey(q)
  const refresh = async (): Promise<void> => {
    setRefreshing(true)
    await ctl.refreshMenu()
    setRefreshing(false)
  }
  return (
    <Screen title="전체 메뉴" sub={`종합정보시스템에서 내 계정에 보이는 화면 ${total}개. 이름으로 찾거나 분류를 골라 보세요.`} onRefresh={() => void refresh()} refreshing={refreshing} right={<IconButton name="refresh" label="메뉴 다시 받기" onPress={() => void refresh()} />}>
      <View style={[st.search, { backgroundColor: p.card, borderColor: p.border }]}>
        <Icon name="search" size={18} color={p.muted} />
        <TextInput style={[st.searchInput, { color: p.text }]} value={q} onChangeText={setQ} placeholder="화면 이름으로 찾기" placeholderTextColor={p.muted} returnKeyType="search" accessibilityLabel="화면 이름으로 찾기" />
        {q ? (
          <Pressable onPress={() => setQ('')} hitSlop={8} accessibilityLabel="지우기" accessibilityRole="button">
            <Icon name="close-circle" size={18} color={p.muted} />
          </Pressable>
        ) : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
        <Chip label="전체" active={cat === null} onPress={() => setCat(null)} />
        {tree.map((t) => (
          <Chip key={t.code} label={t.name} active={cat === t.code} count={countLeaves(t)} onPress={() => setCat(t.code)} />
        ))}
      </ScrollView>
      {tree.length === 0 ? (
        <Card>{state.menu.error ? <Empty icon="grid-outline" title="메뉴를 받지 못했어요" desc={state.menu.error} /> : <Loading label="메뉴를 불러오는 중" />}</Card>
      ) : (
        shown.map((t) => (
          <Card key={t.code} title={t.name} count={countLeaves(t)}>
            {t.children.map((c) => (
              <MenuBranch key={c.code} node={c} depth={1} filter={key} />
            ))}
          </Card>
        ))
      )}
    </Screen>
  )
}

const st = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, minHeight: 48 },
  searchInput: { flex: 1, fontSize: 16, paddingVertical: 10 },
  group: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 11, paddingHorizontal: 6, minHeight: 46 },
  leaf: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 11, paddingHorizontal: 8, borderRadius: 10, minHeight: 46 },
  children: { marginLeft: 16, borderLeftWidth: StyleSheet.hairlineWidth, paddingLeft: 4 }
})
