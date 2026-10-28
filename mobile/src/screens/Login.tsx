/** 로그인 화면: 사용자구분·학번·비밀번호 (데스크톱 pages/Login.tsx 의 모바일판). 추가인증(SMS)이 필요하면 인증번호 입력 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Image, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native'
import { HOMEPAGE_URL, SCH_PORTAL_URL } from '@shared/about'
import type { AppState, Controller } from '../controller'
import { FIRST_RUN_NOTICE_VERSION } from '../settings'
import { usePalette } from '../theme'
import { Button, Icon, Segmented, type IconName } from '../ui/components'

interface Props {
  state: AppState
  ctl: Controller
}

const KEYSTORE = Platform.OS === 'ios' ? 'iOS 키체인' : 'Android Keystore'

function Point({ icon, text }: { icon: IconName; text: string }): ReactNode {
  const p = usePalette()
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
      <Icon name={icon} size={16} color={p.ok} />
      <Text style={{ color: p.muted, fontSize: 12.5, flex: 1, lineHeight: 18 }}>{text}</Text>
    </View>
  )
}

function FormLogin({ state, ctl }: Props): ReactNode {
  const p = usePalette()
  const auth = state.auth
  const divisions = state.divisions.slice(0, 4)
  const [divCode, setDivCode] = useState<string>(auth.savedDivCode ?? divisions[0]?.code ?? 'C0080003')
  const [loginId, setLoginId] = useState(auth.savedLoginId ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [localError, setError] = useState<string | null>(null)
  const [notices, setNotices] = useState<string[]>([])
  const error = localError ?? auth.error ?? null
  const pwRef = useRef<TextInput>(null)
  const checking = auth.status === 'checking'
  const busy = checking || auth.status === 'loggingIn'

  useEffect(() => {
    if (!divisions.some((d) => d.code === divCode) && divisions[0]) setDivCode(divisions[0].code)
  }, [divisions, divCode])

  const submit = async (): Promise<void> => {
    if (busy) return
    if (!loginId.trim() || !password) {
      setError('학번(사번)과 비밀번호를 입력해 주세요.')
      return
    }
    setError(null)
    setNotices([])
    const result = await ctl.login({ id: loginId.trim(), password, divCode, remember })
    if (result.ok || result.stage === 'auth-code') {
      setPassword('')
      return
    }
    setError(result.error)
    setNotices(result.notices ?? [])
    if (result.reason === 'bad-credentials') {
      setPassword('')
      pwRef.current?.focus()
    }
  }

  const input = [st.input, { backgroundColor: p.cardAlt, color: p.text, borderColor: p.border }]
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: p.sub, fontSize: 14, textAlign: 'center' }}>순천향대 종합정보시스템 계정으로 로그인하세요</Text>
      {divisions.length > 1 ? <Segmented value={divCode} onChange={setDivCode} options={divisions.map((d) => ({ value: d.code, label: d.name }))} /> : null}
      <TextInput
        style={input}
        placeholder="학번 / 사번"
        placeholderTextColor={p.muted}
        autoComplete="username"
        textContentType="username"
        keyboardType="number-pad"
        value={loginId}
        onChangeText={setLoginId}
        editable={!busy}
        returnKeyType="next"
        onSubmitEditing={() => pwRef.current?.focus()}
        accessibilityLabel="학번 또는 사번"
      />
      <View>
        <TextInput
          ref={pwRef}
          style={[input, { paddingRight: 48 }]}
          placeholder="비밀번호"
          placeholderTextColor={p.muted}
          autoComplete="current-password"
          textContentType="password"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
          editable={!busy}
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
          accessibilityLabel="비밀번호"
        />
        <Pressable onPress={() => setShowPassword((v) => !v)} style={st.eye} hitSlop={8} accessibilityLabel={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'} accessibilityRole="button">
          <Icon name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={p.muted} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Switch value={remember} onValueChange={setRemember} disabled={busy} trackColor={{ true: p.accent }} accessibilityLabel="자동 로그인" />
        <View style={{ flex: 1 }}>
          <Text style={{ color: p.text, fontSize: 14 }}>자동 로그인</Text>
          <Text style={{ color: p.muted, fontSize: 12 }}>비밀번호를 이 휴대폰에 암호화해 저장</Text>
        </View>
      </View>
      <Button label={checking ? '자동 로그인 중…' : busy ? '로그인 중…' : '로그인'} onPress={() => void submit()} busy={busy} />
      {error && !busy ? (
        <View style={{ gap: 4 }}>
          <Text style={[st.error, { color: p.critical }]}>{error}</Text>
          {notices.map((n, i) => (
            <Text key={i} style={{ color: p.muted, fontSize: 12.5, textAlign: 'center', lineHeight: 18 }}>
              {n}
            </Text>
          ))}
        </View>
      ) : null}
      <View style={{ gap: 8, marginTop: 8 }}>
        <Point icon="shield-checkmark-outline" text="입력한 학번·비밀번호는 학교 종합정보시스템 서버(st.sch.ac.kr)로만 전송돼요. 원래 프로그램과 같은 로그인 요청이에요." />
        <Point icon="lock-closed-outline" text={`자동 로그인을 켜면 비밀번호가 휴대폰의 보안 저장소(${KEYSTORE})로 암호화되어 저장되고, 로그아웃하면 삭제돼요.`} />
        <Point icon="school-outline" text="비밀번호 변경·찾기는 포털(portal.sch.ac.kr)에서 할 수 있어요. 학교가 비공식 프로그램 사용을 제한할 수 있으니 본인 계정으로만 로그인하세요." />
      </View>
    </View>
  )
}

/** 추가인증: 휴대폰으로 받은 6자리 인증번호 */
function AuthCodeForm({ state, ctl }: Props): ReactNode {
  const p = usePalette()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (): Promise<void> => {
    if (busy) return
    if (code.length < 6) {
      setError('6자리 인증번호를 입력해 주세요.')
      return
    }
    setBusy(true)
    setError(null)
    const r = await ctl.verifyAuthCode(code)
    setBusy(false)
    if (r.ok) return
    if (r.stage === undefined) {
      setError(r.error)
      setCode('')
    }
  }
  const resend = async (): Promise<void> => {
    setSent(null)
    const r = await ctl.resendAuthCode()
    setSent(r.ok ? '인증번호를 다시 보냈어요.' : r.error)
  }
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: p.sub, fontSize: 14, textAlign: 'center' }}>추가인증이 필요한 계정이에요</Text>
      <View style={[st.info, { backgroundColor: p.cardAlt }]}>
        <Icon name="chatbubble-ellipses-outline" size={18} color={p.accent} />
        <Text style={{ color: p.sub, fontSize: 13.5, flex: 1, lineHeight: 19 }}>
          {state.auth.user?.name ? `${state.auth.user.name}님, ` : ''}휴대폰 {state.auth.authCodeMasked ?? ''} 으로 보낸 6자리 인증번호를 입력해 주세요.
        </Text>
      </View>
      <TextInput
        style={[st.input, st.code, { backgroundColor: p.cardAlt, color: p.text, borderColor: p.border }]}
        placeholder="인증번호 6자리"
        placeholderTextColor={p.muted}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={6}
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
        editable={!busy}
        autoFocus
        onSubmitEditing={() => void submit()}
        accessibilityLabel="인증번호"
      />
      <Button label={busy ? '확인 중…' : '확인'} onPress={() => void submit()} busy={busy} />
      {error && !busy ? <Text style={[st.error, { color: p.critical }]}>{error}</Text> : null}
      {sent ? <Text style={{ color: p.ok, fontSize: 13, textAlign: 'center' }}>{sent}</Text> : null}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 24 }}>
        <Pressable onPress={() => void resend()} disabled={busy} hitSlop={8} accessibilityRole="button">
          <Text style={{ color: p.accent, fontSize: 13.5, fontWeight: '600' }}>인증번호 다시 받기</Text>
        </Pressable>
        <Pressable onPress={() => ctl.cancelAuthCode()} disabled={busy} hitSlop={8} accessibilityRole="button">
          <Text style={{ color: p.muted, fontSize: 13.5, fontWeight: '600' }}>처음으로</Text>
        </Pressable>
      </View>
    </View>
  )
}

/** 처음 켰을 때 한 번: 비공식 앱·본인 계정·비밀번호 저장 안내. 확인을 누르면 설정에 기록해 다시 보이지 않는다 */
function FirstRunNotice({ state, ctl }: Props): ReactNode {
  const p = usePalette()
  const [dismissed, setDismissed] = useState(false)
  // 저장된 비밀번호로 자동 로그인하는 중에는 띄우지 않는다
  const visible = !dismissed && state.settings.firstRunNoticeSeen < FIRST_RUN_NOTICE_VERSION && state.auth.status !== 'checking' && state.auth.status !== 'loggingIn'
  const confirm = (): void => {
    setDismissed(true)
    void ctl.updateSettings({ firstRunNoticeSeen: FIRST_RUN_NOTICE_VERSION })
  }
  const line = (icon: IconName, text: string): ReactNode => (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
      <Icon name={icon} size={18} color={p.accent} />
      <Text style={{ color: p.sub, fontSize: 14, lineHeight: 20, flex: 1 }}>{text}</Text>
    </View>
  )
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setDismissed(true)}>
      <View style={st.backdrop}>
        <View style={[st.dialog, { backgroundColor: p.card, borderColor: p.border }]}>
          <Text style={{ color: p.text, fontSize: 18, fontWeight: '800' }}>시작하기 전에</Text>
          <View style={{ gap: 10 }}>
            {line('information-circle-outline', '학교와 관계없는 비공식 앱이에요. 종합정보시스템의 화면 정의를 학교 서버에서 그대로 받아 새 모습으로 보여 줘요.')}
            {line('school-outline', '본인 계정으로만 로그인하세요. 학교가 비공식 프로그램 사용을 제한할 수 있어요.')}
            {line('lock-closed-outline', `자동 로그인을 켜면 비밀번호가 이 휴대폰(${KEYSTORE})에 암호화되어 저장돼요. 학번·비밀번호는 학교 서버(st.sch.ac.kr)로만 보내요.`)}
          </View>
          <Button label="확인" onPress={confirm} />
        </View>
      </View>
    </Modal>
  )
}

export function Login({ state, ctl }: Props): ReactNode {
  const p = usePalette()
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: p.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={st.wrap} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <Image source={require('../../assets/icon.png')} style={st.logo} accessibilityIgnoresInvertColors />
          <Text style={{ color: p.text, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 }}>순천향 종합정보시스템</Text>
          {state.demo ? <Text style={{ color: p.accent, fontSize: 12, fontWeight: '700' }}>데모 — 비밀번호 sms = 추가인증, wrong = 실패</Text> : null}
        </View>
        <View style={[st.card, { backgroundColor: p.card, borderColor: p.border }]}>
          {state.auth.status === 'authCode' ? <AuthCodeForm state={state} ctl={ctl} /> : <FormLogin state={state} ctl={ctl} />}
        </View>
        <Text style={{ color: p.muted, fontSize: 11.5, textAlign: 'center' }}>
          비공식 앱 · st.sch.ac.kr ·{' '}
          <Text style={{ color: p.accent }} onPress={() => void Linking.openURL(HOMEPAGE_URL)}>
            소스 저장소
          </Text>
          {' · '}
          <Text style={{ color: p.accent }} onPress={() => void Linking.openURL(SCH_PORTAL_URL)}>
            포털
          </Text>
        </Text>
      </ScrollView>
      <FirstRunNotice state={state} ctl={ctl} />
    </KeyboardAvoidingView>
  )
}

const st = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 18, maxWidth: 480, width: '100%', alignSelf: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.45)', justifyContent: 'center', padding: 24 },
  dialog: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 22, gap: 16, maxWidth: 440, width: '100%', alignSelf: 'center' },
  logo: { width: 76, height: 76, borderRadius: 18 },
  card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 18 },
  input: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 16, minHeight: 50 },
  code: { textAlign: 'center', fontSize: 22, letterSpacing: 6 },
  eye: { position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' },
  error: { textAlign: 'center', fontSize: 13.5, lineHeight: 19 },
  info: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 12, alignItems: 'flex-start' }
})
