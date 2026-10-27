import Foundation
import Security

struct Credential {
    let id: String
    let password: String
}

/// 포털 계정을 macOS 키체인(로그인 키체인)에 보관합니다. 앱 밖으로는 내보내지 않습니다.
enum Keychain {
    private static var baseQuery: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: Config.keychainService]
    }

    static func load() -> Credential? {
        var query = baseQuery
        query[kSecReturnAttributes as String] = true
        query[kSecReturnData as String] = true
        query[kSecMatchLimit as String] = kSecMatchLimitOne
        var item: CFTypeRef?
        guard SecItemCopyMatching(query as CFDictionary, &item) == errSecSuccess,
              let attributes = item as? [String: Any],
              let account = attributes[kSecAttrAccount as String] as? String,
              let data = attributes[kSecValueData as String] as? Data,
              let password = String(data: data, encoding: .utf8) else {
            return nil
        }
        return Credential(id: account, password: password)
    }

    @discardableResult
    static func save(_ credential: Credential) -> Bool {
        delete()
        var query = baseQuery
        query[kSecAttrAccount as String] = credential.id
        query[kSecAttrLabel as String] = "\(Config.appTitle) 포털 계정"
        query[kSecValueData as String] = Data(credential.password.utf8)
        return SecItemAdd(query as CFDictionary, nil) == errSecSuccess
    }

    static func delete() {
        SecItemDelete(baseQuery as CFDictionary)
    }
}
