import AppKit

/// 앱 사이에는 화면 이름만 보낸다. 로그인과 제출 확인은 LMS Dash에서 한다.
enum LmsDashDestination: String, CaseIterable {
    case lecture, asp, reports

    var title: String {
        switch self {
        case .lecture: return "강의평가"
        case .asp: return "ASP 활동"
        case .reports: return "수강신청 확인서·시간표"
        }
    }

    var url: URL { URL(string: "lmsdash://infosys/\(rawValue)")! }
}

final class LmsDashMenu: NSMenu {
    static let bundleID = "com.minyj.lmsdash"

    static func makeItem() -> NSMenuItem {
        let menu = LmsDashMenu(title: "LMS Dash")
        for page in LmsDashDestination.allCases {
            let item = menu.addItem(withTitle: page.title, action: #selector(openPage(_:)), keyEquivalent: "")
            item.representedObject = page.rawValue
            item.target = menu
        }
        let root = NSMenuItem()
        root.submenu = menu
        return root
    }

    static func supportsLinks(_ bundle: Bundle) -> Bool {
        guard bundle.bundleIdentifier == bundleID,
              let types = bundle.object(forInfoDictionaryKey: "CFBundleURLTypes") as? [[String: Any]]
        else { return false }
        return types.contains { ($0["CFBundleURLSchemes"] as? [String])?.contains("lmsdash") == true }
    }

    @objc private func openPage(_ sender: NSMenuItem) {
        guard let name = sender.representedObject as? String,
              let page = LmsDashDestination(rawValue: name) else { return }
        Self.open(page)
    }

    static func open(_ page: LmsDashDestination) {
        let workspace = NSWorkspace.shared
        guard let app = workspace.urlForApplication(withBundleIdentifier: Self.bundleID),
              let bundle = Bundle(url: app), bundle.bundleIdentifier == Self.bundleID else {
            Self.alert("LMS Dash를 찾을 수 없습니다", "Mac용 LMS Dash를 설치한 뒤 다시 선택해 주세요.")
            return
        }
        guard Self.supportsLinks(bundle) else {
            Self.alert("LMS Dash 업데이트가 필요합니다", "종합정보 바로가기를 지원하는 버전으로 업데이트해 주세요.")
            return
        }

        // 스킴의 기본 처리 앱과 관계없이 확인한 LMS Dash 번들에만 전달한다.
        let configuration = NSWorkspace.OpenConfiguration()
        configuration.addsToRecentItems = false
        workspace.open([page.url], withApplicationAt: app, configuration: configuration) { running, error in
            if error != nil || running == nil {
                DispatchQueue.main.async {
                    Self.alert("LMS Dash를 열지 못했습니다", "LMS Dash를 직접 실행한 뒤 다시 선택해 주세요.")
                }
            }
        }
    }

    private static func alert(_ title: String, _ message: String) {
        let alert = NSAlert()
        alert.messageText = title
        alert.informativeText = message
        alert.addButton(withTitle: "확인")
        alert.runModal()
    }
}
