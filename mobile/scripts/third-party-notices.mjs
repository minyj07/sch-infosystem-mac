/**
 * 앱에 들어가는 오픈소스 패키지의 라이선스 안내문을 만든다 → src/generated/third-party-notices.ts
 * (설정 → 정보 → 오픈소스 라이선스 화면이 보여 준다)
 * 실행: node scripts/third-party-notices.mjs — node 내장 모듈만 쓴다. 의존성을 바꾸면 다시 실행해서 결과를 함께 커밋한다.
 * (LMS Dash mobile 의 같은 스크립트를 가져온 것 — 합칠 때 그대로 쓴다)
 *
 * package-lock.json 에서 devDependencies 가 아닌(dev·devOptional 이 아닌) 패키지를 모두 모은다. expo·react-native 의
 * 의존성 중에는 빌드 도구로만 쓰여 앱에는 안 들어가는 패키지도 있지만, 빠뜨리는 것보다 낫다.
 * npm 패키지가 아닌 것(Ionicons 글꼴, Hermes 엔진)은 EXTRAS 로 따로 넣고, 네이티브 라이브러리는 머리말에서 안내한다.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(root, 'src', 'generated', 'third-party-notices.ts')
/** 항목 구분선 (Licenses 화면이 이 줄로 항목을 나눠 그린다) */
const RULE = '='.repeat(72)

/** 표준 MIT 라이선스 전문 */
const mit = (copyright) =>
  `MIT License

${copyright}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`

const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'))
const packages = lock.packages
if (!packages) throw new Error('package-lock.json 에 packages 항목이 없어요 (lockfileVersion 2 이상 필요)')

const nameOf = (path) => path.slice(path.lastIndexOf('node_modules/') + 'node_modules/'.length)

function readPackageJson(path) {
  try {
    return JSON.parse(readFileSync(join(root, path, 'package.json'), 'utf8'))
  } catch {
    return {}
  }
}

function repoUrl(pkg) {
  const r = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url
  if (!r) return pkg.homepage ?? null
  let u = r
    .replace(/^git\+/, '')
    .replace(/\.git$/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/^ssh:\/\/git@/, 'https://')
    .replace(/^git@github\.com:/, 'https://github.com/')
  if (/^[\w.-]+\/[\w.-]+$/.test(u)) u = `https://github.com/${u}` // "아이디/저장소" 축약
  return u
}

/** 패키지 폴더의 LICENSE·LICENCE·COPYING 파일 내용 (여러 개면 이어 붙임, 없으면 null) */
function licenseText(path) {
  const dir = join(root, path)
  if (!existsSync(dir)) return null
  const files = readdirSync(dir)
    .filter((f) => /^(licen[cs]e|copying)(\.|-|$)/i.test(f) && !/\.(js|cjs|mjs|ts|json)$/i.test(f))
    .sort((a, b) => a.length - b.length || a.localeCompare(b))
  if (!files.length) return null
  return files.map((f) => `${files.length > 1 ? `[${f}]\n` : ''}${readFileSync(join(dir, f), 'utf8').replace(/\r\n/g, '\n').trim()}`).join('\n\n')
}

/**
 * 라이선스 파일에서 저작권 표시 줄("Copyright (c) 2015 …", "All rights reserved.")과 나머지 본문을 나눈다.
 * 대소문자를 구분해야 본문 속의 "copyright notice …" 같은 줄이 섞이지 않고, 라이선스 원문의 보기("Copyright [yyyy] …")는 뺀다
 */
const COPYRIGHT_LINE = /^\s*Copyright\b|^\s*(\(c\)|\(C\)|©)\s*\d|Copyright\s*(\(c\)|\(C\)|©)?\s*\d{4}/
const RIGHTS_LINE = /^\s*all rights reserved\.?\s*$/i
const TEMPLATE_LINE = /\[yyyy\]|19yy|<year>|<name of author>|<copyright holders?>/i
const isCopyrightLine = (line) => (COPYRIGHT_LINE.test(line) && !TEMPLATE_LINE.test(line)) || RIGHTS_LINE.test(line)
function splitCopyright(text) {
  if (!text) return { copyright: [], body: null }
  const copyright = []
  const rest = []
  for (const line of text.split('\n')) (isCopyrightLine(line) ? copyright : rest).push(line)
  const body = rest.join('\n').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim()
  return { copyright: copyright.map((l) => l.trim()).filter(Boolean), body: body || null }
}

function describe(path, entry) {
  const pkg = readPackageJson(path)
  return {
    name: nameOf(path),
    version: entry.version ?? pkg.version ?? '?',
    license: entry.license ?? pkg.license ?? '(표시 없음)',
    repo: repoUrl(pkg),
    ...splitCopyright(licenseText(path))
  }
}

/** 목록 + 라이선스 전문. 저작권 표시 줄은 패키지마다 적고, 나머지 본문이 같은 라이선스는 한 번만 싣는다 */
function render(header, records) {
  const all = [...records].sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version))
  const lines = [...header, '', '목록', '----']
  for (const r of all) lines.push(`- ${r.name}${r.version ? ` ${r.version}` : ''} — ${r.license}${r.repo ? ` — ${r.repo}` : ''}`)
  lines.push('', '라이선스 전문', '------------')
  const groups = new Map()
  for (const r of all) {
    const key = r.body ? r.body.replace(/\s+/g, ' ') : `\0${r.name}@${r.version}`
    if (!groups.has(key)) groups.set(key, { body: r.body, members: [] })
    groups.get(key).members.push(r)
  }
  for (const g of groups.values()) {
    lines.push('', RULE)
    for (const r of g.members) {
      lines.push(`${r.name}${r.version ? ` ${r.version}` : ''} (${r.license})${r.repo ? ` — ${r.repo}` : ''}`)
      for (const c of r.copyright) lines.push(`  ${c}`)
    }
    lines.push('-'.repeat(72))
    lines.push(g.body ?? `패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: ${g.members[0].license}. 전문은 위 저장소 주소에서 볼 수 있습니다.`)
  }
  return `${lines.join('\n')}\n`
}

/** 템플릿 문자열 안에 그대로 넣을 수 있게 */
const escapeTemplate = (s) => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')

/** npm 패키지가 아닌데 앱에 들어가는 것 */
const EXTRAS = [
  {
    name: 'Ionicons (아이콘 글꼴 — @expo/vector-icons 에 포함)',
    version: '',
    license: 'MIT',
    repo: 'https://github.com/ionic-team/ionicons',
    ...splitCopyright(mit('Copyright (c) 2015-present Ionic (http://ionic.io/)'))
  },
  {
    name: 'Hermes (JavaScript 엔진 — react-native 에 포함)',
    version: '',
    license: 'MIT',
    repo: 'https://github.com/facebook/hermes',
    ...splitCopyright(mit('Copyright (c) Meta Platforms, Inc. and affiliates.'))
  }
]

const production = Object.entries(packages).filter(([path, e]) => path.startsWith('node_modules/') && e.dev !== true && e.devOptional !== true)
const records = [...production.map(([path, entry]) => describe(path, entry)), ...EXTRAS]
const rn = packages['node_modules/react-native']?.version ?? '?'
const expo = packages['node_modules/expo']?.version ?? '?'
const header = [
  'SCH Info — 오픈소스 라이선스 안내 (Third-Party Notices)',
  RULE,
  '',
  'SCH Info(순천향 종합정보시스템 비공식 Android·iPhone 앱)에는 아래 오픈소스 소프트웨어가 들어 있으며, 각각 표시된 라이선스를 따릅니다.',
  '이 안내문은 각 패키지에 들어 있는 라이선스 파일을 그대로 모은 것입니다 (같은 내용은 한 번만 실었습니다).',
  `앱은 React Native ${rn} 과 Expo SDK ${expo} 로 만들었습니다. 목록에는 빌드할 때만 쓰이고 앱에는 들어가지 않는`,
  '패키지도 일부 섞여 있습니다.',
  '',
  '앱에는 npm 패키지 외에 네이티브 라이브러리도 들어 있으며 각각의 라이선스를 따릅니다:',
  'React Native 의 Fresco·Yoga·Hermes (MIT), OkHttp (Apache-2.0), AndroidX·Kotlin 표준 라이브러리 (Apache-2.0) 등.',
  '',
  `만든 도구: mobile/scripts/third-party-notices.mjs (package-lock.json 기준, 직접 고치지 말 것) · 패키지 ${records.length}개`
]
const text = render(header, records)
const ts = `// scripts/third-party-notices.mjs 가 package-lock.json 에서 만든 파일 — 직접 고치지 말 것 (node scripts/third-party-notices.mjs)
/** 앱에 들어간 오픈소스 패키지의 라이선스 안내문 (설정 → 정보 → 오픈소스 라이선스). 항목은 '=' 72개 줄로 구분한다 */
export const THIRD_PARTY_NOTICES = \`${escapeTemplate(text)}\`
`
mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, ts)
console.log(`만듦: ${relative(process.cwd(), OUT)} (패키지 ${records.length}개, ${(Buffer.byteLength(ts) / 1024).toFixed(0)}KB)`)
