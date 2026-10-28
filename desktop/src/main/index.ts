import { BrowserWindow, Menu, app, ipcMain, nativeTheme, shell } from 'electron'
import { join } from 'node:path'
import iconPath from '../../resources/icon.png?asset&asarUnpack'
import { IPC, type Settings } from '@common/ipc'
import { parseCallOptions, parseCommonCallOptions, parseCredentials, parseFormRef, parseMenuCode, parseMonth } from '@common/validate'
import { Controller } from './controller'
import { flushLog, logger } from './log'
import { openNotices } from './notices'
import { setupSession } from './session'
import { clampZoom } from './store'

const IS_MAC = process.platform === 'darwin'

// 개발/테스트용: 별도 데이터 폴더로 실행 (설치된 앱이 켜져 있어도 나란히 실행 가능)
if (process.env.SCH_INFO_USER_DATA) app.setPath('userData', process.env.SCH_INFO_USER_DATA)

let mainWindow: BrowserWindow | null = null
let controller: Controller
let quitting = false
let diagDone = false

/** 맥 메뉴 막대: 앱 이름 메뉴 + 편집(복사·붙여넣기 단축키) + 보기 + 윈도우 */
function macMenu(): Menu {
  return Menu.buildFromTemplate([
    {
      label: 'SCH Info',
      submenu: [
        { role: 'about', label: '순천향 종합정보시스템 정보' },
        { type: 'separator' },
        { label: '설정…', accelerator: 'Cmd+,', click: () => showMainWindow('settings') },
        { type: 'separator' },
        { role: 'hide', label: '가리기' },
        { role: 'hideOthers', label: '기타 가리기' },
        { role: 'unhide', label: '모두 보기' },
        { type: 'separator' },
        { label: '종료', accelerator: 'Cmd+Q', click: () => quitApp() }
      ]
    },
    {
      label: '편집',
      submenu: [
        { role: 'undo', label: '실행 취소' },
        { role: 'redo', label: '실행 복귀' },
        { type: 'separator' },
        { role: 'cut', label: '오려두기' },
        { role: 'copy', label: '복사하기' },
        { role: 'paste', label: '붙여넣기' },
        { role: 'selectAll', label: '모두 선택' }
      ]
    },
    {
      label: '보기',
      submenu: [
        { label: '실제 크기', accelerator: 'Cmd+0', click: () => zoomBy(null) },
        { label: '확대', accelerator: 'Cmd+Plus', click: () => zoomBy(0.5) },
        { label: '확대', accelerator: 'Cmd+=', click: () => zoomBy(0.5), visible: false, acceleratorWorksWhenHidden: true },
        { label: '축소', accelerator: 'Cmd+-', click: () => zoomBy(-0.5) },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '전체 화면' }
      ]
    },
    { role: 'windowMenu', label: '윈도우' }
  ])
}

/** 화면 CSS 의 --titlebar 색과 맞춘다 */
function titleBarOverlay(): Electron.TitleBarOverlayOptions {
  return nativeTheme.shouldUseDarkColors ? { color: '#12151D', symbolColor: '#C5CBD8', height: 44 } : { color: '#FFFFFF', symbolColor: '#5B6475', height: 44 }
}

function showMainWindow(page?: string): void {
  if (!mainWindow) createMainWindow()
  if (!mainWindow) return
  if (mainWindow.isMinimized()) mainWindow.restore()
  mainWindow.show()
  mainWindow.focus()
  if (page) mainWindow.webContents.send(IPC.navigate, page)
}

/** 앱 화면 확대·축소 (Windows: Ctrl +/−/0·Ctrl+휠, 맥: 보기 메뉴). null 이면 실제 크기. 설정에 기억한다 */
function zoomBy(delta: number | null): void {
  const wc = mainWindow?.webContents
  if (!wc || wc.isDestroyed()) return
  const level = delta === null ? 0 : clampZoom(wc.getZoomLevel() + delta)
  wc.setZoomLevel(level)
  if (controller && controller.settings.zoomLevel !== level) controller.updateSettings({ zoomLevel: level })
}

function quitApp(): void {
  quitting = true
  app.quit()
}

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 940,
    minHeight: 600,
    show: false,
    title: '순천향 종합정보시스템',
    icon: iconPath,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#0E1016' : '#F4F5F9',
    titleBarStyle: 'hidden',
    ...(IS_MAC ? { trafficLightPosition: { x: 16, y: 14 } } : { titleBarOverlay: titleBarOverlay() }),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false
    }
  })
  const win = mainWindow

  win.once('ready-to-show', () => win.show())
  win.on('closed', () => {
    mainWindow = null
  })

  // 앱 화면에서는 외부 페이지로 이동하지 않는다 (링크는 기본 브라우저로)
  win.webContents.setWindowOpenHandler(({ url }) => {
    openExternalSafe(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (e, url) => {
    if (url !== win.webContents.getURL()) {
      e.preventDefault()
      openExternalSafe(url)
    }
  })
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return
    if (!app.isPackaged && input.key === 'F12') win.webContents.toggleDevTools()
    if (IS_MAC || !input.control || input.alt) return
    const zoom = input.key === '+' || input.key === '=' || input.code === 'NumpadAdd' ? 0.5 : input.key === '-' || input.code === 'NumpadSubtract' ? -0.5 : input.key === '0' || input.code === 'Numpad0' ? null : undefined
    if (zoom === undefined) return
    e.preventDefault()
    zoomBy(zoom)
  })
  win.webContents.on('zoom-changed', (_e, direction) => zoomBy(direction === 'in' ? 0.5 : -0.5))
  win.webContents.on('did-finish-load', () => {
    if (controller) win.webContents.setZoomLevel(controller.settings.zoomLevel)
  })

  const devUrl = process.env['ELECTRON_RENDERER_URL']
  if (!app.isPackaged && devUrl) void win.loadURL(devUrl)
  else void win.loadFile(join(__dirname, '../renderer/index.html'))
}

function openExternalSafe(url: string): void {
  try {
    const u = new URL(url)
    if (u.protocol === 'https:' || u.protocol === 'http:' || u.protocol === 'mailto:') void shell.openExternal(url)
  } catch {
    /* 주소가 아니면 무시 */
  }
}

/**
 * IPC 요청은 앱 화면에서 온 것만 받는다: 메인 창의 맨 위 프레임에 띄운 앱 파일(개발 실행은 개발 서버)
 */
function fromAppPage(e: Electron.IpcMainInvokeEvent | Electron.IpcMainEvent): boolean {
  const frame = e.senderFrame
  if (!mainWindow || mainWindow.isDestroyed() || e.sender !== mainWindow.webContents || !frame || frame !== e.sender.mainFrame) return false
  const devUrl = process.env['ELECTRON_RENDERER_URL']
  if (!app.isPackaged && devUrl) return new URL(frame.url).origin === new URL(devUrl).origin
  return frame.url.startsWith('file:')
}

function handle(channel: string, listener: Parameters<typeof ipcMain.handle>[1]): void {
  ipcMain.handle(channel, (e, ...args) => {
    if (!fromAppPage(e)) {
      logger.warn(`앱 화면이 아닌 곳에서 온 요청을 막음: ${channel}`)
      throw new Error('앱 화면에서만 쓸 수 있어요.')
    }
    return listener(e, ...args)
  })
}

function registerIpc(): void {
  handle(IPC.getState, () => controller.state)
  handle(IPC.login, (_e, c: unknown) => {
    const creds = parseCredentials(c)
    return creds ? controller.login(creds) : { ok: false, error: '학번(사번)과 비밀번호를 입력해 주세요.' }
  })
  handle(IPC.verifyAuthCode, (_e, code: unknown) => controller.verifyAuthCode(typeof code === 'string' ? code.replace(/\D/g, '').slice(0, 6) : ''))
  handle(IPC.resendAuthCode, () => controller.resendAuthCode())
  handle(IPC.cancelAuthCode, () => controller.cancelAuthCode())
  handle(IPC.logout, () => controller.logout())
  handle(IPC.forgetPassword, () => controller.forgetPassword())
  handle(IPC.enableAutoLogin, (_e, password: unknown) => controller.enableAutoLogin(typeof password === 'string' ? password.slice(0, 256) : ''))
  handle(IPC.extendSession, () => controller.extendSession())
  handle(IPC.endOtherSessions, () => controller.endOtherSessions())
  handle(IPC.refreshMenu, () => controller.loadMenu())
  handle(IPC.openMenu, (_e, code: unknown) => {
    const menuCode = parseMenuCode(code)
    if (!menuCode) throw new Error('메뉴 코드가 올바르지 않아요.')
    return controller.openMenu(menuCode)
  })
  handle(IPC.addMyMenu, (_e, code: unknown) => {
    const pgm = parseMenuCode(code)
    return pgm ? controller.addMyMenu(pgm) : undefined
  })
  handle(IPC.removeMyMenu, (_e, code: unknown) => {
    const pgm = parseMenuCode(code)
    return pgm ? controller.removeMyMenu(pgm) : undefined
  })
  handle(IPC.transaction, (_e, opts: unknown) => {
    const o = parseCallOptions(opts)
    return o ? controller.transaction(o) : { ok: false, error: '요청 모양이 올바르지 않아요.' }
  })
  handle(IPC.commonTransaction, (_e, opts: unknown) => {
    const o = parseCommonCallOptions(opts)
    return o ? controller.commonTransaction(o) : { ok: false, error: '요청 모양이 올바르지 않아요.' }
  })
  handle(IPC.fetchForm, (_e, ref: unknown) => {
    const r = parseFormRef(ref)
    return r ? controller.fetchForm(r) : { ok: false, error: '화면 참조가 올바르지 않아요.' }
  })
  handle(IPC.home, (_e, month: unknown) => controller.home(parseMonth(month) ?? undefined))
  handle(IPC.updateSettings, (_e, patch: unknown) => controller.updateSettings((patch && typeof patch === 'object' ? patch : {}) as Partial<Settings>))
  handle(IPC.openExternal, (_e, url: unknown) => {
    if (typeof url === 'string') openExternalSafe(url)
  })
  handle(IPC.openDataFolder, () => shell.openPath(app.getPath('userData')).then(() => undefined))
  handle(IPC.openNotices, () => openNotices())
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => showMainWindow())
  app.setAppUserModelId('com.minyj.schinfo')

  app.whenReady().then(async () => {
    if (IS_MAC) Menu.setApplicationMenu(macMenu())
    else Menu.setApplicationMenu(null)
    setupSession()
    controller = new Controller({
      applyZoom: (level) => {
        const wc = mainWindow?.webContents
        if (wc && !wc.isDestroyed() && wc.getZoomLevel() !== level) wc.setZoomLevel(level)
      }
    })
    controller.onChange((state) => {
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(IPC.state, state)
    })
    nativeTheme.on('updated', () => {
      if (!IS_MAC && mainWindow && !mainWindow.isDestroyed()) mainWindow.setTitleBarOverlay(titleBarOverlay())
    })
    registerIpc()
    // 진단 실행 (src/main/diag.ts): 창 없이 자동 로그인 → 화면 몇 개를 열어 조회까지 돌려 보고 끝낸다
    if (process.env.SCH_INFO_DIAG) {
      const { runDiagnostics } = await import('./diag')
      await controller.start()
      const menus = (process.env.SCH_INFO_DIAG_MENUS ?? '').split(',').map((s) => s.trim()).filter(Boolean)
      await runDiagnostics(controller, menus)
      diagDone = true
      quitApp()
      return
    }
    createMainWindow()
    await controller.start()
  })

  app.on('activate', () => showMainWindow())

  app.on('window-all-closed', () => {
    if (!IS_MAC) quitApp()
  })

  let releasing = false
  app.on('before-quit', (e) => {
    quitting = true
    // 창을 닫을 때 세션 반납 (저장된 비밀번호는 둔다) — 서버 응답을 잠깐만 기다린다. 진단 실행은 다른 곳의 세션에 손대지 않게 반납하지 않는다
    if (!releasing && !diagDone && controller && controller.settings.logoutOnClose && controller.state.auth.status === 'loggedIn') {
      releasing = true
      e.preventDefault()
      const done = (): void => {
        flushLog()
        app.quit()
      }
      void Promise.race([controller.endSession(), new Promise((r) => setTimeout(r, 2500))]).then(done, done)
      return
    }
    flushLog()
  })
}

export { quitting }
