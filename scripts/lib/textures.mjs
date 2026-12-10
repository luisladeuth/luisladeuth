// Texturas 16x16 procedurales inspiradas en Minecraft (originales, generadas con semilla) + bloques isométricos.
import { rng, pick, shade, mix, n } from './core.mjs';

const S = 16;
const grid = (fill) => Array.from({ length: S }, (_, y) => Array.from({ length: S }, (_, x) => (typeof fill === 'function' ? fill(x, y) : fill)));
const noise = (seed, pal, weights) => {
  const r = rng(seed);
  const w = weights || pal.map(() => 1);
  const tot = w.reduce((a, b) => a + b, 0);
  return grid(() => {
    let v = r() * tot;
    for (let i = 0; i < pal.length; i++) { v -= w[i]; if (v <= 0) return pal[i]; }
    return pal[0];
  });
};
const blobs = (t, seed, colors, count = 5, size = 3) => {
  const r = rng(seed);
  for (let k = 0; k < count; k++) {
    const cx = 1 + Math.floor(r() * 13), cy = 1 + Math.floor(r() * 13);
    for (let i = 0; i < size + 1; i++) {
      const x = cx + Math.floor(r() * 3) - 1, y = cy + Math.floor(r() * 3) - 1;
      if (x >= 0 && x < S && y >= 0 && y < S) t[y][x] = colors[i % colors.length];
    }
    t[cy][cx] = colors[0];
  }
  return t;
};

const P = {
  grass: ['#5f9e35', '#6bb33d', '#58902f', '#7cc24c', '#4c7f28'],
  dirt: ['#86603f', '#79563a', '#966c49', '#6b4a31', '#a07a58'],
  stone: ['#7f7f7f', '#767676', '#888888', '#6e6e6e', '#929292'],
  deep: ['#4a4a52', '#43434a', '#55555d', '#3b3b42', '#5e5e66'],
  bedrock: ['#3a3a3a', '#575757', '#1f1f1f', '#777777', '#2c2c2c'],
  plank: ['#a88454', '#b4905d', '#9a7748', '#8a6a3e'],
  log: ['#6b5232', '#5a4429', '#7a5e3a', '#4a3820'],
  leaves: ['#3f7a1f', '#4b8f27', '#356a18', '#5aa230', '#2b5713'],
};

const T = {};
T.grass_top = () => noise('gt', P.grass, [4, 3, 3, 1, 1]);
T.dirt = () => noise('dirt', P.dirt, [5, 3, 2, 2, 1]);
T.grass_side = () => {
  const t = T.dirt(); const r = rng('gs');
  for (let x = 0; x < S; x++) {
    const depth = 3 + Math.floor(r() * 3) - (r() < 0.25 ? 1 : 0);
    for (let y = 0; y < depth; y++) t[y][x] = pick(r, P.grass.slice(0, 4));
    if (r() < 0.3) t[depth][x] = P.grass[4];
  }
  return t;
};
T.stone = () => {
  const t = noise('stone', P.stone, [5, 3, 2, 2, 1]); const r = rng('st2');
  for (let k = 0; k < 4; k++) { const x = Math.floor(r() * 13), y = Math.floor(r() * 16); for (let i = 0; i < 3; i++) t[y][x + i] = '#666666'; }
  return t;
};
T.cobble = () => {
  const t = grid('#7a7a7a'); const r = rng('cob');
  const pal = ['#8f8f8f', '#9e9e9e', '#7c7c7c', '#6a6a6a'];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const cell = (Math.floor((x + (Math.floor(y / 4) % 2) * 2) / 4) * 7 + Math.floor(y / 4) * 3) % 4;
    t[y][x] = (x + (Math.floor(y / 4) % 2) * 2) % 4 === 0 || y % 4 === 0 ? '#4f4f4f' : r() < 0.25 ? pal[(cell + 1) % 4] : pal[cell];
  }
  return t;
};
T.deepslate = () => {
  const t = noise('deep', P.deep, [5, 3, 2, 2, 1]);
  for (let y = 3; y < S; y += 5) for (let x = 0; x < S; x++) if ((x + y) % 5) t[y][x] = '#36363c';
  return t;
};
T.bedrock = () => noise('bed', P.bedrock, [3, 3, 3, 1, 2]);
const ore = (name, base, cols) => () => blobs(T[base](), name, cols, 5, 3);
T.coal_ore = ore('coal', 'stone', ['#2a2a2a', '#3d3d3d', '#151515']);
T.iron_ore = ore('iron', 'stone', ['#d8af93', '#e8c8b0', '#af8e77']);
T.gold_ore = ore('gold', 'stone', ['#fcee4b', '#fffaa8', '#e0a91f']);
T.diamond_ore = ore('diamond', 'stone', ['#5decf5', '#d5fffb', '#1aaeb8']);
T.emerald_ore = ore('emerald', 'stone', ['#17dd62', '#87ffb4', '#009a2c']);
T.redstone_ore = ore('redstone', 'stone', ['#ff0000', '#ff6b6b', '#aa0000']);
T.lapis_ore = ore('lapis', 'stone', ['#1c4fd0', '#5a86f0', '#10308a']);
T.deep_diamond_ore = ore('ddiamond', 'deepslate', ['#5decf5', '#d5fffb', '#1aaeb8']);
T.deep_gold_ore = ore('dgold', 'deepslate', ['#fcee4b', '#fffaa8', '#e0a91f']);
T.deep_redstone_ore = ore('dred', 'deepslate', ['#ff0000', '#ff6b6b', '#aa0000']);
const block = (seed, base) => () => {
  const r = rng(seed);
  return grid((x, y) => {
    if (x === 0 || y === 0) return shade(base, 1.25);
    if (x === S - 1 || y === S - 1) return shade(base, 0.7);
    return shade(base, 0.92 + r() * 0.16);
  });
};
T.gold_block = block('gb', '#f6d23a');
T.diamond_block = block('db', '#4fdbe0');
T.emerald_block = block('eb', '#2ccf62');
T.oak_planks = () => {
  const r = rng('plank');
  return grid((x, y) => {
    if (y % 4 === 3) return '#6b5230';
    const off = (Math.floor(y / 4) % 2) * 8;
    if ((x + off) % 16 === 0 && y % 4 !== 3) return '#7d6038';
    return r() < 0.2 ? pick(r, P.plank) : P.plank[(Math.floor(y / 4) + (x > 7 ? 1 : 0)) % 2];
  });
};
T.oak_log = () => {
  const r = rng('log');
  return grid((x) => (x % 4 === 1 ? P.log[3] : r() < 0.3 ? pick(r, P.log) : P.log[x % 2]));
};
T.oak_log_top = () => {
  const r = rng('logt');
  return grid((x, y) => {
    if (x === 0 || y === 0 || x === 15 || y === 15) return P.log[1];
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    return Math.floor(d) % 2 ? '#b8945f' : r() < 0.5 ? '#a88454' : '#9a7748';
  });
};
T.leaves = () => {
  const t = noise('leaf', P.leaves, [3, 3, 2, 1, 1]); const r = rng('lh');
  for (let k = 0; k < 18; k++) t[Math.floor(r() * 16)][Math.floor(r() * 16)] = '#1f3f0d';
  return t;
};
T.crafting_top = () => {
  const t = T.oak_planks();
  for (let i = 0; i < S; i++) { t[0][i] = t[15][i] = t[i][0] = t[i][15] = '#5a4128'; }
  for (let i = 2; i < 14; i++) { t[5][i] = t[10][i] = t[i][5] = t[i][10] = '#4a3520'; }
  for (let i = 1; i < 15; i++) { t[1][i] = t[i][1] = '#c49a64'; }
  return t;
};
T.crafting_front = () => {
  const t = T.oak_planks();
  for (let x = 0; x < S; x++) for (let y = 0; y < 3; y++) t[y][x] = y === 2 ? '#4a3520' : '#7d5d35';
  // sierra y martillo simplificados
  for (let y = 5; y < 13; y++) { t[y][4] = '#9a9a9a'; t[y][5] = '#c8c8c8'; }
  for (let y = 9; y < 14; y++) t[y][10] = '#5a4128';
  for (let x = 8; x < 13; x++) { t[6][x] = '#9a9a9a'; t[7][x] = '#7c7c7c'; }
  return t;
};
T.crafting_side = () => {
  const t = T.oak_planks();
  for (let x = 0; x < S; x++) for (let y = 0; y < 3; y++) t[y][x] = y === 2 ? '#4a3520' : '#7d5d35';
  for (let y = 5; y < 14; y++) { t[y][3] = '#5a4128'; t[y][12] = '#5a4128'; }
  for (let x = 3; x < 13; x++) t[8][x] = '#5a4128';
  return t;
};
const frame = (t, c1, c2) => {
  for (let i = 0; i < S; i++) { t[0][i] = t[i][0] = c1; t[15][i] = t[i][15] = c2; t[1][i] = t[i][1] = c1; t[14][i] = t[i][14] = c2; }
  return t;
};
T.jukebox_side = () => {
  const r = rng('jbs');
  const t = grid((x, y) => ((x + y) % 4 === 0 ? '#5c3a26' : r() < 0.3 ? '#7b5236' : '#6b4630'));
  return frame(t, '#8a5d3e', '#3e2617');
};
T.jukebox_top = () => {
  const t = T.jukebox_side();
  for (let x = 3; x < 13; x++) { t[7][x] = '#1a1a1a'; t[8][x] = '#0d0d0d'; t[6][x] = '#3e2617'; t[9][x] = '#8a5d3e'; }
  return t;
};
T.bookshelf = () => {
  const t = T.oak_planks(); const r = rng('books');
  const books = ['#a3302a', '#2f5fa8', '#3f8f3a', '#c29b2a', '#6b3fa0', '#a35d2a', '#2a8f8f'];
  for (const y0 of [1, 9]) {
    for (let x = 1; x < 15; x++) {
      if (r() < 0.12) continue;
      const c = pick(r, books); const h = 5 + Math.floor(r() * 2);
      for (let y = y0 + (6 - h); y < y0 + 6; y++) t[y][x] = y === y0 + (6 - h) ? shade(c, 1.3) : c;
    }
    for (let x = 0; x < S; x++) t[y0 + 6][x] = '#5a4128';
  }
  return t;
};
T.tnt_side = () => grid((x, y) => (y >= 5 && y <= 10 ? (y === 5 || y === 10 ? '#eeeeee' : (x >= 3 && x <= 12 && (y === 7 || y === 8) && (x % 3 !== 2) ? '#2a2a2a' : '#e8e8e8')) : (x % 4 === 0 ? '#b5271c' : x % 4 === 1 ? '#db3a2a' : '#c92f22')));
T.tnt_top = () => grid((x, y) => ((x - 7.5) ** 2 + (y - 7.5) ** 2 < 6 ? '#2a2a2a' : (x + y) % 3 ? '#c92f22' : '#db3a2a'));

const cache = new Map();
export function texture(name) {
  if (!T[name]) throw new Error(`Textura desconocida: ${name}`);
  if (!cache.has(name)) cache.set(name, T[name]());
  return cache.get(name);
}

/** Convierte una matriz de colores en rects con RLE horizontal. */
export function pixelsToRects(px, { scale = 1, ox = 0, oy = 0, overlap = 0 } = {}) {
  let out = '';
  for (let y = 0; y < px.length; y++) {
    let x = 0;
    while (x < px[y].length) {
      const c = px[y][x];
      let x2 = x + 1;
      while (x2 < px[y].length && px[y][x2] === c) x2++;
      if (c && c !== '.') out += `<rect x="${n(ox + x * scale)}" y="${n(oy + y * scale)}" width="${n((x2 - x) * scale + overlap)}" height="${n(scale + overlap)}" fill="${c}"/>`;
      x = x2;
    }
  }
  return out;
}

/** Registra la textura como <pattern> de 16x16 en el doc y devuelve "url(#id)". */
export function pat(doc, name) {
  const id = `t_${name}`;
  doc.def(id, `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><g shape-rendering="crispEdges">${pixelsToRects(texture(name), { overlap: 0.02 })}</g></pattern>`);
  return `url(#${id})`;
}

/** Área plana texturizada: cols x rows bloques, cada píxel de textura = scale px. */
export function texArea(doc, name, x, y, cols, rows, scale, extra = '') {
  return `<rect width="${cols * 16}" height="${rows * 16}" fill="${pat(doc, name)}" transform="translate(${n(x)} ${n(y)}) scale(${n(scale)})" ${extra}/>`;
}

/**
 * Bloque isométrico. (x,y) = vértice superior del cubo. size = ancho total del cubo en px.
 * faces: { top, left, right } nombres de textura (o matrices 16x16 vía {px}).
 */
export function isoBlock(doc, x, y, size, faces, { shadeLeft = 0.78, shadeRight = 0.58, outline = false } = {}) {
  const k = size / 32; // la cara superior mide 16 texeles a lo ancho de media diagonal
  const fill = (f) => (typeof f === 'string' ? pat(doc, f) : f);
  const top = `matrix(${n(k)} ${n(k / 2)} ${n(-k)} ${n(k / 2)} ${n(x)} ${n(y)})`;
  const left = `matrix(${n(k)} ${n(k / 2)} 0 ${n(k)} ${n(x - size / 2)} ${n(y + size / 4)})`;
  const right = `matrix(${n(k)} ${n(-k / 2)} 0 ${n(k)} ${n(x)} ${n(y + size / 2)})`;
  const face = (tf, f, sh) => `<g transform="${tf}"><rect width="16" height="16" fill="${fill(f)}"/>${sh < 1 ? `<rect width="16" height="16" fill="#000" opacity="${n(1 - sh)}"/>` : ''}</g>`;
  const ol = outline ? `<path d="M${n(x)} ${n(y)}l${n(size / 2)} ${n(size / 4)}v${n(size / 2)}l${n(-size / 2)} ${n(size / 4)}l${n(-size / 2)} ${n(-size / 4)}v${n(-size / 2)}z" fill="none" stroke="${outline}" stroke-width="2" stroke-linejoin="round"/>` : '';
  return `<g>${face(left, faces.left, shadeLeft)}${face(right, faces.right, shadeRight)}${face(top, faces.top, 1)}${ol}</g>`;
}

/** Igual que isoBlock pero con contenido arbitrario (markup en un espacio de 16x16) por cara. */
export function isoCustom(x, y, size, { top, left, right }, { shadeLeft = 0.8, shadeRight = 0.6 } = {}) {
  const k = size / 32;
  const tf = {
    top: `matrix(${n(k)} ${n(k / 2)} ${n(-k)} ${n(k / 2)} ${n(x)} ${n(y)})`,
    left: `matrix(${n(k)} ${n(k / 2)} 0 ${n(k)} ${n(x - size / 2)} ${n(y + size / 4)})`,
    right: `matrix(${n(k)} ${n(-k / 2)} 0 ${n(k)} ${n(x)} ${n(y + size / 2)})`,
  };
  const dim = (s) => (s < 1 ? `<rect width="16" height="16" fill="#000" opacity="${n(1 - s)}"/>` : '');
  return `<g><g transform="${tf.left}">${left}${dim(shadeLeft)}</g><g transform="${tf.right}">${right}${dim(shadeRight)}</g><g transform="${tf.top}">${top}</g></g>`;
}

/* -------------------------------------------------------------- sprites */
/** Sprite a partir de arte ASCII + paleta. */
export function sprite(rows, pal, { scale = 1, x = 0, y = 0 } = {}) {
  const px = rows.map((r) => [...r].map((c) => pal[c] || null));
  return pixelsToRects(px, { scale, ox: x, oy: y });
}

export const HEART = ['.KK...KK.', 'KRRK.KWRK', 'KRRRKRRWK', 'KRRRRRRRK', '.KRRRRRK.', '..KRRRK..', '...KRK...', '....K....'];
export const HEART_PAL = { K: '#1a0000', R: '#e0242b', W: '#ffffff' };
export const HEART_EMPTY_PAL = { K: '#1a0000', R: '#3b0b0b', W: '#5a1a1a' };
export const NOTE = ['...##', '..###', '..#.#', '..#..', '###..', '###..'];

/** Disco de música pixelado (16x16) con color de etiqueta. */
export function discPixels(label, accent = '#ffffff') {
  const out = grid(null);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d > 7.6) continue;
    let c = '#1c1c1c';
    if (d > 6.6) c = '#0b0b0b';
    else if (d > 2.9) c = Math.floor(d * 1.6) % 2 ? '#2b2b2b' : '#202020';
    else if (d > 0.9) c = label;
    else c = '#0b0b0b';
    if (d > 2.9 && d < 6.6 && x - y > 2 && x - y < 5 && x > 7) c = '#4a4a4a';
    if (d > 0.9 && d < 2.9 && x < 7 && y < 7) c = mix(label, '#ffffff', 0.35);
    if (d > 0.9 && d < 2.9 && x > 8 && y > 8) c = shade(label, 0.7);
    out[y][x] = c;
  }
  out[7][9] = accent; out[8][6] = accent;
  return out;
}
