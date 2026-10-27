import WebKit

/// 포털에 로그인된 상태(쿠키)로 st.sch.ac.kr 실행 페이지를 화면 밖에서 열어,
/// 서버가 넣어 준 SSO 전역값(strGlobalvalue)을 읽어 옵니다.
/// 윈도우에서는 이 페이지의 스크립트가 같은 값을 TPLSvc(127.0.0.1:7895)로 넘깁니다.
final class GlobalValueProbe: NSObject, WKNavigationDelegate {
    private var webView: WKWebView?
    private var completion: ((String?) -> Void)?
    private var timeout: DispatchWorkItem?

    /// url: 포털에서 누른 종합정보시스템 링크(없으면 기본 실행 페이지). st.sch.ac.kr/ → /web/ → /web/index.jsp 로 넘어갑니다.
    func fetch(_ url: URL? = nil, completion: @escaping (String?) -> Void) {
        finish(nil)
        self.completion = completion

        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        // 페이지 스크립트가 윈도우용 로컬 런처를 찾느라 127.0.0.1 로 요청을 반복하지 않게 막습니다.
        configuration.userContentController.addUserScript(
            WKUserScript(source: "window.start = function () {};", injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        let view = WKWebView(frame: NSRect(x: 0, y: 0, width: 800, height: 600), configuration: configuration)
        view.customUserAgent = Config.windowsUserAgent
        view.navigationDelegate = self
        webView = view

        let work = DispatchWorkItem { [weak self] in self?.finish(nil) }
        timeout = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 30, execute: work)

        view.load(URLRequest(url: url ?? Config.launchPageURL, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 25))
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        webView.evaluateJavaScript("typeof strGlobalvalue === 'string' ? strGlobalvalue : null") { [weak self] result, _ in
            guard let self = self, webView === self.webView else { return }
            if let globalValue = result as? String {
                self.finish(globalValue)
            } else if webView.url?.host == Config.infoSystemHost && webView.url?.path.hasSuffix("index.jsp") == true {
                self.finish(nil)
            }
            // 그 밖의 페이지(meta refresh 나 SSO 확인용 중간 페이지)라면 다음 이동을 기다립니다.
        }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        failed(error)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        failed(error)
    }

    private func failed(_ error: Error) {
        let nsError = error as NSError
        // 다른 페이지로 넘어가면서 이전 요청이 취소된 경우는 무시합니다.
        if nsError.domain == NSURLErrorDomain && nsError.code == NSURLErrorCancelled { return }
        if nsError.domain == "WebKitErrorDomain" && nsError.code == 102 { return }
        finish(nil)
    }

    private func finish(_ value: String?) {
        timeout?.cancel()
        timeout = nil
        webView?.stopLoading()
        webView?.navigationDelegate = nil
        webView = nil
        let callback = completion
        completion = nil
        callback?(value)
    }
}
