/**
 * 앱 아이콘을 코드로 그려 PNG 로 저장한다 (외부 이미지 도구 불필요 — LMS Dash 의 make-icon.mjs 와 같은 방식).
 *   build/icon.png            512px  — 설치 파일/실행 파일 아이콘 (electron-builder 가 .ico/.icns 로 변환)
 *   resources/icon.png        256px  — 창 아이콘
 * 모양: 남색→청록 바탕 위에 학생증(카드) — 사진 자리와 글줄, 오른쪽 위 주황 점 (LMS Dash 의 점과 같은 색)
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
  ihdr[8] = 8
  ihdr[9] = 6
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

/** 한 점의 색 [r,g,b] 또는 null(투명) */
function sample(u, v) {
  if (roundRect(u, v, 0.5, 0.5, 0.44, 0.44, 0.2) > 0) return null
  let rgb = mix(C.from, C.to, clamp01((u * 0.6 + v * 0.4 - 0.1) / 0.8))

  // 학생증 카드 (살짝 기울이지 않고 반듯하게)
  const card = roundRect(u, v, 0.5, 0.55, 0.27, 0.2, 0.05)
  if (card <= 0) {
    rgb = C.card
    // 위쪽 띠
    if (v < 0.44) rgb = C.band
    // 사진 자리
    if (roundRect(u, v, 0.345, 0.6, 0.065, 0.085, 0.02) <= 0) rgb = C.photo
    // 글줄 세 개
    for (const [y, w, c] of [
      [0.53, 0.14, C.line],
      [0.6, 0.11, C.lineSoft],
      [0.67, 0.09, C.lineSoft]
    ]) {
      if (roundRect(u, v, 0.45 + w, y, w, 0.017, 0.015) <= 0) rgb = c
    }
  }
  // 오른쪽 위 점 (흰 테두리)
  const dd = Math.hypot(u - 0.735, v - 0.3)
  if (dd <= 0.1) rgb = dd <= 0.078 ? C.dot : C.card
  return rgb
}

function render(size) {
  const out = Buffer.alloc(size * size * 4)
  const ss = size <= 64 ? 6 : 3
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

function save(rel, size) {
  const file = resolve(root, rel)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, render(size))
  console.log(`  ${rel} (${size}px)`)
}

console.log('아이콘 생성:')
save('build/icon.png', 512)
save('resources/icon.png', 256)
