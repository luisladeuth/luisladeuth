// Especialidades: habitación de madera con antorchas, tocadiscos isométrico y discos en marcos de ítem.
import { Doc, n, rect, text, rng } from '../lib/core.mjs';
import { texArea, discPixels, pixelsToRects, sprite, NOTE } from '../lib/textures.mjs';
import { blockIcon } from '../lib/blocks.mjs';

const W = 1000, H = 380;
// Colores reales de las partículas de nota (cambian con el tono).
const NOTE_COLORS = ['#7ee05a', '#55c0e8', '#b070e0', '#e8c040'];

function torch(x, y) {
  const flame = sprite(['.Y.', 'YOY', '.O.'], { Y: '#ffd84a', O: '#ff8a1c' }, { scale: 4, x: x - 6, y: y - 12 });
  return `<g><rect x="${x - 130}" y="${y - 130}" width="260" height="260" fill="url(#torchGlow)" class="flk"/>${rect(x - 3, y, 6, 30, '#5e4829')}${rect(x - 3, y, 3, 30, '#7d6239')}${flame}</g>`;
}

export function jukebox(cfg) {
  const doc = new Doc(W, H, { title: `Especialidades: ${cfg.discs.map((d) => d.title).join(', ')}` });
  const floorY = H - 56;
  // pared y piso
  doc.add(texArea(doc, 'oak_planks', 0, 0, Math.ceil(W / 64), Math.ceil(floorY / 64), 4));
  doc.add(rect(0, 0, W, floorY, '#0b0710', 'opacity=".6"'));
  doc.add(texArea(doc, 'stone', 0, floorY, Math.ceil(W / 64), 1, 4));
  doc.add(rect(0, floorY, W, 64, '#000', 'opacity=".5"'), rect(0, floorY, W, 4, '#000', 'opacity=".45"'));
  doc.def('torchGlow', '<radialGradient id="torchGlow"><stop offset="0" stop-color="#ffb347" stop-opacity=".3"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>');
  doc.css('.flk{animation:flk 3s ease-in-out infinite}@keyframes flk{0%,100%{opacity:1}40%{opacity:.85}70%{opacity:.95}}');
  doc.add(torch(330, 100), torch(W - 28, 100));
  doc.def('roomVig', '<radialGradient id="roomVig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>');

  // tocadiscos
  const jx = 165, js = 190, jTop = floorY + 18 - js;
  doc.add(`<rect x="${jx - 100}" y="${floorY + 4}" width="200" height="12" fill="#000" opacity=".35"/>`);
  doc.add(blockIcon(doc, 'jukebox', jx, jTop + js / 2, js));
  const disc = discPixels(cfg.discs[0]?.color || '#55FFFF');
  doc.css('.spin{animation:spin 6s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}');
  doc.css('.hov{animation:hov 4s ease-in-out infinite}@keyframes hov{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}');
  const dS = 5, dC = 8 * dS;
  doc.add(`<g class="hov"><g transform="translate(${jx} ${jTop - 8})"><g class="spin">${pixelsToRects(disc, { scale: dS, ox: -dC, oy: -dC, overlap: 0.05 })}</g></g></g>`);
  // partículas de nota, sutiles
  doc.css('.nt{animation:nt 5s ease-out infinite;opacity:0}@keyframes nt{0%{transform:translate(0,0);opacity:0}20%{opacity:.9}100%{transform:translate(var(--dx),-120px);opacity:0}}');
  const r = rng('notes');
  for (let i = 0; i < 4; i++) {
    doc.add(`<g class="nt" style="--dx:${Math.round((r() - 0.5) * 80)}px;animation-delay:${n(i * 1.25)}s"><g transform="translate(${jx - 10 + Math.round((r() - 0.5) * 50)} ${jTop - 46})">${sprite(NOTE, { '#': NOTE_COLORS[i % NOTE_COLORS.length] }, { scale: 3.5 })}</g></g>`);
  }

  // marcos con discos
  const discs = cfg.discs.slice(0, 4);
  const fx0 = 370, fw = 120, gap = (W - fx0 - 30 - discs.length * fw) / Math.max(1, discs.length - 1);
  discs.forEach((d, i) => {
    const x = fx0 + i * (fw + gap), y = 78;
    doc.add(rect(x, y, fw, fw, '#4f3c22'), rect(x + 6, y + 6, fw - 12, fw - 12, '#7d6239'), rect(x + 6, y + 6, fw - 12, 4, '#9a7a4a'), rect(x + 12, y + 12, fw - 24, fw - 24, '#5e4027'));
    doc.add(`<rect x="${x + 4}" y="${y + fw}" width="${fw - 4}" height="8" fill="#000" opacity=".3"/>`);
    doc.add(pixelsToRects(discPixels(d.color), { scale: 4.5, ox: x + fw / 2 - 36, oy: y + fw / 2 - 36, overlap: 0.05 }));
    const cx = x + fw / 2;
    doc.add(text(doc, d.title, { x: cx, y: y + fw + 38, px: 2.5, fill: '#ffffff', anchor: 'middle' }));
    doc.add(text(doc, d.subtitle, { x: cx, y: y + fw + 64, px: 1.8, fill: '#AAAAAA', anchor: 'middle' }));
  });
  doc.add(`<rect width="${W}" height="${H}" fill="url(#roomVig)"/>`);
  return doc;
}
