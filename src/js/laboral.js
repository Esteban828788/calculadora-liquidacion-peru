(function () {
  'use strict';
  const C = globalThis.Calc;
  const s = (n) => C.dinero(n);
  const c2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const L = () => C.datos.laboral;
  const sueldo = C.campo('sueldo', 'Sueldo mensual bruto (S/)', 1500, 1, 1e6);
  const regimen = C.opcion('regimen', 'Régimen', 'general', [['general', 'General'], ['pequena', 'Pequeña empresa (REMYPE)']]);
  const factor = { general: 1, pequena: 0.5 };
  const mitad = (r) => (r === 'pequena' ? ' × 50%' : '');
  const supuesto = 'En pequeña empresa suponemos que la mitad del beneficio se prorratea como en el régimen general. Supuesto pendiente de revisión por un contador.';
  const notasDe = (monto, r) => [
    ...(monto < L().rmv ? ['El sueldo es menor al mínimo vigente de ' + s(L().rmv) + '. Solo es válido en jornadas parciales o para periodos anteriores.'] : []),
    ...(r === 'pequena' ? [supuesto] : []),
  ];

  C.definir('cts', [sueldo, regimen, C.campo('meses', 'Meses completos del semestre', 6, 0, 6, { entero: true }), C.campo('dias', 'Días adicionales', 0, 0, 29, { entero: true })],
    ({ sueldo: b, regimen: r, meses, dias }) => {
      if (meses === 6 && dias) throw new Error('El semestre completo son 6 meses: pon 0 días adicionales.');
      const grati = b * factor[r];
      const base = b + grati / 6;
      const cts = (m, d) => c2(base * factor[r] * (m / 12 + d / 360));
      return {
        valor: cts(meses, dias),
        rotulo: 'CTS del semestre', total: s(cts(meses, dias)),
        frase: 'Con un sueldo de ' + s(b) + ', la CTS por ' + C.plural(meses, 'mes', 'meses') + (dias ? ' y ' + C.plural(dias, 'día', 'días') : '') + ' es ' + s(cts(meses, dias)) + '.',
        pasos: [
          ['Un sexto de la gratificación', C.num(grati) + ' ÷ 6', s(grati / 6)],
          ['Remuneración computable', C.num(b) + ' + ' + C.num(grati / 6), s(base)],
          ['CTS', C.num(base) + mitad(r) + ' × (' + meses + ' ÷ 12 + ' + dias + ' ÷ 360)', s(cts(meses, dias))],
        ],
        tabla: { titulo: 'CTS según los meses trabajados', cab: ['Meses', 'CTS'], filas: [1, 2, 3, 4, 5, 6].map((m) => [String(m), s(cts(m, 0))]) },
        notas: [...notasDe(b, r), 'Suponemos una gratificación completa y sin asignación familiar. Si la recibes, súmala al sueldo.'],
      };
    });

  C.definir('gratificacion', [sueldo, regimen, C.campo('meses', 'Meses completos del semestre', 6, 0, 6, { entero: true }), C.opcion('seguro', 'Seguro de salud', 'essalud', [['essalud', 'EsSalud'], ['eps', 'EPS']])],
    ({ sueldo: b, regimen: r, meses, seguro }) => {
      const t = seguro === 'eps' ? 6.75 : 9;
      const g = (m) => c2(b * factor[r] * m / 6);
      const bono = (m) => c2(g(m) * t / 100);
      return {
        valor: c2(g(meses) + bono(meses)),
        rotulo: 'Total a recibir', total: s(g(meses) + bono(meses)),
        frase: 'Con un sueldo de ' + s(b) + ' y ' + C.plural(meses, 'mes completo', 'meses completos') + ', recibes ' + s(g(meses)) + ' de gratificación y ' + s(bono(meses)) + ' de bonificación.',
        pasos: [
          ['Gratificación', C.num(b) + mitad(r) + ' × ' + meses + ' ÷ 6', s(g(meses))],
          ['Bonificación extraordinaria', C.num(g(meses)) + ' × ' + t + '%', s(bono(meses))],
        ],
        tabla: { titulo: 'Gratificación según los meses trabajados', cab: ['Meses', 'Gratificación', 'Con bonificación'], filas: [1, 2, 3, 4, 5, 6].map((m) => [String(m), s(g(m)), s(g(m) + bono(m))]) },
        notas: [...notasDe(b, r), 'La gratificación puede tener retención de quinta categoría.'],
      };
    });

  C.definir('vacaciones', [sueldo, C.opcion('regimen', 'Régimen', 'general', [['general', 'General (30 días)'], ['mype', 'Micro o pequeña empresa (15 días)']]), C.campo('meses', 'Meses trabajados desde tu último aniversario', 12, 0, 12, { entero: true }), C.campo('dias', 'Días adicionales', 0, 0, 29, { entero: true })],
    ({ sueldo: b, regimen: r, meses, dias }) => {
      if (meses === 12 && dias) throw new Error('El año completo son 12 meses: pon 0 días adicionales.');
      const f = r === 'mype' ? 0.5 : 1;
      const v = (m, d) => c2(b * f * (m / 12 + d / 360));
      return {
        valor: v(meses, dias),
        rotulo: 'Pago por vacaciones', total: s(v(meses, dias)),
        frase: 'Con un sueldo de ' + s(b) + ', las vacaciones de ' + C.plural(meses, 'mes', 'meses') + (dias ? ' y ' + C.plural(dias, 'día', 'días') : '') + ' de trabajo equivalen a ' + s(v(meses, dias)) + '.',
        pasos: [
          ['Pago por un año', C.num(b) + (f === 0.5 ? ' × 50%' : ''), s(b * f)],
          ['Pago proporcional', C.num(b * f) + ' × (' + meses + ' ÷ 12 + ' + dias + ' ÷ 360)', s(v(meses, dias))],
          ['Valor de un día', C.num(b) + ' ÷ 30', s(b / 30)],
        ],
        tabla: { titulo: 'Vacaciones truncas según los meses', cab: ['Meses', 'Pago bruto'], filas: [1, 3, 6, 9, 11, 12].map((m) => [String(m), s(v(m, 0))]) },
        notas: [...notasDe(b), ...(f === 0.5 ? ['En micro y pequeña empresa suponemos que la mitad del beneficio se prorratea como en el régimen general. Supuesto pendiente de revisión por un contador.'] : []), 'Monto bruto: las vacaciones están afectas a AFP u ONP y a quinta categoría.'],
      };
    });

  // Impuesto anual por tramos sobre la renta neta.
  const TRAMOS = [[5, 8], [20, 14], [35, 17], [45, 20], [Infinity, 30]];
  function impuesto(neta, uit) {
    let desde = 0;
    const filas = [];
    for (const [hasta, t] of TRAMOS) {
      const base = Math.max(0, Math.min(neta, hasta * uit) - desde * uit);
      if (base > 0) filas.push([t, base, base * t / 100]);
      desde = hasta;
    }
    return { filas, total: c2(filas.reduce((a, f) => a + f[2], 0)) };
  }
  C.impuesto = impuesto;

  C.definir('quinta', [sueldo, C.campo('otros', 'Otros ingresos del año (S/)', 0, 0, 1e7)], ({ sueldo: b, otros }) => {
    const { uit, uitAnio } = L();
    const anual = (x) => x * 12 + x * 2 * 1.09 + otros;
    const calc = (x) => impuesto(Math.max(0, anual(x) - 7 * uit), uit);
    const neta = Math.max(0, anual(b) - 7 * uit);
    const r = calc(b);
    return {
      valor: r.total, neta,
      rotulo: 'Impuesto anual estimado', total: s(r.total),
      frase: r.total
        ? 'Con un sueldo de ' + s(b) + ', el impuesto anual es ' + s(r.total) + ', unos ' + s(r.total / 12) + ' al mes en promedio.'
        : 'Con un sueldo de ' + s(b) + ' no pagas quinta categoría: tus ingresos anuales no superan 7 UIT.',
      pasos: [
        ['Ingreso anual', C.num(b) + ' × 12 + 2 gratificaciones con 9%' + (otros ? ' + ' + C.num(otros) : ''), s(anual(b))],
        ['Deducción', '7 × ' + C.num(uit), s(7 * uit)],
        ['Renta neta', C.num(anual(b)) + ' − ' + C.num(7 * uit), s(neta)],
        ...r.filas.map(([t, base, imp]) => ['Tramo de ' + t + '%', C.num(base) + ' × ' + t + '%', s(imp)]),
      ],
      tabla: { titulo: 'Impuesto con sueldos cercanos', cab: ['Sueldo', 'Impuesto anual', 'Promedio mensual'], filas: [0.8, 0.9, 1, 1.1, 1.2].map((k) => { const x = b * k; const i = calc(x).total; return [s(x), s(i), s(i / 12)]; }) },
      notas: [...notasDe(b), 'Usa la UIT ' + uitAnio + ' de ' + s(uit) + '. La retención de cada mes puede variar por el procedimiento de SUNAT.', 'No incluye la deducción adicional de hasta 3 UIT por gastos sustentados.'],
    };
  });

  C.definir('igv', [C.campo('monto', 'Monto (S/)', 100, 0, 1e9), C.opcion('modo', 'El monto', 'mas', [['mas', 'No incluye IGV'], ['incluido', 'Ya incluye IGV']])], ({ monto, modo }) => {
    const t = L().igv;
    const base = modo === 'mas' ? monto : c2(monto / (1 + t / 100));
    const igv = modo === 'mas' ? c2(monto * t / 100) : c2(monto - base);
    const total = c2(base + igv);
    return {
      valor: modo === 'mas' ? total : base, base, igv, conIgv: total,
      rotulo: modo === 'mas' ? 'Total con IGV' : 'Valor sin IGV', total: s(modo === 'mas' ? total : base),
      frase: modo === 'mas'
        ? s(monto) + ' más IGV son ' + s(total) + ': el impuesto es ' + s(igv) + '.'
        : 'De ' + s(monto) + ' con IGV incluido, ' + s(base) + ' son el valor de venta y ' + s(igv) + ' el impuesto.',
      pasos: modo === 'mas'
        ? [['IGV', C.num(monto) + ' × ' + t + '%', s(igv)], ['Total', C.num(monto) + ' + ' + C.num(igv), s(total)]]
        : [['Valor de venta', C.num(monto) + ' ÷ ' + (1 + t / 100), s(base)], ['IGV', C.num(monto) + ' − ' + C.num(base), s(igv)]],
      tabla: { titulo: 'El mismo monto en cada caso', cab: ['Caso', 'Valor de venta', 'IGV', 'Total'], filas: [
        ['No incluye IGV', s(monto), s(monto * t / 100), s(monto * (1 + t / 100))],
        ['Ya incluye IGV', s(monto / (1 + t / 100)), s(monto - monto / (1 + t / 100)), s(monto)],
      ] },
      notas: ['Tasa general de ' + t + '%. Algunos restaurantes, hoteles y alojamientos MYPE aplican una tasa especial: confírmala en SUNAT.'],
    };
  });

  C.definir('onp-afp', [sueldo, C.opcion('afp', 'AFP', 'Integra', Object.keys(L().afpComision).map((a) => [a, a]))], ({ sueldo: b, afp }) => {
    const d = L();
    const onp = c2(b * d.onp / 100);
    const prima = c2(Math.min(b, d.afpTopePrima) * d.afpPrima / 100);
    const aporte = c2(b * d.afpAporte / 100);
    const de = (a) => c2(aporte + prima + c2(b * d.afpComision[a] / 100));
    return {
      valor: { onp, afp: de(afp) },
      rotulo: 'Descuento mensual', total: 'ONP ' + s(onp) + ' · AFP ' + s(de(afp)),
      frase: 'Con un sueldo de ' + s(b) + ', la ONP descuenta ' + s(onp) + ' y AFP ' + afp + ' ' + s(de(afp)) + ' con comisión por flujo.',
      pasos: [
        ['ONP', C.num(b) + ' × ' + d.onp + '%', s(onp)],
        ['Aporte a tu fondo AFP', C.num(b) + ' × ' + d.afpAporte + '%', s(aporte)],
        ['Prima de seguro AFP', C.num(Math.min(b, d.afpTopePrima)) + ' × ' + d.afpPrima + '%', s(prima)],
        ['Comisión de AFP ' + afp, C.num(b) + ' × ' + C.num(d.afpComision[afp]) + '%', s(b * d.afpComision[afp] / 100)],
      ],
      tabla: { titulo: 'Descuento y sueldo restante', cab: ['Sistema', 'Descuento', 'Te queda'], filas: [['ONP', s(onp), s(b - onp)], ...Object.keys(d.afpComision).map((a) => ['AFP ' + a, s(de(a)), s(b - de(a))])] },
      notas: [...notasDe(b), 'Tasas de AFP de ' + d.afpPeriodo + ', comisión por flujo. Con comisión sobre saldo el descuento es distinto.', 'No incluye quinta categoría. Un descuento menor no significa una mejor pensión.'],
    };
  });
})();
