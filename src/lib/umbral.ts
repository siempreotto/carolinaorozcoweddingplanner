/**
 * Umbral del sobre. Solo corre si el <head> marcó html.umbral-activo
 * (primera visita de la sesión, sin ?skip, sin bot, con JS).
 */
const CLAVE = 'co-umbral';

export function limpiarNombre(v: string | null): string {
  if (!v) return '';
  return v.replace(/[\u0000-\u001f\u007f<>{}\[\]\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

/** Misma regla que el script del <head>; se repite tras una navegación con el router */
function deberiaMostrar(): boolean {
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('skip')) { sessionStorage.setItem(CLAVE, '1'); return false; }
    if (sessionStorage.getItem(CLAVE)) return false;
    if (navigator.webdriver && !q.has('umbral')) return false;
    if (/bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp/i.test(navigator.userAgent)) return false;
    return true;
  } catch { return false; }
}

export function iniciarUmbral() {
  const raiz = document.documentElement;
  const el = document.querySelector<HTMLElement>('[data-umbral]');
  if (!el) { raiz.classList.remove('umbral-activo'); return; }
  if (!raiz.classList.contains('umbral-activo') && deberiaMostrar()) raiz.classList.add('umbral-activo');
  if (!raiz.classList.contains('umbral-activo')) { el.remove(); return; }

  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fuera = [...document.querySelectorAll<HTMLElement>('body > .co-frame > *:not([data-umbral])')];
  fuera.forEach((n) => (n.inert = true));

  // Personalización: ?para= gana sobre ?c=
  const q = new URLSearchParams(location.search);
  const codigos = JSON.parse(el.dataset.codigos || '{}') as Record<string, string>;
  const c = (q.get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const nombre = limpiarNombre(q.get('para')) || (c && !c.startsWith('_') ? limpiarNombre(codigos[c] ?? '') : '');
  if (nombre) {
    el.querySelectorAll<HTMLElement>('[data-umbral-nombre]').forEach((n) => { n.textContent = `${el.dataset.para} ${nombre}`; });
  }

  const abrir = el.querySelector<HTMLButtonElement>('[data-umbral-abrir]')!;
  const saltar = el.querySelector<HTMLButtonElement>('[data-umbral-saltar]')!;
  requestAnimationFrame(() => abrir.focus({ preventScroll: true }));

  let hecho = false;
  const terminar = (via: 'abrir' | 'saltar') => {
    if (hecho) return; hecho = true;
    try { sessionStorage.setItem(CLAVE, '1'); } catch {}
    document.removeEventListener('keydown', teclado);
    window.dispatchEvent(new CustomEvent('threshold_open', { detail: { via, personalizado: !!nombre } }));
    (window as any).dataLayer?.push({ event: 'threshold_open', via, personalizado: !!nombre });

    const cerrar = () => {
      el.remove();
      raiz.classList.remove('umbral-activo');
      fuera.forEach((n) => (n.inert = false));
      const h1 = document.querySelector<HTMLElement>('main h1');
      if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
      window.dispatchEvent(new CustomEvent('umbral:cerrado'));
    };

    if (reducido || via === 'saltar') {
      el.classList.add('is-sale');
      setTimeout(cerrar, reducido ? 200 : 320);
      return;
    }
    el.classList.add('is-abre');
    // Sello (320) → solapa (800) → tarjeta sube y todo se funde (800)
    setTimeout(() => el.classList.add('is-sale'), 320 + 800 + 500);
    setTimeout(cerrar, 320 + 800 + 500 + 800);
  };

  const teclado = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); terminar('saltar'); return; }
    if (e.key === 'Tab') { // trampa de foco entre los dos controles
      const a = document.activeElement;
      if (e.shiftKey && a === saltar) { e.preventDefault(); abrir.focus(); }
      else if (!e.shiftKey && a === abrir) { e.preventDefault(); saltar.focus(); }
      else if (a !== abrir && a !== saltar) { e.preventDefault(); abrir.focus(); }
    }
  };
  document.addEventListener('keydown', teclado);
  abrir.addEventListener('click', () => terminar('abrir'));
  saltar.addEventListener('click', () => terminar('saltar'));
}
