// Galería de medios de /admin sobre Vercel Blob: listar, subir (token firmado) y borrar.
// Todo exige la sesión de /admin, salvo el aviso de "subida terminada" que firma el propio Blob.
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { list, del } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { authProvider } from './_auth';

const TIPOS = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime', 'text/vtt'];
const MAX = 250 * 1024 * 1024;

async function autorizado(req: VercelRequest, res: VercelResponse) {
  const r = await authProvider.isAuthorized(req as never, res as never);
  if (!r.isAuthorized) { res.status(r.errorCode ?? 401).json({ error: r.errorMessage ?? 'No autorizado' }); return false; }
  return true;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'POST') {
      const body = req.body as HandleUploadBody;
      if (body?.type === 'blob.generate-client-token' && !(await autorizado(req, res))) return;
      const respuesta = await handleUpload({
        body,
        request: req as never,
        onBeforeGenerateToken: async () => ({ allowedContentTypes: TIPOS, maximumSizeInBytes: MAX, addRandomSuffix: true }),
        onUploadCompleted: async () => {},
      });
      return res.status(200).json(respuesta);
    }
    if (!(await autorizado(req, res))) return;
    if (req.method === 'GET') {
      const carpeta = String(req.query.carpeta ?? '').replace(/^\/+|\/+$/g, '');
      const r = await list({
        prefix: carpeta ? `${carpeta}/` : undefined, mode: 'folded',
        limit: Math.min(Number(req.query.limite) || 50, 200), cursor: req.query.cursor ? String(req.query.cursor) : undefined,
      });
      return res.status(200).json({ archivos: r.blobs.map((b) => ({ pathname: b.pathname, url: b.url })), carpetas: r.folders ?? [], cursor: r.hasMore ? r.cursor : undefined });
    }
    if (req.method === 'DELETE') {
      const url = (req.body as { url?: string })?.url;
      if (!url || !/^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(url)) return res.status(400).json({ error: 'URL inválida' });
      await del(url);
      return res.status(204).end();
    }
    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).end();
  } catch (e) {
    return res.status(400).json({ error: (e as Error).message });
  }
}
