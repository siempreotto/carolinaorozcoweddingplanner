// Miniaturas de las fotos del repo para el editor de /admin: Tina muestra el valor del campo
// ("boda-2/20.jpg") como ruta relativa a /admin/, así que las generamos ahí en el build.
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const fotos = import.meta.glob('../../../assets/fotos/**/*.jpg', { query: '?url', import: 'default' });

export const getStaticPaths: GetStaticPaths = () =>
  Object.keys(fotos).map((ruta) => {
    const [carpeta, archivo] = ruta.replace('../../../assets/fotos/', '').split('/');
    return { params: { carpeta, archivo } };
  });

export const GET: APIRoute = async ({ params }) => {
  const original = await readFile(new URL(`../../../assets/fotos/${params.carpeta}/${params.archivo}`, import.meta.url)).catch(() =>
    readFile(`src/assets/fotos/${params.carpeta}/${params.archivo}`));
  const mini = await sharp(original).resize({ width: 480, withoutEnlargement: true }).jpeg({ quality: 70, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(mini), { headers: { 'Content-Type': 'image/jpeg' } });
};
