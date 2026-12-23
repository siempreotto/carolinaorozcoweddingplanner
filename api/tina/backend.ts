// Backend de TinaCMS (GraphQL + login). vercel.json manda aquí todo /api/tina/*.
import { TinaNodeBackend } from '@tinacms/datalayer';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authProvider, databaseClient } from '../_auth';

const backend = TinaNodeBackend({ authProvider, databaseClient });

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('X-Robots-Tag', 'noindex');
  return backend(req, res);
}
