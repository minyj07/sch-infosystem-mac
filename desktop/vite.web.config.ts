/**
 * 렌더러(UI)만 일반 브라우저에서 띄워 보는 설정 — `npm run web`
 * Electron 없이 실행되면 자동으로 데모 데이터로 동작한다 (src/renderer/src/demo.ts).
 *
 * 실제 화면 파일로 모양을 확인하려면 `desktop/.local/sch-forms/` (또는 SCH_FORMS_DIR) 에
 * 학교 서버의 .xfdl 을 `upj/ugr/objm/UgsStdGrdProc__.xfdl` 처럼 두면 메뉴에 '실제 화면' 이 생기고,
 * 조회 응답은 화면이 정의한 컬럼으로 만든 가짜 행이다 (서버에 접속하지 않는다).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function schFormsPlugin(): Plugin {
  const dir = resolve(process.env.SCH_FORMS_DIR ?? resolve(__dirname, '.local/sch-forms'))
  const list = (): { path: string; title: string }[] => {
    if (!existsSync(dir)) return []
    const out: { path: string; title: string }[] = []
    const walk = (d: string): void => {
      for (const name of readdirSync(d).sort()) {
        const p = join(d, name)
        if (statSync(p).isDirectory()) walk(p)
        else if (name.endsWith('.xfdl')) {
          const xml = readFileSync(p, 'utf8')
          const title = /titletext="([^"]*)"/.exec(xml)?.[1] ?? ''
          const desc = /03\.\s*화면\s*설명\s*:\s*(.*)/.exec(xml)?.[1]?.trim() ?? ''
          out.push({ path: relative(dir, p).split(sep).join('/'), title: title && title !== 'New Form' ? title : desc })
        }
      }
    }
    walk(dir)
    return out
  }
  return {
    name: 'sch-forms',
    configureServer(server) {
      server.middlewares.use('/sch-forms', (req, res, next) => {
        const url = (req.url ?? '/').split('?')[0]
        if (url === '/index.json') {
          res.setHeader('content-type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(list()))
          return
        }
        const file = resolve(dir, `.${url}`)
        if (!url.endsWith('.xfdl') || !file.startsWith(dir + sep)) {
          next()
          return
        }
        // 없는 화면 파일은 404 — next() 로 넘기면 Vite 가 index.html 로 대신 답해 데모가 그 HTML 을 화면 정의로 읽으려 든다
        if (!existsSync(file)) {
          res.statusCode = 404
          res.end('not found')
          return
        }
        res.setHeader('content-type', 'text/xml; charset=utf-8')
        res.end(readFileSync(file))
      })
    }
  }
}

export default defineConfig({
  root: resolve(__dirname, 'src/renderer'),
  plugins: [react(), schFormsPlugin()],
  resolve: {
    alias: {
      '@shared': resolve(__dirname, '../shared/src'),
      '@common': resolve(__dirname, 'src/common'),
      '@renderer': resolve(__dirname, 'src/renderer/src')
    }
  },
  server: {
    port: 5199,
    strictPort: true,
    fs: { allow: [resolve(__dirname), resolve(__dirname, '../shared')] }
  }
})
