/** Encabezado que se oculta al bajar, menú móvil, WhatsApp tras el primer viewport y transición de página. */
const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function iniciarMenu() {
  const h = document.querySelector<HTMLElement>('[data-encabezado]');
  const b = h?.querySelector<HTMLButtonElement>('[data-menu-boton]');
  const menu = h?.querySelector<HTMLElement>('.co-menu');
  if (!h || !b || !menu) return;
  const abrir = (si: boolean, devolverFoco = true) => {
    h.classList.toggle('is-abierto', si);
    document.documentElement.classList.toggle('menu-abierto', si);
    b.setAttribute('aria-expanded', String(si));
    b.textContent = si ? b.dataset.cerrar! : b.dataset.menu!;
    if (si) setTimeout(() => menu.querySelector('a')?.focus(), 50);
    else if (devolverFoco) b.focus();
  };
  b.addEventListener('click', () => abrir(!h.classList.contains('is-abierto')));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => abrir(false, false)));
  h.addEventListener('keydown', (e) => {
    if (!h.classList.contains('is-abierto')) return;
    if (e.key === 'Escape') abrir(false);
    if (e.key === 'Tab') {
      const f = [b, ...menu.querySelectorAll<HTMLElement>('a')];
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  // El selector de idioma no navega a "#"
  h.querySelectorAll<HTMLAnchorElement>('a[href="#"][data-idioma]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
}

let ultimaY = 0;
function alDesplazar() {
  const y = scrollY;
  const h = document.querySelector<HTMLElement>('[data-encabezado]');
  if (h && !h.classList.contains('is-abierto')) {
    if (y > 160 && y > ultimaY + 4) h.classList.add('is-oculto');
    else if (y < ultimaY - 4 || y < 160) h.classList.remove('is-oculto');
  }
  // Después del primer viewport y hasta que aparece el pie, que ya trae el WhatsApp
  const pie = document.querySelector('.co-pie');
  const pieVisible = pie ? pie.getBoundingClientRect().top < innerHeight - 40 : false;
  document.querySelector('[data-whatsapp]')?.classList.toggle('is-visible', y > innerHeight * 0.9 && !pieVisible);
  ultimaY = y;
}

export function iniciarCromo() {
  iniciarMenu();
  ultimaY = scrollY;
  alDesplazar();
}

let listo = false;
export function instalarCromo() {
  if (listo) return; listo = true;
  addEventListener('scroll', alDesplazar, { passive: true });

  // View Transitions (las anima co.css). Desde el índice, la foto visible de esa boda
  // toma el nombre compartido y viaja hasta la primera foto de su historia.
  document.addEventListener('astro:before-preparation', (e: any) => {
    const fila = (e.sourceElement as Element | undefined)?.closest?.('.co-indice__fila') as HTMLElement | null;
    if (!fila || reducido()) return;
    const n = fila.dataset.n;
    const grande = document.querySelectorAll<HTMLImageElement>('.co-indice__marco img')[Number(n)];
    const vista = document.querySelector('.co-indice__vista');
    const visible = grande && vista && getComputedStyle(vista).display !== 'none'
      ? grande : fila.querySelector<HTMLElement>('.co-indice__miniatura img, img.co-indice__miniatura');
    if (visible) visible.style.viewTransitionName = 'boda-foto';
  });
  document.addEventListener('astro:after-swap', () => {
    const r = document.documentElement;
    r.classList.replace('no-js', 'js'); r.classList.add('js', 'co-js');
  });
}
