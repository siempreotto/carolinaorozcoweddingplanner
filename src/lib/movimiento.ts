/** Entradas del sistema: co-mascara, co-fade y titulares data-lineas. Una sola vez. */
const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function partir(el: HTMLElement) {
  if (el.classList.contains('is-partido')) return;
  const palabras: HTMLElement[] = [];
  const walk = (n: Node) => {
    [...n.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        (c.textContent || '').split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const w = document.createElement('span'); w.className = 'co-palabra';
          const i = document.createElement('span'); i.textContent = p; w.appendChild(i);
          frag.appendChild(w); palabras.push(w);
        });
        c.parentNode!.replaceChild(frag, c);
      } else if (c.nodeType === 1 && (c as Element).tagName !== 'BR') walk(c);
    });
  };
  // El lector de pantalla lee el texto entero, no palabra por palabra
  el.setAttribute('aria-label', el.textContent?.replace(/\s+/g, ' ').trim() || '');
  walk(el);
  let top: number | null = null, linea = -1;
  palabras.forEach((w) => {
    w.setAttribute('aria-hidden', 'true');
    const t = Math.round(w.offsetTop);
    if (t !== top) { top = t; linea++; }
    (w.firstChild as HTMLElement).style.setProperty('--i', String(linea));
  });
  el.classList.add('is-partido');
}

let io: IntersectionObserver | null = null;
export function iniciarMovimiento() {
  if (!reducido()) document.querySelectorAll<HTMLElement>('[data-lineas]').forEach(partir);
  const els = document.querySelectorAll<HTMLElement>('.co-mascara:not(.is-visible), .co-fade:not(.is-visible), [data-lineas]:not(.is-visible)');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-visible')); return; }
  io?.disconnect();
  io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); io!.unobserve(e.target); }
  }), { threshold: 0.12 });
  // Mientras el umbral está abierto, el inicio espera a que se cierre
  const esperar = document.documentElement.classList.contains('umbral-activo');
  const observar = () => els.forEach((e) => io!.observe(e));
  if (esperar) window.addEventListener('umbral:cerrado', observar, { once: true }); else observar();
}
