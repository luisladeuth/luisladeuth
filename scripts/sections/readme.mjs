// Genera el README.md del perfil a partir de la config.
export function readme(cfg, { buttons, socials }) {
  const u = cfg.username;
  const raw = (f) => `https://raw.githubusercontent.com/${u}/${u}/main/${f}`;
  const out = (f) => `https://raw.githubusercontent.com/${u}/${u}/output/${f}`;
  const title = (key, alt) => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${raw(`assets/title-${key}-dark.svg`)}" />
  <source media="(prefers-color-scheme: light)" srcset="${raw(`assets/title-${key}-light.svg`)}" />
  <img alt="${alt}" src="${raw(`assets/title-${key}-dark.svg`)}" width="100%" />
</picture>`;
  const nav = buttons.map((b) => `<a href="#${b.anchor}"><img src="${raw(`assets/btn-${b.anchor}.svg`)}" alt="${b.label}" width="24%" /></a>`).join('\n  ');
  const contact = socials.length
    ? `<a id="contacto"></a>
${title('contact', 'Contacto')}

<div align="center">
  ${socials.map((s) => `<a href="${s.url}"><img src="${raw(`assets/social-${s.slug}.svg`)}" alt="${s.label}" width="24%" /></a>`).join('\n  ')}
</div>

<br />

`
    : '';
  const skillsAlt = cfg.inventory.map((r) => `${r.label}: ${r.items.map((i) => i[1]).join(', ')}`).join(' | ');

  return `<!-- Generado por scripts/build.mjs: edita profile.config.mjs y ejecuta "npm run build" -->
<div align="center">
  <img src="${raw('assets/header.svg')}" alt="${cfg.displayName} — ${cfg.about.role}" width="100%" />

  ${nav}
</div>

<br />

<a id="sobre-mi"></a>
${title('about', 'Sobre mí')}

<div align="center">
  <img src="${raw('assets/about.svg')}" alt="${cfg.displayName} — ${cfg.about.role}. ${cfg.about.bio}" width="100%" />
</div>

<br />

<a id="habilidades"></a>
${title('skills', 'Habilidades')}

<div align="center">
  <img src="${raw('assets/inventory.svg')}" alt="Habilidades. ${skillsAlt}" width="88%" />
</div>

<br />

<a id="especialidades"></a>
${title('specialties', 'Especialidades')}

<div align="center">
  <img src="${raw('assets/specialties.svg')}" alt="Especialidades: ${cfg.discs.map((d) => `${d.title} (${d.subtitle})`).join(', ')}" width="100%" />
</div>

<br />

<a id="estadisticas"></a>
${title('stats', 'Estadísticas')}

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

${contact}<img src="${raw('assets/footer.svg')}" alt="" width="100%" />
`;
}
