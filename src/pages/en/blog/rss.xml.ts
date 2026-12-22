import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { posts, rutaPost } from '../../../lib/blog';
export async function GET(context: APIContext) {
  const lista = (await posts('en')).filter((p) => !p.data.borrador);
  return rss({
    title: 'Carolina Orozco · Journal',
    description: 'Catholic and destination weddings in Colombia.',
    site: context.site!,
    items: lista.map((p) => ({ title: p.data.titulo, description: p.data.descripcion, pubDate: p.data.fecha, link: rutaPost(p) })),
    customData: '<language>en</language>',
  });
}
