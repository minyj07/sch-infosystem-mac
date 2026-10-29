/**
 * 화면 움직임 (모바일 — LMS Dash mobile/src/motion.tsx 와 같은 파일). 곡선·스프링·시간은 shared/motion.ts, 규칙과 이유는 저장소 루트의 MOTION.md.
 * RN 기본 Animated 만 쓴다 — 네이티브 모듈을 더하면 런타임 버전이 바뀌어 설치된 앱이 OTA 를 못 받는다.
 * 기기에서 '애니메이션 줄이기'(동작 줄이기)를 켜면 움직이지 않고 바로 바뀐다.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle
} from 'react-native'
import { DURATION, EASE, Glide, SPRINGS, springConfig, staggerDelay, type Box, type Spring } from '@shared/motion'

/** 투명도·위치·크기는 네이티브에서 돌린다 (웹 미리보기에는 네이티브 모듈이 없다) */
const NATIVE = Platform.OS !== 'web'
const easeOut = Easing.bezier(...EASE)

/* ───────── 움직임 줄이기 ───────── */

let reduced = false
let watching = false
const listeners = new Set<() => void>()
const setReduced = (v: boolean): void => {
  if (v === reduced) return
  reduced = v
  listeners.forEach((l) => l())
}
function watchReduced(): void {
  if (watching) return
  watching = true
  AccessibilityInfo.isReduceMotionEnabled()
    .then(setReduced)
    .catch(() => {})
  try {
    AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced)
  } catch {
    // 이 기기(웹 미리보기 등)에서 알림을 못 받으면 처음 값만 쓴다
  }
}

/** 지금 '애니메이션 줄이기'가 켜져 있는지 (훅 밖에서) */
export function reduceMotion(): boolean {
  watchReduced()
  return reduced
}

export function useReducedMotion(): boolean {
  watchReduced()
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => reduced
  )
}

const timing = (v: Animated.Value, toValue: number, duration: number, delay = 0): Animated.CompositeAnimation =>
  Animated.timing(v, { toValue, duration, delay, easing: easeOut, useNativeDriver: NATIVE })
const spring = (v: Animated.Value, toValue: number, s: Spring): Animated.CompositeAnimation => Animated.spring(v, { toValue, ...springConfig(s), useNativeDriver: NATIVE })

const useValue = (initial: number): Animated.Value => useState(() => new Animated.Value(initial))[0]

/** 화면이 옆 화면으로 넘어가는 중인지 (usePageSlide) — 그동안 처음 그리는 덩어리(Rise)는 올라오지 않는다 */
let sliding = false

/* ───────── 나타남 ───────── */

/**
 * 목록의 카드·덩어리가 차례로 올라온다 (처음 그릴 때 한 번) — index 는 위에서부터 몇 번째인지.
 * 화면이 옆에서 넘어오는 중에 처음 그리면 (처음 들어가 보는 탭 등) 화면과 같이 들어오도록 올라오지 않고 바로 그린다
 */
export function Rise({ index = 0, style, children }: { index?: number; style?: StyleProp<ViewStyle>; children: ReactNode }): ReactNode {
  const [still] = useState(() => reduceMotion() || sliding)
  const t = useValue(still ? 1 : 0)
  useEffect(() => {
    if (still || reduceMotion()) {
      t.setValue(1)
      return
    }
    // 숨긴 탭에서 돌아와 효과가 다시 돌 때는 이미 1 이라 움직이지 않는다
    const a = timing(t, 1, DURATION.item, staggerDelay(index))
    a.start()
    return () => a.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <Animated.View style={[style, { opacity: t, transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }]}>{children}</Animated.View>
}

/* ───────── 화면 넘기기 ───────── */

/** 1: 새 화면이 오른쪽에서 들어온다 (뒤 탭·새 화면), -1: 왼쪽에서 (앞 탭·뒤로 가기) */
export type SlideDir = 1 | -1

interface SlideMove {
  /** 같이 움직이는 화면들 (나란히 붙은 띠)과 처음 가로 위치 — 모두 같은 거리 d 만큼 움직여 to 가 제자리(0)에 온다 */
  strip: readonly { key: string; x: number }[]
  to: string
  d: number
  /** 이 넘기기의 진행값 (0 → 1) — 넘기기마다 새로 만든다. 같은 값을 다시 0 으로 돌리면 새 상태가 그려지기 전 프레임에
   *  지금 보이는 화면이 옛 출발 자리로 튄다 */
  p: Animated.Value
  /** 처음 속도 (진행값/초) — 넘기는 도중에 또 넘기면 띠가 움직이던 속도를 이어받는다 */
  v: number
  seq: number
}

type SlideX = { transform: { translateX: Animated.AnimatedInterpolation<number> }[] }

export interface PageSlide {
  /**
   * 넘기기 시작 — 화면을 바꾸는 상태 변경 바로 전에 부른다 (from: 지금 보이는 맨 위 화면, to: 새 맨 위 화면). 새 화면이 제자리에
   * 한 번 그려지지 않게 여기서 시작값으로 돌려 둔다. 움직임 줄이기면 false (바로 바뀐다)
   */
  start: (from: string, to: string, dir: SlideDir) => boolean
  /** 이 화면이 지금 넘어가는 띠에 있는지 — 다 넘어갈 때까지 맨 위 화면과 같이 띄워 둔다 */
  moving: (key: string) => boolean
  /** key 화면의 가로 위치. 넘기는 중이 아니면 null (제자리) */
  layer: (key: string) => SlideX | null
}

/**
 * 화면 넘기기: 화면들이 옆으로 나란히 있는 것처럼, 옛 화면과 새 화면이 붙은 채로 같이 가로로 움직인다 (SPRINGS.slide —
 * 끝에서 살짝 넘어갔다 돌아온다). 모두 같은 진행값 하나로 움직이므로 사이가 벌어지거나 겹치지 않는다.
 * 넘기는 도중에 또 넘기면 화면들이 지금 있는 자리와 속도에서 이어서 움직인다 (제자리로 튀지 않게).
 * onDone: 다 넘어갔을 때 (빠지는 화면을 치울 때)
 */
export function usePageSlide(onDone?: () => void): PageSlide {
  const { width } = useWindowDimensions()
  const widthNow = useRef(width)
  widthNow.current = width
  const [move, setMove] = useState<SlideMove | null>(null)
  const current = useRef<SlideMove | null>(null)
  const seq = useRef(0)
  const done = useRef(onDone)
  done.current = onDone
  /** 지금 넘기기의 진행값이 어디이고 얼마나 빠른지 (네이티브에서 돌 때는 조금 늦게 전해 듣는다) */
  const track = useRef({ p: 0, v: 0, at: 0 })

  const start = useCallback((from: string, to: string, dir: SlideDir): boolean => {
    if (from === to || reduceMotion()) return false
    const w = widthNow.current
    const prev = current.current
    // 넘기는 도중이면 그 자리에 세워 두고 (새 상태가 그려질 때까지) 지금 위치·속도에서 이어 간다.
    // 네이티브는 들은 값이 조금 늦으므로 그동안 움직였을 만큼 더한다
    const k = track.current
    const since = (performance.now() - k.at) / 1000
    const pv = prev && since < 0.1 ? k.v : 0
    const p = prev ? k.p + (NATIVE ? pv * Math.min(since, 0.05) : 0) : 0
    prev?.p.stopAnimation()
    // 지금 화면에 있는 띠 (넘기는 중이 아니면 맨 위 화면 하나가 제자리에)
    let now = prev ? prev.strip.map((l) => ({ key: l.key, x: l.x + prev.d * p })) : []
    const at = (key: string): number | undefined => now.find((l) => l.key === key)?.x
    let fromX = at(from)
    if (fromX === undefined) {
      now = [{ key: from, x: 0 }]
      fromX = 0
    }
    // 새 화면은 띠에 있으면 (되돌아가기) 그 자리에서, 없으면 지금 화면의 dir 쪽에 붙어서 들어온다 — 그 자리에 있던 화면은 비켜 준다
    let toX = at(to)
    if (toX === undefined) {
      const slot = fromX + dir * w
      now = [...now.filter((l) => Math.abs(l.x - slot) >= w / 2), { key: to, x: slot }]
      toX = slot
    }
    const d = -toX
    const next: SlideMove = {
      // 화면 밖으로 나간 것은 뺀다
      strip: now.filter((l) => l.key === from || l.key === to || Math.abs(l.x) < w),
      to,
      d,
      p: new Animated.Value(0),
      // 띠가 움직이던 속도 (px/초) 를 새 진행값의 속도로
      v: prev && d !== 0 ? Math.max(-20, Math.min(20, (prev.d * pv) / d)) : 0,
      seq: ++seq.current
    }
    sliding = true
    track.current = { p: 0, v: 0, at: performance.now() }
    current.current = next
    setMove(next)
    return true
  }, [])

  useEffect(() => {
    if (!move) return
    const id = move.p.addListener(({ value }) => {
      if (current.current !== move) return
      const k = track.current
      const now = performance.now()
      const dt = (now - k.at) / 1000
      k.v = dt > 0 ? (value - k.p) / dt : k.v
      k.p = value
      k.at = now
    })
    const a = Animated.spring(move.p, { toValue: 1, velocity: move.v, ...springConfig(SPRINGS.slide), useNativeDriver: NATIVE })
    a.start(({ finished }) => {
      // 다음 넘기기가 시작돼 멈춘 것이면 그쪽이 끝낸다
      if (!finished || seq.current !== move.seq) return
      sliding = false
      current.current = null
      setMove(null)
      done.current?.()
    })
    return () => {
      a.stop()
      move.p.removeListener(id)
    }
  }, [move])
  useEffect(
    () => () => {
      sliding = false
    },
    []
  )

  const xs = useMemo(() => {
    const m = new Map<string, SlideX>()
    if (move) for (const l of move.strip) m.set(l.key, { transform: [{ translateX: move.p.interpolate({ inputRange: [0, 1], outputRange: [l.x, l.x + move.d] }) }] })
    return m
  }, [move])

  return {
    start,
    moving: (key) => xs.has(key),
    layer: (key) => xs.get(key) ?? null
  }
}

/* ───────── 누름 ───────── */

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

type PressStyle = StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>)

/**
 * 누르면 스프링으로 살짝 작아졌다가 놓으면 튀며 돌아오는 Pressable (to: 누른 크기 — 카드 0.97, 줄 0.98, 버튼·칩 0.95).
 * Pressable 과 같은 props 를 받고, style 함수({ pressed })도 그대로 쓴다
 */
export function PressScale({ to = 0.97, style, onPressIn, onPressOut, ...rest }: Omit<PressableProps, 'style'> & { to?: number; style?: PressStyle }): ReactNode {
  const scale = useValue(1)
  const [pressed, setPressed] = useState(false)
  const go = (v: number): void => {
    if (reduceMotion()) scale.setValue(1)
    else spring(scale, v, SPRINGS.press).start()
  }
  const resolved = typeof style === 'function' ? style({ pressed }) : style
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e: GestureResponderEvent) => {
        setPressed(true)
        go(to)
        onPressIn?.(e)
      }}
      onPressOut={(e: GestureResponderEvent) => {
        setPressed(false)
        go(1)
        onPressOut?.(e)
      }}
      style={[resolved, { transform: [{ scale }] }]}
    />
  )
}

/* ───────── 미끄러지는 선택 표시 ───────── */

/** 탭 아이콘 둘레의 알약 모양 상자 (탭 칸의 위치·크기와 칸 안에서 아이콘 가운데의 높이로) */
export function pillAround(cell: { x: number; y: number; width: number; height: number }, iconCenterY: number, width = 56, height = 30): Box {
  const cx = cell.x + cell.width / 2
  const cy = cell.y + iconCenterY
  const w = Math.min(width, cell.width - 6)
  return { left: cx - w / 2, top: cy - height / 2, right: cx + w / 2, bottom: cy + height / 2 }
}

/** 같은 항목이 자리만 조금 바뀐 것인지 (화면 회전·글자 크기 등) — 그때는 미끄러지지 않고 붙어 따라간다 */
function nudged(a: Box, b: Box): boolean {
  const w = a.right - a.left
  const h = a.bottom - a.top
  return Math.abs((a.left + a.right) / 2 - (b.left + b.right) / 2) <= w / 2 && Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) <= h / 2
}

/**
 * 선택 표시가 항목 사이를 미끄러진다 (아래 탭·고르기 버튼): 움직이는 쪽 가장자리가 먼저 가고 반대쪽이 늦게 따라와
 * 길게 늘어났다가 붙는다 (shared/motion.ts 의 Glide). box 는 부모 안에서의 자리, 없으면 숨긴다.
 * 부모의 맨 앞 자식으로 두면 항목들 뒤에 그려진다
 */
export function TabGlide({
  box,
  color,
  solidColor = color,
  radius,
  appear = true
}: {
  box: Box | null
  color: string
  /** 멀리 갈 때 점으로 줄어 날아가는 동안의 색 */
  solidColor?: string
  radius?: number
  /** false 면 처음에는 움직이지 않고 그 자리에 바로 그린다 (고르기 버튼처럼 늘 보이는 것) */
  appear?: boolean
}): ReactNode {
  const [glide] = useState(() => new Glide({ far: 360, dot: 5 }))
  const left = useValue(0)
  const top = useValue(0)
  const width = useValue(0)
  const height = useValue(0)
  const corner = useValue(0)
  const opacity = useValue(0)
  const solid = useValue(0)
  const raf = useRef(0)
  const last = useRef<Box | null>(null)
  const key = box ? `${box.left},${box.top},${box.right},${box.bottom}` : ''

  useEffect(() => {
    const paint = (): void => {
      const f = glide.frame()
      left.setValue(f.left)
      top.setValue(f.top)
      width.setValue(Math.max(0, f.right - f.left))
      height.setValue(Math.max(0, f.bottom - f.top))
      corner.setValue(f.radius)
      opacity.setValue(f.opacity)
      solid.setValue(f.solid)
    }
    const loop = (now: number): void => {
      const moving = glide.step(now)
      paint()
      raf.current = moving ? requestAnimationFrame(loop) : 0
    }
    const prev = last.current
    last.current = box
    cancelAnimationFrame(raf.current)
    if (!box) {
      glide.hide(0, true)
      paint()
      return
    }
    const r = radius ?? (box.bottom - box.top) / 2
    if (reduceMotion() || (!appear && !glide.visible)) {
      glide.snapTo(box, r)
      paint()
      return
    }
    const same = !!prev && nudged(prev, box)
    // 새 움직임은 다음 프레임 시각으로 시작한다 (화면을 그리느라 프레임이 늦어도 움직임이 지나가 버리지 않게)
    raf.current = requestAnimationFrame((now) => {
      glide.moveTo(box, r, now, same)
      loop(now)
    })
    return () => cancelAnimationFrame(raf.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return (
    <Animated.View style={[st.mark, { left, top, width, height, borderRadius: corner, opacity, backgroundColor: color }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: corner, opacity: solid, backgroundColor: solidColor }]} />
    </Animated.View>
  )
}

const st = StyleSheet.create({
  mark: { position: 'absolute', overflow: 'hidden', pointerEvents: 'none' }
})
