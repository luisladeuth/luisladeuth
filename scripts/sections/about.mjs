// "Sobre mí": cabeza del jugador en 3D + HUD (corazones, XP) + tooltip de ítem encantado.
import { Doc, n, rect, text, textWidth } from '../lib/core.mjs';
import { sprite, HEART, HEART_PAL } from '../lib/textures.mjs';
import { playerHead } from '../lib/blocks.mjs';
import { tooltip, MC } from '../lib/ui.mjs';

const W = 1000, H = 380;

export function about(cfg) {
  const a = cfg.about;
  const doc = new Doc(W, H, { title: `${cfg.displayName} — ${a.role}` });
  doc.css('.bob{animation:bob 3s ease-in-out infinite}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}');
  doc.css('.shd{animation:shd 3s ease-in-out infinite;transform-origin:180px 256px}@keyframes shd{0%,100%{transform:scale(1);opacity:.45}50%{transform:scale(.85);opacity:.3}}');
  doc.css('.ln{animation:ln .5s ease-out backwards}@keyframes ln{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}');

  // --- jugador
  const cx = 180;
  const tagW = textWidth(cfg.username, 2) + 16;
  doc.add(`<g class="bob">`,
    rect(cx - tagW / 2, 18, tagW, 26, '#000', 'opacity=".4"'),
    text(doc, cfg.username, { x: cx, y: 37, px: 2, fill: '#fff', anchor: 'middle', shadow: false }),
    playerHead(cx, 64, 170),
    `</g>`);
  doc.add(`<g class="shd"><rect x="${cx - 70}" y="252" width="140" height="8" fill="#000"/><rect x="${cx - 55}" y="248" width="110" height="16" fill="#000"/></g>`);

  // --- corazones
  const hp = 2.2, hs = 8 * hp + 2;
  const hx = cx - (a.hearts * hs) / 2;
  doc.css('.hb{animation:hb 1.6s ease-in-out infinite}@keyframes hb{0%,100%{transform:translateY(0)}10%{transform:translateY(-3px)}20%{transform:translateY(0)}}');
  for (let i = 0; i < a.hearts; i++) doc.add(`<g class="hb" style="animation-delay:${n(i * 0.08)}s">${sprite(HEART, HEART_PAL, { scale: hp, x: hx + i * hs, y: 290 })}</g>`);

  // --- barra de XP
  const bw = 280, bx = cx - bw / 2, by = 352;
  doc.def('xpg', '<linearGradient id="xpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8ff5a"/><stop offset="1" stop-color="#3fb31c"/></linearGradient>');
  doc.css('.xp{animation:xp 2.5s ease-out backwards}@keyframes xp{from{transform:scaleX(0)}}');
  doc.add(rect(bx - 2, by - 2, bw + 4, 14, '#000'), rect(bx, by, bw, 10, '#2b2b2b'));
  doc.add(`<g class="xp" style="transform-origin:${bx}px 0"><rect x="${bx}" y="${by}" width="${n(bw * 0.72)}" height="10" fill="url(#xpg)"/></g>`);
  for (let i = 1; i < 18; i++) doc.add(rect(bx + (bw / 18) * i, by, 2, 10, '#000', 'opacity=".55"'));
  const lvl = String(a.level);
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) doc.add(text(doc, lvl, { x: cx + dx, y: by - 6 + dy, px: 2.5, fill: '#000', shadow: false, anchor: 'middle' }));
  doc.add(text(doc, lvl, { x: cx, y: by - 6, px: 2.5, fill: '#80FF20', shadow: false, anchor: 'middle' }));

  // --- tooltip
  const tx = 380, ty = 16, tw = 604, px = 2.5, lh = 26;
  const lines = [
    { t: cfg.displayName, c: MC.purple, bold: true, px: 3 },
    { t: a.role, c: MC.gray },
    { gap: 10 },
    ...a.enchantments.map((t) => ({ t, c: MC.gray })),
    { gap: 10 },
    { t: 'Cuando está en la mano principal:', c: MC.gray },
    ...a.attributes.map((t) => ({ t: ` ${t}`, c: MC.blue })),
    { gap: 10 },
    { t: `github:${cfg.username}`, c: MC.darkGray },
  ];
  const th = lines.reduce((s, l) => s + (l.gap ?? lh), 0) + 30;
  doc.add(tooltip(doc, tx, ty, tw, th, 3));
  let y = ty + 40, i = 0;
  for (const l of lines) {
    if (l.gap) { y += l.gap; continue; }
    doc.add(`<g class="ln" style="animation-delay:${n(0.3 + i++ * 0.12)}s">${text(doc, l.t, { x: tx + 20, y, px: l.px || px, fill: l.c, bold: l.bold })}</g>`);
    y += lh;
  }
  return doc;
}
