/** Datos estructurados (schema.org). Solo hechos ya publicados en el sitio: nada inventado. */
import { contacto } from './rutas';
import type { Lang } from './i18n';

export function negocio(site: URL, lang: Lang) {
  const url = new URL(`/${lang}/`, site).href;
  const id = new URL('/#negocio', site).href;
  return [
    {
      '@type': 'WebSite', '@id': new URL('/#sitio', site).href, url, name: 'Carolina Orozco',
      inLanguage: lang === 'es' ? 'es-CO' : 'en', publisher: { '@id': id },
    },
    {
      '@type': ['ProfessionalService', 'LocalBusiness'], '@id': id, name: 'Carolina Orozco · Wedding planner', url,
      description: lang === 'es'
        ? 'Wedding planner en Colombia especializada en bodas por la Iglesia católica y bodas destino, con más de 10 años de experiencia.'
        : 'Wedding planner in Colombia specialised in Catholic church weddings and destination weddings, with more than 10 years of experience.',
      telephone: contacto.whatsappNumero.replace(/\s/g, ''), email: contacto.email,
      address: { '@type': 'PostalAddress', addressLocality: 'Medellín', addressRegion: 'Antioquia', addressCountry: 'CO' },
      areaServed: [
        { '@type': 'Country', name: 'Colombia' },
        ...['Medellín', 'Cartagena', 'Bogotá', 'Cali'].map((name) => ({ '@type': 'City', name })),
      ],
      sameAs: [contacto.instagram],
      founder: { '@id': new URL('/#carolina', site).href },
      knowsAbout: lang === 'es'
        ? ['Bodas católicas', 'Bodas destino en Colombia', 'Planeación de bodas', 'Coordinación de bodas']
        : ['Catholic weddings', 'Destination weddings in Colombia', 'Wedding planning', 'Wedding coordination'],
    },
    {
      '@type': 'Person', '@id': new URL('/#carolina', site).href, name: 'Carolina Orozco', jobTitle: 'Wedding planner',
      worksFor: { '@id': id }, sameAs: [contacto.instagram],
      memberOf: { '@type': 'Organization', name: 'Association of Bridal Consultants (ABC)' },
    },
  ];
}

export const grafo = (nodos: object[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': nodos }).replace(/</g, '\\u003c');

export function migas(site: URL, items: [string, string][]) {
  return { '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(path, site).href })) };
}

export function faq(items: { p: string; r: string }[]) {
  return { '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })) };
}
