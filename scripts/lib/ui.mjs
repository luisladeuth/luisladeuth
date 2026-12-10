// Componentes de interfaz estilo Minecraft: paneles, slots, tooltips, botones, iconos pixelados.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { ROOT, rect, n, text, rng } from './core.mjs';

export const MC = {
  white: '#FFFFFF', gray: '#AAAAAA', darkGray: '#555555', black: '#000000',
  yellow: '#FFFF55', gold: '#FFAA00', green: '#55FF55', darkGreen: '#00AA00',
  aqua: '#55FFFF', darkAqua: '#00AAAA', blue: '#5555FF', red: '#FF5555',
  purple: '#FF55FF', darkPurple: '#AA00AA', label: '#404040', gui: '#C6C6C6', slot: '#8B8B8B',
};

/** Panel clásico de inventario (gris claro con biseles). g = tamaño de píxel de GUI. */
export function guiPanel(x, y, w, h, g = 3) {
  return [
    rect(x + 2 * g, y, w - 4 * g, g, '#000'), rect(x + 2 * g, y + h - g, w - 4 * g, g, '#000'),
    rect(x, y + 2 * g, g, h - 4 * g, '#000'), rect(x + w - g, y + 2 * g, g, h - 4 * g, '#000'),
    rect(x + g, y + g, g, g, '#000'), rect(x + w - 2 * g, y + g, g, g, '#000'),
    rect(x + g, y + h - 2 * g, g, g, '#000'), rect(x + w - 2 * g, y + h - 2 * g, g, g, '#000'),
    rect(x + g, y + g, w - 2 * g, h - 2 * g, MC.gui),
    rect(x + g, y + 2 * g, 2 * g, h - 5 * g, '#fff'), rect(x + 2 * g, y + g, w - 5 * g, 2 * g, '#fff'),
    rect(x + w - 3 * g, y + 3 * g, 2 * g, h - 5 * g, '#555'), rect(x + 3 * g, y + h - 3 * g, w - 5 * g, 2 * g, '#555'),
    rect(x + w - 3 * g, y + 2 * g, g, g, MC.gui), rect(x + 2 * g, y + h - 3 * g, g, g, MC.gui),
  ].join('');
}

/** Slot de inventario de 18x18 px de GUI. */
export function slot(x, y, g = 3, size = 18) {
  const s = size * g;
  return [rect(x, y, s, s, MC.slot), rect(x, y, s - g, g, '#373737'), rect(x, y, g, s - g, '#373737'), rect(x + g, y + s - g, s - g, g, '#fff'), rect(x + s - g, y + g, g, s - g, '#fff')].join('');
}

/** Fondo de tooltip (morado oscuro con borde degradado), como al pasar el mouse por un ítem. */
export function tooltip(doc, x, y, w, h, g = 3, opacity = 0.95) {
  const gid = doc.def('ttg', '<linearGradient id="ttg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5000FF" stop-opacity=".55"/><stop offset="1" stop-color="#28007F" stop-opacity=".55"/></linearGradient>');
  return [
    `<g opacity="${opacity}">`,
    rect(x + g, y, w - 2 * g, h, '#100010'), rect(x, y + g, w, h - 2 * g, '#100010'),
    `</g>`,
    `<rect x="${n(x + g * 1.5)}" y="${n(y + g * 1.5)}" width="${n(w - 3 * g)}" height="${n(h - 3 * g)}" fill="none" stroke="url(#${gid})" stroke-width="${g}"/>`,
  ].join('');
}

/** Botón de menú. */
export function button(doc, x, y, w, h, label, { g = 3, px = 3, selected = false, icon = '' } = {}) {
  const r = rng(`btn${label}`);
  let noise = '';
  for (let i = 0; i < 40; i++) noise += rect(x + g * 2 + Math.floor(r() * (w / g - 4)) * g, y + g * 2 + Math.floor(r() * (h / g - 4)) * g, g, g, r() < 0.5 ? '#7a7a7a' : '#666', 'opacity=".6"');
  const face = selected ? '#7a7fb8' : '#6f6f6f';
  return [
    rect(x, y, w, h, selected ? '#fff' : '#000'),
    rect(x + g, y + g, w - 2 * g, h - 2 * g, face),
    noise,
    rect(x + g, y + g, w - 2 * g, g * 1.5, '#a8a8a8', 'opacity=".75"'), rect(x + g, y + g, g * 1.5, h - 2 * g, '#a8a8a8', 'opacity=".55"'),
    rect(x + g, y + h - g * 2.5, w - 2 * g, g * 1.5, '#3c3c3c', 'opacity=".85"'),
    icon,
    text(doc, label, { x: x + w / 2 + (icon ? g * 4 : 0), y: y + h / 2 + 3.5 * px - g * 0.5, px, fill: selected ? MC.yellow : '#E0E0E0', anchor: 'middle' }),
  ].join('');
}

/* ------------------------------------------------------- iconos pixelados */
const iconCache = new Map();
/** Rasteriza un icono de skillicons a `res` píxeles y lo escala con vecino más cercano. Devuelve data URI PNG. */
export async function pixelIcon(id, { res = 20, out = 80 } = {}) {
  const key = `${id}@${res}`;
  if (iconCache.has(key)) return iconCache.get(key);
  const file = path.join(ROOT, 'icons', `${id}.svg`);
  if (!fs.existsSync(file)) throw new Error(`Falta el icono icons/${id}.svg (ejecuta npm run icons)`);
  const small = await sharp(fs.readFileSync(file), { density: 384 }).resize(res, res, { kernel: 'lanczos3' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const d = small.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  const png = await sharp(d, { raw: { width: res, height: res, channels: 4 } }).resize(out, out, { kernel: 'nearest' }).png({ compressionLevel: 9, palette: true }).toBuffer();
  const uri = `data:image/png;base64,${png.toString('base64')}`;
  iconCache.set(key, uri);
  return uri;
}
export const image = (uri, x, y, w, h = w, extra = '') => `<image href="${uri}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" style="image-rendering:pixelated" image-rendering="optimizeSpeed" ${extra}/>`;
