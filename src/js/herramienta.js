(function () {
  'use strict';
  const C = globalThis.Calc;
  const formulario = document.getElementById('formulario');
  const resultado = document.getElementById('resultado');
  const error = document.getElementById('error');
  const id = formulario.dataset.calc;
  const calcular = () => { resultado.innerHTML = C.pintar(C.ejecutar(id, Object.fromEntries(new FormData(formulario)))); };

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    error.textContent = '';
    try {
      calcular();
      resultado.hidden = false;
      resultado.scrollIntoView({ block: 'nearest' });
    } catch (e) {
      error.textContent = e.message;
    }
  });
  // Al cambiar un dato se oculta el resultado anterior para no mostrar un monto desfasado.
  formulario.addEventListener('input', () => { error.textContent = ''; resultado.hidden = true; });

  // Tasas en línea, opcional. Si algo falla, se conserva la tasa guardada.
  if (id === 'moneda') {
    fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(5000), referrerPolicy: 'no-referrer' })
      .then((r) => r.json())
      .then((j) => {
        const nuevas = Object.fromEntries(Object.keys(C.datos.tasas.tasas).map((k) => [k, j.rates[k]]));
        if (j.result !== 'success' || !Object.values(nuevas).every((n) => Number.isFinite(n) && n > 0)) return;
        C.datos.tasas = { tasas: nuevas, actualizado: new Date(j.time_last_update_unix * 1000).toISOString().slice(0, 10), enVivo: true };
        if (!resultado.hidden) calcular();
      })
      .catch(() => {});
  }
})();
