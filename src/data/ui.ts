import type { Locale } from './resume';

export const ui = {
  en: {
    resume: 'Resume', skip: 'Skip to resume', language: 'Language', summary: 'Professional summary',
    experience: 'Experience', skills: 'Skills', education: 'Education', certifications: 'Certifications',
    languages: 'Spoken languages', contact: 'Contact', present: 'Present', training: 'Training',
    company: 'Company website', print: 'Print resume', email: 'Email', avatar: 'Cartoon portrait of Pavel Beletsky',
    heroSkills: ['Python', 'Software Engineering', 'Networking', 'Access Control', 'CCTV', 'Electronics'],
    status: 'System status', statusNote: 'profile loaded',
    statusValues: ['online', 'online', 'online', 'unlimited', 'satisfied', 'true'],
    terminal: 'Interactive terminal', input: 'Command', run: 'Run', output: 'Command output',
    tip: 'Type help for commands.', invalid: 'Invalid arguments or path. Type help for command usage.',
    unsupported: 'Unsupported command. Type help for available commands.',
    unsupportedJokes: [
      "I'm a resume, not your Linux server.",
      'Nice try, Mr. Robot.',
      "Error 418: I'm a teapot.",
      "This is not the terminal you're looking for.",
      'Segmentation fault (emotionally).',
      'Your command has been successfully ignored.',
      'Unexpected command. Coffee required.',
      '404: Command went out for coffee.',
      "Congratulations! You've discovered an unsupported feature.",
    ],
    denied: 'Permission denied. Type help for commands.', opened: 'Opened', closed: 'Closed',
    expanded: 'Expanded all sections.', collapsed: 'Collapsed all sections.', cleared: 'Output cleared.',
    same: 'English is already active.', switching: 'Switching to Spanish…', matches: 'Completions',
    boot: 'Starting resume', skipBoot: 'Skip boot', bootDone: 'Resume ready.',
    bootLines: ['Initializing terminal', 'Loading profile', 'Mounting resume sections', 'Checking coffee', 'Locale: en', 'Ready'],
    eggs: ['Coffee dependency: satisfied.', 'Coffee refilled. Back to work.', 'Pavel responds: hello!', 'Request accepted by the coffee machine.', 'Curiosity is still running.', 'You’re already outside the shell.'],
  },
  es: {
    resume: 'Currículum', skip: 'Ir al currículum', language: 'Idioma', summary: 'Resumen profesional',
    experience: 'Experiencia', skills: 'Habilidades', education: 'Formación', certifications: 'Certificaciones',
    languages: 'Idiomas', contact: 'Contacto', present: 'Actualidad', training: 'Formación',
    company: 'Sitio de la empresa', print: 'Imprimir currículum', email: 'Correo', avatar: 'Retrato ilustrado de Pavel Beletsky',
    heroSkills: ['Python', 'Ingeniería de software', 'Redes', 'Control de acceso', 'CCTV', 'Electrónica'],
    status: 'Estado del sistema', statusNote: 'perfil cargado',
    statusValues: ['en línea', 'en línea', 'en línea', 'sin límite', 'satisfecha', 'verdadero'],
    terminal: 'Terminal interactiva', input: 'Comando', run: 'Ejecutar', output: 'Salida de comandos',
    tip: 'Escribe help para ver los comandos.', invalid: 'Argumentos o ruta no válidos. Escribe help para ver cómo usar los comandos.',
    unsupported: 'Comando no compatible. Escribe help para ver los comandos disponibles.',
    unsupportedJokes: [
      'Soy un currículum, no tu servidor Linux.',
      'Buen intento, Mr. Robot.',
      'Error 418: Soy una tetera.',
      'Esta no es la terminal que buscas.',
      'Fallo de segmentación (emocional).',
      'Tu comando se ha ignorado con éxito.',
      'Comando inesperado. Hace falta café.',
      '404: El comando salió a tomar café.',
      '¡Enhorabuena! Has descubierto una función no disponible.',
    ],
    denied: 'Permiso denegado. Escribe help para ver los comandos.', opened: 'Se abrió', closed: 'Se cerró',
    expanded: 'Se expandieron todas las secciones.', collapsed: 'Se cerraron todas las secciones.', cleared: 'Se borró la salida.',
    same: 'El español ya está activo.', switching: 'Cambiando a inglés…', matches: 'Coincidencias',
    boot: 'Iniciando currículum', skipBoot: 'Saltar inicio', bootDone: 'Currículum listo.',
    bootLines: ['Iniciando terminal', 'Cargando perfil', 'Montando secciones', 'Comprobando el café', 'Idioma: es', 'Listo'],
    eggs: ['Dependencia de café: satisfecha.', 'Café recargado. A trabajar.', 'Pavel responde: ¡hola!', 'La cafetera aceptó la solicitud.', 'La curiosidad sigue en ejecución.', 'Ya estás fuera de la terminal.'],
  },
};

export function formatStatusExperience(locale: Locale, years: number) {
  return locale === 'en' ? `${years}+ years` : `más de ${years} años`;
}

export function statusEntries(locale: Locale, years: number) {
  const [software, security, networking, curiosity, coffee, ready] = ui[locale].statusValues;
  return Object.entries({
    software_engineering: software,
    security_systems: security,
    networking,
    experience: formatStatusExperience(locale, years),
    curiosity,
    coffee_dependency: coffee,
    ready_for_new_projects: ready,
  });
}
