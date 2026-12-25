<p align="center">
  <img src="assets/icon.png" alt="Momiji FlashCard" width="112" />
</p>

<h1 align="center">Momiji FlashCard</h1>

<p align="center">
  Application de flashcards et de répétition espacée (SRS) disponible sur Web, iOS, iPadOS, Android, Linux, macOS et Windows.
</p>

<p align="center">
  <a href="https://striploos.github.io/momiji-flashcard/">Ouvrir l'application Web</a> ·
  <a href="https://github.com/Striploos/momiji-flashcard/releases/latest">Dernière Release</a> ·
  <a href="privacy.html">Confidentialité &amp; RGPD</a>
</p>

---

## Téléchargements

Les dernières versions compilées sont mises à jour automatiquement à chaque modification sur `main`.

**Où télécharger la dernière version, à chaque fois :**

- **Liens directs ci-dessous** : ils ne changent jamais et donnent toujours le dernier build (`…/releases/latest/download/<fichier>`). Ajoutez-les à vos favoris.
- **Depuis le site** : sur [striploos.github.io/momiji-flashcard](https://striploos.github.io/momiji-flashcard/), le bouton *App Linux / Windows / macOS / Android* de l'en-tête détecte votre système et propose le bon fichier de la dernière release.
- **Page des releases** : [github.com/Striploos/momiji-flashcard/releases/latest](https://github.com/Striploos/momiji-flashcard/releases/latest) liste tous les fichiers.

Après un push sur `main`, comptez environ 5 minutes avant que les nouveaux fichiers soient en ligne (onglet [Actions](https://github.com/Striploos/momiji-flashcard/actions)).

| Plateforme | Format | Téléchargement direct | Emplacement |
| --- | --- | --- | --- |
| **Web / PWA** | Navigateur | [striploos.github.io/momiji-flashcard](https://striploos.github.io/momiji-flashcard/) | GitHub Pages |
| **iPhone & iPad** | `.ipa` (avec WidgetKit) | [MomijiFlashCard.ipa (Release)](https://github.com/Striploos/momiji-flashcard/releases/latest/download/MomijiFlashCard.ipa) · [Fichier dans le dépôt](MomijiFlashCard.ipa) | Dépôt Git + Release |
| **Android** | `.apk` (avec AppWidget) | [MomijiFlashCard.apk (Release)](https://github.com/Striploos/momiji-flashcard/releases/latest/download/MomijiFlashCard.apk) · [Fichier dans le dépôt](MomijiFlashCard.apk) | Dépôt Git + Release |
| **Linux** | `.AppImage` | [MomijiFlashCard-Linux-x86_64.AppImage](https://github.com/Striploos/momiji-flashcard/releases/latest/download/MomijiFlashCard-Linux-x86_64.AppImage) | Dernière Release |
| **Linux (Arch / Manjaro)** | `.pacman` | [MomijiFlashCard-Linux-x64.pacman](https://github.com/Striploos/momiji-flashcard/releases/latest/download/MomijiFlashCard-Linux-x64.pacman) (`sudo pacman -U`) | Dernière Release |
| **Linux (Debian/Ubuntu)** | `.deb` | [MomijiFlashCard-Linux-amd64.deb](https://github.com/Striploos/momiji-flashcard/releases/latest/download/MomijiFlashCard-Linux-amd64.deb) | Dernière Release |
| **macOS** | `.dmg` (Apple Silicon & Intel) | [MomijiFlashCard-macOS-universal.dmg](https://github.com/Striploos/momiji-flashcard/releases/latest/download/MomijiFlashCard-macOS-universal.dmg) | Dernière Release |
| **Windows** | `.exe` (Installeur x64) | [MomijiFlashCard-Windows-x64.exe](https://github.com/Striploos/momiji-flashcard/releases/latest/download/MomijiFlashCard-Windows-x64.exe) | Dernière Release |

> **Note sur les installeurs PC :** `MomijiFlashCard.ipa` et `MomijiFlashCard.apk` sont suivis directement à la racine du dépôt Git **et** dans la dernière Release. Les binaires PC Electron dépassant la limite GitHub de 100 Mo par objet Git (110 Mo pour l'AppImage, 190 Mo pour le DMG universel), ils sont publiés automatiquement et en permanence dans la section [GitHub Releases](https://github.com/Striploos/momiji-flashcard/releases/latest).

---

## Fonctionnalités principales

- **Répétition espacée (SRS) et Révision libre** : planification automatique des cartes (*À revoir*, *Difficile*, *Bien*, *Facile*), gel de cartes, cartes prioritaires, statistiques quotidiennes et séries.
- **Synchronisation Cloud & Hors-ligne** : fonctionnement local immédiat (IndexedDB / LocalStorage) avec synchronisation temps réel Firebase (Google Sign-In natif sur iOS/Android ou compte e-mail) et partage collaboratif de paquets.
- **Import / Export & Médias** : import/export CSV (RFC 4180), génération de cartes assistée par IA (avec garde-fou sécurité), dessin et images sur le recto/verso.
- **Widgets de révision rapide** :
  - **iOS / iPadOS (WidgetKit + AppIntents)** : formats Petit, Moyen, Grand et Écran verrouillé ; choix **Paquet aléatoire** ou **Paquet défini** via *Modifier le widget* ; retournement de la carte et passage à la suivante directement depuis l'écran d'accueil.
  - **Android (AppWidget)** : écran de configuration à l'ajout (et via l'icône ⚙) pour choisir un paquet aléatoire ou un paquet précis, avec boutons interactifs et ouverture directe en session.
  - **Desktop / Web** : mini-widget flottant accessible depuis *Profil → Widgets* et liens directs (`?study=random` ou `?study=<id>`).
- **Notifications de révision** : 2 à 4 rappels quotidiens entre 9h et 21h par défaut, ou mode immédiat dès qu'une carte est due, désactivable en un clic.
- **Effets sonores & mode sourdine** : 4 packs audio CC0 (Doux, Minimal, Mécanique, Zen), désactivés par défaut sur le Web, synchronisés avec le mode silencieux matériel sur iOS (`AVAudioSession .ambient`) et Android (`AudioManager` / Ne pas déranger).
- **30 langues & RTL** : détection automatique selon la langue de l'appareil, recherche rapide dans le sélecteur de langue et prise en charge complète de l'écriture de droite à gauche (arabe, hébreu).
- **Interface adaptative** : 12 thèmes clair/sombre, adaptation fluide du mobile jusqu'aux écrans Ultra-Wide (`21:9` et `32:9`), raccourcis clavier et raccourcis souris sur ordinateur.

---

## Installation des widgets

- **iPhone / iPad** : ouvrez Momiji FlashCard une fois pour synchroniser vos paquets, puis faites un appui long sur l'écran d'accueil, touchez **+**, choisissez **Momiji FlashCard** et faites un appui long sur le widget (*Modifier le widget*) pour sélectionner *Paquet aléatoire* ou un paquet précis.
- **Android** : appui long sur l'écran d'accueil, ouvrez **Widgets**, ajoutez **Momiji FlashCard — Révision rapide** puis choisissez *Paquet aléatoire* ou l'un de vos paquets dans l'écran de configuration.
- **PC / Web** : ouvrez le menu du profil puis **Widgets** pour activer le mini-widget flottant.

---

## Architecture du dépôt

Une seule source web (`index.html`, `i18n.js`, `sfx/`, `icons/`) alimente toutes les cibles via `scripts/sync-web.mjs`.

```text
.
├── index.html                  # Application principale (SPA / PWA)
├── i18n.js                     # Moteur de traduction (30 langues + RTL)
├── privacy.html                # Politique de confidentialité & RGPD
├── sfx/                        # Effets sonores CC0 (4 packs)
├── assets/ & icons/            # Icônes sources & manifest PWA
├── desktop/                    # Wrapper Electron (Linux, macOS, Windows)
├── native/
│   ├── ios/                    # Pont Swift (WidgetBridge) & extension WidgetKit
│   └── android/                # AppWidgetProvider, activité de config & layouts XML
├── scripts/
│   ├── sync-web.mjs            # Synchronisation de la source web vers www/ et desktop/
│   ├── setup-ios-widget.rb     # Intégration automatique du target WidgetKit Xcode
│   ├── setup-android-widget.mjs# Intégration automatique du widget & manifest Android
│   └── MainActivity.java       # Bridge audio silencieux + widget Android
├── firestore.rules             # Règles de sécurité Firestore
├── storage.rules               # Règles de sécurité Firebase Storage
├── MomijiFlashCard.ipa                # Dernière compilation iOS / iPadOS
├── MomijiFlashCard.apk                # Dernière compilation Android
└── .github/workflows/          # Pipelines CI/CD (iOS, Android, Desktop)
```

---

## Compilation locale

### Prérequis
- Node.js 22+
- Java 21 et Android SDK (pour Android)
- macOS + Xcode 16+ (pour iOS, ou via GitHub Actions)

### Commandes

```bash
# Installer les dépendances racine
npm install --legacy-peer-deps

# Synchroniser les fichiers web vers www/
node scripts/sync-web.mjs .

# Application PC (Linux)
cd desktop && npm install && npm run build:linux

# Application Android (APK Debug avec widget natif)
npx cap add android   # première fois uniquement
npx cap sync android
node scripts/setup-android-widget.mjs android
cd android && ./gradlew assembleDebug
```

---

## Intégration continue (GitHub Actions)

À chaque push sur `main` (hors fichiers `.md`, `.ipa` et `.apk`) ou déclenchement manuel :

1. **GitHub Pages** déploie l'application Web.
2. **`ios-ipa.yml`** compile l'IPA avec l'extension WidgetKit, met à jour `MomijiFlashCard.ipa` dans le dépôt et dans la dernière Release.
3. **`android-apk.yml`** compile l'APK avec le widget Android, met à jour `MomijiFlashCard.apk` dans le dépôt et dans la dernière Release.
4. **`desktop-release.yml`** compile les installeurs Linux (`.AppImage`, `.deb`), macOS (`.dmg`) et Windows (`.exe`) et met à jour la dernière Release.
