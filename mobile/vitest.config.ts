import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

// React Native 화면과 분리한 순수 로직만 테스트한다 (설정, 표 → 카드 변환 …)
export default defineConfig({
  resolve: {
    alias: { '@shared': resolve(__dirname, '../shared/src') }
  },
  test: {
    include: ['test/**/*.test.ts'],
    environment: 'node'
  }
})
