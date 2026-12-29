(function () {
  'use strict';
  const C = globalThis.Calc;
  const MONTOS = [1, 5, 10, 20, 50, 100, 200, 500, 1000, 5000];
  const opciones = Object.entries(C.datos.monedas).map(([k, m]) => [k, k + ' – ' + m.plural]);

  C.definir('moneda', [
    C.campo('monto', 'Monto', 100, 0, 1e12),
    C.opcion('de', 'De', 'USD', opciones),
    C.opcion('a', 'A', 'PEN', opciones),
  ], ({ monto, de, a }, { tasas, monedas }) => {
    const x = monedas[de];
    const y = monedas[a];
    const tasa = tasas.tasas[a] / tasas.tasas[de];
    const valor = monto * tasa;
    const nombre = monto === 1 ? x.singular : x.plural;
    return {
      valor, tasa,
      rotulo: C.corto(monto) + ' ' + de + ' en ' + a,
      total: C.cambio(valor) + ' ' + a,
      frase: C.corto(monto) + ' ' + nombre + (monto === 1 ? ' equivale' : ' equivalen') + ' a ' + C.cambio(valor) + ' ' + y.plural + '.',
      pasos: [
        ['Tipo de cambio', '1 ' + de, C.tasa(tasa) + ' ' + a],
        ['Tipo de cambio inverso', '1 ' + a, C.tasa(1 / tasa) + ' ' + de],
        ['Conversión', C.corto(monto) + ' × ' + tasa.toLocaleString('en-US', { maximumSignificantDigits: 6, maximumFractionDigits: 14 }), C.cambio(valor) + ' ' + a],
      ],
      tabla: { titulo: 'Tabla de ' + x.plural + ' a ' + y.plural, cab: [de, a], filas: MONTOS.map((m) => [C.corto(m), C.cambio(m * tasa)]) },
      notas: [(tasas.enVivo ? 'Tasa consultada en línea, actualizada el ' : 'Tasa guardada del ') + tasas.actualizado.split('-').reverse().join('/') + '. Es de referencia: bancos y casas de cambio aplican su propio margen.'],
    };
  });
})();
