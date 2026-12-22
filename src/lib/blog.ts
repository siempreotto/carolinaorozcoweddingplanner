import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './i18n';

export type Post = CollectionEntry<'blog'>;

export const categorias: Record<Post['data']['categoria'], Record<Lang, string>> = {
  'iglesia': { es: 'Bodas por la Iglesia', en: 'Church weddings' },
  'casarse-en-colombia': { es: 'Casarse en Colombia', en: 'Marrying in Colombia' },
  'destinos': { es: 'Destinos', en: 'Destinations' },
  'planeacion': { es: 'Planeación', en: 'Planning' },
};

/** "es/requisitos-boda-catolica" → "requisitos-boda-catolica" */
export const slug = (p: Post) => p.id.split('/').slice(1).join('/');
export const idioma = (p: Post) => p.id.split('/')[0] as Lang;
export const rutaPost = (p: Post) => `/${idioma(p)}/blog/${slug(p)}/`;

export async function posts(lang: Lang) {
  return (await getCollection('blog', (p) => idioma(p) === lang))
    .sort((a, b) => b.data.fecha.valueOf() - a.data.fecha.valueOf());
}

export function minutos(cuerpo = '') {
  const palabras = cuerpo.replace(/<[^>]+>|[#*_>`\[\]()-]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(palabras / 220));
}

export const fecha = (d: Date, lang: Lang) =>
  d.toLocaleDateString(lang === 'es' ? 'es-CO' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
