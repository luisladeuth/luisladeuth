// ============================================================================
//  CONFIGURACIÓN DEL PERFIL — edita este archivo y ejecuta `npm run build`.
//  Todos los SVG y el README.md se regeneran a partir de aquí.
// ============================================================================

export default {
  username: 'luisladeuth',
  displayName: 'Luis',
  /** Texto del logo gigante (estilo título de Minecraft). Recomendado: 6–12 caracteres. */
  logo: 'LUISLADEUTH',
  /** Línea debajo del logo, como el "JAVA EDITION". */
  edition: 'FULL STACK & UX/UI EDITION',
  /** Frases amarillas que rotan (splash text). Máximo ~17 caracteres cada una. */
  splashes: ['¡Pixel perfect!', '¡Con TypeScript!', '¡Figma → deploy!', '¡Hecho a mano!', '¡Sin bugs (casi)!'],
  version: 'Full Stack Edition 1.0',

  /** Tarjeta "Sobre mí" (tooltip de ítem encantado). */
  about: {
    role: 'Full Stack Developer & UX/UI Designer',
    level: 24, // número verde de la barra de experiencia
    hearts: 10,
    enchantments: ['Código Limpio V', 'Diseño Centrado en el Usuario IV', 'Arquitectura de APIs III', 'Pixel Perfect X'],
    attributes: ['+10 Creatividad', '+5 Velocidad de Entrega', '+∞ Café por Hora'],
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
  /** Barra rápida (tus 9 favoritas). Se recorre con una animación de selección. */
  hotbar: [['ts', 'TypeScript', 'Lenguaje principal'], ['react', 'React', 'Interfaces'], ['nextjs', 'Next.js', 'Full stack web'], ['nodejs', 'Node.js', 'APIs y servicios'], ['postgres', 'PostgreSQL', 'Datos'], ['tailwind', 'Tailwind CSS', 'Estilos'], ['figma', 'Figma', 'Prototipos UX/UI'], ['docker', 'Docker', 'Contenedores'], ['git', 'Git', 'Control de versiones']],
  /** Receta de crafteo 3x3 (null = casilla vacía). */
  crafting: {
    grid: ['figma', 'ts', 'react', 'nodejs', 'express', 'postgres', 'docker', 'git', 'vercel'],
    result: ['Producto', 'Full Stack'],
    lines: ['UX/UI + Front', '+ Back + Datos', '+ Deploy ='],
  },

  /** Jukebox: máximo 4 discos en marcos de ítem. title ≤ 12 y subtitle ≤ 15 caracteres. */
  nowPlaying: 'luisladeuth - Full Stack Vibes',
  discs: [
    { title: 'frontend.ogg', subtitle: 'React · Next', color: '#55FFFF' },
    { title: 'backend.ogg', subtitle: 'Node · APIs', color: '#55FF55' },
    { title: 'ux_ui.ogg', subtitle: 'Figma · UX', color: '#FF55FF' },
    { title: 'devops.ogg', subtitle: 'Docker · CI', color: '#FFAA00' },
  ],

  /** Logros (toasts). icon = bloque isométrico; type 'challenge' sale en morado. */
  advancements: [
    { title: 'Hola, mundo', desc: 'Primer console.log()', icon: 'grass' },
    { title: 'Full Stack', desc: 'Del pixel a la base de datos', icon: 'crafting' },
    { title: 'Ojo de diseñador', desc: 'El usuario siempre primero', icon: 'emerald' },
    { title: '¡Diamantes!', desc: 'Código que brilla', icon: 'diamond' },
    { title: 'Cazabugs', desc: 'Debuggear en producción', icon: 'redstone' },
    { title: 'Deploy en viernes', desc: 'Y nada explotó', icon: 'tnt', type: 'challenge' },
  ],

  /**
   * Redes / contacto. Deja `url` vacío para ocultar el botón.
   * Ejemplos: 'https://www.linkedin.com/in/tu-usuario', 'mailto:tu@email.com', 'https://tu-portafolio.dev'
   */
  socials: [
    { label: 'GitHub', url: 'https://github.com/luisladeuth' },
    { label: 'LinkedIn', url: '' },
    { label: 'Portafolio', url: '' },
    { label: 'Email', url: '' },
  ],
};
