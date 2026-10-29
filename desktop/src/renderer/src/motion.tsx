/**
 * 화면 움직임 (데스크톱). 곡선·스프링·시간은 shared/motion.ts, 규칙과 이유는 저장소 루트의 MOTION.md.
 * 운영체제에서 움직임을 줄였으면(Windows '애니메이션 효과' 끔, macOS '동작 줄이기') 움직이지 않고 바로 바뀐다.
 */
import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { DURATION, EASE_CSS, Glide, SPRINGS, springToCss, type Box, type GlideFrame, type Spring } from '@shared/motion'

const reduceQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
export const reducedMotion = (): boolean => reduceQuery?.matches ?? false

/** 곡선·스프링·시간을 CSS 변수로 (styles.css 가 쓴다) — 앱을 띄울 때 한 번 */
export function installMotionCss(root: HTMLElement = document.documentElement): void {
  const spring = (name: string, s: Spring): void => {
    const { easing, ms } = springToCss(s)
    root.style.setProperty(`--spring-${name}`, easing)
    root.style.setProperty(`--spring-${name}-ms`, `${ms}ms`)
  }
  root.style.setProperty('--ease-out', EASE_CSS)
  root.style.setProperty('--dur-quick', `${DURATION.quick}ms`)
  root.style.setProperty('--dur-exit', `${DURATION.exit}ms`)
  root.style.setProperty('--dur-enter', `${DURATION.enter}ms`)
  root.style.setProperty('--dur-item', `${DURATION.item}ms`)
  spring('press', SPRINGS.press)
  spring('flood', SPRINGS.flood)
  spring('drain', SPRINGS.drain)
  spring('slide', SPRINGS.slide)
}

/* ───────── 화면 바꾸기 (View Transitions) ───────── */

interface ViewTransitionLike {
  ready: Promise<unknown>
  finished: Promise<unknown>
}
type TransitionDocument = Document & { startViewTransition?: (update: () => void) => ViewTransitionLike }

export interface PageMove {
  /** 누른 카드 — 이 카드가 새 화면으로 퍼진다 */
  from?: HTMLElement | null
  /** 뒤로 가기 — 돌아가는 화면이 왼쪽에서 들어온다 (into 가 있으면 지금 화면이 그 카드로 줄어든다) */
  back?: boolean
  /** 뒤로 갈 때 지금 화면이 이 카드(data-flood)로 줄어든다 */
  into?: string
  /**
   * 화면들은 메뉴 방향으로 나란히 있다 (App 이 정한다): 사이드바 메뉴가 바뀌면 세로(y) — 아래 메뉴(next)는 아래에서, 위 메뉴(prev)는
   * 위에서. 같은 메뉴 안에서 안쪽 화면으로 들어가고 나오는 것은 가로(x) — 들어갈 때(next) 오른쪽에서, 나올 때(prev) 왼쪽에서
   */
  axis?: 'x' | 'y'
  dir?: 'next' | 'prev'
  /** 같은 화면 안에서 메뉴 옮기기 — 그 아래 내용(.course-tab)만 옆으로 넘어간다 */
  tab?: 'next' | 'prev'
}

let transitionSeq = 0

/** 새 화면은 한 장으로 같이 들어온다 — 덩어리가 차례로 올라오는 등장(styles.css 의 rise)은 화면을 바꿀 때 건너뛴다 */
function settleRise(): void {
  for (const el of document.querySelectorAll('.content .page > *')) {
    for (const a of el.getAnimations()) if (a instanceof CSSAnimation && a.animationName === 'rise') a.finish()
  }
}

/**
 * 화면 바꾸기: 화면들은 메뉴 방향으로 나란히 있어서, 옛 화면과 새 화면이 붙은 채로 같이 넘어간다 — 사이드바 메뉴는 세로로
 * (page-y-next·page-y-prev), 같은 메뉴 안의 안쪽 화면은 가로로 (page-x-next·page-x-prev), 과목 메뉴는 그 아래 내용만 가로로
 * (tab-next·tab-prev). 카드를 눌렀으면 그 카드가 화면으로 퍼지고 (flood), 카드에서 연 화면을 닫으면 원래 카드로 줄어든다 (return).
 * 모양은 styles.css 의 ::view-transition — 그림은 내용 영역(.content) 안에만 그린다
 */
export function pageTransition(update: () => void, move: PageMove = {}): void {
  const doc = document as TransitionDocument
  if (typeof doc.startViewTransition !== 'function' || reducedMotion()) {
    update()
    return
  }
  const root = document.documentElement
  const dir = move.back ? 'prev' : (move.dir ?? 'next')
  const mode = move.tab ? `tab-${move.tab}` : move.from ? 'flood' : move.back && move.into ? 'return' : `page-${move.axis ?? 'x'}-${dir}`
  const seq = ++transitionSeq
  // 내용 영역 밖(사이드바·제목 표시줄)으로는 그리지 않는다 — 넘어가는 화면이 사이드바 위로 지나가지 않게
  const area = document.querySelector('.content')?.getBoundingClientRect()
  if (area) root.style.setProperty('--vt-clip', `inset(${area.top}px ${innerWidth - area.right}px ${innerHeight - area.bottom}px ${area.left}px)`)
  // 메뉴 옮기기: 내용 칸(.course-tab)이 내용 영역 끝까지 빠져나가는 거리, 옛 내용이 스크롤돼 있던 자리 (아래에서 새 자리와 비교)
  const tab = move.tab ? document.querySelector('.course-tab')?.getBoundingClientRect() : undefined
  if (tab && area) root.style.setProperty('--vt-stride', `${Math.max(tab.right - area.left, area.right - tab.left)}px`)
  else root.style.removeProperty('--vt-stride')
  root.style.removeProperty('--vt-shift')
  // 옛 화면을 찍기 전에: 화면 영역과 누른 카드에 이름을 붙인다
  root.dataset.vt = mode
  if (move.from) move.from.style.viewTransitionName = 'flood'
  let into: HTMLElement | null = null
  const vt = doc.startViewTransition(() => {
    // 새 화면: 옛 화면에만 붙인 이름은 떼고 (같은 이름이 둘이면 전환이 취소된다) 새 화면 쪽에 붙인다
    if (move.from) move.from.style.viewTransitionName = ''
    root.dataset.vt = `${mode}-new`
    flushSync(update)
    settleRise()
    if (move.into) {
      into = document.querySelector<HTMLElement>(`[data-flood="${CSS.escape(move.into)}"]`)
      if (into) into.style.viewTransitionName = 'flood'
    }
    // 옛 내용 그림은 새 내용 자리에 놓이므로, 스크롤 때문에 달라진 높이만큼 옮겨 원래 보이던 자리에서 빠져나가게 한다
    const now = tab ? document.querySelector('.course-tab')?.getBoundingClientRect() : undefined
    if (tab && now) root.style.setProperty('--vt-shift', `${tab.top - now.top}px`)
  })
  // 연달아 누르면 앞의 전환은 건너뛰고 새 전환이 이어받는다 (그때 ready 가 거부되는 것은 정상)
  vt.ready.catch(() => {})
  void vt.finished.finally(() => {
    if (into) into.style.viewTransitionName = ''
    if (seq !== transitionSeq) return
    delete root.dataset.vt
    for (const p of ['--vt-clip', '--vt-stride', '--vt-shift']) root.style.removeProperty(p)
  })
}

/* ───────── 미끄러지는 표시 ───────── */

function draw(el: HTMLElement, f: GlideFrame): void {
  el.style.transform = `translate(${f.left}px, ${f.top}px)`
  el.style.width = `${Math.max(0, f.right - f.left)}px`
  el.style.height = `${Math.max(0, f.bottom - f.top)}px`
  el.style.borderRadius = `${f.radius}px`
  el.style.opacity = String(f.opacity)
  el.style.setProperty('--solid', f.solid.toFixed(3))
}

interface Animator {
  /** 다음 프레임 첫머리에 fn(그 프레임 시각)을 부르고 움직이기 시작한다 */
  schedule: (fn: (now: number) => void) => void
  kick: () => void
  paint: () => void
  stop: () => void
}

/**
 * 프레임마다 glide 를 움직여 el 에 그린다. 멈추면 루프도 멈춘다.
 * 새 움직임은 다음 프레임 시각으로 시작한다 — 화면 바꾸기(View Transition)가 그리기를 잠깐 멈추는 동안 움직임이 지나가 버리지 않게
 */
function animator(glide: Glide, el: () => HTMLElement | null): Animator {
  let raf = 0
  let pending: ((now: number) => void) | null = null
  const paint = (): void => {
    const node = el()
    if (node) draw(node, glide.frame())
  }
  const loop = (now: number): void => {
    const fn = pending
    pending = null
    fn?.(now)
    const moving = glide.step(now)
    paint()
    raf = moving || pending ? requestAnimationFrame(loop) : 0
  }
  const kick = (): void => {
    if (!raf) raf = requestAnimationFrame(loop)
  }
  return {
    schedule: (fn) => {
      pending = fn
      kick()
    },
    kick,
    paint,
    stop: () => {
      cancelAnimationFrame(raf)
      raf = 0
      pending = null
    }
  }
}

const radiusOf = (el: Element): number => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0

/**
 * 선택 표시가 항목 사이를 미끄러진다 (사이드바·탭): host 안에서 selector 에 맞는 요소를 따라간다.
 * watch 가 바뀌면 (선택이 바뀌면) 다시 찾는다. host 에 has-glide 클래스를 붙여 항목 자체의 선택 배경을 끈다
 */
export function GlideMark({ host, selector, watch, className }: { host: RefObject<HTMLElement | null>; selector: string; watch: unknown; className: string }): ReactNode {
  const mark = useRef<HTMLSpanElement>(null)
  const glide = useRef<Glide | null>(null)
  const anim = useRef<Animator | null>(null)
  if (!glide.current) glide.current = new Glide({ far: 360, dot: 5 })
  if (!anim.current) anim.current = animator(glide.current, () => mark.current)

  const follow = useRef<(same: boolean) => void>(() => {})
  follow.current = (same) => {
    const g = glide.current
    const a = anim.current
    if (!g || !a) return
    const apply = (now: number): void => {
      const h = host.current
      const active = h?.querySelector(selector)
      if (!h || !active) {
        g.hide(now, reducedMotion())
        return
      }
      const r = active.getBoundingClientRect()
      const o = h.getBoundingClientRect()
      const box: Box = {
        left: r.left - o.left + h.scrollLeft - h.clientLeft,
        top: r.top - o.top + h.scrollTop - h.clientTop,
        right: r.right - o.left + h.scrollLeft - h.clientLeft,
        bottom: r.bottom - o.top + h.scrollTop - h.clientTop
      }
      if (reducedMotion()) g.snapTo(box, radiusOf(active))
      else g.moveTo(box, radiusOf(active), now, same)
    }
    if (reducedMotion()) {
      apply(performance.now())
      a.paint()
    } else a.schedule(apply)
  }

  useLayoutEffect(() => {
    follow.current(false)
  }, [watch])

  useEffect(() => {
    const h = host.current
    if (!h) return
    h.classList.add('has-glide')
    const ro = new ResizeObserver(() => follow.current(true))
    ro.observe(h)
    return () => {
      ro.disconnect()
      anim.current?.stop()
      h.classList.remove('has-glide')
    }
  }, [host])

  return <span ref={mark} className={`glide-mark ${className}`} aria-hidden="true" />
}

/* ───────── 포커스 테두리 (키보드) ───────── */

/** 글자를 넣는 칸과 웹 내용은 원래 포커스 모양을 그대로 쓴다 */
const OWN_FOCUS =
  'textarea, select, iframe, webview, [contenteditable]:not([contenteditable="false"]), input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="file"])'

/** 가장 가까운 스크롤 영역 — 반쯤 가려진 항목은 테두리도 그 안에서 자른다 */
function clipOf(el: Element): Box {
  let box: Box = { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p)
    if (/(auto|scroll|hidden|clip)/.test(s.overflowY + s.overflowX)) {
      const r = p.getBoundingClientRect()
      box = { left: Math.max(box.left, r.left), top: Math.max(box.top, r.top), right: Math.min(box.right, r.right), bottom: Math.min(box.bottom, r.bottom) }
    }
  }
  return box
}

/** 포커스 테두리와 요소 사이 간격 (기본 outline-offset 2px + 테두리 2px) */
const RING_OUT = 4

/**
 * 키보드로 움직이는 포커스 테두리가 요소 사이를 미끄러진다 (Tab·화살표). 마우스로 누를 때는 나오지 않는다 (:focus-visible).
 * 멀리 가면 점으로 줄어 날아가고, 움직임을 줄였으면 바로 그 자리에 그린다
 */
export function FocusGlide(): ReactNode {
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const glide = new Glide({ far: 360, dot: 6 })
    const anim = animator(glide, () => ring.current)
    const root = document.documentElement
    root.classList.add('focus-glide')
    let target: HTMLElement | null = null
    let last = ''
    let hideTimer = 0

    const measure = (t: HTMLElement): { box: Box; radius: number } | null => {
      if (!t.isConnected) return null
      const r = t.getBoundingClientRect()
      const c = clipOf(t)
      const box: Box = {
        left: Math.max(r.left - RING_OUT, c.left),
        top: Math.max(r.top - RING_OUT, c.top),
        right: Math.min(r.right + RING_OUT, c.right),
        bottom: Math.min(r.bottom + RING_OUT, c.bottom)
      }
      if (box.right - box.left < 4 || box.bottom - box.top < 4) return null
      return { box, radius: radiusOf(t) + RING_OUT }
    }
    const hide = (): void => {
      target = null
      last = ''
      glide.hide(performance.now(), reducedMotion())
      anim.kick()
      anim.paint()
    }
    const follow = (same: boolean): void => {
      if (!target) return
      const m = measure(target)
      if (!m) {
        glide.hide(performance.now(), reducedMotion())
        last = ''
        anim.kick()
        anim.paint()
        return
      }
      const key = `${m.box.left | 0},${m.box.top | 0},${m.box.right | 0},${m.box.bottom | 0}`
      if (same && key === last) return
      last = key
      if (reducedMotion()) {
        glide.snapTo(m.box, m.radius)
        anim.paint()
        return
      }
      anim.schedule((now) => glide.moveTo(m.box, m.radius, now, same))
    }
    const onFocusIn = (e: FocusEvent): void => {
      const t = e.target
      clearTimeout(hideTimer)
      if (!(t instanceof HTMLElement) || !t.matches(':focus-visible') || t.matches(OWN_FOCUS)) {
        hide()
        return
      }
      target = t
      follow(false)
    }
    // Tab 으로 옮길 때는 focusout 다음에 바로 focusin 이 온다 — 그 사이에 사라졌다 나타나지 않게 잠깐 기다린다
    const onFocusOut = (): void => {
      clearTimeout(hideTimer)
      hideTimer = window.setTimeout(() => {
        if (!target || document.activeElement !== target) hide()
      }, 60)
    }
    const onMove = (): void => follow(true)
    // 스크롤 없이 자리만 바뀌는 경우 (내용이 늦게 불려 옴 등)
    const poll = window.setInterval(() => follow(true), 300)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    window.addEventListener('scroll', onMove, { capture: true, passive: true })
    window.addEventListener('resize', onMove)
    return () => {
      clearInterval(poll)
      clearTimeout(hideTimer)
      anim.stop()
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      window.removeEventListener('scroll', onMove, { capture: true })
      window.removeEventListener('resize', onMove)
      root.classList.remove('focus-glide')
    }
  }, [])
  return <div ref={ring} className="focus-ring-glide" aria-hidden="true" />
}
