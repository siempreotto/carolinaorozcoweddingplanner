/**
 * Testimonios: reproduce en silencio solo los videos visibles (y nunca con movimiento
 * reducido o ahorro de datos); al tocar uno, lo abre con sonido en el <dialog>.
 */
let io: IntersectionObserver | null = null;

export function iniciarTestimonios() {
  io?.disconnect(); io = null;
  const sec = document.querySelector<HTMLElement>('[data-tv]');
  if (!sec) return;

  const c = (navigator as any).connection;
  const auto = !matchMedia('(prefers-reduced-motion: reduce)').matches && !(c && c.saveData);
  const videos = [...sec.querySelectorAll<HTMLVideoElement>('[data-tv-video]')];
  if (auto && videos.length) {
    io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting && e.intersectionRatio > 0.6) { v.preload = 'auto'; v.play().catch(() => {}); }
      else v.pause();
    }), { threshold: [0, 0.6, 1] });
    videos.forEach((v) => io!.observe(v));
  }

  const dlg = sec.querySelector<HTMLDialogElement>('[data-tv-dialogo]');
  const grande = sec.querySelector<HTMLVideoElement>('[data-tv-grande]');
  if (!dlg || !grande) return;
  sec.querySelectorAll<HTMLButtonElement>('[data-tv-abrir]').forEach((b) => b.addEventListener('click', () => {
    videos.forEach((v) => v.pause());
    grande.replaceChildren();
    grande.src = b.dataset.src!;
    if (b.dataset.poster) grande.poster = b.dataset.poster;
    if (b.dataset.track) {
      const t = document.createElement('track');
      t.kind = 'subtitles'; t.src = b.dataset.track; t.srclang = document.documentElement.lang; t.default = true;
      grande.append(t);
    }
    dlg.showModal();
    grande.play().catch(() => {});
  }));
  dlg.addEventListener('close', () => { grande.pause(); grande.removeAttribute('src'); grande.load(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
