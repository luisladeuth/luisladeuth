// Config para yoshi389111/github-profile-3d-contrib: cada nivel de contribución es un bloque de Minecraft.
// 0 = pasto, 1 = hierro, 2 = oro, 3 = diamante, 4 = bloque de esmeralda.
import { texture } from '../lib/textures.mjs';

const bits = (px, pred) => px.map((row) => '0x' + row.reduce((v, c, x) => (pred(c, x) ? v | (1 << (15 - x)) : v), 0).toString(16).padStart(4, '0'));
const STONE = new Set(['#7f7f7f', '#767676', '#888888', '#6e6e6e', '#929292', '#666666']);
const light = (c) => parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16);

const grassTop = bits(texture('grass_top'), (c) => light(c) < 330);
const grassSide = bits(texture('grass_side'), (c) => ['#5f9e35', '#6bb33d', '#58902f', '#7cc24c', '#4c7f28'].includes(c));
const ore = (name) => bits(texture(name), (c) => !STONE.has(c));
const blockEdge = bits(texture('emerald_block'), (c, x) => light(c) < 300);

const panel = (bitmap, bg, fg) => ({ width: 16, bitmap, ...(bg ? { backgroundColor: bg, foregroundColor: fg } : {}) });
const level = (top, left, right = left) => ({ top, left, right });

function patterns() {
  const oreLevel = (name, fg) => {
    const b = ore(name);
    return level(panel(b, '#7f7f7f', fg), panel(b, '#5f5f5f', fg), panel(b, '#4a4a4a', fg));
  };
  return [
    level(panel(grassTop, '#6bb33d', '#4c7f28'), panel(grassSide, '#79563a', '#58902f'), panel(grassSide, '#5f432d', '#4c7f28')),
    oreLevel('iron_ore', '#d8af93'),
    oreLevel('gold_ore', '#fcee4b'),
    oreLevel('diamond_ore', '#5decf5'),
    level(panel(blockEdge, '#2ccf62', '#17994a'), panel(blockEdge, '#22a84f', '#127a3a'), panel(blockEdge, '#1b8a40', '#0e632f')),
  ];
}

export function contrib3dConfig() {
  const base = { type: 'bitmap', growingAnimation: true, contribPatterns: patterns(), radarColor: '#55FF55' };
  return [
    { ...base, fileName: 'minecraft-night.svg', backgroundColor: '#0d1117', foregroundColor: '#e6edf3', strongColor: '#FFFF55', weakColor: '#8b949e' },
    { ...base, fileName: 'minecraft-day.svg', backgroundColor: '#ffffff', foregroundColor: '#1f2328', strongColor: '#bf8700', weakColor: '#57606a' },
  ];
}
