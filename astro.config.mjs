// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Dominio canónico. Por ahora el de Vercel; al conectar el dominio propio, cambiar SITE_URL en Vercel.
const SITIO = process.env.SITE_URL || 'https://carolinaorozcoweddingplanner.vercel.app';
// Fuera del sitemap: borradores del blog, styleguide y la raíz (redirige a /es/)
import { readdirSync, readFileSync } from 'node:fs';
const borradores = ['es', 'en'].flatMap((l) => readdirSync(`./src/content/blog/${l}`)
  .filter((f) => /borrador:\s*true/.test(readFileSync(`./src/content/blog/${l}/${f}`, 'utf8')))
  .map((f) => `/${l}/blog/${f.replace(/\.mdx$/, '')}/`));

// Pares ES ↔ EN para el hreflang del sitemap (las rutas no se llaman igual en cada idioma)
const pares = [['/es/', '/en/'], ['/es/bodas/', '/en/weddings/'], ['/es/bodas-por-la-iglesia/', '/en/church-weddings/'],
  ['/es/casarse-en-colombia/', '/en/marry-in-colombia/'], ['/es/sobre-carolina/', '/en/about-carolina/'],
  ['/es/escribeme/', '/en/inquire/'], ['/es/blog/', '/en/blog/']];
readdirSync('./src/content/bodas').forEach((f) => { const id = f.replace(/\.mdx$/, ''); pares.push([`/es/bodas/${id}/`, `/en/weddings/${id}/`]); });
readdirSync('./src/content/blog/es').forEach((f) => {
  const t = readFileSync(`./src/content/blog/es/${f}`, 'utf8').match(/traduccion:\s*"?([\w-]+)"?/);
  if (t) pares.push([`/es/blog/${f.replace(/\.mdx$/, '')}/`, `/en/blog/${t[1]}/`]);
});
const otroIdioma = new Map(pares.flatMap(([a, b]) => [[a, { es: a, en: b }], [b, { es: a, en: b }]]));

export default defineConfig({
  site: SITIO,
  integrations: [mdx(), sitemap({
    filter: (u) => { const p = new URL(u).pathname; return p !== '/' && !p.startsWith('/styleguide') && !p.startsWith('/admin') && !borradores.includes(p); },
    serialize(item) {
      const par = otroIdioma.get(new URL(item.url).pathname);
      if (par) item.links = [
        { lang: 'es-CO', url: new URL(par.es, SITIO).href },
        { lang: 'en', url: new URL(par.en, SITIO).href },
        { lang: 'x-default', url: new URL(par.es, SITIO).href },
      ];
      return item;
    },
  })],
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  // Fotos subidas desde /admin a Vercel Blob: Astro las descarga y optimiza en el build
  image: { layout: 'constrained', remotePatterns: [{ protocol: 'https', hostname: '**.public.blob.vercel-storage.com' }] },
});
