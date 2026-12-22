/** Texto plano para LLMs (/llms.txt y /llms-full.txt), armado desde el mismo contenido del sitio. */
import { getCollection } from 'astro:content';
import { paginas } from '../content/paginas/textos';
import { nav, contacto } from './rutas';
import { posts, rutaPost } from './blog';

const limpio = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export async function llms(site: URL, completo: boolean) {
  const u = (p: string) => new URL(p, site).href;
  const es = paginas.es, en = paginas.en;
  const bodas = (await getCollection('bodas')).sort((a, b) => a.data.orden - b.data.orden);
  const blogEs = (await posts('es')).filter((p) => !p.data.borrador);
  const blogEn = (await posts('en')).filter((p) => !p.data.borrador);
  const L: string[] = [];
  L.push('# Carolina Orozco · Wedding planner en Colombia', '');
  L.push('> Wedding planner en Colombia especializada en bodas por la Iglesia católica y bodas destino. Más de 10 años de experiencia. Con sede en Medellín y base en Cartagena, Bogotá y Cali; viaja a la ciudad que la pareja elija. / Wedding planner in Colombia specialised in Catholic church weddings and destination weddings, with more than 10 years of experience.', '');
  L.push('- Formación: ingeniera administradora. Wedding planner certificada en Uruguay. Miembro de la Association of Bridal Consultants (ABC).');
  L.push(`- Contacto: ${contacto.email} · WhatsApp ${contacto.whatsappNumero} · Instagram ${contacto.instagramUsuario}`, '');
  L.push('## Páginas (español)');
  nav.es.forEach((n) => L.push(`- [${n.label}](${u(n.href)})`));
  L.push('', '## Pages (English)');
  nav.en.forEach((n) => L.push(`- [${n.label}](${u(n.href)})`));
  L.push('', '## Bodas reales / Real weddings');
  bodas.forEach((b) => L.push(`- [${b.data.pareja[0]} + ${b.data.pareja[1]}](${u(`/es/bodas/${b.id}/`)}) · [EN](${u(`/en/weddings/${b.id}/`)})`));
  if (blogEs.length || blogEn.length) {
    L.push('', '## Blog');
    [...blogEs, ...blogEn].forEach((p) => L.push(`- [${p.data.titulo}](${u(rutaPost(p))}): ${p.data.descripcion}`));
  }
  if (!completo) { L.push('', `Versión completa: ${u('/llms-full.txt')}`); return L.join('\n') + '\n'; }

  for (const [lang, x] of [['es', es], ['en', en]] as const) {
    L.push('', `## ${lang === 'es' ? 'Bodas por la Iglesia' : 'Church weddings'} (${lang})`);
    L.push(limpio(x.iglesia.lead), limpio(x.iglesia.ceremoniaTxt));
    x.iglesia.tiempos.forEach(([k, v]) => L.push(`- ${k}: ${limpio(v)}`));
    L.push('', `## ${lang === 'es' ? 'Bodas destino: casarse en Colombia desde el exterior' : 'Destination weddings: marrying in Colombia from abroad'} (${lang})`);
    L.push(limpio(x.colombia.lead));
    x.colombia.porque.forEach(([k, v]) => L.push(`- ${k}: ${limpio(v)}`));
    L.push('', `## ${lang === 'es' ? 'Preguntas frecuentes' : 'FAQ'} (${lang})`);
    x.sobre.faq.forEach(([q, a]) => L.push(`### ${limpio(q)}`, limpio(a)));
  }
  for (const p of [...blogEs, ...blogEn]) L.push('', `## ${p.data.titulo}`, u(rutaPost(p)), '', (p.body ?? '').trim());
  return L.join('\n') + '\n';
}
