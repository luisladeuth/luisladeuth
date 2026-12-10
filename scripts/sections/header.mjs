// Cabecera estilo pantalla de título de Minecraft: cielo al atardecer, nubes, terreno y logo de bloques.
import { Doc, rng, mix, n, rect, text, glyphCells, ADV } from '../lib/core.mjs';
import { texArea, pat, texture, pixelsToRects } from '../lib/textures.mjs';

const W = 1000, H = 420;

function sky(doc) {
  const stops = ['#070720', '#11113a', '#1d1b55', '#33266e', '#552f7f', '#83398a', '#b44a83', '#e0687a', '#f59a74'];
  const band = 16, horizon = 340;
  const out = [];
  const count = Math.ceil(horizon / band);
  for (let i = 0; i < count; i++) {
    const t = (i / (count - 1)) * (stops.length - 1);
    const c = mix(stops[Math.floor(t)], stops[Math.min(stops.length - 1, Math.floor(t) + 1)], t % 1);
    out.push(rect(0, i * band, W, band + 1, c));
  }
  return out.join('');
}

function stars(doc) {
  const r = rng('stars');
  doc.css('.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.15}50%{opacity:1}}');
  let s = '';
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(r() * W / 3) * 3, y = Math.floor(r() * 200 / 3) * 3, z = r() < 0.2 ? 6 : 3;
    s += rect(x, y, z, z, r() < 0.15 ? '#ffe9a8' : '#ffffff', `class="tw" style="animation-delay:-${n(r() * 4)}s;animation-duration:${n(2.5 + r() * 4)}s"`);
  }
  return s;
}

function moon() {
  // luna cuadrada pixelada (8x8 texeles de 7px)
  const rows = ['LLLLLLLL', 'LLcLLLLL', 'LccLLLdL', 'LLLLLLLL', 'LLLLcLLL', 'LdLLccLL', 'LLLLLLLL', 'LLLdLLLL'];
  const pal = { L: '#eceadb', c: '#cfcdb9', d: '#bdbba6' };
  const px = rows.map((r) => [...r].map((c) => pal[c]));
  return `<g transform="translate(60 34)"><rect x="-22" y="-22" width="100" height="100" fill="#fff" opacity=".06"/><rect x="-10" y="-10" width="76" height="76" fill="#fff" opacity=".08"/>${pixelsToRects(px, { scale: 7 })}</g>`;
}

function clouds(doc) {
  doc.css('.cl{animation:cl linear infinite}@keyframes cl{from{transform:translateX(-420px)}to{transform:translateX(1100px)}}');
  const r = rng('clouds');
  let out = '';
  for (let i = 0; i < 6; i++) {
    const y = 40 + Math.floor(r() * 150), dur = 70 + r() * 60, cells = 6 + Math.floor(r() * 8);
    let shape = '';
    for (let k = 0; k < cells; k++) {
      const cx = Math.floor(r() * 8) * 24, cy = Math.floor(r() * 2) * 12;
      shape += rect(cx, cy, 48 + Math.floor(r() * 3) * 24, 12, '#ffffff');
    }
    out += `<g class="cl" style="animation-duration:${n(dur)}s;animation-delay:-${n(r() * dur)}s"><g transform="translate(0 ${y})" opacity="${n(0.12 + r() * 0.18)}">${shape}</g></g>`;
  }
  return out;
}

function hills(seed, base, top, color, step, minH, maxH) {
  const r = rng(seed);
  let d = `M0 ${H}`, h = minH + r() * (maxH - minH);
  for (let x = 0; x <= W; x += step) {
    h = Math.max(minH, Math.min(maxH, h + (Math.floor(r() * 3) - 1) * step * 0.6));
    const y = base - Math.round(h / 8) * 8;
    d += `V${y}H${x + step}`;
  }
  d += `V${H}Z`;
  return `<path d="${d}" fill="${color}"/>` + (top ? '' : '');
}

function ground(doc) {
  const B = 32, s = B / 16, cols = Math.ceil(W / B);
  const r = rng('ground');
  const heights = [];
  let h = 2;
  for (let c = 0; c < cols; c++) { if (r() < 0.25) h = Math.max(1, Math.min(3, h + (r() < 0.5 ? -1 : 1))); heights.push(h); }
  // zona central más baja para que el logo respire
  let out = '';
  const baseY = H - B; // fila inferior
  for (let c = 0; c < cols; c++) {
    for (let k = 0; k < heights[c]; k++) {
      const y = baseY - k * B;
      const tex = k === heights[c] - 1 ? 'grass_side' : 'dirt';
      out += texArea(doc, tex, c * B, y, 1, 1, s);
    }
  }
  // árboles
  for (const c of [2, 28]) {
    const topY = baseY - heights[c] * B;
    for (let k = 1; k <= 2; k++) out += texArea(doc, 'oak_log', c * B, topY - (k - 1) * B, 1, 1, s);
    out += texArea(doc, 'leaves', (c - 2) * B, topY - 3 * B, 5, 2, s);
    out += texArea(doc, 'leaves', (c - 1) * B, topY - 4 * B, 3, 1, s);
  }
  // sombreado de profundidad
  out += `<rect x="0" y="${H - 4 * B}" width="${W}" height="${4 * B}" fill="url(#gfade)"/>`;
  doc.def('gfade', '<linearGradient id="gfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>');
  return out;
}

function logo(doc, word, cy) {
  const c = 11; // tamaño de celda (bloque) del logo
  const cells = new Set();
  const chars = [...word];
  chars.forEach((ch, i) => {
    for (const [x, y] of glyphCells(ch)) {
      cells.add(`${i * (ADV + 1) + x},${y}`);
      cells.add(`${i * (ADV + 1) + x + 1},${y}`); // negrita estilo Minecraft
    }
  });
  const list = [...cells].map((k) => k.split(',').map(Number));
  const minX = Math.min(...list.map((p) => p[0])), maxX = Math.max(...list.map((p) => p[0]));
  const minY = Math.min(...list.map((p) => p[1])), maxY = Math.max(...list.map((p) => p[1]));
  const wCells = maxX - minX + 1, hCells = maxY - minY + 1;
  const ox = (W - wCells * c) / 2 - minX * c, oy = cy - (hCells * c) / 2 - minY * c;
  const has = (x, y) => cells.has(`${x},${y}`);
  const depth = c * 0.9;
  let outline = '', side = '', faceClip = '', bevel = '';
  for (const [x, y] of list) {
    const X = ox + x * c, Y = oy + y * c;
    outline += rect(X - 3, Y - 3, c + 6, c + 6 + depth, '#000');
    side += rect(X, Y + depth * 0.3, c, c + depth * 0.7, '#2e2e2e');
    faceClip += rect(X, Y, c + 0.3, c + 0.3, '#fff');
    if (!has(x, y - 1)) bevel += rect(X, Y, c, 2.5, '#ffffff', 'opacity=".55"');
    if (!has(x - 1, y)) bevel += rect(X, Y, 2.5, c, '#ffffff', 'opacity=".3"');
    if (!has(x, y + 1)) bevel += rect(X, Y + c - 2.5, c, 2.5, '#000', 'opacity=".35"');
    if (!has(x + 1, y)) bevel += rect(X + c - 2.5, Y, 2.5, c, '#000', 'opacity=".25"');
  }
  // textura del borde inferior (cara de profundidad) con piedra oscura
  doc.def('logoClip', `<clipPath id="logoClip">${faceClip}</clipPath>`);
  doc.def('logoGrad', '<linearGradient id="logoGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>');
  doc.def('shine', '<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>');
  doc.css('.shine{animation:shine 7s ease-in-out infinite}@keyframes shine{0%{transform:translateX(-300px) skewX(-25deg)}45%,100%{transform:translateX(1150px) skewX(-25deg)}}');
  pat(doc, 'stone');
  const bx = ox + minX * c, by = oy + minY * c, bw = wCells * c, bh = hCells * c;
  const face = `<g clip-path="url(#logoClip)">${texArea(doc, 'stone', bx - 10, by - 10, Math.ceil((bw + 20) / 44), Math.ceil((bh + 20) / 44), 44 / 16)}<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="url(#logoGrad)"/><rect class="shine" x="0" y="${by - 10}" width="140" height="${bh + 20}" fill="url(#shine)"/></g>`;
  return { svg: `<g>${outline}${side}${face}${bevel}</g>`, bottom: by + bh + depth, right: bx + bw, left: bx, top: by };
}

function splash(doc, list, x, y) {
  const per = 3.5, total = per * list.length;
  doc.css(`.spl{animation:spl .55s ease-in-out infinite alternate}@keyframes spl{from{transform:scale(1)}to{transform:scale(1.1)}}
.spc{opacity:0;animation:spc ${total}s infinite}@keyframes spc{0%,${n((100 / list.length) * 0.97)}%{opacity:1}${n(100 / list.length)}%,100%{opacity:0}}`);
  const items = list.map((s, i) => `<g class="spc" style="animation-delay:${n(i * per)}s${i ? '' : ';opacity:1'}">${text(doc, s, { x: 0, y: 8, px: 2.5, fill: '#FFFF00', shadow: '#3F3F00', anchor: 'middle' })}</g>`).join('');
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(-17)"><g class="spl">${items}</g></g>`;
}

export function header(cfg) {
  const doc = new Doc(W, H, { title: `${cfg.logo} — ${cfg.edition}` });
  doc.add(sky(doc), stars(doc), moon(), clouds(doc));
  doc.add(hills('h1', 360, false, '#2a1f55', 24, 40, 150), hills('h2', 380, false, '#1b1640', 32, 20, 110));
  doc.add(ground(doc));
  // viñeta
  doc.def('vig', '<radialGradient id="vig" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>');
  doc.add(`<rect width="${W}" height="${H}" fill="url(#vig)"/>`);
  const L = logo(doc, cfg.logo, 118);
  doc.add(L.svg);
  doc.add(text(doc, cfg.edition, { x: W / 2, y: L.bottom + 34, px: 2.5, fill: '#F2F2F2', anchor: 'middle', spacing: 1 }));
  doc.add(splash(doc, cfg.splashes, Math.min(W - 140, L.right - 50), L.bottom + 2));
  doc.add(text(doc, cfg.version, { x: 10, y: H - 10, px: 2, fill: '#ffffff' }));
  doc.add(text(doc, `github.com/${cfg.username}`, { x: W - 10, y: H - 10, px: 2, fill: '#ffffff', anchor: 'end' }));
  return doc;
}
