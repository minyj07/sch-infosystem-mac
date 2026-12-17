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
    static let home = ProcessInfo.processInfo.environment["HOME"]!

    static func recorded(_ name: String) -> String? {
        try? String(contentsOfFile: home + "/" + name, encoding: .utf8).trimmingCharacters(in: .newlines)
    }

    static func mark(_ name: String) {
        precondition(FileManager.default.createFile(atPath: home + "/" + name, contents: nil))
    }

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
        precondition(Bundle.main.path(forResource: "xpl", ofType: "sh") == env["work"]! + "/xpl.sh")
        precondition(home == env["work"]! + "/" + mode && env["CFFIXED_USER_HOME"] == home)
        precondition(Settings.smoothText && Settings.boldText && Settings.bufferedGraphics)
        Settings.launchOnOpen = false

        let weight = mode == "running" || mode == "setup" ? "regular" : "bold"
        let smoothing = mode == "running" || mode == "rosetta" ? "off" : "on"
        let graphics = mode == "ready" || mode == "setup" ? "classic" : "buffered"
        precondition(LmsDashDestination.reports.url.absoluteString == "lmsdash://infosys/reports")
        if env["LAUNCHER_TEST_HEADLESS"] != "1" && CGSessionCopyCurrentDictionary() != nil
            && CGMainDisplayID() != kCGNullDirectDisplay {
            checkWindow(mode: mode, boldText: weight == "bold", smoothText: smoothing == "on")
        } else {
            print("그래픽 세션이 없어 창 배치 검사를 건너뜁니다 (\(mode)).")
            Settings.boldText = weight == "bold"
            Settings.smoothText = smoothing == "on"
            Settings.bufferedGraphics = graphics == "buffered"
        }
        precondition(Settings.boldText == (weight == "bold") && Settings.smoothText == (smoothing == "on"))
        precondition(Settings.bufferedGraphics == (graphics == "buffered"))
        precondition(recorded("stop") == nil && recorded("reset") == nil)
        var finished = false
        Engine.shared.launch { error in
            precondition(error == nil)
            finished = true
        }
        // 실제 실행 시 설정은 변경할 수 없다. 시험에서는 작업 대기 중의 설정 변동까지 검사한다.
        Settings.bufferedGraphics.toggle()
        wait { finished }
        precondition(recorded("font") == "\(weight) \(smoothing)" && recorded("launch") == graphics)
        Settings.bufferedGraphics.toggle()
        var done = 0
        Engine.shared.status { _ in done += 1 }
        Engine.shared.setup(progress: { _, _ in }, completion: { error in
            precondition(error == nil)
            done += 1
        })
        Engine.shared.reset { done += 1 }
        Engine.shared.stop { done += 1 }
        Engine.shared.openWineConfig()
        wait { done == 4 && recorded("winecfg") == graphics }
        for name in ["status", "setup", "reset", "stop"] { precondition(recorded(name) == graphics) }
        print("통과 \(mode) · \(graphics) · \(weight) \(smoothing)")
    }

    static func checkWindow(mode: String, boldText: Bool, smoothText: Bool) {
        NSApplication.shared.setActivationPolicy(.prohibited)
        var pages: [LmsDashDestination] = []
        let controller = MainWindowController(engine: .shared) { pages.append($0) }
        let content = controller.window!.contentView!
        let stack = content.subviews.first as! NSStackView
        let labels = stack.arrangedSubviews.compactMap { $0 as? NSTextField }
        let titles = ["ready": "준비됨", "running": "종합정보시스템 실행 중", "elsewhere": "다른 Wine 환경에서 실행 중",
                      "setup": "처음 한 번 설치가 필요합니다", "rosetta": "Rosetta 2 설치가 필요합니다"]
        controller.start()
        wait { labels.contains { $0.stringValue == titles[mode] } }
        content.layoutSubtreeIfNeeded()
        if mode == "setup" {
            precondition(labels.contains { $0.stringValue.contains("226MB") })
            let progress = stack.arrangedSubviews.first { $0 is NSProgressIndicator }!
            progress.isHidden = false
            content.layoutSubtreeIfNeeded()
        }
        let controls = stack.arrangedSubviews.flatMap { ($0 as? NSStackView)?.arrangedSubviews ?? [$0] }
        func control(_ title: String) -> NSButton {
            controls.compactMap { $0 as? NSButton }.first { $0.title == title }!
        }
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
        let graphics = button("팝업 깜빡임 줄이기")
        let menu = controls.compactMap { $0 as? NSPopUpButton }.first!.menu!
        let stop = menu.item(withTitle: "엔진 강제 종료")!
        let reset = menu.item(withTitle: "Wine 환경 초기화…")!
        let running = mode == "running" || mode == "elsewhere"
        precondition(graphics.state == .on && graphics.isEnabled == !running)
        precondition(graphics.accessibilityHelp()?.contains("Wine 11.0") == true)
        precondition(labels.contains { $0.stringValue.contains("Wine 11.23") })
        precondition(stop.isEnabled == (mode == "running"))
        precondition(reset.isEnabled == (mode == "ready"))
        if running {
            precondition(!button("종합정보시스템 실행").isEnabled && control("설치 시작").isHidden)
            graphics.performClick(nil)
            precondition(Settings.bufferedGraphics && graphics.state == .on)
        }
        let bold = button("종합정보시스템 글씨를 진하게 표시")
        let smooth = button("글자 가장자리 부드럽게")
        let reports = button("LMS Dash에서 확인서·시간표 열기")
        for control in [bold, smooth, reports] {
            precondition(control.isEnabled && !(control.accessibilityHelp() ?? "").isEmpty)
        }
        precondition(!bold.frame.intersects(smooth.frame))
        reports.performClick(nil)
        precondition(pages == [.reports])
        precondition(bold.state == .on && smooth.state == .on)
        if !smoothText { smooth.performClick(nil) }
        if !boldText { bold.performClick(nil) }
        precondition(!help.isHidden && help.stringValue.contains("계절학기"))
        if mode == "ready" || mode == "setup" {
            let setup = control("설치 시작")
            let launch = control("종합정보시스템 실행")
            precondition(launch.isHidden == (mode == "setup"))
            // 타이머의 이전 요청을 보류한 채 다른 환경을 선택한다.
            mark("hold")
            _ = controller.perform(NSSelectorFromString("statusTimerFired"))
            wait { recorded("deferred") != nil }
            graphics.performClick(nil)
            precondition(!graphics.isEnabled && !launch.isEnabled && !setup.isEnabled)
            precondition(!Settings.bufferedGraphics)
            wait { graphics.isEnabled && recorded("status") == "classic" }
            mark("release")
            wait { recorded("complete") != nil }
            RunLoop.current.run(until: Date().addingTimeInterval(0.1))
            precondition(setup.isHidden == (mode == "setup") && launch.isHidden == (mode == "ready"))
            precondition(setup.isEnabled == (mode == "ready") && launch.isEnabled == (mode == "setup"))
            if mode == "ready" { precondition(labels.contains { $0.stringValue.contains("185MB") }) }
            precondition(recorded("launch") == nil && recorded("setup") == nil)
            mark("block-action")
            let command = mode == "ready" ? "setup" : "launch"
            (mode == "ready" ? setup : launch).performClick(nil)
            wait { recorded(command) == "classic" }
            precondition(!graphics.isEnabled && !launch.isEnabled && !setup.isEnabled)
            graphics.performClick(nil)
            precondition(!Settings.bufferedGraphics && graphics.state == .off)
            mark("finish-action")
            wait { graphics.isEnabled }
            precondition(recorded(mode == "ready" ? "launch" : "setup") == nil)
        } else {
            precondition(recorded("launch") == nil && recorded("setup") == nil)
        }
    }
}
