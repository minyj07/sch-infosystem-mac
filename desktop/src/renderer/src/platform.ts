/** 실행 중인 운영체제에 맞춘 화면 문구 (LMS Dash 와 같은 형태) */
export const IS_MAC = typeof navigator !== 'undefined' && /Macintosh|Mac OS X/.test(navigator.userAgent)

export const OS = IS_MAC
  ? {
      name: 'macOS',
      /** "이 PC" / "이 Mac" */
      device: '이 Mac',
      keystore: 'macOS 키체인',
      modKey: '⌘'
    }
  : {
      name: 'Windows',
      device: '이 PC',
      keystore: 'Windows 계정',
      modKey: 'Ctrl'
    }
