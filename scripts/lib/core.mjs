// Núcleo: documento SVG, RNG con semilla, colores y texto pixelado (fuente Monocraft -> paths).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/* ------------------------------------------------------------------ RNG */
export function rng(seed = 1) {
  let a = typeof seed === 'string' ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761), 7) : seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

/* --------------------------------------------------------------- colors */
const hex2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
export function parseHex(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
export const toHex = ([r, g, b]) => `#${hex2(r)}${hex2(g)}${hex2(b)}`;
export const shade = (h, f) => toHex(parseHex(h).map((c) => c * f));
export const mix = (a, b, t) => {
  const A = parseHex(a), B = parseHex(b);
  return toHex(A.map((c, i) => c + (B[i] - c) * t));
};
/** Sombra de texto estilo Minecraft: el mismo color al 25 % de brillo. */
export const mcShadow = (h) => shade(h, 0.25);

/* ----------------------------------------------------------- SVG doc */
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const n = (v) => (Math.round(v * 100) / 100).toString();

export class Doc {
  constructor(w, h, { title = '' } = {}) {
    this.w = w; this.h = h; this.title = title;
    this.defs = new Map(); this.styles = []; this.body = []; this._id = 0;
  }
  uid(p = 'u') { return `${p}${(this._id++).toString(36)}`; }
  def(id, content) { if (!this.defs.has(id)) this.defs.set(id, content); return id; }
  css(s) { this.styles.push(s); return this; }
  add(...s) { this.body.push(...s.flat()); return this; }
  toString() {
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${esc(this.title)}">`,
      this.title ? `<title>${esc(this.title)}</title>` : '',
      this.styles.length ? `<style>${this.styles.join('')}</style>` : '',
      `<defs>${[...this.defs.values()].join('')}</defs>`,
      ...this.body,
      '</svg>',
    ].join('');
  }
  save(file) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, this.toString());
    return file;
  }
}

/* --------------------------------------------------------- pixel font */
// Monocraft: 1200 unidades/em, 1 "pixel" de fuente = 120 unidades, avance = 6 px, mayúsculas = 7 px.
const fonts = {};
function font(name = 'Monocraft.ttf') {
  if (!fonts[name]) {
    const buf = fs.readFileSync(path.join(ROOT, 'fonts', name));
    fonts[name] = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
  }
  return fonts[name];
}
const UNIT = 120;
export const ADV = 6; // avance en píxeles de fuente
const glyphCache = new Map();

/** Path del glifo en coordenadas de "píxel de fuente" (enteros), baseline en y=0. */
function glyphPath(ch) {
  if (glyphCache.has(ch)) return glyphCache.get(ch);
  const g = font().charToGlyph(ch);
  let d = '';
  for (const c of g.path.commands) {
    if (c.type === 'Z') d += 'z';
    else if (c.type === 'M' || c.type === 'L') d += `${c.type}${n(c.x / UNIT)} ${n(-c.y / UNIT)}`;
  }
  glyphCache.set(ch, d);
  return d;
}

/** Contorno poligonal del glifo (para rasterizarlo a celdas). */
function glyphPolys(ch) {
  const g = font().charToGlyph(ch);
  const polys = []; let cur = null;
  for (const c of g.path.commands) {
    if (c.type === 'M') { cur = [[c.x / UNIT, -c.y / UNIT]]; polys.push(cur); }
    else if (c.type === 'L') cur.push([c.x / UNIT, -c.y / UNIT]);
  }
  return polys;
}

/** Bitmap del glifo: array de celdas [x,y] (y negativa hacia arriba desde baseline). Regla par-impar. */
export function glyphCells(ch) {
  const polys = glyphPolys(ch);
  const cells = [];
  for (let y = -12; y < 3; y++) {
    for (let x = -1; x < 7; x++) {
      const px = x + 0.5, py = y + 0.5;
      let inside = false;
      for (const p of polys) {
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
        }
      }
      if (inside) cells.push([x, y]);
    }
  }
  return cells;
}

export const textWidth = (str, px, spacing = 0) => {
  const len = [...str].length;
  return len ? (len * ADV + (len - 1) * spacing - 1) * px : 0;
};

/**
 * Texto pixelado. Devuelve markup SVG. Cada glifo se define una vez en <defs> y se reutiliza con <use>.
 * opts: x, y (baseline), px (tamaño de píxel), fill, shadow (true | color | false), anchor ('start'|'middle'|'end'),
 *       spacing (px de fuente extra entre letras), bold (dibuja doble con 1px de desplazamiento como Minecraft), cls, style
 */
export function text(doc, str, o = {}) {
  const { x = 0, y = 0, px = 2, fill = '#fff', shadow = true, anchor = 'start', spacing = 0, bold = false, cls = '', style = '', attrs = '' } = o;
  const chars = [...String(str)];
  const w = textWidth(str, px, spacing) + (bold ? px : 0);
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const uses = [];
  chars.forEach((ch, i) => {
    if (ch === ' ') return;
    const code = ch.codePointAt(0).toString(16);
    const id = `g${code}`;
    doc.def(id, `<path id="${id}" d="${glyphPath(ch)}"/>`);
    const gx = i * (ADV + spacing);
    uses.push(`<use href="#${id}" x="${gx}"/>`);
    if (bold) uses.push(`<use href="#${id}" x="${gx + 1}"/>`);
  });
  const inner = uses.join('');
  const sh = shadow === true ? mcShadow(fill.startsWith('#') ? fill : '#ffffff') : shadow;
  const t = `translate(${n(x0)} ${n(y)}) scale(${n(px)})`;
  const ts = `translate(${n(x0 + px)} ${n(y + px)}) scale(${n(px)})`;
  return [
    `<g${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''} ${attrs}>`,
    sh ? `<g transform="${ts}" fill="${sh}" class="sh">${inner}</g>` : '',
    `<g transform="${t}" fill="${fill}" class="fg">${inner}</g>`,
    `</g>`,
  ].join('');
}

/** Rectángulo simple. */
export const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
