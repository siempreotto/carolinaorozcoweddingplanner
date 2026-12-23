// CMS de Carolina en /admin (TinaCMS autoalojado). Cada guardado es un commit en GitHub y
// Vercel redespliega el sitio solo en un par de minutos. Guía: docs/guia-admin.md
import { defineConfig, LocalAuthProvider } from 'tinacms';
import { TinaUserCollection, UsernamePasswordAuthJSProvider } from 'tinacms-authjs/dist/tinacms';
import { camposDe } from './campos';
import inicio from '../src/content/textos/inicio.json';
import paginas from '../src/content/textos/paginas.json';

const isLocal = process.env.TINA_PUBLIC_IS_LOCAL === 'true';
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const bilingue = (name: string, label: string, textarea = false) => ({
  type: 'object' as const, name, label,
  fields: [
    { type: 'string' as const, name: 'es', label: 'Español', ui: textarea ? { component: 'textarea' } : undefined },
    { type: 'string' as const, name: 'en', label: 'English (borrador)', ui: textarea ? { component: 'textarea' } : undefined },
  ],
});
const ayudaFoto = 'Suban la foto en buena resolución (2000 px o más de ancho). El sitio la convierte a AVIF/WebP sola.';

export default defineConfig({
  // En local el servidor de Tina responde en localhost:4001; en Vercel, la función /api/tina
  contentApiUrlOverride: isLocal ? undefined : '/api/tina/gql',
  authProvider: isLocal ? new LocalAuthProvider() : new UsernamePasswordAuthJSProvider(),
  build: { outputFolder: 'admin', publicFolder: 'public' },
  media: { loadCustomStore: async () => (await import('./almacen-blob')).AlmacenBlob },
  schema: {
    collections: [
      { ...TinaUserCollection, label: 'Usuarios' },
      {
        name: 'inicio', label: 'Textos del inicio', path: 'src/content/textos', format: 'json',
        match: { include: 'inicio' },
        ui: { allowedActions: { create: false, delete: false } },
        fields: camposDe(inicio),
      },
      {
        name: 'paginas', label: 'Textos de las páginas', path: 'src/content/textos', format: 'json',
        match: { include: 'paginas' },
        ui: { allowedActions: { create: false, delete: false } },
        fields: camposDe(paginas),
      },
      {
        name: 'bodas', label: 'Bodas', path: 'src/content/bodas', format: 'mdx',
        ui: {
          filename: { readonly: false, slugify: (v: { pareja?: string[] }) => slug((v.pareja ?? []).join(' y ')) },
          router: ({ document }) => `/es/bodas/${document._sys.filename}/`,
        },
        defaultItem: () => ({ pareja: ['', ''], lugar: '[por confirmar]', iglesia: '[por confirmar]', ciudad: '[por confirmar]', anio: '[por confirmar]', destacada: false, orden: 99 }),
        fields: [
          { type: 'string', name: 'pareja', label: 'Nombres de la pareja (dos)', list: true, required: true },
          { type: 'string', name: 'iglesia', label: 'Iglesia', required: true },
          { type: 'string', name: 'lugar', label: 'Lugar de la recepción', required: true },
          { type: 'string', name: 'ciudad', label: 'Ciudad', required: true },
          { type: 'string', name: 'anio', label: 'Año', required: true },
          { type: 'image', name: 'portada', label: 'Foto de portada', description: ayudaFoto, required: true },
          { type: 'boolean', name: 'destacada', label: 'Mostrar en el inicio' },
          { type: 'number', name: 'orden', label: 'Orden (1 = primero)' },
          { type: 'string', name: 'nota', label: 'Nota interna (se ve como aviso mientras falte confirmar algo)', ui: { component: 'textarea' } },
          {
            type: 'object', name: 'relato', label: 'Historia (dos o tres frases)',
            fields: ['es', 'en'].map((l) => ({
              type: 'object' as const, name: l, label: l === 'es' ? 'Español' : 'English (borrador)',
              fields: [
                { type: 'string' as const, name: 'frase', label: 'Frase destacada (puede llevar <em>cursiva</em>)' },
                { type: 'string' as const, name: 'cuerpo', label: 'Texto', ui: { component: 'textarea' } },
              ],
            })),
          },
          {
            type: 'object', name: 'fotos', label: 'Fotos de la boda (12 a 30, en orden)', list: true,
            ui: { itemProps: (i: { es?: string }) => ({ label: i?.es || 'Foto' }) },
            fields: [
              { type: 'image', name: 'src', label: 'Foto', description: ayudaFoto, required: true },
              { type: 'string', name: 'es', label: 'Qué se ve en la foto (español)', required: true },
              { type: 'string', name: 'en', label: 'What the photo shows (English)', required: true },
              { type: 'boolean', name: 'bn', label: 'Es en blanco y negro' },
            ],
          },
          {
            type: 'object', name: 'creditos', label: 'Créditos de proveedores', list: true,
            ui: { itemProps: (i: { rol?: string; nombre?: string }) => ({ label: i?.rol ? `${i.rol}: ${i.nombre ?? ''}` : 'Crédito' }) },
            fields: [
              { type: 'string', name: 'rol', label: 'Rol (p. ej. fotografia, flores, musica)' },
              { type: 'string', name: 'nombre', label: 'Nombre' },
            ],
          },
        ],
      },
      {
        name: 'testimonios', label: 'Testimonios en video', path: 'src/content/testimonios', format: 'json',
        defaultItem: () => ({ orden: 99, publicado: true }),
        fields: [
          { type: 'reference', name: 'boda', label: 'Boda', collections: ['bodas'], required: true },
          { type: 'image', name: 'video', label: 'Video vertical 9:16 (MP4, idealmente menos de 30 s)' },
          { type: 'image', name: 'poster', label: 'Imagen de portada del video' },
          { type: 'image', name: 'subtitulos', label: 'Subtítulos (.vtt, opcional)' },
          bilingue('quien', 'Quién habla (p. ej. «Mamá de la novia»)'),
          bilingue('cita', 'Frase corta del video, tal cual', true),
          { type: 'number', name: 'orden', label: 'Orden (1 = primero)' },
          { type: 'boolean', name: 'publicado', label: 'Publicado' },
        ],
      },
      {
        name: 'blog', label: 'Blog', path: 'src/content/blog', format: 'mdx',
        ui: {
          filename: { readonly: false, slugify: (v: { titulo?: string }) => slug(v.titulo ?? '') },
          router: ({ document }) => `/${document._sys.breadcrumbs[0]}/blog/${document._sys.filename}/`,
        },
        defaultItem: () => ({ fecha: new Date().toISOString(), borrador: true, categoria: 'planeacion' }),
        fields: [
          { type: 'string', name: 'titulo', label: 'Título', isTitle: true, required: true },
          { type: 'string', name: 'descripcion', label: 'Descripción para Google (máx. 170 caracteres)', required: true, ui: { component: 'textarea', validate: (v: string) => (v && v.length > 170 ? `Tiene ${v.length} caracteres; el máximo es 170.` : undefined) } },
          { type: 'datetime', name: 'fecha', label: 'Fecha de publicación', required: true },
          { type: 'datetime', name: 'actualizado', label: 'Última actualización (opcional)' },
          { type: 'image', name: 'portada', label: 'Foto de portada', description: ayudaFoto, required: true },
          { type: 'string', name: 'portadaAlt', label: 'Qué se ve en la portada', required: true },
          {
            type: 'string', name: 'categoria', label: 'Categoría', required: true,
            options: [
              { value: 'iglesia', label: 'Iglesia' }, { value: 'casarse-en-colombia', label: 'Casarse en Colombia' },
              { value: 'destinos', label: 'Destinos' }, { value: 'planeacion', label: 'Planeación' },
            ],
          },
          { type: 'reference', name: 'boda', label: 'Boda relacionada (opcional)', collections: ['bodas'] },
          { type: 'string', name: 'traduccion', label: 'Nombre del archivo del mismo post en el otro idioma (opcional)' },
          {
            type: 'object', name: 'faq', label: 'Preguntas frecuentes (salen en Google)', list: true,
            ui: { itemProps: (i: { p?: string }) => ({ label: i?.p || 'Pregunta' }) },
            fields: [
              { type: 'string', name: 'p', label: 'Pregunta' },
              { type: 'string', name: 'r', label: 'Respuesta', ui: { component: 'textarea' } },
            ],
          },
          { type: 'boolean', name: 'borrador', label: 'Borrador (no aparece en Google ni en el RSS)' },
          { type: 'rich-text', name: 'body', label: 'Texto del post', isBody: true },
        ],
      },
    ],
  },
});
