# Guía del panel /admin

El panel está en **https://carolinaorozcoweddingplanner.vercel.app/admin**. Cada vez que guardan algo, el cambio se guarda en el repositorio y el sitio se vuelve a publicar solo. Tarda unos 2 minutos en verse.

## Entrar
1. Abran `/admin` y escriban su usuario y contraseña.
2. La primera vez, el panel les pide **cambiar la contraseña**. Elijan una larga: por ejemplo, tres palabras con un número.
3. Para crear más usuarios, vayan a **Usuarios** en el menú.

## Cambiar un texto del sitio
- **Textos del inicio:** todo lo que se ve en la página principal.
- **Textos de las páginas:** Bodas, Bodas por la Iglesia, Casarse en Colombia, Sobre Carolina y Escríbeme.
- Cada texto está en **Español** y en **English**. El inglés sigue siendo borrador hasta que lo aprueben.
- Para poner una palabra en cursiva, escríbanla entre `<em>` y `</em>`. Ejemplo: `Bodas por <em>la Iglesia</em> en Colombia.`
- «Descripción para Google» es la frase que sale debajo del título en los resultados de búsqueda. Lo ideal es que no pase de 160 caracteres.

## Agregar una boda
1. Vayan a **Bodas** → **Add File**.
2. Llenen los nombres de la pareja (dos campos), la iglesia, el lugar, la ciudad y el año. Lo que todavía no sepan, déjenlo como `[por confirmar]`.
3. Suban la **foto de portada** y las **fotos de la boda**: entre 12 y 30, en el orden en que quieren que se vean. Cada foto necesita una frase que diga qué se ve, en español y en inglés. Esa frase ayuda en Google y a quien usa lector de pantalla.
4. Escriban la **historia** en dos o tres frases, con sus palabras.
5. Agreguen los **créditos** de proveedores: rol y nombre, por ejemplo «fotografia: Nombre Apellido».
6. Activen **Mostrar en el inicio** si quieren que salga en la página principal.

## Subir un testimonio en video
1. Vayan a **Testimonios en video** → **Add File**.
2. Elijan la **boda** a la que pertenece. El sitio pone solo el enlace «Ver la boda de…».
3. Suban el **video vertical (9:16)**: MP4 y, si se puede, de menos de 30 segundos. Suban también una **imagen de portada**.
4. Escriban **quién habla** (por ejemplo, «Mamá de la novia») y una **frase corta** del video, tal cual la dijo.

## Escribir un post del blog
1. Vayan a **Blog**, entren a la carpeta `es` o `en` y hagan clic en **Add File**.
2. Escriban el título y la descripción para Google, elijan la categoría y suban la portada.
3. Escriban el texto. Usen subtítulos para separar las secciones: con ellos se arma el índice del post.
4. Las **preguntas frecuentes** aparecen al final del post y Google las puede mostrar directamente en sus resultados.
5. Mientras **Borrador** esté activado, el post se ve en el sitio con un aviso, pero no entra a Google, al sitemap ni al RSS. Cuando esté listo, desactívenlo y guarden.
6. Si el post tiene versión en el otro idioma, escriban en **Nombre del archivo del mismo post en el otro idioma** el nombre de ese archivo, sin `.mdx`. Así Google relaciona las dos versiones.

## Fotos y videos
Todo lo que suben desde el panel se guarda en Vercel Blob, y el sitio optimiza las fotos solo. Suban fotos grandes, de 2000 px o más de ancho, y en JPG.
