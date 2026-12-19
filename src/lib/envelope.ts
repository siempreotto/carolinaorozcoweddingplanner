/**
 * EnvelopeIntro: lógica cliente.
 * El script inline del componente ya decidió si mostrar (body.envelope-active).
 */
const CLAVE = 'co-sobre';
const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|lighthouse/i;

export function limpiarNombre(v: string | null): string {
  if (!v) return '';
  return v.replace(/[\u0000-\u001f\u007f<>{}\[\]\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

/** "Ana-y-Luis" → ["Ana", "Luis"]; un solo nombre → ["Ana"] */
export function partesNombre(v: string | null): string[] {
  const limpio = limpiarNombre((v || '').replace(/[-_]+/g, ' '));
  if (!limpio) return [];
  return limpio.split(/\s+(?:y|and|&|\+)\s+/i).map((p) => p.trim()).filter(Boolean).slice(0, 2);
}

/** Misma regla que el inline; se repite tras una navegación con el router */
function deberiaMostrar(): boolean {
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('sobre') === '1') return true;
    if (q.has('skip')) { sessionStorage.setItem(CLAVE, '1'); return false; }
    if (sessionStorage.getItem(CLAVE)) return false;
    return !BOTS.test(navigator.userAgent);
  } catch { return false; }
}

/** Lee un token cubic-bezier(...) y lo pasa a CustomEase */
function curva(gsap: any, CustomEase: any, token: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(token);
  const n = v.match(/-?[\d.]+/g);
  if (!n || n.length < 4) return 'power2.out';
  return CustomEase.create(token.slice(2), `M0,0 C${n[0]},${n[1]} ${n[2]},${n[3]} 1,1`);
}

let cargaGsap: Promise<[any, any]> | null = null;
const gsapListo = () =>
  (cargaGsap ??= Promise.all([import('gsap'), import('gsap/CustomEase')]).then(([g, c]) => {
    const gsap = g.gsap || g.default; const CE = c.CustomEase || c.default;
    gsap.registerPlugin(CE); return [gsap, CE] as [any, any];
  }));

export function iniciarSobre() {
  const body = document.body;
  const el = document.getElementById('threshold');
  const home = document.querySelector<HTMLElement>('body > .co-frame');
  if (!el) { body.classList.remove('envelope-active'); return; }
  if (!body.classList.contains('envelope-active') && deberiaMostrar()) body.classList.add('envelope-active');
  if (!body.classList.contains('envelope-active')) { el.remove(); if (home) home.inert = false; return; }

  if (home) home.inert = true;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducido) gsapListo();

  // Personalización: ?para= gana sobre ?c=. Solo textContent.
  const q = new URLSearchParams(location.search);
  const codigos = JSON.parse(el.dataset.codigos || '{}') as Record<string, string>;
  const c = (q.get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  let partes = partesNombre(q.get('para'));
  if (!partes.length && c) partes = partesNombre(codigos[c] ?? '');
  const nombreEl = el.querySelector<HTMLElement>('[data-th-nombre]')!;
  if (partes.length) {
    nombreEl.textContent = `${el.dataset.para} ${partes[0]}`;
    if (partes[1]) {
      const y = document.createElement('span');
      y.className = 'th-y'; y.textContent = ' + ';
      nombreEl.append(y, document.createTextNode(partes[1]));
    }
  }

  const abrir = el.querySelector<HTMLButtonElement>('[data-th-abrir]')!;
  const saltar = el.querySelector<HTMLButtonElement>('[data-th-saltar]')!;
  requestAnimationFrame(() => abrir.focus({ preventScroll: true }));

  let hecho = false;
  const cerrar = () => {
    el.hidden = true;
    body.classList.remove('envelope-active');
    if (home) home.inert = false;
    const h1 = document.querySelector<HTMLElement>('main h1');
    if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
    window.dispatchEvent(new CustomEvent('envelope:cerrado'));
  };

  const terminar = async (via: 'abrir' | 'saltar') => {
    if (hecho) return; hecho = true;
    try { sessionStorage.setItem(CLAVE, '1'); } catch {}
    document.removeEventListener('keydown', teclado, true);
    window.dispatchEvent(new CustomEvent('threshold_open', { detail: { via, personalizado: partes.length > 0 } }));
    (window as any).dataLayer?.push({ event: 'threshold_open', via, personalizado: partes.length > 0 });

    if (reducido || via === 'saltar') { cerrar(); return; }

    let gsap: any, CE: any;
    try { [gsap, CE] = await gsapListo(); } catch { cerrar(); return; }
    const suave = curva(gsap, CE, '--ease-out-soft');
    const quieta = curva(gsap, CE, '--ease-in-out-quiet');
    const $ = (s: string) => el.querySelector(s);
    const tl = gsap.timeline({ onComplete: cerrar });
    tl.to(el.querySelectorAll('.th-eyebrow, .th-nombre, .th-acciones'), { opacity: 0, duration: 0.25, ease: suave }, 0)
      .to($('.env-seal'), { y: -6, opacity: 0, duration: 0.25, ease: suave }, 0)
      .to($('.env-flap'), { rotateX: 180, duration: 0.55, ease: quieta }, 0.15)
      // A mitad del giro la solapa pasa detrás de la tarjeta
      .set($('.env-flap'), { zIndex: 0 }, 0.425)
      .to($('.env-letter'), { yPercent: -45, duration: 0.6, ease: suave }, 0.5)
      .to(el, { opacity: 0, duration: 0.6, ease: 'none' }, 0.8);
    (window as any).__sobreTl = tl;
  };

  const teclado = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); terminar('saltar'); return; }
    if (e.key === 'Tab') {
      const a = document.activeElement;
      e.preventDefault();
      if (a === abrir) saltar.focus(); else abrir.focus();
    }
  };
  document.addEventListener('keydown', teclado, true);
  abrir.addEventListener('click', () => terminar('abrir'));
  saltar.addEventListener('click', () => terminar('saltar'));
}
