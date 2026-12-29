(function () {
  'use strict';
  const C = globalThis.Calc;
  const s = (n) => C.dinero(n);
  const n = C.corto;
  const pct = (e, v, max = 1000) => C.campo('porcentaje', e, v, 0, max);

  C.definir('porcentaje', [pct('Porcentaje (%)', 15), C.campo('cantidad', 'Cantidad', 1000, 0, 1e12)], ({ porcentaje: p, cantidad: q }) => {
    const valor = q * p / 100;
    return {
      valor,
      rotulo: n(p) + '% de ' + n(q), total: n(valor),
      frase: 'El ' + n(p) + '% de ' + n(q) + ' es ' + n(valor) + '.',
      pasos: [
        ['Porcentaje', n(q) + ' × ' + n(p) + ' ÷ 100', n(valor)],
        ['Si lo sumas', n(q) + ' + ' + n(valor), n(q + valor)],
        ['Si lo restas', n(q) + ' − ' + n(valor), n(q - valor)],
      ],
      tabla: { titulo: 'Otros porcentajes de ' + n(q), cab: ['Porcentaje', 'Resultado'], filas: [5, 10, 15, 20, 25, 50, 75].map((x) => [x + '%', n(q * x / 100)]) },
    };
  });

  C.definir('descuento', [C.campo('precio', 'Precio original (S/)', 100, 0, 1e9), pct('Descuento (%)', 20, 100)], ({ precio, porcentaje: p }) => {
    const ahorro = precio * p / 100;
    const f = 1 - p / 100;
    return {
      valor: precio - ahorro,
      rotulo: 'Precio final', total: s(precio - ahorro),
      frase: 'Con ' + n(p) + '% de descuento, ' + s(precio) + ' baja a ' + s(precio - ahorro) + ': ahorras ' + s(ahorro) + '.',
      pasos: [['Ahorro', C.num(precio) + ' × ' + n(p) + '%', s(ahorro)], ['Precio final', C.num(precio) + ' − ' + C.num(ahorro), s(precio - ahorro)]],
      tabla: { titulo: 'Precios con ' + n(p) + '% de descuento', cab: ['Precio', 'Ahorro', 'Pagas'], filas: [20, 50, 80, 100, 150, 200, 300, 500, 1000].map((x) => [s(x), s(x * p / 100), s(x * f)]) },
    };
  });

  C.definir('aumento', [C.campo('sueldo', 'Sueldo actual (S/)', 2000, 0, 1e7), pct('Aumento (%)', 10)], ({ sueldo: b, porcentaje: p }) => {
    const mas = b * p / 100;
    return {
      valor: b + mas,
      rotulo: 'Nuevo sueldo', total: s(b + mas),
      frase: 'Un aumento de ' + n(p) + '% sobre ' + s(b) + ' suma ' + s(mas) + ' y deja el sueldo en ' + s(b + mas) + '.',
      pasos: [['Aumento mensual', C.num(b) + ' × ' + n(p) + '%', s(mas)], ['Nuevo sueldo', C.num(b) + ' + ' + C.num(mas), s(b + mas)], ['Aumento en 12 meses', C.num(mas) + ' × 12', s(mas * 12)]],
      tabla: { titulo: 'Sueldos con aumento de ' + n(p) + '%', cab: ['Sueldo actual', 'Aumento', 'Nuevo sueldo'], filas: [1230, 1500, 1800, 2000, 2500, 3000, 4000, 5000].map((x) => [s(x), s(x * p / 100), s(x * (1 + p / 100))]) },
      notas: ['Montos brutos, antes de AFP u ONP y quinta categoría.'],
    };
  });

  C.definir('regla-de-tres', [C.campo('a', 'Si A es', 2, 1e-9, 1e12), C.campo('b', 'corresponde a B', 10, 0, 1e12), C.campo('c', 'entonces C corresponde a', 5, 0, 1e12)], ({ a, b, c }) => {
    const valor = b * c / a;
    return {
      valor,
      rotulo: 'Resultado', total: n(valor),
      frase: 'Si ' + n(a) + ' corresponde a ' + n(b) + ', entonces ' + n(c) + ' corresponde a ' + n(valor) + '.',
      pasos: [['Regla de tres directa', n(b) + ' × ' + n(c) + ' ÷ ' + n(a), n(valor)], ['Regla de tres inversa', n(a) + ' × ' + n(b) + (c ? ' ÷ ' + n(c) : ''), c ? n(a * b / c) : 'No definida']],
      tabla: { titulo: 'Con la misma proporción', cab: ['Cantidad', 'Corresponde a'], filas: [1, 2, 5, 10, 20, 50, 100].map((x) => [n(x), n(b * x / a)]) },
    };
  });

  C.definir('prestamo', [C.campo('monto', 'Monto del préstamo (S/)', 10000, 1, 1e9), C.campo('meses', 'Número de cuotas mensuales', 24, 1, 480, { entero: true }), C.campo('tasa', 'TEA (%)', 30, 0, 500)], ({ monto, meses, tasa }) => {
    const cuota = (t, k) => { const i = (1 + t / 100) ** (1 / 12) - 1; return i ? monto * i / (1 - (1 + i) ** -k) : monto / k; };
    const valor = cuota(tasa, meses);
    const i = (1 + tasa / 100) ** (1 / 12) - 1;
    return {
      valor,
      rotulo: 'Cuota mensual', total: s(valor),
      frase: 'Un préstamo de ' + s(monto) + ' a ' + C.plural(meses, 'mes', 'meses') + ' con TEA de ' + n(tasa) + '% tiene una cuota de ' + s(valor) + '.',
      pasos: [
        ['Tasa mensual', '(1 + ' + n(tasa) + '%)^(1 ÷ 12) − 1', C.num(i * 100, 3) + '%'],
        ['Total pagado', C.num(valor) + ' × ' + meses, s(valor * meses)],
        ['Intereses', C.num(valor * meses) + ' − ' + C.num(monto), s(valor * meses - monto)],
      ],
      tabla: { titulo: 'A ' + C.plural(meses, 'mes', 'meses') + ', según la TEA', cab: ['TEA', 'Cuota', 'Intereses'], filas: [10, 20, 30, 45, 60, 80].map((t) => [t + '%', s(cuota(t, meses)), s(cuota(t, meses) * meses - monto)]) },
      notas: ['La TEA es un supuesto editable. Para comparar préstamos usa la TCEA, que suma seguros y comisiones.'],
    };
  });
})();
