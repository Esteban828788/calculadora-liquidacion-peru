(function () {
  'use strict';
  const C = globalThis.Calc;
  const moneda = C.opcion('moneda', 'Moneda', 'PEN', [['PEN', 'Soles'], ['USD', 'Dólares'], ['EUR', 'Euros']]);
  const tasa = (e, v) => C.campo('tasa', e, v, 0, 200);
  const mensual = (t) => (1 + t / 100) ** (1 / 12) - 1;
  const ejemplo = 'La tasa es un supuesto que puedes cambiar, no una oferta ni una rentabilidad garantizada.';

  C.definir('interes-compuesto', [
    C.campo('capital', 'Monto inicial', 1000, 0, 1e9), moneda, tasa('Tasa efectiva anual (%)', 6),
    C.campo('anios', 'Años', 10, 1, 50, { entero: true }), C.campo('aporte', 'Aporte mensual (opcional)', 0, 0, 1e7),
  ], ({ capital, moneda: m, tasa: t, anios, aporte }) => {
    const i = mensual(t);
    const saldo = (meses) => capital * (1 + i) ** meses + aporte * (i ? ((1 + i) ** meses - 1) / i : meses);
    const saldos = Array.from({ length: anios }, (_, k) => saldo((k + 1) * 12));
    const valor = saldos.at(-1);
    const puesto = capital + aporte * 12 * anios;
    const d = (n) => C.dinero(n, m);
    return {
      valor,
      rotulo: 'Saldo final', total: d(valor),
      frase: d(capital) + ' al ' + C.corto(t) + '% anual se convierten en ' + d(valor) + ' después de ' + C.plural(anios, 'año', 'años') + '.',
      pasos: [
        ['Dinero aportado', aporte ? d(capital) + ' + ' + d(aporte) + ' × ' + anios * 12 : 'Monto inicial', d(puesto)],
        ['Interés ganado', num2(valor) + ' − ' + num2(puesto), d(valor - puesto)],
        ['Saldo final', num2(capital) + ' × (1 + ' + C.corto(t) + '%)^' + anios + (aporte ? ' + aportes capitalizados' : ''), d(valor)],
      ],
      grafico: { titulo: 'Saldo al final de cada año, del 1 al ' + anios, valores: saldos },
      tabla: { titulo: 'Crecimiento año por año', cab: ['Año', 'Saldo', 'Interés acumulado'], filas: saldos.map((s, k) => [String(k + 1), d(s), d(s - capital - aporte * 12 * (k + 1))]) },
      notas: [ejemplo, 'No descuenta inflación, comisiones ni impuestos.'],
    };
  });
  const num2 = (n) => C.num(n);

  C.definir('plazo-fijo', [
    C.campo('capital', 'Monto del depósito', 10000, 0, 1e9), moneda, tasa('TREA (%)', 5), C.campo('dias', 'Plazo en días', 360, 1, 3600, { entero: true }),
  ], ({ capital, moneda: m, tasa: t, dias }) => {
    const interes = (tt, dd) => capital * ((1 + tt / 100) ** (dd / 360) - 1);
    const valor = interes(t, dias);
    const d = (n) => C.dinero(n, m);
    return {
      valor,
      rotulo: 'Interés ganado', total: d(valor),
      frase: 'Un depósito de ' + d(capital) + ' a ' + dias + ' días con TREA de ' + C.corto(t) + '% rinde ' + d(valor) + '.',
      pasos: [
        ['Interés', C.num(capital) + ' × ((1 + ' + C.corto(t) + '%)^(' + dias + ' ÷ 360) − 1)', d(valor)],
        ['Total al vencimiento', C.num(capital) + ' + ' + C.num(valor), d(capital + valor)],
      ],
      tabla: { titulo: 'Interés según TREA y plazo', cab: ['TREA', '90 días', '180 días', '360 días', '720 días'], filas: [2, 3, 4, 5, 6, 7].map((x) => [x + '%', ...[90, 180, 360, 720].map((y) => d(interes(x, y)))]) },
      notas: [ejemplo, 'Usa la TREA que publica cada entidad: ya incluye comisiones y gastos.'],
    };
  });

  C.definir('meta-ahorro', [
    C.campo('meta', 'Meta de ahorro', 10000, 1, 1e9), moneda, C.campo('meses', 'Meses', 12, 1, 600, { entero: true }), tasa('Tasa efectiva anual (%)', 0),
  ], ({ meta, moneda: m, meses, tasa: t }) => {
    const cuota = (tt, n) => { const i = mensual(tt); return i ? meta * i / ((1 + i) ** n - 1) : meta / n; };
    const valor = cuota(t, meses);
    const d = (n) => C.dinero(n, m);
    return {
      valor,
      rotulo: 'Ahorro mensual', total: d(valor),
      frase: 'Para juntar ' + d(meta) + ' en ' + C.plural(meses, 'mes', 'meses') + ' necesitas guardar ' + d(valor) + ' cada mes.',
      pasos: [
        ['Ahorro mensual', t ? 'Meta × i ÷ ((1 + i)^' + meses + ' − 1), con i mensual' : C.num(meta) + ' ÷ ' + meses, d(valor)],
        ['Por semana', C.num(valor) + ' × 12 ÷ 52', d(valor * 12 / 52)],
        ['Por día', C.num(valor) + ' × 12 ÷ 365', d(valor * 12 / 365)],
      ],
      tabla: { titulo: 'Ahorro mensual según plazo y tasa', cab: ['Plazo', 'Sin interés', 'Al 3% anual', 'Al 5% anual'], filas: [6, 12, 18, 24, 36, 48].map((n) => [n + ' meses', ...[0, 3, 5].map((x) => d(cuota(x, n)))]) },
      notas: [ejemplo],
    };
  });

  C.definir('regla-50-30-20', [C.campo('ingreso', 'Ingreso neto mensual (S/)', 3000, 1, 1e7)], ({ ingreso }) => {
    const p = (x) => C.dinero(ingreso * x);
    return {
      valor: [ingreso * 0.5, ingreso * 0.3, ingreso * 0.2],
      rotulo: 'Ahorro sugerido al mes', total: p(0.2),
      frase: 'Con ' + C.dinero(ingreso) + ' al mes: ' + p(0.5) + ' para necesidades, ' + p(0.3) + ' para gustos y ' + p(0.2) + ' para ahorro o deudas.',
      pasos: [
        ['Necesidades (50%)', C.num(ingreso) + ' × 50%', p(0.5)],
        ['Gustos (30%)', C.num(ingreso) + ' × 30%', p(0.3)],
        ['Ahorro o deudas (20%)', C.num(ingreso) + ' × 20%', p(0.2)],
      ],
      grafico: { titulo: 'Reparto: necesidades, gustos y ahorro', valores: [50, 30, 20] },
      tabla: { titulo: 'Ahorro acumulado, sin intereses', cab: ['Plazo', 'Ahorrando 20%', 'Ahorrando 10%'], filas: [3, 6, 12, 24, 60].map((n) => [n + ' meses', p(0.2 * n), p(0.1 * n)]) },
      notas: ['Es una guía. Si el alquiler o las deudas pesan más, ajusta los porcentajes a tu caso.'],
    };
  });

  C.definir('inflacion', [
    C.campo('monto', 'Monto de hoy (S/)', 1000, 1, 1e9), tasa('Inflación anual supuesta (%)', 3), C.campo('anios', 'Años', 10, 1, 50, { entero: true }),
  ], ({ monto, tasa: t, anios }) => {
    const f = (x, n) => (1 + x / 100) ** n;
    const valor = monto * f(t, anios);
    const poder = monto / f(t, anios);
    const n = Math.min(anios, 20);
    return {
      valor, poder,
      rotulo: 'Costo futuro', total: C.dinero(valor),
      frase: 'Con inflación de ' + C.corto(t) + '% anual, lo que hoy cuesta ' + C.dinero(monto) + ' costaría ' + C.dinero(valor) + ' en ' + C.plural(anios, 'año', 'años') + '.',
      pasos: [
        ['Costo futuro', C.num(monto) + ' × (1 + ' + C.corto(t) + '%)^' + anios, C.dinero(valor)],
        ['Poder de compra del dinero guardado', C.num(monto) + ' ÷ (1 + ' + C.corto(t) + '%)^' + anios, C.dinero(poder)],
      ],
      grafico: { titulo: 'Poder de compra al final de cada año, del 1 al ' + n, valores: Array.from({ length: n }, (_, k) => monto / f(t, k + 1)) },
      tabla: { titulo: 'Después de ' + C.plural(anios, 'año', 'años'), cab: ['Inflación anual', 'Costo futuro', 'Poder de compra'], filas: [1, 2, 3, 4, 5, 8].map((x) => [x + '%', C.dinero(monto * f(x, anios)), C.dinero(monto / f(x, anios))]) },
      notas: ['La inflación futura no se conoce: el porcentaje es un supuesto que puedes cambiar.'],
    };
  });
})();
