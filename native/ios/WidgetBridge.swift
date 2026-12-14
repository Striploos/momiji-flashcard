import Foundation
import UIKit
import WebKit
import Capacitor
#if canImport(WidgetKit)
import WidgetKit
#endif

final class NojiWidgetBridge: NSObject, WKScriptMessageHandler {
    static let shared = NojiWidgetBridge()

    private weak var attachedController: WKUserContentController?
    private weak var lastWebView: WKWebView?
    private var pendingLaunchPayload: String?

    private static func readProvisioningAppGroups(from bundle: Bundle) -> [String] {
        guard let url = bundle.url(forResource: "embedded", withExtension: "mobileprovision"),
              let data = try? Data(contentsOf: url),
              let raw = String(data: data, encoding: .isoLatin1),
              let startRange = raw.range(of: "<plist"),
              let endRange = raw.range(of: "</plist>") else {
            return []
        }
        let plistStr = String(raw[startRange.lowerBound..<endRange.upperBound])
        guard let plistData = plistStr.data(using: .utf8),
              let dict = try? PropertyListSerialization.propertyList(from: plistData, options: [], format: nil) as? [String: Any],
              let entitlements = dict["Entitlements"] as? [String: Any],
              let groups = entitlements["com.apple.security.application-groups"] as? [String] else {
            return []
        }
        return groups
    }

    static var appGroupId: String {
        var candidates: [String] = []
        if let bid = Bundle.main.bundleIdentifier, !bid.isEmpty {
            let mainBid = bid.hasSuffix(".widget") ? String(bid.dropLast(".widget".count)) : bid
            candidates.append("group.\(mainBid)")
        }
        let provGroups = readProvisioningAppGroups(from: Bundle.main)
            .sorted { $0.count < $1.count }
        candidates.append(contentsOf: provGroups)
        if let altGroups = Bundle.main.object(forInfoDictionaryKey: "ALTAppGroups") as? [String] {
            candidates.append(contentsOf: altGroups)
        }
        candidates.append("group.com.nojiflow.app")

        var seen = Set<String>()
        for group in candidates where !group.isEmpty && seen.insert(group).inserted {
            if FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group) != nil {
                return group
            }
        }
        return candidates.first(where: { !$0.isEmpty }) ?? "group.com.nojiflow.app"
    }

    func attach(to rootViewController: UIViewController?) {
        DispatchQueue.main.async {
            guard let bridgeVC = rootViewController as? CAPBridgeViewController,
                  let webView = bridgeVC.webView else {
                return
            }
            self.lastWebView = webView
            let ucc = webView.configuration.userContentController
            if self.attachedController !== ucc {
                ucc.removeScriptMessageHandler(forName: "NojiFlowWidget")
                ucc.add(self, name: "NojiFlowWidget")
                self.attachedController = ucc
            }
            // Demande une synchro dès l'attachement et à chaque retour au premier plan
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                webView.evaluateJavaScript("window.nfWidget && window.nfWidget.syncNow();", completionHandler: nil)
            }
            self.flushPendingLaunch()
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "NojiFlowWidget",
              message.frameInfo.isMainFrame,
              let json = message.body as? String,
              !json.isEmpty,
              json.utf8.count <= 524_288 else {
            return
        }
        let groupId = Self.appGroupId
        if let containerURL = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: groupId) {
            let fileURL = containerURL.appendingPathComponent("nojiflow_widget_snapshot.json")
            try? json.data(using: .utf8)?.write(to: fileURL, options: [.atomic])
        }
        if let defaults = UserDefaults(suiteName: groupId) {
            defaults.set(json, forKey: "nojiflow_widget_snapshot")
            defaults.synchronize()
        }
        #if canImport(WidgetKit)
        if #available(iOS 14.0, *) {
            WidgetCenter.shared.reloadAllTimelines()
        }
        #endif
    }

    func handleDeepLink(_ url: URL, rootViewController: UIViewController?) -> Bool {
        guard url.scheme == "com.nojiflow.app",
              let comps = URLComponents(url: url, resolvingAgainstBaseURL: false),
              (comps.host == "study" || comps.host == "streak") else {
            return false
        }
        let items = comps.queryItems ?? []
        let rawDeckId = items.first(where: { $0.name == "deckId" || $0.name == "deck" })?.value ?? ""
        let isValidDeckId = rawDeckId.count <= 128 && rawDeckId.range(of: "^[A-Za-z0-9_-]*$", options: .regularExpression) != nil
        let deckId = isValidDeckId ? rawDeckId : ""
        let modeParam = items.first(where: { $0.name == "mode" })?.value
        let mode: String
        if comps.host == "streak" {
            mode = "streak"
        } else {
            mode = (!deckId.isEmpty && modeParam != "random") ? "specific" : "random"
        }

        if let data = try? JSONSerialization.data(withJSONObject: ["mode": mode, "deckId": deckId], options: []),
           let rawPayload = String(data: data, encoding: .utf8) {
            pendingLaunchPayload = rawPayload
                .replacingOccurrences(of: "\u{2028}", with: "\\u2028")
                .replacingOccurrences(of: "\u{2029}", with: "\\u2029")
            attach(to: rootViewController)
            flushPendingLaunch()
        }
        return true
    }

    private func flushPendingLaunch() {
        guard let payload = pendingLaunchPayload, let webView = lastWebView else { return }
        let js = "(function(){var d=\(payload);window.__nfPendingWidgetLaunch=d;window.dispatchEvent(new CustomEvent('nf-widget-launch',{detail:d}));})();"
        webView.evaluateJavaScript(js, completionHandler: nil)
        pendingLaunchPayload = nil
    }
}
