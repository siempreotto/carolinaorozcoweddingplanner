// Arma los campos del CMS a partir de los JSON de textos, para no duplicar a mano
// cada clave. Si se agrega un texto al JSON, aparece solo en /admin tras el siguiente despliegue.
import type { TinaField } from 'tinacms';

const nombres: Record<string, string> = {
  es: 'Español', en: 'English', titulo: 'Título', h1: 'Titular (H1)', desc: 'Descripción para Google (máx. 160)',
  etiqueta: 'Etiqueta', lead: 'Entradilla', cuerpo: 'Texto', texto: 'Texto', enlace: 'Texto del enlace', nota: 'Nota interna',
  kicker: 'Antetítulo', cita: 'Cita', citaQuien: 'Quién lo dice', quien: 'Quién', donde: 'Dónde', foto: 'Marcador de foto',
  fotoAlt: 'Descripción de la foto (alt)', foto2Alt: 'Descripción de la segunda foto (alt)', imagenAlt: 'Descripción de la foto (alt)',
  datos: 'Datos', datosEt: 'Etiqueta de datos', faq: 'Preguntas frecuentes', faqEt: 'Etiqueta de preguntas', faqH: 'Titular de preguntas',
  pasos: 'Pasos', lista: 'Lista', tiempos: 'Tiempos', porque: 'Puntos', sobre: 'Sobre Carolina', indice: 'Índice de bodas',
  testimonio: 'Testimonio', iglesia: 'Bodas por la Iglesia', colombia: 'Casarse en Colombia', proceso: 'Cómo trabajo',
  cta: 'Llamado final', credito: 'Crédito de fotos', bodas: 'Bodas', escribeme: 'Escríbeme', todas: 'Ver todas',
  otro: 'Aviso en el otro idioma', otroIdioma: 'Aviso en el otro idioma', otroEnlace: 'Enlace al otro idioma',
};
const nombre = (k: string) => nombres[k] ?? k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
const esLargo = (v: unknown) => typeof v === 'string' && v.length > 90;

function campo(clave: string, valor: unknown): TinaField {
  const label = nombre(clave);
  if (Array.isArray(valor)) {
    const muestra = valor[0];
    if (muestra && typeof muestra === 'object') {
      return {
        type: 'object', name: clave, label, list: true,
        ui: { itemProps: (item: Record<string, string>) => ({ label: item?.titulo ?? item?.etiqueta ?? label }) },
        fields: Object.entries(muestra).map(([k, v]) => campo(k, v)),
      } as TinaField;
    }
    return { type: 'string', name: clave, label, list: true } as TinaField;
  }
  if (valor && typeof valor === 'object') {
    return { type: 'object', name: clave, label, fields: Object.entries(valor).map(([k, v]) => campo(k, v)) } as TinaField;
  }
  return {
    type: 'string', name: clave, label,
    ui: esLargo(valor) || clave === 'desc' ? { component: 'textarea' } : undefined,
  } as TinaField;
}

export const camposDe = (datos: Record<string, unknown>): TinaField[] => Object.entries(datos).map(([k, v]) => campo(k, v));
