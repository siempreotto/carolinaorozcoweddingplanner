import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

// /admin guarda las referencias como ruta del archivo ("src/content/bodas/jose-y-caro.mdx"); Astro usa el id.
// Vacío ("") = sin boda relacionada.
const idBoda = (v: unknown) => (typeof v === 'string' ? (v.trim() ? v.replace(/^.*\//, '').replace(/\.mdx?$/, '') : undefined) : v);
const refBoda = () => z.preprocess(idBoda, reference('bodas'));

// Cada boda: lo que no esté confirmado por Carolina se escribe "[por confirmar]", nunca se inventa.
const bodas = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/bodas' }),
  schema: z.object({
    pareja: z.tuple([z.string(), z.string()]),
    lugar: z.string(),
    iglesia: z.string(),
    ciudad: z.string(),
    anio: z.string(),
    portada: z.string(),
    destacada: z.boolean().default(false),
    orden: z.number().default(99),
    // Nota interna visible en el índice mientras falte confirmar
    nota: z.string().optional(),
    // Relato en dos o tres frases, como lo cuenta Carolina. El inglés es borrador hasta que ella lo apruebe.
    relato: z.object({
      es: z.object({ frase: z.string(), cuerpo: z.string() }),
      en: z.object({ frase: z.string(), cuerpo: z.string() }),
    }).optional(),
    // Secuencia editorial (12–30): ruta en src/assets/fotos, alt ES/EN, blanco y negro opcional
    fotos: z.array(z.object({ src: z.string(), es: z.string(), en: z.string(), bn: z.boolean().optional() })).default([]),
    // En /admin es una lista {rol, nombre}; aquí queda como objeto rol → nombre
    creditos: z.preprocess(
      (v) => (Array.isArray(v) ? Object.fromEntries(v.filter((c) => c?.rol).map((c) => [c.rol, c.nombre ?? '[por confirmar]'])) : v),
      z.record(z.string(), z.string()),
    ).default({}),
  }),
});

// Testimonios en video vertical (9:16) de invitados y familia, cada uno enlazado a su boda.
// El video vive en Vercel Blob (Carolina lo sube desde /admin). Sin video: espacio marcado.
const testimonios = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/testimonios' }),
  schema: z.object({
    boda: refBoda(),
    video: z.string().url().optional().or(z.literal('').transform(() => undefined)),
    poster: z.string().url().optional().or(z.literal('').transform(() => undefined)),
    subtitulos: z.string().url().optional().or(z.literal('').transform(() => undefined)),
    quien: z.object({ es: z.string(), en: z.string() }),
    cita: z.object({ es: z.string(), en: z.string() }),
    orden: z.number().default(99),
    publicado: z.boolean().default(true),
  }),
});

// Blog ES/EN (src/content/blog/es|en/*.mdx). `traduccion` = slug del mismo post en el otro idioma (hreflang).
// `borrador: true`: se ve en el sitio con aviso, pero con noindex y fuera del sitemap/RSS hasta que Carolina lo apruebe.
export const categoriasBlog = ['iglesia', 'casarse-en-colombia', 'destinos', 'planeacion'] as const;
const blog = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/blog' }),
  schema: z.object({
    titulo: z.string(),
    descripcion: z.string().max(170),
    fecha: z.coerce.date(),
    actualizado: z.coerce.date().optional(),
    portada: z.string(),
    portadaAlt: z.string(),
    categoria: z.enum(categoriasBlog),
    boda: refBoda().optional(),
    traduccion: z.string().optional(),
    faq: z.array(z.object({ p: z.string(), r: z.string() })).default([]),
    borrador: z.boolean().default(false),
  }),
});

export const collections = { bodas, testimonios, blog };
