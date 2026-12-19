/** Validación al salir del campo y al enviar; confirmación firmada (09-estados-y-teclado). */
const emailOk = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);

function revisar(inp: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): boolean {
  const c = inp.closest('.co-campo');
  if (!c) return true;
  const v = inp.value.trim();
  let bad = false;
  if (inp.hasAttribute('required') && !v) bad = true;
  if (inp instanceof HTMLInputElement && inp.type === 'email' && v && !emailOk(v)) bad = true;
  if (inp instanceof HTMLInputElement && inp.type === 'number' && v && !(Number(v) >= 1)) bad = true;
  const habia = c.classList.contains('is-error');
  c.classList.toggle('is-error', bad);
  c.classList.toggle('is-ok', !bad && habia);
  inp.setAttribute('aria-invalid', bad ? 'true' : 'false');
  return !bad;
}

export function iniciarFormularios() {
  document.querySelectorAll<HTMLElement>('[data-formulario]:not([data-listo])').forEach((caja) => {
    caja.dataset.listo = '';
    const form = caja.querySelector('form')!;
    const campos = () => [...form.querySelectorAll<HTMLInputElement>('input[required], input[type=email], input[type=number]')];
    campos().forEach((inp) => {
      inp.addEventListener('blur', () => { if (inp.value) revisar(inp); });
      inp.addEventListener('input', () => { if (inp.closest('.is-error')) revisar(inp); });
    });
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const malos = campos().filter((inp) => !revisar(inp));
      if (malos.length) { malos[0].focus(); return; }
      const btn = form.querySelector<HTMLButtonElement>('.co-boton')!;
      const fallo = form.querySelector<HTMLElement>('.formulario__fallo')!;
      const texto = btn.textContent;
      fallo.hidden = true;
      const confirmar = (sel: string) => {
        const tpl = caja.querySelector<HTMLTemplateElement>(sel)!;
        const nodo = tpl.content.firstElementChild!.cloneNode(true) as HTMLElement;
        form.replaceWith(nodo);
        nodo.focus();
      };
      const datos = new FormData(form);
      const endpoint = caja.dataset.endpoint;
      if (!endpoint) {
        // Sin servicio: se arma el correo con lo que escribieron
        const cuerpo = [...datos.entries()].filter(([k]) => k !== 'tipo').map(([k, v]) => `${k}: ${v}`).join('\n');
        location.href = `mailto:${caja.dataset.correo}?subject=${encodeURIComponent(caja.dataset.asunto || '')}&body=${encodeURIComponent(cuerpo)}`;
        confirmar('template[data-correo-ok]');
        return;
      }
      btn.setAttribute('aria-busy', 'true'); btn.disabled = true; btn.textContent = caja.dataset.enviando || '…';
      try {
        const r = await fetch(endpoint, { method: 'POST', body: datos, headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error(String(r.status));
        (window as any).dataLayer?.push({ event: datos.get('tipo') === 'guia' ? 'guide_request' : 'inquiry_sent' });
        confirmar('template[data-ok]');
      } catch {
        btn.removeAttribute('aria-busy'); btn.disabled = false; btn.textContent = texto;
        fallo.hidden = false;
      }
    });
  });
}
