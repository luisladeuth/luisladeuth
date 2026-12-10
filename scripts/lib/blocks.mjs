// Bloques isométricos predefinidos y la cabeza del jugador (skin original).
import { isoBlock, isoCustom, pixelsToRects } from './textures.mjs';

export const BLOCKS = {
  grass: { top: 'grass_top', left: 'grass_side', right: 'grass_side' },
  dirt: { top: 'dirt', left: 'dirt', right: 'dirt' },
  stone: { top: 'stone', left: 'stone', right: 'stone' },
  crafting: { top: 'crafting_top', left: 'crafting_front', right: 'crafting_side' },
  jukebox: { top: 'jukebox_top', left: 'jukebox_side', right: 'jukebox_side' },
  bookshelf: { top: 'oak_planks', left: 'bookshelf', right: 'bookshelf' },
  diamond: { top: 'diamond_ore', left: 'diamond_ore', right: 'diamond_ore' },
  emerald: { top: 'emerald_block', left: 'emerald_block', right: 'emerald_block' },
  gold: { top: 'gold_block', left: 'gold_block', right: 'gold_block' },
  redstone: { top: 'redstone_ore', left: 'redstone_ore', right: 'redstone_ore' },
  tnt: { top: 'tnt_top', left: 'tnt_side', right: 'tnt_side' },
  log: { top: 'oak_log_top', left: 'oak_log', right: 'oak_log' },
  leaves: { top: 'leaves', left: 'leaves', right: 'leaves' },
};

/** Icono isométrico centrado en (cx, cy) con ancho `size`. */
export const blockIcon = (doc, name, cx, cy, size) => isoBlock(doc, cx, cy - size / 2, size, BLOCKS[name] || BLOCKS.grass);

// ---------------------------------------------------------------- skin
// Skin original 8x8 por cara: pelo castaño, audífonos de dev con acento aqua.
const C = {
  H: '#3b2516', h: '#4e321e', S: '#c99a6e', s: '#b5865c', W: '#ffffff', E: '#3c6fd1', N: '#a8774f', M: '#6e3f2a',
  B: '#262626', b: '#3a3a3a', A: '#55ffff', a: '#1fb5b5', '.': null,
};
const FACE = ['HhHHHhHH', 'HHHhHHHH', 'HSSSSSSH', 'SSSSSSSS', 'SWESSEWS', 'SSSNNSSS', 'SSMMMMSS', 'sSSSSSSs'];
const SIDE = ['HHHhHHHH', 'HHHHHhHH', 'SSSBbbHH', 'SSBAaabH', 'SSBaAabH', 'sSBaaabH', 'sSSBbbHH', 'ssSSSHHh'];
const TOP = ['HHhHHHHH', 'HHHHHhHH', 'HhHHHHHH', 'BBBBBBBB', 'bbbbbbbb', 'HHHHhHHH', 'HHHHHHhH', 'hHHHHHHH'];
const face = (rows) => pixelsToRects(rows.map((r) => [...r].map((c) => C[c])), { scale: 2, overlap: 0.03 });

export const playerHead = (x, y, size) => isoCustom(x, y, size, { top: face(TOP), left: face(FACE), right: face(SIDE) }, { shadeLeft: 1, shadeRight: 0.72 });
export const SKIN_FACE = FACE.map((r) => [...r].map((c) => C[c]));
