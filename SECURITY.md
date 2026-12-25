# Politique de sécurité — Momiji FlashCard

## Versions prises en charge

Seule la dernière version publiée sur la branche `main` (Web, iOS, iPadOS, Android et Desktop) bénéficie de correctifs de sécurité.

| Version | Prise en charge |
| --- | --- |
| `1.4.x` (`main`) | Oui |
| `< 1.4.0` | Non |

## Signaler une vulnérabilité

Si vous découvrez une faille de sécurité dans Momiji FlashCard (application web, règles Firestore/Storage, application Electron ou extensions mobiles), **ne créez pas d'issue publique**.

Utilisez le signalement privé GitHub activé sur ce dépôt :

1. Rendez-vous dans l'onglet **Security → Advisories** du dépôt.
2. Cliquez sur **Report a vulnerability** : [Signaler une vulnérabilité en privé](https://github.com/Striploos/momiji-flashcard/security/advisories/new).
3. Décrivez les étapes de reproduction, l'impact estimé et, si possible, une piste de correction.

### Délais de prise en charge
- Accusé de réception : sous **72 heures**.
- Évaluation et plan de correction : sous **7 jours ouvrés**.
- Publication du correctif et divulgation coordonnée après déploiement.

## Architecture et garanties de sécurité

- **Clé Firebase Web (`firebaseConfig.apiKey`)** : conformément à la documentation officielle Firebase, cette clé est un identifiant public de projet destiné au client navigateur/mobile. La sécurité des données repose exclusivement sur l'authentification Firebase, les règles strictes [firestore.rules](firestore.rules) et [storage.rules](storage.rules), ainsi que les restrictions de référents/API côté Google Cloud.
- **Stockage des médias** : aucun bucket n'est exposé en écriture publique ; chaque utilisateur authentifié n'accède qu'à ses propres chemins (`users/{uid}/...`).
- **Application Desktop (Electron)** : `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, serveur local limité à `127.0.0.1` avec prévention de traversée de répertoire, et blocage des navigations non autorisées (`will-navigate` / `setWindowOpenHandler`).
- **Analyse continue** : CodeQL (`javascript-typescript` et `actions`), Dependabot (alertes, correctifs de sécurité et mises à jour hebdomadaires), Secret Scanning avec Push Protection, et pipeline CI Qualité & Sécurité.
- **RGPD & effacement** : voir [privacy.html](privacy.html).
