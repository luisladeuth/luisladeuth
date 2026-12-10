// Títulos de sección, botones, logros (toasts) y pie de página.
import { Doc, n, rect, text, rng, textWidth, mcShadow } from '../lib/core.mjs';
import { texArea, pixelsToRects, sprite } from '../lib/textures.mjs';
import { blockIcon, playerHead } from '../lib/blocks.mjs';
import { button, MC } from '../lib/ui.mjs';

/* ------------------------------------------------------------ títulos */
export function title(label, command, icon, theme = 'dark') {
  const W = 1000, H = 76;
  const doc = new Doc(W, H, { title: label });
  const dark = theme === 'dark';
  const fg = dark ? '#FFFFFF' : '#24292f', sh = dark ? '#3f3f3f' : false;
  doc.add(icon === 'player' ? playerHead(30, 6, 48) : blockIcon(doc, icon, 30, 30, 48));
  doc.add(text(doc, label, { x: 70, y: 44, px: 4, fill: fg, shadow: sh }));
  const cw = textWidth(command, 2) + 24;
  doc.add(rect(W - cw, 16, cw, 32, '#000', `opacity="${dark ? 0.45 : 0.75}"`));
  doc.add(text(doc, command, { x: W - cw + 12, y: 39, px: 2, fill: '#e0e0e0', shadow: '#383838' }));
  doc.css('.cur{animation:cur 1s steps(1) infinite}@keyframes cur{50%{opacity:0}}');
  doc.add(rect(W - 12, 37, 10, 2, '#e0e0e0', 'class="cur"'));
  // franja de pasto/tierra que se desvanece
  const r = rng(`line${label}`);
  let strip = '';
  const greens = ['#5f9e35', '#6bb33d', '#58902f', '#7cc24c'], dirts = ['#86603f', '#79563a', '#966c49', '#6b4a31'];
  for (let x = 0; x < W * 0.8; x += 6) {
    strip += rect(x, 62, 6, 4, greens[Math.floor(r() * 4)]) + rect(x, 66, 6, 4, r() < 0.3 ? greens[3] : dirts[Math.floor(r() * 4)]) + rect(x, 70, 6, 4, dirts[Math.floor(r() * 4)]);
  }
  doc.def('fade', '<linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>');
  doc.def('fadeM', `<mask id="fadeM"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>`);
  doc.add(`<g mask="url(#fadeM)">${strip}</g>`);
  return doc;
}

/* ------------------------------------------------------------ botones */
export function navButton(label, { w = 300, h = 60, selected = false } = {}) {
  const doc = new Doc(w, h, { title: label });
  doc.add(button(doc, 0, 0, w, h, label, { g: 3, px: 3, selected }));
  return doc;
}

/* ------------------------------------------------------------ logros */
export function advancements(list) {
  const cols = 3, tw = 324, th = 88, gx = 14, gy = 14;
  const rows = Math.ceil(list.length / cols);
  const W = cols * tw + (cols - 1) * gx, H = rows * th + (rows - 1) * gy;
  const doc = new Doc(W, H, { title: 'Logros' });
  doc.css('.toast{animation:toast .6s cubic-bezier(.2,.9,.3,1.2) backwards}@keyframes toast{from{transform:translateX(60px);opacity:0}}');
  list.forEach((a, i) => {
    const x = (i % cols) * (tw + gx), y = Math.floor(i / cols) * (th + gy);
    const ch = a.type === 'challenge';
    const head = ch ? '¡Desafío completado!' : '¡Logro conseguido!';
    const hc = ch ? MC.purple : MC.yellow;
    doc.add(`<g class="toast" style="animation-delay:${n(0.25 + i * 0.35)}s">`,
      rect(x + 2, y, tw - 4, th, '#000'), rect(x, y + 2, tw, th - 4, '#000'),
      rect(x + 2, y + 2, tw - 4, th - 4, '#212121'), rect(x + 4, y + 4, tw - 8, th - 8, ch ? '#2a1a33' : '#2b2b2b'),
      rect(x + 4, y + 4, tw - 8, 2, '#5a5a5a'),
      // marco del icono
      rect(x + 14, y + 16, 56, 56, ch ? '#5b2a6e' : '#6b5a2a'), rect(x + 17, y + 19, 50, 50, ch ? '#3b1a48' : '#3f3520'),
      blockIcon(doc, a.icon, x + 42, y + 44, 38),
      text(doc, head, { x: x + 84, y: y + 30, px: 2, fill: hc }),
      text(doc, a.title, { x: x + 84, y: y + 54, px: Math.min(2.2, (tw - 96) / (textWidth(a.title, 1) + 1)), fill: '#fff' }),
      text(doc, a.desc, { x: x + 84, y: y + 75, px: Math.min(1.7, (tw - 96) / (textWidth(a.desc, 1) + 1)), fill: MC.gray }),
      '</g>');
  });
  return doc;
}

/* ------------------------------------------------------------ pie */
function creeper() {
  const G = ['#3fa63a', '#5bc44f', '#2d7f2a', '#8fd982', '#4cb144'];
  const r = rng('creeper');
  const g = () => G[Math.floor(r() * G.length)];
  const head = Array.from({ length: 8 }, (_, y) => Array.from({ length: 8 }, (_, x) => {
    if ((y === 2 || y === 3) && (x === 1 || x === 2 || x === 5 || x === 6)) return '#111';
    if (y === 4 && (x === 3 || x === 4)) return '#111';
    if ((y === 5 || y === 6) && x >= 2 && x <= 5) return '#111';
    if (y === 7 && (x === 2 || x === 5)) return '#111';
    return g();
  }));
  const body = Array.from({ length: 12 }, () => Array.from({ length: 8 }, () => g()));
  const leg = Array.from({ length: 6 }, () => Array.from({ length: 4 }, () => g()));
  const s = 3.5;
  return `<g class="hiss">${pixelsToRects(head, { scale: s })}${pixelsToRects(body, { scale: s, oy: 8 * s })}<g class="lgA">${pixelsToRects(leg, { scale: s, oy: 20 * s })}</g><g class="lgB">${pixelsToRects(leg, { scale: s, ox: 4 * s, oy: 20 * s })}</g></g>`;
}

export function footer(cfg) {
  const W = 1000, B = 40, s = B / 16, sky = 110, H = sky + B * 5;
  const doc = new Doc(W, H, { title: '¡Gracias por visitar!' });
  const cols = W / B, r = rng('foot');
  const layers = ['grass_side', 'dirt', 'stone', 'deepslate', 'bedrock'];
  const ores = { stone: ['coal_ore', 'iron_ore', 'gold_ore', 'redstone_ore', 'lapis_ore'], deepslate: ['deep_diamond_ore', 'deep_gold_ore', 'deep_redstone_ore'] };
  layers.forEach((L, row) => {
    for (let c = 0; c < cols; c++) {
      let tex = L;
      if (ores[L] && r() < 0.16) tex = ores[L][Math.floor(r() * ores[L].length)];
      if (L === 'dirt' && r() < 0.15) tex = 'stone';
      doc.add(texArea(doc, tex, c * B, sky + row * B, 1, 1, s));
    }
  });
  doc.def('depth', `<linearGradient id="depth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient>`);
  doc.add(`<rect x="0" y="${sky + B}" width="${W}" height="${B * 4}" fill="url(#depth)"/>`);
  // creeper caminando
  doc.css(`.walk{animation:walk 26s linear infinite}@keyframes walk{from{transform:translateX(-60px)}to{transform:translateX(${W + 20}px)}}
.lgA{animation:lg .5s steps(1) infinite}.lgB{animation:lg .5s steps(1) infinite reverse}@keyframes lg{0%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.hiss{animation:hiss 26s steps(1) infinite}@keyframes hiss{0%,48%{filter:none}49%{filter:brightness(2.6)}50%{filter:none}51%{filter:brightness(2.6)}52%,100%{filter:none}}`);
  doc.add(`<g class="walk"><g transform="translate(0 ${sky - 26 * 3.5})">${creeper()}</g></g>`);
  doc.add(text(doc, '¡Gracias por visitar!', { x: W / 2, y: sky + B * 2 + 12, px: 4, fill: '#ffffff', anchor: 'middle' }));
  doc.add(text(doc, '¡Deja una ★ si te gustó algún repo!', { x: W / 2, y: sky + B * 3 + 10, px: 2.5, fill: MC.yellow, anchor: 'middle' }));
  doc.add(text(doc, `© ${new Date().getFullYear()} ${cfg.username} · hecho con bloques y ❤`, { x: W / 2, y: sky + B * 4 + 26, px: 2, fill: '#bbbbbb', anchor: 'middle' }));
  return doc;
}
