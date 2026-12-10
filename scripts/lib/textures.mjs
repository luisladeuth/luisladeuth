// Texturas 16x16 procedurales inspiradas en Minecraft (originales, generadas con semilla) + bloques isométricos.
// Se usan capas de ruido suave (value noise) cíclico para que las manchas y vetas se vean naturales y las texturas encajen sin costuras.
import { rng, pick, shade, mix, n } from './core.mjs';

const S = 16;
const grid = (fill) => Array.from({ length: S }, (_, y) => Array.from({ length: S }, (_, x) => (typeof fill === 'function' ? fill(x, y) : fill)));

/** Ruido suave cíclico en 16x16. cx, cy = tamaño de celda (divisores de 16). */
function vnoise(r, cx, cy) {
  const gx = S / cx, gy = S / cy;
  const g = Array.from({ length: gy }, () => Array.from({ length: gx }, () => r()));
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = x / cx, fy = y / cy, x0 = Math.floor(fx), y0 = Math.floor(fy);
    const u = s(fx - x0), v = s(fy - y0);
    const a = g[y0 % gy][x0 % gx], b = g[y0 % gy][(x0 + 1) % gx], c = g[(y0 + 1) % gy][x0 % gx], d = g[(y0 + 1) % gy][(x0 + 1) % gx];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

/**
 * Textura por capas de ruido + ruido blanco, ecualizada por percentil sobre una paleta ordenada de oscuro a claro.
 * layers: [[cx, cy, peso], ...]
 */
function layered(seed, pal, weights, layers, white = 0.4) {
  const r = rng(seed);
  const fns = layers.map(([cx, cy, w]) => [vnoise(r, cx, cy), w]);
  const vals = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) vals.push({ x, y, v: fns.reduce((s, [f, w]) => s + f(x, y) * w, 0) + r() * white });
  const sorted = [...vals].sort((a, b) => a.v - b.v);
  const tot = weights.reduce((a, b) => a + b, 0);
  const t = grid(null);
  sorted.forEach((p, i) => {
    let acc = 0, k = 0;
    const q = (i / sorted.length) * tot;
    while (k < pal.length - 1 && q >= acc + weights[k]) acc += weights[k++];
    t[p.y][p.x] = pal[k];
  });
  return t;
}

export const P = {
  grass: ['#477023', '#55852a', '#639732', '#71a73a', '#82b547'],
  dirt: ['#4d3322', '#62432c', '#735036', '#855e40', '#96704f'],
  stone: ['#5d5d5d', '#6b6b6b', '#787878', '#848484', '#929292'],
  deep: ['#36363c', '#414148', '#4c4c54', '#57575f', '#64646c'],
  bedrock: ['#181818', '#333333', '#4e4e4e', '#6b6b6b', '#8a8a8a'],
  leaves: ['#1d3a0c', '#2c5414', '#3a6a1d', '#4a8126', '#5c9830'],
  log: ['#40301b', '#4f3c22', '#5e4829', '#6d5531', '#7d6239'],
  plank: ['#7a5f36', '#8f7043', '#a0804d', '#b08d57', '#bf9a61'],
};

const T = {};
T.grass_top = () => layered('grass', P.grass, [1, 3, 4, 3, 1], [[4, 4, 0.6], [2, 2, 0.4]], 0.55);
T.dirt = () => {
  const t = layered('dirt', P.dirt, [1, 3, 4, 3, 1], [[4, 4, 0.45], [2, 2, 0.35]], 0.6);
  const r = rng('pebbles');
  for (let k = 0; k < 7; k++) { const x = Math.floor(r() * S), y = Math.floor(r() * S); t[y][x] = '#a5805e'; if (x + 1 < S) t[y][x + 1] = P.dirt[4]; }
  for (let k = 0; k < 4; k++) t[Math.floor(r() * S)][Math.floor(r() * S)] = '#3f2a1c';
  return t;
};
T.grass_side = () => {
  const t = T.dirt().map((row) => [...row]);
  const r = rng('grass-side');
  const edge = vnoise(r, 4, 16);
  for (let x = 0; x < S; x++) {
    let depth = 2 + Math.round(edge(x, 0) * 2.4);
    if (r() < 0.18) depth += 1 + Math.floor(r() * 2); // pequeñas "gotas" de pasto
    for (let y = 0; y < depth; y++) t[y][x] = y === 0 ? pick(r, P.grass.slice(2)) : y === depth - 1 ? P.grass[0] : pick(r, P.grass.slice(1, 4));
  }
  return t;
};
T.stone = () => layered('stone', P.stone, [1, 3, 4, 3, 1], [[8, 2, 0.55], [4, 1, 0.3]], 0.45);
T.deepslate = () => layered('deep', P.deep, [1, 3, 4, 3, 1], [[16, 2, 0.6], [4, 1, 0.35]], 0.3);
T.bedrock = () => layered('bedrock', P.bedrock, [2, 3, 3, 2, 1], [[2, 2, 0.6], [4, 4, 0.3]], 0.6);

/** Mineral: vetas de 3-5 píxeles con brillo arriba-izquierda y sombra abajo-derecha. */
const SHAPES = [[[0, 0], [1, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]];
const ore = (seed, base, [light, main, dark]) => () => {
  const t = T[base]().map((row) => [...row]);
  const r = rng(seed);
  const spots = [[1, 1], [9, 2], [4, 6], [11, 8], [2, 11], [8, 12]];
  for (const [sx, sy] of spots) {
    if (r() < 0.12) continue;
    const ox = Math.min(13, sx + Math.floor(r() * 3)), oy = Math.min(13, sy + Math.floor(r() * 2));
    const shape = pick(r, SHAPES);
    const has = (x, y) => shape.some(([a, b]) => a === x && b === y);
    for (const [x, y] of shape) {
      const X = ox + x, Y = oy + y;
      if (!has(x + 1, y) && !has(x, y + 1) && X + 1 < S && Y + 1 < S) t[Y + 1][X + 1] = shade(t[Y + 1][X + 1], 0.7);
      t[Y][X] = !has(x, y - 1) && !has(x - 1, y) ? light : !has(x, y + 1) || !has(x + 1, y) ? dark : main;
    }
  }
  return t;
};
T.coal_ore = ore('coal', 'stone', ['#4a4a4a', '#2b2b2b', '#161616']);
T.iron_ore = ore('iron', 'stone', ['#f1d2b9', '#d8af93', '#a8826a']);
T.gold_ore = ore('gold', 'stone', ['#fff6a0', '#f4d43a', '#c08a17']);
T.diamond_ore = ore('diamond', 'stone', ['#d9fffb', '#5decf5', '#1a9ba5']);
T.emerald_ore = ore('emerald', 'stone', ['#9bffc3', '#17dd62', '#007a26']);
T.redstone_ore = ore('redstone', 'stone', ['#ff8080', '#e31b1b', '#8a0000']);
T.lapis_ore = ore('lapis', 'stone', ['#7ea2ff', '#2456d6', '#122f80']);
T.deep_diamond_ore = ore('ddiamond', 'deepslate', ['#d9fffb', '#5decf5', '#1a9ba5']);
T.deep_gold_ore = ore('dgold', 'deepslate', ['#fff6a0', '#f4d43a', '#c08a17']);
T.deep_redstone_ore = ore('dred', 'deepslate', ['#ff8080', '#e31b1b', '#8a0000']);

const block = (seed, base) => () => {
  const r = rng(seed);
  const f = vnoise(r, 4, 4);
  return grid((x, y) => {
    if (x === 0 || y === 0) return shade(base, 1.22);
    if (x === S - 1 || y === S - 1) return shade(base, 0.72);
    if (x === 1 || y === 1) return shade(base, 1.08);
    return shade(base, 0.9 + f(x, y) * 0.14 + r() * 0.05);
  });
};
T.gold_block = block('gb', '#f2cd37');
T.diamond_block = block('db', '#4fdbe0');
T.emerald_block = block('eb', '#2ccf62');

T.oak_planks = () => {
  const r = rng('plank');
  const grain = vnoise(r, 8, 1);
  const tones = [2, 3, 2, 3];
  return grid((x, y) => {
    const board = Math.floor(y / 4);
    if (y % 4 === 3) return P.plank[0];
    const seam = [6, 14, 2, 10][board];
    if (x === seam) return P.plank[0];
    const v = grain(x, y) + r() * 0.25;
    return P.plank[Math.max(1, Math.min(4, tones[board] + (v > 0.85 ? 1 : v < 0.35 ? -1 : 0)))];
  });
};
T.oak_log = () => {
  const t = layered('log', P.log, [2, 3, 4, 3, 1], [[2, 8, 0.7], [1, 4, 0.3]], 0.25);
  return t;
};
T.oak_log_top = () => {
  const r = rng('logt');
  return grid((x, y) => {
    if (x === 0 || y === 0 || x === 15 || y === 15) return P.log[1];
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    return Math.floor(d) % 2 ? P.plank[4] : r() < 0.5 ? P.plank[3] : P.plank[2];
  });
};
T.leaves = () => layered('leaves', P.leaves, [2, 3, 4, 3, 1], [[2, 2, 0.6], [4, 4, 0.3]], 0.5);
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
