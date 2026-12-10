// Inventario de habilidades: mesa de crafteo + filas por categoría + barra rápida animada.
import { Doc, n, rect, text, textWidth } from '../lib/core.mjs';
import { pixelsToRects } from '../lib/textures.mjs';
import { guiPanel, slot, tooltip, pixelIcon, image, MC } from '../lib/ui.mjs';

const g = 3, S = 18 * g; // slot = 54px
const PAD = 8 * g, LABEL = 200;

/** Ítem "Producto": ventana de navegador pixelada 16x16. */
function productPixels() {
  const K = '#1b1b2a', F = '#e6e6f0', B = '#3d7bfd', b = '#2a5fd0', R = '#ff5555', Y = '#ffff55', G = '#55ff55', L = '#8fa3c8', C = '#55ffff', P = '#ff55ff';
  const rows = [];
  for (let y = 0; y < 16; y++) {
    const row = [];
    for (let x = 0; x < 16; x++) {
      let c = null;
      if (y >= 1 && y <= 14 && x >= 0 && x <= 15) c = K;
      if (y >= 2 && y <= 13 && x >= 1 && x <= 14) c = F;
      if (y >= 2 && y <= 4 && x >= 1 && x <= 14) c = y === 4 ? b : B;
      if (y === 3 && x === 2) c = R; if (y === 3 && x === 4) c = Y; if (y === 3 && x === 6) c = G;
      if (y === 6 && x >= 3 && x <= 12) c = L;
      if (y >= 8 && y <= 11 && x >= 3 && x <= 6) c = C;
      if (y >= 8 && y <= 11 && x >= 8 && x <= 12 && y % 2 === 0) c = L;
      if (y === 11 && x >= 8 && x <= 10) c = P;
      row.push(c);
    }
    rows.push(row);
  }
  return rows;
}

const arrow = (x, y) => {
  // flecha gris del crafteo (22x15 px de GUI)
  let s = '';
  for (let i = 0; i < 7; i++) s += rect(x + (15 + i) * g, y + i * g, g, (15 - 2 * i) * g, '#8b8b8b');
  s += rect(x, y + 5 * g, 15 * g, 5 * g, '#8b8b8b');
  return s;
};

export async function inventory(cfg) {
  const rows = cfg.inventory;
  const W = PAD * 2 + LABEL + 9 * S;
  const craftH = 3 * S;
  const top = PAD + 30; // debajo del título
  const invTop = top + craftH + 52;
  const hotTop = invTop + rows.length * S + 20;
  const panelH = hotTop + S + PAD;
  const H = panelH + 96;
  const doc = new Doc(W, H, { title: 'Inventario de habilidades' });
  doc.add(guiPanel(0, 0, W, panelH, g));
  const label = (s, x, y, px = 2.2) => text(doc, s, { x, y, px, fill: MC.label, shadow: false });
  const slotsX = PAD + LABEL;

  // --- crafteo
  doc.add(label('Crafteo', PAD, PAD + 18, 3));
  cfg.crafting.lines.forEach((l, i) => doc.add(label(l, PAD, top + 28 + i * 26, 2.2)));
  [].concat(cfg.crafting.result).forEach((l, i) => doc.add(text(doc, l, { x: PAD, y: top + 34 + (cfg.crafting.lines.length + i) * 26, px: 2.2, fill: '#7a2fc4', shadow: false })));
  for (let i = 0; i < 9; i++) {
    const x = slotsX + (i % 3) * S, y = top + Math.floor(i / 3) * S;
    doc.add(slot(x, y, g));
    const id = cfg.crafting.grid[i];
    if (id) doc.add(image(await pixelIcon(id), x + g, y + g, 16 * g));
  }
  const ax = slotsX + 3 * S + 7 * g, ay = top + craftH / 2 - 7.5 * g;
  doc.add(arrow(ax, ay));
  const rx = ax + 22 * g + 8 * g, rs = 26 * g, ry = top + craftH / 2 - rs / 2;
  doc.add(slot(rx, ry, g, 26));
  const prodId = 'prod';
  doc.def(prodId, `<g id="${prodId}">${pixelsToRects(productPixels(), { scale: g, overlap: 0.02 })}</g>`);
  doc.def('glintMask', `<mask id="glintMask"><use href="#${prodId}" fill="#fff"/></mask>`);
  doc.def('glint', '<linearGradient id="glint" x1="0" y1="0" x2="1" y2="1"><stop offset=".35" stop-color="#c060ff" stop-opacity="0"/><stop offset=".5" stop-color="#d890ff" stop-opacity=".85"/><stop offset=".65" stop-color="#c060ff" stop-opacity="0"/></linearGradient>');
  doc.css('.gl{animation:gl 3s linear infinite}@keyframes gl{from{transform:translate(-60px,-60px)}to{transform:translate(60px,60px)}}');
  const ix = rx + 5 * g, iy = ry + 5 * g;
  doc.add(`<g transform="translate(${ix} ${iy})"><use href="#${prodId}"/><g mask="url(#glintMask)"><rect class="gl" x="-48" y="-48" width="144" height="144" fill="url(#glint)"/></g></g>`);
  doc.add(text(doc, '1', { x: rx + rs - 2 * g, y: ry + rs - 2 * g, px: 2, fill: '#fff', anchor: 'end' }));
  // tooltip del producto
  const ptx = rx + rs + 12, ptw = W - PAD - ptx;
  if (ptw > 170) {
    doc.add(tooltip(doc, ptx, ry - 8, ptw, 86, 2));
    doc.add(text(doc, 'Producto', { x: ptx + 12, y: ry + 20, px: 2.2, fill: MC.aqua }));
    doc.add(text(doc, 'Full Stack', { x: ptx + 12, y: ry + 44, px: 2.2, fill: MC.aqua }));
    doc.add(text(doc, 'Épico', { x: ptx + 12, y: ry + 68, px: 2, fill: MC.purple }));
  }

  // --- inventario
  doc.add(label('Inventario', PAD, invTop - 14, 3));
  for (const [r, row] of rows.entries()) {
    const y = invTop + r * S;
    doc.add(label(row.label, PAD, y + S / 2 + 9));
    for (let c = 0; c < 9; c++) {
      doc.add(slot(slotsX + c * S, y, g));
      const it = row.items[c];
      if (it) doc.add(`<g><title>${it[1]}</title>${image(await pixelIcon(it[0]), slotsX + c * S + g, y + g, 16 * g)}</g>`);
    }
  }

  // --- barra rápida con selección animada
  doc.add(label('Favoritas', PAD, hotTop + S / 2 + 9));
  const hb = cfg.hotbar.slice(0, 9);
  for (let c = 0; c < 9; c++) {
    doc.add(slot(slotsX + c * S, hotTop, g));
    if (hb[c]) doc.add(image(await pixelIcon(hb[c][0]), slotsX + c * S + g, hotTop + g, 16 * g));
  }
  const step = 1.6, dur = step * hb.length;
  const kt = hb.map((_, i) => n(i / hb.length)).join(';');
  const vals = hb.map((_, i) => `${i * S} 0`).join(';');
  const move = `<animateTransform attributeName="transform" type="translate" values="${vals}" keyTimes="${kt}" calcMode="discrete" dur="${dur}s" repeatCount="indefinite"/>`;
  const sx = slotsX - 2 * g, sy = hotTop - 2 * g, ss = S + 4 * g;
  doc.add(`<g>${move}<rect x="${sx}" y="${sy}" width="${ss}" height="${ss}" fill="none" stroke="#000" stroke-width="${g * 3}"/><rect x="${sx + g / 2}" y="${sy + g / 2}" width="${ss - g}" height="${ss - g}" fill="none" stroke="#fff" stroke-width="${g * 1.6}"/></g>`);
  // tooltip bajo el panel con el nombre del ítem seleccionado
  hb.forEach(([, name, lore], i) => {
    const w = Math.max(textWidth(name, 2.5), textWidth(lore, 2)) + 28;
    const cx = slotsX + i * S + S / 2;
    const x = Math.max(4, Math.min(W - w - 4, cx - w / 2)), y = panelH + 12;
    const last = hb.length - 1;
    const vis = i === 0 ? ['1;0', `0;${n(1 / hb.length)}`] : i === last ? ['0;1', `0;${n(i / hb.length)}`] : ['0;1;0', `0;${n(i / hb.length)};${n((i + 1) / hb.length)}`];
    doc.add(`<g opacity="${i === 0 ? 1 : 0}"><animate attributeName="opacity" values="${vis[0]}" keyTimes="${vis[1]}" calcMode="discrete" dur="${dur}s" repeatCount="indefinite"/>`,
      tooltip(doc, x, y, w, 72, 2),
      text(doc, name, { x: x + 14, y: y + 30, px: 2.5, fill: '#fff' }),
      text(doc, lore, { x: x + 14, y: y + 56, px: 2, fill: MC.blue }),
      `<path d="M${n(cx - 8)} ${y}l8 -8l8 8z" fill="#100010" opacity=".95"/>`,
      '</g>');
  });
  return doc;
}
