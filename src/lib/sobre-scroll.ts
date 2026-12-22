/**
 * Sobre con scroll (inicio). La escena dura ~280svh: el interior queda fijo (sticky)
 * y una timeline de GSAP ligada al scroll abre el sobre y acerca la cámara a la tarjeta
 * hasta que su papel llena la pantalla y el sitio continúa debajo.
 */
let limpiar: (() => void) | null = null;

export function limpiarNombre(v: string | null): string {
  if (!v) return '';
  return v.replace(/[\u0000-\u001f\u007f<>{}\[\]\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

/** "Ana-y-Luis" → ["Ana", "Luis"] */
export function partesNombre(v: string | null): string[] {
  const limpio = limpiarNombre((v || '').replace(/[-_]+/g, ' '));
  if (!limpio) return [];
  return limpio.split(/\s+(?:y|and|&|\+)\s+/i).map((p) => p.trim()).filter(Boolean).slice(0, 2);
}

function personalizar(el: HTMLElement) {
  const q = new URLSearchParams(location.search);
  const codigos = JSON.parse(el.dataset.codigos || '{}') as Record<string, string>;
  const c = (q.get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  let partes = partesNombre(q.get('para'));
  if (!partes.length && c) partes = partesNombre(codigos[c] ?? '');
  if (!partes.length) return;
  const n = el.querySelector<HTMLElement>('[data-ss-nombre]');
  if (!n) return;
  n.textContent = `${el.dataset.para} ${partes[0]}`;
  if (partes[1]) {
    const y = document.createElement('span');
    y.className = 'th-y'; y.textContent = ' + ';
    n.append(y, document.createTextNode(partes[1]));
  }
}

export async function iniciarSobreScroll() {
  limpiar?.(); limpiar = null;
  const el = document.querySelector<HTMLElement>('[data-ss]');
  if (!el) return;
  personalizar(el);
  if (!el.classList.contains('is-viva')) return; // movimiento reducido: queda estático

  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);
  if (!document.body.contains(el)) return;

  const $ = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const camara = $('[data-ss-camara]');
  const carta = $('[data-ss-carta]');
  const cartaIn = $('[data-ss-carta-in]');
  const solapa = $('[data-ss-solapa]');
  const sello = $('[data-ss-sello]');
  const cab = $('.ss__cab');
  const pista = $('.ss__pista');
  const sobre = el.querySelectorAll('.env-back, .env-front, .env-flap');
  const LEVANTE = -58; // % de su alto que sube la tarjeta

  /** Zoom y desplazamiento para que la tarjeta (ya levantada) llene el viewport */
  const geometria = () => {
    const w = camara.offsetWidth, envH = w * 2 / 3;
    const cw = w * 0.86, ch = envH * 0.86;
    const ox = w / 2, oy = envH * 0.06 + ch / 2 + (LEVANTE / 100) * ch;
    const r = camara.getBoundingClientRect(); // sticky: posición estable dentro de la escena
    const vw = innerWidth, vh = innerHeight;
    // Llena el ancho: el resto del sobre se desvanece y el papel de la tarjeta es el del sitio
    const s = (vw / cw) * 1.08;
    return { ox, oy, s, dx: vw / 2 - (r.left + ox), dy: vh / 2 - (r.top + oy) };
  };
  let g = geometria();

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.8,
      invalidateOnRefresh: true,
      onRefreshInit: () => { gsap.set(camara, { clearProps: 'transform' }); g = geometria(); gsap.set(camara, { transformOrigin: `${g.ox}px ${g.oy}px` }); },
    },
  });
  gsap.set(camara, { transformOrigin: `${g.ox}px ${g.oy}px` });

  tl.to(pista, { opacity: 0, y: 12, duration: 0.08 }, 0)
    .to(sello, { y: -10, opacity: 0, scale: 0.92, duration: 0.12, ease: 'power2.out' }, 0.02)
    .to(cab, { opacity: 0, y: -24, duration: 0.16, ease: 'power1.in' }, 0.04)
    .to(solapa, { rotateX: 180, duration: 0.26, ease: 'power2.inOut' }, 0.1)
    .set(solapa, { zIndex: 0 }, 0.23)
    .to(carta, { yPercent: LEVANTE, duration: 0.28, ease: 'power2.out' }, 0.3)
    .to(camara, { scale: () => g.s, x: () => g.dx, y: () => g.dy, duration: 0.42, ease: 'power3.inOut' }, 0.46)
    .to(sobre, { opacity: 0, duration: 0.2, ease: 'power1.in' }, 0.52)
    .to(cartaIn, { opacity: 0, y: -16, duration: 0.14, ease: 'power1.in' }, 0.7)
    .to(carta, { borderColor: 'transparent', duration: 0.1 }, 0.76)
    .to({}, { duration: 0.06 }); // respiro final con la pantalla en papel

  const st = tl.scrollTrigger!;
  limpiar = () => { st.kill(); tl.kill(); gsap.set([camara, carta, cartaIn, solapa, sello, cab, pista, ...sobre], { clearProps: 'all' }); };
  document.addEventListener('astro:before-swap', () => { limpiar?.(); limpiar = null; }, { once: true });
  requestAnimationFrame(() => ScrollTrigger.refresh());
}
