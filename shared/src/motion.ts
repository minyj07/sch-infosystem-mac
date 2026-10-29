/**
 * 화면 움직임(모션) 공용 값과 계산 — 데스크톱(CSS·DOM)과 모바일(RN Animated)이 같은 곡선·스프링·시간을 쓴다.
 * 규칙과 이유는 저장소 루트의 MOTION.md. DroidDeck 의 움직임을 보고 정했다 (그 코드는 GPL-3.0 이라 가져오지 않았고 값과 원리만 따랐다).
 * 화면 장치(DOM·Animated)는 모르는 순수 계산만 둔다 — 시각(ms)은 부르는 쪽이 넘긴다.
 */

/** 기본 곡선 (cubic-bezier): 빠르게 출발해 길게 가라앉는다 — 나타남·이동·색 바꿈에 */
export const EASE = [0.2, 0.8, 0.2, 1] as const
export const EASE_CSS = `cubic-bezier(${EASE.join(', ')})`
/** 멀리 날아갈 때: 천천히 출발해 가라앉는다 */
export const EASE_TRAVEL = [0.4, 0, 0.2, 1] as const

/** 시간 (ms) — 사라짐은 나타남보다 짧게, 특별한 순간만 길게 */
export const DURATION = {
  /** 색·테두리·작은 나타남 */
  quick: 150,
  /** 사라짐 */
  exit: 170,
  /** 새 내용이 또렷해지는 시간 (투명도) */
  enter: 300,
  /** 목록 항목 하나가 올라오는 시간 */
  item: 360
} as const
/** 목록 항목이 차례로 올라오는 간격 — 앞의 몇 개만 늦추고 나머지는 같이 (긴 목록에서 기다리지 않게) */
export const STAGGER_MS = 40
export const STAGGER_MAX = 6
export const staggerDelay = (index: number): number => Math.min(Math.max(Math.floor(index), 0), STAGGER_MAX) * STAGGER_MS

/** 스프링 (질량 1). damping 은 감쇠비 — 1 이면 출렁임 없이 멈추고 작을수록 통통 튄다. stiffness 가 클수록 빠르다 */
export interface Spring {
  readonly damping: number
  readonly stiffness: number
}

export const SPRINGS = {
  /** 누름·놓음처럼 작은 크기 변화 — 살짝 튄다 */
  press: { damping: 0.5, stiffness: 1500 },
  /** 요소가 자리 잡는 기본 */
  settle: { damping: 0.7, stiffness: 400 },
  /** 카드가 화면 전체로 퍼질 때 — 크게 움직이니 덜 튀게 */
  flood: { damping: 0.82, stiffness: 240 },
  /** 화면이 원래 카드로 줄어들 때 — 출렁이지 않게 */
  drain: { damping: 1, stiffness: 260 },
  /** 화면이 옆 화면으로 가로로 넘어갈 때 (옛 화면과 새 화면이 붙어서 같이) — 끝에서 살짝 넘어갔다가 돌아온다 */
  slide: { damping: 0.78, stiffness: 200 },
  /** 선택 표시가 미끄러질 때 움직이는 쪽 가장자리 */
  lead: { damping: 0.62, stiffness: 700 },
  /** 반대쪽 가장자리 — 늦게, 천천히 따라와서 표시가 길게 늘어났다가 붙는다 */
  trail: { damping: 0.78, stiffness: 360 },
  /** 움직이는 방향과 나란한 나머지 두 가장자리 */
  cross: { damping: 0.7, stiffness: 520 },
  /** 짧은 간격으로 연달아 움직일 때 — 늘어나지 않고 바로 따라간다 */
  repeat: { damping: 0.9, stiffness: 900 },
  /** 멀리 뛴 점이 목적지에서 펼쳐질 때 */
  land: { damping: 0.7, stiffness: 750 },
  /** 처음 나타날 때 조금 바깥에서 조여 든다 */
  appear: { damping: 0.6, stiffness: 700 },
  /** 모서리 둥글기 */
  corner: { damping: 0.8, stiffness: 500 },
  /** 자리 잡은 뒤 대상이 움직이면 (스크롤·크기 바뀜) 늦지 않게 붙어 따라간다 */
  follow: { damping: 1, stiffness: 2400 }
} as const satisfies Record<string, Spring>

/** 움직이는 값 하나: 위치와 속도 (초당) */
export interface SpringValue {
  x: number
  v: number
}

/** dt 초 동안 스프링을 움직인다 (4ms 씩 나눠 계산해서 프레임이 늦게 와도 튀지 않는다) */
export function springStep(s: SpringValue, target: number, spring: Spring, dt: number): void {
  const k = spring.stiffness
  const c = 2 * spring.damping * Math.sqrt(k)
  let left = Math.min(Math.max(dt, 0), 0.1)
  while (left > 0) {
    const h = Math.min(left, 0.004)
    s.v += (-k * (s.x - target) - c * s.v) * h
    s.x += s.v * h
    left -= h
  }
}

/** 멈췄다고 볼 만큼 가까운지 (precision: 위치 허용 오차 — 픽셀이면 0.3, 0~1 진행값이면 0.001 정도) */
export const springAtRest = (s: SpringValue, target: number, precision: number): boolean =>
  Math.abs(s.x - target) < precision && Math.abs(s.v) < precision * 10

/** 스프링 강성·감쇠를 RN Animated.spring 설정으로 (질량 1, damping 은 감쇠 계수 = 2·감쇠비·√강성) */
export const springConfig = (spring: Spring): { stiffness: number; damping: number; mass: number } => ({
  stiffness: spring.stiffness,
  damping: 2 * spring.damping * Math.sqrt(spring.stiffness),
  mass: 1
})

/**
 * 0 → 1 로 움직이는 스프링을 CSS linear() 곡선과 걸리는 시간(ms)으로 — CSS transition·animation 도 같은 스프링으로 움직이게.
 * 출렁임(1 을 넘었다 돌아옴)도 그대로 담긴다
 */
export function springToCss(spring: Spring, samples = 48): { easing: string; ms: number } {
  const s: SpringValue = { x: 0, v: 0 }
  const xs = [0]
  while (xs.length < 4000) {
    springStep(s, 1, spring, 0.001)
    xs.push(s.x)
    if (springAtRest(s, 1, 0.001)) break
  }
  const ms = xs.length - 1
  const points: string[] = []
  for (let i = 0; i <= samples; i++) {
    const x = i === samples ? 1 : xs[Math.round((i / samples) * ms)]
    points.push(String(Math.round(x * 10000) / 10000))
  }
  return { easing: `linear(${points.join(', ')})`, ms }
}

/** cubic-bezier(x1, y1, x2, y2) 곡선의 값 (t: 0~1 시간 → 0~1 진행) */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const ax = 3 * x1 - 3 * x2 + 1
  const bx = 3 * x2 - 6 * x1
  const cx = 3 * x1
  const ay = 3 * y1 - 3 * y2 + 1
  const by = 3 * y2 - 6 * y1
  const cy = 3 * y1
  const xAt = (u: number): number => ((ax * u + bx) * u + cx) * u
  const yAt = (u: number): number => ((ay * u + by) * u + cy) * u
  return (t) => {
    if (t <= 0) return 0
    if (t >= 1) return 1
    // 시간 t 에 해당하는 곡선 위치 u 를 찾는다 (뉴턴법, 안 되면 이분법)
    let u = t
    for (let i = 0; i < 6; i++) {
      const err = xAt(u) - t
      const d = (3 * ax * u + 2 * bx) * u + cx
      if (Math.abs(err) < 1e-5) return yAt(u)
      if (Math.abs(d) < 1e-6) break
      u -= err / d
    }
    let lo = 0
    let hi = 1
    u = t
    for (let i = 0; i < 30; i++) {
      const x = xAt(u)
      if (Math.abs(x - t) < 1e-5) break
      if (x < t) lo = u
      else hi = u
      u = (lo + hi) / 2
    }
    return yAt(u)
  }
}

export const ease = cubicBezier(...EASE)
const easeTravel = cubicBezier(...EASE_TRAVEL)

/* ───────── 미끄러지는 표시 (선택 표시·포커스 테두리) ───────── */

/** 화면 위의 상자 (px) */
export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

/** 그릴 모양: 상자, 모서리 둥글기, 속이 찬 정도(0 테두리·옅은 바탕 ~ 1 꽉 찬 점), 투명도 */
export interface GlideFrame extends Box {
  radius: number
  solid: number
  opacity: number
}

export interface GlideOptions {
  /** 이보다 멀리 가면 점으로 줄어 날아간 뒤 펼친다 (px) */
  far?: number
  /** 날아가는 점의 반지름 (px) */
  dot?: number
  /** 처음 나타날 때 이만큼 바깥에서 조여 든다 (px) */
  appearFrom?: number
}

/** 연달아 움직였다고 보는 간격 — 이 안에 또 움직이면 늘어나지 않고 빠르게 */
export const GLIDE_REPEAT_MS = 180
/** 뒤쪽 가장자리가 늦게 출발하는 시간 */
export const GLIDE_TRAIL_DELAY_MS = 30
/** 움직이기 시작하고 이 시간 안에 대상 위치가 바뀌면 (레이아웃이 아직 잡히는 중) 같은 움직임을 이어 간다 */
const SETTLING_MS = 450
const FADE_IN_MS = 140
const FADE_OUT_MS = 140
const SHRINK_MS = 90
const UNFILL_MS = 150
/** 점이 이만큼 날아가면 목적지에서 펼치기 시작한다 */
const LAND_AT = 0.8

interface Track extends SpringValue {
  target: number
  spring: Spring
  /** 이 시각(ms)이 되어야 움직이기 시작한다 */
  from: number
}

interface Jump {
  start: number
  from: Box
  fromRadius: number
  travel: number
}

const EDGES = ['left', 'top', 'right', 'bottom'] as const
const PX = 0.3

const center = (b: Box): { x: number; y: number } => ({ x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 })
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

/**
 * 한 상자에서 다른 상자로 미끄러지는 표시 — 움직이는 쪽 가장자리는 먼저 빠르게, 반대쪽은 조금 늦게 천천히 따라와서
 * 길게 늘어났다가 붙는다. 멀리 가면 점으로 줄어 날아간 뒤 펼쳐지고, 연달아 움직이면 늘어남 없이 빠르게 따라간다.
 * 부르는 쪽이 프레임마다 step(지금 ms) 을 부르고 frame() 을 그린다.
 */
export class Glide {
  private readonly far: number
  private readonly dot: number
  private readonly appearFrom: number
  private readonly edges: Track[] = EDGES.map(() => ({ x: 0, v: 0, target: 0, spring: SPRINGS.follow, from: 0 }))
  private readonly corner: Track = { x: 0, v: 0, target: 0, spring: SPRINGS.corner, from: 0 }
  private target: Box | null = null
  private targetRadius = 0
  private jump: Jump | null = null
  private solid = 0
  private unfillFrom = -1
  private opacity = 0
  private fade: { from: number; to: number; start: number; ms: number } | null = null
  private last = -1
  private lastMove = -Infinity
  private movedAt = -Infinity
  private moveSprings: Spring[] = EDGES.map(() => SPRINGS.follow)

  constructor(options: GlideOptions = {}) {
    this.far = options.far ?? 360
    this.dot = options.dot ?? 6
    this.appearFrom = options.appearFrom ?? 3
  }

  get visible(): boolean {
    return this.target !== null && (this.opacity > 0 || this.fade?.to === 1)
  }

  /** 움직임 없이 바로 그 자리에 (움직임 줄이기 설정) */
  snapTo(box: Box, radius: number): void {
    this.target = { ...box }
    this.targetRadius = radius
    this.jump = null
    this.fade = null
    this.solid = 0
    this.unfillFrom = -1
    this.opacity = 1
    EDGES.forEach((k, i) => Object.assign(this.edges[i], { x: box[k], v: 0, target: box[k] }))
    Object.assign(this.corner, { x: radius, v: 0, target: radius })
  }

  /**
   * 새 대상으로 (now: ms). same 은 대상이 그대로이고 위치만 바뀐 경우 (스크롤·크기 바뀜) — 미끄러지지 않고 붙어 따라간다
   */
  moveTo(box: Box, radius: number, now: number, same = false): void {
    if (this.last < 0) this.last = now
    // 사라지는 중이어도 아직 보이면 그 자리에서 미끄러져 간다
    const showing = this.target !== null && this.opacity > 0
    this.target = { ...box }
    this.targetRadius = radius
    if (this.jump) {
      // 날아가는 중에는 목적지만 바꾼다 (펼칠 때 새 자리로)
      return
    }
    if (!showing) {
      // 처음(또는 숨었다가 다시) 나타남: 조금 바깥에서 조여 든다
      const out = this.appearFrom
      EDGES.forEach((k, i) => {
        const grow = k === 'left' || k === 'top' ? -out : out
        Object.assign(this.edges[i], { x: box[k] + grow, v: 0, target: box[k], spring: SPRINGS.appear, from: now })
      })
      Object.assign(this.corner, { x: radius + out, v: 0, target: radius, spring: SPRINGS.corner, from: now })
      this.solid = 0
      this.unfillFrom = -1
      this.fadeTo(1, now, FADE_IN_MS)
      this.lastMove = now
      this.movedAt = now
      this.moveSprings = EDGES.map(() => SPRINGS.appear)
      return
    }
    if (this.fade?.to !== 1 && this.opacity < 1) this.fadeTo(1, now, FADE_IN_MS)
    if (same) {
      const settling = now - this.movedAt < SETTLING_MS
      EDGES.forEach((k, i) => this.retarget(this.edges[i], box[k], settling ? this.moveSprings[i] : SPRINGS.follow, now))
      this.retarget(this.corner, radius, SPRINGS.corner, now)
      return
    }
    const here = this.current()
    const a = center(here)
    const b = center(box)
    const dx = b.x - a.x
    const dy = b.y - a.y
    const held = now - this.lastMove < GLIDE_REPEAT_MS
    this.lastMove = now
    this.movedAt = now
    if (!held && Math.hypot(dx, dy) > this.far) {
      this.jump = { start: now, from: here, fromRadius: this.corner.x, travel: Math.min(380, Math.max(220, 180 + Math.hypot(dx, dy) * 0.12)) }
      return
    }
    let springs: Spring[]
    let delays = [0, 0, 0, 0]
    if (held) springs = EDGES.map(() => SPRINGS.repeat)
    else {
      const horizontal = Math.abs(dx) >= Math.abs(dy)
      const lead = horizontal ? (dx >= 0 ? 2 : 0) : dy >= 0 ? 3 : 1
      const trail = (lead + 2) % 4
      springs = EDGES.map((_, i) => (i === lead ? SPRINGS.lead : i === trail ? SPRINGS.trail : SPRINGS.cross))
      delays = EDGES.map((_, i) => (i === trail ? GLIDE_TRAIL_DELAY_MS : 0))
    }
    this.moveSprings = springs
    EDGES.forEach((k, i) => this.retarget(this.edges[i], box[k], springs[i], now + delays[i]))
    this.retarget(this.corner, radius, SPRINGS.corner, now)
  }

  /** 대상이 없어짐: 흐려지며 사라진다 (instant: 바로) */
  hide(now: number, instant = false): void {
    if (this.target === null) return
    if (this.last < 0) this.last = now
    if (instant) {
      this.fade = null
      this.opacity = 0
      this.reset()
    } else this.fadeTo(0, now, FADE_OUT_MS)
  }

  /** now(ms) 까지 움직인다. 아직 움직이는 중이면 true (다음 프레임도 불러야 한다) */
  step(now: number): boolean {
    if (this.last < 0) this.last = now
    const prev = this.last
    this.last = now
    let moving = false
    if (this.fade) {
      const p = Math.min(1, (now - this.fade.start) / this.fade.ms)
      this.opacity = lerp(this.fade.from, this.fade.to, ease(p))
      if (p >= 1) {
        this.opacity = this.fade.to
        if (this.fade.to === 0) this.reset()
        this.fade = null
      } else moving = true
    }
    if (this.target === null) return moving
    if (this.jump) return this.stepJump(now) || true
    for (const t of [...this.edges, this.corner]) {
      if (now < t.from) {
        moving = true
        continue
      }
      springStep(t, t.target, t.spring, (now - Math.max(prev, t.from)) / 1000)
      if (springAtRest(t, t.target, PX)) Object.assign(t, { x: t.target, v: 0 })
      else moving = true
    }
    if (this.unfillFrom >= 0) {
      const p = Math.min(1, (now - this.unfillFrom) / UNFILL_MS)
      this.solid = 1 - ease(p)
      if (p >= 1) {
        this.solid = 0
        this.unfillFrom = -1
      } else moving = true
    }
    return moving
  }

  frame(): GlideFrame {
    return { ...this.current(), radius: Math.max(0, this.corner.x), solid: this.solid, opacity: this.opacity }
  }

  private current(): Box {
    const [left, top, right, bottom] = this.edges.map((t) => t.x)
    return { left, top, right, bottom }
  }

  /** 점으로 줄고 → 날아가고 → 목적지에서 펼친다 */
  private stepJump(now: number): boolean {
    const j = this.jump
    const to = this.target
    if (!j || !to) return false
    const t = now - j.start
    const from = center(j.from)
    const r = this.dot
    const dotAt = (x: number, y: number): Box => ({ left: x - r, top: y - r, right: x + r, bottom: y + r })
    const set = (b: Box, radius: number): void => {
      EDGES.forEach((k, i) => Object.assign(this.edges[i], { x: b[k], v: 0 }))
      Object.assign(this.corner, { x: radius, v: 0 })
    }
    if (t < SHRINK_MS) {
      const p = ease(t / SHRINK_MS)
      const d = dotAt(from.x, from.y)
      set(
        { left: lerp(j.from.left, d.left, p), top: lerp(j.from.top, d.top, p), right: lerp(j.from.right, d.right, p), bottom: lerp(j.from.bottom, d.bottom, p) },
        lerp(j.fromRadius, r, p)
      )
      this.solid = Math.min(1, t / (SHRINK_MS - 10))
      return true
    }
    const p = easeTravel(Math.min(1, (t - SHRINK_MS) / j.travel))
    const end = center(to)
    if (p < LAND_AT) {
      set(dotAt(lerp(from.x, end.x, p), lerp(from.y, end.y, p)), r)
      this.solid = 1
      return true
    }
    // 펼치기: 지금 점에서 목적지 상자로 스프링, 속은 비워 간다
    this.jump = null
    EDGES.forEach((k, i) => Object.assign(this.edges[i], { target: to[k], spring: SPRINGS.land, from: now }))
    Object.assign(this.corner, { target: this.targetRadius, spring: SPRINGS.corner, from: now })
    this.moveSprings = EDGES.map(() => SPRINGS.land)
    this.movedAt = now
    this.unfillFrom = now
    return true
  }

  private retarget(t: Track, target: number, spring: Spring, from: number): void {
    t.target = target
    t.spring = spring
    // 이미 움직이는 중이면 늦추지 않는다 (속도를 이어 간다)
    t.from = Math.abs(t.v) > 1 ? Math.min(from, this.last) : from
  }

  private fadeTo(to: number, now: number, ms: number): void {
    if (this.fade?.to === to || (this.fade === null && this.opacity === to)) return
    this.fade = { from: this.opacity, to, start: now, ms }
  }

  private reset(): void {
    this.target = null
    this.jump = null
    this.solid = 0
    this.unfillFrom = -1
  }
}
