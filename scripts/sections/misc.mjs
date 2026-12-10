// Títulos de sección, botones y pie de página.
import { Doc, rect, text, rng } from '../lib/core.mjs';
import { texArea } from '../lib/textures.mjs';
import { blockIcon, playerHead } from '../lib/blocks.mjs';
import { button } from '../lib/ui.mjs';

/* ------------------------------------------------------------ títulos */
export function title(label, icon, theme = 'dark') {
  const W = 1000, H = 76;
  const doc = new Doc(W, H, { title: label });
  const dark = theme === 'dark';
  const fg = dark ? '#FFFFFF' : '#24292f', sh = dark ? '#3f3f3f' : false;
  doc.add(icon === 'player' ? playerHead(30, 6, 48) : blockIcon(doc, icon, 30, 30, 48));
  doc.add(text(doc, label, { x: 70, y: 44, px: 4, fill: fg, shadow: sh }));
  // franja de pasto/tierra que se desvanece hacia la derecha
  const r = rng(`line${label}`);
  let strip = '';
  const greens = ['#55852a', '#639732', '#71a73a', '#82b547'], dirts = ['#62432c', '#735036', '#855e40', '#4d3322'];
  for (let x = 0; x < W * 0.8; x += 6) {
    strip += rect(x, 62, 6, 4, greens[Math.floor(r() * 4)]) + rect(x, 66, 6, 4, r() < 0.3 ? greens[0] : dirts[Math.floor(r() * 4)]) + rect(x, 70, 6, 4, dirts[Math.floor(r() * 4)]);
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

/* ------------------------------------------------------------ pie */
/** Corte del terreno: pasto, tierra, piedra con minerales, pizarra profunda y lecho de roca. */
export function footer() {
  const W = 1000, B = 40, s = B / 16, H = B * 5;
  const doc = new Doc(W, H, { title: 'Fin del perfil' });
  const cols = W / B, r = rng('foot');
  const layers = ['grass_side', 'dirt', 'stone', 'deepslate', 'bedrock'];
  const ores = { stone: ['coal_ore', 'iron_ore', 'coal_ore', 'gold_ore', 'lapis_ore'], deepslate: ['deep_diamond_ore', 'deep_gold_ore', 'deep_redstone_ore'] };
  layers.forEach((L, row) => {
    for (let c = 0; c < cols; c++) {
      let tex = L;
      if (ores[L] && r() < 0.12) tex = ores[L][Math.floor(r() * ores[L].length)];
      if (L === 'dirt' && r() < 0.12) tex = 'stone';
      if (L === 'deepslate' && r() < 0.15) tex = 'stone';
      doc.add(texArea(doc, tex, c * B, row * B, 1, 1, s));
    }
  });
  doc.def('depth', '<linearGradient id="depth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></linearGradient>');
  doc.add(`<rect x="0" y="${B}" width="${W}" height="${B * 4}" fill="url(#depth)"/>`);
  return doc;
}
