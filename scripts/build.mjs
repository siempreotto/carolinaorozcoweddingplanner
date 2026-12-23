// Build de Vercel: prepara el usuario inicial, construye /admin (TinaCMS) y luego el sitio (Astro).
// Si aún faltan las variables del CMS, el sitio se publica igual y /admin queda sin conexión.
import { execSync } from 'node:child_process';

const run = (cmd) => execSync(cmd, { stdio: 'inherit', env: process.env });
const faltan = ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'GITHUB_PERSONAL_ACCESS_TOKEN', 'NEXTAUTH_SECRET'].filter((v) => !process.env[v]);
const local = process.env.TINA_PUBLIC_IS_LOCAL === 'true';

run('node scripts/usuario-inicial.mjs');
if (local || !faltan.length) {
  run(`npx tinacms build --skip-cloud-checks --noTelemetry${local ? ' --local --skip-indexing' : ''}`);
} else {
  console.warn(`\n[admin] Faltan variables en Vercel: ${faltan.join(', ')}.\n[admin] Construyo el panel sin indexar; /admin no podrá guardar hasta que existan.\n`);
  run('npx tinacms build --skip-cloud-checks --skip-indexing --noTelemetry');
}
run('npx astro build');
