// Cabecera: panorama realista al atardecer (cielo, sol, nubes con volumen, montañas de bloques con niebla) + logo de piedra.
import { Doc, rng, n, rect, text, glyphCells, ADV } from '../lib/core.mjs';
import { texArea, pat, pixelsToRects } from '../lib/textures.mjs';

const W = 1000, H = 420;
const FOG = '#d9a789'; // color de niebla cerca del horizonte

function sky(doc) {
  doc.def('sky', `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#0e1a36"/><stop offset=".3" stop-color="#22396a"/><stop offset=".55" stop-color="#5a6a9c"/>
<stop offset=".72" stop-color="#b98a8a"/><stop offset=".85" stop-color="${FOG}"/><stop offset="1" stop-color="#f0c08e"/></linearGradient>`);
  doc.def('sunGlow', '<radialGradient id="sunGlow"><stop offset="0" stop-color="#fff1c4" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd08a" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/></radialGradient>');
  const r = rng('stars');
  let stars = '';
  for (let i = 0; i < 26; i++) stars += rect(Math.floor(r() * W / 3) * 3, Math.floor(r() * 90 / 3) * 3, 3, 3, '#ffffff', `opacity="${n(0.15 + r() * 0.35)}"`);
  return `<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}
<circle cx="780" cy="250" r="230" fill="url(#sunGlow)"/>
<rect x="752" y="222" width="56" height="56" fill="#fff4cf"/><rect x="760" y="230" width="40" height="40" fill="#ffffff"/>`;
}

/** Nubes de Minecraft: placas planas con cara inferior más oscura, desplazándose lentamente. */
function clouds(doc) {
  doc.css('.cl{animation:cl linear infinite}@keyframes cl{from{transform:translateX(-500px)}to{transform:translateX(1100px)}}');
  const r = rng('clouds');
  let out = '';
  for (let i = 0; i < 5; i++) {
    const y = 60 + i * 34 + Math.floor(r() * 16), dur = 140 + r() * 80;
    const cell = 22 - i * 2, thick = Math.max(5, 9 - i);
    let shape = '';
    for (let k = 0; k < 5 + Math.floor(r() * 5); k++) {
      const cx = Math.floor(r() * 9) * cell, cy = Math.floor(r() * 2) * cell * 0.5;
      const w = (2 + Math.floor(r() * 4)) * cell;
      shape += rect(cx, cy, w, cell * 0.5, '#fff4ee') + rect(cx, cy + cell * 0.5, w, thick, '#d8c2c6');
    }
    out += `<g class="cl" style="animation-duration:${n(dur)}s;animation-delay:-${n(r() * dur)}s"><g transform="translate(0 ${y})" opacity="${n(0.5 + r() * 0.25)}">${shape}</g></g>`;
  }
  return out;
}

/**
 * Capa de terreno lateral hecha de bloques texturizados. La niebla se aplica pintando la misma silueta encima.
 */
function terrain(doc, { seed, B, base, amp, fog, trees = [], smooth = 0.5 }) {
  const r = rng(seed);
  const cols = Math.ceil(W / B) + 1;
  const hs = [];
  let h = amp / 2, v = 0;
  for (let c = 0; c < cols; c++) {
    v = v * smooth + (r() - 0.5) * 2.2;
    h = Math.max(0, Math.min(amp, h + v));
    hs.push(Math.round(h));
  }
  let out = '', d = `M0 ${H}`;
  const s = B / 16;
  for (let c = 0; c < cols; c++) {
    const top = base - hs[c] * B;
    const rowsLeft = Math.ceil((H - top) / B);
    out += texArea(doc, 'grass_side', c * B, top, 1, 1, s);
    out += texArea(doc, 'dirt', c * B, top + B, 1, 2, s);
    if (rowsLeft > 3) out += texArea(doc, 'stone', c * B, top + 3 * B, 1, rowsLeft - 3, s);
    // oclusión ambiental: sombra donde la columna vecina es más alta
    if (c > 0 && hs[c - 1] > hs[c]) out += `<rect x="${c * B}" y="${top}" width="${n(B * 0.35)}" height="${B * 3}" fill="url(#aoL)"/>`;
    d += `V${top}H${(c + 1) * B}`;
  }
  for (const c of trees) {
    if (c >= cols) continue;
    const top = base - hs[c] * B;
    out += texArea(doc, 'oak_log', c * B, top - 3 * B, 1, 3, s);
    out += texArea(doc, 'leaves', (c - 2) * B, top - 5 * B, 5, 2, s);
    out += texArea(doc, 'leaves', (c - 1) * B, top - 6 * B, 3, 1, s);
    out += `<rect x="${(c - 2) * B}" y="${top - 4 * B}" width="${5 * B}" height="${B * 0.3}" fill="#000" opacity=".18"/>`;
    d += `M${(c - 2) * B} ${top - 3 * B}h${5 * B}v${-2 * B}h${-B}v${-B}h${-3 * B}v${B}h${-B}z`;
  }
  d += `V${H}Z`;
  return `<g>${out}${fog > 0 ? `<path d="${d}" fill="${FOG}" opacity="${fog}"/>` : ''}</g>`;
}

function logo(doc, word, cy) {
  const c = 11; // tamaño de celda (bloque) del logo
  const cells = new Set();
  [...word].forEach((ch, i) => {
    for (const [x, y] of glyphCells(ch)) {
      cells.add(`${i * (ADV + 1) + x},${y}`);
      cells.add(`${i * (ADV + 1) + x + 1},${y}`); // trazo grueso
    }
  });
  const list = [...cells].map((k) => k.split(',').map(Number));
  const minX = Math.min(...list.map((p) => p[0])), maxX = Math.max(...list.map((p) => p[0]));
  const minY = Math.min(...list.map((p) => p[1])), maxY = Math.max(...list.map((p) => p[1]));
  const wCells = maxX - minX + 1, hCells = maxY - minY + 1;
  const ox = (W - wCells * c) / 2 - minX * c, oy = cy - (hCells * c) / 2 - minY * c;
  const has = (x, y) => cells.has(`${x},${y}`);
  const depth = c * 0.9;
  let outline = '', sideClip = '', faceClip = '', bevel = '';
  for (const [x, y] of list) {
    const X = ox + x * c, Y = oy + y * c;
    outline += rect(X - 3, Y - 3, c + 6, c + 6 + depth, '#000');
    sideClip += rect(X, Y + depth * 0.3, c + 0.3, c + depth * 0.7 + 0.3, '#fff');
    faceClip += rect(X, Y, c + 0.3, c + 0.3, '#fff');
    if (!has(x, y - 1)) bevel += rect(X, Y, c, 2.5, '#ffffff', 'opacity=".5"');
    if (!has(x - 1, y)) bevel += rect(X, Y, 2.5, c, '#ffffff', 'opacity=".25"');
    if (!has(x, y + 1)) bevel += rect(X, Y + c - 2.5, c, 2.5, '#000', 'opacity=".35"');
    if (!has(x + 1, y)) bevel += rect(X + c - 2.5, Y, 2.5, c, '#000', 'opacity=".25"');
  }
  doc.def('logoClip', `<clipPath id="logoClip">${faceClip}</clipPath>`);
  doc.def('logoSide', `<clipPath id="logoSide">${sideClip}</clipPath>`);
  doc.def('logoGrad', '<linearGradient id="logoGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>');
  doc.def('shine', '<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>');
  doc.css('.shine{animation:shine 9s ease-in-out infinite}@keyframes shine{0%{transform:translateX(-300px) skewX(-25deg)}40%,100%{transform:translateX(1150px) skewX(-25deg)}}');
  pat(doc, 'stone');
  const bx = ox + minX * c, by = oy + minY * c, bw = wCells * c, bh = hCells * c;
  const stoneFill = (y0, extra) => texArea(doc, 'stone', bx - 10, y0, Math.ceil((bw + 20) / 44), Math.ceil((bh + depth + 20) / 44), 44 / 16, extra);
  const side = `<g clip-path="url(#logoSide)">${stoneFill(by - 10)}<rect x="${bx}" y="${by}" width="${bw}" height="${bh + depth}" fill="#000" opacity=".55"/></g>`;
  const face = `<g clip-path="url(#logoClip)">${stoneFill(by - 10)}<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="url(#logoGrad)"/><rect class="shine" x="0" y="${by - 10}" width="140" height="${bh + 20}" fill="url(#shine)"/></g>`;
  return { svg: `<g>${outline}${side}${face}${bevel}</g>`, bottom: by + bh + depth };
}

export function header(cfg) {
  const doc = new Doc(W, H, { title: `${cfg.logo} — ${cfg.tagline}` });
  doc.def('aoL', '<linearGradient id="aoL" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>');
  doc.add(sky(doc), clouds(doc));
  doc.add(terrain(doc, { seed: 'far', B: 10, base: 330, amp: 9, fog: 0.72, smooth: 0.75 }));
  doc.add(terrain(doc, { seed: 'mid', B: 18, base: 380, amp: 3, fog: 0.42, trees: [4, 52] }));
  doc.add(terrain(doc, { seed: 'near', B: 32, base: 400, amp: 1, fog: 0, trees: [1, 30], smooth: 0.3 }));
  // luz cálida del atardecer y viñeta suave
  doc.def('warm', '<linearGradient id="warm" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffb070" stop-opacity=".18"/><stop offset=".6" stop-color="#ffb070" stop-opacity="0"/></linearGradient>');
  doc.def('vig', '<radialGradient id="vig" cx=".5" cy=".45" r=".8"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>');
  doc.def('shade', '<linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".35" stop-color="#000" stop-opacity="0"/></linearGradient>');
  doc.add(`<rect width="${W}" height="${H}" fill="url(#warm)"/><rect width="${W}" height="${H}" fill="url(#shade)"/><rect width="${W}" height="${H}" fill="url(#vig)"/>`);
  const L = logo(doc, cfg.logo, 122);
  doc.add(L.svg);
  if (cfg.tagline) doc.add(text(doc, cfg.tagline, { x: W / 2, y: L.bottom + 36, px: 2.5, fill: '#F2F2F2', anchor: 'middle', spacing: 1 }));
  return doc;
}
