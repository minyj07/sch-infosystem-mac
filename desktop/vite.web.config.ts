/**
 * 렌더러(UI)만 일반 브라우저에서 띄워 보는 설정 — `npm run web`
 * Electron 없이 실행되면 자동으로 데모 데이터로 동작한다 (src/renderer/src/demo.ts).
 */
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: resolve(__dirname, 'src/renderer'),
  plugins: [react()],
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
