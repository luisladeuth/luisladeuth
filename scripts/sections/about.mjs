// "Sobre mí": cabeza del jugador en 3D con su nombre + tarjeta de información con estilo de tooltip de Minecraft.
import { Doc, rect, text, textWidth, ADV } from '../lib/core.mjs';
import { playerHead } from '../lib/blocks.mjs';
import { tooltip, MC } from '../lib/ui.mjs';

const W = 1000, H = 380;

/** Ajusta un texto a líneas de como máximo `max` caracteres, respetando palabras. */
export function wrap(str, max) {
  const out = [];
  let line = '';
  for (const w of str.split(/\s+/)) {
    if (line && (line + ' ' + w).length > max) { out.push(line); line = w; }
    else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  return out;
}

export function about(cfg) {
  const a = cfg.about;
  const doc = new Doc(W, H, { title: `${cfg.displayName} — ${a.role}` });
  doc.css('.bob{animation:bob 4s ease-in-out infinite}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}');

  // --- jugador
  const cx = 180, headY = 92, headS = 180;
  const tagW = textWidth(cfg.username, 2) + 16;
  doc.add(`<g class="bob">`,
    rect(cx - tagW / 2, headY - 52, tagW, 26, '#000', 'opacity=".4"'),
    text(doc, cfg.username, { x: cx, y: headY - 33, px: 2, fill: '#fff', anchor: 'middle', shadow: false }),
    playerHead(cx, headY, headS),
    `</g>`);
  const sy = headY + headS + 22;
  doc.add(`<rect x="${cx - 70}" y="${sy}" width="140" height="8" fill="#000" opacity=".3"/><rect x="${cx - 52}" y="${sy - 4}" width="104" height="16" fill="#000" opacity=".3"/>`);

  // --- tarjeta
  const tx = 380, ty = 16, tw = 604, px = 2.4, lh = 26;
  const maxChars = Math.floor((tw - 44) / (ADV * px));
  const lines = [
    { t: cfg.displayName, c: MC.aqua, px: 3 },
    { t: a.role, c: MC.gray },
    { gap: 12 },
    ...wrap(a.bio, maxChars).map((t) => ({ t, c: '#E0E0E0' })),
    { gap: 12 },
    { t: `${a.focusTitle}:`, c: MC.gold },
    ...a.focus.flatMap((f) => wrap(f, maxChars - 2).map((t, i) => ({ t: `${i ? '  ' : '· '}${t}`, c: MC.gray }))),
  ];
  const th = lines.reduce((s, l) => s + (l.gap ?? lh), 0) + 34;
  doc.add(tooltip(doc, tx, ty, tw, th, 3));
  let y = ty + 42;
  for (const l of lines) {
    if (l.gap) { y += l.gap; continue; }
    doc.add(text(doc, l.t, { x: tx + 22, y, px: l.px || px, fill: l.c }));
    y += lh;
  }
  doc.h = Math.max(H, ty + th + 8);
  return doc;
}
