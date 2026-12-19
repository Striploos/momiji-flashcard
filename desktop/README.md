# Momiji FlashCard Desktop (Linux, macOS, Windows)

> **Source unique.** L'application bureau réutilise directement `index.html`, `icons/` et `assets/icon.png` depuis la racine du dépôt via `npm run sync-www`.

## Lancer en développement

```bash
cd desktop
npm install
npm start
```

## Compiler les installeurs

- **Linux (`.AppImage` & `.deb`)** : `npm run build:linux`
- **macOS (`.dmg` universel Apple Silicon + Intel)** : `npm run build:mac`
- **Windows (`.exe` NSIS)** : `npm run build:win`

Les installeurs multi-plateformes sont également compilés et publiés automatiquement dans GitHub Releases via le workflow `.github/workflows/desktop-release.yml`.
