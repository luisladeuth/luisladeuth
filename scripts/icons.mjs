// Descarga iconos de https://skillicons.dev a /icons.  Uso: npm run icons -- react vue rust
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib/core.mjs';
import config from '../profile.config.mjs';

const fromConfig = [
  ...config.inventory.flatMap((r) => r.items.map(([id]) => id)),
  ...config.hotbar.map(([id]) => id),
  ...config.crafting.grid.filter(Boolean),
];
const ids = [...new Set(process.argv.slice(2).length ? process.argv.slice(2) : fromConfig)];
fs.mkdirSync(path.join(ROOT, 'icons'), { recursive: true });
for (const id of ids) {
  const file = path.join(ROOT, 'icons', `${id}.svg`);
  if (fs.existsSync(file) && !process.argv.includes('--force')) continue;
  const res = await fetch(`https://skillicons.dev/icons?i=${encodeURIComponent(id)}`);
  const body = await res.text();
  if (!res.ok || !body.includes('<svg') || body.length < 300) { console.error(`✗ ${id} (no existe en skillicons.dev)`); continue; }
  fs.writeFileSync(file, body);
  console.log(`✓ ${id}`);
}
