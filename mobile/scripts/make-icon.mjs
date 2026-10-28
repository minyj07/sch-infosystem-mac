/**
 * 모바일 앱 아이콘을 코드로 그려 PNG 로 저장한다 (데스크톱 desktop/scripts/make-icon.mjs 와 같은 그림 — 학생증 카드,
 * 적응형 아이콘·시작 화면·파비콘은 LMS Dash mobile/scripts/make-icon.mjs 와 같은 방식).
 *   assets/icon.png                     1024px — 앱 아이콘
 *   assets/android-icon-background.png   512px — 적응형 아이콘 배경 (그라데이션)
 *   assets/android-icon-foreground.png   512px — 적응형 아이콘 전경 (카드, 안전 영역 안에)
 *   assets/android-icon-monochrome.png   432px — 테마 아이콘 (한 가지 색)
 *   assets/splash-icon.png              1024px — 시작 화면
 *   assets/favicon.png                    48px — 웹 미리보기
 * 실행: npm run icon
 */
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/* ── PNG 인코더 ── */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

function encodePng(size, rgba) {
  const stride = size * 4
  const raw = Buffer.alloc((stride + 1) * size)
  for (let y = 0; y < size; y++) rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ])
}

/* ── 도형 (좌표는 0~1) ── */
const clamp01 = (v) => Math.max(0, Math.min(1, v))
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)

function roundRect(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - (hw - r)
  const qy = Math.abs(py - cy) - (hh - r)
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
}

const C = {
  from: hex('#1E3A8A'),
  to: hex('#0D9488'),
  card: hex('#FFFFFF'),
  band: hex('#DBEAFE'),
  photo: hex('#93C5FD'),
  line: hex('#1E3A8A'),
  lineSoft: hex('#94A3B8'),
  dot: hex('#F97316')
}

/** 학생증 그림(배경 제외). 그림 밖이면 null */
function glyph(u, v) {
  let rgb = null
  const card = roundRect(u, v, 0.5, 0.55, 0.27, 0.2, 0.05)
  if (card <= 0) {
    rgb = C.card
    if (v < 0.44) rgb = C.band
    if (roundRect(u, v, 0.345, 0.6, 0.065, 0.085, 0.02) <= 0) rgb = C.photo
    for (const [y, w, c] of [
      [0.53, 0.14, C.line],
      [0.6, 0.11, C.lineSoft],
      [0.67, 0.09, C.lineSoft]
    ]) {
      if (roundRect(u, v, 0.45 + w, y, w, 0.017, 0.015) <= 0) rgb = c
    }
  }
  const dd = Math.hypot(u - 0.735, v - 0.3)
  if (dd <= 0.1) rgb = dd <= 0.078 ? C.dot : C.card
  return rgb
}

const gradient = (u, v) => mix(C.from, C.to, clamp01((u * 0.6 + v * 0.4 - 0.1) / 0.8))

/** 둥근 사각형 아이콘 전체 */
function full(u, v) {
  if (roundRect(u, v, 0.5, 0.5, 0.44, 0.44, 0.2) > 0) return null
  return glyph(u, v) ?? gradient(u, v)
}

/** 적응형 아이콘 전경: 런처가 가장자리를 잘라내므로 가운데 안전 영역(66%) 안에 들어가게 줄인다 */
const SCALE = 0.72
const shrink = (u, v) => [0.5 + (u - 0.5) / SCALE, 0.52 + (v - 0.5) / SCALE]
const foreground = (u, v) => glyph(...shrink(u, v))
const background = (u, v) => gradient(u, v)
const white = (fn) => (u, v) => (fn(u, v) ? C.card : null)

function render(size, sample) {
  const out = Buffer.alloc(size * size * 4)
  const ss = size <= 96 ? 6 : 3
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const c = sample((x + (sx + 0.5) / ss) / size, (y + (sy + 0.5) / ss) / size)
          if (!c) continue
          r += c[0]
          g += c[1]
          b += c[2]
          a += 1
        }
      }
      const i = (y * size + x) * 4
      if (a > 0) {
        out[i] = Math.round(r / a)
        out[i + 1] = Math.round(g / a)
        out[i + 2] = Math.round(b / a)
        out[i + 3] = Math.round((a / (ss * ss)) * 255)
      }
    }
  }
  return encodePng(size, out)
}

function save(rel, size, sample) {
  const file = resolve(root, rel)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, render(size, sample))
  console.log(`  ${rel} (${size}px)`)
}

console.log('아이콘 생성:')
save('assets/icon.png', 1024, full)
save('assets/android-icon-background.png', 512, background)
save('assets/android-icon-foreground.png', 512, foreground)
save('assets/android-icon-monochrome.png', 432, white(foreground))
save('assets/splash-icon.png', 1024, full)
save('assets/favicon.png', 48, full)
