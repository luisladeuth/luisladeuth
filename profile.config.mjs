// ============================================================================
//  CONFIGURACIÓN DEL PERFIL — edita este archivo y ejecuta `npm run build`.
//  Todos los SVG y el README.md se regeneran a partir de aquí.
// ============================================================================

export default {
  username: 'luisladeuth',
  displayName: 'Luis',
  /** Texto del logo gigante de piedra. Recomendado: 6–12 caracteres. */
  logo: 'LUISLADEUTH',
  /** Línea discreta debajo del logo. Déjala vacía ('') para no mostrar nada. */
  tagline: 'FULL STACK DEVELOPER · UX/UI DESIGNER',

  /** Tarjeta "Sobre mí". Los textos largos se ajustan solos al ancho. */
  about: {
    role: 'Full Stack Developer & UX/UI Designer',
    bio: 'Desarrollo productos web de punta a punta: desde la investigación con usuarios y el diseño de interfaces hasta APIs, bases de datos y despliegue.',
    focusTitle: 'Enfoque',
    focus: ['Interfaces accesibles y consistentes', 'APIs claras y bien documentadas', 'Sistemas de diseño y prototipado', 'Rendimiento y buenas prácticas'],
  },

  /**
   * Inventario de habilidades. Los IDs son los de https://skillicons.dev (deben existir en /icons).
   * Para agregar uno nuevo: `npm run icons -- <id>` y luego añádelo aquí.
   */
  inventory: [
    { label: 'Frontend', items: [['html', 'HTML5'], ['css', 'CSS3'], ['js', 'JavaScript'], ['ts', 'TypeScript'], ['react', 'React'], ['nextjs', 'Next.js'], ['astro', 'Astro'], ['tailwind', 'Tailwind CSS'], ['vite', 'Vite']] },
    { label: 'Backend', items: [['nodejs', 'Node.js'], ['express', 'Express'], ['nestjs', 'NestJS'], ['python', 'Python'], ['php', 'PHP'], ['java', 'Java'], ['graphql', 'GraphQL']] },
    { label: 'Bases de datos', items: [['postgres', 'PostgreSQL'], ['mysql', 'MySQL'], ['mongodb', 'MongoDB'], ['redis', 'Redis'], ['prisma', 'Prisma'], ['firebase', 'Firebase'], ['supabase', 'Supabase']] },
    { label: 'DevOps', items: [['git', 'Git'], ['github', 'GitHub'], ['docker', 'Docker'], ['linux', 'Linux'], ['aws', 'AWS'], ['vercel', 'Vercel'], ['postman', 'Postman'], ['vscode', 'VS Code']] },
    { label: 'Diseño UX/UI', items: [['figma', 'Figma'], ['ps', 'Photoshop'], ['ai', 'Illustrator'], ['blender', 'Blender'], ['threejs', 'Three.js'], ['sass', 'Sass']] },
  ],
  /** Barra principal (9 tecnologías). Se recorre con una animación de selección. */
  hotbar: [['ts', 'TypeScript', 'Lenguaje principal'], ['react', 'React', 'Interfaces'], ['nextjs', 'Next.js', 'Aplicaciones web'], ['nodejs', 'Node.js', 'APIs y servicios'], ['postgres', 'PostgreSQL', 'Datos'], ['tailwind', 'Tailwind CSS', 'Estilos'], ['figma', 'Figma', 'Prototipos UX/UI'], ['docker', 'Docker', 'Contenedores'], ['git', 'Git', 'Control de versiones']],
  /** Mesa de fabricación 3x3 (null = casilla vacía). */
  crafting: {
    grid: ['figma', 'ts', 'react', 'nodejs', 'express', 'postgres', 'docker', 'git', 'vercel'],
    result: ['Producto', 'completo'],
    lines: ['Diseño', '+ Frontend', '+ Backend', '+ Despliegue'],
  },

  /** Especialidades: máximo 4 discos en marcos. title ≤ 12 y subtitle ≤ 15 caracteres. */
  discs: [
    { title: 'Frontend', subtitle: 'React · Next', color: '#55FFFF' },
    { title: 'Backend', subtitle: 'Node · APIs', color: '#55FF55' },
    { title: 'UX/UI', subtitle: 'Figma · UX', color: '#FF55FF' },
    { title: 'DevOps', subtitle: 'Docker · CI', color: '#FFAA00' },
  ],

  /**
   * Contacto. Deja `url` vacío para ocultar el botón; si todos están vacíos, la sección no aparece.
   * Ejemplos: 'https://www.linkedin.com/in/tu-usuario', 'mailto:tu@email.com', 'https://tu-portafolio.dev'
   */
  socials: [
    { label: 'LinkedIn', url: '' },
    { label: 'Portafolio', url: '' },
    { label: 'Email', url: '' },
  ],
};
