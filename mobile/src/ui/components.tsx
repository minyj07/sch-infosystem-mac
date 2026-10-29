/** 공용 UI 요소 (LMS Dash mobile/src/ui/components.tsx 와 같은 이름·모양 — 합칠 때 그대로 쓸 수 있게) */
import Ionicons from '@expo/vector-icons/Ionicons'
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, View, type LayoutRectangle, type StyleProp, type ViewStyle } from 'react-native'
import { fmtCountdown } from '@shared/format'
import { useApp } from '../app-context'
import { PressScale, TabGlide } from '../motion'
import { usePalette } from '../theme'

export type IconName = ComponentProps<typeof Ionicons>['name']

export function Icon({ name, size = 18, color }: { name: IconName; size?: number; color?: string }): ReactNode {
  const p = usePalette()
  return <Ionicons name={name} size={size} color={color ?? p.sub} />
}

export function Card({
  title,
  icon,
  action,
  children,
  style,
  count,
  right
}: {
  title?: string
  icon?: IconName
  action?: { label: string; onPress: () => void }
  children: ReactNode
  style?: StyleProp<ViewStyle>
  count?: number
  /** 제목 줄 오른쪽에 둘 것 (보기 바꾸기 등) */
  right?: ReactNode
}): ReactNode {
  const p = usePalette()
  return (
    <View style={[s.card, { backgroundColor: p.card, borderColor: p.border }, style]}>
      {title ? (
        <View style={s.cardHead}>
          {icon ? <Icon name={icon} size={17} color={p.accent} /> : null}
          <Text style={[s.cardTitle, { color: p.text }]} numberOfLines={2}>
            {title}
          </Text>
          {count !== undefined ? (
            <View style={[s.countPill, { backgroundColor: p.cardAlt }]}>
              <Text style={[s.count, { color: p.muted }]}>{count}</Text>
            </View>
          ) : null}
          <View style={{ flex: 1 }} />
          {right}
          {action ? (
            <PressScale to={0.95} onPress={action.onPress} hitSlop={12} accessibilityRole="button" accessibilityLabel={title ? `${title} ${action.label}` : action.label}>
              <Text style={{ color: p.accent, fontWeight: '600', fontSize: 13 }}>{action.label} ›</Text>
            </PressScale>
          ) : null}
        </View>
      ) : null}
      {children}
    </View>
  )
}

export function Empty({ icon = 'document-text-outline', title, desc }: { icon?: IconName; title: string; desc?: string }): ReactNode {
  const p = usePalette()
  return (
    <View style={s.empty}>
      <Icon name={icon} size={34} color={p.muted} />
      <Text style={[s.emptyTitle, { color: p.sub }]}>{title}</Text>
      {desc ? <Text style={{ color: p.muted, textAlign: 'center', fontSize: 13, lineHeight: 19 }}>{desc}</Text> : null}
    </View>
  )
}

export function Loading({ label }: { label?: string }): ReactNode {
  const p = usePalette()
  return (
    <View style={s.empty}>
      <ActivityIndicator color={p.accent} />
      {label ? <Text style={{ color: p.muted, fontSize: 13 }}>{label}</Text> : null}
    </View>
  )
}

export function Badge({ text, fg, bg, icon }: { text: string; fg: string; bg: string; icon?: IconName }): ReactNode {
  return (
    <View style={[s.badge, { backgroundColor: bg }]}>
      {icon ? <Ionicons name={icon} size={12} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: 12, fontWeight: '700' }}>{text}</Text>
    </View>
  )
}

/** 알림 띠: 오류·경고·안내 (데스크톱 components.tsx 의 Banner) */
export function Banner({ tone = 'info', icon, children, onPress, action }: { tone?: 'info' | 'warn' | 'error'; icon?: IconName; children: ReactNode; onPress?: () => void; action?: ReactNode }): ReactNode {
  const p = usePalette()
  const fg = tone === 'error' ? p.critical : tone === 'warn' ? p.soon : p.accent
  const bg = tone === 'error' ? p.criticalSoft : tone === 'warn' ? p.soonSoft : p.accentSoft
  const body = (
    <View style={[s.banner, { backgroundColor: bg }]}>
      <Icon name={icon ?? (tone === 'error' ? 'alert-circle-outline' : tone === 'warn' ? 'warning-outline' : 'information-circle-outline')} color={fg} />
      <Text style={{ color: fg, flex: 1, fontSize: 13.5, lineHeight: 19 }}>{children}</Text>
      {action}
    </View>
  )
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button">
      {body}
    </Pressable>
  ) : (
    body
  )
}

/** 긴 목록은 이만큼씩 그린다 */
export const LIST_PAGE = 40

/** 목록 끝의 '더 보기' (남은 개수) */
export function MoreRow({ left, onPress }: { left: number; onPress: () => void }): ReactNode {
  const p = usePalette()
  return (
    <PressScale to={0.98} onPress={onPress} style={[s.more, { borderColor: p.border }]} accessibilityRole="button">
      <Text style={{ color: p.accent, fontSize: 14, fontWeight: '600' }}>{left}개 더 보기</Text>
    </PressScale>
  )
}

export function Chip({ label, active, count, onPress }: { label: string; active: boolean; count?: number; onPress: () => void }): ReactNode {
  const p = usePalette()
  return (
    <PressScale
      to={0.95}
      onPress={onPress}
      hitSlop={{ top: 6, bottom: 6 }}
      style={[s.chip, { backgroundColor: active ? p.accent : p.card, borderColor: active ? p.accent : p.border }]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={count !== undefined ? `${label} ${count}개` : label}
    >
      <Text style={{ color: active ? p.onAccent : p.sub, fontWeight: '600', fontSize: 14 }}>{label}</Text>
      {count !== undefined ? <Text style={{ color: active ? p.onAccent : p.muted, fontSize: 12 }}>{count}</Text> : null}
    </PressScale>
  )
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  icon,
  disabled,
  busy,
  small
}: {
  label: string
  onPress: () => void
  kind?: 'primary' | 'secondary' | 'danger'
  icon?: IconName
  disabled?: boolean
  busy?: boolean
  small?: boolean
}): ReactNode {
  const p = usePalette()
  const bg = kind === 'primary' ? p.accent : kind === 'danger' ? p.criticalSoft : p.cardAlt
  const fg = kind === 'primary' ? p.onAccent : kind === 'danger' ? p.critical : p.text
  return (
    <PressScale
      to={0.95}
      onPress={onPress}
      disabled={disabled || busy}
      style={[s.button, small && s.buttonSmall, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
    >
      {busy ? <ActivityIndicator color={fg} size="small" /> : icon ? <Ionicons name={icon} size={small ? 15 : 17} color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: '700', fontSize: small ? 13.5 : 15 }}>{label}</Text>
    </PressScale>
  )
}

/** 작은 둥근 아이콘 버튼 (머리글의 ☆·🐞·새로고침) */
export function IconButton({ name, label, onPress, active, disabled }: { name: IconName; label: string; onPress: () => void; active?: boolean; disabled?: boolean }): ReactNode {
  const p = usePalette()
  return (
    <PressScale to={0.9} onPress={onPress} disabled={disabled} hitSlop={6} style={[s.iconButton, { backgroundColor: active ? p.accentSoft : p.cardAlt, opacity: disabled ? 0.5 : 1 }]} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!active }}>
      <Ionicons name={name} size={19} color={active ? p.accent : p.text} />
    </PressScale>
  )
}

export function SettingRow({
  label,
  desc,
  value,
  onChange,
  onPress,
  right,
  first
}: {
  label: string
  desc?: string
  value?: boolean
  onChange?: (v: boolean) => void
  onPress?: () => void
  right?: ReactNode
  first?: boolean
}): ReactNode {
  const p = usePalette()
  const body = (
    <View style={[s.setting, { borderColor: p.border }, first && { borderTopWidth: 0 }]}>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ color: p.text, fontSize: 15.5 }}>{label}</Text>
        {desc ? <Text style={{ color: p.muted, fontSize: 12.5, lineHeight: 17 }}>{desc}</Text> : null}
      </View>
      {onChange ? <Switch value={!!value} onValueChange={onChange} trackColor={{ true: p.accent }} accessibilityLabel={label} accessibilityHint={desc} /> : right}
    </View>
  )
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={desc ? `${label}, ${desc}` : label}>
      {body}
    </Pressable>
  ) : (
    body
  )
}

export function Segmented<T extends string>({ value, options, onChange, compact }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; compact?: boolean }): ReactNode {
  const p = usePalette()
  // 선택 바탕이 항목 사이를 미끄러진다 (자리를 재기 전에는 항목 자체의 바탕으로)
  const [cells, setCells] = useState<Partial<Record<string, LayoutRectangle>>>({})
  const cell = cells[value]
  return (
    <View style={[s.segment, { backgroundColor: p.cardAlt }]}>
      <TabGlide box={cell ? { left: cell.x, top: cell.y, right: cell.x + cell.width, bottom: cell.y + cell.height } : null} color={p.card} solidColor={p.accent} radius={8} appear={false} />
      {options.map((o) => (
        <Pressable
          key={o.value}
          onPress={() => onChange(o.value)}
          onLayout={(e) => {
            const l = e.nativeEvent.layout
            setCells((c) => (c[o.value]?.x === l.x && c[o.value]?.y === l.y && c[o.value]?.width === l.width && c[o.value]?.height === l.height ? c : { ...c, [o.value]: l }))
          }}
          style={[s.segmentItem, compact && s.segmentItemCompact, value === o.value && !cell && { backgroundColor: p.card }]}
          accessibilityRole="button"
          accessibilityState={{ selected: value === o.value }}
        >
          <Text style={{ color: value === o.value ? p.text : p.muted, fontWeight: '600', fontSize: compact ? 12.5 : 13.5 }} numberOfLines={1}>
            {o.label}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

/** 세션 남은 시간 (2시간) — 누르면 연장. 1초마다 혼자 다시 그린다 */
export function SessionPill(): ReactNode {
  const p = usePalette()
  const { state, ctl } = useApp()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const auth = state.auth
  if (auth.status !== 'loggedIn' || !auth.lastActivityAt) return null
  const left = Math.max(0, Math.round((auth.lastActivityAt + auth.sessionTimeoutMs - now) / 1000))
  const urgent = left < 300
  return (
    <PressScale to={0.95} onPress={() => void ctl.extendSession()} style={[s.pill, { backgroundColor: urgent ? p.criticalSoft : p.cardAlt }]} accessibilityRole="button" accessibilityLabel={`세션 남은 시간 ${fmtCountdown(left)}, 누르면 연장`}>
      <Ionicons name="timer-outline" size={14} color={urgent ? p.critical : p.muted} />
      <Text style={{ color: urgent ? p.critical : p.sub, fontSize: 12.5, fontVariant: ['tabular-nums'] }}>{fmtCountdown(left)}</Text>
    </PressScale>
  )
}

export const s = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 8 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  cardTitle: { fontSize: 16.5, fontWeight: '700', flexShrink: 1 },
  countPill: { paddingHorizontal: 7, paddingVertical: 1, borderRadius: 999 },
  count: { fontSize: 12.5, fontWeight: '700' },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 28, paddingHorizontal: 16 },
  emptyTitle: { fontSize: 15, fontWeight: '600' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start' },
  banner: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 12, borderRadius: 12 },
  chip: { flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, minHeight: 36 },
  button: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 13, paddingHorizontal: 18, borderRadius: 12, minHeight: 48 },
  buttonSmall: { paddingVertical: 8, paddingHorizontal: 14, minHeight: 38, borderRadius: 10 },
  iconButton: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  setting: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth, minHeight: 52 },
  segment: { flexDirection: 'row', borderRadius: 10, padding: 3 },
  segmentItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 6, borderRadius: 8, minHeight: 40 },
  segmentItemCompact: { paddingVertical: 5, minHeight: 30 },
  more: { alignItems: 'center', justifyContent: 'center', minHeight: 44, borderTopWidth: StyleSheet.hairlineWidth },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, height: 30, borderRadius: 999 }
})
