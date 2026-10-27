import AppKit

/// 상태 표시 · 최초 설치 · 실행 흐름(포털 SSO → 엔진 실행)을 담당하는 메인 창
final class MainWindowController: NSWindowController, NSWindowDelegate {
    private let engine: Engine
    private let probe = GlobalValueProbe()
    private var portal: PortalWindowController?
    private var status = EngineStatus()
    private var busy = false
    private var holdUntil = Date.distantPast
    private var statusTimer: Timer?

    private let statusLabel = NSTextField(labelWithString: "상태 확인 중...")
    private let detailLabel = NSTextField(wrappingLabelWithString: "")
    private let progressBar = NSProgressIndicator()
    private var setupButton: NSButton!
    private var launchButton: NSButton!
    private var directButton: NSButton!
    private var portalButton: NSButton!
    private var launchOnOpenBox: NSButton!
    private var autoLoginBox: NSButton!
    private var toolsButton: NSPopUpButton!

    init(engine: Engine) {
        self.engine = engine
        let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 500, height: 290),
                              styleMask: [.titled, .closable, .miniaturizable],
                              backing: .buffered, defer: false)
        window.title = Config.appTitle
        // 닫았다가 Dock 아이콘으로 다시 열 수 있도록 창을 해제하지 않습니다.
        window.isReleasedWhenClosed = false
        super.init(window: window)
        window.delegate = self
        buildUI()
        window.center()
        NotificationCenter.default.addObserver(self, selector: #selector(syncOptions), name: .settingsChanged, object: nil)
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
        progressBar.isIndeterminate = false
        progressBar.minValue = 0
        progressBar.maxValue = 100
        progressBar.isHidden = true

        let setup = NSButton(title: "설치 시작", target: self, action: #selector(setupClicked))
        let launch = NSButton(title: "종합정보시스템 실행", target: self, action: #selector(launchClicked))
        let direct = NSButton(title: "직접 로그인", target: self, action: #selector(directClicked))
        direct.toolTip = "포털 SSO 없이 실행합니다. 종합정보시스템 자체 로그인 화면이 뜹니다."
        let openPortal = NSButton(title: "포털 열기", target: self, action: #selector(portalClicked))
        setupButton = setup
        launchButton = launch
        directButton = direct
        portalButton = openPortal
        let buttons = NSStackView(views: [setup, launch, direct, openPortal])
        buttons.orientation = .horizontal
        buttons.spacing = 8

        let launchOnOpen = NSButton(checkboxWithTitle: "앱을 열면 바로 종합정보시스템 실행",
                                    target: self, action: #selector(optionsChanged(_:)))
        let autoLogin = NSButton(checkboxWithTitle: "포털 자동 로그인 (아이디/비밀번호를 키체인에 저장)",
                                 target: self, action: #selector(optionsChanged(_:)))
        launchOnOpenBox = launchOnOpen
        autoLoginBox = autoLogin

        let tools = NSPopUpButton(frame: .zero, pullsDown: true)
        toolsButton = tools
        tools.addItem(withTitle: "문제 해결")
        let toolItems: [(String, Selector)] = [
            ("엔진 강제 종료", #selector(stopClicked)),
            ("로그 파일 보기", #selector(showLogClicked)),
            ("Wine 설정 열기", #selector(wineConfigClicked)),
            ("저장된 포털 계정 삭제", #selector(deleteCredentialClicked)),
            ("Wine 환경 초기화…", #selector(resetClicked)),
        ]
        for (name, action) in toolItems {
            let item = NSMenuItem(title: name, action: action, keyEquivalent: "")
            item.target = self
            tools.menu?.addItem(item)
        }

        let stack = NSStackView(views: [title, statusLabel, detailLabel, progressBar, buttons,
                                        launchOnOpen, autoLogin, tools])
        stack.orientation = .vertical
        stack.alignment = .leading
        stack.spacing = 10
        stack.setCustomSpacing(16, after: buttons)
        stack.edgeInsets = NSEdgeInsets(top: 22, left: 24, bottom: 20, right: 24)
        stack.translatesAutoresizingMaskIntoConstraints = false
        content.addSubview(stack)
        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo: content.topAnchor),
            stack.leadingAnchor.constraint(equalTo: content.leadingAnchor),
            stack.trailingAnchor.constraint(equalTo: content.trailingAnchor),
            stack.bottomAnchor.constraint(lessThanOrEqualTo: content.bottomAnchor),
            detailLabel.widthAnchor.constraint(equalToConstant: 452),
            progressBar.widthAnchor.constraint(equalToConstant: 452),
        ])
        syncOptions()
    }

    // MARK: - 상태

    func start() {
        refresh { [weak self] in
            guard let self = self else { return }
            if self.status.ready && Settings.launchOnOpen {
                self.launchClicked()
            }
        }
        statusTimer = Timer.scheduledTimer(timeInterval: 5, target: self, selector: #selector(statusTimerFired),
                                           userInfo: nil, repeats: true)
    }

    @objc private func statusTimerFired() {
        refresh(nil)
    }

    private func refresh(_ then: (() -> Void)?) {
        engine.status { [weak self] status in
            guard let self = self else { return }
            self.status = status
            self.updateUI()
            then?()
        }
    }

    private func updateUI() {
        let ready = status.ready
        setupButton.isHidden = ready
        launchButton.isHidden = !ready
        directButton.isHidden = !ready
        for button in [setupButton, launchButton, directButton] { button?.isEnabled = !busy }
        setupButton.keyEquivalent = ready ? "" : "\r"
        launchButton.keyEquivalent = ready ? "\r" : ""

        // 진행 중인 작업이나 잠시 띄워 둔 안내가 있으면 문구를 덮어쓰지 않습니다.
        guard !busy, Date() >= holdUntil else { return }
        if !ready {
            if status.rosetta == "missing" {
                setupButton.title = "Rosetta 설치"
                show("Rosetta 2 설치가 필요합니다",
                     "Apple Silicon Mac에서 윈도우용 프로그램을 실행하려면 Rosetta 2가 필요합니다. 버튼을 누르면 관리자 암호를 물은 뒤 설치합니다.")
            } else {
                setupButton.title = "설치 시작"
                show("처음 한 번 설치가 필요합니다",
                     "Wine(윈도우 호환 실행 환경, 약 190MB)과 학교 서버의 XPLATFORM 엔진을 내려받아 설치합니다. 인터넷 속도에 따라 몇 분 걸립니다.")
            }
        } else if status.running {
            show("종합정보시스템 실행 중", "창이 안 보이면 Dock에서 Wine 아이콘을 눌러 보세요. 이 창은 닫아도 됩니다.")
        } else {
            show("준비됨", "‘종합정보시스템 실행’을 누르면 포털 로그인(SSO) 후 바로 열립니다.")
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
        guard !busy else { return }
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
        DispatchQueue.global(qos: .userInitiated).async {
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

    // MARK: - 실행 흐름

    /// 포털 SSO 로 실행: 로그인 상태면 바로, 아니면 포털 로그인 창을 띄운 뒤 실행합니다.
    @objc private func launchClicked() {
        guard status.ready, !busy else { return }
        setBusy(true)
        show("로그인 상태 확인 중...", "포털 SSO 정보를 가져오고 있습니다.")
        probe.fetch { [weak self] globalValue in
            guard let self = self else { return }
            self.busy = false
            if let globalValue = globalValue, GlobalValue.hasSSO(globalValue) {
                self.launchEngine(globalValue)
            } else {
                self.openPortal(waitForLogin: true)
                self.updateUI()
            }
        }
    }

    @objc private func directClicked() {
        guard status.ready, !busy else { return }
        launchEngine(nil)
    }

    @objc private func portalClicked() {
        openPortal(waitForLogin: false)
    }

    private func openPortal(waitForLogin: Bool) {
        let portal = self.portal ?? makePortal()
        portal.showWindow(nil)
        portal.open(waitForLogin ? Config.portalLoginURL : Config.portalHomeURL, waitForLogin: waitForLogin)
        if waitForLogin {
            hold("포털에 로그인해 주세요", "로그인하면 종합정보시스템이 자동으로 열립니다.", seconds: 600)
        }
    }

    private func makePortal() -> PortalWindowController {
        let portal = PortalWindowController(userAgent: Config.windowsUserAgent)
        portal.onLoginFinished = { [weak self] in self?.launchAfterLogin(nil) }
        portal.onOpenInfoSystem = { [weak self] url in self?.launchAfterLogin(url) }
        portal.onClose = { [weak self] in
            self?.portal = nil
            self?.holdUntil = .distantPast
            self?.updateUI()
        }
        self.portal = portal
        return portal
    }

    /// 포털 로그인 직후(또는 포털에서 '종합정보시스템'을 누른 경우) SSO 값을 다시 받아 실행합니다.
    private func launchAfterLogin(_ url: URL?) {
        guard !busy else { return }
        setBusy(true)
        show("로그인 확인 중...", "포털 SSO 정보를 가져오고 있습니다.")
        probe.fetch(url) { [weak self] globalValue in
            guard let self = self else { return }
            self.busy = false
            if let globalValue = globalValue, GlobalValue.hasSSO(globalValue) {
                self.portal?.closeWhenIdle()
                self.launchEngine(globalValue)
            } else {
                self.portal?.setInfo("SSO 정보를 받지 못했습니다. 오른쪽 위 ‘종합정보시스템 실행’을 다시 눌러 보세요.")
                self.hold("SSO 정보를 받지 못했습니다",
                          "포털 창에서 다시 시도하거나, ‘직접 로그인’으로 실행해 보세요.", seconds: 60)
                self.updateUI()
            }
        }
    }

    private func launchEngine(_ globalValue: String?) {
        setBusy(true)
        show("종합정보시스템을 여는 중...",
             globalValue == nil ? "SSO 없이 실행합니다. 종합정보시스템 로그인 화면에서 로그인해 주세요."
                                : "포털 로그인 정보로 바로 실행합니다.")
        engine.launch(globalValue: globalValue) { [weak self] error in
            guard let self = self else { return }
            self.busy = false
            if let error = error {
                self.hold("실행하지 못했습니다", error.message, seconds: 60)
                self.alert("실행하지 못했습니다", error.message)
            } else {
                self.hold("실행했습니다", "종합정보시스템 창이 곧 나타납니다(10~30초). 이 창은 닫아도 됩니다.", seconds: 30)
            }
            self.refresh(nil)
        }
    }

    // MARK: - 옵션

    @objc private func syncOptions() {
        launchOnOpenBox.state = Settings.launchOnOpen ? .on : .off
        autoLoginBox.state = Settings.autoLogin == true ? .on : .off
    }

    @objc private func optionsChanged(_ sender: NSButton) {
        if sender === launchOnOpenBox {
            Settings.launchOnOpen = sender.state == .on
        } else if sender === autoLoginBox {
            let on = sender.state == .on
            if !on { Keychain.delete() }
            Settings.autoLogin = on
            if on && Keychain.load() == nil {
                hold("자동 로그인을 켰습니다", "다음 포털 로그인 때 입력한 계정이 키체인에 저장됩니다.")
            }
        }
    }

    // MARK: - 문제 해결

    @objc private func stopClicked() {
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
        engine.openWineConfig()
    }

    @objc private func deleteCredentialClicked() {
        Keychain.delete()
        Settings.autoLogin = false
        hold("저장된 포털 계정을 삭제했습니다", "", seconds: 5)
    }

    @objc private func resetClicked() {
        let confirm = NSAlert()
        confirm.messageText = "Wine 환경을 초기화할까요?"
        confirm.informativeText = "설치된 엔진과 캐시가 지워지고, 다음에 설치를 다시 진행합니다. 내려받은 Wine 은 그대로 둡니다."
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
