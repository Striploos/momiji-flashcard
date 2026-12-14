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

    static var appGroupId: String {
        if let groups = Bundle.main.object(forInfoDictionaryKey: "ALTAppGroups") as? [String],
           let first = groups.first, !first.isEmpty {
            return first
        }
        return "group.com.nojiflow.app"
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
                // Demande une synchro immédiate dès que le pont est connecté
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
                    webView.evaluateJavaScript("window.nfWidget && window.nfWidget.syncNow();", completionHandler: nil)
                }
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
        if let defaults = UserDefaults(suiteName: Self.appGroupId) {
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
