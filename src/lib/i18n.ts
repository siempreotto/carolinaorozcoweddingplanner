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
  },
  en: {
    saltarContenido: 'Skip to content',
    escribeme: 'Inquire',
    umbralAbrir: 'Open the invitation',
    umbralSaltar: 'Skip',
    umbralPara: 'For',
    umbralDefecto: 'An invitation from Carolina Orozco',
    umbralEtiqueta: 'Invitation',
  },
} as const;
