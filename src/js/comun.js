// Base de todas las calculadoras. La usan el generador (Node), el navegador y las pruebas,
// así el resultado precalculado y el interactivo salen siempre de la misma fórmula.
(function () {
  'use strict';
  const definiciones = {};

  const num = (n, dec = 2) => n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const corto = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  // Las monedas de poco valor necesitan más decimales: 0.0034, no 0.00.
  const cambio = (n) => (n !== 0 && Math.abs(n) < 1
    ? n.toLocaleString('en-US', { maximumSignificantDigits: 4, maximumFractionDigits: 12 }) : num(n));
  // Tipo de cambio con hasta 4 decimales: 3.4955, no 3.50.
  const tasa = (n) => (Math.abs(n) < 1 ? cambio(n) : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }));
  const escapar = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const DIVISAS = { PEN: ['S/ ', 'soles'], USD: ['US$ ', 'dólares'], EUR: ['€ ', 'euros'] };
  const dinero = (n, moneda = 'PEN') => DIVISAS[moneda][0] + num(n);
  const plural = (n, uno, varios) => corto(n) + ' ' + (n === 1 ? uno : varios);

  function leer(id, valores) {
    const limpio = {};
    for (const c of definiciones[id].campos) {
      const v = valores[c.n] ?? c.v;
      if (c.opciones) {
        if (!c.opciones.some(([o]) => o === v)) throw new Error('Elige una opción en: ' + c.e + '.');
        limpio[c.n] = v;
        continue;
      }
      const n = v === '' ? NaN : Number(v);
      if (!Number.isFinite(n) || n < c.min || n > c.max || (c.entero && !Number.isInteger(n))) {
        throw new Error(c.e + ': escribe un número ' + (c.entero ? 'entero ' : '') + 'entre ' + corto(c.min) + ' y ' + corto(c.max) + '.');
      }
      limpio[c.n] = n;
    }
    return limpio;
  }

  function tabla(t) {
    return '<div class="tabla"><table>' + (t.titulo ? '<caption>' + escapar(t.titulo) + '</caption>' : '')
      + '<thead><tr>' + t.cab.map((c) => '<th scope="col">' + escapar(c) + '</th>').join('') + '</tr></thead><tbody>'
      + t.filas.map((f) => '<tr>' + f.map((c, i) => (i ? '<td>' + escapar(c) + '</td>' : '<th scope="row">' + escapar(c) + '</th>')).join('') + '</tr>').join('')
      + '</tbody></table></div>';
  }

  function grafico(g) {
    const max = Math.max(...g.valores) || 1;
    const paso = 300 / g.valores.length;
    const barras = g.valores.map((v, i) => {
      const alto = Math.max(1, (v / max) * 120);
      return '<rect x="' + (i * paso + paso * 0.12).toFixed(1) + '" y="' + (125 - alto).toFixed(1)
        + '" width="' + (paso * 0.76).toFixed(1) + '" height="' + alto.toFixed(1) + '"/>';
    }).join('');
    return '<figure><svg viewBox="0 0 300 126" role="img" aria-label="' + escapar(g.titulo) + '">' + barras
      + '<path d="M0 125.5H300"/></svg><figcaption>' + escapar(g.titulo) + '</figcaption></figure>';
  }

  // r: { rotulo, total, frase, pasos: [[etiqueta, operación, valor]], tabla, grafico, notas }
  function pintar(r) {
    return '<p class="total"><span>' + escapar(r.rotulo) + '</span> <strong>' + escapar(r.total) + '</strong></p>'
      + '<p>' + escapar(r.frase) + '</p><dl>'
      + r.pasos.map(([e, op, v]) => '<div><dt>' + escapar(e) + '</dt><dd>' + escapar(v) + '</dd><dd class="operacion">' + escapar(op) + '</dd></div>').join('')
      + '</dl>' + (r.grafico ? grafico(r.grafico) : '') + (r.tabla ? tabla(r.tabla) : '')
      + (r.notas?.length ? '<ul class="notas">' + r.notas.map((n) => '<li>' + escapar(n) + '</li>').join('') + '</ul>' : '');
  }

  globalThis.Calc = {
    datos: {},
    definiciones,
    definir(id, campos, calcular) { definiciones[id] = { campos, calcular }; },
    ejecutar(id, valores = {}) { return definiciones[id].calcular(leer(id, valores), this.datos); },
    pintar, tabla, num, corto, cambio, tasa, dinero, plural, escapar, DIVISAS,
    // Campo numérico y campo de opciones.
    campo: (n, e, v, min, max, extra) => ({ n, e, v, min, max, ...extra }),
    opcion: (n, e, v, opciones) => ({ n, e, v, opciones }),
  };
})();
