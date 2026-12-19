/**
 * Lenis (scroll suave) y parallax de GSAP en las historias. Solo en escritorio
 * con puntero fino, sin movimiento reducido ni ahorro de datos. Se cargan
 * diferidos: no bloquean la primera pintura y en móvil no se descargan.
 */
type LenisT = import('lenis').default;
let lenis: LenisT | null = null;
let triggers: { kill: () => void }[] = [];

const permitido = () => {
  const c = (navigator as any).connection;
  return !matchMedia('(prefers-reduced-motion: reduce)').matches
    && matchMedia('(min-width: 1024px) and (pointer: fine)').matches
    && !(c && c.saveData);
};

export async function iniciarSuave() {
  if (!permitido()) return;
  if (!lenis) {
    const { default: Lenis } = await import('lenis');
    lenis = new Lenis({ lerp: 0.12, anchors: true });
    const bucle = (t: number) => { lenis!.raf(t); requestAnimationFrame(bucle); };
    requestAnimationFrame(bucle);
    // El menú y el sobre bloquean el scroll
    const mo = new MutationObserver(() => {
      const c = document.documentElement.classList;
      c.contains('menu-abierto') || document.body.classList.contains('envelope-active') ? lenis!.stop() : lenis!.start();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  await parallax();
}

/** Tras cambiar de página: arriba del todo y sin triggers viejos */
export function alCambiarPagina() {
  // El router reemplaza los atributos de <html>: Lenis pierde sus clases
  if (lenis) document.documentElement.classList.add('lenis', 'lenis-smooth');
  lenis?.scrollTo(0, { immediate: true, force: true });
  triggers.forEach((t) => t.kill()); triggers = [];
}

async function parallax() {
  const figs = [...document.querySelectorAll<HTMLElement>('.co-historia__secuencia .co-foto')];
  if (!figs.length) return;
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);
  if (lenis) lenis.on('scroll', ScrollTrigger.update);
  // Desplazamiento del 5% (el sistema permite hasta 8%)
  figs.forEach((f) => {
    const tw = gsap.fromTo(f, { yPercent: 5 }, { yPercent: -5, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    triggers.push({ kill: () => { tw.scrollTrigger?.kill(); tw.kill(); gsap.set(f, { clearProps: 'transform' }); } });
  });
}
