import { useState, type ReactNode } from 'react'
import { ExternalLink, FolderOpen, LogOut, Monitor, Moon, ScrollText, Sun, UserRound } from 'lucide-react'
import type { ThemeSetting } from '@common/ipc'
import { DEVELOPER_EMAIL, DEVELOPER_MAILTO, HOMEPAGE_URL } from '@shared/about'
import { fmtServerDate } from '@shared/format'
import { api } from '../api'
import { useApp } from '../app-context'
import { Card, Segmented, Switch } from '../components'
import { OS } from '../platform'

function Row({ label, desc, children }: { label: string; desc?: ReactNode; children?: ReactNode }): ReactNode {
  return (
    <div className="setting-row">
      <div className="setting-text">
        <div className="setting-label">{label}</div>
        {desc && <div className="setting-desc">{desc}</div>}
      </div>
      {children && <div className="setting-control">{children}</div>}
    </div>
  )
}

/** 자동 로그인: 켜져 있으면 저장된 비밀번호 삭제, 꺼져 있으면 로그인한 채로 비밀번호만 넣어 켠다 */
function AutoLoginRow({ on, loginId }: { on: boolean; loginId?: string }): ReactNode {
  const [editing, setEditing] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const save = (): void => {
    void api.enableAutoLogin(password).then((r) => {
      if (r.ok) {
        setPassword('')
        setEditing(false)
        setError(null)
      } else setError(r.error)
    })
  }
  return (
    <Row
      label="자동 로그인"
      desc={
        error ? (
          <span className="text-critical">{error}</span>
        ) : on ? (
          `켜짐 — 세션이 끊어지면 저장된 비밀번호로 다시 로그인해요. (${OS.keystore}(으)로 암호화되어 저장됨)`
        ) : editing ? (
          `${loginId ? `${loginId} 계정의 ` : ''}비밀번호를 ${OS.keystore}(으)로 암호화해 ${OS.device} 에 저장해요. 틀리면 다음 자동 로그인 때 한 번 실패하고 바로 지워요 (계정이 잠기지 않게).`
        ) : (
          '꺼짐 — 세션이 끊어지면 비밀번호를 다시 입력해야 해요.'
        )
      }
    >
      {on ? (
        <button className="btn" onClick={() => void api.forgetPassword()}>
          저장된 비밀번호 삭제
        </button>
      ) : editing ? (
        <div className="setting-inline">
          <input
            className="text-input"
            type="password"
            value={password}
            placeholder="비밀번호"
            autoComplete="current-password"
            autoFocus
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && password) save()
            }}
          />
          <button className="btn primary" onClick={save} disabled={!password}>
            저장
          </button>
          <button
            className="btn"
            onClick={() => {
              setEditing(false)
              setPassword('')
              setError(null)
            }}
          >
            취소
          </button>
        </div>
      ) : (
        <button className="btn" onClick={() => setEditing(true)}>
          켜기
        </button>
      )}
    </Row>
  )
}

export function SettingsPage(): ReactNode {
  const { state, openExternal, toast } = useApp()
  const s = state.settings
  const auth = state.auth
  const user = auth.user
  const g = auth.globals
  const [confirmLogout, setConfirmLogout] = useState(false)
  const update = (patch: Partial<typeof s>): void => void api.updateSettings(patch)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>설정</h1>
          <p className="page-sub">화면 모양, 계정, 앱 정보</p>
        </div>
      </div>
      <div className="stack">
        <Card title="화면">
          <Row label="테마" desc="시스템을 따르거나 밝게·어둡게 고정해요.">
            <Segmented<ThemeSetting>
              value={s.theme}
              onChange={(v) => update({ theme: v })}
              options={[
                { value: 'system', label: '시스템', icon: Monitor },
                { value: 'light', label: '밝게', icon: Sun },
                { value: 'dark', label: '어둡게', icon: Moon }
              ]}
            />
          </Row>
          <Row label="표 밀도" desc="조회 결과 표의 줄 간격이에요.">
            <Segmented<'comfortable' | 'compact'>
              value={s.density}
              onChange={(v) => update({ density: v })}
              options={[
                { value: 'comfortable', label: '보통' },
                { value: 'compact', label: '촘촘하게' }
              ]}
            />
          </Row>
          <Row label="화면 확대" desc={`${OS.modKey} + / − / 0 또는 ${OS.modKey}+휠로 바꿀 수 있어요. 지금 ${Math.round(100 * Math.pow(1.2, s.zoomLevel))}%`}>
            <button className="btn" onClick={() => update({ zoomLevel: 0 })} disabled={s.zoomLevel === 0}>
              실제 크기
            </button>
          </Row>
        </Card>

        <Card title="계정" icon={UserRound}>
          {user && (
            <Row label={`${user.name} (${user.stdNo})`} desc={`${user.deptName}${g?.userIp ? ` · 접속 IP ${g.userIp}` : ''}${user.email ? ` · ${user.email}` : ''}`} />
          )}
          <AutoLoginRow on={!!auth.autoLogin} loginId={auth.savedLoginId} />
          <Row label="창을 닫을 때 세션 반납" desc="앱을 끝낼 때 서버에 세션을 반납해요 (저장된 비밀번호는 그대로라 다음에 자동 로그인돼요). 끄면 2시간 동안 서버 세션이 남아요.">
            <Switch checked={s.logoutOnClose} onChange={(v) => update({ logoutOnClose: v })} label="창을 닫을 때 세션 반납" />
          </Row>
          {auth.otherSessions && auth.otherSessions.length > 0 && (
            <Row label="다른 곳의 세션" desc={auth.otherSessions.map((o) => `${o.ip} · ${fmtServerDate(o.loginAt)}`).join(', ')}>
              <button className="btn" onClick={() => void api.endOtherSessions().then((r) => toast(r.ok ? '다른 곳의 세션을 끊었어요.' : r.error, r.ok ? 'info' : 'error'))}>
                끊기
              </button>
            </Row>
          )}
          <Row label="로그아웃" desc="저장된 비밀번호도 함께 지워요.">
            {confirmLogout ? (
              <div className="setting-inline">
                <button className="btn primary" onClick={() => void api.logout()}>
                  <LogOut size={15} /> 로그아웃
                </button>
                <button className="btn" onClick={() => setConfirmLogout(false)}>
                  취소
                </button>
              </div>
            ) : (
              <button className="btn" onClick={() => setConfirmLogout(true)}>
                <LogOut size={15} /> 로그아웃
              </button>
            )}
          </Row>
        </Card>

        <Card title="정보">
          <Row label={`순천향 종합정보시스템 ${state.version}`} desc="학교와 관계없는 비공식 앱이에요. 종합정보시스템(TOBESOFT XPLATFORM)의 화면 정의를 학교 서버에서 받아 새 모습으로 보여 주고, 서버 요청은 원래 프로그램과 같은 방식으로 보내요." />
          <Row label="소스 저장소" desc={HOMEPAGE_URL}>
            <button className="btn" onClick={() => openExternal(HOMEPAGE_URL)}>
              <ExternalLink size={15} /> 열기
            </button>
          </Row>
          <Row label="문의" desc={DEVELOPER_EMAIL}>
            <button className="btn" onClick={() => openExternal(DEVELOPER_MAILTO)}>
              메일 보내기
            </button>
          </Row>
          <Row label="오픈소스 라이선스" desc="앱에 들어간 오픈소스 패키지의 라이선스 안내문">
            <button className="btn" onClick={() => void api.openNotices().then((r) => r && toast(r, 'error'))}>
              <ScrollText size={15} /> 보기
            </button>
          </Row>
          <Row label="앱 데이터 폴더" desc="설정·로그가 저장된 폴더">
            <button className="btn" onClick={() => void api.openDataFolder()}>
              <FolderOpen size={15} /> 열기
            </button>
          </Row>
        </Card>
      </div>
    </div>
  )
}
