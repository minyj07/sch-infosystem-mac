import AppKit
import WebKit

/// 포털 / 통합로그인(sso.sch.ac.kr) 화면을 보여주는 창.
/// - 로그인이 끝나 포털로 돌아오면 onLoginFinished 를 부릅니다.
/// - 포털의 '종합정보시스템' 링크(st.sch.ac.kr)는 웹 페이지로 열지 않고 그 주소를 onOpenInfoSystem 으로 넘깁니다.
/// - 자동 로그인이 켜져 있으면 키체인의 계정으로 로그인 폼을 채워 제출합니다.
final class PortalWindowController: NSWindowController, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate {
    var onLoginFinished: (() -> Void)?
    var onOpenInfoSystem: ((URL?) -> Void)?
    var onClose: (() -> Void)?

    private var webView: WKWebView!
    private let infoLabel = NSTextField(labelWithString: "")
    private let messageProxy = ScriptMessageProxy()
    private var waitingForLogin = false
    private var autoFillTried = false
    private var closeAfterSheet = false
    private var loginCheck: DispatchWorkItem?

    /// 통합로그인 폼(#authParam)을 제출할 때 입력한 아이디/비밀번호를 앱으로 넘깁니다(자동 로그인 저장용).
    /// 페이지 스크립트가 비밀번호를 암호화하면서 입력칸을 비우기 전에 받도록 캡처 단계에서 듣습니다.
    private static let captureScript = """
    document.addEventListener('submit', function (e) {
      var f = e.target;
      if (!f || f.id !== 'authParam') return;
      var i = document.getElementById('id'), p = document.getElementById('passw');
      if (i && p && p.value) window.webkit.messageHandlers.schCredential.postMessage({ id: i.value, pw: p.value });
    }, true);
    """

    init(userAgent: String) {
        let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1100, height: 780),
                              styleMask: [.titled, .closable, .miniaturizable, .resizable],
                              backing: .buffered, defer: false)
        window.title = "순천향대 포털"
        window.minSize = NSSize(width: 640, height: 480)
        window.isReleasedWhenClosed = false
        window.center()
        super.init(window: window)
        window.delegate = self
        window.setFrameAutosaveName("PortalWindow")

        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.userContentController.addUserScript(
            WKUserScript(source: Self.captureScript, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        configuration.userContentController.add(messageProxy, name: "schCredential")
        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.customUserAgent = userAgent
        webView.navigationDelegate = self
        webView.uiDelegate = self
        messageProxy.handler = { [weak self] body in self?.credentialSubmitted(body) }
        buildUI()
    }

    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    private func buildUI() {
        guard let content = window?.contentView else { return }
        let back = NSButton(title: "◀ 뒤로", target: self, action: #selector(goBack))
        let reload = NSButton(title: "새로고침", target: self, action: #selector(reloadPage))
        let home = NSButton(title: "포털 홈", target: self, action: #selector(goHome))
        let launch = NSButton(title: "종합정보시스템 실행", target: self, action: #selector(openInfoSystem))
        launch.bezelColor = .controlAccentColor
        infoLabel.textColor = .secondaryLabelColor
        infoLabel.lineBreakMode = .byTruncatingTail
        infoLabel.setContentHuggingPriority(.defaultLow, for: .horizontal)
        infoLabel.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)

        let bar = NSStackView(views: [back, reload, home, infoLabel, launch])
        bar.orientation = .horizontal
        bar.distribution = .fill
        bar.spacing = 8
        bar.edgeInsets = NSEdgeInsets(top: 8, left: 10, bottom: 8, right: 10)
        bar.translatesAutoresizingMaskIntoConstraints = false
        webView.translatesAutoresizingMaskIntoConstraints = false
        content.addSubview(bar)
        content.addSubview(webView)
        NSLayoutConstraint.activate([
            bar.topAnchor.constraint(equalTo: content.topAnchor),
            bar.leadingAnchor.constraint(equalTo: content.leadingAnchor),
            bar.trailingAnchor.constraint(equalTo: content.trailingAnchor),
            webView.topAnchor.constraint(equalTo: bar.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: content.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: content.trailingAnchor),
            webView.bottomAnchor.constraint(equalTo: content.bottomAnchor),
        ])
    }

    func open(_ url: URL, waitForLogin: Bool) {
        waitingForLogin = waitForLogin
        autoFillTried = false
        setInfo(waitForLogin ? "로그인하면 종합정보시스템이 자동으로 열립니다." : "")
        webView.load(URLRequest(url: url))
    }

    func setInfo(_ text: String) {
        infoLabel.stringValue = text
    }

    /// 자동 로그인 저장 여부를 묻는 중이면 답한 뒤에 닫습니다.
    func closeWhenIdle() {
        if window?.attachedSheet != nil {
            closeAfterSheet = true
        } else {
            close()
        }
    }

    // MARK: - 버튼

    @objc private func goBack() { webView.goBack() }
    @objc private func reloadPage() { webView.reload() }
    @objc private func goHome() { webView.load(URLRequest(url: Config.portalHomeURL)) }
    @objc private func openInfoSystem() { onOpenInfoSystem?(nil) }

    // MARK: - 자동 로그인

    private func autoFill() {
        guard !autoFillTried, Settings.autoLogin == true, let credential = Keychain.load() else { return }
        autoFillTried = true
        setInfo("저장된 계정으로 자동 로그인 중...")
        let script = """
        (function (id, pw) {
          var i = document.getElementById('id'), p = document.getElementById('passw'), f = document.getElementById('authParam');
          if (!i || !p || !f) return 'noform';
          i.value = id; p.value = pw;
          if (typeof formSubmit === 'function' && !formSubmit()) return 'invalid';
          f.submit();
          return 'submitted';
        })(\(Self.jsLiteral(credential.id)), \(Self.jsLiteral(credential.password)));
        """
        webView.evaluateJavaScript(script) { [weak self] result, _ in
            if (result as? String) != "submitted" {
                self?.setInfo("자동 로그인하지 못했습니다. 직접 로그인해 주세요.")
            }
        }
    }

    private static func jsLiteral(_ text: String) -> String {
        guard let data = try? JSONSerialization.data(withJSONObject: [text]),
              let json = String(data: data, encoding: .utf8) else { return "''" }
        return String(json.dropFirst().dropLast())
    }

    private func credentialSubmitted(_ body: Any) {
        guard let dict = body as? [String: Any],
              let id = dict["id"] as? String, let password = dict["pw"] as? String,
              !id.isEmpty, !password.isEmpty else { return }
        let credential = Credential(id: id, password: password)
        switch Settings.autoLogin {
        case .some(true):
            Keychain.save(credential)
        case .some(false):
            break
        case .none:
            guard let window = window else { return }
            let alert = NSAlert()
            alert.messageText = "다음부터 자동으로 로그인할까요?"
            alert.informativeText = "포털 아이디와 비밀번호를 이 Mac의 키체인에 저장해 두고 다음 실행부터 자동으로 로그인합니다. 메인 창에서 언제든 끌 수 있습니다."
            alert.addButton(withTitle: "저장")
            alert.addButton(withTitle: "저장 안 함")
            alert.beginSheetModal(for: window) { [weak self] response in
                let save = response == .alertFirstButtonReturn
                if save { Keychain.save(credential) }
                Settings.autoLogin = save
                if self?.closeAfterSheet == true { self?.close() }
            }
        }
    }

    // MARK: - WKNavigationDelegate

    func webView(_ webView: WKWebView,
                 decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = navigationAction.request.url, url.host == Config.infoSystemHost {
            decisionHandler(.cancel)
            onOpenInfoSystem?(url)
            return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        loginCheck?.cancel()
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if let title = webView.title, !title.isEmpty { window?.title = title }
        guard let url = webView.url, let host = url.host else { return }
        if host == Config.ssoHost {
            autoFill()
            return
        }
        guard waitingForLogin, host.hasSuffix("sch.ac.kr"), !url.path.lowercased().contains("login") else { return }
        // 로그인 후 포털로 돌아왔습니다. 연속 리다이렉트가 끝날 때까지 잠깐 기다렸다가 알립니다.
        let work = DispatchWorkItem { [weak self] in
            guard let self = self, self.waitingForLogin, !self.webView.isLoading else { return }
            self.waitingForLogin = false
            self.onLoginFinished?()
        }
        loginCheck = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5, execute: work)
    }

    // MARK: - WKUIDelegate

    func webView(_ webView: WKWebView,
                 createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction,
                 windowFeatures: WKWindowFeatures) -> WKWebView? {
        // 새 창(target=_blank) 링크: 종합정보시스템은 앱이 실행하고, 학교 사이트는 이 창에서, 나머지는 기본 브라우저로 엽니다.
        guard let url = navigationAction.request.url else { return nil }
        if url.host == Config.infoSystemHost {
            onOpenInfoSystem?(url)
        } else if url.host?.hasSuffix("sch.ac.kr") == true {
            webView.load(navigationAction.request)
        } else {
            NSWorkspace.shared.open(url)
        }
        return nil
    }

    func webView(_ webView: WKWebView,
                 runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping () -> Void) {
        let alert = NSAlert()
        alert.messageText = message
        alert.addButton(withTitle: "확인")
        if let window = window {
            alert.beginSheetModal(for: window) { _ in completionHandler() }
        } else {
            alert.runModal()
            completionHandler()
        }
    }

    func webView(_ webView: WKWebView,
                 runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping (Bool) -> Void) {
        let alert = NSAlert()
        alert.messageText = message
        alert.addButton(withTitle: "확인")
        alert.addButton(withTitle: "취소")
        if let window = window {
            alert.beginSheetModal(for: window) { response in completionHandler(response == .alertFirstButtonReturn) }
        } else {
            completionHandler(alert.runModal() == .alertFirstButtonReturn)
        }
    }

    // MARK: - NSWindowDelegate

    func windowWillClose(_ notification: Notification) {
        loginCheck?.cancel()
        webView.stopLoading()
        onClose?()
    }
}

/// WKUserContentController 가 핸들러를 강하게 붙잡아 창이 해제되지 않는 문제를 피하기 위한 중계 객체
final class ScriptMessageProxy: NSObject, WKScriptMessageHandler {
    var handler: ((Any) -> Void)?

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        handler?(message.body)
    }
}
