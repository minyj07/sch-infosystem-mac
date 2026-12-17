import AppKit

/// 상태 표시 · 최초 설치 · 종합정보시스템 실행을 담당하는 메인 창
final class MainWindowController: NSWindowController, NSWindowDelegate {
    private let engine: Engine
    private let openLmsPage: (LmsDashDestination) -> Void
    private var status = EngineStatus()
    private var busy = false
    private var holdUntil = Date.distantPast
    private var statusTimer: Timer?
    private var statusRevision = 0
    private var polling = false

    private let statusLabel = NSTextField(labelWithString: "상태 확인 중...")
    private let detailLabel = NSTextField(wrappingLabelWithString: "")
    private let progressBar = NSProgressIndicator()
    private let tools = NSPopUpButton(frame: .zero, pullsDown: true)
    private var setupButton: NSButton!
    private var launchButton: NSButton!
    private var boldTextBox: NSButton!
    private var smoothTextBox: NSButton!
    private var graphicsBox: NSButton!

    init(engine: Engine, openLmsPage: @escaping (LmsDashDestination) -> Void = LmsDashMenu.open) {
        self.engine = engine
        self.openLmsPage = openLmsPage
        let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 480, height: 408),
                              styleMask: [.titled, .closable, .miniaturizable],
                              backing: .buffered, defer: false)
        window.title = Config.appTitle
        // 닫았다가 Dock 아이콘으로 다시 열 수 있도록 창을 해제하지 않습니다.
        window.isReleasedWhenClosed = false
        super.init(window: window)
        window.delegate = self
        buildUI()
        window.center()
    }

    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    private func buildUI() {
        guard let content = window?.contentView else { return }

        let title = NSTextField(labelWithString: Config.appTitle)
        title.font = .boldSystemFont(ofSize: 20)
        statusLabel.font = .systemFont(ofSize: 14, weight: .semibold)
        detailLabel.font = .systemFont(ofSize: 12)
        detailLabel.textColor = .secondaryLabelColor

        progressBar.style = .bar
        progressBar.controlSize = .small
        progressBar.isIndeterminate = false
        progressBar.minValue = 0
        progressBar.maxValue = 100
        progressBar.isHidden = true

        let setup = NSButton(title: "설치 시작", target: self, action: #selector(setupClicked))
        let launch = NSButton(title: "종합정보시스템 실행", target: self, action: #selector(launchClicked))
        setupButton = setup
        launchButton = launch

        let launchOnOpen = NSButton(checkboxWithTitle: "앱을 열면 바로 종합정보시스템 실행",
                                    target: self, action: #selector(launchOnOpenChanged(_:)))
        launchOnOpen.state = Settings.launchOnOpen ? .on : .off

        let boldText = NSButton(checkboxWithTitle: "종합정보시스템 글씨를 진하게 표시",
                                target: self, action: #selector(boldTextChanged(_:)))
        boldText.state = Settings.boldText ? .on : .off
        let smoothText = NSButton(checkboxWithTitle: "글자 가장자리 부드럽게",
                                  target: self, action: #selector(smoothTextChanged(_:)))
        smoothText.state = Settings.smoothText ? .on : .off
        for option in [boldText, smoothText] {
            let help = "다음에 종합정보시스템을 실행할 때 적용됩니다."
            option.toolTip = help
            option.setAccessibilityHelp(help)
        }
        boldTextBox = boldText
        smoothTextBox = smoothText
        let fontOptions = NSStackView(views: [boldText, smoothText])
        fontOptions.orientation = .horizontal
        fontOptions.spacing = 16

        let graphics = NSButton(checkboxWithTitle: "팝업 깜빡임 줄이기",
                                target: self, action: #selector(graphicsChanged(_:)))
        graphics.state = Settings.bufferedGraphics ? .on : .off
        graphicsBox = graphics
        let graphicsHelp = NSTextField(wrappingLabelWithString:
            "켜면 Wine 11.23을 별도 환경에서 사용합니다. 기존 Wine 11.0 설정으로 돌아가려면 종합정보시스템을 종료한 뒤 이 옵션을 끄세요.")
        graphicsHelp.font = .systemFont(ofSize: 12)
        graphicsHelp.textColor = .secondaryLabelColor
        graphics.setAccessibilityHelp(graphicsHelp.stringValue)

        tools.addItem(withTitle: "문제 해결")
        tools.menu?.autoenablesItems = false
        let toolItems: [(String, Selector)] = [
            ("엔진 강제 종료", #selector(stopClicked)),
            ("로그 파일 보기", #selector(showLogClicked)),
            ("Wine 설정 열기", #selector(wineConfigClicked)),
            ("Wine 환경 초기화…", #selector(resetClicked)),
        ]
        for (name, action) in toolItems {
            let item = NSMenuItem(title: name, action: action, keyEquivalent: "")
            item.target = self
            tools.menu?.addItem(item)
        }

        let buttons = NSStackView(views: [setup, launch, tools])
        buttons.orientation = .horizontal
        buttons.spacing = 8

        let separator = NSBox()
        separator.boxType = .separator
        let reportTitle = NSTextField(labelWithString: "OZ 수강신청 확인서·시간표")
        reportTitle.font = .systemFont(ofSize: 14, weight: .semibold)
        let reportHelp = NSTextField(wrappingLabelWithString:
            "‘조회된 데이터가 없습니다’가 뜨면 원래 화면의 학년도를 확인하세요.\n" +
            "계절학기를 듣지 않았다면 하계는 1학기, 동계는 2학기로 바꿔 다시 여세요.")
        reportHelp.font = .systemFont(ofSize: 12)
        reportHelp.textColor = .secondaryLabelColor
        let reports = NSButton(title: "LMS Dash에서 확인서·시간표 열기", target: self, action: #selector(reportsClicked))
        reports.setAccessibilityHelp("Mac용 LMS Dash에서 수강신청 확인서와 시간표의 학기를 선택합니다.")

        let stack = NSStackView(views: [title, statusLabel, detailLabel, progressBar, buttons, launchOnOpen,
                                       fontOptions, graphics, graphicsHelp, separator, reportTitle, reportHelp, reports])
        stack.orientation = .vertical
        stack.alignment = .leading
        stack.spacing = 10
        stack.setCustomSpacing(4, after: statusLabel)
        stack.setCustomSpacing(4, after: progressBar)
        stack.setCustomSpacing(4, after: graphics)
        stack.setCustomSpacing(14, after: graphicsHelp)
        stack.setCustomSpacing(4, after: reportTitle)
        stack.edgeInsets = NSEdgeInsets(top: 20, left: 24, bottom: 20, right: 24)
        stack.translatesAutoresizingMaskIntoConstraints = false
        content.addSubview(stack)
        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo: content.topAnchor),
            stack.leadingAnchor.constraint(equalTo: content.leadingAnchor),
            stack.trailingAnchor.constraint(equalTo: content.trailingAnchor),
            stack.bottomAnchor.constraint(lessThanOrEqualTo: content.bottomAnchor),
            detailLabel.widthAnchor.constraint(equalTo: content.widthAnchor, constant: -48),
            progressBar.widthAnchor.constraint(equalTo: detailLabel.widthAnchor),
            graphicsHelp.widthAnchor.constraint(equalTo: detailLabel.widthAnchor),
            separator.widthAnchor.constraint(equalTo: detailLabel.widthAnchor),
            reportHelp.widthAnchor.constraint(equalTo: detailLabel.widthAnchor),
        ])
    }

    // MARK: - 상태

    func start() {
        refresh { [weak self] in
            guard let self = self else { return }
            if self.status.ready && !self.status.running && Settings.launchOnOpen {
                self.launchClicked()
            }
        }
        statusTimer = Timer.scheduledTimer(timeInterval: 5, target: self, selector: #selector(statusTimerFired),
                                           userInfo: nil, repeats: true)
    }

    @objc private func statusTimerFired() {
        guard !busy, !polling else { return }
        refresh(nil, periodic: true)
    }

    private func refresh(_ then: (() -> Void)?, periodic: Bool = false) {
        // 환경 전환 전의 주기적 확인 결과가 새 설치·실행 상태를 덮지 않도록 한다.
        statusRevision += 1
        let revision = statusRevision
        if periodic { polling = true } else { setBusy(true) }
        engine.status { [weak self] status in
            guard let self = self else { return }
            if periodic { self.polling = false }
            guard revision == self.statusRevision else { return }
            if periodic && self.busy { return }
            self.busy = false
            self.status = status
            self.updateUI()
            then?()
        }
    }

    private func updateUI() {
        let needsSetup = !status.ready && !status.running
        let idle = !busy && !status.running
        setupButton.isHidden = !needsSetup
        launchButton.isHidden = needsSetup
        setupButton.isEnabled = idle && needsSetup
        launchButton.isEnabled = idle && status.ready
        graphicsBox.isEnabled = idle
        boldTextBox.isEnabled = !busy
        smoothTextBox.isEnabled = !busy
        tools.isEnabled = !busy
        for item in tools.itemArray {
            if item.action == #selector(stopClicked) {
                item.isEnabled = status.running && !status.otherRunning
            } else if item.action == #selector(resetClicked) {
                item.isEnabled = idle && (status.prefix || status.engine)
            } else if item.action == #selector(wineConfigClicked) {
                item.isEnabled = idle && status.wine && status.prefix
            }
        }
        setupButton.keyEquivalent = needsSetup ? "\r" : ""
        launchButton.keyEquivalent = needsSetup ? "" : "\r"
        setupButton.title = status.rosetta == "missing" ? "Rosetta 설치" : "설치 시작"

        // 진행 중인 작업이나 잠시 띄워 둔 안내가 있으면 문구를 덮어쓰지 않습니다.
        guard !busy, Date() >= holdUntil else { return }
        if status.otherRunning {
            show("다른 Wine 환경에서 실행 중",
                 "작업을 저장하고 열려 있는 종합정보시스템 창을 정상 종료해 주세요. 종료하면 선택한 환경으로 전환할 수 있습니다.")
        } else if status.running {
            show("종합정보시스템 실행 중", "창이 안 보이면 Dock에서 Wine 아이콘을 눌러 보세요. 이 창은 닫아도 됩니다.")
        } else if needsSetup {
            if status.rosetta == "missing" {
                show("Rosetta 2 설치가 필요합니다",
                     "Apple Silicon Mac에서 윈도우용 프로그램을 실행하려면 Rosetta 2가 필요합니다. 버튼을 누르면 관리자 암호를 물은 뒤 설치합니다.")
            } else {
                let size = Settings.bufferedGraphics ? 226 : 185
                let packages = status.wine ? "XPLATFORM 엔진" : "\(Settings.wineName)(약 \(size)MB)과 XPLATFORM 엔진"
                show("처음 한 번 설치가 필요합니다",
                     "‘설치 시작’을 누르면 \(packages)을 설치합니다. 다른 환경의 설정은 유지됩니다.")
            }
        } else {
            show("준비됨", "‘종합정보시스템 실행’을 누르면 \(Settings.wineName)에서 로그인 화면이 열립니다.")
        }
    }

    private func show(_ title: String, _ detail: String) {
        statusLabel.stringValue = title
        detailLabel.stringValue = detail
    }

    /// 상태 갱신에 덮어써지지 않도록 잠시 유지하는 안내 문구
    private func hold(_ title: String, _ detail: String, seconds: TimeInterval = 20) {
        show(title, detail)
        holdUntil = Date().addingTimeInterval(seconds)
    }

    private func setBusy(_ value: Bool) {
        busy = value
        updateUI()
    }

    // MARK: - 설치

    @objc private func setupClicked() {
        guard !busy, !status.ready, !status.running else { return }
        if status.rosetta == "missing" {
            installRosetta()
            return
        }
        setBusy(true)
        progressBar.doubleValue = 0
        progressBar.isHidden = false
        show("설치 중...", "준비하고 있습니다.")
        engine.setup(progress: { [weak self] percent, message in
            self?.progressBar.doubleValue = Double(percent)
            self?.detailLabel.stringValue = message
        }) { [weak self] error in
            guard let self = self else { return }
            self.progressBar.isHidden = true
            self.busy = false
            if let error = error {
                self.hold("설치하지 못했습니다", error.message, seconds: 60)
                self.alert("설치 중 문제가 생겼습니다",
                           error.message + "\n\n‘문제 해결 → 로그 파일 보기’에서 자세한 내용을 볼 수 있습니다.")
                self.refresh(nil)
            } else {
                self.hold("설치 완료", "이제 종합정보시스템을 실행할 수 있습니다.")
                self.refresh { [weak self] in
                    if Settings.launchOnOpen { self?.launchClicked() }
                }
            }
        }
    }

    private func installRosetta() {
        setBusy(true)
        show("Rosetta 2 설치 중...", "관리자 암호를 입력하면 설치가 진행됩니다. 몇 분 걸릴 수 있습니다.")
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            let process = Process()
            process.executableURL = URL(fileURLWithPath: "/usr/bin/osascript")
            process.arguments = ["-e", "do shell script \"/usr/sbin/softwareupdate --install-rosetta --agree-to-license\" with administrator privileges"]
            do {
                try process.run()
                process.waitUntilExit()
            } catch {}
            DispatchQueue.main.async { [weak self] in
                self?.busy = false
                self?.refresh(nil)
            }
        }
    }

    // MARK: - 실행

    @objc private func launchClicked() {
        guard status.ready, !status.running, !busy else { return }
        setBusy(true)
        show("종합정보시스템을 여는 중...", "학교 서버에서 접속 주소를 확인하고 글꼴을 적용합니다.")
        engine.launch { [weak self] error in
            guard let self = self else { return }
            self.busy = false
            if let error = error {
                self.hold("실행하지 못했습니다", error.message, seconds: 60)
                self.alert("실행하지 못했습니다", error.message)
            } else {
                self.holdUntil = .distantPast
            }
            self.refresh(nil)
        }
    }

    @objc private func launchOnOpenChanged(_ sender: NSButton) {
        Settings.launchOnOpen = sender.state == .on
    }

    @objc private func boldTextChanged(_ sender: NSButton) {
        Settings.boldText = sender.state == .on
        hold(Settings.boldText ? "진한 글씨를 선택했습니다" : "보통 글씨를 선택했습니다",
             "다음에 종합정보시스템을 실행할 때 적용됩니다.", seconds: 6)
    }

    @objc private func smoothTextChanged(_ sender: NSButton) {
        Settings.smoothText = sender.state == .on
        hold(Settings.smoothText ? "글자 가장자리를 부드럽게 표시합니다" : "학교 원본 화면 설정을 사용합니다",
             "다음에 종합정보시스템을 실행할 때 적용됩니다.", seconds: 6)
    }

    @objc private func graphicsChanged(_ sender: NSButton) {
        guard !busy, !status.running else {
            sender.state = Settings.bufferedGraphics ? .on : .off
            return
        }
        Settings.bufferedGraphics = sender.state == .on
        holdUntil = .distantPast
        status = EngineStatus()
        show("상태 확인 중...", "\(Settings.wineName) 환경의 설치 상태를 확인합니다.")
        refresh(nil)
    }

    @objc private func reportsClicked() {
        openLmsPage(.reports)
    }

    // MARK: - 문제 해결

    @objc private func stopClicked() {
        guard !busy, status.running, !status.otherRunning else { return }
        setBusy(true)
        engine.stop { [weak self] in
            self?.hold("엔진을 종료했습니다", "", seconds: 5)
            self?.refresh(nil)
        }
    }

    @objc private func showLogClicked() {
        let path = status.logPath
        guard !path.isEmpty, FileManager.default.fileExists(atPath: path) else {
            alert("아직 로그가 없습니다", "설치나 실행을 한 번 하면 로그가 생깁니다.")
            return
        }
        NSWorkspace.shared.open(URL(fileURLWithPath: path))
    }

    @objc private func wineConfigClicked() {
        guard !busy, !status.running, status.wine, status.prefix else { return }
        engine.openWineConfig()
    }

    @objc private func resetClicked() {
        guard !busy, !status.running else { return }
        let confirm = NSAlert()
        confirm.messageText = "\(Settings.wineName) 환경을 초기화할까요?"
        confirm.informativeText = "선택한 환경의 설정, 엔진과 캐시가 지워지며 다음 실행 전 재설치가 필요합니다. 내려받은 Wine과 다른 환경의 설정은 유지됩니다."
        confirm.alertStyle = .warning
        confirm.addButton(withTitle: "초기화")
        confirm.addButton(withTitle: "취소")
        guard confirm.runModal() == .alertFirstButtonReturn else { return }
        setBusy(true)
        show("초기화 중...", "")
        engine.reset { [weak self] in
            self?.busy = false
            self?.holdUntil = .distantPast
            self?.refresh(nil)
        }
    }

    private func alert(_ title: String, _ message: String) {
        let alert = NSAlert()
        alert.messageText = title
        alert.informativeText = message
        alert.addButton(withTitle: "확인")
        if let window = window, window.isVisible {
            alert.beginSheetModal(for: window, completionHandler: nil)
        } else {
            alert.runModal()
        }
    }
}
