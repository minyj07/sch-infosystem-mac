import Foundation

enum Config {
    static let appTitle = "순천향대 종합정보시스템"
}

enum Settings {
    private static let defaults = UserDefaults.standard

    /// 앱을 열면 바로 종합정보시스템 실행 (기본값: 켜짐)
    static var launchOnOpen: Bool {
        get { defaults.object(forKey: "launchOnOpen") as? Bool ?? true }
        set { defaults.set(newValue, forKey: "launchOnOpen") }
    }

    static var boldText: Bool {
        get { defaults.object(forKey: "boldText") as? Bool ?? true }
        set { defaults.set(newValue, forKey: "boldText") }
    }

    static var smoothText: Bool {
        get { defaults.object(forKey: "smoothText") as? Bool ?? true }
        set { defaults.set(newValue, forKey: "smoothText") }
    }

    static var bufferedGraphics: Bool {
        get { defaults.object(forKey: "bufferedGraphics") as? Bool ?? true }
        set { defaults.set(newValue, forKey: "bufferedGraphics") }
    }

    static var wineName: String { bufferedGraphics ? "Wine 11.23" : "Wine 11.0" }
}
