/**
 * 입력칸 (자동 변환 화면의 조회조건·설정 화면): 글자·고르기·날짜·켜고 끄기.
 * 휴대폰에서 누르기 쉽게 칸은 높이 48 이상, 레이블은 칸 위에 둔다
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { FlatList, Modal, Pressable, StyleSheet, Switch, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native'
import type { CodeItem } from '@shared/infosys/types'
import { searchKey } from '@shared/util'
import { toInputDate } from '@shared/xfdl/view'
import { usePalette } from '../theme'
import { Icon, Segmented } from './components'

export function FieldLabel({ text }: { text: string }): ReactNode {
  const p = usePalette()
  return (
    <Text style={[st.label, { color: p.sub }]} numberOfLines={2}>
      {text}
    </Text>
  )
}

export function TextField({
  label,
  value,
  onChange,
  disabled,
  keyboard,
  maxLength,
  secure,
  placeholder,
  multiline
}: {
  label?: string
  value: string
  onChange: (v: string) => void
  disabled?: boolean
  keyboard?: KeyboardTypeOptions
  maxLength?: number
  secure?: boolean
  placeholder?: string
  multiline?: boolean
}): ReactNode {
  const p = usePalette()
  return (
    <View style={st.field}>
      {label ? <FieldLabel text={label} /> : null}
      <TextInput
        style={[st.input, multiline && st.area, { backgroundColor: disabled ? p.cardAlt : p.card, color: disabled ? p.muted : p.text, borderColor: p.border }]}
        value={value}
        onChangeText={onChange}
        editable={!disabled}
        keyboardType={keyboard}
        maxLength={maxLength}
        secureTextEntry={secure}
        placeholder={placeholder}
        placeholderTextColor={p.muted}
        multiline={multiline}
        accessibilityLabel={label}
      />
    </View>
  )
}

/** 고르기: 누르면 아래에서 목록이 올라온다 (항목이 많으면 찾기 칸) */
export function SelectField({ label, value, options, onChange, disabled }: { label?: string; value: string; options: CodeItem[]; onChange: (v: string) => void; disabled?: boolean }): ReactNode {
  const p = usePalette()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const current = options.find((o) => o.code === value)
  const shown = useMemo(() => {
    const key = searchKey(q)
    return key ? options.filter((o) => searchKey(o.name).includes(key) || searchKey(o.code).includes(key)) : options
  }, [options, q])
  useEffect(() => {
    if (!open) setQ('')
  }, [open])
  return (
    <View style={st.field}>
      {label ? <FieldLabel text={label} /> : null}
      <Pressable
        onPress={() => !disabled && setOpen(true)}
        style={[st.input, st.select, { backgroundColor: disabled ? p.cardAlt : p.card, borderColor: p.border }]}
        accessibilityRole="button"
        accessibilityLabel={`${label ?? '고르기'}: ${current?.name ?? (value || '선택')}`}
        accessibilityState={{ disabled: !!disabled }}
      >
        <Text style={{ color: current || value ? (disabled ? p.muted : p.text) : p.muted, fontSize: 16, flex: 1 }} numberOfLines={1}>
          {current?.name ?? (value || '선택')}
        </Text>
        <Icon name="chevron-down" size={18} color={p.muted} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(false)}>
        <Pressable style={st.backdrop} onPress={() => setOpen(false)} accessibilityLabel="닫기">
          <Pressable style={[st.sheet, { backgroundColor: p.card }]} onPress={() => undefined}>
            <View style={st.sheetHead}>
              <Text style={{ color: p.text, fontSize: 16, fontWeight: '700', flex: 1 }} numberOfLines={1}>
                {label ?? '고르기'}
              </Text>
              <Pressable onPress={() => setOpen(false)} hitSlop={10} accessibilityLabel="닫기">
                <Icon name="close" size={22} color={p.muted} />
              </Pressable>
            </View>
            {options.length > 8 ? (
              <TextInput style={[st.input, { backgroundColor: p.cardAlt, color: p.text, borderColor: p.border, marginHorizontal: 16 }]} value={q} onChangeText={setQ} placeholder="찾기" placeholderTextColor={p.muted} autoFocus />
            ) : null}
            <FlatList
              data={shown}
              keyExtractor={(o, i) => `${o.code}-${i}`}
              style={{ maxHeight: 420 }}
              contentContainerStyle={{ paddingVertical: 6 }}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const active = item.code === value
                return (
                  <Pressable
                    onPress={() => {
                      onChange(item.code)
                      setOpen(false)
                    }}
                    style={[st.option, active && { backgroundColor: p.accentSoft }]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text style={{ color: active ? p.accent : p.text, fontSize: 16, flex: 1, fontWeight: active ? '700' : '400' }}>{item.name || item.code}</Text>
                    {active ? <Icon name="checkmark" size={20} color={p.accent} /> : null}
                  </Pressable>
                )
              }}
              ListEmptyComponent={<Text style={{ color: p.muted, textAlign: 'center', padding: 20 }}>맞는 항목이 없어요</Text>}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}

/** 날짜: 숫자만 쳐도 2026-10-28 모양으로 보이고, 값은 YYYYMMDD 로 둔다 */
export function DateField({ label, value, onChange, disabled }: { label?: string; value: string; onChange: (v: string) => void; disabled?: boolean }): ReactNode {
  const p = usePalette()
  const [text, setText] = useState(() => toInputDate(value) || value)
  useEffect(() => {
    setText(toInputDate(value) || value)
  }, [value])
  return (
    <View style={st.field}>
      {label ? <FieldLabel text={label} /> : null}
      <TextInput
        style={[st.input, { backgroundColor: disabled ? p.cardAlt : p.card, color: disabled ? p.muted : p.text, borderColor: p.border }]}
        value={text}
        onChangeText={(t) => {
          const d = t.replace(/\D/g, '').slice(0, 8)
          setText(d.length >= 8 ? toInputDate(d) : d)
          onChange(d)
        }}
        editable={!disabled}
        keyboardType="number-pad"
        placeholder="YYYY-MM-DD"
        placeholderTextColor={p.muted}
        maxLength={10}
        accessibilityLabel={label}
      />
    </View>
  )
}

export function CheckField({ label, value, onChange, disabled }: { label: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }): ReactNode {
  const p = usePalette()
  return (
    <View style={[st.field, st.checkRow]}>
      <Text style={{ color: disabled ? p.muted : p.text, fontSize: 15.5, flex: 1 }}>{label}</Text>
      <Switch value={value} onValueChange={onChange} disabled={disabled} trackColor={{ true: p.accent }} accessibilityLabel={label} />
    </View>
  )
}

/** 라디오: 항목이 적으면 고르기 버튼, 많으면 목록 */
export function RadioField({ label, value, options, onChange, disabled }: { label?: string; value: string; options: CodeItem[]; onChange: (v: string) => void; disabled?: boolean }): ReactNode {
  if (options.length > 4 || options.some((o) => o.name.length > 8)) return <SelectField label={label} value={value} options={options} onChange={onChange} disabled={disabled} />
  return (
    <View style={[st.field, disabled && { opacity: 0.6 }]} pointerEvents={disabled ? 'none' : 'auto'}>
      {label ? <FieldLabel text={label} /> : null}
      <Segmented value={value} options={options.map((o) => ({ value: o.code, label: o.name || o.code }))} onChange={onChange} />
    </View>
  )
}

const st = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600' },
  input: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, minHeight: 48 },
  area: { minHeight: 96, textAlignVertical: 'top' },
  select: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 20, maxHeight: '80%', gap: 8 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 4 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingVertical: 13, minHeight: 50 }
})
