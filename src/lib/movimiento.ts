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
let mascaras: HTMLElement[] = [];
let quitarScroll: (() => void) | null = null;

/* El clip-path de .co-mascara recorta su propia caja, así que un
   IntersectionObserver nunca la ve entrar. Para ellas se mide la caja en
   scroll (pasivo, con rAF): pocas por página. */
function revisarMascaras() {
  const lim = innerHeight * 0.9;
  mascaras = mascaras.filter((e) => {
    if (!e.isConnected) return false;
    const top = e.getBoundingClientRect().top;
    // La carga diferida del navegador tampoco ve imágenes recortadas: se pide antes
    if (top < innerHeight * 2.5) e.querySelectorAll('img[loading="lazy"]').forEach((i) => { (i as HTMLImageElement).loading = 'eager'; });
    if (top < lim) { e.classList.add('is-visible'); return false; }
    return true;
  });
  if (!mascaras.length) quitarScroll?.();
}

export function iniciarMovimiento() {
  if (!reducido()) document.querySelectorAll<HTMLElement>('[data-lineas]').forEach(partir);
  const els = [...document.querySelectorAll<HTMLElement>('.co-fade:not(.is-visible), [data-lineas]:not(.is-visible)')];
  const masc = [...document.querySelectorAll<HTMLElement>('.co-mascara:not(.is-visible)')];
  if (!('IntersectionObserver' in window)) { [...els, ...masc].forEach((e) => e.classList.add('is-visible')); return; }
  io?.disconnect(); quitarScroll?.();
  io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); io!.unobserve(e.target); }
  }), { threshold: 0.12 });
  const observar = () => {
    els.forEach((e) => io!.observe(e));
    mascaras = masc;
    let pend = false;
    const enScroll = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; revisarMascaras(); }); };
    addEventListener('scroll', enScroll, { passive: true });
    addEventListener('resize', enScroll, { passive: true });
    quitarScroll = () => { removeEventListener('scroll', enScroll); removeEventListener('resize', enScroll); quitarScroll = null; };
    revisarMascaras();
  };
  // Mientras el umbral está abierto, el inicio espera a que se cierre
  if (document.documentElement.classList.contains('umbral-activo')) window.addEventListener('umbral:cerrado', observar, { once: true });
  else observar();
}
