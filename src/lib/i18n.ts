// Microcopy de interfaz (08-bilingue.md). Lo que no está en la tabla queda marcado para aprobación de Carolina.
export type Lang = 'es' | 'en';
export const t = {
  es: {
    saltarContenido: 'Saltar al contenido',
    escribeme: 'Escríbeme',
    // Umbral: no está en la tabla del sistema → pendiente de aprobación
    umbralAbrir: 'Abrir la invitación',
    umbralSaltar: 'Saltar',
    umbralPara: 'Para',
    umbralDefecto: 'Una invitación de Carolina Orozco',
    umbralEtiqueta: 'Invitación',
    umbralUstedes: 'Para ustedes',
    menu: 'Menú', cerrar: 'Cerrar', principal: 'Principal', inicio: 'inicio',
    whatsappCta: '¿Prefieren WhatsApp? Escríbanme aquí',
    pieFrase: 'Las buenas decisiones y los grandes amores <em>se celebran.</em>',
    pieDonde: 'Dónde', pieDondeTxt: 'Medellín, con base en Cartagena, Bogotá y Cali.',
    pieCreditos: 'Fotografía: créditos en cada boda · Diseño del sitio: [por confirmar]',
  },
  en: {
    saltarContenido: 'Skip to content',
    escribeme: 'Inquire',
    umbralAbrir: 'Open the invitation',
    umbralSaltar: 'Skip',
    umbralPara: 'For',
    umbralDefecto: 'An invitation from Carolina Orozco',
    umbralEtiqueta: 'Invitation',
    umbralUstedes: 'For you',
    menu: 'Menu', cerrar: 'Close', principal: 'Main', inicio: 'home',
    whatsappCta: 'Prefer WhatsApp? Message me here',
    // Frase del pie, dónde y créditos en inglés: pendientes de aprobación de Carolina
    pieFrase: 'Good decisions and great loves <em>are worth celebrating.</em>',
    pieDonde: 'Where', pieDondeTxt: 'Medellín, with bases in Cartagena, Bogotá and Cali.',
    pieCreditos: 'Photography: credits on each wedding · Site design: [to be confirmed]',
  },
} as const;
