import type { Lang } from './i18n';

export const nav = {
  es: [
    { id: 'bodas', href: '/es/bodas/', label: 'Bodas' },
    { id: 'iglesia', href: '/es/bodas-por-la-iglesia/', label: 'Bodas por la Iglesia', menu: 'Bodas por la <em>Iglesia</em>' },
    { id: 'colombia', href: '/es/casarse-en-colombia/', label: 'Casarse en Colombia' },
    { id: 'sobre', href: '/es/sobre-carolina/', label: 'Sobre Carolina' },
    { id: 'blog', href: '/es/blog/', label: 'Blog' },
    { id: 'escribeme', href: '/es/escribeme/', label: 'Escríbeme', cta: true },
  ],
  en: [
    { id: 'bodas', href: '/en/weddings/', label: 'Weddings' },
    { id: 'iglesia', href: '/en/church-weddings/', label: 'Church weddings', menu: '<em>Church</em> weddings' },
    { id: 'colombia', href: '/en/marry-in-colombia/', label: 'Marry in Colombia' },
    { id: 'sobre', href: '/en/about-carolina/', label: 'About Carolina' },
    { id: 'blog', href: '/en/blog/', label: 'Journal' },
    { id: 'escribeme', href: '/en/inquire/', label: 'Inquire', cta: true },
  ],
} satisfies Record<Lang, { id: string; href: string; label: string; menu?: string; cta?: boolean }[]>;

/** Ruta equivalente en el otro idioma */
export function alterna(lang: Lang, id: string | 'inicio'): string {
  const otro: Lang = lang === 'es' ? 'en' : 'es';
  if (id === 'inicio') return `/${otro}/`;
  if (id.startsWith('/')) return id;
  return nav[otro].find((n) => n.id === id)?.href ?? `/${otro}/`;
}

export const contacto = {
  email: 'direccion@carolinaorozco.com',
  whatsappNumero: '+57 300 645 3880',
  whatsapp: {
    es: 'https://wa.me/573006453880?text=Hola%20Caro%2C%20estaba%20viendo%20tu%20p%C3%A1gina%20web%20y%20tengo%20una%20pregunta%E2%80%A6',
    en: 'https://wa.me/573006453880?text=Hi%20Caro%2C%20I%20was%20looking%20at%20your%20website%20and%20have%20a%20question%E2%80%A6',
  },
  instagram: 'https://www.instagram.com/carolinaorozco_weddingplanner/',
  instagramUsuario: '@carolinaorozco_weddingplanner',
};
