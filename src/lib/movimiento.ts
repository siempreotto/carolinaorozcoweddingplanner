/**
 * Entradas del sistema.
 *  - [data-lineas]: titular partido en palabras; cada línea sube en su máscara (una vez).
 *  - .co-fade: texto secundario con fade + desplazamiento (una vez).
 *  - .co-foto.co-mascara: revelado tipo velo ligado al scroll (GSAP ScrollTrigger, scrub):
 *    el marco se abre desde un recorte y la imagen se asienta de 1.12 a 1.
 *  - Otras .co-mascara (marcadores): barrido con clip-path al entrar.
 */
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
let velos: { kill: () => void }[] = [];

/* El clip-path de .co-mascara recorta su propia caja, así que un
   IntersectionObserver nunca la ve entrar: se mide en scroll (pasivo, con rAF). */
function revisarMascaras() {
  const lim = innerHeight * 0.88;
  mascaras = mascaras.filter((e) => {
    if (!e.isConnected) return false;
    const top = e.getBoundingClientRect().top;
    if (top < lim) { e.classList.add('is-visible'); return false; }
    return true;
  });
  if (!mascaras.length) quitarScroll?.();
}

async function velo(fotos: HTMLElement[]) {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  fotos.forEach((f) => {
    if (!f.isConnected) return;
    const img = f.querySelector('img');
    f.classList.add('is-velo');
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: f, start: 'top 98%', end: 'top 42%', scrub: 0.6 },
    });
    tl.fromTo(f, { clipPath: 'inset(14% 9% 14% 9%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, 0);
    if (img) tl.fromTo(img, { scale: 1.12 }, { scale: 1 }, 0);
    velos.push({ kill: () => { tl.scrollTrigger?.kill(); tl.kill(); } });
  });
  ScrollTrigger.refresh();
}

export async function iniciarMovimiento() {
  io?.disconnect(); quitarScroll?.();
  velos.forEach((v) => v.kill()); velos = [];
  const red = reducido();
  // Partir con la fuente definitiva: si no, las líneas se agrupan con la de respaldo
  if (!red) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);
    // Un titular dentro de un bloque .co-fade entra con su bloque (sin animación doble)
    document.querySelectorAll<HTMLElement>('[data-lineas]').forEach((el) => { if (!el.closest('.co-fade')) partir(el); });
  }
  const els = [...document.querySelectorAll<HTMLElement>('.co-fade:not(.is-visible), [data-lineas].is-partido:not(.is-visible)')];
  const todas = [...document.querySelectorAll<HTMLElement>('.co-mascara:not(.is-visible)')];
  const fotos = red ? [] : todas.filter((e) => e.classList.contains('co-foto'));
  const masc = todas.filter((e) => !fotos.includes(e));
  if (!('IntersectionObserver' in window)) { [...els, ...todas].forEach((e) => e.classList.add('is-visible')); return; }

  if (fotos.length) velo(fotos).catch(() => fotos.forEach((f) => f.classList.add('is-visible')));

  io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); io!.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  // Dos frames: el estado oculto queda pintado antes de que llegue is-visible
  requestAnimationFrame(() => requestAnimationFrame(() => {
    els.forEach((e) => io!.observe(e));
    mascaras = masc;
    let pend = false;
    const enScroll = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; revisarMascaras(); }); };
    addEventListener('scroll', enScroll, { passive: true });
    addEventListener('resize', enScroll, { passive: true });
    quitarScroll = () => { removeEventListener('scroll', enScroll); removeEventListener('resize', enScroll); quitarScroll = null; };
    revisarMascaras();
  }));
}
