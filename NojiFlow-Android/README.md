# Momiji FlashCard pour Android

> **Source unique.** L'app se modifie uniquement dans `index.html` à la racine du dépôt (avec `manifest.webmanifest`, `sw.js`, `icons/`, `assets/icon.png` et `capacitor.config.json`). Le dossier `www/`, `capacitor.config.json` et `assets/` de ce dossier sont des copies générées par `npm run sync-www` (lancé automatiquement par les autres commandes) et ne sont pas suivis par git : ne les modifiez pas.

Trois façons de l'obtenir, de la plus simple à la plus complète. Les trois sont gratuites.

## Option A : installer depuis Chrome (la plus simple, 2 minutes)

1. Lancez `npm run sync-www`, puis mettez le contenu du dossier `www/` en ligne sur un hébergement HTTPS gratuit (Cloudflare Pages ou Firebase Hosting).
2. Dans la console Firebase → Authentication → Paramètres → Domaines autorisés, ajoutez l'adresse du site.
3. Sur le téléphone, ouvrez l'adresse dans Chrome → menu ⋮ → « Installer l'application ».

L'app s'installe avec son icône, s'ouvre en plein écran et fonctionne hors ligne. La connexion Google marche dans ce mode.

## Option B : fichier APK compilé gratuitement dans le cloud (sans ordinateur Android)

1. Dans le dépôt GitHub, onglet **Actions** → « Compiler l'APK Android » → **Run workflow**. Comptez 5 à 10 minutes.
2. Quand c'est terminé, ouvrez l'exécution et téléchargez l'artefact **MomijiFlashCard-apk** (un zip contenant `app-debug.apk`).
3. Copiez l'APK sur le téléphone et ouvrez-le. Android demande d'autoriser l'installation depuis cette source : acceptez.

## Option C : compiler sur votre ordinateur (Windows, Mac ou Linux)

Installez Node.js 20+ et Android Studio (gratuit), puis :

```bash
npm install
npm run android:add
npm run icons
npm run android:sync
npm run android:open     # ouvre Android Studio, puis bouton « Run »
```

## Connexion Google dans l'APK

La fenêtre de connexion Google de Firebase ne fonctionne pas dans une app Android native. Le code utilise donc le plugin `@capacitor-firebase/authentication`, qui demande une configuration :

1. Console Firebase → Paramètres du projet → Ajouter une application Android, avec l'identifiant `com.nojiflow.app` et l'empreinte SHA-1 de votre clé de signature.
2. Téléchargez `google-services.json`. Avec l'option B, copiez son contenu dans un secret GitHub nommé `GOOGLE_SERVICES_JSON` (Settings → Secrets and variables → Actions). Avec l'option C, placez le fichier dans `android/app/`.
3. Attention : l'APK compilé dans le cloud est signé avec une clé de test différente à chaque compilation, donc son SHA-1 change. Sans configuration supplémentaire, utilisez la connexion par e-mail et mot de passe dans l'APK, ou l'option A pour Google.

## Génération IA

Votre Worker Cloudflare doit autoriser l'origine `https://localhost` (celle d'une app Capacitor Android) ainsi que celle de votre site dans ses en-têtes CORS.

## Publier sur le Play Store

Un compte développeur Google coûte 25 $ une seule fois. Il faut alors compiler un APK ou AAB signé en mode release depuis Android Studio.
