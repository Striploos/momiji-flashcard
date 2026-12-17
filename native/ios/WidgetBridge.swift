import Foundation
import UIKit
import WebKit
import Capacitor
#if canImport(WidgetKit)
import WidgetKit
#endif

@objc(NojiWidgetPlugin)
public class NojiWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NojiWidgetPlugin"
    public let jsName = "NojiWidget"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "syncSnapshot", returnType: CAPPluginReturnPromise)
    ]

    @objc func syncSnapshot(_ call: CAPPluginCall) {
        guard let json = call.getString("json"), !json.isEmpty, json.utf8.count <= 524_288 else {
            call.reject("Invalid snapshot")
            return
        }
        let info = NojiWidgetBridge.shared.saveSnapshot(json)
        call.resolve(info)
    }
}

@objc(NojiBridgeViewController)
public class NojiBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        super.capacitorDidLoad()
        bridge?.registerPluginInstance(NojiWidgetPlugin())
        NojiWidgetBridge.shared.attach(to: self)
    }
}

final class NojiWidgetBridge: NSObject, WKScriptMessageHandler {
    static let shared = NojiWidgetBridge()

    private weak var attachedController: WKUserContentController?
    private weak var lastWebView: WKWebView?
    private var pendingLaunchPayload: String?
    private var observersInstalled = false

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

    static var accessibleAppGroups: [String] {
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
        var accessible: [String] = []
        for group in candidates where !group.isEmpty && seen.insert(group).inserted {
            if FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group) != nil {
                accessible.append(group)
            }
        }
        if accessible.isEmpty {
            accessible.append(candidates.first(where: { !$0.isEmpty }) ?? "group.com.nojiflow.app")
        }
        return accessible
    }

    static var appGroupId: String {
        accessibleAppGroups.first ?? "group.com.nojiflow.app"
    }

    private func installLifecycleObserversIfNeeded() {
        guard !observersInstalled else { return }
        observersInstalled = true
        NotificationCenter.default.addObserver(
            forName: UIApplication.willResignActiveNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            self?.triggerWebSync()
        }
        NotificationCenter.default.addObserver(
            forName: UIApplication.didBecomeActiveNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            self?.attach(to: nil)
        }
    }

    private func findBridgeViewController(startingFrom root: UIViewController?) -> CAPBridgeViewController? {
        if let direct = root as? CAPBridgeViewController {
            return direct
        }
        for scene in UIApplication.shared.connectedScenes {
            guard let windowScene = scene as? UIWindowScene else { continue }
            for window in windowScene.windows {
                if let vc = window.rootViewController as? CAPBridgeViewController {
                    return vc
                }
            }
        }
        if let delegateWindow = UIApplication.shared.delegate?.window ?? nil,
           let vc = delegateWindow.rootViewController as? CAPBridgeViewController {
            return vc
        }
        return nil
    }

    func attach(to rootViewController: UIViewController?) {
        installLifecycleObserversIfNeeded()
        DispatchQueue.main.async {
            guard let bridgeVC = self.findBridgeViewController(startingFrom: rootViewController),
                  let webView = bridgeVC.webView else {
                // Réessaie brièvement si la WebView n'est pas encore initialisée
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) {
                    if self.lastWebView == nil,
                       let retryVC = self.findBridgeViewController(startingFrom: nil),
                       let retryWV = retryVC.webView {
                        self.bindWebView(retryWV)
                    }
                }
                return
            }
            self.bindWebView(webView)
        }
    }

    private func bindWebView(_ webView: WKWebView) {
        self.lastWebView = webView
        let ucc = webView.configuration.userContentController
        if self.attachedController !== ucc {
            ucc.removeScriptMessageHandler(forName: "NojiFlowWidget")
            ucc.add(self, name: "NojiFlowWidget")
            self.attachedController = ucc
        }
        // Double-touche / pression de l'Apple Pencil : transmis à l'éditeur de dessin web
        if !webView.interactions.contains(where: { $0 is UIPencilInteraction }) {
            let pencil = UIPencilInteraction()
            pencil.delegate = self
            webView.addInteraction(pencil)
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
            self.triggerWebSync()
        }
        self.flushPendingLaunch()
    }

    func triggerWebSync() {
        lastWebView?.evaluateJavaScript("window.nfWidget && window.nfWidget.syncNow();", completionHandler: nil)
    }

    @discardableResult
    func saveSnapshot(_ json: String) -> [String: Any] {
        let groups = Self.accessibleAppGroups
        var wroteFileCount = 0
        for groupId in groups {
            if let containerURL = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: groupId) {
                let fileURL = containerURL.appendingPathComponent("nojiflow_widget_snapshot.json")
                if (try? json.data(using: .utf8)?.write(to: fileURL, options: [.atomic])) != nil {
                    wroteFileCount += 1
                }
            }
            if let defaults = UserDefaults(suiteName: groupId) {
                defaults.set(json, forKey: "nojiflow_widget_snapshot")
                defaults.synchronize()
            }
        }
        #if canImport(WidgetKit)
        if #available(iOS 14.0, *) {
            WidgetCenter.shared.reloadTimelines(ofKind: "NojiFlowStreakWidget")
            WidgetCenter.shared.reloadTimelines(ofKind: "NojiFlowStudyWidget")
            WidgetCenter.shared.reloadAllTimelines()
        }
        #endif
        return [
            "ok": wroteFileCount > 0,
            "groups": groups,
            "wroteFileCount": wroteFileCount,
            "bytes": json.utf8.count
        ]
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "NojiFlowWidget",
              message.frameInfo.isMainFrame,
              let json = message.body as? String,
              !json.isEmpty,
              json.utf8.count <= 524_288 else {
            return
        }
        saveSnapshot(json)
    }

    func handleDeepLink(_ url: URL, rootViewController: UIViewController?) -> Bool {
        guard url.scheme == "com.nojiflow.app",
              let comps = URLComponents(url: url, resolvingAgainstBaseURL: false),
              (comps.host == "study" || comps.host == "streak" || comps.host == "join") else {
            return false
        }
        let items = comps.queryItems ?? []
        let rawDeckId = items.first(where: { $0.name == "deckId" || $0.name == "deck" })?.value ?? ""
        let isValidDeckId = rawDeckId.count <= 128 && rawDeckId.range(of: "^[A-Za-z0-9_-]*$", options: .regularExpression) != nil
        let deckId = isValidDeckId ? rawDeckId : ""
        let rawJoinId = items.first(where: { $0.name == "id" || $0.name == "join" })?.value ?? ""
        let isValidJoinId = rawJoinId.range(of: "^[a-fA-F0-9]{32}$", options: .regularExpression) != nil
        let shareId = isValidJoinId ? rawJoinId.lowercased() : ""
        let modeParam = items.first(where: { $0.name == "mode" })?.value
        let mode: String
        if comps.host == "join" && !shareId.isEmpty {
            mode = "join"
        } else if comps.host == "streak" {
            mode = "streak"
        } else {
            mode = (!deckId.isEmpty && modeParam != "random") ? "specific" : "random"
        }

        if let data = try? JSONSerialization.data(withJSONObject: ["mode": mode, "deckId": deckId, "shareId": shareId], options: []),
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

// action = UIPencilPreferredAction.rawValue (réglage de l'utilisateur) :
// 0 ignorer, 1 gomme, 2 outil précédent, 3 couleurs, 4 attributs d'encre, 5 palette contextuelle, 6 raccourci système
extension NojiWidgetBridge: UIPencilInteractionDelegate {
    private func sendPencil(_ kind: String, _ action: Int) {
        lastWebView?.evaluateJavaScript("window.dispatchEvent(new CustomEvent('nf-pencil',{detail:{kind:'\(kind)',action:\(action)}}));", completionHandler: nil)
    }

    func pencilInteractionDidTap(_ interaction: UIPencilInteraction) {
        sendPencil("tap", UIPencilInteraction.preferredTapAction.rawValue)
    }

    @available(iOS 17.5, *)
    func pencilInteraction(_ interaction: UIPencilInteraction, didReceiveTap tap: UIPencilInteraction.Tap) {
        sendPencil("tap", UIPencilInteraction.preferredTapAction.rawValue)
    }

    @available(iOS 17.5, *)
    func pencilInteraction(_ interaction: UIPencilInteraction, didReceiveSqueeze squeeze: UIPencilInteraction.Squeeze) {
        if squeeze.phase == .ended {
            sendPencil("squeeze", UIPencilInteraction.preferredSqueezeAction.rawValue)
        }
    }
}
