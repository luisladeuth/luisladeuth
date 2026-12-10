// Vista previa local: genera preview.html imitando el perfil de GitHub y saca una captura con Chrome headless.
// Uso: node scripts/preview.mjs [archivo.svg ...] [--light] [--width=1012] [--height=2000] [--delay=ms]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT } from './lib/core.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || `=${d}`).split('=')[1];
const light = args.includes('--light');
const files = args.filter((a) => !a.startsWith('--'));
const width = +opt('width', 1012), height = +opt('height', 2400), delay = +opt('delay', 2500);

let body;
if (files.length) {
  body = files.map((f) => `<img src="${path.resolve(ROOT, f).replace(/\\/g, '/')}" style="max-width:100%;display:block;margin:0 auto 16px">`).join('');
} else {
  // Renderiza el README.md (HTML embebido) reemplazando URLs remotas por archivos locales.
  let md = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  md = md.replace(/https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/(main|output)\//g, (m, b) => `file:///${ROOT.replace(/\\/g, '/')}/${b === 'output' ? 'dist/' : ''}`);
  md = md.replace(/<source[^>]*>/g, (s) => (light ? s.replace('prefers-color-scheme: light', 'all') : s.replace('prefers-color-scheme: dark', 'all')));
  body = md.replace(/^#+ (.*)$/gm, '<h2>$1</h2>');
}
if (args.includes('--static')) {
  // Copia los SVG sin animaciones CSS para revisar el estado final del diseño.
  const dir = path.join(ROOT, 'tmp', 'static');
  fs.mkdirSync(dir, { recursive: true });
  body = body.replace(/(?:file:\/\/\/)?([A-Za-z]:\/[^"]+?\.svg)/g, (m, p) => {
    if (!fs.existsSync(p)) return m;
    const dst = path.join(dir, p.replace(/[:/\\ ]/g, '_'));
    fs.writeFileSync(dst, fs.readFileSync(p, 'utf8').replace('</style>', '*{animation:none!important}</style>'));
    return `file:///${dst.replace(/\\/g, '/')}`;
  });
}
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:${light ? '#ffffff' : '#0d1117'};color:${light ? '#1f2328' : '#e6edf3'};font-family:-apple-system,Segoe UI,sans-serif}
.box{width:${width - 60}px;margin:16px auto;border:1px solid ${light ? '#d0d7de' : '#30363d'};border-radius:6px;padding:24px;box-sizing:border-box}
img{max-width:100%}p{margin:0 0 16px}</style><div class="box">${body}</div>`;
const out = path.join(ROOT, 'tmp', 'preview.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
const shot = path.join(ROOT, 'tmp', `preview${light ? '-light' : ''}.png`);
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--window-size=${width},${height}`, `--timeout=${delay}`, `--screenshot=${shot}`, `file:///${out.replace(/\\/g, '/')}`], { stdio: 'ignore' });
console.log(shot);
