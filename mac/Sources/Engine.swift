import Foundation

struct EngineStatus {
    var wine = false
    var prefix = false
    var engine = false
    var running = false
    var otherRunning = false
    /// "ok" | "missing" | "na"(인텔 Mac)
    var rosetta = "na"
    var logPath = ""

    var ready: Bool { wine && prefix && engine }
}

struct EngineError: Error {
    let message: String
}

/// 앱 번들 안의 xpl.sh(Wine 설치 · XPLATFORM 엔진 실행 스크립트)를 호출합니다.
final class Engine {
    static let shared = Engine()

    private let scriptPath = Bundle.main.path(forResource: "xpl", ofType: "sh") ?? ""

    private func makeProcess(_ arguments: [String]) -> Process {
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/bin/bash")
        process.arguments = [scriptPath] + arguments
        var environment = ProcessInfo.processInfo.environment
        environment["PATH"] = "/usr/bin:/bin:/usr/sbin:/sbin"
        environment["XPL_FONT_WEIGHT"] = Settings.boldText ? "bold" : "regular"
        environment["XPL_FONT_SMOOTHING"] = Settings.smoothText ? "on" : "off"
        environment["XPL_GRAPHICS"] = Settings.bufferedGraphics ? "buffered" : "classic"
        process.environment = environment
        process.standardInput = FileHandle.nullDevice
        process.standardError = FileHandle.nullDevice
        return process
    }

    /// 백그라운드에서 스크립트를 실행합니다. 출력은 한 줄씩 onLine 으로(메인 스레드),
    /// 끝나면 종료 코드와 전체 출력 줄을 completion 으로 넘깁니다.
    private func run(_ arguments: [String],
                     onLine: ((String) -> Void)? = nil,
                     completion: @escaping (Int32, [String]) -> Void) {
        // 대기 중에 표시 방식을 바꾸더라도 명령은 요청 시점의 환경에서 실행한다.
        let process = makeProcess(arguments)
        DispatchQueue.global(qos: .userInitiated).async {
            let pipe = Pipe()
            process.standardOutput = pipe
            do {
                try process.run()
            } catch {
                DispatchQueue.main.async { completion(-1, ["ERROR \(error.localizedDescription)"]) }
                return
            }
            var lines: [String] = []
            var buffer = Data()
            let handle = pipe.fileHandleForReading
            while true {
                let chunk = handle.availableData
                if chunk.isEmpty { break }
                buffer.append(chunk)
                while let newline = buffer.firstIndex(of: 0x0A) {
                    let line = String(decoding: buffer[buffer.startIndex..<newline], as: UTF8.self)
                    buffer = Data(buffer[buffer.index(after: newline)...])
                    lines.append(line)
                    if let onLine = onLine {
                        DispatchQueue.main.async { onLine(line) }
                    }
                }
            }
            process.waitUntilExit()
            let code = process.terminationStatus
            let output = lines
            DispatchQueue.main.async { completion(code, output) }
        }
    }

    private static func errorMessage(in lines: [String]) -> String? {
        lines.last(where: { $0.hasPrefix("ERROR ") }).map { String($0.dropFirst("ERROR ".count)) }
    }

    func status(_ completion: @escaping (EngineStatus) -> Void) {
        run(["status"], completion: { _, lines in
            var status = EngineStatus()
            for line in lines {
                let pair = line.split(separator: "=", maxSplits: 1).map(String.init)
                guard pair.count == 2 else { continue }
                switch pair[0] {
                case "wine": status.wine = pair[1] == "ok"
                case "prefix": status.prefix = pair[1] == "ok"
                case "engine": status.engine = pair[1] == "ok"
                case "running": status.running = pair[1] == "yes"
                case "other_running": status.otherRunning = pair[1] == "yes"
                case "rosetta": status.rosetta = pair[1]
                case "log": status.logPath = pair[1]
                default: break
                }
            }
            if status.otherRunning { status.running = true }
            completion(status)
        })
    }

    /// Wine · 한글 글꼴 · XPLATFORM 엔진 설치. 진행률(0~100)과 메시지를 progress 로 알려 줍니다.
    func setup(progress: @escaping (Int, String) -> Void, completion: @escaping (EngineError?) -> Void) {
        run(["setup"], onLine: { line in
            guard line.hasPrefix("PROGRESS ") else { return }
            let rest = line.dropFirst("PROGRESS ".count)
            let percent = rest.prefix(while: { $0 != " " })
            let message = rest.dropFirst(percent.count).trimmingCharacters(in: .whitespaces)
            progress(Int(percent) ?? 0, message)
        }, completion: { code, lines in
            completion(code == 0 ? nil : EngineError(message: Engine.errorMessage(in: lines) ?? "설치 중 오류가 발생했습니다."))
        })
    }

    /// 엔진 실행. 종합정보시스템 자체 로그인 화면이 뜹니다.
    /// (xpl.sh 는 포털 SSO 전역값도 받을 수 있게 되어 있어, 나중에 SSO 를 붙일 때 두 번째 인자로 넘기면 됩니다.)
    func launch(completion: @escaping (EngineError?) -> Void) {
        run(["launch"], completion: { code, lines in
            completion(code == 0 ? nil : EngineError(message: Engine.errorMessage(in: lines) ?? "실행하지 못했습니다."))
        })
    }

    func stop(_ completion: @escaping () -> Void) {
        run(["stop"], completion: { _, _ in completion() })
    }

    func reset(_ completion: @escaping () -> Void) {
        run(["reset"], completion: { _, _ in completion() })
    }

    func openWineConfig() {
        run(["winecfg"], completion: { _, _ in })
    }
}
