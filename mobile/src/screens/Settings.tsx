/** 설정: 화면 모양, 계정(자동 로그인·다른 세션·로그아웃), 앱 정보 (데스크톱 pages/SettingsPage.tsx 의 모바일판) */
import { useState, type ReactNode } from 'react'
import { Alert, Linking, Platform, StyleSheet, Text, TextInput, View } from 'react-native'
import { DEVELOPER_EMAIL, DEVELOPER_MAILTO, HOMEPAGE_URL } from '@shared/about'
import { fmtServerDate } from '@shared/format'
import { useApp } from '../app-context'
import type { ThemeSetting } from '../settings'
import { usePalette } from '../theme'
import { Button, Card, Segmented, SettingRow } from '../ui/components'
import { Screen } from '../ui/Screen'

const KEYSTORE = Platform.OS === 'ios' ? 'iOS 키체인' : 'Android Keystore'

/** 자동 로그인: 켜져 있으면 저장된 비밀번호 삭제, 꺼져 있으면 로그인한 채로 비밀번호만 넣어 켠다 */
function AutoLoginRow(): ReactNode {
  const p = usePalette()
  const { state, ctl } = useApp()
  const on = !!state.auth.autoLogin
  const [editing, setEditing] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const save = (): void => {
    void ctl.enableAutoLogin(password).then((r) => {
      if (r.ok) {
        setPassword('')
        setEditing(false)
        setError(null)
      } else setError(r.error)
    })
  }
  return (
    <View>
      <SettingRow
        label="자동 로그인"
        desc={
          error ??
          (on
            ? `켜짐 — 세션이 끊어지면 저장된 비밀번호로 다시 로그인해요 (${KEYSTORE}로 암호화해 저장).`
            : editing
              ? `${state.auth.savedLoginId ? `${state.auth.savedLoginId} 계정의 ` : ''}비밀번호를 ${KEYSTORE}로 암호화해 이 휴대폰에 저장해요. 틀리면 다음 자동 로그인 때 한 번 실패하고 바로 지워요.`
              : '꺼짐 — 세션이 끊어지면 비밀번호를 다시 입력해야 해요.')
        }
        right={on ? <Button small kind="secondary" label="삭제" onPress={() => void ctl.forgetPassword()} /> : !editing ? <Button small kind="secondary" label="켜기" onPress={() => setEditing(true)} /> : undefined}
      />
      {editing && !on ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', paddingBottom: 12 }}>
          <TextInput
            style={[st.input, { backgroundColor: p.cardAlt, color: p.text, borderColor: p.border }]}
            value={password}
            onChangeText={setPassword}
            placeholder="비밀번호"
            placeholderTextColor={p.muted}
            secureTextEntry
            autoFocus
            onSubmitEditing={() => password && save()}
            accessibilityLabel="비밀번호"
          />
          <Button small label="저장" onPress={save} disabled={!password} />
          <Button
            small
            kind="secondary"
            label="취소"
            onPress={() => {
              setEditing(false)
              setPassword('')
              setError(null)
            }}
          />
        </View>
      ) : null}
    </View>
  )
}

export function Settings(): ReactNode {
  const p = usePalette()
  const { state, ctl, push, toast } = useApp()
  const s = state.settings
  const auth = state.auth
  const user = auth.user
  const g = auth.globals
  const logout = (): void => {
    Alert.alert('로그아웃', '서버 세션을 끝내고 저장된 비밀번호도 지워요.', [
      { text: '취소', style: 'cancel' },
      { text: '로그아웃', style: 'destructive', onPress: () => void ctl.logout() }
    ])
  }
  return (
    <Screen title="설정" sub="화면 모양, 계정, 앱 정보">
      <Card title="화면" icon="color-palette-outline">
        <SettingRow first label="테마" desc="시스템을 따르거나 밝게·어둡게 고정해요." />
        <Segmented<ThemeSetting>
          value={s.theme}
          onChange={(theme) => void ctl.updateSettings({ theme })}
          options={[
            { value: 'system', label: '시스템' },
            { value: 'light', label: '밝게' },
            { value: 'dark', label: '어둡게' }
          ]}
        />
        <SettingRow label="조회 결과 보기" desc="카드: 한 건이 카드 하나 (휴대폰에서 읽기 쉬움). 표: 원래 모양대로 옆으로 넘기며 봐요. 화면마다 바꿀 수도 있어요." />
        <Segmented<'cards' | 'table'>
          value={s.gridView}
          onChange={(gridView) => void ctl.updateSettings({ gridView })}
          options={[
            { value: 'cards', label: '카드' },
            { value: 'table', label: '표' }
          ]}
        />
      </Card>

      <Card title="계정" icon="person-circle-outline">
        {user ? <SettingRow first label={`${user.name} (${user.stdNo})`} desc={`${user.deptName}${g?.userIp ? ` · 접속 IP ${g.userIp}` : ''}${user.email ? ` · ${user.email}` : ''}`} /> : null}
        <AutoLoginRow />
        <SettingRow label="세션" desc="서버 요청을 보낼 때마다 2시간이 다시 시작돼요. 위의 남은 시간을 누르면 연장돼요." right={<Button small kind="secondary" label="연장" onPress={() => void ctl.extendSession()} />} />
        {auth.otherSessions && auth.otherSessions.length > 0 ? (
          <SettingRow label="다른 곳의 세션" desc={auth.otherSessions.map((o) => `${o.ip} · ${fmtServerDate(o.loginAt)}`).join(', ')} right={<Button small kind="secondary" label="끊기" onPress={() => void ctl.endOtherSessions().then((r) => toast(r.ok ? '다른 곳의 세션을 끊었어요.' : r.error, r.ok ? 'info' : 'error'))} />} />
        ) : null}
        <SettingRow label="로그아웃" desc="저장된 비밀번호도 함께 지워요." right={<Button small kind="danger" label="로그아웃" icon="log-out-outline" onPress={logout} />} />
      </Card>

      <Card title="정보" icon="information-circle-outline">
        <SettingRow first label={`순천향 종합정보시스템 ${state.version}${state.demo ? ' (데모)' : ''}`} desc="학교와 관계없는 비공식 앱이에요. 종합정보시스템(TOBESOFT XPLATFORM)의 화면 정의를 학교 서버에서 받아 새 모습으로 보여 주고, 서버 요청은 원래 프로그램과 같은 방식으로 보내요." />
        <SettingRow label="소스 저장소" desc={HOMEPAGE_URL} onPress={() => void Linking.openURL(HOMEPAGE_URL)} right={<Text style={{ color: p.accent, fontWeight: '600' }}>열기</Text>} />
        <SettingRow label="문의" desc={DEVELOPER_EMAIL} onPress={() => void Linking.openURL(DEVELOPER_MAILTO)} right={<Text style={{ color: p.accent, fontWeight: '600' }}>메일</Text>} />
        <SettingRow label="오픈소스 라이선스" desc="앱에 들어간 오픈소스 패키지의 라이선스 안내문" onPress={() => push({ name: 'licenses' })} right={<Text style={{ color: p.accent, fontWeight: '600' }}>보기</Text>} />
      </Card>
    </Screen>
  )
}

const st = StyleSheet.create({
  input: { flex: 1, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 15, minHeight: 40 }
})
