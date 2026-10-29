/**
 * 진단 실행 (SCH_INFO_DIAG=1): 창 없이 자동 로그인한 뒤, 몇 개 화면을 열어 화면 정의 → 명세 → 공통코드 → 조회까지
 * 돌려 보고 결과를 logs/diag.log 에 적는다. 개인정보(값)는 적지 않고 처리 ID·데이터셋 이름·행 수·서버 메시지만 적는다.
 *
 *   SCH_INFO_USER_DATA=<폴더> SCH_INFO_DIAG=1 SCH_INFO_DIAG_MENUS=H202023,H203017 npx electron-vite dev
 *
 * 자동 로그인을 쓰려면 실제 앱 폴더의 credentials.json 과 Local State 를 <폴더> 에 복사해 둔다.
 * SCH_INFO_DIAG_MENUS 가 없으면 설정의 '최근 연 화면', 그것도 없으면 메뉴의 앞 5개 화면을 본다
 */
import { app } from 'electron'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { moduleTarget, resolveFormUrl } from '@shared/xplatform/services'
import { XpError } from '@shared/xplatform/client'
import type { MenuNode, SessionGlobals } from '@shared/infosys/types'
import { buildPageSpec, type CallPlan, type PageSpec } from '@shared/xfdl/layout'
import { parseXfdl, type FormModel } from '@shared/xfdl/parse'
import { loadCommonCodes, optionsFor, runPlan, type PageContext } from '@shared/xfdl/runtime'
import { errorMessage } from '@shared/util'
import type { Controller } from './controller'
import { logger } from './log'
import { client } from './session'

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

function findLeaf(leaves: MenuNode[], code: string): MenuNode | undefined {
  return leaves.find((l) => l.code === code || l.pgmCode === code)
}

function describePlan(p: CallPlan): string {
  const inputs = p.inputs.map((i) => `${i.client}→${i.server}[${i.columns.map((c) => `${c.column}:${c.source.kind}`).join(',') || (i.sendAll ? '전체' : '-')}]`).join(' ')
  const params = p.params.map((q) => `${q.key}:${q.source.kind}`).join(',')
  return `${p.tx.common ? '[공통] ' : ''}${p.tx.trId ?? '?'} (svc ${p.tx.svcId}, target ${p.tx.target || '모듈 기본'}) in ${inputs || '-'} params ${params || '-'} out ${p.tx.outputs.map((o) => `${o.client}=${o.server}`).join(',') || '-'}`
}

export async function runDiagnostics(controller: Controller, menuCodes: string[]): Promise<string> {
  const lines: string[] = []
  const log = (s: string): void => {
    lines.push(s)
    logger.info(`[diag] ${s}`)
  }
  // 로그인·메뉴를 기다린다
  for (let i = 0; i < 120; i++) {
    const st = controller.state
    if (st.auth.status === 'loggedIn' && st.menu.loadedAt) break
    if (st.auth.status === 'loggedOut') {
      log(`로그인 실패: ${st.auth.error ?? '저장된 자동 로그인 정보가 없음'}`)
      return lines.join('\n')
    }
    await sleep(500)
  }
  const st = controller.state
  const g = st.auth.globals
  if (!g || !st.menu.loadedAt) {
    log(`로그인 또는 메뉴를 기다리다 시간 초과 (auth=${st.auth.status}, menu=${st.menu.loadedAt ? '있음' : '없음'}, error=${st.menu.error ?? '-'})`)
    return lines.join('\n')
  }
  log(`로그인됨: 사용자구분 ${g.divCode}, 역할 ${g.userDiv || '-'}, 세션키 ${g.ecdKey ? `${g.ecdKey.length}자` : '없음'}, 언어 ${g.language || '-'}, IP ${g.userIp}`)
  log(`메뉴: 대분류 ${st.menu.top.map((t) => `${t.code}(${t.name})`).join(', ')} · 화면 ${st.menu.leaves.length}개`)
  const codes = menuCodes.length ? menuCodes : st.settings.recent.length ? st.settings.recent : st.menu.leaves.slice(0, 5).map((l) => l.code)

  for (const code of codes) {
    const leaf = findLeaf(st.menu.leaves, code)
    log(`\n===== ${code} ${leaf ? `${leaf.name} (${leaf.pgmPath}::${leaf.pgmFile})` : '메뉴에 없음'} =====`)
    if (!leaf || !leaf.pgmPath || !leaf.pgmFile) continue
    try {
      const allow = await controller.openMenu(leaf.code)
      log(`허용 검사: ${allow.allowed ? '허용' : `거부(${allow.reason})`} pgm=${allow.pgmCode}`)
    } catch (e) {
      log(`허용 검사 실패: ${errorMessage(e)}`)
    }
    const main = await runUnit(g, leaf, `${leaf.pgmPath}::${leaf.pgmFile}`, log)
    // 끼워 넣은 화면들
    for (const e of main?.spec.embeds ?? []) {
      log(`--- 끼워 넣은 화면 ${e.url} ---`)
      await runUnit(g, leaf, e.url, log, main ?? undefined)
    }
  }
  const text = lines.join('\n')
  try {
    const dir = join(app.getPath('userData'), 'logs')
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'diag.log'), text, 'utf8')
  } catch (e) {
    logger.warn('진단 결과 저장 실패:', errorMessage(e))
  }
  return text
}

interface Unit {
  form: FormModel
  spec: PageSpec
  ctx: PageContext
}

async function runUnit(g: SessionGlobals, leaf: MenuNode, ref: string, log: (s: string) => void, parent?: Unit): Promise<Unit | null> {
  let xml: string
  try {
    xml = await client.fetchText(resolveFormUrl(ref))
    log(`화면 정의 ${xml.length}자 받음`)
  } catch (e) {
    log(`화면 정의 받기 실패: ${errorMessage(e)}`)
    return null
  }
  let spec: PageSpec
  let form: FormModel
  try {
    form = parseXfdl(xml)
    spec = buildPageSpec(form, { parent: parent?.spec.script })
    log(`명세: 제목 "${spec.title}", 조회조건 ${spec.filters.length}개 [${spec.filters.map((f) => `${f.label || f.id}(${f.kind})`).join(', ')}], 섹션 ${spec.sections.map((s) => s.kind).join(',') || '-'}, 공통코드 ${spec.comcon.length}개, 열 때 ${spec.init.length}개, 조회 ${spec.search ? '있음' : '없음'}`)
    if (spec.unresolved.length) log(`못 채운 값: ${spec.unresolved.join(' · ')}`)
    if (spec.embeds.length) log(`끼워 넣은 화면: ${spec.embeds.map((e) => e.url).join(', ')}`)
  } catch (e) {
    log(`명세 만들기 실패: ${errorMessage(e)}`)
    return null
  }
  const ctx: PageContext = {
    globals: g,
    page: {
      menuCode: leaf.code,
      programId: (leaf.pgmFile ?? '').replace(/\.xfdl.*$/, ''),
      useDivCode: leaf.useDivCode,
      unitAfarCode: leaf.unitAfarCode,
      title: leaf.name,
      defaultTarget: moduleTarget(ref.split('::')[0]) ?? moduleTarget(leaf.pgmPath)
    },
    values: {},
    datasets: {},
    parent: parent?.ctx
  }
  for (const f of spec.filters) if (f.initial) ctx.values[f.id] = f.initial
  if (parent) (parent.ctx.children ??= []).push(ctx)
  try {
    const codesGot = await loadCommonCodes(client, spec, ctx)
    log(`공통코드: ${Object.entries(codesGot).map(([k, v]) => `${k}(${v.length})`).join(', ') || '없음'}`)
    for (const f of spec.filters) {
      if (f.kind === 'select' && !ctx.values[f.id]) {
        const opts = optionsFor(f, ctx)
        if (opts[0]) ctx.values[f.id] = opts[0].code
      }
    }
  } catch (e) {
    log(`공통코드 실패: ${errorMessage(e)}`)
  }
  const run = async (plan: CallPlan, label: string): Promise<void> => {
    log(`${label}: ${describePlan(plan)}`)
    try {
      const r = await runPlan(client, plan, form, ctx)
      // 콜백 대입은 runPlan 안에서 반영된다 — 값은 개인정보일 수 있어 비었는지만 적는다
      const after = plan.after.map((a) => {
        const v = a.prop === 'value' || a.prop === 'text' ? ctx.values[a.component] : ctx.props?.[a.component]?.[a.prop]
        return `${a.component}.${a.prop}${v ? '' : '(빈값)'}`
      })
      log(`  → 성공: ${Object.entries(r.datasets).map(([k, v]) => `${k}(${v.rows.length}행)`).join(', ') || '데이터셋 없음'}; 메시지 ${r.msgId ?? ''} ${r.message ?? ''}; 콜백 대입 ${after.join(',') || '-'}`)
    } catch (e) {
      if (e instanceof XpError) log(`  → 서버 오류 code=${e.code} msgId=${e.msgId} "${e.message}"`)
      else log(`  → 실패: ${errorMessage(e)}`)
    }
  }
  for (const p of spec.init) await run(p, '열 때')
  if (spec.search && !spec.init.includes(spec.search)) await run(spec.search, '조회')
  return { form, spec, ctx }
}
