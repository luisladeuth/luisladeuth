// Genera todos los SVG estáticos (assets/), la config del gráfico 3D y el README.md.
// Uso: npm run build                       (todo)
//      node scripts/build.mjs header about  (solo algunas secciones)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib/core.mjs';
import cfg from '../profile.config.mjs';
import { header } from './sections/header.mjs';
import { about } from './sections/about.mjs';
import { inventory } from './sections/inventory.mjs';
import { jukebox } from './sections/jukebox.mjs';
import { title, navButton, advancements, footer } from './sections/misc.mjs';
import { contrib3dConfig } from './sections/contrib3d.mjs';
import { readme } from './sections/readme.mjs';

const only = process.argv.slice(2);
const want = (k) => !only.length || only.includes(k);
const out = (f) => path.join(ROOT, 'assets', f);
const t0 = Date.now();

const titles = [
  { key: 'about', label: 'Sobre mí', cmd: `/summon ${cfg.username}`, icon: 'player' },
  { key: 'inventory', label: 'Inventario', cmd: '/give @s full_stack', icon: 'crafting' },
  { key: 'jukebox', label: 'Jukebox', cmd: '/playsound music.disc', icon: 'jukebox' },
  { key: 'stats', label: 'Estadísticas', cmd: '/stats query @s', icon: 'diamond' },
  { key: 'advancements', label: 'Logros', cmd: '/advancement grant @s', icon: 'gold' },
  { key: 'contact', label: 'Contacto', cmd: '/msg @s ¡hola!', icon: 'bookshelf' },
];
const buttons = [
  { label: 'Sobre mí', anchor: 'sobre-mi' },
  { label: 'Inventario', anchor: 'inventario' },
  { label: 'Jukebox', anchor: 'jukebox' },
  { label: 'Estadísticas', anchor: 'estadisticas' },
];
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');
const socials = cfg.socials.filter((s) => s.url).map((s) => ({ ...s, slug: slugify(s.label) }));

if (want('header')) header(cfg).save(out('header.svg'));
if (want('about')) about(cfg).save(out('about.svg'));
if (want('inventory')) (await inventory(cfg)).save(out('inventory.svg'));
if (want('jukebox')) jukebox(cfg).save(out('jukebox.svg'));
if (want('advancements')) advancements(cfg.advancements).save(out('advancements.svg'));
if (want('footer')) footer(cfg).save(out('footer.svg'));
if (want('titles')) for (const t of titles) for (const th of ['dark', 'light']) title(t.label, t.cmd, t.icon, th).save(out(`title-${t.key}-${th}.svg`));
if (want('buttons')) {
  for (const b of buttons) navButton(b.label).save(out(`btn-${b.anchor}.svg`));
  for (const s of socials) navButton(s.label).save(out(`social-${s.slug}.svg`));
}
if (want('contrib')) {
  fs.mkdirSync(path.join(ROOT, 'conf'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'conf', 'github-profile-3d-contrib.json'), JSON.stringify(contrib3dConfig(), null, 2));
}
if (want('readme')) fs.writeFileSync(path.join(ROOT, 'README.md'), readme(cfg, { titles, buttons, socials }));

const sizes = fs.readdirSync(path.join(ROOT, 'assets')).map((f) => [f, fs.statSync(out(f)).size]);
console.log(sizes.map(([f, s]) => `  ${f.padEnd(32)} ${(s / 1024).toFixed(1)} KB`).join('\n'));
console.log(`✓ build listo en ${Date.now() - t0} ms`);
