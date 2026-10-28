/**
 * 기기 저장소 (LMS Dash mobile 의 storage.ts 와 같은 방식).
 * - 설정·학번(비밀 아님): AsyncStorage (앱 전용 공간)
 * - 비밀번호(자동 로그인): SecureStore (Android Keystore · iOS 키체인으로 암호화)
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'
import { sanitizeSettings, type Settings } from './settings'

const K = { settings: 'settings', account: 'account' }
const SECURE = { password: 'sch-password' }

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* 저장 공간 부족 등 — 다음에 다시 */
  }
}

/* 웹 미리보기에는 SecureStore 가 없다 → 메모리에만 둔다 */
const memory = new Map<string, string>()
const secure = {
  get: async (key: string): Promise<string | null> => (Platform.OS === 'web' ? (memory.get(key) ?? null) : SecureStore.getItemAsync(key).catch(() => null)),
  set: async (key: string, value: string): Promise<boolean> => {
    if (Platform.OS === 'web') {
      memory.set(key, value)
      return true
    }
    // iPhone: 이 기기에서만 읽게 한다 (백업으로 새 기기에 옮겨 가지 않게). 이미 있는 항목에 쓰면 이 설정이 그대로라 지우고 새로 넣는다
    if (Platform.OS === 'ios') await SecureStore.deleteItemAsync(key).catch(() => undefined)
    try {
      await SecureStore.setItemAsync(key, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY })
      return true
    } catch {
      // Keystore 오류 등 — 저장 못 해도 로그인은 이어 간다
      return false
    }
  },
  del: async (key: string): Promise<void> => {
    if (Platform.OS === 'web') memory.delete(key)
    else await SecureStore.deleteItemAsync(key).catch(() => undefined)
  }
}

/** 학번(사번)과 사용자구분 — 비밀번호는 SecureStore */
export interface Account {
  loginId?: string
  divCode?: string
}

export const storage = {
  loadSettings: async (): Promise<Settings> => sanitizeSettings(await readJson(K.settings)),
  saveSettings: (s: Settings): Promise<void> => writeJson(K.settings, s),

  loadAccount: async (): Promise<Account> => (await readJson<Account>(K.account)) ?? {},
  saveAccount: (a: Account): Promise<void> => writeJson(K.account, a),

  loadPassword: (): Promise<string | null> => secure.get(SECURE.password),
  /** 저장했으면 true (암호화 저장소를 못 쓰면 false) */
  savePassword: (pw: string): Promise<boolean> => secure.set(SECURE.password, pw),
  clearPassword: (): Promise<void> => secure.del(SECURE.password),

  /** 로그아웃: 계정 관련 기록을 지운다 (설정 중 표시 방식은 남김) */
  async clearAccount(): Promise<void> {
    await Promise.all([AsyncStorage.removeItem(K.account).catch(() => undefined), secure.del(SECURE.password)])
  }
}
