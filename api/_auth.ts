// Sesión compartida por el backend de Tina y la galería de medios (archivo con "_": no es una ruta).
import { TinaAuthJSOptions, AuthJsBackendAuthProvider } from 'tinacms-authjs';
import { LocalBackendAuthProvider } from '@tinacms/datalayer';
import databaseClient from '../tina/__generated__/databaseClient';

export const isLocal = process.env.TINA_PUBLIC_IS_LOCAL === 'true';
export { databaseClient };
export const authProvider = isLocal
  ? LocalBackendAuthProvider()
  : AuthJsBackendAuthProvider({
      authOptions: TinaAuthJSOptions({ databaseClient, secret: process.env.NEXTAUTH_SECRET as string }),
    });
