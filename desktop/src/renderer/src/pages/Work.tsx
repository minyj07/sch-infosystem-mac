import { useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useApp } from '../app-context'
import { GlideMark } from '../motion'
import { FormPage } from './FormPage'

/**
 * 열어 둔 업무 화면들. 보이지 않는 화면도 그대로 두어(display:none) 입력한 값과 조회 결과가 남는다 (원래 앱의 MDI 탭)
 */
export function WorkPage({ activeKey }: { activeKey: string | null }): ReactNode {
  const { openPages, navigate, closePage, closeAllPages } = useApp()
  const strip = useRef<HTMLDivElement>(null)
  if (openPages.length === 0 || !activeKey) return null
  return (
    <div className="work">
      <div className="work-tabs has-glide" ref={strip} role="tablist">
        <GlideMark host={strip} selector=".work-tab.active" watch={activeKey} className="seg-glide" />
        {openPages.map((p) => (
          <div key={p.key} role="tab" aria-selected={p.key === activeKey} tabIndex={0} className={`work-tab ${p.key === activeKey ? 'active' : ''}`} onClick={() => navigate({ name: 'work', key: p.key })} onKeyDown={(e) => e.key === 'Enter' && navigate({ name: 'work', key: p.key })} title={p.menu.fullPath ?? p.menu.name}>
            <span className="work-tab-name">{p.menu.name}</span>
            <button
              className="work-tab-close"
              title="닫기 (Ctrl+W)"
              onClick={(e) => {
                e.stopPropagation()
                closePage(p.key)
              }}
            >
              <X size={13} />
            </button>
          </div>
        ))}
        {openPages.length > 1 && (
          <button className="link-btn work-close-all" onClick={closeAllPages}>
            모두 닫기
          </button>
        )}
      </div>
      {openPages.map((p) => (
        <div key={p.key} className="work-pane" hidden={p.key !== activeKey}>
          <FormPage page={p} active={p.key === activeKey} />
        </div>
      ))}
    </div>
  )
}
