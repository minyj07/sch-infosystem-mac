import type { AppApi } from '@common/ipc'
import { createDemoApi } from './demo'

declare global {
  interface Window {
    api?: AppApi
  }
}

/** Electron 에서는 preload 가 넣어준 API, 일반 브라우저(npm run web)에서는 데모 API */
export const api: AppApi = window.api ?? createDemoApi()
