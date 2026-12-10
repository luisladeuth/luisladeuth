// Estadísticas en vivo con estilo de la pantalla "Estadísticas" de Minecraft.
// En GitHub Actions usa GraphQL con GITHUB_TOKEN. En local funciona sin token (API REST + calendario público).
// Uso: node scripts/stats.mjs [--out dist/stats.svg]
import fs from 'node:fs';
import path from 'node:path';
import { Doc, ROOT, n, rect, text, textWidth } from './lib/core.mjs';
import { texArea } from './lib/textures.mjs';
import { blockIcon, playerHead } from './lib/blocks.mjs';
import { MC } from './lib/ui.mjs';
import cfg from '../profile.config.mjs';

const USER = process.env.GH_USER || cfg.username;
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const outArg = process.argv.indexOf('--out');
const OUT = path.resolve(ROOT, outArg > -1 ? process.argv[outArg + 1] : 'dist/stats.svg');

async function gh(url, opts = {}) {
  const res = await fetch(url.startsWith('http') ? url : `https://api.github.com${url}`, {
    ...opts,
    headers: { 'User-Agent': 'mc-profile', Accept: 'application/vnd.github+json', ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}), ...opts.headers },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

async function viaGraphQL() {
  const query = `query($login:String!){user(login:$login){
    followers{totalCount} pullRequests{totalCount} issues{totalCount}
    repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,orderBy:{field:STARGAZERS,direction:DESC}){
      totalCount nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}
    contributionsCollection{totalCommitContributions restrictedContributionsCount
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const { data, errors } = await gh('/graphql', { method: 'POST', body: JSON.stringify({ query, variables: { login: USER } }) });
  if (errors) throw new Error(JSON.stringify(errors));
  const u = data.user, cc = u.contributionsCollection;
  const langs = {};
  for (const r of u.repositories.nodes) for (const e of r.languages.edges) {
    langs[e.node.name] ??= { size: 0, color: e.node.color || '#888888' };
    langs[e.node.name].size += e.size;
  }
  return {
    total: cc.contributionCalendar.totalContributions,
    commits: cc.totalCommitContributions + cc.restrictedContributionsCount,
    prs: u.pullRequests.totalCount, issues: u.issues.totalCount,
    repos: u.repositories.totalCount, followers: u.followers.totalCount,
    stars: u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0),
    days: cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount })),
    langs,
  };
}

async function viaREST() {
  const u = await gh(`/users/${USER}`);
  const repos = (await gh(`/users/${USER}/repos?per_page=100&type=owner`)).filter((r) => !r.fork);
  const langs = {};
  for (const r of repos.slice(0, 30)) {
    const l = await gh(r.languages_url).catch(() => ({}));
    for (const [name, size] of Object.entries(l)) { langs[name] ??= { size: 0, color: '#888888' }; langs[name].size += size; }
  }
  const count = (q) => gh(`/search/issues?q=${encodeURIComponent(q)}&per_page=1`).then((r) => r.total_count).catch(() => 0);
  const commits = await gh(`/search/commits?q=${encodeURIComponent(`author:${USER}`)}&per_page=1`).then((r) => r.total_count).catch(() => 0);
  // calendario público de contribuciones
  const html = await fetch(`https://github.com/users/${USER}/contributions`, { headers: { 'User-Agent': 'mc-profile' } }).then((r) => r.text()).catch(() => '');
  const tips = Object.fromEntries([...html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)].map((m) => [m[1], parseInt(m[2]) || 0]));
  const days = [...html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*id="([^"]+)"[^>]*>/g)].map((m) => ({ date: m[1], count: tips[m[2]] || 0 })).sort((a, b) => a.date.localeCompare(b.date));
  return {
    total: days.reduce((s, d) => s + d.count, 0), commits,
    prs: await count(`author:${USER} type:pr`), issues: await count(`author:${USER} type:issue`),
    repos: u.public_repos, followers: u.followers, stars: repos.reduce((s, r) => s + r.stargazers_count, 0), days, langs,
  };
}

function streaks(days) {
  let longest = 0, run = 0;
  for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  let current = 0;
  const list = [...days];
  if (list.length && list[list.length - 1].count === 0) list.pop(); // hoy aún puede no tener contribuciones
  for (let i = list.length - 1; i >= 0 && list[i].count > 0; i--) current++;
  return { current, longest };
}

/** Experiencia total necesaria para alcanzar un nivel (fórmula de Minecraft). */
const xpFor = (L) => (L <= 16 ? L * L + 6 * L : L <= 31 ? 2.5 * L * L - 40.5 * L + 360 : 4.5 * L * L - 162.5 * L + 2220);
function level(xp) {
  let L = 0;
  while (xpFor(L + 1) <= xp) L++;
  return { level: L, progress: (xp - xpFor(L)) / (xpFor(L + 1) - xpFor(L)), missing: Math.ceil(xpFor(L + 1) - xp) };
}

const fmt = (v) => v.toLocaleString('es-CO');

export function render(s) {
  const W = 1000, H = 520;
  const doc = new Doc(W, H, { title: `Estadísticas de ${USER}` });
  doc.add(texArea(doc, 'dirt', 0, 0, Math.ceil(W / 64), Math.ceil(H / 64), 4), rect(0, 0, W, H, '#0a0605', 'opacity=".78"'));
  doc.add(rect(0, 0, W, 4, '#000'), rect(0, H - 4, W, 4, '#000'), rect(0, 0, 4, H, '#000'), rect(W - 4, 0, 4, H, '#000'));
  doc.add(text(doc, 'Estadísticas', { x: W / 2, y: 44, px: 3, fill: '#fff', anchor: 'middle' }));
  const today = new Date().toISOString().slice(0, 10);
  doc.add(text(doc, `General · Lenguajes · actualizado ${today}`, { x: W / 2, y: 70, px: 1.8, fill: MC.gray, anchor: 'middle' }));
  doc.css('.ln{animation:ln .4s ease-out backwards}@keyframes ln{from{opacity:0}to{opacity:1}}');

  const st = streaks(s.days);
  const rows = [
    ['grass', 'Contribuciones (último año)', s.total],
    ['crafting', 'Commits', s.commits],
    ['emerald', 'Pull requests', s.prs],
    ['redstone', 'Issues', s.issues],
    ['bookshelf', 'Repositorios públicos', s.repos],
    ['gold', 'Estrellas recibidas', s.stars],
    ['player', 'Seguidores', s.followers],
    ['tnt', 'Racha actual / más larga', `${st.current} / ${st.longest} días`],
  ];
  const lx = 30, lw = 500, rh = 40, ry0 = 96;
  rows.forEach(([icon, label, val], i) => {
    const y = ry0 + i * rh;
    doc.add(`<g class="ln" style="animation-delay:${n(i * 0.08)}s">`,
      i % 2 ? '' : rect(lx, y, lw, rh, '#000', 'opacity=".3"'),
      icon === 'player' ? playerHead(lx + 22, y + 6, 28) : blockIcon(doc, icon, lx + 22, y + rh / 2, 28),
      text(doc, label, { x: lx + 48, y: y + 27, px: 2, fill: '#fff' }),
      text(doc, typeof val === 'number' ? fmt(val) : val, { x: lx + lw - 14, y: y + 27, px: 2, fill: MC.yellow, anchor: 'end' }),
      '</g>');
  });

  // lenguajes
  const rx = 570, rw = 400;
  doc.add(text(doc, 'Lenguajes', { x: rx, y: ry0 + 26, px: 2.5, fill: '#fff' }));
  const totalSize = Object.values(s.langs).reduce((a, b) => a + b.size, 0);
  const top = Object.entries(s.langs).sort((a, b) => b[1].size - a[1].size).slice(0, 6);
  doc.css('.bar{animation:bar 1.6s cubic-bezier(.2,.8,.2,1) backwards}@keyframes bar{from{transform:scaleX(0)}}');
  if (!top.length) {
    doc.add(text(doc, 'Aún no hay código público...', { x: rx, y: ry0 + 80, px: 2, fill: MC.gray }));
    doc.add(text(doc, '¡Hora de minar unos repos!', { x: rx, y: ry0 + 108, px: 2, fill: MC.green }));
  }
  top.forEach(([name, { size, color }], i) => {
    const y = ry0 + 52 + i * 46, pct = size / totalSize;
    doc.add(text(doc, name, { x: rx, y: y + 14, px: 2, fill: '#e0e0e0' }));
    doc.add(text(doc, `${(pct * 100).toFixed(1)}%`, { x: rx + rw, y: y + 14, px: 2, fill: MC.gray, anchor: 'end' }));
    doc.add(rect(rx - 2, y + 22, rw + 4, 14, '#000'), rect(rx, y + 24, rw, 10, '#2b2b2b'));
    doc.add(`<g class="bar" style="transform-origin:${rx}px 0;animation-delay:${n(0.3 + i * 0.12)}s">${rect(rx, y + 24, Math.max(4, rw * pct), 10, color)}${rect(rx, y + 24, Math.max(4, rw * pct), 3, '#fff', 'opacity=".3"')}</g>`);
    for (let k = 1; k < 20; k++) doc.add(rect(rx + (rw / 20) * k, y + 24, 2, 10, '#000', 'opacity=".45"'));
  });

  // barra de experiencia: nivel según contribuciones del último año
  const lv = level(s.total);
  const bx = 30, bw = W - 60, by = H - 46;
  doc.def('xpg', '<linearGradient id="xpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8ff5a"/><stop offset="1" stop-color="#3fb31c"/></linearGradient>');
  doc.add(rect(bx - 2, by - 2, bw + 4, 18, '#000'), rect(bx, by, bw, 14, '#2b2b2b'));
  doc.add(`<g class="bar" style="transform-origin:${bx}px 0;animation-delay:.4s">${rect(bx, by, Math.max(2, bw * lv.progress), 14, 'url(#xpg)')}</g>`);
  for (let k = 1; k < 18; k++) doc.add(rect(bx + (bw / 18) * k, by, 2, 14, '#000', 'opacity=".55"'));
  const L = String(lv.level);
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) doc.add(text(doc, L, { x: W / 2 + dx, y: by - 12 + dy, px: 3, fill: '#000', shadow: false, anchor: 'middle' }));
  doc.add(text(doc, L, { x: W / 2, y: by - 12, px: 3, fill: '#80FF20', shadow: false, anchor: 'middle' }));
  doc.add(text(doc, 'Nivel', { x: W / 2 - textWidth(L, 3) / 2 - 14, y: by - 14, px: 2, fill: MC.gray, anchor: 'end' }));
  doc.add(text(doc, `${fmt(lv.missing)} XP para el siguiente`, { x: W / 2 + textWidth(L, 3) / 2 + 14, y: by - 14, px: 2, fill: MC.gray }));
  return doc;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('stats.mjs')) {
  let data;
  try { data = TOKEN ? await viaGraphQL() : await viaREST(); }
  catch (e) { console.error('⚠ Falló la consulta principal, uso REST:', e.message); data = await viaREST(); }
  render(data).save(OUT);
  console.log(`✓ ${path.relative(ROOT, OUT)}  (contribuciones: ${data.total}, repos: ${data.repos})`);
}
