// Crea content/users/index.json (no va al repo) con el primer usuario de /admin a partir de
// variables de entorno, para que ninguna contraseña quede escrita en el repositorio público.
// Tina solo lee este archivo cuando su base de datos aún no tiene usuarios; después las
// contraseñas viven cifradas en la base y Carolina las cambia desde /admin.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';

const usuario = process.env.ADMIN_USUARIO_INICIAL;
const clave = process.env.ADMIN_CLAVE_INICIAL;
const archivo = 'content/users/index.json';

mkdirSync('content/users', { recursive: true });
if (usuario && clave) {
  writeFileSync(archivo, JSON.stringify({
    users: [{ username: usuario, name: 'Carolina Orozco', password: { value: clave, passwordChangeRequired: true } }],
  }, null, 2));
  console.log(`[admin] Usuario inicial «${usuario}» listo (se le pedirá cambiar la contraseña).`);
} else if (!existsSync(archivo)) {
  writeFileSync(archivo, JSON.stringify({ users: [] }, null, 2));
  console.log('[admin] Sin ADMIN_USUARIO_INICIAL / ADMIN_CLAVE_INICIAL: no se crea usuario inicial.');
}
