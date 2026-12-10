// Jukebox: habitación de madera con antorchas, tocadiscos isométrico, notas musicales y discos en marcos.
import { Doc, n, rect, text, rng, textWidth } from '../lib/core.mjs';
import { texArea, discPixels, pixelsToRects, sprite, NOTE } from '../lib/textures.mjs';
import { blockIcon } from '../lib/blocks.mjs';

const W = 1000, H = 400;
const RAINBOW = ['#FF5555', '#FFAA00', '#FFFF55', '#55FF55', '#55FFFF', '#5555FF', '#FF55FF'];

function torch(doc, x, y) {
  const flame = sprite(['.Y.', 'YOY', '.O.'], { Y: '#ffd84a', O: '#ff8a1c' }, { scale: 4, x: x - 6, y: y - 12 });
  return `<g><rect x="${x - 120}" y="${y - 120}" width="240" height="240" fill="url(#torchGlow)" class="flk"/>${rect(x - 3, y, 6, 30, '#6b5232')}${rect(x - 3, y, 3, 30, '#8a6a3e')}${flame}</g>`;
}

export function jukebox(cfg) {
  const doc = new Doc(W, H, { title: `Jukebox — Sonando: ${cfg.nowPlaying}` });
  const floorY = H - 64;
  // pared y piso
  doc.add(texArea(doc, 'oak_planks', 0, 0, Math.ceil(W / 64), Math.ceil(floorY / 64), 4));
  doc.add(rect(0, 0, W, floorY, '#0b0710', 'opacity=".62"'));
  doc.add(texArea(doc, 'stone', 0, floorY, Math.ceil(W / 64), 1, 4));
  doc.add(rect(0, floorY, W, 64, '#000', 'opacity=".55"'), rect(0, floorY, W, 4, '#000', 'opacity=".5"'));
  doc.def('torchGlow', '<radialGradient id="torchGlow"><stop offset="0" stop-color="#ffb347" stop-opacity=".35"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>');
  doc.css('.flk{animation:flk 2.2s steps(4) infinite}@keyframes flk{0%,100%{opacity:1}30%{opacity:.8}60%{opacity:.95}80%{opacity:.75}}');
  doc.add(torch(doc, 330, 110), torch(doc, W - 30, 110));

  // jukebox
  const jx = 165, js = 190, jTop = floorY + 22 - js;
  doc.add(`<rect x="${jx - 100}" y="${floorY + 6}" width="200" height="14" fill="#000" opacity=".35"/>`);
  doc.add(blockIcon(doc, 'jukebox', jx, jTop + js / 2, js));
  // disco girando sobre el tocadiscos
  const disc = discPixels(cfg.discs[0]?.color || '#55FFFF');
  doc.css('.spin{animation:spin 4s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}');
  doc.css('.hov{animation:hov 3s ease-in-out infinite}@keyframes hov{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}');
  const dS = 5, dC = 8 * dS;
  doc.add(`<g class="hov"><g transform="translate(${jx} ${jTop - 6})"><g class="spin">${pixelsToRects(disc, { scale: dS, ox: -dC, oy: -dC, overlap: 0.05 })}</g></g></g>`);
  // notas musicales flotando
  doc.css('.nt{animation:nt 3.6s ease-out infinite;opacity:0}@keyframes nt{0%{transform:translate(0,0);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx),-150px);opacity:0}}');
  const r = rng('notes');
  for (let i = 0; i < 7; i++) {
    const col = RAINBOW[i % RAINBOW.length];
    doc.add(`<g class="nt" style="--dx:${Math.round((r() - 0.5) * 120)}px;animation-delay:${n(i * 0.52)}s"><g transform="translate(${jx - 10 + Math.round((r() - 0.5) * 60)} ${jTop - 40})">${sprite(NOTE, { '#': col }, { scale: 4 })}</g></g>`);
  }

  // marcos con discos
  const discs = cfg.discs.slice(0, 4);
  const fx0 = 370, fw = 120, gap = (W - fx0 - 30 - discs.length * fw) / Math.max(1, discs.length - 1);
  doc.css('.rot{animation:rot 12s steps(1) infinite}@keyframes rot{0%,70%{transform:rotate(0)}70.01%,85%{transform:rotate(45deg)}85.01%,100%{transform:rotate(90deg)}}');
  discs.forEach((d, i) => {
    const x = fx0 + i * (fw + gap), y = 70;
    doc.add(rect(x, y, fw, fw, '#5a3d22'), rect(x + 6, y + 6, fw - 12, fw - 12, '#8a5a3a'), rect(x + 6, y + 6, fw - 12, 4, '#a8744d'), rect(x + 12, y + 12, fw - 24, fw - 24, '#704626'));
    doc.add(`<g transform="translate(${x + fw / 2} ${y + fw / 2})"><g class="rot" style="animation-delay:-${i * 3}s">${pixelsToRects(discPixels(d.color), { scale: 4.5, ox: -36, oy: -36, overlap: 0.05 })}</g></g>`);
    const cx = x + fw / 2;
    doc.add(text(doc, d.title, { x: cx, y: y + fw + 34, px: 2, fill: '#ffffff', anchor: 'middle' }));
    doc.add(text(doc, d.subtitle, { x: cx, y: y + fw + 60, px: 1.6, fill: '#AAAAAA', anchor: 'middle' }));
    doc.add(text(doc, 'Disco de música', { x: cx, y: y + fw + 82, px: 1.5, fill: d.color, anchor: 'middle' }));
  });

  // "Sonando:" con arcoíris como en la barra de acción
  const msg = `Sonando: ${cfg.nowPlaying}`;
  const kf = RAINBOW.map((c, i) => `${n((i / RAINBOW.length) * 100)}%{fill:${c}}`).join('') + `100%{fill:${RAINBOW[0]}}`;
  doc.css(`.rb .fg{animation:rb 3.5s linear infinite}@keyframes rb{${kf}}`);
  const mx = (fx0 + W - 30) / 2;
  const mw = textWidth(msg, 2.5) + 30;
  doc.add(rect(mx - mw / 2, floorY + 14, mw, 36, '#000', 'opacity=".35"'));
  doc.add(text(doc, msg, { x: mx, y: floorY + 41, px: 2.5, fill: '#55FF55', shadow: '#152a15', anchor: 'middle', cls: 'rb' }));
  return doc;
}
