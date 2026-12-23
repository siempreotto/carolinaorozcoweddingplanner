# Carolina Orozco · Wedding planner

Sitio en Astro + TypeScript sobre el sistema de diseño «Carolina Orozco» (tokens y `co.css` copiados tal cual en `src/styles/`).

```bash
npm install
npm run dev      # http://localhost:4321
npm run build && npm run preview
```

## Estructura
- `src/pages/{es,en}/…`: rutas bilingües con `hreflang`. `/` redirige a `/es/`. `/styleguide/`: tokens, contrastes y movimiento.
- `src/content/bodas/*.mdx`: cada boda (pareja, lugar, iglesia, año, relato ES/EN, fotos con alt ES/EN, créditos). Lo que falte queda «[por confirmar]».
- `src/content/inicio/textos.ts` y `src/content/paginas/textos.ts`: textos. El español sale del sistema; **el inglés es borrador hasta que Carolina lo apruebe**.
- Sobre con scroll (`src/components/SobreScroll.astro` + `src/lib/sobre-scroll.ts`): primera sección del inicio. Al bajar se abre la invitación y la cámara entra a la tarjeta. `?para=Ana-y-Luis` → «Para Ana + Luis»; `?c=CODIGO` usa `src/content/invitaciones/codigos.json`. Con movimiento reducido o sin JS queda estático y abierto.
- `src/assets/fotos/`: fotos reales (las de `boda-2` y `boda-3` llegan a 1024 px; conviene tener originales más grandes).

## Formularios
Sin servicio configurado, «Escríbeme» y la guía abren el correo de la persona con el mensaje escrito (y sin JS funcionan por `mailto:`). Para envío real, definan `PUBLIC_FORM_ENDPOINT` (Formspree, Basin o una función propia que acepte `POST` con `FormData` y responda 2xx) y vuelvan a compilar.

## Movimiento
Entradas del sistema (`co-mascara`, `co-fade`, titulares por líneas), cortina entre páginas y sobre de bienvenida. Lenis y el parallax de GSAP se cargan solo en escritorio, sin movimiento reducido ni ahorro de datos. Con `prefers-reduced-motion` todo queda en fundidos de 200 ms.

## Vista previa autocontenida
`python3 scripts/vista-previa.py` genera en `vista/` copias de algunas páginas con estilos e imágenes dentro (sin JS), para revisarlas sin servidor.

## Pendiente de Carolina (no se inventó)
Textos en inglés (incluidos sobre y pie) · foto suya y de la papelería del sobre · firma escaneada · ilustraciones a mano · testimonios reales · video · confirmar qué fotos son de qué boda, lugares, años, iglesias y créditos de proveedores · rangos de inversión · contenido y PDF de la guía «Casarse en Colombia» · crédito de diseño del sitio.

## SEO
- Dominio canónico: variable `SITE_URL` en Vercel (por defecto `https://carolinaorozcoweddingplanner.vercel.app`). Al conectar el dominio propio, cambiarla y redesplegar.
- `sitemap-index.xml` con hreflang ES ↔ EN (los pares de rutas están en `astro.config.mjs`), `robots.txt`, `llms.txt` y `llms-full.txt` se generan en el build.
- Datos estructurados en `src/lib/seo.ts`: negocio (ProfessionalService), Carolina (Person), WebSite, migas, FAQPage y BlogPosting. Solo hechos ya publicados en el sitio.
- Los posts con `borrador: true` llevan `noindex` y quedan fuera del sitemap, el RSS y llms.txt.

## CMS (/admin)
- TinaCMS autoalojado: el panel se construye en `public/admin` (`tinacms build`) y el backend es la función de Vercel `api/tina/backend.ts` (con un rewrite en `vercel.json`). Las fotos y los videos van a Vercel Blob por `api/medios.ts`, que exige la sesión de /admin.
- Esquema en `tina/config.ts`. Los campos de textos se arman solos a partir de `src/content/textos/*.json` (`tina/campos.ts`).
- Local: `npm run dev:admin` y abrir `http://localhost:4321/admin/index.html`. Los cambios se escriben en los archivos.
- El primer usuario se crea en el build desde `ADMIN_USUARIO_INICIAL` y `ADMIN_CLAVE_INICIAL` (`scripts/usuario-inicial.mjs`), así ninguna contraseña queda en el repo. Tina solo lo lee cuando su base aún no tiene usuarios.
- Variables en Vercel: `KV_REST_API_URL`, `KV_REST_API_TOKEN` (Upstash), `BLOB_READ_WRITE_TOKEN`, `GITHUB_PERSONAL_ACCESS_TOKEN`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GITHUB_BRANCH`. Si faltan, el sitio se publica igual y /admin queda sin conexión (`scripts/build.mjs`).
- Guía para Carolina: `docs/guia-admin.md`.
