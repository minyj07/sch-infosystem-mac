/**
 * 작은 XML 읽기 도구 (플랫폼 독립 — DOMParser 가 없는 Node·React Native 에서도 쓴다).
 *
 * 종합정보시스템이 주고받는 XPLATFORM 데이터셋 XML 과 화면 정의(.xfdl)를 읽는 데 필요한 만큼만 지원한다:
 * 요소·속성·텍스트·CDATA·주석·처리 지시문·기본 엔티티와 숫자 엔티티. DTD 는 건너뛴다.
 */

export interface XmlElement {
  /** 접두어(ns:)를 뗀 이름 */
  name: string
  attrs: Record<string, string>
  children: XmlNode[]
}

export type XmlNode = XmlElement | string

export class XmlError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'XmlError'
  }
}

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

/** &amp; &#32; &#x20; 같은 엔티티를 문자로 */
export function decodeEntities(s: string): string {
  if (s.indexOf('&') < 0) return s
  return s.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (m, body: string) => {
    if (body[0] === '#') {
      const code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10)
      if (!Number.isInteger(code) || code < 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return m
      return String.fromCodePoint(code)
    }
    return NAMED[body] ?? m
  })
}

export function encodeText(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function encodeAttr(s: string): string {
  return encodeText(s).replace(/"/g, '&quot;')
}

const localName = (n: string): string => {
  const i = n.indexOf(':')
  return i >= 0 ? n.slice(i + 1) : n
}

const isNameChar = (c: string): boolean => /[A-Za-z0-9_.:-]/.test(c)

/** 문자열을 XML 트리로. 루트 요소 하나를 돌려준다 */
export function parseXml(input: string): XmlElement {
  const s = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input
  let i = 0
  const n = s.length
  const stack: XmlElement[] = []
  const doc: { root: XmlElement | null } = { root: null }

  const fail = (msg: string): never => {
    throw new XmlError(`${msg} (위치 ${i})`)
  }
  const append = (node: XmlNode): void => {
    const top = stack[stack.length - 1]
    if (top) top.children.push(node)
    else if (typeof node !== 'string') {
      if (doc.root) fail('루트 요소가 둘 이상')
      doc.root = node
    }
  }

  while (i < n) {
    const lt = s.indexOf('<', i)
    if (lt < 0) {
      const text = s.slice(i)
      if (stack.length && text.length) append(decodeEntities(text))
      break
    }
    if (lt > i) {
      const text = s.slice(i, lt)
      if (stack.length && text.length) append(decodeEntities(text))
    }
    i = lt
    if (s.startsWith('<!--', i)) {
      const end = s.indexOf('-->', i + 4)
      if (end < 0) fail('닫히지 않은 주석')
      i = end + 3
      continue
    }
    if (s.startsWith('<![CDATA[', i)) {
      const end = s.indexOf(']]>', i + 9)
      if (end < 0) fail('닫히지 않은 CDATA')
      if (stack.length) append(s.slice(i + 9, end))
      i = end + 3
      continue
    }
    if (s.startsWith('<?', i)) {
      const end = s.indexOf('?>', i + 2)
      if (end < 0) fail('닫히지 않은 처리 지시문')
      i = end + 2
      continue
    }
    if (s.startsWith('<!', i)) {
      // DOCTYPE 등: 꺾쇠 짝을 맞춰 건너뛴다
      let depth = 0
      let j = i
      for (; j < n; j++) {
        if (s[j] === '<') depth++
        else if (s[j] === '>' && --depth === 0) break
      }
      i = j + 1
      continue
    }
    if (s.startsWith('</', i)) {
      const end = s.indexOf('>', i + 2)
      if (end < 0) fail('닫히지 않은 종료 태그')
      const name = localName(s.slice(i + 2, end).trim())
      const top = stack.pop()
      if (!top || top.name !== name) fail(`태그 짝이 맞지 않음: </${name}>`)
      i = end + 1
      continue
    }
    // 시작 태그
    let j = i + 1
    while (j < n && isNameChar(s[j])) j++
    if (j === i + 1) fail('태그 이름이 없음')
    const el: XmlElement = { name: localName(s.slice(i + 1, j)), attrs: {}, children: [] }
    // 속성
    for (;;) {
      while (j < n && /\s/.test(s[j])) j++
      if (j >= n) fail('닫히지 않은 시작 태그')
      if (s[j] === '/' && s[j + 1] === '>') {
        append(el)
        j += 2
        break
      }
      if (s[j] === '>') {
        append(el)
        stack.push(el)
        j++
        break
      }
      let k = j
      while (k < n && isNameChar(s[k])) k++
      if (k === j) fail('속성 이름이 없음')
      const attr = s.slice(j, k)
      j = k
      while (j < n && /\s/.test(s[j])) j++
      if (s[j] !== '=') {
        el.attrs[attr] = ''
        continue
      }
      j++
      while (j < n && /\s/.test(s[j])) j++
      const q = s[j]
      if (q !== '"' && q !== "'") fail(`속성 값에 따옴표가 없음: ${attr}`)
      const end = s.indexOf(q, j + 1)
      if (end < 0) fail(`닫히지 않은 속성 값: ${attr}`)
      el.attrs[attr] = decodeEntities(s.slice(j + 1, end))
      j = end + 1
    }
    i = j
  }
  if (stack.length) fail(`닫히지 않은 요소: <${stack[stack.length - 1].name}>`)
  const root = doc.root
  if (!root) throw new XmlError('루트 요소가 없음')
  return root
}

/** 자식 요소만 (텍스트 제외) */
export function elements(el: XmlElement, name?: string): XmlElement[] {
  const out: XmlElement[] = []
  for (const c of el.children) if (typeof c !== 'string' && (!name || c.name === name)) out.push(c)
  return out
}

/** 첫 번째 자식 요소 */
export function child(el: XmlElement, name: string): XmlElement | undefined {
  for (const c of el.children) if (typeof c !== 'string' && c.name === name) return c
  return undefined
}

/** 요소 안의 글자 전부 (자손 포함) */
export function textOf(el: XmlElement): string {
  let out = ''
  for (const c of el.children) out += typeof c === 'string' ? c : textOf(c)
  return out
}

/** 자손 중 이름이 맞는 요소 전부 (깊이 우선) */
export function descendants(el: XmlElement, name: string, out: XmlElement[] = []): XmlElement[] {
  for (const c of el.children) {
    if (typeof c === 'string') continue
    if (c.name === name) out.push(c)
    descendants(c, name, out)
  }
  return out
}
