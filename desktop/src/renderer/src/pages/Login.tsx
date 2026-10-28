import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, Eye, EyeOff, Info, LoaderCircle, LockKeyhole, MessageSquareText, School, ShieldCheck } from 'lucide-react'
import type { AppState } from '@common/ipc'
import { HOMEPAGE_URL } from '@shared/about'
import logoUrl from '../../../../resources/icon.png'
import { api } from '../api'
import { OS } from '../platform'
import { Segmented, TitleBar } from '../components'

/** 첫 실행 안내를 확인했는지 (이 PC 의 앱 저장소). 안내 내용이 크게 바뀌면 버전을 올려 다시 보여 준다 */
const FIRST_RUN_NOTICE_KEY = 'firstRunNoticeSeen'
const FIRST_RUN_NOTICE_VERSION = '1'
function firstRunNoticeSeen(): boolean {
  try {
    return localStorage.getItem(FIRST_RUN_NOTICE_KEY) === FIRST_RUN_NOTICE_VERSION
  } catch {
    return false
  }
}

function FirstRunNotice(): ReactNode {
  const [seen, setSeen] = useState(firstRunNoticeSeen)
  if (seen) return null
  const confirm = (): void => {
    try {
      localStorage.setItem(FIRST_RUN_NOTICE_KEY, FIRST_RUN_NOTICE_VERSION)
    } catch {
      /* 저장하지 못하면 다음에 다시 보여 준다 */
    }
    setSeen(true)
  }
  return (
    <div className="first-run-backdrop" role="dialog" aria-modal="true" aria-labelledby="first-run-title">
      <div className="first-run">
        <h2 id="first-run-title">시작하기 전에</h2>
        <p className="first-run-sub">이 앱을 쓰기 전에 알아 두세요.</p>
        <ul className="first-run-points">
          <li>
            <Info size={17} />
            <span>학교와 관계없는 비공식 앱이에요. 종합정보시스템의 화면 정의를 학교 서버에서 그대로 받아 새 모습으로 보여 줘요.</span>
          </li>
          <li>
            <School size={17} />
            <span>본인 계정으로만 로그인하세요. 학교가 비공식 프로그램 사용을 제한할 수 있어요.</span>
          </li>
          <li>
            <LockKeyhole size={17} />
            <span>자동 로그인을 켜면 비밀번호가 {OS.device} 에 암호화되어 저장돼요. 학번·비밀번호는 학교 서버(st.sch.ac.kr)로만 보내요.</span>
          </li>
        </ul>
        <button className="btn primary lg" onClick={confirm} autoFocus>
          확인
        </button>
      </div>
    </div>
  )
}

export function LoginScreen({ state, now }: { state: AppState; now: number }): ReactNode {
  const auth = state.auth
  const [submitting, setSubmitting] = useState(false)
  const busy = submitting || auth.status === 'checking' || auth.status === 'loggingIn'
  return (
    <div className="app">
      <TitleBar state={state} now={now} minimal />
      {auth.status !== 'checking' && <FirstRunNotice />}
      <div className="login-wrap">
        <div className="login-card">
          <img className="login-logo" src={logoUrl} alt="" />
          <h1>종합정보시스템</h1>
          {auth.status === 'authCode' ? <AuthCodeForm state={state} busy={busy} setSubmitting={setSubmitting} /> : <FormLogin state={state} busy={busy} setSubmitting={setSubmitting} />}
          <p className="login-foot">
            비공식 앱 · st.sch.ac.kr ·{' '}
            <button className="link-btn" onClick={() => void api.openExternal(HOMEPAGE_URL)}>
              소스 저장소
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

interface ModeProps {
  state: AppState
  busy: boolean
  setSubmitting: (v: boolean) => void
}

function FormLogin({ state, busy, setSubmitting }: ModeProps): ReactNode {
  const auth = state.auth
  const divisions = state.divisions
  const [divCode, setDivCode] = useState<string>(auth.savedDivCode ?? divisions[0]?.code ?? 'C0080003')
  const [loginId, setLoginId] = useState(auth.savedLoginId ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState<string | null>(auth.error ?? null)
  const [notices, setNotices] = useState<string[]>([])
  const passwordRef = useRef<HTMLInputElement>(null)
  const idRef = useRef<HTMLInputElement>(null)
  const checking = auth.status === 'checking'
  const hasSavedId = !!auth.savedLoginId

  useEffect(() => {
    if (!checking) (hasSavedId ? passwordRef : idRef).current?.focus()
  }, [checking, hasSavedId])
  useEffect(() => {
    if (auth.error) setError(auth.error)
  }, [auth.error])
  useEffect(() => {
    if (!divisions.some((d) => d.code === divCode) && divisions[0]) setDivCode(divisions[0].code)
  }, [divisions, divCode])

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    if (busy) return
    if (!loginId.trim() || !password) {
      setError('학번(사번)과 비밀번호를 입력해 주세요.')
      return
    }
    setSubmitting(true)
    setError(null)
    setNotices([])
    const result = await api.login({ id: loginId.trim(), password, divCode, remember })
    setSubmitting(false)
    if (result.ok) {
      setPassword('')
      return
    }
    if (result.stage === 'auth-code') {
      setPassword('')
      return
    }
    setError(result.error)
    setNotices(result.notices ?? [])
    if (result.reason === 'bad-credentials') {
      setPassword('')
      passwordRef.current?.focus()
    }
  }

  return (
    <>
      <p className="login-sub">순천향대 종합정보시스템 계정으로 로그인하세요</p>
      <form className="login-form" onSubmit={(e) => void submit(e)}>
        <Segmented value={divCode} onChange={setDivCode} options={divisions.slice(0, 4).map((d) => ({ value: d.code, label: d.name }))} />
        <input ref={idRef} className="login-input" placeholder="학번 / 사번" autoComplete="username" inputMode="numeric" value={loginId} onChange={(e) => setLoginId(e.target.value)} disabled={busy} />
        <div className="password-field">
          <input ref={passwordRef} className="login-input" type={showPassword ? 'text' : 'password'} placeholder="비밀번호" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} />
          <button type="button" className="icon-btn" title={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'} onClick={() => setShowPassword((v) => !v)} tabIndex={-1}>
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        <label className="check login-remember">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} disabled={busy} />
          자동 로그인
          <span className="hint">비밀번호를 {OS.device} 에 암호화해 저장</span>
        </label>
        <button className="btn primary lg" type="submit" disabled={busy}>
          {busy && <LoaderCircle size={18} className="spin" />}
          {checking ? '자동 로그인 중…' : busy ? '로그인 중…' : '로그인'}
        </button>
      </form>
      {error && !busy && (
        <div className="login-error">
          {error}
          {notices.map((n, i) => (
            <div key={i} className="login-notice">
              {n}
            </div>
          ))}
        </div>
      )}
      <ul className="login-points">
        <li>
          <ShieldCheck size={16} />
          <span>입력한 학번·비밀번호는 학교 종합정보시스템 서버(st.sch.ac.kr)로만 전송돼요. 원래 프로그램과 같은 로그인 요청이에요.</span>
        </li>
        <li>
          <LockKeyhole size={16} />
          <span>
            자동 로그인을 켜면 비밀번호가 {OS.keystore}(으)로 암호화되어 {OS.device} 에만 저장되고, 로그아웃하면 삭제돼요.
          </span>
        </li>
        <li>
          <School size={16} />
          <span>비밀번호 변경·찾기는 포털(portal.sch.ac.kr)에서 할 수 있어요.</span>
        </li>
      </ul>
    </>
  )
}

/** 추가인증: 휴대폰으로 받은 6자리 인증번호 */
function AuthCodeForm({ state, busy, setSubmitting }: ModeProps): ReactNode {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<string | null>(null)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    if (busy || code.length < 6) {
      setError('6자리 인증번호를 입력해 주세요.')
      return
    }
    setSubmitting(true)
    setError(null)
    const r = await api.verifyAuthCode(code)
    setSubmitting(false)
    if (r.ok) return
    if (r.stage === undefined) {
      setError(r.error)
      setCode('')
      ref.current?.focus()
    }
  }
  const resend = async (): Promise<void> => {
    setSent(null)
    const r = await api.resendAuthCode()
    setSent(r.ok ? '인증번호를 다시 보냈어요.' : r.error)
  }
  return (
    <>
      <p className="login-sub">추가인증이 필요한 계정이에요</p>
      <form className="login-form" onSubmit={(e) => void submit(e)}>
        <div className="login-popup-info">
          <MessageSquareText size={18} />
          <span>
            {state.auth.user?.name ? `${state.auth.user.name}님, ` : ''}휴대폰 {state.auth.authCodeMasked ?? ''} 으로 보낸 6자리 인증번호를 입력해 주세요.
          </span>
        </div>
        <input ref={ref} className="login-input code" placeholder="인증번호 6자리" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} disabled={busy} />
        <button className="btn primary lg" type="submit" disabled={busy}>
          {busy && <LoaderCircle size={18} className="spin" />}
          {busy ? '확인 중…' : '확인'}
        </button>
      </form>
      {error && !busy && <p className="login-error">{error}</p>}
      {sent && <p className="login-sent">{sent}</p>}
      <div className="login-code-actions">
        <button className="link-btn" onClick={() => void resend()} disabled={busy}>
          인증번호 다시 받기
        </button>
        <button className="link-btn" onClick={() => void api.cancelAuthCode()} disabled={busy}>
          <ArrowLeft size={13} /> 처음으로
        </button>
      </div>
    </>
  )
}
