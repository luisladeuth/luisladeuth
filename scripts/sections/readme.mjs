// Genera el README.md del perfil a partir de la config.
export function readme(cfg, { titles, buttons, socials }) {
  const u = cfg.username;
  const raw = (f) => `https://raw.githubusercontent.com/${u}/${u}/main/${f}`;
  const out = (f) => `https://raw.githubusercontent.com/${u}/${u}/output/${f}`;
  const pic = (name, alt) => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${raw(`assets/title-${name}-dark.svg`)}" />
  <source media="(prefers-color-scheme: light)" srcset="${raw(`assets/title-${name}-light.svg`)}" />
  <img alt="${alt}" src="${raw(`assets/title-${name}-dark.svg`)}" width="100%" />
</picture>`;
  const t = Object.fromEntries(titles.map((x) => [x.key, pic(x.key, x.label)]));
  const nav = buttons.map((b) => `<a href="#${b.anchor}"><img src="${raw(`assets/btn-${b.anchor}.svg`)}" alt="${b.label}" width="24%" /></a>`).join('\n  ');
  const social = socials.map((s) => `<a href="${s.url}"><img src="${raw(`assets/social-${s.slug}.svg`)}" alt="${s.label}" width="24%" /></a>`).join('\n  ');

  return `<!-- Generado por scripts/build.mjs — edita profile.config.mjs y ejecuta "npm run build" -->
<div align="center">
  <img src="${raw('assets/header.svg')}" alt="${cfg.logo} — ${cfg.edition}" width="100%" />

  ${nav}
</div>

<br />

<a id="sobre-mi"></a>
${t.about}

<div align="center">
  <img src="${raw('assets/about.svg')}" alt="${cfg.displayName} — ${cfg.about.role}" width="100%" />
</div>

<br />

<a id="inventario"></a>
${t.inventory}

<div align="center">
  <img src="${raw('assets/inventory.svg')}" alt="Inventario de habilidades: ${cfg.inventory.map((r) => `${r.label}: ${r.items.map((i) => i[1]).join(', ')}`).join(' | ')}" width="88%" />
</div>

<br />

<a id="jukebox"></a>
${t.jukebox}

<div align="center">
  <img src="${raw('assets/jukebox.svg')}" alt="Jukebox — Sonando: ${cfg.nowPlaying}" width="100%" />
</div>

<br />

<a id="estadisticas"></a>
${t.stats}

<div align="center">
  <img src="${out('stats.svg')}" alt="Estadísticas de GitHub" width="100%" />
  <br /><br />
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="${out('minecraft-night.svg')}" />
    <source media="(prefers-color-scheme: light)" srcset="${out('minecraft-day.svg')}" />
    <img alt="Contribuciones en 3D con bloques de Minecraft" src="${out('minecraft-night.svg')}" width="100%" />
  </picture>
</div>

<br />

${t.advancements}

<div align="center">
  <img src="${raw('assets/advancements.svg')}" alt="Logros" width="100%" />
</div>

<br />

<a id="contacto"></a>
${t.contact}

<div align="center">
  ${social}
</div>

<br />

<div align="center">
  <img src="${raw('assets/footer.svg')}" alt="¡Gracias por visitar!" width="100%" />
  <br />
  <img src="https://komarev.com/ghpvc/?username=${u}&label=Visitantes&color=55aa33&style=pixel" alt="Visitantes" />
</div>
`;
}
