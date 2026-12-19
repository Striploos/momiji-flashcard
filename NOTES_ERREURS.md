# NOTES_ERREURS.md — Journal des erreurs, décisions & état du projet Momiji FlashCard

Ce fichier conserve l'historique persistant des bugs résolus, des règles techniques vérifiées et de l'état d'avancement afin de ne jamais reproduire une erreur déjà corrigée.

## État actuel du projet (13 décembre 2026)
- **Architecture source unique** : `index.html` + `privacy.html` à la racine, synchronisés par `scripts/sync-web.mjs` vers `www/`, `NojiFlow-Android/www/` et `desktop/www/`.
- **Plateformes actives** : Web (PWA), iOS / iPadOS (Capacitor 7 + GitHub Actions `ios-ipa.yml`), Android (Capacitor 7 + GitHub Actions `android-apk.yml`), Desktop Linux/macOS/Windows (Electron 35 + GitHub Actions `desktop-release.yml`, Release `v1.1.0`).
- **Conformité & Sécurité** : `firestore.rules`, `storage.rules`, `firebase.json`, `privacy.html`, effacement réel RGPD (`deleteUser` + purge Firestore/médias/IndexedDB), garde-fou détresse psychologique (3114).

## Erreurs résolues (ne plus reproduire)

### 1. iOS — Google Sign-In bloqué indéfiniment sur « Ouverture de Google Sign-In… »
- **Cause** : `@capacitor-firebase/authentication` v7 utilise le subspec `Lite` par défaut. Sans `pod 'CapacitorFirebaseAuthentication/Google'` dans `target 'App'` du `Podfile`, `-DRGCFA_INCLUDE_GOOGLE` n'était pas défini et `startSignInWithGoogleFlow()` était compilé vide (promesse JS jamais résolue). De plus, le remplacement naïf sur `capacitor_pods\n` ciblait `def capacitor_pods` (écrasé par `npx cap sync ios`).
- **Correction** : Injection dans `# Add your Pods here` + `rm -f ios/App/Podfile.lock` avant `npx cap sync ios` (évite le conflit `GTMSessionFetcher/Core 4.5.0` vs `GoogleSignIn 7.1.0 ~> 3.3`) + `GIDSignIn.sharedInstance.handle(url)` dans `AppDelegate.swift` + `skipNativeAuth: true` dans `capacitor.config.json`.

### 2. iOS WKWebView — Blocage potentiel de `getAuth()` Firebase JS SDK
- **Cause** : `getAuth(app)` avec `getRedirectResult()` peut rester bloqué sur le schéma `capacitor://localhost`.
- **Correction** : En mode natif (`window.Capacitor?.isNativePlatform()`), utiliser `initializeAuth(app, { persistence: indexedDBLocalPersistence })` sans appeler `getRedirectResult()`.

### 3. Android — SDK Google Sign-In absent de l'APK et icône Capacitor par défaut
- **Cause** : `rgcfaIncludeGoogle` vaut `false` par défaut dans `@capacitor-firebase/authentication` (`compileOnly` au lieu de `implementation`), et `capacitor-assets generate --android` n'était pas appelé dans le workflow.
- **Correction** : Ajout de `rgcfaIncludeGoogle = true` et `androidxCredentialsVersion = '1.3.0'` dans `android/variables.gradle` avant `npx cap sync android`, plus `npx capacitor-assets generate --android`.

### 4. Electron Desktop — Échec `.deb`, preload sandbox et OAuth Google
- **Cause 1** : `electron-builder` exige `"homepage"` dans `desktop/package.json` pour le paquet `.deb`.
- **Cause 2** : Avec `sandbox: true`, `preload.js` ne peut importer que `'electron'` (pas `require('./package.json')`).
- **Cause 3** : Google OAuth bloque le User-Agent contenant `Electron/...` (`disallowed_useragent`) et Firebase Auth ne fonctionne pas en `file://`.
- **Correction** : Serveur local `http://localhost:45731` lié à `127.0.0.1`, suppression de `Electron/x.y.z` du User-Agent de session, `"homepage"` défini dans `desktop/package.json`, `preload.js` strictement minimal.

### 5. Recherche en place dans `renderManageView` — Perte de focus et d'écouteurs
- **Cause** : Reconstruire tout `renderManageView` sur chaque événement `input` provoquait des flashs/pertes d'état ; remplacer uniquement `#manage-cards-list` sans délégation cassait les boutons `[data-card-action]`.
- **Correction** : Debounce `120 ms` + mise à jour ciblée de `#manage-cards-list` + délégation d'événements unique sur `#manage-cards-list`.

### 6. Audit UI/UX, SEO & Cookies (Phase 1–4)
- **Point vert de connexion** : `#header-sync-dot` (`bg-emerald-500`) et pastille verte dans le menu profil remplacés par un statut textuel/icône sobre (suppression du rond vert).
- **Couleur d'avatar par défaut** : remplacement du violet `#7c3aed` par une teinte neutre/éditoriale (`#622013` / `#475569`).
- **Rayons concentriques** : application de `R_interne = max(R_externe / 2, R_externe - bordure - padding)` sur les conteneurs imbriqués (cartes, modales, dropdowns, bannières).
- **Origine des pop-overs/modales & timings** : `scale(0.95)` depuis l'élément déclencheur (`transform-origin` dynamique), sortie 20 % plus courte que l'entrée, stagger `30 ms` sur les listes, trajectoire courbe et étirement subtil en mouvement rapide.
- **SEO & UX manquants** : ajout de `<meta name="description">`, `<link rel="canonical">`, JSON-LD, `sitemap.xml`, `robots.txt`, lien `Aller au contenu`, recherche globale sur le tableau de bord, barre de progression de scroll, bouton `Remonter en haut`, afficher/masquer le mot de passe, `@media print`, FAQ accordéon interactive, bouton contact flottant, date de dernière mise à jour visible, conservation UTM en mémoire/session.
- **Défilement horizontal sur téléphone (iPhone / Android)** : l'ajout du bouton son (`w-11`) dans l'en-tête avec `#header-account-btn` (`max-w-[180px]`) et l'absence de `overflow-x: clip; overscroll-behavior-x: none;` sur `html`/`body`/`#app-main` faisait dépasser la largeur du viewport sur écrans 360–430 px. Corrigé par un en-tête compact responsive (`min-w-0`, `w-9 h-9` mobile, `max-w-[116px]` mobile) et `overflow-x: clip; max-width: 100%; overscroll-behavior-x: none;` (qui préserve `position: sticky`).
