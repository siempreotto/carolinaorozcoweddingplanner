import type { ImageMetadata } from 'astro';
import { inferRemoteSize } from 'astro:assets';
const todas = import.meta.glob<{ default: ImageMetadata }>('../assets/fotos/**/*.jpg', { eager: true });

export const esRemota = (ruta: string) => /^https?:\/\//.test(ruta);

/** foto('boda-3/08.jpg') → ImageMetadata (solo fotos del repo, en src/assets/fotos) */
export function foto(ruta: string): ImageMetadata {
  const m = todas[`../assets/fotos/${ruta}`];
  if (!m) throw new Error(`Foto no encontrada: ${ruta}`);
  return m.default;
}

const tamanos = new Map<string, Promise<{ width: number; height: number }>>();
/**
 * Fotos del repo ('boda-3/08.jpg') o subidas desde /admin a Vercel Blob (https://…).
 * Devuelve src + medidas para <Picture>; Astro optimiza ambas en el build (AVIF/WebP).
 */
export async function imagen(ruta: string): Promise<{ src: ImageMetadata | string; width: number; height: number }> {
  if (!esRemota(ruta)) { const m = foto(ruta); return { src: m, width: m.width, height: m.height }; }
  if (!tamanos.has(ruta)) tamanos.set(ruta, inferRemoteSize(ruta).then(({ width, height }) => ({ width, height })));
  return { src: ruta, ...(await tamanos.get(ruta)!) };
}
