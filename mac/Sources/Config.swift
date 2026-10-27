import Foundation

/// 학교 시스템 관련 상수. 학교가 주소를 바꾸면 여기와 xpl.sh 상단만 고치면 됩니다.
enum Config {
    static let appTitle = "순천향대 종합정보시스템"

    /// 포털 로그인 진입점 (sso.sch.ac.kr 통합로그인 화면으로 이동합니다)
    static let portalLoginURL = URL(string: "https://portal.sch.ac.kr/_custom/sch/oauth/login_portal.jsp")!
    static let portalHomeURL = URL(string: "https://portal.sch.ac.kr/p/index.jsp")!

    /// 포털의 '종합정보시스템' 메뉴가 여는 실행 페이지.
    /// 로그인 상태로 열면 서버가 SSO 전역값(strGlobalvalue)을 페이지에 넣어 줍니다.
    static let launchPageURL = URL(string: "https://st.sch.ac.kr/web/index.jsp")!

    static let infoSystemHost = "st.sch.ac.kr"
    static let ssoHost = "sso.sch.ac.kr"

    /// st.sch.ac.kr 은 윈도우 브라우저에만 실행 페이지를 내려주므로 윈도우 크롬처럼 접속합니다.
    static let windowsUserAgent =
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"

    static let keychainService = "local.schinfo.launcher.portal"
}

enum Settings {
    private static let defaults = UserDefaults.standard

    /// 앱을 열면 바로 종합정보시스템 실행 (기본값: 켜짐)
    static var launchOnOpen: Bool {
        get { defaults.object(forKey: "launchOnOpen") as? Bool ?? true }
        set { defaults.set(newValue, forKey: "launchOnOpen") }
    }

    /// 포털 자동 로그인. nil 이면 아직 사용자에게 묻지 않은 상태
    static var autoLogin: Bool? {
        get { defaults.object(forKey: "autoLogin") as? Bool }
        set {
            if let value = newValue {
                defaults.set(value, forKey: "autoLogin")
            } else {
                defaults.removeObject(forKey: "autoLogin")
            }
            NotificationCenter.default.post(name: .settingsChanged, object: nil)
        }
    }
}

extension Notification.Name {
    static let settingsChanged = Notification.Name("SettingsChanged")
}

/// "gv_UserDiv=,gv_SsoId=...,gv_formUrl=,gv_UserIp=...,gv_SsoEcd=..." 형식의 XPLATFORM 전역값
enum GlobalValue {
    static func value(of key: String, in globalValue: String) -> String? {
        for part in globalValue.split(separator: ",", omittingEmptySubsequences: false) {
            let pair = part.split(separator: "=", maxSplits: 1, omittingEmptySubsequences: false)
            if pair.count == 2 && pair[0] == key {
                return String(pair[1])
            }
        }
        return nil
    }

    static func hasSSO(_ globalValue: String) -> Bool {
        !(value(of: "gv_SsoId", in: globalValue) ?? "").isEmpty
    }
}
