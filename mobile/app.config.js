// 앱 설정. 버전은 package.json 의 version 하나로 관리한다 (LMS Dash mobile 의 app.config.js 와 같은 틀 — 나중에 합치기 쉽게)
const pkg = require('./package.json')

// versionCode: 1.2.3 → 10203 (업데이트 설치는 이 숫자가 커야 가능)
const [major, minor, patch] = pkg.version.split('.').map((n) => parseInt(n, 10) || 0)

module.exports = {
  expo: {
    name: 'SCH Info',
    slug: 'sch-info',
    version: pkg.version,
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    backgroundColor: '#F4F5F9',
    android: {
      package: 'io.github.minyj07.schinfo',
      versionCode: major * 10000 + minor * 100 + patch,
      adaptiveIcon: {
        backgroundColor: '#1E3A8A',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png'
      },
      // 학번·학적 정보를 AsyncStorage 에 두므로 Google 자동 백업(다른 기기·계정으로 복원)에 들어가지 않게 한다
      allowBackup: false,
      // 학교 서버(st.sch.ac.kr, HTTPS)와 통신하는 것뿐 — 다른 권한은 쓰지 않는다
      permissions: ['android.permission.INTERNET'],
      blockedPermissions: [
        'android.permission.SYSTEM_ALERT_WINDOW',
        'android.permission.RECORD_AUDIO',
        'android.permission.CAMERA',
        'android.permission.ACCESS_FINE_LOCATION',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE'
      ],
      predictiveBackGestureEnabled: false
    },
    ios: {
      bundleIdentifier: 'io.github.minyj07.schinfo',
      buildNumber: String(major * 10000 + minor * 100 + patch),
      supportsTablet: true,
      infoPlist: {
        // 표준 HTTPS 외의 암호화를 쓰지 않음 (수출 규정 질문 생략)
        ITSAppUsesNonExemptEncryption: false
      }
    },
    web: {
      favicon: './assets/favicon.png'
    },
    plugins: [
      [
        'expo-build-properties',
        {
          android: {
            // 휴대폰용 ARM 만 — APK 크기 절반 이하로
            buildArchs: ['arm64-v8a', 'armeabi-v7a'],
            useLegacyPackaging: true,
            enableMinifyInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
            // 학교 서버는 HTTPS — 평문 HTTP 는 명시적으로 막는다
            usesCleartextTraffic: false,
            extraProguardRules: ['-keep class com.reactnativecommunity.asyncstorage.** { *; }'].join('\n')
          }
        }
      ],
      'expo-secure-store',
      [
        'expo-splash-screen',
        {
          image: './assets/splash-icon.png',
          imageWidth: 120,
          backgroundColor: '#F4F5F9',
          dark: { image: './assets/splash-icon.png', backgroundColor: '#0E1016' }
        }
      ]
    ]
  }
}
