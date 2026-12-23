// Galería de medios del CMS sobre Vercel Blob. La versión autoalojada de Tina no guarda
// imágenes en el repo, así que fotos, pósters y videos van a Blob. /api/medios exige la sesión de /admin.
import { upload } from '@vercel/blob/client';

type Media = { type: 'file' | 'dir'; id: string; filename: string; directory: string; src?: string; thumbnails?: Record<string, string> };
const limpia = (d = '') => d.replace(/^\/+|\/+$/g, '');
const archivo = (pathname: string, url: string): Media => {
  const partes = pathname.split('/');
  const filename = partes.pop()!;
  return { type: 'file', id: url, filename, directory: partes.join('/'), src: url, thumbnails: { '75x75': url, '400x400': url, '1000x1000': url } };
};
const nombreSeguro = (n: string) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '');

export class AlmacenBlob {
  accept = 'image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime,text/vtt';
  maxSize = 250 * 1024 * 1024;

  async persist(files: { directory: string; file: File }[]): Promise<Media[]> {
    return Promise.all(files.map(async ({ directory, file }) => {
      const ruta = [limpia(directory), nombreSeguro(file.name)].filter(Boolean).join('/');
      const r = await upload(ruta, file, { access: 'public', handleUploadUrl: '/api/medios', multipart: file.size > 20 * 1024 * 1024 });
      return archivo(r.pathname, r.url);
    }));
  }

  async list(opts: { directory?: string; offset?: string | number; limit?: number } = {}) {
    const q = new URLSearchParams({ carpeta: limpia(opts.directory), limite: String(opts.limit ?? 50) });
    if (opts.offset) q.set('cursor', String(opts.offset));
    const res = await fetch(`/api/medios?${q}`, { credentials: 'same-origin' });
    if (!res.ok) throw new Error(res.status === 401 ? 'La sesión venció: vuelvan a entrar.' : 'No pude listar los archivos.');
    const d: { archivos: { pathname: string; url: string }[]; carpetas: string[]; cursor?: string } = await res.json();
    const items: Media[] = [
      ...d.carpetas.map((c) => { const n = limpia(c); const filename = n.split('/').pop()!; return { type: 'dir' as const, id: n, filename, directory: limpia(opts.directory) }; }),
      ...d.archivos.map((a) => archivo(a.pathname, a.url)),
    ];
    return { items, nextOffset: d.cursor };
  }

  async delete(m: Media) {
    const res = await fetch('/api/medios', { method: 'DELETE', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: m.src }) });
    if (!res.ok) throw new Error('No pude borrar el archivo.');
  }

  parse(m: Media) { return m.src ?? ''; }
}
