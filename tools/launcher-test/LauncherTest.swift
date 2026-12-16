import AppKit

// 각 테스트 프로세스의 Config.swift는 macOS 환경설정 대신 이 메모리 저장소를 쓴다.
final class UserDefaults {
    static let standard = UserDefaults()
    private var values: [String: Bool] = [:]
    func object(forKey key: String) -> Any? { values[key] }
    func set(_ value: Bool, forKey key: String) { values[key] = value }
}

@main
@MainActor
struct LauncherTest {
    static func wait(for ready: () -> Bool) {
        let end = Date().addingTimeInterval(5)
        while !ready() {
            precondition(Date() < end, "모의 실행기 응답 지연")
            RunLoop.current.run(until: Date().addingTimeInterval(0.01))
        }
    }

    static func main() throws {
        let env = ProcessInfo.processInfo.environment
        let mode = env["CASE"]!
        let home = env["HOME"]!
        precondition(Bundle.main.path(forResource: "xpl", ofType: "sh") == env["work"]! + "/xpl.sh")
        precondition(home == env["work"]! + "/" + mode && env["CFFIXED_USER_HOME"] == home)
        precondition(Settings.smoothText && Settings.boldText)
        Settings.launchOnOpen = false

        let weight = mode == "running" || mode == "setup" ? "regular" : "bold"
        let smoothing = mode == "running" || mode == "rosetta" ? "off" : "on"
        precondition(LmsDashDestination.reports.url.absoluteString == "lmsdash://infosys/reports")
        if env["LAUNCHER_TEST_HEADLESS"] != "1" && CGSessionCopyCurrentDictionary() != nil
            && CGMainDisplayID() != kCGNullDirectDisplay {
            checkWindow(mode: mode, boldText: weight == "bold", smoothText: smoothing == "on")
        } else {
            print("그래픽 세션이 없어 창 배치 검사를 건너뜁니다 (\(mode)).")
            Settings.boldText = weight == "bold"
            Settings.smoothText = smoothing == "on"
        }
        precondition(Settings.boldText == (weight == "bold") && Settings.smoothText == (smoothing == "on"))
        precondition(!FileManager.default.fileExists(atPath: home + "/font"))
        var finished = false
        Engine.shared.launch { error in
            precondition(error == nil)
            finished = true
        }
        wait { finished }
        let font = try String(contentsOfFile: home + "/font", encoding: .utf8)
        precondition(font == "\(weight) \(smoothing)")
        print("통과 \(mode) · \(font)")
    }

    static func checkWindow(mode: String, boldText: Bool, smoothText: Bool) {
        NSApplication.shared.setActivationPolicy(.prohibited)
        var pages: [LmsDashDestination] = []
        let controller = MainWindowController(engine: .shared) { pages.append($0) }
        let content = controller.window!.contentView!
        let stack = content.subviews.first as! NSStackView
        let labels = stack.arrangedSubviews.compactMap { $0 as? NSTextField }
        let titles = ["ready": "준비됨", "running": "종합정보시스템 실행 중",
                      "setup": "처음 한 번 설치가 필요합니다", "rosetta": "Rosetta 2 설치가 필요합니다"]
        controller.start()
        wait { labels.contains { $0.stringValue == titles[mode] } }
        content.layoutSubtreeIfNeeded()
        if mode == "setup" {
            let progress = stack.arrangedSubviews.first { $0 is NSProgressIndicator }!
            progress.isHidden = false
            content.layoutSubtreeIfNeeded()
        }
        let controls = stack.arrangedSubviews.flatMap { ($0 as? NSStackView)?.arrangedSubviews ?? [$0] }
        let visible = controls.filter { !$0.isHidden }
        func button(_ title: String) -> NSButton {
            visible.compactMap { $0 as? NSButton }.first { $0.title == title }!
        }
        for view in visible {
            let rect = view.convert(view.bounds, to: content)
            precondition(content.bounds.contains(rect), "잘린 컨트롤 \(view) \(rect)")
            if let control = view as? NSButton {
                precondition(rect.width + 1 >= control.intrinsicContentSize.width, "잘린 버튼 \(control.title)")
            } else if let text = view as? NSTextField {
                precondition(rect.height + 1 >= text.intrinsicContentSize.height, "잘린 문구 \(text.stringValue)")
            }
        }
        let help = labels.first { $0.stringValue.contains("조회된 데이터가 없습니다") }!
        precondition(help.stringValue.contains("하계는 1학기") && help.stringValue.contains("동계는 2학기"))
        let bold = button("종합정보시스템 글씨를 진하게 표시")
        let smooth = button("글자 가장자리 부드럽게")
        let reports = button("LMS Dash에서 확인서·시간표 열기")
        for control in [bold, smooth, reports] {
            precondition(control.isEnabled && !(control.accessibilityHelp() ?? "").isEmpty)
        }
        precondition(!bold.frame.intersects(smooth.frame))
        if mode == "running" { precondition(!button("종합정보시스템 실행").isEnabled) }
        reports.performClick(nil)
        precondition(pages == [.reports])
        precondition(bold.state == .on && smooth.state == .on)
        if !smoothText { smooth.performClick(nil) }
        if !boldText { bold.performClick(nil) }
        precondition(!help.isHidden && help.stringValue.contains("계절학기"))
    }
}
