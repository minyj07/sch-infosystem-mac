import { resolve } from 'node:path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'

const alias = {
  '@shared': resolve(__dirname, '../shared/src'),
  '@common': resolve(__dirname, 'src/common')
}

/** 정식 빌드의 CSP 에서 개발용 항목을 뺀다 (인라인 스크립트는 Vite 개발 서버·React Refresh 만 쓰고, ws:·localhost 는 개발 서버 연결용) */
const strictCsp = {
  name: 'sch-info-strict-csp',
  apply: 'build' as const,
  transformIndexHtml(html: string): string {
    return html.replace("script-src 'self' 'unsafe-inline'", "script-src 'self'").replace(' ws: http://localhost:*', '')
  }
}

export default defineConfig({
  main: {
    resolve: { alias }
  },
  preload: {
    resolve: { alias }
  },
  renderer: {
    resolve: {
      alias: { ...alias, '@renderer': resolve(__dirname, 'src/renderer/src') }
    },
    plugins: [react(), strictCsp],
    build: { minify: true },
    server: {
      fs: { allow: [resolve(__dirname), resolve(__dirname, '../shared')] }
    }
  }
})
