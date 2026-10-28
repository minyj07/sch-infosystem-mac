/**
 * 앱에 들어가는 오픈소스 패키지의 라이선스 안내문을 만든다 → resources/THIRD-PARTY-NOTICES.txt
 * (설정 → 정보 → 오픈소스 라이선스에서 열고, electron-builder.yml 의 extraResources 로 앱과 함께 배포된다)
 * 실행: npm run notices — dist·dist:mac 가 electron-builder 전에 실행한다. node 내장 모듈만 쓴다. 결과 파일도 커밋한다.
 *
 * 데스크톱 앱은 패키지가 모두 devDependencies 에 있고(electron-vite 가 앱 코드와 함께 묶는다), 실제로 앱에 들어가는 것은
 * src/·shared/src 가 import 하는 패키지와 그 의존성뿐이다. 그래서 소스에서 import 하는 패키지를 찾아 package-lock.json 의
 * dependencies 를 따라가며 모은다. electron 은 npm 패키지(실행 파일을 받는 설치 도구)의 라이선스만 싣고 의존성은 따라가지
 * 않는다 — Electron 실행 파일에 든 Chromium 등의 라이선스는 머리말에서 안내한다.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { builtinModules } from 'node:module'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(root, 'resources', 'THIRD-PARTY-NOTICES.txt')
/** 소스의 경로 별칭 (패키지가 아님) */
const ALIASES = ['@shared/', '@common/', '@renderer/']
/** 항목 구분선 */
const RULE = '='.repeat(72)

function* sourceFiles(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) yield* sourceFiles(p)
    else if (/\.(ts|tsx|css)$/.test(e.name)) yield p
  }
}

/** import 지정자 → 패키지 이름 (상대 경로·별칭·node 내장 모듈은 null) */
function packageName(spec) {
  if (/^[./]/.test(spec) || spec.startsWith('node:') || ALIASES.some((a) => spec.startsWith(a))) return null
  const parts = spec.split('/')
  const name = spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
  return builtinModules.includes(name) ? null : name
}

/** src/ 와 shared/src 가 import 하는 패키지 이름 */
function importedPackages() {
  const names = new Set()
  const re = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"\n]+)['"]/g
  for (const dir of [join(root, 'src'), join(root, '..', 'shared', 'src')]) {
    for (const file of sourceFiles(dir)) {
      for (const m of readFileSync(file, 'utf8').matchAll(re)) {
        const name = packageName(m[1])
        if (name) names.add(name)
      }
    }
  }
  return [...names].sort()
}

const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'))
const packages = lock.packages
if (!packages) throw new Error('package-lock.json 에 packages 항목이 없어요 (lockfileVersion 2 이상 필요)')

const nameOf = (path) => path.slice(path.lastIndexOf('node_modules/') + 'node_modules/'.length)

/** node 가 fromPath 에서 dep 를 찾는 순서대로(가까운 node_modules 부터) lock 의 항목 경로를 찾는다 */
function resolveDep(fromPath, dep) {
  for (let base = fromPath; ; ) {
    const candidate = `${base ? `${base}/` : ''}node_modules/${dep}`
    if (packages[candidate]) return candidate
    if (!base) return null
    const i = base.lastIndexOf('/node_modules/')
    base = i >= 0 ? base.slice(0, i) : ''
  }
}

/** 소스가 쓰는 패키지와 그 의존성 (electron 의 의존성은 제외) */
function collect(rootNames) {
  const found = new Map()
  const visit = (path) => {
    if (found.has(path)) return
    const entry = packages[path]
    found.set(path, entry)
    if (nameOf(path) === 'electron') return
    const deps = { ...entry.dependencies, ...entry.optionalDependencies, ...entry.peerDependencies }
    for (const dep of Object.keys(deps)) {
      const p = resolveDep(path, dep)
      if (p) visit(p)
      else if (!entry.optionalDependencies?.[dep] && !entry.peerDependenciesMeta?.[dep]?.optional) console.warn(`  ! ${nameOf(path)} 의 의존성 ${dep} 를 package-lock.json 에서 찾지 못했어요`)
    }
  }
  for (const name of rootNames) {
    const p = resolveDep('', name)
    if (!p) throw new Error(`${name} 가 package-lock.json 에 없어요 — npm install 을 먼저 하세요`)
    visit(p)
  }
  return found
}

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
  for (const r of all) lines.push(`- ${r.name} ${r.version} — ${r.license}${r.repo ? ` — ${r.repo}` : ''}`)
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
      lines.push(`${r.name} ${r.version} (${r.license})${r.repo ? ` — ${r.repo}` : ''}`)
      for (const c of r.copyright) lines.push(`  ${c}`)
    }
    lines.push('-'.repeat(72))
    lines.push(g.body ?? `패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: ${g.members[0].license}. 전문은 위 저장소 주소에서 볼 수 있습니다.`)
  }
  return `${lines.join('\n')}\n`
}

const roots = importedPackages()
const found = collect(roots)
const records = [...found].map(([path, entry]) => describe(path, entry))
const electron = packages['node_modules/electron']?.version ?? '?'
const header = [
  '순천향 종합정보시스템 앱 — 오픈소스 라이선스 안내 (Third-Party Notices)',
  RULE,
  '',
  '순천향 종합정보시스템 앱(Windows·macOS)에는 아래 오픈소스 소프트웨어가 들어 있으며, 각각 표시된 라이선스를 따릅니다.',
  '이 안내문은 각 패키지에 들어 있는 라이선스 파일을 그대로 모은 것입니다 (같은 내용은 한 번만 실었습니다).',
  '',
  `앱은 Electron ${electron} 으로 실행되며, Electron 실행 파일에는 Chromium·Node.js 등이 포함되어 있습니다.`,
  'Electron 자체의 라이선스(MIT)는 아래 electron 항목에 있고, Chromium 과 그 구성 요소들의 라이선스 전문은',
  'Electron 배포판의 LICENSES.chromium.html 에 있습니다.',
  '- Windows: 앱 설치 폴더(SCHInfo.exe 옆)에 LICENSE.electron.txt 와 LICENSES.chromium.html 이 함께 배포됩니다.',
  '- macOS: 앱 번들에는 이 파일들이 들어 있지 않습니다. https://github.com/electron/electron/releases 의',
  `  electron-v${electron} 배포 파일(zip) 안에서 볼 수 있습니다.`,
  '',
  `만든 도구: desktop/scripts/third-party-notices.mjs (package-lock.json 기준, 직접 고치지 말 것) · 패키지 ${records.length}개`
]
writeFileSync(OUT, render(header, records))
console.log(`소스가 쓰는 패키지: ${roots.join(', ')}`)
console.log(`만듦: ${relative(process.cwd(), OUT)} (패키지 ${records.length}개, ${(readFileSync(OUT).length / 1024).toFixed(0)}KB)`)
