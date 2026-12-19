import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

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
  }),
});

export const collections = { bodas };
