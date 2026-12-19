import WidgetKit
import SwiftUI
import UIKit
import AppIntents

/// Momiji, la mascotte (PNG du widget). En mode teinté ou transparent (iOS 18+), il suit la teinte du système.
struct MomijiImage: View {
    let mood: String
    var body: some View {
        let img = Image(uiImage: UIImage(named: "momiji_\(mood)") ?? UIImage())
        if #available(iOS 18.0, *) {
            img.resizable().widgetAccentedRenderingMode(.accentedDesaturated).scaledToFit()
        } else {
            img.resizable().scaledToFit()
        }
    }
}

// MARK: - Modèles partagés (JSON synchronisé par index.html)

struct NojiWidgetLabels: Codable, Sendable {
    var randomDeck: String?
    var study: String?
    var reveal: String?
    var question: String?
    var next: String?
    var allDone: String?
    var empty: String?
    var dueSuffix: String?
    var streak: String?
    var today: String?
    var dayShort: String?
}

struct NojiStreakDay: Codable, Sendable {
    let label: String
    let active: Bool
    let today: Bool
}

struct NojiWidgetCard: Codable, Identifiable, Sendable {
    let id: String
    let q: String
    let a: String
    let due: Bool?
}

struct NojiWidgetDeck: Codable, Identifiable, Sendable {
    let id: String
    let name: String
    let dueCount: Int
    let totalCount: Int
    let cards: [NojiWidgetCard]
}

struct NojiWidgetSnapshot: Codable, Sendable {
    let updatedAt: Double?
    let lang: String?
    let dueTotal: Int?
    let streak: Int?
    let reviewedToday: Int?
    let dailyGoal: Int?
    let litToday: Bool?
    let last7Days: [NojiStreakDay]?
    let defaultMode: String?
    let defaultDeckId: String?
    let labels: NojiWidgetLabels?
    let decks: [NojiWidgetDeck]
}

struct NojiWidgetCardState: Codable, Sendable {
    var deckId: String
    var cardIndex: Int
    var flipped: Bool
}

// MARK: - Stockage App Group (compatible App Store + plumesign ALTAppGroups)

enum NojiWidgetSharedStore {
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
        let ownProv = readProvisioningAppGroups(from: Bundle.main)
            .filter { !$0.contains(".widget.") }
            .sorted { $0.count < $1.count }
        candidates.append(contentsOf: ownProv)

        let bundleURL = Bundle.main.bundleURL
        if bundleURL.pathExtension == "appex" {
            let mainAppURL = bundleURL.deletingLastPathComponent().deletingLastPathComponent()
            if let mainBundle = Bundle(url: mainAppURL) {
                if let mainBid = mainBundle.bundleIdentifier, !mainBid.isEmpty {
                    candidates.append("group.\(mainBid)")
                }
                let mainProv = readProvisioningAppGroups(from: mainBundle)
                    .sorted { $0.count < $1.count }
                candidates.append(contentsOf: mainProv)
                if let altGroups = mainBundle.object(forInfoDictionaryKey: "ALTAppGroups") as? [String] {
                    candidates.append(contentsOf: altGroups)
                }
            }
        }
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

    static var defaults: UserDefaults? {
        UserDefaults(suiteName: appGroupId)
    }

    static func loadSnapshot() -> NojiWidgetSnapshot? {
        var best: NojiWidgetSnapshot? = nil
        let consider: (NojiWidgetSnapshot) -> Void = { cand in
            if let cur = best {
                if (cand.updatedAt ?? 0) >= (cur.updatedAt ?? 0) {
                    best = cand
                }
            } else {
                best = cand
            }
        }

        for groupId in accessibleAppGroups {
            if let containerURL = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: groupId) {
                let fileURL = containerURL.appendingPathComponent("nojiflow_widget_snapshot.json")
                if let data = try? Data(contentsOf: fileURL),
                   let decoded = try? JSONDecoder().decode(NojiWidgetSnapshot.self, from: data) {
                    consider(decoded)
                }
            }
            if let raw = UserDefaults(suiteName: groupId)?.string(forKey: "nojiflow_widget_snapshot"),
               let data = raw.data(using: .utf8),
               let decoded = try? JSONDecoder().decode(NojiWidgetSnapshot.self, from: data) {
                consider(decoded)
            }
        }
        return best
    }

    static func loadState(key: String) -> NojiWidgetCardState {
        guard let raw = defaults?.data(forKey: "nf_wstate_\(key)"),
              let st = try? JSONDecoder().decode(NojiWidgetCardState.self, from: raw) else {
            return NojiWidgetCardState(deckId: "", cardIndex: 0, flipped: false)
        }
        return st
    }

    static func saveState(_ state: NojiWidgetCardState, key: String) {
        if let data = try? JSONEncoder().encode(state) {
            defaults?.set(data, forKey: "nf_wstate_\(key)")
            defaults?.synchronize()
        }
    }
}

// MARK: - AppIntents (Configuration : Paquet aléatoire / Paquet défini)

enum NojiWidgetModeOption: String, AppEnum, Sendable {
    case random
    case specific

    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Mode"
    static var caseDisplayRepresentations: [NojiWidgetModeOption: DisplayRepresentation] = [
        .random: DisplayRepresentation(title: "Paquet aléatoire", subtitle: "Priorise les paquets avec des cartes dues"),
        .specific: DisplayRepresentation(title: "Paquet défini", subtitle: "Toujours réviser le paquet choisi")
    ]
}

struct NojiDeckAppEntity: AppEntity, Sendable {
    let id: String
    let name: String
    let dueCount: Int

    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Paquet"
    static var defaultQuery = NojiDeckEntityQuery()

    var displayRepresentation: DisplayRepresentation {
        let sub = dueCount > 0 ? "\(dueCount) à réviser" : "À jour"
        return DisplayRepresentation(title: "\(name)", subtitle: "\(sub)")
    }
}

struct NojiDeckEntityQuery: EntityQuery, Sendable {
    func entities(for identifiers: [String]) async throws -> [NojiDeckAppEntity] {
        let decks = NojiWidgetSharedStore.loadSnapshot()?.decks ?? []
        let map = Dictionary(uniqueKeysWithValues: decks.map { ($0.id, $0) })
        return identifiers.compactMap { id in
            guard let d = map[id] else { return nil }
            return NojiDeckAppEntity(id: d.id, name: d.name, dueCount: d.dueCount)
        }
    }

    func suggestedEntities() async throws -> [NojiDeckAppEntity] {
        let decks = NojiWidgetSharedStore.loadSnapshot()?.decks ?? []
        return decks.map { NojiDeckAppEntity(id: $0.id, name: $0.name, dueCount: $0.dueCount) }
    }

    func defaultResult() async -> NojiDeckAppEntity? {
        guard let first = NojiWidgetSharedStore.loadSnapshot()?.decks.first else { return nil }
        return NojiDeckAppEntity(id: first.id, name: first.name, dueCount: first.dueCount)
    }
}

struct NojiFlowWidgetConfigIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "Révision Momiji FlashCard"
    static var description = IntentDescription("Révisez un paquet aléatoire ou un paquet défini directement depuis votre écran d’accueil.")

    @Parameter(title: "Mode", default: .random)
    var mode: NojiWidgetModeOption

    @Parameter(title: "Paquet")
    var deck: NojiDeckAppEntity?

    static var parameterSummary: some ParameterSummary {
        When(\NojiFlowWidgetConfigIntent.$mode, .equalTo, .specific) {
            Summary("Réviser \(\NojiFlowWidgetConfigIntent.$deck)")
        } otherwise: {
            Summary("Réviser un paquet aléatoire")
        }
    }
}

// MARK: - Boutons interactifs (Retourner la carte / Carte suivante)

struct FlipWidgetCardIntent: AppIntent {
    static var title: LocalizedStringResource = "Retourner la carte"

    @Parameter(title: "Clé")
    var stateKey: String

    init() {
        self.stateKey = "random"
    }

    init(stateKey: String) {
        self.stateKey = stateKey
    }

    func perform() async throws -> some IntentResult {
        var st = NojiWidgetSharedStore.loadState(key: stateKey)
        st.flipped.toggle()
        NojiWidgetSharedStore.saveState(st, key: stateKey)
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

struct NextWidgetCardIntent: AppIntent {
    static var title: LocalizedStringResource = "Carte suivante"

    @Parameter(title: "Clé")
    var stateKey: String

    @Parameter(title: "Aléatoire")
    var isRandomMode: Bool

    init() {
        self.stateKey = "random"
        self.isRandomMode = true
    }

    init(stateKey: String, isRandomMode: Bool) {
        self.stateKey = stateKey
        self.isRandomMode = isRandomMode
    }

    func perform() async throws -> some IntentResult {
        var st = NojiWidgetSharedStore.loadState(key: stateKey)
        st.flipped = false
        if isRandomMode {
            let decks = (NojiWidgetSharedStore.loadSnapshot()?.decks ?? []).filter { !$0.cards.isEmpty }
            let dueDecks = decks.filter { $0.dueCount > 0 }
            let pool = dueDecks.isEmpty ? decks : dueDecks
            if !pool.isEmpty {
                let candidates = pool.count > 1 ? pool.filter { $0.id != st.deckId } : pool
                if let pick = candidates.randomElement() {
                    st.deckId = pick.id
                }
            }
            st.cardIndex = Int.random(in: 0..<1000)
        } else {
            st.cardIndex += 1
        }
        NojiWidgetSharedStore.saveState(st, key: stateKey)
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

// MARK: - Timeline Entry & Provider

struct NojiWidgetEntry: TimelineEntry {
    let date: Date
    let stateKey: String
    let isRandomMode: Bool
    let deckId: String
    let deckName: String
    let dueCount: Int
    let totalCount: Int
    let question: String
    let answer: String
    let flipped: Bool
    let hasCards: Bool
    let labelRandom: String
    let labelStudy: String
    let labelReveal: String
    let labelQuestion: String
    let labelNext: String
    let labelDueSuffix: String

    var studyURL: URL {
        if !deckId.isEmpty,
           let encoded = deckId.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed),
           let url = URL(string: "com.nojiflow.app://study?deckId=\(encoded)") {
            return url
        }
        return URL(string: "com.nojiflow.app://study?mode=random")!
    }
}

struct NojiWidgetProvider: AppIntentTimelineProvider {
    func placeholder(in context: Context) -> NojiWidgetEntry {
        NojiWidgetEntry(
            date: Date(),
            stateKey: "placeholder",
            isRandomMode: true,
            deckId: "",
            deckName: "Vocabulaire",
            dueCount: 6,
            totalCount: 24,
            question: "Appuyez pour réviser votre prochaine carte",
            answer: "Ouvrez Momiji FlashCard pour continuer votre session",
            flipped: false,
            hasCards: true,
            labelRandom: "Paquet aléatoire",
            labelStudy: "Réviser",
            labelReveal: "Réponse",
            labelQuestion: "Question",
            labelNext: "Suivante",
            labelDueSuffix: "à réviser"
        )
    }

    func snapshot(for configuration: NojiFlowWidgetConfigIntent, in context: Context) async -> NojiWidgetEntry {
        buildEntry(for: configuration)
    }

    func timeline(for configuration: NojiFlowWidgetConfigIntent, in context: Context) async -> Timeline<NojiWidgetEntry> {
        let entry = buildEntry(for: configuration)
        let nextRefresh = Calendar.current.date(byAdding: .minute, value: 30, to: Date()) ?? Date().addingTimeInterval(1800)
        return Timeline(entries: [entry], policy: .after(nextRefresh))
    }

    private func buildEntry(for configuration: NojiFlowWidgetConfigIntent) -> NojiWidgetEntry {
        let snap = NojiWidgetSharedStore.loadSnapshot()
        let labels = snap?.labels
        let labelRandom = labels?.randomDeck ?? "Paquet aléatoire"
        let labelStudy = labels?.study ?? "Réviser"
        let labelReveal = labels?.reveal ?? "Réponse"
        let labelQuestion = labels?.question ?? "Question"
        let labelNext = labels?.next ?? "Suivante"
        let labelDueSuffix = labels?.dueSuffix ?? "à réviser"

        let isSpecific = configuration.mode == .specific && configuration.deck != nil
        let targetDeckId = isSpecific ? (configuration.deck?.id ?? "") : ""
        let stateKey = isSpecific ? "deck_\(targetDeckId)" : "random"
        var st = NojiWidgetSharedStore.loadState(key: stateKey)

        let nonEmptyDecks = (snap?.decks ?? []).filter { !$0.cards.isEmpty }
        var chosen: NojiWidgetDeck? = nil

        if isSpecific {
            chosen = nonEmptyDecks.first(where: { $0.id == targetDeckId })
        } else {
            if !st.deckId.isEmpty {
                chosen = nonEmptyDecks.first(where: { $0.id == st.deckId })
            }
            if chosen == nil {
                let dueDecks = nonEmptyDecks.filter { $0.dueCount > 0 }
                let pool = dueDecks.isEmpty ? nonEmptyDecks : dueDecks
                if let pick = pool.randomElement() {
                    chosen = pick
                    st.deckId = pick.id
                    NojiWidgetSharedStore.saveState(st, key: stateKey)
                }
            }
        }

        if let deck = chosen, !deck.cards.isEmpty {
            let idx = abs(st.cardIndex) % deck.cards.count
            let card = deck.cards[idx]
            return NojiWidgetEntry(
                date: Date(),
                stateKey: stateKey,
                isRandomMode: !isSpecific,
                deckId: deck.id,
                deckName: deck.name,
                dueCount: deck.dueCount,
                totalCount: deck.totalCount,
                question: card.q,
                answer: card.a,
                flipped: st.flipped,
                hasCards: true,
                labelRandom: labelRandom,
                labelStudy: labelStudy,
                labelReveal: labelReveal,
                labelQuestion: labelQuestion,
                labelNext: labelNext,
                labelDueSuffix: labelDueSuffix
            )
        }

        return NojiWidgetEntry(
            date: Date(),
            stateKey: stateKey,
            isRandomMode: !isSpecific,
            deckId: "",
            deckName: "Momiji FlashCard",
            dueCount: 0,
            totalCount: 0,
            question: "Ouvrez Momiji FlashCard pour synchroniser vos paquets.",
            answer: "Ajoutez des cartes pour réviser ici.",
            flipped: false,
            hasCards: false,
            labelRandom: labelRandom,
            labelStudy: labelStudy,
            labelReveal: labelReveal,
            labelQuestion: labelQuestion,
            labelNext: labelNext,
            labelDueSuffix: labelDueSuffix
        )
    }
}

// MARK: - Vues SwiftUI (Small, Medium, Large, Lock Screen)

struct NojiWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: NojiWidgetEntry

    private var bgColor: Color {
        scheme == .dark ? Color(red: 0.086, green: 0.075, blue: 0.067) : Color(red: 0.980, green: 0.973, blue: 0.961)
    }
    private var cardBg: Color {
        scheme == .dark ? Color(red: 0.137, green: 0.118, blue: 0.106) : Color.white
    }
    private var borderCol: Color {
        scheme == .dark ? Color.white.opacity(0.10) : Color.black.opacity(0.08)
    }
    private var primaryText: Color {
        scheme == .dark ? Color(red: 0.96, green: 0.94, blue: 0.92) : Color(red: 0.114, green: 0.098, blue: 0.086)
    }
    private var mutedText: Color {
        scheme == .dark ? Color(red: 0.66, green: 0.62, blue: 0.59) : Color(red: 0.43, green: 0.40, blue: 0.37)
    }
    private var accent: Color {
        scheme == .dark ? Color(red: 0.851, green: 0.467, blue: 0.373) : Color(red: 0.384, green: 0.125, blue: 0.075)
    }

    var body: some View {
        Group {
            switch family {
            case .accessoryRectangular:
                lockScreenView
            case .systemSmall:
                smallView
            case .systemLarge:
                largeView
            default:
                mediumView
            }
        }
        .containerBackground(for: .widget) {
            if family == .accessoryRectangular {
                Color.clear
            } else {
                bgColor
            }
        }
        .widgetURL(entry.studyURL)
    }

    private var badgeText: String {
        if entry.dueCount > 0 {
            return "\(entry.dueCount) \(entry.labelDueSuffix)"
        }
        return entry.isRandomMode ? entry.labelRandom : "\(entry.totalCount)"
    }

    private var lockScreenView: some View {
        VStack(alignment: .leading, spacing: 2) {
            HStack(spacing: 4) {
                Image(systemName: entry.isRandomMode ? "shuffle" : "rectangle.stack.fill")
                    .font(.caption2)
                Text(entry.deckName)
                    .font(.caption.weight(.bold))
                    .lineLimit(1)
            }
            Text(entry.question)
                .font(.caption2)
                .lineLimit(2)
                .opacity(0.85)
        }
    }

    private var smallView: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 4) {
                MomijiImage(mood: entry.dueCount > 0 ? "encourage" : "dodo")
                    .frame(width: 24, height: 24)
                Text(entry.deckName)
                    .font(.system(size: 12, weight: .bold))
                    .foregroundStyle(primaryText)
                    .lineLimit(1)
            }

            Spacer(minLength: 0)

            VStack(alignment: .leading, spacing: 3) {
                Text((entry.flipped ? entry.labelReveal : entry.labelQuestion).uppercased())
                    .font(.system(size: 9, weight: .bold))
                    .foregroundStyle(mutedText)
                Text(entry.flipped ? entry.answer : entry.question)
                    .font(.system(size: 13, weight: .semibold, design: .default))
                    .foregroundStyle(primaryText)
                    .lineLimit(3)
                    .multilineTextAlignment(.leading)
            }

            Spacer(minLength: 0)

            HStack(spacing: 6) {
                Text(badgeText)
                    .font(.system(size: 10, weight: .semibold))
                    .foregroundStyle(accent)
                    .lineLimit(1)
                Spacer(minLength: 0)
                if entry.hasCards {
                    Button(intent: FlipWidgetCardIntent(stateKey: entry.stateKey)) {
                        Image(systemName: "arrow.triangle.2.circlepath")
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundStyle(primaryText)
                            .frame(width: 24, height: 24)
                            .background(cardBg, in: Circle())
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .padding(2)
    }

    private var mediumView: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 6) {
                MomijiImage(mood: entry.dueCount > 0 ? "encourage" : "dodo")
                    .frame(width: 24, height: 24)
                Text(entry.deckName)
                    .font(.system(size: 13, weight: .bold))
                    .foregroundStyle(primaryText)
                    .lineLimit(1)
                Spacer(minLength: 4)
                Text(badgeText)
                    .font(.system(size: 10, weight: .semibold))
                    .foregroundStyle(accent)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 3)
                    .background(accent.opacity(0.14), in: Capsule())
                    .lineLimit(1)
            }

            VStack(alignment: .leading, spacing: 3) {
                Text((entry.flipped ? entry.labelReveal : entry.labelQuestion).uppercased())
                    .font(.system(size: 9, weight: .bold))
                    .foregroundStyle(mutedText)
                Text(entry.flipped ? entry.answer : entry.question)
                    .font(.system(size: 14, weight: .semibold, design: .default))
                    .foregroundStyle(primaryText)
                    .lineLimit(2)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            .padding(.horizontal, 11)
            .padding(.vertical, 8)
            .background(cardBg, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous).stroke(borderCol, lineWidth: 0.75))

            HStack(spacing: 6) {
                if entry.hasCards {
                    Button(intent: FlipWidgetCardIntent(stateKey: entry.stateKey)) {
                        Text(entry.flipped ? entry.labelQuestion : entry.labelReveal)
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundStyle(primaryText)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 6)
                            .background(cardBg, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                            .overlay(RoundedRectangle(cornerRadius: 10, style: .continuous).stroke(borderCol, lineWidth: 0.75))
                    }
                    .buttonStyle(.plain)

                    Button(intent: NextWidgetCardIntent(stateKey: entry.stateKey, isRandomMode: entry.isRandomMode)) {
                        Text(entry.labelNext)
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundStyle(primaryText)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 6)
                            .background(cardBg, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                            .overlay(RoundedRectangle(cornerRadius: 10, style: .continuous).stroke(borderCol, lineWidth: 0.75))
                    }
                    .buttonStyle(.plain)
                }

                Link(destination: entry.studyURL) {
                    Text(entry.labelStudy)
                        .font(.system(size: 11, weight: .bold))
                        .foregroundStyle(Color.white)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 6)
                        .background(accent, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                }
            }
        }
        .padding(2)
    }

    private var largeView: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 8) {
                MomijiImage(mood: entry.dueCount > 0 ? "encourage" : "dodo")
                    .frame(width: 24, height: 24)
                VStack(alignment: .leading, spacing: 1) {
                    Text(entry.deckName)
                        .font(.system(size: 15, weight: .bold))
                        .foregroundStyle(primaryText)
                        .lineLimit(1)
                    Text(entry.isRandomMode ? entry.labelRandom : "\(entry.totalCount) cartes")
                        .font(.system(size: 11))
                        .foregroundStyle(mutedText)
                }
                Spacer(minLength: 4)
                Text(badgeText)
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundStyle(accent)
                    .padding(.horizontal, 9)
                    .padding(.vertical, 4)
                    .background(accent.opacity(0.14), in: Capsule())
            }

            VStack(alignment: .leading, spacing: 8) {
                Text((entry.flipped ? entry.labelReveal : entry.labelQuestion).uppercased())
                    .font(.system(size: 10, weight: .bold))
                    .foregroundStyle(mutedText)
                Text(entry.flipped ? entry.answer : entry.question)
                    .font(.system(size: 18, weight: .semibold, design: .default))
                    .foregroundStyle(primaryText)
                    .lineLimit(6)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            }
            .padding(14)
            .background(cardBg, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).stroke(borderCol, lineWidth: 0.75))

            HStack(spacing: 8) {
                if entry.hasCards {
                    Button(intent: FlipWidgetCardIntent(stateKey: entry.stateKey)) {
                        Text(entry.flipped ? entry.labelQuestion : entry.labelReveal)
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundStyle(primaryText)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 9)
                            .background(cardBg, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                            .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous).stroke(borderCol, lineWidth: 0.75))
                    }
                    .buttonStyle(.plain)

                    Button(intent: NextWidgetCardIntent(stateKey: entry.stateKey, isRandomMode: entry.isRandomMode)) {
                        Text(entry.labelNext)
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundStyle(primaryText)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 9)
                            .background(cardBg, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                            .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous).stroke(borderCol, lineWidth: 0.75))
                    }
                    .buttonStyle(.plain)
                }

                Link(destination: entry.studyURL) {
                    Text(entry.labelStudy)
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(Color.white)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 9)
                        .background(accent, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                }
            }
        }
        .padding(4)
    }
}

struct NojiFlowStudyWidget: Widget {
    let kind: String = "NojiFlowStudyWidget"

    var body: some WidgetConfiguration {
        AppIntentConfiguration(
            kind: kind,
            intent: NojiFlowWidgetConfigIntent.self,
            provider: NojiWidgetProvider()
        ) { entry in
            NojiWidgetView(entry: entry)
        }
        .configurationDisplayName("Momiji FlashCard — Révision")
        .description("Révisez directement un paquet aléatoire ou un paquet défini depuis votre écran d’accueil.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular])
    }
}

// MARK: - Widget Série / Flamme (Streak)

struct NojiStreakEntry: TimelineEntry {
    let date: Date
    let streak: Int
    let reviewedToday: Int
    let dailyGoal: Int
    let litToday: Bool
    let last7Days: [NojiStreakDay]
    let labelStreak: String
    let labelToday: String

    var streakURL: URL {
        URL(string: "com.nojiflow.app://streak")!
    }
}

struct NojiStreakProvider: TimelineProvider {
    func placeholder(in context: Context) -> NojiStreakEntry {
        NojiStreakEntry(
            date: Date(),
            streak: 7,
            reviewedToday: 12,
            dailyGoal: 10,
            litToday: true,
            last7Days: [
                NojiStreakDay(label: "L", active: true, today: false),
                NojiStreakDay(label: "M", active: true, today: false),
                NojiStreakDay(label: "M", active: true, today: false),
                NojiStreakDay(label: "J", active: true, today: false),
                NojiStreakDay(label: "V", active: true, today: false),
                NojiStreakDay(label: "S", active: true, today: false),
                NojiStreakDay(label: "D", active: true, today: true),
            ],
            labelStreak: "Ma série",
            labelToday: "aujourd’hui"
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (NojiStreakEntry) -> Void) {
        completion(buildEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<NojiStreakEntry>) -> Void) {
        let entry = buildEntry()
        let nextRefresh = Calendar.current.date(byAdding: .minute, value: 30, to: Date()) ?? Date().addingTimeInterval(1800)
        completion(Timeline(entries: [entry], policy: .after(nextRefresh)))
    }

    private func buildEntry() -> NojiStreakEntry {
        let snap = NojiWidgetSharedStore.loadSnapshot()
        let days = snap?.last7Days ?? []
        return NojiStreakEntry(
            date: Date(),
            streak: snap?.streak ?? 0,
            reviewedToday: snap?.reviewedToday ?? 0,
            dailyGoal: max(1, snap?.dailyGoal ?? 1),
            litToday: snap?.litToday ?? false,
            last7Days: days,
            labelStreak: snap?.labels?.streak ?? "Ma série",
            labelToday: snap?.labels?.today ?? "aujourd’hui"
        )
    }
}

struct NojiStreakWidgetView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    let entry: NojiStreakEntry

    private var bgColor: Color {
        scheme == .dark ? Color(red: 0.086, green: 0.075, blue: 0.067) : Color(red: 0.980, green: 0.973, blue: 0.961)
    }
    private var cardBg: Color {
        scheme == .dark ? Color(red: 0.137, green: 0.118, blue: 0.106) : Color.white
    }
    private var primaryText: Color {
        scheme == .dark ? Color(red: 0.96, green: 0.94, blue: 0.92) : Color(red: 0.114, green: 0.098, blue: 0.086)
    }
    private var mutedText: Color {
        scheme == .dark ? Color(red: 0.66, green: 0.62, blue: 0.59) : Color(red: 0.43, green: 0.40, blue: 0.37)
    }
    private var flameColor: Color {
        entry.litToday ? Color(red: 0.976, green: 0.451, blue: 0.086) : mutedText
    }
    private var progressRatio: Double {
        min(1.0, Double(entry.reviewedToday) / Double(max(1, entry.dailyGoal)))
    }

    var body: some View {
        Group {
            switch family {
            case .accessoryCircular:
                ZStack {
                    AccessoryWidgetBackground()
                    VStack(spacing: 1) {
                        Image(systemName: entry.litToday ? "flame.fill" : "flame")
                            .font(.system(size: 16, weight: .bold))
                        Text("\(entry.streak)")
                            .font(.system(size: 16, weight: .bold, design: .default))
                            .monospacedDigit()
                    }
                }
            case .accessoryRectangular:
                HStack(spacing: 8) {
                    Image(systemName: entry.litToday ? "flame.fill" : "flame")
                        .font(.system(size: 24, weight: .bold))
                    VStack(alignment: .leading, spacing: 2) {
                        Text("\(entry.streak) \(entry.streak > 1 ? "jours" : "jour")")
                            .font(.headline.weight(.bold))
                            .monospacedDigit()
                        Text("\(entry.reviewedToday)/\(entry.dailyGoal) \(entry.labelToday)")
                            .font(.caption2)
                            .opacity(0.85)
                    }
                }
            case .systemMedium:
                mediumStreakView
            default:
                smallStreakView
            }
        }
        .containerBackground(for: .widget) {
            if family == .accessoryCircular || family == .accessoryRectangular {
                Color.clear
            } else {
                bgColor
            }
        }
        .widgetURL(entry.streakURL)
    }

    private var smallStreakView: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                ZStack {
                    Circle()
                        .fill(flameColor.opacity(entry.litToday ? 0.16 : 0.12))
                        .frame(width: 36, height: 36)
                    Image(systemName: entry.litToday ? "flame.fill" : "flame")
                        .font(.system(size: 18, weight: .bold))
                        .foregroundStyle(flameColor)
                }
                Spacer(minLength: 0)
                MomijiImage(mood: entry.litToday ? "fier" : "encourage")
                    .frame(width: 44, height: 44)
            }

            Spacer(minLength: 0)

            HStack(alignment: .firstTextBaseline, spacing: 4) {
                Text("\(entry.streak)")
                    .font(.system(size: 38, weight: .bold, design: .default))
                    .foregroundStyle(primaryText)
                    .monospacedDigit()
                Text(entry.streak > 1 ? "jours" : "jour")
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(mutedText)
            }

            HStack(spacing: 5) {
                Circle()
                    .fill(entry.litToday ? Color(red: 0.976, green: 0.451, blue: 0.086) : mutedText.opacity(0.4))
                    .frame(width: 6, height: 6)
                Text("\(entry.reviewedToday)/\(entry.dailyGoal) \(entry.labelToday)")
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(mutedText)
                    .lineLimit(1)
            }
        }
        .padding(2)
    }

    private var mediumStreakView: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 12) {
                ZStack {
                    Circle()
                        .fill(flameColor.opacity(entry.litToday ? 0.16 : 0.12))
                        .frame(width: 48, height: 48)
                    Image(systemName: entry.litToday ? "flame.fill" : "flame")
                        .font(.system(size: 24, weight: .bold))
                        .foregroundStyle(flameColor)
                }

                VStack(alignment: .leading, spacing: 2) {
                    Text(entry.labelStreak)
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(mutedText)
                    HStack(alignment: .firstTextBaseline, spacing: 5) {
                        Text("\(entry.streak)")
                            .font(.system(size: 32, weight: .bold, design: .default))
                            .foregroundStyle(primaryText)
                            .monospacedDigit()
                        Text(entry.streak > 1 ? "jours de flamme" : "jour de flamme")
                            .font(.system(size: 13, weight: .semibold))
                            .foregroundStyle(mutedText)
                    }
                }

                Spacer(minLength: 4)

                MomijiImage(mood: entry.litToday ? "fier" : "encourage")
                    .frame(width: 52, height: 52)

                VStack(alignment: .trailing, spacing: 2) {
                    Text("\(entry.reviewedToday)/\(entry.dailyGoal)")
                        .font(.system(size: 15, weight: .bold, design: .default))
                        .foregroundStyle(entry.litToday ? flameColor : primaryText)
                        .monospacedDigit()
                    Text(entry.labelToday)
                        .font(.system(size: 10, weight: .medium))
                        .foregroundStyle(mutedText)
                }
            }

            if !entry.last7Days.isEmpty {
                HStack(spacing: 6) {
                    ForEach(Array(entry.last7Days.enumerated()), id: \.offset) { _, day in
                        VStack(spacing: 4) {
                            ZStack {
                                Circle()
                                    .fill(day.active ? Color(red: 0.976, green: 0.451, blue: 0.086).opacity(0.18) : cardBg)
                                    .frame(width: 28, height: 28)
                                if day.active {
                                    Image(systemName: "flame.fill")
                                        .font(.system(size: 12, weight: .bold))
                                        .foregroundStyle(Color(red: 0.976, green: 0.451, blue: 0.086))
                                } else {
                                    Circle()
                                        .stroke(mutedText.opacity(day.today ? 0.8 : 0.3), lineWidth: day.today ? 1.5 : 1)
                                        .frame(width: 10, height: 10)
                                }
                            }
                            Text(day.label)
                                .font(.system(size: 10, weight: day.today ? .bold : .medium))
                                .foregroundStyle(day.today ? primaryText : mutedText)
                        }
                        .frame(maxWidth: .infinity)
                    }
                }
                .padding(.vertical, 6)
                .padding(.horizontal, 6)
                .background(cardBg.opacity(0.75), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
            } else {
                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        Capsule().fill(cardBg)
                        Capsule().fill(flameColor).frame(width: max(8, geo.size.width * progressRatio))
                    }
                }
                .frame(height: 8)
            }
        }
        .padding(2)
    }
}

struct NojiFlowStreakWidget: Widget {
    let kind: String = "NojiFlowStreakWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: NojiStreakProvider()) { entry in
            NojiStreakWidgetView(entry: entry)
        }
        .configurationDisplayName("Momiji FlashCard — Série 🔥")
        .description("Affichez votre série de révision et votre nombre de jours de flamme.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular])
    }
}

@main
struct NojiFlowWidgetBundle: WidgetBundle {
    var body: some Widget {
        NojiFlowStudyWidget()
        NojiFlowStreakWidget()
    }
}
