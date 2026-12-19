// Ajoute les variantes sombre et teintée (iOS 18+, mode transparent d'iOS 26) à l'icône générée par capacitor-assets.
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const set = join('ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset');
const light = 'AppIcon-512@2x.png';
if (!existsSync(join(set, light))) {
  console.warn(`Icône claire introuvable (${join(set, light)}) : variantes ignorées.`);
  process.exit(0);
}
for (const f of ['AppIcon-dark.png', 'AppIcon-tinted.png']) copyFileSync(join('native', 'ios', 'AppIcon', f), join(set, f));

const icon = (filename, value) => ({
  ...(value ? { appearances: [{ appearance: 'luminosity', value }] } : {}),
  filename,
  idiom: 'universal',
  platform: 'ios',
  size: '1024x1024',
});
writeFileSync(
  join(set, 'Contents.json'),
  JSON.stringify({ images: [icon(light), icon('AppIcon-dark.png', 'dark'), icon('AppIcon-tinted.png', 'tinted')], info: { author: 'xcode', version: 1 } }, null, 2)
);
console.log('Icône iOS : variantes sombre et teintée ajoutées.');
