/**
 * 설정 → 정보 → 오픈소스 라이선스: 앱과 함께 배포되는 THIRD-PARTY-NOTICES.txt 를 기본 프로그램(메모장 등)으로 연다.
 * 파일은 scripts/third-party-notices.mjs 가 만들고(npm run notices), electron-builder.yml 의 extraResources 로 앱에 들어간다.
 */
import { app, shell } from 'electron'
import { access } from 'node:fs/promises'
import { join } from 'node:path'

export const NOTICES_FILE = 'THIRD-PARTY-NOTICES.txt'

/** 설치된 앱은 resources 폴더(process.resourcesPath), 개발 실행(electron-vite dev)은 저장소의 desktop/resources */
export function noticesPath(): string {
  return app.isPackaged ? join(process.resourcesPath, NOTICES_FILE) : join(app.getAppPath(), 'resources', NOTICES_FILE)
}

/** 못 열면 이유를 돌려준다 ('' = 성공) */
export async function openNotices(): Promise<string> {
  const file = noticesPath()
  try {
    await access(file)
  } catch {
    return `안내문 파일이 없어요: ${file}`
  }
  return shell.openPath(file)
}
