import type { ImageMetadata } from 'astro';
const todas = import.meta.glob<{ default: ImageMetadata }>('../assets/fotos/**/*.jpg', { eager: true });
/** foto('boda-3/08.jpg') → ImageMetadata */
export function foto(ruta: string): ImageMetadata {
  const m = todas[`../assets/fotos/${ruta}`];
  if (!m) throw new Error(`Foto no encontrada: ${ruta}`);
  return m.default;
}
