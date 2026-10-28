import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import { IPC, type AppApi, type AppState } from '@common/ipc'

const api: AppApi = {
  getState: () => ipcRenderer.invoke(IPC.getState),
  onState: (listener) => {
    const handler = (_e: IpcRendererEvent, state: AppState): void => listener(state)
    ipcRenderer.on(IPC.state, handler)
    return () => {
      ipcRenderer.removeListener(IPC.state, handler)
    }
  },
  onNavigate: (listener) => {
    const handler = (_e: IpcRendererEvent, page: string): void => listener(page)
    ipcRenderer.on(IPC.navigate, handler)
    return () => {
      ipcRenderer.removeListener(IPC.navigate, handler)
    }
  },
  login: (credentials) => ipcRenderer.invoke(IPC.login, credentials),
  verifyAuthCode: (code) => ipcRenderer.invoke(IPC.verifyAuthCode, code),
  resendAuthCode: () => ipcRenderer.invoke(IPC.resendAuthCode),
  cancelAuthCode: () => ipcRenderer.invoke(IPC.cancelAuthCode),
  logout: () => ipcRenderer.invoke(IPC.logout),
  forgetPassword: () => ipcRenderer.invoke(IPC.forgetPassword),
  enableAutoLogin: (password) => ipcRenderer.invoke(IPC.enableAutoLogin, password),
  extendSession: () => ipcRenderer.invoke(IPC.extendSession),
  endOtherSessions: () => ipcRenderer.invoke(IPC.endOtherSessions),
  refreshMenu: () => ipcRenderer.invoke(IPC.refreshMenu),
  openMenu: (menuCode) => ipcRenderer.invoke(IPC.openMenu, menuCode),
  addMyMenu: (pgmCode) => ipcRenderer.invoke(IPC.addMyMenu, pgmCode),
  removeMyMenu: (pgmCode) => ipcRenderer.invoke(IPC.removeMyMenu, pgmCode),
  transaction: (opts) => ipcRenderer.invoke(IPC.transaction, opts),
  commonTransaction: (opts) => ipcRenderer.invoke(IPC.commonTransaction, opts),
  fetchForm: (ref) => ipcRenderer.invoke(IPC.fetchForm, ref),
  home: (month) => ipcRenderer.invoke(IPC.home, month),
  updateSettings: (patch) => ipcRenderer.invoke(IPC.updateSettings, patch),
  openExternal: (url) => ipcRenderer.invoke(IPC.openExternal, url),
  openDataFolder: () => ipcRenderer.invoke(IPC.openDataFolder),
  openNotices: () => ipcRenderer.invoke(IPC.openNotices)
}

contextBridge.exposeInMainWorld('api', api)
